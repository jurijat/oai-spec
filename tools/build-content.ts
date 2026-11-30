import { copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import yaml from 'js-yaml';
import MarkdownIt from 'markdown-it';
import type { SearchItem, SpecFamily } from '../src/lib/types.ts';
import { loadRegistries } from './content/registries.ts';
import { loadSchemas } from './content/schemas.ts';
import { anchorIndex, discoverFamily, rewriteLinks, type FamilyConfig } from './content/specs.ts';

const CONTENT = '.content';
const PUBLIC = 'public';
const GENERATED_PUBLIC = ['api', 'rss', 'search', 'anchors'];

const markdown = new MarkdownIt({ html: true });

async function writeJson(file: string, data: unknown): Promise<void> {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, JSON.stringify(data));
}

async function familyIntro(family: string): Promise<string> {
  const source = await readFile(path.join(family, 'index.md'), 'utf8');
  const start = source.indexOf('## Schema Iterations');
  if (start === -1) return '';
  const body = source
    .slice(start + '## Schema Iterations'.length)
    .split('\n')
    .filter((line) => !/^\s*\{%.*%\}\s*$/.test(line) && !/^\s*\* \*\*\[v/.test(line))
    .join('\n')
    .replace(/https:\/\/spec\.openapis\.org/g, '');
  return markdown.render(body);
}

async function main(): Promise<void> {
  const started = Date.now();
  await rm(CONTENT, { recursive: true, force: true });
  await Promise.all(
    GENERATED_PUBLIC.map((dir) => rm(path.join(PUBLIC, dir), { recursive: true, force: true })),
  );

  const configs = yaml.load(await readFile('data/specs.yaml', 'utf8')) as FamilyConfig[];
  const parsed = await Promise.all(configs.map((config) => discoverFamily(config)));
  rewriteLinks(parsed);

  const families: SpecFamily[] = [];
  const schemaPages = [];
  const rawFiles: string[] = [];
  const siteSearch: SearchItem[] = [];

  for (const family of parsed) {
    const schemas = await loadSchemas(family.config.id);
    schemaPages.push(...schemas.pages);
    rawFiles.push(...schemas.rawFiles);
    families.push({
      ...family.config,
      latest: family.latest,
      versions: family.versions,
      aliases: family.aliases,
      schemas: schemas.minors,
      introHtml: await familyIntro(family.config.id),
    });
    siteSearch.push({
      t: family.config.name,
      g: 'specifications',
      u: `/${family.config.id}/`,
      m: 'All versions',
    });
    for (const doc of family.docs) {
      const id = family.config.id;
      await writeJson(path.join(CONTENT, 'specs', id, `${doc.doc.file}.json`), doc.doc);
      await writeJson(path.join(PUBLIC, 'anchors', id, `${doc.doc.file}.json`), anchorIndex(doc));
      await writeJson(path.join(PUBLIC, 'search', `${id}-${doc.doc.file}.json`), doc.search);
      siteSearch.push({
        t: doc.doc.title,
        g: 'specifications',
        u: doc.doc.url,
        m: doc.doc.published ?? '',
      });
      if (doc.doc.isLatest) {
        siteSearch.push(
          ...doc.search.map((item) => ({
            ...item,
            m: `${item.m ?? ''} · ${family.config.short} ${doc.doc.version}`,
          })),
        );
      }
    }
  }

  const registries = await loadRegistries();
  siteSearch.push(...registries.search);

  await writeJson(path.join(CONTENT, 'families.json'), families);
  await writeJson(path.join(CONTENT, 'schema-pages.json'), schemaPages);
  await writeJson(path.join(CONTENT, 'raw-files.json'), rawFiles);
  await writeJson(path.join(CONTENT, 'registries.json'), registries.index);
  await writeJson(path.join(PUBLIC, 'search', 'site.json'), siteSearch);
  for (const [file, data] of Object.entries(registries.api)) {
    await mkdir(path.join(PUBLIC, 'api'), { recursive: true });
    await writeFile(path.join(PUBLIC, 'api', file), `${JSON.stringify(data, null, 2)}\n`);
  }
  await mkdir(path.join(PUBLIC, 'rss'), { recursive: true });
  await writeFile(path.join(PUBLIC, 'rss', 'feed.xml'), registries.rss);
  await copyFile('favicon.ico', path.join(PUBLIC, 'favicon.ico'));
  await copyFile('CNAME', path.join(PUBLIC, 'CNAME'));

  const pageCount = parsed.reduce(
    (sum, family) => sum + family.docs.reduce((inner, doc) => inner + doc.doc.pages.length, 0),
    0,
  );
  const entryCount = registries.index.registries.reduce(
    (sum, registry) => sum + registry.entries.length,
    0,
  );
  console.log(
    `content: ${parsed.reduce((sum, f) => sum + f.docs.length, 0)} spec versions, ${pageCount} spec pages, ${schemaPages.length} schema pages, ${entryCount} registry entries in ${Date.now() - started}ms`,
  );
}

await main();

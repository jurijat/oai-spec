import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import * as cheerio from 'cheerio';
import matter from 'gray-matter';
import yaml from 'js-yaml';
import { Liquid } from 'liquidjs';
import MarkdownIt from 'markdown-it';
import type {
  LinkItem,
  RegistriesIndex,
  Registry,
  RegistryColumn,
  RegistryEntry,
  SearchItem,
} from '../../src/lib/types.ts';
import {
  transformCallouts,
  transformCodeBlocks,
  transformInline,
  transformTables,
} from './html.ts';

export const SITE_URL = 'https://spec.openapis.org';
export const SITE_TITLE = 'OpenAPI Initiative Publications';
export const SITE_DESCRIPTION = 'Specifications, registries, and schemas';

type RegistryConfig = {
  slug: string;
  name: string;
  shortName: string;
  lead: string;
  summary: string;
  order: number;
  columns: RegistryColumn[];
  filter?: { key: string; label: string };
};

type JekyllDoc = Record<string, unknown> & {
  slug: string;
  collection: string;
  url: string;
  content: string;
  title: string;
};

const markdown = new MarkdownIt({ html: true, linkify: false, typographer: false });

const liquid = new Liquid({
  root: ['_includes'],
  partials: ['_includes'],
  extname: '',
  jekyllInclude: true,
  dynamicPartials: false,
  strictFilters: false,
  strictVariables: false,
});
liquid.registerFilter('jsonify', (value: unknown) => JSON.stringify(value ?? null));
liquid.registerFilter('relative_url', (value: string) => value);
liquid.registerFilter('absolute_url', (value: string) => `${SITE_URL}${value}`);
liquid.registerFilter('xml_escape', (value: string) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;'),
);

function titleizeSlug(slug: string): string {
  return slug
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function renderMarkdown(source: string, idPrefix: string): string {
  const $ = cheerio.load(markdown.render(source), null, false);
  const root = $.root();
  transformTables($, root);
  transformCodeBlocks($, root, idPrefix);
  transformCallouts($, root);
  transformInline($, root);
  root.find('a[href]').each((_, a) => {
    const href = $(a).attr('href') ?? '';
    if (href.startsWith(SITE_URL)) $(a).attr('href', href.slice(SITE_URL.length) || '/');
  });
  return $.html();
}

function asString(value: unknown): string | null {
  if (value === undefined || value === null || value === '') return null;
  return String(value).trim() || null;
}

function columnValue(column: RegistryColumn, doc: JekyllDoc): string | string[] | LinkItem | null {
  switch (column.key) {
    case 'slug':
      return doc.slug;
    case 'prefix':
      return `x-${doc.slug}-`;
    case 'description':
      return markdown.renderInline(String(doc.description ?? ''));
    case 'source': {
      const href = asString(doc.source);
      return href ? { label: asString(doc.source_label) ?? 'Open', href } : null;
    }
    case 'registry': {
      const href = asString(doc.registry);
      return href
        ? {
            label: 'Link',
            href: href.replace(/^\.\.\/extension\/index\.html$/, '/registry/extension/'),
          }
        : null;
    }
    case 'media_types':
      return ((doc.media_types as { name: string }[] | undefined) ?? []).map((item) => item.name);
    case 'base_type': {
      const value = doc.base_type;
      return Array.isArray(value) ? value.map(String) : asString(value);
    }
    default:
      return asString(doc[column.key]);
  }
}

async function loadDocs(config: RegistryConfig): Promise<JekyllDoc[]> {
  const dir = path.join('registries', `_${config.slug}`);
  const files = (await readdir(dir)).filter((file) => file.endsWith('.md')).sort();
  return Promise.all(
    files.map(async (file) => {
      const parsed = matter(await readFile(path.join(dir, file), 'utf8'));
      const slug = file.replace(/\.md$/, '');
      return {
        ...parsed.data,
        slug,
        collection: config.slug,
        url: `/registry/${config.slug}/${slug}`,
        path: `_${config.slug}/${file}`,
        title: asString(parsed.data.title) ?? titleizeSlug(slug),
        content: parsed.content,
      } as JekyllDoc;
    }),
  );
}

export type ParsedRegistries = {
  index: RegistriesIndex;
  api: Record<string, unknown>;
  rss: string;
  search: SearchItem[];
};

export async function loadRegistries(): Promise<ParsedRegistries> {
  const configs = (
    yaml.load(await readFile('data/registries.yaml', 'utf8')) as RegistryConfig[]
  ).sort((a, b) => a.order - b.order);
  const docsByRegistry = new Map<string, JekyllDoc[]>();
  for (const config of configs) docsByRegistry.set(config.slug, await loadDocs(config));

  const collections = configs.map((config) => ({
    label: config.slug,
    slug: config.slug,
    name: config.name,
    output: true,
    hidden: false,
    order: config.order,
    docs: docsByRegistry.get(config.slug) ?? [],
  }));
  const site: Record<string, unknown> = {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    baseurl: '',
    collections,
  };
  for (const collection of collections) site[collection.label] = collection.docs;

  const registries: Registry[] = [];
  const search: SearchItem[] = [];
  for (const config of configs) {
    const docs = docsByRegistry.get(config.slug) ?? [];
    const entries: RegistryEntry[] = [];
    for (const doc of docs) {
      const body = await liquid.parseAndRender(doc.content, { page: doc, site });
      const fields: RegistryEntry['fields'] = {};
      for (const column of config.columns) fields[column.key] = columnValue(column, doc);
      const description = String(doc.description ?? '');
      entries.push({
        slug: doc.slug,
        url: doc.url,
        title: config.slug === 'media-type' ? (asString(doc.name) ?? doc.slug) : doc.slug,
        description,
        descriptionHtml: markdown.renderInline(description),
        deprecated: Boolean(doc.deprecated_note),
        fields,
        html: renderMarkdown(body, `${config.slug}-${doc.slug}`),
        owner: asString(doc.owner),
        issue: asString(doc.issue),
      });
      search.push({
        t: config.slug === 'media-type' ? (asString(doc.name) ?? doc.slug) : doc.slug,
        g: 'registries',
        u: doc.url,
        m: config.shortName,
      });
    }
    const pageSource = matter(
      await readFile(path.join('registry', `${config.slug}.md`), 'utf8'),
    ).content;
    const proseHtml = await renderRegistryProse(pageSource, site, config.slug);
    registries.push({
      slug: config.slug,
      name: config.name,
      shortName: config.shortName,
      lead: config.lead,
      summary: config.summary,
      url: `/registry/${config.slug}/`,
      order: config.order,
      columns: config.columns,
      filterKey: config.filter?.key ?? null,
      filterLabel: config.filter?.label ?? null,
      entries,
      proseHtml,
    });
    search.push({ t: config.name, g: 'registries', u: `/registry/${config.slug}/`, m: 'Registry' });
  }

  const introSource = matter(await readFile(path.join('registry', 'index.md'), 'utf8')).content;
  const introHtml = await renderRegistryProse(introSource, site, 'index');

  return {
    index: { introHtml, registries },
    api: buildApi(configs, docsByRegistry),
    rss: buildRss(configs, docsByRegistry),
    search,
  };
}

async function renderRegistryProse(
  source: string,
  site: Record<string, unknown>,
  slug: string,
): Promise<string> {
  const rendered = String(await liquid.parseAndRender(source, { site, page: {} }))
    .split('\n')
    .filter((line) => !line.trimStart().startsWith('|'))
    .join('\n');
  const $ = cheerio.load(renderMarkdown(rendered, `registry-${slug}`), null, false);
  $('h1').first().remove();
  $('.doc-table').remove();
  $('table').remove();
  if (slug === 'index') {
    $('h3, h4')
      .filter((_, el) => /^(Contents|API access|RSS feed)$/.test($(el).text().trim()))
      .each((_, el) => {
        $(el).nextUntil('h1,h2,h3,h4').remove();
        $(el).remove();
      });
  }
  $('h2, h3, h4').each((_, el) => {
    const next = $(el).nextAll().first();
    if (!next.length || /^h[1-4]$/.test(next.prop('tagName')?.toLowerCase() ?? '')) {
      const level = Number(el.tagName.slice(1));
      const nextLevel = next.length ? Number(next.prop('tagName')?.slice(1)) : 0;
      if (!next.length || nextLevel <= level) $(el).remove();
    }
  });
  $('h2, h3, h4').each((_, el) => {
    const id = $(el)
      .text()
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    $(el).attr('id', id);
  });
  return $.html();
}

function buildApi(
  configs: RegistryConfig[],
  docsByRegistry: Map<string, JekyllDoc[]>,
): Record<string, unknown> {
  const api: Record<string, unknown> = { 'registries.json': configs.map((config) => config.slug) };
  for (const config of configs) {
    const docs = docsByRegistry.get(config.slug) ?? [];
    const entries: Record<string, Record<string, unknown>> = {};
    for (const doc of docs) {
      const common = {
        slug: doc.slug,
        description: String(doc.description ?? ''),
        url: doc.url,
        owner: asString(doc.owner) ?? '',
      };
      if (config.slug === 'media-type') {
        entries[doc.slug] = {
          slug: doc.slug,
          name: asString(doc.name) ?? '',
          description: common.description,
          url: common.url,
          owner: common.owner,
          'media-types': doc.media_types ?? null,
          references: doc.references ?? null,
        };
      } else if (config.slug === 'namespace') {
        entries[doc.slug] = {
          slug: doc.slug,
          issue: asString(doc.issue) ?? '',
          description: common.description,
          url: common.url,
          owner: common.owner,
        };
      } else {
        entries[doc.slug] = {
          slug: doc.slug,
          title: doc.title,
          issue: asString(doc.issue) ?? '',
          description: common.description,
          ...(config.slug === 'extension'
            ? {
                owner: common.owner,
                url: common.url,
                objects: doc.objects ?? null,
                schema: doc.schema ?? null,
              }
            : { url: common.url, owner: common.owner }),
          ...(config.slug === 'format'
            ? {
                base_type: Array.isArray(doc.base_type)
                  ? doc.base_type
                  : [String(doc.base_type ?? '')],
              }
            : {}),
        };
      }
    }
    api[`${config.slug}.json`] = entries;
  }
  api['site.json'] = {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    baseurl: '',
    collections: configs.map((config) => ({
      label: config.slug,
      name: config.name,
      order: config.order,
      output: true,
      docs: (docsByRegistry.get(config.slug) ?? []).map((doc) => doc.url),
    })),
  };
  return api;
}

function xml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function buildRss(configs: RegistryConfig[], docsByRegistry: Map<string, JekyllDoc[]>): string {
  const now = new Date().toUTCString();
  const items = configs.flatMap((config) =>
    (docsByRegistry.get(config.slug) ?? []).map((doc) => {
      const url = `${SITE_URL}${doc.url}`;
      const date = doc.date ? new Date(String(doc.date)).toUTCString() : now;
      return [
        '    <item>',
        `      <title>${xml(doc.slug)}</title>`,
        `      <description>${xml(String(doc.description ?? ''))}</description>`,
        `      <category>${config.slug}</category>`,
        `      <pubDate>${date}</pubDate>`,
        `      <link>${url}</link>`,
        `      <guid isPermaLink="true">${url}</guid>`,
        '    </item>',
      ].join('\n');
    }),
  );
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    `    <title>${xml(SITE_TITLE)}</title>`,
    `    <description>${xml(SITE_DESCRIPTION)}</description>`,
    `    <link>${SITE_URL}/</link>`,
    `    <atom:link href="${SITE_URL}/rss/feed.xml" rel="self" type="application/rss+xml" />`,
    ...items,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');
}

import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import matter from 'gray-matter';
import type { SchemaMinor, SchemaPage } from '../../src/lib/types.ts';
import { codeBlockMarkup, highlight } from './html.ts';

const DATE = /^\d{4}-\d{2}-\d{2}$/;

async function directories(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  return entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name);
}

export type ParsedSchemas = { minors: SchemaMinor[]; pages: SchemaPage[]; rawFiles: string[] };

export async function loadSchemas(family: string): Promise<ParsedSchemas> {
  const minors: SchemaMinor[] = [];
  const pages: SchemaPage[] = [];
  const rawFiles: string[] = [];
  const minorDirs = (await directories(family)).filter((name) => /^\d+\.\d+$/.test(name));
  minorDirs.sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));
  for (const minor of minorDirs) {
    const kinds = [];
    const kindDirs = (await directories(path.join(family, minor))).sort(
      (a, b) => order(a) - order(b),
    );
    for (const kind of kindDirs) {
      const dir = path.join(family, minor, kind);
      const files = await readdir(dir);
      for (const file of files) {
        if (!file.endsWith('.md') && (await stat(path.join(dir, file))).isFile()) {
          rawFiles.push(path.join(dir, file));
        }
      }
      const dates = files
        .filter((file) => DATE.test(file))
        .sort()
        .reverse();
      const iterations = [];
      for (const date of dates) {
        const hasPage = files.includes(`${date}.md`);
        const base = `/${family}/${minor}/${kind}/${date}`;
        iterations.push({ date, url: base, pageUrl: hasPage ? `${base}.html` : null });
        if (hasPage) {
          const front = matter(await readFile(path.join(dir, `${date}.md`), 'utf8'));
          const json = await readFile(path.join(dir, date), 'utf8');
          pages.push({
            family,
            minor,
            kind,
            date,
            title: String(front.data.title ?? `${kind} ${date}`),
            rawUrl: base,
            json,
            html: codeBlockMarkup(highlight(json, 'json'), json, 'json'),
          });
        }
      }
      if (iterations.length) kinds.push({ kind, iterations });
    }
    if (kinds.length) minors.push({ minor, kinds });
  }
  return { minors, pages, rawFiles };
}

function order(kind: string): number {
  return ['schema', 'schema-base', 'meta', 'dialect'].indexOf(kind) + 1 || 99;
}

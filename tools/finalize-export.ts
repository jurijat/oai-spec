import { copyFile, mkdir, readFile, readdir, rename, rm, stat } from 'node:fs/promises';
import path from 'node:path';

const OUT = 'out';

async function walk(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((entry) => {
      const full = path.join(dir, entry.name);
      return entry.isDirectory() ? walk(full) : Promise.resolve([full]);
    }),
  );
  return nested.flat();
}

async function exists(file: string): Promise<boolean> {
  try {
    await stat(file);
    return true;
  } catch {
    return false;
  }
}

async function removeRscPayloads(): Promise<number> {
  let removed = 0;
  for (const file of await walk(OUT)) {
    const base = path.basename(file);
    if (
      base.startsWith('__next.') ||
      (file.endsWith('.txt') && (await exists(`${file.slice(0, -4)}.html`)))
    ) {
      await rm(file);
      removed += 1;
    } else if (file.endsWith('.html.txt')) {
      await rm(file);
      removed += 1;
    }
  }
  await removeEmptyDirs(OUT);
  return removed;
}

async function removeEmptyDirs(dir: string): Promise<boolean> {
  const entries = await readdir(dir, { withFileTypes: true });
  let empty = true;
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory() && (await removeEmptyDirs(full))) continue;
    empty = false;
  }
  if (empty && dir !== OUT) await rm(dir, { recursive: true });
  return empty;
}

async function main(): Promise<void> {
  const removed = await removeRscPayloads();
  const files = await walk(OUT);
  let renamed = 0;
  for (const file of files) {
    if (file.endsWith('.html.html')) {
      await rename(file, file.slice(0, -'.html'.length));
      renamed += 1;
    }
  }

  const families = JSON.parse(await readFile('.content/families.json', 'utf8')) as { id: string }[];
  const registries = JSON.parse(await readFile('.content/registries.json', 'utf8')) as {
    registries: { slug: string }[];
  };
  const indexRoutes = [
    ...families.map((family) => family.id),
    'registry',
    ...registries.registries.map((registry) => `registry/${registry.slug}`),
  ];
  for (const route of indexRoutes) {
    const source = path.join(OUT, `${route}.html`);
    if (!(await exists(source))) continue;
    await mkdir(path.join(OUT, route), { recursive: true });
    await rename(source, path.join(OUT, route, 'index.html'));
  }

  const rawFiles = JSON.parse(await readFile('.content/raw-files.json', 'utf8')) as string[];
  for (const file of rawFiles) {
    await mkdir(path.join(OUT, path.dirname(file)), { recursive: true });
    await copyFile(file, path.join(OUT, file));
  }
  console.log(
    `export: ${removed} RSC payload files removed, ${renamed} pages renamed, ${indexRoutes.length} directory indexes, ${rawFiles.length} schema files copied`,
  );
}

await main();

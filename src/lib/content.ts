import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { cache } from 'react';
import type { RegistriesIndex, Registry, SchemaPage, SpecDoc, SpecFamily } from '@/lib/types';

const CONTENT = path.join(process.cwd(), '.content');

async function readJson<T>(...parts: string[]): Promise<T> {
  return JSON.parse(await readFile(path.join(CONTENT, ...parts), 'utf8')) as T;
}

export const getFamilies = cache(() => readJson<SpecFamily[]>('families.json'));

export const getFamily = cache(async (id: string) => {
  const families = await getFamilies();
  return families.find((family) => family.id === id) ?? null;
});

export const getSpec = cache((family: string, file: string) =>
  readJson<SpecDoc>('specs', family, `${file}.json`),
);

export const getRegistries = cache(() => readJson<RegistriesIndex>('registries.json'));

export const getRegistry = cache(async (slug: string): Promise<Registry | null> => {
  const { registries } = await getRegistries();
  return registries.find((registry) => registry.slug === slug) ?? null;
});

export const getSchemaPages = cache(() => readJson<SchemaPage[]>('schema-pages.json'));

export function resolveFile(family: SpecFamily, file: string): string | null {
  if (family.versions.some((version) => version.file === file)) return file;
  return family.aliases.find((alias) => alias.file === file)?.target ?? null;
}

export function sortedRegistries(registries: Registry[]): Registry[] {
  return [...registries].sort((a, b) => a.shortName.localeCompare(b.shortName));
}

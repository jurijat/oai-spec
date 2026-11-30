import { getFamilies, getSpec, resolveFile } from '@/lib/content';

export async function specLandingParams(): Promise<{ family: string; slug: string }[]> {
  const families = await getFamilies();
  return families.flatMap((family) => [
    ...family.versions.map((version) => ({ family: family.id, slug: `${version.file}.html` })),
    ...family.aliases.map((alias) => ({ family: family.id, slug: `${alias.file}.html` })),
  ]);
}

export async function loadLanding(familyId: string, slug: string) {
  const families = await getFamilies();
  const family = families.find((item) => item.id === familyId);
  if (!family || !slug.endsWith('.html')) return null;
  const requested = slug.replace(/\.html$/, '');
  const file = resolveFile(family, requested);
  if (!file) return null;
  const doc = await getSpec(family.id, file);
  return { family, doc, page: doc.pages[0], alias: requested !== file };
}

export async function loadSection(familyId: string, file: string, section: string) {
  const families = await getFamilies();
  const family = families.find((item) => item.id === familyId);
  if (!family || !family.versions.some((version) => version.file === file)) return null;
  const doc = await getSpec(family.id, file);
  const page = doc.pages.find((item) => item.slug === section);
  return page ? { family, doc, page } : null;
}

import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SpecView } from '@/components/SpecView';
import { getFamilies } from '@/lib/content';
import { loadSection } from '@/lib/routes';

type Params = { family: string; slug: string; section: string };

export const dynamicParams = false;

export async function generateStaticParams(): Promise<Params[]> {
  const families = await getFamilies();
  return families.flatMap((family) =>
    family.versions.flatMap((version) =>
      version.pageSlugs
        .filter(Boolean)
        .map((section) => ({ family: family.id, slug: version.file, section })),
    ),
  );
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { family, slug, section } = await params;
  const loaded = await loadSection(family, slug, section);
  if (!loaded) return {};
  const { doc, page } = loaded;
  return {
    title: `${[page.secno, page.title].filter(Boolean).join(' ')} – ${doc.title}`,
    alternates: { canonical: page.url },
  };
}

export default async function SpecSectionPage({ params }: { params: Promise<Params> }) {
  const { family, slug, section } = await params;
  const loaded = await loadSection(family, slug, section);
  if (!loaded) notFound();
  return <SpecView family={loaded.family} doc={loaded.doc} page={loaded.page} />;
}

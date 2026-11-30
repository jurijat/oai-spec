import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SpecView } from '@/components/SpecView';
import { loadLanding, specLandingParams } from '@/lib/routes';

type Params = { family: string; slug: string };

export const dynamicParams = false;

export function generateStaticParams(): Promise<Params[]> {
  return specLandingParams();
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { family, slug } = await params;
  const loaded = await loadLanding(family, slug);
  if (!loaded) return {};
  return {
    title: loaded.doc.title,
    description: loaded.doc.leadHtml.replace(/<[^>]+>/g, ''),
    alternates: { canonical: loaded.doc.url },
  };
}

export default async function SpecLandingPage({ params }: { params: Promise<Params> }) {
  const { family, slug } = await params;
  const loaded = await loadLanding(family, slug);
  if (!loaded) notFound();
  return <SpecView family={loaded.family} doc={loaded.doc} page={loaded.page} />;
}

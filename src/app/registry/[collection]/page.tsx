import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DocsPager } from '@/components/DocsPager';
import { RegistryTable, type RegistryRow } from '@/components/RegistryTable';
import { SitePage } from '@/components/SitePage';
import { getRegistries, getRegistry, sortedRegistries } from '@/lib/content';
import { withBaseHtml } from '@/lib/site';

type Params = { collection: string };

export const dynamicParams = false;

export async function generateStaticParams(): Promise<Params[]> {
  const { registries } = await getRegistries();
  return registries.map((registry) => ({ collection: registry.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const registry = await getRegistry((await params).collection);
  return registry
    ? { title: registry.name, description: registry.lead, alternates: { canonical: registry.url } }
    : {};
}

export default async function RegistryPage({ params }: { params: Promise<Params> }) {
  const registry = await getRegistry((await params).collection);
  if (!registry) notFound();
  const { registries } = await getRegistries();
  const ordered = sortedRegistries(registries);
  const index = ordered.findIndex((item) => item.slug === registry.slug);
  const prev = ordered[index - 1];
  const next = ordered[index + 1];
  const rows: RegistryRow[] = registry.entries.map((entry) => ({
    slug: entry.slug,
    url: entry.url,
    title: entry.title,
    deprecated: entry.deprecated,
    search: `${entry.slug} ${entry.title} ${entry.description}`.toLowerCase(),
    fields: entry.fields,
  }));
  return (
    <SitePage
      currentHref={registry.url}
      openSection="registry"
      crumbs={[
        { label: 'Registries', href: '/registry/' },
        { label: registry.shortName, href: registry.url },
      ]}
      title={registry.name}
      lead={registry.lead}
    >
      <RegistryTable
        columns={registry.columns}
        rows={rows}
        noun={registry.shortName.toLowerCase()}
        filterKey={registry.filterKey}
        filterLabel={registry.filterLabel}
      />
      {registry.proseHtml.trim() ? (
        <div
          className="doc mt-4 max-w-prose"
          dangerouslySetInnerHTML={{ __html: withBaseHtml(registry.proseHtml) }}
        />
      ) : null}
      <DocsPager
        prev={prev ? { label: prev.shortName, href: prev.url } : null}
        next={next ? { label: next.shortName, href: next.url } : null}
      />
    </SitePage>
  );
}

import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DocsPager } from '@/components/DocsPager';
import { Metadata as MetadataBox, type MetadataRow } from '@/components/Metadata';
import { SitePage } from '@/components/SitePage';
import { getRegistries, getRegistry } from '@/lib/content';
import { withBase, withBaseHtml } from '@/lib/site';
import type { Registry, RegistryEntry } from '@/lib/types';

type Params = { collection: string; entry: string };

export const dynamicParams = false;

export async function generateStaticParams(): Promise<Params[]> {
  const { registries } = await getRegistries();
  return registries.flatMap((registry) =>
    registry.entries.map((entry) => ({ collection: registry.slug, entry: entry.slug })),
  );
}

async function load(params: Params) {
  const registry = await getRegistry(params.collection);
  const index = registry?.entries.findIndex((entry) => entry.slug === params.entry) ?? -1;
  return registry && index >= 0 ? { registry, entry: registry.entries[index], index } : null;
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const loaded = await load(await params);
  if (!loaded) return {};
  return {
    title: `${loaded.entry.title} – ${loaded.registry.name}`,
    description: loaded.entry.description,
    alternates: { canonical: loaded.entry.url },
  };
}

function rows(registry: Registry, entry: RegistryEntry): MetadataRow[] {
  const result: MetadataRow[] = [];
  for (const column of registry.columns) {
    if (['slug', 'description'].includes(column.key)) continue;
    const value = entry.fields[column.key];
    if (value === null || value === '' || (Array.isArray(value) && !value.length)) continue;
    if (typeof value === 'object' && !Array.isArray(value)) {
      result.push({ key: column.label, value: <a href={withBase(value.href)}>{value.label}</a> });
    } else if (column.kind === 'issue') {
      result.push({
        key: column.label,
        value: (
          <a href={`https://github.com/OAI/OpenAPI-Specification/issues/${value}`}>#{value}</a>
        ),
      });
    } else {
      result.push({
        key: column.label,
        value: (
          <span className="font-mono text-code">
            {Array.isArray(value) ? value.join(', ') : value}
          </span>
        ),
      });
    }
  }
  if (entry.owner) {
    result.push({
      key: 'Owner',
      value: <a href={`https://github.com/${entry.owner}`}>@{entry.owner}</a>,
    });
  }
  if (entry.deprecated) result.push({ key: 'Status', value: 'Deprecated' });
  return result;
}

export default async function RegistryEntryPage({ params }: { params: Promise<Params> }) {
  const loaded = await load(await params);
  if (!loaded) notFound();
  const { registry, entry, index } = loaded;
  const prev = registry.entries[index - 1];
  const next = registry.entries[index + 1];
  const metadata = rows(registry, entry);
  return (
    <SitePage
      currentHref={registry.url}
      openSection="registry"
      crumbs={[
        { label: 'Registries', href: '/registry/' },
        { label: registry.shortName, href: registry.url },
        { label: entry.title, href: entry.url },
      ]}
      title={
        <span className={registry.slug === 'media-type' ? undefined : 'font-mono tracking-normal'}>
          {entry.title}
        </span>
      }
      lead={
        <span
          className="[&_a]:text-text-link [&_a]:underline [&_code]:font-mono"
          dangerouslySetInnerHTML={{ __html: withBaseHtml(entry.descriptionHtml) }}
        />
      }
    >
      {metadata.length ? <MetadataBox rows={metadata} /> : null}
      <div
        className="doc mt-4 max-w-prose"
        dangerouslySetInnerHTML={{ __html: withBaseHtml(entry.html) }}
      />
      <DocsPager
        prev={prev ? { label: prev.title, href: prev.url } : null}
        next={next ? { label: next.title, href: next.url } : null}
      />
    </SitePage>
  );
}

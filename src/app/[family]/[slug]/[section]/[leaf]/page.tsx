import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Metadata as MetadataBox } from '@/components/Metadata';
import { SitePage } from '@/components/SitePage';
import { getFamily, getSchemaPages } from '@/lib/content';
import { SITE_URL, withBase } from '@/lib/site';

type Params = { family: string; slug: string; section: string; leaf: string };

export const dynamicParams = false;

export async function generateStaticParams(): Promise<Params[]> {
  const pages = await getSchemaPages();
  return pages.map((page) => ({
    family: page.family,
    slug: page.minor,
    section: page.kind,
    leaf: `${page.date}.html`,
  }));
}

async function load(params: Params) {
  const pages = await getSchemaPages();
  const page = pages.find(
    (item) =>
      item.family === params.family &&
      item.minor === params.slug &&
      item.kind === params.section &&
      `${item.date}.html` === params.leaf,
  );
  const family = await getFamily(params.family);
  return page && family ? { page, family } : null;
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const loaded = await load(await params);
  return loaded ? { title: loaded.page.title } : {};
}

export default async function SchemaPage({ params }: { params: Promise<Params> }) {
  const loaded = await load(await params);
  if (!loaded) notFound();
  const { page, family } = loaded;
  return (
    <SitePage
      currentHref={`/${family.id}/`}
      openSection={family.id}
      crumbs={[
        { label: family.name, href: `/${family.id}/` },
        { label: 'Schema iterations', href: `/${family.id}/#schemas` },
        { label: `${page.minor}/${page.kind}/${page.date}`, href: `${page.rawUrl}.html` },
      ]}
      title={page.title}
    >
      <MetadataBox
        rows={[
          { key: 'Version', value: `v${page.minor}` },
          { key: 'Schema', value: page.kind },
          { key: 'Iteration', value: page.date },
          {
            key: 'Download',
            value: <a href={withBase(page.rawUrl)}>{`${SITE_URL}${page.rawUrl}`}</a>,
          },
        ]}
      />
      <div className="doc mt-4 max-w-content" dangerouslySetInnerHTML={{ __html: page.html }} />
    </SitePage>
  );
}

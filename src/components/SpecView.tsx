import { Breadcrumbs } from '@/components/Breadcrumbs';
import { DocsPager } from '@/components/DocsPager';
import { Lozenge } from '@/components/Lozenge';
import { Metadata, type MetadataRow } from '@/components/Metadata';
import { OnThisPage } from '@/components/OnThisPage';
import { PageShell } from '@/components/PageShell';
import { SiteNav } from '@/components/SiteNav';
import { SpecContents } from '@/components/SpecContents';
import { VersionSelect } from '@/components/VersionSelect';
import { getFamilies, getRegistries } from '@/lib/content';
import { navSections } from '@/lib/nav';
import { withBase, withBaseHtml } from '@/lib/site';
import type { LinkItem, SpecDoc, SpecFamily, SpecPage } from '@/lib/types';

const SITE = /^https?:\/\/spec\.openapis\.org/;

function local(href: string): string {
  return href.replace(SITE, '') || '/';
}

function Link({ item }: { item: LinkItem }) {
  return <a href={withBase(local(item.href))}>{item.label}</a>;
}

function metadataRows(doc: SpecDoc): { rows: MetadataRow[]; more: MetadataRow[] } {
  const { meta } = doc;
  const rows: MetadataRow[] = [];
  if (meta.thisVersion) rows.push({ key: 'This version', value: <Link item={meta.thisVersion} /> });
  if (meta.latestPublished) {
    rows.push({ key: 'Latest published', value: <Link item={meta.latestPublished} /> });
  }
  if (meta.editors.length) rows.push({ key: 'Editors', value: meta.editors.join(', ') });
  const [participate, ...otherParticipate] = meta.participate;
  if (participate) rows.push({ key: 'Participate', value: <Link item={participate} /> });
  const more: MetadataRow[] = [];
  if (meta.editorsDraft)
    more.push({ key: 'Editor’s draft', value: <Link item={meta.editorsDraft} /> });
  if (meta.formerEditors.length)
    more.push({ key: 'Former editors', value: meta.formerEditors.join(', ') });
  if (otherParticipate.length) {
    more.push({
      key: 'Contribute',
      value: (
        <span className="flex flex-wrap gap-x-4">
          {otherParticipate.map((item) => (
            <Link key={item.href} item={item} />
          ))}
        </span>
      ),
    });
  }
  if (meta.otherVersions.length) {
    more.push({
      key: 'Other versions',
      value: (
        <span className="flex flex-wrap gap-x-4">
          {meta.otherVersions.map((item) => (
            <a key={item.href} href={withBase(local(item.href))}>
              {local(item.href)
                .replace(/^\/[a-z]+\//, '')
                .replace(/\.html$/, '')}
            </a>
          ))}
        </span>
      ),
    });
  }
  return { rows, more };
}

function versionOptions(family: SpecFamily, page: SpecPage): { label: string; href: string }[] {
  return family.versions.map((version) => ({
    label: `v${version.version}${version.isLatest ? ' (latest)' : ''}`,
    href:
      page.slug && version.pageSlugs.includes(page.slug)
        ? `/${family.id}/${version.file}/${page.slug}`
        : version.url,
  }));
}

type SpecViewProps = { family: SpecFamily; doc: SpecDoc; page: SpecPage; canonical?: string };

export async function SpecView({ family, doc, page }: SpecViewProps) {
  const [families, { registries }] = await Promise.all([getFamilies(), getRegistries()]);
  const options = versionOptions(family, page);
  const current = page.url;
  const landing = page.slug === '';
  const { rows, more } = metadataRows(doc);
  const crumbs: LinkItem[] = [
    { label: 'Specifications', href: '/#specifications' },
    { label: family.name, href: `/${family.id}/` },
    { label: `v${doc.version}`, href: doc.url },
  ];

  return (
    <PageShell
      variant="spec"
      searchIndex={`/search/${family.id}-${doc.file}.json`}
      anchorsUrl={`/anchors/${family.id}/${doc.file}.json`}
      sectionBar={<VersionSelect options={options} value={current} />}
      drawerControls={<VersionSelect options={options} value={current} size="lg" />}
      sidebar={
        <>
          <div className="max-lg:hidden">
            <VersionSelect options={options} value={current} />
          </div>
          <div className="h-4 max-lg:hidden" />
          <SiteNav
            sections={navSections(families, registries)}
            currentHref={current}
            hideSections
            after={{ [family.id]: <SpecContents entries={doc.toc} currentPage={page.slug} /> }}
          />
        </>
      }
      toc={<OnThisPage headings={page.headings} editUrl={doc.sourceUrl} issueUrl={doc.issuesUrl} />}
    >
      <Breadcrumbs items={crumbs} />
      {landing ? (
        <>
          <div className="mt-4 flex flex-col gap-3 pb-2 pt-8">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <h1 className="text-h1">{doc.name}</h1>
              <Lozenge variant={doc.isLatest ? 'brand' : 'neutral'}>
                {`v${doc.version}${doc.isLatest ? ' · Latest' : ''}`}
              </Lozenge>
            </div>
            {doc.leadHtml ? (
              <p
                className="text-lead text-text-secondary"
                dangerouslySetInnerHTML={{ __html: withBaseHtml(doc.leadHtml) }}
              />
            ) : null}
          </div>
          <Metadata rows={rows} more={more} moreLabel="Show former editors and all versions" />
          {doc.abstractRestHtml ? (
            <div
              className="doc mt-4"
              dangerouslySetInnerHTML={{ __html: withBaseHtml(doc.abstractRestHtml) }}
            />
          ) : null}
        </>
      ) : null}
      <div className="doc mt-4" dangerouslySetInnerHTML={{ __html: withBaseHtml(page.html) }} />
      <DocsPager prev={page.prev} next={page.next} />
    </PageShell>
  );
}

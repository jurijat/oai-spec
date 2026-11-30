import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { HeadingAnchor } from '@/components/HeadingAnchor';
import { Lozenge } from '@/components/Lozenge';
import { SitePage } from '@/components/SitePage';
import { getFamilies, getFamily } from '@/lib/content';
import { withBase, withBaseHtml } from '@/lib/site';

type Params = { family: string };

export const dynamicParams = false;

export async function generateStaticParams(): Promise<Params[]> {
  const families = await getFamilies();
  return families.map((family) => ({ family: family.id }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const family = await getFamily((await params).family);
  return family
    ? {
        title: family.name,
        description: family.description,
        alternates: { canonical: `/${family.id}/` },
      }
    : {};
}

function formatDate(value: string | null): string {
  if (!value) return '—';
  return new Date(`${value}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export default async function FamilyPage({ params }: { params: Promise<Params> }) {
  const family = await getFamily((await params).family);
  if (!family) notFound();
  return (
    <SitePage
      currentHref={`/${family.id}/`}
      openSection={family.id}
      crumbs={[
        { label: 'Specifications', href: '/#specifications' },
        { label: family.name, href: `/${family.id}/` },
      ]}
      title={family.name}
      lead={family.description}
    >
      <HeadingAnchor id="versions" title="Specification versions" className="mt-4" />
      <div className="doc-table mt-4">
        <table>
          <thead>
            <tr>
              <th className="w-[200px]">Version</th>
              <th>Published</th>
              <th className="w-[160px]">Status</th>
            </tr>
          </thead>
          <tbody>
            {family.versions.map((version) => (
              <tr key={version.file}>
                <td>
                  <a
                    href={withBase(version.url)}
                    className="font-mono text-code font-medium text-text-link hover:underline"
                  >
                    v{version.version}
                  </a>
                </td>
                <td className="text-body-sm">{formatDate(version.published)}</td>
                <td>{version.isLatest ? <Lozenge variant="brand">Latest</Lozenge> : null}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {family.schemas.length ? (
        <>
          <HeadingAnchor id="schemas" title="Schema iterations" className="mt-4" />
          <div
            className="doc mt-4 max-w-prose"
            dangerouslySetInnerHTML={{ __html: withBaseHtml(family.introHtml) }}
          />
          <div className="doc-table mt-4">
            <table>
              <thead>
                <tr>
                  <th className="w-[100px]">Version</th>
                  <th className="w-[160px]">Schema</th>
                  <th className="w-[180px]">Latest</th>
                  <th>Iterations</th>
                </tr>
              </thead>
              <tbody>
                {family.schemas.flatMap((minor) =>
                  minor.kinds.map((kind, index) => {
                    const [latest, ...older] = kind.iterations;
                    return (
                      <tr key={`${minor.minor}-${kind.kind}`}>
                        <td className="font-mono text-code">
                          {index === 0 ? `v${minor.minor}` : ''}
                        </td>
                        <td className="font-mono text-code">{kind.kind}</td>
                        <td className="font-mono text-code">
                          <a
                            href={withBase(latest.pageUrl ?? latest.url)}
                            className="text-text-link hover:underline"
                          >
                            {latest.date}
                          </a>
                        </td>
                        <td className="font-mono text-code-sm leading-[22px] text-text-secondary">
                          <span className="flex flex-wrap gap-x-3">
                            <a
                              href={withBase(latest.url)}
                              className="text-text-link hover:underline"
                            >
                              download
                            </a>
                            {older.map((iteration) => (
                              <a
                                key={iteration.date}
                                href={withBase(iteration.url)}
                                className="hover:text-text-link hover:underline"
                              >
                                {iteration.date}
                              </a>
                            ))}
                          </span>
                        </td>
                      </tr>
                    );
                  }),
                )}
              </tbody>
            </table>
          </div>
        </>
      ) : null}
    </SitePage>
  );
}

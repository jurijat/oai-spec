import { DocsCard } from '@/components/DocsCard';
import { HeadingAnchor } from '@/components/HeadingAnchor';
import { PageShell } from '@/components/PageShell';
import { SiteNav } from '@/components/SiteNav';
import { getFamilies, getRegistries } from '@/lib/content';
import { navSections } from '@/lib/nav';
import { SITE_DESCRIPTION, SITE_NAME, withBase } from '@/lib/site';

export default async function HomePage() {
  const [families, { registries }] = await Promise.all([getFamilies(), getRegistries()]);
  return (
    <PageShell
      variant="site"
      sidebar={<SiteNav sections={navSections(families, registries)} currentHref="/" />}
    >
      <div className="flex max-w-prose flex-col gap-3 pb-2">
        <h1 className="text-h1">{SITE_NAME}</h1>
        <p className="text-lead text-text-secondary">{SITE_DESCRIPTION}</p>
        <p className="text-pointer [&_a]:text-text-link [&_a]:underline [&_a]:decoration-1 [&_a]:underline-offset-[3px]">
          Looking for guides and examples? Visit{' '}
          <a href="https://learn.openapis.org/">Learn OpenAPI</a>. For community tools, see{' '}
          <a href="https://tools.openapis.org/">OpenAPI Tooling</a>.
        </p>
      </div>

      <HeadingAnchor id="specifications" title="Specifications" className="mt-4" />
      <div className="mt-4 grid gap-6 max-md:gap-4 md:grid-cols-2 xl:grid-cols-3">
        {families.map((family) => {
          const latest = family.versions.find((version) => version.isLatest);
          return (
            <DocsCard
              key={family.id}
              href={`/${family.id}/`}
              title={family.name}
              badge={latest ? `v${latest.version}` : 'Latest'}
              description={family.description}
              linkLabel="All versions"
            />
          );
        })}
      </div>

      <HeadingAnchor
        id="registries"
        title="Registries"
        className="mt-4"
        description={
          <p className="max-w-prose">
            Registries record values that are defined outside the specifications so they can evolve
            independently.
          </p>
        }
      />
      <div className="doc-table mt-4">
        <table className="registry-table">
          <thead>
            <tr>
              <th className="w-[260px]">Registry</th>
              <th>Contents</th>
            </tr>
          </thead>
          <tbody>
            {registries.map((registry) => (
              <tr key={registry.slug}>
                <td>
                  <a
                    href={withBase(registry.url)}
                    className="font-mono text-code text-text-link hover:underline"
                  >
                    {registry.shortName}
                  </a>
                </td>
                <td className="text-body-sm">{registry.summary}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </PageShell>
  );
}

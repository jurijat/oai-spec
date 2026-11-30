import { DocsHeader } from '@/components/DocsHeader';
import { Drawer, SearchFieldButton } from '@/components/Drawer';
import { Icon } from '@/components/Icon';
import { LiteFooter } from '@/components/LiteFooter';
import { LiteHeader } from '@/components/LiteHeader';
import { SearchDialog } from '@/components/SearchDialog';
import { SiteNav } from '@/components/SiteNav';
import { SpecOverview } from '@/components/SpecOverview';
import { SpecTabs } from '@/components/SpecTabs';
import { getFamilies, getRegistries } from '@/lib/content';
import { navSections } from '@/lib/nav';
import { SITE_DESCRIPTION, SITE_NAME, withBase } from '@/lib/site';

const SEARCH_PLACEHOLDER = 'Search publications';

const SECTION_SPACING = 'mt-12 md:mt-14 lg:mt-16';

export default async function HomePage() {
  const [families, { registries }] = await Promise.all([getFamilies(), getRegistries()]);
  const links = [
    ...families.map((family) => ({ label: family.short, href: `/${family.id}/` })),
    { label: 'Registries', href: '/registry/' },
  ];
  const tabs = families.map((family) => ({
    id: family.id,
    label: family.short,
    version: `v${family.versions.find((version) => version.isLatest)?.version ?? family.latest}`,
  }));

  return (
    <div className="lite-page flex min-h-dvh flex-col bg-lite-page">
      <a
        href="#main"
        className="sr-only z-dialog rounded-sm bg-field px-3 py-2 text-label focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <LiteHeader links={links} searchPlaceholder={SEARCH_PLACEHOLDER} />
      <DocsHeader searchPlaceholder={SEARCH_PLACEHOLDER} className="lg:hidden" />
      <Drawer
        mobileOnly
        controls={
          <SearchFieldButton size="lg" className="w-full" placeholder={SEARCH_PLACEHOLDER} />
        }
      >
        <SiteNav sections={navSections(families, registries)} currentHref="/" />
      </Drawer>

      <main id="main" className="flex-1 pb-12 pt-8 md:pb-24 md:pt-18">
        <div className="mx-auto max-w-lite px-5 md:px-10 lg:px-20">
          <div className="flex flex-col gap-4">
            <h1 className="text-lite-display text-lite-heading">{SITE_NAME}</h1>
            <p className="max-w-prose text-lite-lead text-lite-secondary">{SITE_DESCRIPTION}</p>
            <p className="flex flex-wrap gap-x-1.5 gap-y-0.5 text-lite-small text-lite-tertiary">
              <span>Looking for guides and examples?</span>
              <a href="https://learn.openapis.org/" className="text-lite-accent hover:underline">
                Learn OpenAPI
              </a>
              <span aria-hidden="true">·</span>
              <a href="https://tools.openapis.org/" className="text-lite-accent hover:underline">
                OpenAPI Tooling
              </a>
            </p>
          </div>

          <section
            id="specifications"
            aria-labelledby="specifications-title"
            className={SECTION_SPACING}
          >
            <h2 id="specifications-title" className="text-lite-label text-lite-tertiary">
              Specifications
            </h2>
            <SpecTabs tabs={tabs}>
              {families.map((family) => (
                <SpecOverview key={family.id} family={family} />
              ))}
            </SpecTabs>
          </section>

          <section id="registries" aria-labelledby="registries-title" className={SECTION_SPACING}>
            <h2 id="registries-title" className="text-lite-h2 text-lite-heading">
              Registries
            </h2>
            <p className="mt-1.5 text-lite-body text-lite-secondary">
              Values defined outside the specifications, with documentation, API and RSS access.
            </p>
            <a
              href={withBase('/registry/')}
              className="mt-1.5 block w-fit text-lite-small text-lite-accent hover:underline"
            >
              Registry page: documentation, API and RSS
            </a>
            <ul role="list" className="mt-5 grid gap-3 md:grid-cols-2 md:gap-4 xl:grid-cols-3">
              {registries.map((registry) => (
                <li key={registry.slug} className="flex">
                  <a
                    href={withBase(registry.url)}
                    className="flex flex-1 items-center gap-3 rounded-md bg-lite-surface px-5 py-4 transition-colors hover:bg-lite-surface-hover"
                  >
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="text-lite-label text-lite-heading">
                        {registry.shortName}
                      </span>
                      <span className="text-lite-small text-lite-secondary">
                        {registry.summary}
                      </span>
                    </span>
                    <Icon name="chevronRight" className="text-lite-secondary" />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>

      <LiteFooter />
      <SearchDialog indexUrl="/search/site.json" placeholder={SEARCH_PLACEHOLDER} />
    </div>
  );
}

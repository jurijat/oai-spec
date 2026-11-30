import type { ReactNode } from 'react';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { PageShell } from '@/components/PageShell';
import { SiteNav } from '@/components/SiteNav';
import { getFamilies, getRegistries } from '@/lib/content';
import { navSections } from '@/lib/nav';
import type { LinkItem } from '@/lib/types';

type SitePageProps = {
  currentHref: string;
  openSection?: string | null;
  crumbs: LinkItem[];
  title: ReactNode;
  lead?: ReactNode;
  children: ReactNode;
};

export async function SitePage({
  currentHref,
  openSection,
  crumbs,
  title,
  lead,
  children,
}: SitePageProps) {
  const [families, { registries }] = await Promise.all([getFamilies(), getRegistries()]);
  return (
    <PageShell
      variant="site"
      sidebar={
        <SiteNav
          sections={navSections(families, registries)}
          currentHref={currentHref}
          openSection={openSection}
        />
      }
    >
      <Breadcrumbs items={crumbs} />
      <div className="mt-4 flex max-w-prose flex-col gap-3 pb-2 pt-8">
        <h1 className="text-h1">{title}</h1>
        {lead ? <div className="text-lead text-text-secondary">{lead}</div> : null}
      </div>
      {children}
    </PageShell>
  );
}

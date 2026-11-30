import clsx from 'clsx';
import type { ReactNode } from 'react';
import { DocBehavior } from '@/components/DocBehavior';
import { DocsHeader } from '@/components/DocsHeader';
import { Drawer, SearchFieldButton } from '@/components/Drawer';
import { Footer } from '@/components/Footer';
import { IconSprite } from '@/components/Icon';
import { SearchDialog } from '@/components/SearchDialog';
import { SIDEBAR_SCRIPT } from '@/lib/sidebar';

type PageShellProps = {
  variant: 'site' | 'spec';
  sidebar: ReactNode;
  drawerControls?: ReactNode;
  sectionBar?: ReactNode;
  toc?: ReactNode;
  searchIndex?: string;
  searchPlaceholder?: string;
  anchorsUrl?: string;
  children: ReactNode;
};

export function PageShell({
  variant,
  sidebar,
  drawerControls,
  sectionBar,
  toc,
  searchIndex = '/search/site.json',
  searchPlaceholder = 'Search the spec',
  anchorsUrl,
  children,
}: PageShellProps) {
  return (
    <>
      <IconSprite />
      <a
        href="#main"
        className="sr-only z-dialog rounded-sm bg-field px-3 py-2 text-label focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <DocsHeader searchPlaceholder={searchPlaceholder} />
      {sectionBar ? (
        <div className="border-b border-border-subtle bg-bg-primary px-5 py-2 lg:hidden">
          {sectionBar}
        </div>
      ) : null}
      <div className="flex lg:min-h-[calc(100dvh-var(--header-height)-var(--footer-height))]">
        <Drawer
          controls={
            <>
              <SearchFieldButton size="lg" className="w-full" placeholder={searchPlaceholder} />
              {drawerControls}
            </>
          }
        >
          {sidebar}
        </Drawer>
        <script dangerouslySetInnerHTML={{ __html: SIDEBAR_SCRIPT }} />
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex flex-1 items-start">
            <main
              id="main"
              className={clsx(
                'min-w-0 flex-1 px-5 pb-16 pt-6 md:px-10 md:pt-8 lg:px-12 lg:pb-20 lg:pt-10',
                variant === 'spec'
                  ? 'xl:w-[784px] xl:flex-none xl:px-8 desk:w-[920px] desk:pl-20 desk:pr-[120px]'
                  : 'xl:px-16 xl:pb-24 xl:pt-12 desk:px-20 wide:px-24 wide:pt-14',
              )}
            >
              <div className={variant === 'spec' ? 'max-w-prose' : 'max-w-content wide:max-w-wide'}>
                {children}
              </div>
            </main>
            {toc ? (
              <aside
                aria-label="On this page"
                className="sticky top-header hidden max-h-[calc(100dvh-var(--header-height))] w-toc flex-none self-start overflow-y-auto pb-10 pr-6 pt-10 xl:block"
              >
                {toc}
              </aside>
            ) : null}
          </div>
        </div>
      </div>
      <Footer />
      <SearchDialog indexUrl={searchIndex} placeholder={searchPlaceholder} />
      <DocBehavior anchorsUrl={anchorsUrl} />
    </>
  );
}

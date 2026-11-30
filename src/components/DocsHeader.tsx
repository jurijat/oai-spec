import { Icon } from '@/components/Icon';
import { MenuButton, SearchButton, SearchFieldButton } from '@/components/Drawer';
import { ThemeToggle } from '@/components/ThemeToggle';
import { REPOSITORY_URL, SITE_SHORT_NAME, withBase } from '@/lib/site';

import clsx from 'clsx';

type DocsHeaderProps = { searchPlaceholder: string; className?: string };

export function DocsHeader({ searchPlaceholder, className }: DocsHeaderProps) {
  return (
    <header
      className={clsx(
        'sticky top-0 z-header flex h-header items-center justify-between border-b border-border-subtle bg-bg-primary px-6 max-lg:pl-5 max-lg:pr-3',
        className,
      )}
    >
      <div className="flex items-center gap-4">
        <a
          href={withBase('/')}
          aria-label="OpenAPI Initiative Publications home"
          className="text-icon-primary"
        >
          <span className="logo-mark" aria-hidden="true" />
        </a>
        <span className="h-5 w-px bg-border max-lg:hidden" aria-hidden="true" />
        <a href={withBase('/')} className="text-label text-text-primary max-lg:hidden">
          {SITE_SHORT_NAME}
        </a>
      </div>
      <div className="flex items-center gap-2 max-lg:gap-1">
        <SearchFieldButton
          placeholder={searchPlaceholder}
          className="w-[240px] flex-none max-lg:hidden"
        />
        <a
          href={REPOSITORY_URL}
          aria-label="GitHub repository"
          className="flex items-center justify-center rounded-full p-2 text-icon-primary transition-colors hover:bg-bg-secondary max-lg:hidden"
        >
          <Icon name="github" />
        </a>
        <ThemeToggle className="max-lg:hidden" />
        <SearchButton className="lg:hidden" />
        <MenuButton className="lg:hidden" />
      </div>
    </header>
  );
}

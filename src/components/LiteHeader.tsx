import { LiteSearchButton } from '@/components/Drawer';
import { Icon } from '@/components/Icon';
import { ThemeToggle } from '@/components/ThemeToggle';
import { ICON_BUTTON } from '@/lib/icon-button';
import { REPOSITORY_URL, SITE_SHORT_NAME, withBase } from '@/lib/site';
import type { LinkItem } from '@/lib/types';

type LiteHeaderProps = { links: LinkItem[]; searchPlaceholder: string };

export function LiteHeader({ links, searchPlaceholder }: LiteHeaderProps) {
  return (
    <header className="sticky top-0 z-header h-header border-b border-lite-border bg-lite-page max-lg:hidden">
      <div className="mx-auto flex h-full max-w-lite items-center px-20">
        <a
          href={withBase('/')}
          aria-label="OpenAPI Initiative Publications home"
          className="text-lite-heading"
        >
          <span className="logo-mark" aria-hidden="true" />
        </a>
        <a href={withBase('/')} className="ml-3 text-lite-label text-lite-primary">
          {SITE_SHORT_NAME}
        </a>
        <nav aria-label="Main" className="ml-8">
          <ul role="list" className="flex gap-1">
            {links.map((link) => (
              <li key={link.href}>
                <a
                  href={withBase(link.href)}
                  className="flex h-9 items-center rounded-sm px-3 text-lite-label text-lite-nav transition-colors hover:text-lite-nav-active hover:underline hover:underline-offset-4"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex min-w-0 flex-1 items-center justify-end gap-2 pl-8">
          <LiteSearchButton placeholder={searchPlaceholder} />
          <a href={REPOSITORY_URL} aria-label="GitHub repository" className={ICON_BUTTON.lite}>
            <Icon name="github" />
          </a>
          <ThemeToggle variant="lite" />
        </div>
      </div>
    </header>
  );
}

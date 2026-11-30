'use client';

import clsx from 'clsx';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Icon } from '@/components/Icon';
import { ThemeSwitch } from '@/components/ThemeToggle';
import { REPOSITORY_URL, withBase } from '@/lib/site';

export const MENU_EVENT = 'oai:menu';
export const SEARCH_EVENT = 'oai:search';

export function openSearch(): void {
  window.dispatchEvent(new CustomEvent(SEARCH_EVENT));
}

type DrawerProps = {
  children: ReactNode;
  controls?: ReactNode;
  className?: string;
  mobileOnly?: boolean;
};

export function Drawer({ children, controls, className, mobileOnly }: DrawerProps) {
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLElement>(null);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const onMenu = () => setOpen(true);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    const media = window.matchMedia('(min-width: 1024px)');
    const onMedia = () => media.matches && setOpen(false);
    window.addEventListener(MENU_EVENT, onMenu);
    window.addEventListener('keydown', onKey);
    media.addEventListener('change', onMedia);
    return () => {
      window.removeEventListener(MENU_EVENT, onMenu);
      window.removeEventListener('keydown', onKey);
      media.removeEventListener('change', onMedia);
    };
  }, []);

  useEffect(() => {
    document.documentElement.toggleAttribute('data-drawer-open', open);
    if (open) panel.current?.querySelector<HTMLElement>('[data-drawer-close]')?.focus();
  }, [open]);

  return (
    <>
      <div
        aria-hidden="true"
        onClick={close}
        className={clsx(
          'fixed inset-0 z-drawer bg-scrim transition-opacity lg:hidden',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
      />
      <div
        className={
          mobileOnly
            ? 'lg:hidden'
            : 'lg:-mb-[var(--footer-height)] lg:w-[240px] lg:flex-none lg:self-stretch lg:border-r lg:border-border-subtle xl:w-[256px] desk:w-sidebar'
        }
      >
        <aside
          ref={panel}
          aria-label="Site navigation"
          onClick={(event) => {
            if ((event.target as HTMLElement).closest('a[href]')) close();
          }}
          className={clsx(
            'flex flex-col bg-bg-primary',
            'max-lg:fixed max-lg:inset-y-0 max-lg:left-0 max-lg:z-drawer max-lg:w-drawer max-lg:max-w-[85vw] max-lg:transition-transform',
            open ? 'max-lg:translate-x-0' : 'max-lg:invisible max-lg:-translate-x-full',
            'lg:sticky lg:top-header lg:h-[calc(100dvh-var(--header-height))]',
            className,
          )}
        >
          <div className="flex h-16 flex-none items-center justify-between pl-5 pr-3 lg:hidden">
            <a
              href={withBase('/')}
              aria-label="OpenAPI Initiative Publications home"
              className="text-icon-primary"
            >
              <span className="logo-mark" aria-hidden="true" />
            </a>
            <button
              type="button"
              data-drawer-close
              onClick={close}
              aria-label="Close menu"
              className="flex size-10 items-center justify-center rounded-full text-icon-primary hover:bg-bg-secondary"
            >
              <Icon name="close" />
            </button>
          </div>
          {controls ? (
            <div className="flex flex-none flex-col gap-3 p-4 lg:hidden">{controls}</div>
          ) : null}
          <div
            id="sidebar-scroll"
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 py-2 lg:px-4 lg:pb-[calc(theme(spacing.6)+var(--footer-height))] lg:pt-6"
          >
            {children}
          </div>
          <div className="flex flex-none flex-col gap-2 border-t border-border-subtle px-5 py-3 lg:hidden">
            <div className="flex items-center justify-between">
              <span className="text-body-sm text-text-primary">Dark mode</span>
              <ThemeSwitch />
            </div>
            <div className="flex gap-5 text-body-sm">
              <a href={REPOSITORY_URL} className="text-text-link">
                GitHub
              </a>
              <a href="https://www.openapis.org/" className="text-text-link">
                openapis.org
              </a>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}

export function MenuButton({ className }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new CustomEvent(MENU_EVENT))}
      aria-label="Open menu"
      className={clsx(
        'flex size-10 items-center justify-center rounded-full text-icon-primary hover:bg-bg-secondary',
        className,
      )}
    >
      <Icon name="menu" />
    </button>
  );
}

export function SearchButton({ className }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={openSearch}
      aria-label="Search"
      className={clsx(
        'flex size-10 items-center justify-center rounded-full text-icon-primary hover:bg-bg-secondary',
        className,
      )}
    >
      <Icon name="search24" />
    </button>
  );
}

type SearchFieldButtonProps = { placeholder: string; size?: 'md' | 'lg'; className?: string };

export function SearchFieldButton({ placeholder, size = 'md', className }: SearchFieldButtonProps) {
  return (
    <button
      type="button"
      onClick={openSearch}
      className={clsx(
        'flex items-center gap-2 overflow-hidden rounded-sm border border-border-input bg-field text-left',
        size === 'lg' ? 'h-12 px-3' : 'h-9 px-2',
        className,
      )}
    >
      <Icon name="search" className="text-icon-secondary" />
      <span className="min-w-0 flex-1 truncate text-body-sm text-text-tertiary">{placeholder}</span>
      <kbd className="rounded-2xs bg-bg-tertiary px-1 font-mono text-code-sm text-text-secondary">
        ⌘K
      </kbd>
    </button>
  );
}

export function LiteSearchButton({ placeholder, className }: SearchFieldButtonProps) {
  return (
    <button
      type="button"
      onClick={openSearch}
      aria-label={placeholder}
      className={clsx(
        'lite-search flex h-9 min-w-0 max-w-lite-search flex-1 items-center gap-2 rounded-sm bg-lite-surface px-3 text-left transition-colors hover:bg-lite-surface-hover',
        className,
      )}
    >
      <Icon name="search" className="text-lite-secondary" />
      <span className="min-w-0 flex-1 truncate text-lite-small text-lite-tertiary">
        <span className="lite-search-full">{placeholder}</span>
        <span className="lite-search-short">Search</span>
      </span>
      <kbd className="font-sans text-lite-small text-lite-tertiary">⌘K</kbd>
    </button>
  );
}

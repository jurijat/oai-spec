import type { ReactNode } from 'react';
import { withBase } from '@/lib/site';
import type { LinkItem } from '@/lib/types';

export type NavSection = {
  id: string;
  label: string;
  href: string;
  children: LinkItem[];
};

type SiteNavProps = {
  sections: NavSection[];
  currentHref: string;
  openSection?: string | null;
  after?: Record<string, ReactNode>;
  hideSections?: boolean;
};

const DESKTOP_HIDDEN = 'lg:hidden';

export function SiteNav({ sections, currentHref, openSection, after, hideSections }: SiteNavProps) {
  return (
    <ul className="site-nav flex flex-col gap-0.5" role="list">
      <li className={hideSections ? DESKTOP_HIDDEN : undefined}>
        <a
          href={withBase('/')}
          className="ni"
          aria-current={currentHref === '/' ? 'page' : undefined}
          data-active={currentHref === '/' ? '' : undefined}
        >
          Home
        </a>
      </li>
      {sections.map((section) => {
        const extra = after?.[section.id];
        const active = currentHref === section.href;
        return (
          <li key={section.id} className={hideSections && !extra ? DESKTOP_HIDDEN : undefined}>
            <details open={openSection === section.id || Boolean(extra)}>
              <summary className={hideSections ? DESKTOP_HIDDEN : undefined}>
                <span className="ni ni-c" data-active={active ? '' : undefined}>
                  <a href={withBase(section.href)} className="min-w-0 flex-1">
                    {section.label}
                  </a>
                </span>
              </summary>
              {extra ?? (
                <ul className="mt-0.5 flex flex-col gap-0.5" role="list">
                  {section.children.map((child) => {
                    const current = currentHref === child.href;
                    return (
                      <li key={child.href}>
                        <a
                          href={withBase(child.href)}
                          className="ni-sub"
                          aria-current={current ? 'page' : undefined}
                          data-active={current ? '' : undefined}
                        >
                          {child.label}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              )}
            </details>
          </li>
        );
      })}
    </ul>
  );
}

import { Fragment } from 'react';
import { Icon } from '@/components/Icon';
import { withBase } from '@/lib/site';
import type { LinkItem } from '@/lib/types';

export function Breadcrumbs({ items }: { items: LinkItem[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1 text-body-xs max-lg:text-caption max-lg:font-normal max-lg:tracking-normal">
        {items.map((item, index) => {
          const current = index === items.length - 1;
          return (
            <Fragment key={item.href}>
              <li className="flex items-center gap-1">
                {current ? (
                  <a href={withBase(item.href)} aria-current="page" className="text-text-primary">
                    {item.label}
                  </a>
                ) : (
                  <>
                    <a
                      href={withBase(item.href)}
                      className="text-text-secondary hover:text-text-primary"
                    >
                      {item.label}
                    </a>
                    <Icon name="separator" className="text-border" />
                  </>
                )}
              </li>
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}

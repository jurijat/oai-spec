import clsx from 'clsx';
import { Icon } from '@/components/Icon';
import type { Heading } from '@/lib/types';

type OnThisPageProps = { headings: Heading[]; editUrl: string; issueUrl: string };

export function OnThisPage({ headings, editUrl, issueUrl }: OnThisPageProps) {
  return (
    <nav aria-label="On this page" className="w-[216px]">
      {headings.length ? (
        <>
          <p className="text-overline uppercase text-text-secondary">On this page</p>
          <ul role="list" className="mt-3">
            {headings.map((heading, index) => (
              <li key={heading.id}>
                <a
                  href={`#${heading.id}`}
                  data-toc-id={heading.id}
                  data-active={index === 0 ? '' : undefined}
                  className={clsx(
                    'flex border-l border-border-subtle py-1 text-body-xs text-text-secondary hover:text-text-primary',
                    'data-[active]:border-l-2 data-[active]:border-border-selected data-[active]:text-text-selected',
                    heading.level === 1
                      ? 'pl-3 data-[active]:pl-[11px]'
                      : 'pl-6 data-[active]:pl-[23px]',
                  )}
                >
                  {heading.title}
                </a>
              </li>
            ))}
          </ul>
        </>
      ) : null}
      <ul role="list" className={clsx('flex flex-col', headings.length && 'mt-6')}>
        <li>
          <a
            href={editUrl}
            className="flex items-center gap-1 text-body-sm text-text-link hover:underline"
          >
            <Icon name="github16" />
            Edit this page
          </a>
        </li>
        <li>
          <a
            href={issueUrl}
            className="flex items-center gap-1 text-body-sm text-text-link hover:underline"
          >
            <Icon name="info" />
            Report an issue
          </a>
        </li>
      </ul>
    </nav>
  );
}

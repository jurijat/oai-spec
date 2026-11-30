import clsx from 'clsx';
import { Icon } from '@/components/Icon';
import { withBase } from '@/lib/site';
import type { LinkItem } from '@/lib/types';

type DocsPagerProps = { prev: LinkItem | null; next: LinkItem | null };

function PagerCard({ item, direction }: { item: LinkItem; direction: 'prev' | 'next' }) {
  const next = direction === 'next';
  return (
    <a
      href={withBase(item.href)}
      rel={direction}
      className={clsx(
        'flex min-w-0 flex-col gap-0.5 rounded-sm bg-bg-secondary px-4 py-3 transition-colors hover:bg-bg-tertiary',
        next ? 'items-end text-right' : 'items-start',
      )}
    >
      <span className="text-body-xs text-text-secondary">{next ? 'Next' : 'Previous'}</span>
      <span className="flex max-w-full items-start gap-1 text-body-md font-medium text-text-link">
        {next ? null : <Icon name="chevronLeft" className="mt-1.5" />}
        <span className="min-w-0 break-words">{item.label}</span>
        {next ? <Icon name="chevronRight" className="mt-1.5" /> : null}
      </span>
    </a>
  );
}

export function DocsPager({ prev, next }: DocsPagerProps) {
  if (!prev && !next) return null;
  return (
    <nav aria-label="Pagination" className="mt-4 border-t border-border pt-4">
      <div className="grid grid-cols-2 gap-6 max-md:gap-3">
        {prev ? <PagerCard item={prev} direction="prev" /> : <span />}
        {next ? <PagerCard item={next} direction="next" /> : <span />}
      </div>
    </nav>
  );
}

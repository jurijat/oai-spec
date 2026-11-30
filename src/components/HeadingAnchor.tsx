import clsx from 'clsx';
import type { ReactNode } from 'react';
import { Icon } from '@/components/Icon';

type HeadingAnchorProps = {
  id: string;
  title: string;
  number?: string;
  description?: ReactNode;
  as?: 'h1' | 'h2' | 'h3';
  level?: 'h2' | 'h3';
  className?: string;
};

export function HeadingAnchor({
  id,
  title,
  number,
  description,
  as: Tag = 'h2',
  level = 'h2',
  className,
}: HeadingAnchorProps) {
  return (
    <div
      className={clsx(
        'flex flex-col',
        level === 'h2' ? 'gap-3 pb-2 pt-8' : 'gap-2 pt-4',
        className,
      )}
    >
      <Tag
        id={id}
        className={clsx(
          'group flex scroll-mt-[calc(var(--header-height)+8px)] items-center gap-3',
          level === 'h2' ? 'text-h2' : 'text-h3',
        )}
      >
        {number ? <span className="text-text-tertiary">{number}</span> : null}
        <span>{title}</span>
        <a
          href={`#${id}`}
          aria-label={`Link to ${title}`}
          className="text-icon-secondary opacity-0 transition-opacity focus-visible:opacity-100 group-hover:opacity-100"
        >
          <Icon name="anchor" />
        </a>
      </Tag>
      {description ? <div className="text-body-md text-text-primary">{description}</div> : null}
    </div>
  );
}

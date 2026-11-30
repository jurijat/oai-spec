'use client';

import clsx from 'clsx';
import { Icon } from '@/components/Icon';
import { withBase } from '@/lib/site';

type Option = { label: string; href: string };

type VersionSelectProps = {
  options: Option[];
  value: string;
  size?: 'md' | 'lg';
  className?: string;
  label?: string;
};

export function VersionSelect({
  options,
  value,
  size = 'md',
  className,
  label = 'Specification version',
}: VersionSelectProps) {
  return (
    <div className={clsx('relative w-full', className)}>
      <select
        aria-label={label}
        value={value}
        onChange={(event) => {
          window.location.href = withBase(event.target.value);
        }}
        className={clsx(
          'w-full cursor-pointer appearance-none rounded-sm border border-border-input bg-field pl-3 pr-9 text-body-sm text-text-primary',
          size === 'lg' ? 'h-12' : 'h-9',
        )}
      >
        {options.map((option) => (
          <option key={option.href} value={option.href}>
            {option.label}
          </option>
        ))}
      </select>
      <Icon
        name="selectChevron"
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-icon-secondary"
      />
    </div>
  );
}

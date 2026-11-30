'use client';

import clsx from 'clsx';
import { useMemo, useState } from 'react';
import { Icon } from '@/components/Icon';
import { Lozenge } from '@/components/Lozenge';
import { withBase, withBaseHtml } from '@/lib/site';
import type { LinkItem, RegistryColumn } from '@/lib/types';

export type RegistryRow = {
  slug: string;
  url: string;
  title: string;
  deprecated: boolean;
  search: string;
  fields: Record<string, string | string[] | LinkItem | null>;
};

type RegistryTableProps = {
  columns: RegistryColumn[];
  rows: RegistryRow[];
  noun: string;
  filterKey: string | null;
  filterLabel: string | null;
};

function isLink(value: unknown): value is LinkItem {
  return typeof value === 'object' && value !== null && 'href' in value;
}

function Cell({ column, row }: { column: RegistryColumn; row: RegistryRow }) {
  const value = row.fields[column.key];
  switch (column.kind) {
    case 'slug':
      return (
        <span className="flex flex-wrap items-center gap-2">
          <a
            href={withBase(row.url)}
            className="font-mono text-code font-medium text-text-primary hover:text-text-link hover:underline"
          >
            {row.title}
          </a>
          {row.deprecated ? <Lozenge>Deprecated</Lozenge> : null}
        </span>
      );
    case 'code':
      return (
        <span className="font-mono text-code">
          {Array.isArray(value) ? value.join(', ') : String(value ?? '')}
        </span>
      );
    case 'list':
      return (
        <span className="flex flex-col font-mono text-code">
          {(Array.isArray(value) ? value : []).map((item) => (
            <span key={item}>{item}</span>
          ))}
        </span>
      );
    case 'link':
      return isLink(value) ? (
        <a href={withBase(value.href)} className="text-text-link hover:underline">
          {value.label}
        </a>
      ) : null;
    case 'issue':
      return typeof value === 'string' && value ? (
        <a
          href={`https://github.com/OAI/OpenAPI-Specification/issues/${value}`}
          className="text-text-link hover:underline"
        >
          #{value}
        </a>
      ) : null;
    case 'markdown':
      return (
        <span
          className="[&_a]:text-text-link [&_a]:underline [&_a]:underline-offset-2 [&_code]:font-mono [&_code]:text-[0.88em]"
          dangerouslySetInnerHTML={{ __html: typeof value === 'string' ? withBaseHtml(value) : '' }}
        />
      );
    default:
      return <>{typeof value === 'string' ? value : ''}</>;
  }
}

export function RegistryTable({ columns, rows, noun, filterKey, filterLabel }: RegistryTableProps) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('');
  const [showDeprecated, setShowDeprecated] = useState(false);
  const hasDeprecated = rows.some((row) => row.deprecated);

  const filterOptions = useMemo(() => {
    if (!filterKey) return [];
    const values = new Set<string>();
    rows.forEach((row) => {
      const value = row.fields[filterKey];
      (Array.isArray(value) ? value : typeof value === 'string' ? value.split(/,\s*/) : []).forEach(
        (item) => item && values.add(item),
      );
    });
    return [...values].sort();
  }, [rows, filterKey]);

  const visible = rows.filter((row) => {
    if (row.deprecated && !showDeprecated) return false;
    if (filter && filterKey) {
      const value = row.fields[filterKey];
      const values = Array.isArray(value)
        ? value
        : typeof value === 'string'
          ? value.split(/,\s*/)
          : [];
      if (!values.includes(filter)) return false;
    }
    const q = query.trim().toLowerCase();
    return !q || row.search.includes(q);
  });

  const note = query.trim()
    ? `Showing ${noun} matching “${query.trim()}”`
    : `Showing ${visible.length} ${noun}`;

  return (
    <div className="mt-4">
      <div className="flex flex-wrap items-center gap-3">
        {filterKey ? (
          <div className="relative w-[160px] max-md:flex-1">
            <select
              aria-label="Filter by type"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              className="h-9 w-full cursor-pointer appearance-none rounded-sm border border-border-input bg-field pl-3 pr-9 text-body-sm text-text-primary"
            >
              <option value="">{filterLabel ?? 'All'}</option>
              {filterOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            <Icon
              name="selectChevron"
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-icon-secondary"
            />
          </div>
        ) : null}
        <label className="flex h-9 w-[320px] items-center gap-2 rounded-sm border border-border-input bg-field px-2 max-md:order-first max-md:w-full max-md:flex-[1_1_100%]">
          <Icon name="search" className="text-icon-secondary" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={`Filter ${noun}`}
            aria-label={`Filter ${noun}`}
            className="min-w-0 flex-1 bg-transparent text-body-sm text-text-primary outline-none placeholder:text-text-tertiary [&::-webkit-search-cancel-button]:hidden"
          />
          {query ? (
            <button
              type="button"
              aria-label="Clear filter"
              onClick={() => setQuery('')}
              className="text-icon-secondary hover:text-icon-primary"
            >
              <Icon name="clear" />
            </button>
          ) : null}
        </label>
        {hasDeprecated ? (
          <label className="flex cursor-pointer items-center gap-2 text-body-md text-text-primary">
            <button
              type="button"
              role="switch"
              aria-checked={showDeprecated}
              onClick={() => setShowDeprecated((value) => !value)}
              className={clsx(
                'relative h-5 w-[36px] flex-none rounded-full transition-colors',
                showDeprecated ? 'bg-border-selected' : 'bg-bg-tertiary',
              )}
            >
              <span
                className={clsx(
                  'absolute left-0.5 top-0.5 size-4 rounded-full bg-field shadow-[0_1px_2px_rgba(11,13,14,0.24)] transition-transform',
                  showDeprecated && 'translate-x-4',
                )}
              />
            </button>
            Show deprecated
          </label>
        ) : null}
      </div>
      <p className="mt-4 text-body-xs text-text-secondary" aria-live="polite">
        {note}
      </p>
      <div className="doc-table mt-4">
        <table className="registry-list">
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column.key} style={column.width ? { width: column.width } : undefined}>
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => (
              <tr key={row.slug}>
                {columns.map((column) => (
                  <td key={column.key} data-label={column.label} className="text-body-sm">
                    <Cell column={column} row={row} />
                  </td>
                ))}
              </tr>
            ))}
            {visible.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="text-body-sm text-text-secondary">
                  No {noun} match the current filters.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}

'use client';

import clsx from 'clsx';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from '@/components/Icon';
import { SEARCH_EVENT } from '@/components/Drawer';
import { withBase } from '@/lib/site';
import type { SearchItem } from '@/lib/types';

const GROUPS: { key: SearchItem['g']; label: string }[] = [
  { key: 'objects', label: 'Objects' },
  { key: 'fields', label: 'Fields' },
  { key: 'sections', label: 'Sections' },
  { key: 'specifications', label: 'Specifications' },
  { key: 'registries', label: 'Registries' },
];

const PER_GROUP = 6;

function score(item: SearchItem, query: string): number {
  const title = item.t.toLowerCase();
  if (title === query) return 0;
  if (title.startsWith(query)) return 1 + title.length / 1000;
  const words = title.split(/[\s\-_/.]+/);
  if (words.some((word) => word.startsWith(query))) return 2 + title.length / 1000;
  const index = title.indexOf(query);
  if (index >= 0) return 3 + index / 100;
  if (item.m && item.m.toLowerCase().includes(query)) return 4;
  return Infinity;
}

type Result = { item: SearchItem; group: string };

export function SearchDialog({ indexUrl, placeholder }: { indexUrl: string; placeholder: string }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [items, setItems] = useState<SearchItem[] | null>(null);
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  const show = useCallback(() => {
    returnFocus.current = document.activeElement as HTMLElement | null;
    setOpen(true);
  }, []);

  const hide = useCallback(() => {
    setOpen(false);
    returnFocus.current?.focus?.();
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      const typing = target.closest('input, textarea, select, [contenteditable="true"]');
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        show();
      } else if (event.key === '/' && !typing) {
        event.preventDefault();
        show();
      }
    };
    window.addEventListener(SEARCH_EVENT, show);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener(SEARCH_EVENT, show);
      window.removeEventListener('keydown', onKey);
    };
  }, [show]);

  useEffect(() => {
    if (!open) return;
    document.documentElement.toggleAttribute('data-dialog-open', true);
    input.current?.focus();
    if (!items) {
      fetch(withBase(indexUrl))
        .then((response) => (response.ok ? response.json() : []))
        .then((data: SearchItem[]) => setItems(data))
        .catch(() => setItems([]));
    }
    return () => {
      document.documentElement.toggleAttribute('data-dialog-open', false);
    };
  }, [open, items, indexUrl]);

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || !items) return [];
    const ranked = items
      .map((item) => ({ item, rank: score(item, q) }))
      .filter((entry) => entry.rank !== Infinity)
      .sort((a, b) => a.rank - b.rank);
    return GROUPS.map((group) => ({
      ...group,
      results: ranked
        .filter((entry) => entry.item.g === group.key)
        .slice(0, PER_GROUP)
        .map((entry) => entry.item),
    })).filter((group) => group.results.length > 0);
  }, [items, query]);

  const flat: Result[] = useMemo(
    () => groups.flatMap((group) => group.results.map((item) => ({ item, group: group.key }))),
    [groups],
  );

  useEffect(() => {
    list.current
      ?.querySelector<HTMLElement>(`[data-index="${active}"]`)
      ?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  if (!open) return null;

  const go = (result: Result | undefined) => {
    if (!result) return;
    setOpen(false);
    window.location.href = withBase(result.item.u);
  };

  let counter = -1;

  return (
    <div className="fixed inset-0 z-dialog" role="presentation">
      <div className="absolute inset-0 bg-scrim" aria-hidden="true" onClick={hide} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search"
        className="absolute inset-x-0 top-0 flex max-h-[100dvh] flex-col overflow-hidden border-border-subtle bg-field max-md:border-b md:inset-x-auto md:left-1/2 md:top-[120px] md:max-h-[calc(100dvh-160px)] md:w-[640px] md:-translate-x-1/2 md:rounded-md md:border"
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.preventDefault();
            hide();
          } else if (event.key === 'ArrowDown') {
            event.preventDefault();
            setActive((value) => Math.min(value + 1, Math.max(flat.length - 1, 0)));
          } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            setActive((value) => Math.max(value - 1, 0));
          } else if (event.key === 'Enter') {
            event.preventDefault();
            go(flat[active]);
          }
        }}
      >
        <div className="flex flex-none items-center gap-2 border-b border-border-subtle p-3 max-md:px-4">
          <div className="flex h-12 min-w-0 flex-1 items-center gap-3 rounded-sm border border-border-input bg-field px-3">
            <Icon name="search24" className="text-icon-secondary" />
            <input
              ref={input}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActive(0);
              }}
              placeholder={placeholder}
              aria-label={placeholder}
              aria-controls="search-results"
              aria-activedescendant={flat.length ? `search-result-${active}` : undefined}
              autoComplete="off"
              spellCheck={false}
              className="min-w-0 flex-1 bg-transparent text-body-md text-text-primary outline-none placeholder:text-text-tertiary"
            />
            {query ? (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setQuery('');
                  setActive(0);
                  input.current?.focus();
                }}
                className="text-icon-secondary hover:text-icon-primary"
              >
                <Icon name="clear" />
              </button>
            ) : null}
          </div>
          <button
            type="button"
            onClick={hide}
            className="h-10 rounded-sm border border-border-input px-4 text-label text-text-primary md:hidden"
          >
            Cancel
          </button>
        </div>
        <div
          ref={list}
          id="search-results"
          role="listbox"
          className="min-h-0 flex-1 overflow-y-auto p-2 md:max-h-[300px]"
        >
          {!query.trim() ? (
            <p className="px-3 py-3 text-body-sm text-text-secondary">
              Search objects, fields and sections
            </p>
          ) : items === null ? (
            <p className="px-3 py-3 text-body-sm text-text-secondary">Loading…</p>
          ) : groups.length === 0 ? (
            <p className="px-3 py-3 text-body-sm text-text-secondary">
              No results for “{query.trim()}”
            </p>
          ) : (
            groups.map((group) => (
              <div key={group.key} role="group" aria-label={group.label}>
                <p className="px-3 pb-1.5 pt-3 text-overline uppercase text-text-tertiary">
                  {group.label}
                </p>
                {group.results.map((item) => {
                  counter += 1;
                  const index = counter;
                  return (
                    <a
                      key={`${item.u}-${item.t}`}
                      id={`search-result-${index}`}
                      data-index={index}
                      role="option"
                      aria-selected={index === active}
                      href={withBase(item.u)}
                      onMouseMove={() => setActive(index)}
                      className={clsx(
                        'mt-0.5 flex min-h-10 items-center gap-2 rounded-sm px-3 py-2 text-body-sm text-text-primary',
                        index === active && 'bg-bg-hover',
                      )}
                    >
                      <span className="truncate">{item.t}</span>
                      {item.m ? (
                        <>
                          <span className="text-text-tertiary" aria-hidden="true">
                            ·
                          </span>
                          <span className="truncate text-text-secondary">{item.m}</span>
                        </>
                      ) : null}
                    </a>
                  );
                })}
              </div>
            ))
          )}
        </div>
        <div className="flex h-[41px] flex-none items-center gap-4 border-t border-border-subtle bg-bg-secondary px-4 text-body-xs text-text-secondary max-md:hidden">
          <span className="flex items-center gap-1.5">
            <kbd className="rounded-2xs bg-bg-tertiary px-1 font-mono text-code-sm">↵</kbd> to open
          </span>
          <span className="flex items-center gap-1.5">
            <kbd className="rounded-2xs bg-bg-tertiary px-1 font-mono text-code-sm">↑ ↓</kbd> to
            navigate
          </span>
          <span className="flex items-center gap-1.5">
            <kbd className="rounded-2xs bg-bg-tertiary px-1 font-mono text-code-sm">Esc</kbd> to
            close
          </span>
        </div>
      </div>
    </div>
  );
}

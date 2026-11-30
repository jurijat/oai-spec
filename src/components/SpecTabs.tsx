'use client';

import clsx from 'clsx';
import { Children, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

export type SpecTab = { id: string; label: string; version: string };

const STEP: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 };

export function SpecTabs({ tabs, children }: { tabs: SpecTab[]; children: ReactNode }) {
  const [selected, setSelected] = useState(0);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const panels = Children.toArray(children);

  const select = (index: number, focus: boolean) => {
    setSelected(index);
    if (focus) buttons.current[index]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const last = tabs.length - 1;
    const target =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? last
          : STEP[event.key] !== undefined
            ? (selected + STEP[event.key] + tabs.length) % tabs.length
            : null;
    if (target === null) return;
    event.preventDefault();
    select(target, true);
  };

  return (
    <>
      <div
        role="tablist"
        aria-label="Specifications"
        className="mt-6 flex items-start gap-6 border-b border-lite-border md:gap-8 lg:gap-10"
      >
        {tabs.map((tab, index) => {
          const active = index === selected;
          return (
            <button
              key={tab.id}
              ref={(element) => {
                buttons.current[index] = element;
              }}
              type="button"
              role="tab"
              id={`spec-tab-${tab.id}`}
              aria-selected={active}
              aria-controls={`spec-panel-${tab.id}`}
              tabIndex={active ? 0 : -1}
              onClick={() => select(index, false)}
              onKeyDown={onKeyDown}
              className={clsx(
                'flex items-center gap-3 pb-4 text-lite-h3 transition-colors md:text-lite-h2',
                active
                  ? 'border-b-2 border-lite-accent text-lite-heading'
                  : 'text-lite-nav hover:text-lite-nav-active',
              )}
            >
              {tab.label}
              <span
                className={clsx(
                  'rounded-lite-tag px-2 py-0.5 font-mono text-lite-mono max-md:hidden',
                  active
                    ? 'bg-lite-subtle text-lite-subtle-text'
                    : 'bg-lite-surface text-lite-tertiary',
                )}
              >
                {tab.version}
              </span>
            </button>
          );
        })}
      </div>
      <div className="mt-6 overflow-hidden rounded-lite-card bg-lite-raised">
        {panels.map((panel, index) => (
          <div
            key={tabs[index]?.id ?? index}
            role="tabpanel"
            id={`spec-panel-${tabs[index]?.id}`}
            aria-labelledby={`spec-tab-${tabs[index]?.id}`}
            hidden={index !== selected}
          >
            {panel}
          </div>
        ))}
      </div>
    </>
  );
}

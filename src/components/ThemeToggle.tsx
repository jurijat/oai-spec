'use client';

import clsx from 'clsx';
import { useSyncExternalStore } from 'react';
import { Icon } from '@/components/Icon';

function subscribe(callback: () => void): () => void {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  return () => observer.disconnect();
}

function useDarkTheme(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.theme === 'dark',
    () => false,
  );
}

export function toggleTheme(): void {
  const root = document.documentElement;
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  try {
    localStorage.setItem('theme', next);
  } catch {}
}

export function ThemeToggle({ className }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle dark mode"
      className={clsx(
        'flex items-center justify-center rounded-full p-2 text-icon-primary transition-colors hover:bg-bg-secondary',
        className,
      )}
    >
      <Icon name="moon" className="theme-icon-light" />
      <Icon name="sun" className="theme-icon-dark" />
    </button>
  );
}

export function ThemeSwitch() {
  const dark = useDarkTheme();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      onClick={toggleTheme}
      aria-label="Dark mode"
      className="theme-switch relative h-5 w-[36px] flex-none rounded-full bg-bg-tertiary transition-colors"
    >
      <span className="theme-switch-thumb absolute left-0.5 top-0.5 size-4 rounded-full bg-field shadow-[0_1px_2px_rgba(11,13,14,0.24)] transition-transform" />
    </button>
  );
}

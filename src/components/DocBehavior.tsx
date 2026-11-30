'use client';

import { useEffect } from 'react';
import { withBase } from '@/lib/site';

const LANG_KEY = 'oai-example-lang';

type AnchorIndex = { pages: string[]; ids: Record<string, number> };

function selectTab(group: Element, lang: string, focus = false): boolean {
  const tab = group.querySelector<HTMLButtonElement>(`.tab[data-lang="${lang}"]`);
  if (!tab) return false;
  group.querySelectorAll<HTMLButtonElement>('.tab').forEach((item) => {
    const selected = item === tab;
    item.setAttribute('aria-selected', String(selected));
    item.tabIndex = selected ? 0 : -1;
  });
  group.querySelectorAll<HTMLElement>('.tab-panel').forEach((panel) => {
    panel.hidden = panel.dataset.lang !== lang;
  });
  if (focus) tab.focus();
  return true;
}

function applyPreferredLang(lang: string): void {
  document.querySelectorAll('.code-tabs').forEach((group) => selectTab(group, lang));
}

async function redirectToAnchor(anchorsUrl: string): Promise<void> {
  const id = decodeURIComponent(window.location.hash.slice(1));
  if (!id || document.getElementById(id) || document.getElementsByName(id).length) return;
  try {
    const response = await fetch(withBase(anchorsUrl));
    if (!response.ok) return;
    const index = (await response.json()) as AnchorIndex;
    const target = index.pages[index.ids[id]];
    if (target === undefined) return;
    const page = withBase(target);
    const normalize = (value: string) => value.replace(/\.html$/, '');
    if (normalize(page) !== normalize(window.location.pathname)) {
      window.location.replace(`${page}#${encodeURIComponent(id)}`);
    }
  } catch {}
}

function setupScrollSpy(): () => void {
  const targets = [...document.querySelectorAll<HTMLElement>('.doc section[id]')];
  const markers = new Map<string, HTMLElement[]>();
  document.querySelectorAll<HTMLElement>('[data-toc-id]').forEach((element) => {
    const id = element.dataset.tocId ?? '';
    markers.set(id, [...(markers.get(id) ?? []), element]);
  });
  if (!targets.length || !markers.size) return () => {};
  const tracked = targets.filter((target) => markers.has(target.id));
  const offset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) + 8 || 0;
  let current = '';
  let pinned: { id: string; scrollY: number } | null = null;
  const mark = (active: string) => {
    if (active === current) return;
    current = active;
    markers.forEach((elements, id) =>
      elements.forEach((element) => element.toggleAttribute('data-active', id === active)),
    );
  };
  const update = () => {
    if (pinned && Math.abs(window.scrollY - pinned.scrollY) < 2) return mark(pinned.id);
    pinned = null;
    let active = tracked[0]?.id ?? '';
    for (const target of tracked) {
      if (target.getBoundingClientRect().top <= offset) active = target.id;
      else break;
    }
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      active = tracked[tracked.length - 1]?.id ?? active;
    }
    mark(active);
  };
  const pinHash = () => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    pinned = markers.has(id) ? { id, scrollY: window.scrollY } : null;
    update();
  };
  const onClick = (event: MouseEvent) => {
    const link = (event.target as HTMLElement).closest<HTMLAnchorElement>('a[href*="#"]');
    if (link && link.pathname === window.location.pathname && link.hash === window.location.hash) {
      requestAnimationFrame(pinHash);
    }
  };
  let frame = 0;
  const onScroll = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(update);
  };
  pinHash();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('hashchange', pinHash);
  document.addEventListener('click', onClick);
  return () => {
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('hashchange', pinHash);
    document.removeEventListener('click', onClick);
  };
}

export function DocBehavior({ anchorsUrl }: { anchorsUrl?: string }) {
  useEffect(() => {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (saved) applyPreferredLang(saved);
    } catch {}

    const onClick = async (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      const copy = target.closest<HTMLButtonElement>('.code-copy');
      if (copy) {
        const code = copy.closest('.code-block')?.querySelector('.code-pre')?.textContent ?? '';
        try {
          await navigator.clipboard.writeText(code);
          copy.setAttribute('data-copied', '');
          copy.setAttribute('aria-label', 'Copied');
          window.setTimeout(() => {
            copy.removeAttribute('data-copied');
            copy.setAttribute('aria-label', 'Copy code');
          }, 1500);
        } catch {}
        return;
      }
      const tab = target.closest<HTMLButtonElement>('.code-tabs .tab');
      if (tab) {
        const lang = tab.dataset.lang ?? '';
        const top = tab.getBoundingClientRect().top;
        applyPreferredLang(lang);
        window.scrollBy(0, tab.getBoundingClientRect().top - top);
        try {
          localStorage.setItem(LANG_KEY, lang);
        } catch {}
        return;
      }
      const summaryLink = target.closest<HTMLAnchorElement>('summary a[href]');
      if (summaryLink && !event.metaKey && !event.ctrlKey && !event.shiftKey) {
        event.preventDefault();
        window.location.href = summaryLink.href;
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      const tab = (event.target as HTMLElement).closest<HTMLButtonElement>('.code-tabs .tab');
      if (!tab || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      const tabs = [...(tab.parentElement?.querySelectorAll<HTMLButtonElement>('.tab') ?? [])];
      const index = tabs.indexOf(tab) + (event.key === 'ArrowRight' ? 1 : -1);
      const next = tabs[(index + tabs.length) % tabs.length];
      const group = tab.closest('.code-tabs');
      if (next && group) {
        event.preventDefault();
        selectTab(group, next.dataset.lang ?? '', true);
      }
    };

    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKeyDown);
    const stopSpy = setupScrollSpy();
    const onHash = () => anchorsUrl && redirectToAnchor(anchorsUrl);
    onHash();
    window.addEventListener('hashchange', onHash);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('hashchange', onHash);
      stopSpy();
    };
  }, [anchorsUrl]);

  return null;
}

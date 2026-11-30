type SidebarPosition = { path?: string; offset?: number; top?: number };

function keepSidebarPosition(): void {
  const key = 'oai-sidebar';
  const scroller = document.getElementById('sidebar-scroll');
  if (!scroller) return;
  const normalize = (value: string) => value.replace(/\.html$/, '').replace(/\/$/, '');
  const offsetOf = (element: Element) =>
    element.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
  const read = (): SidebarPosition => {
    try {
      return JSON.parse(sessionStorage.getItem(key) ?? '{}') as SidebarPosition;
    } catch {
      return {};
    }
  };
  const write = (position: SidebarPosition) => {
    try {
      sessionStorage.setItem(key, JSON.stringify(position));
    } catch {}
  };
  const saved = read();
  const marked = scroller.querySelectorAll<HTMLElement>('[aria-current="page"]');
  const current = marked[marked.length - 1];
  if (
    current &&
    saved.path !== undefined &&
    saved.offset !== undefined &&
    normalize(saved.path) === normalize(window.location.pathname)
  ) {
    scroller.scrollTop += offsetOf(current) - saved.offset;
  } else {
    if (saved.top) scroller.scrollTop = saved.top;
    if (current) {
      const offset = offsetOf(current);
      if (offset < 0 || offset + current.offsetHeight > scroller.clientHeight) {
        scroller.scrollTop += offset - (scroller.clientHeight - current.offsetHeight) / 2;
      }
    }
  }
  write({ top: scroller.scrollTop });
  scroller.addEventListener('click', (event) => {
    const link = (event.target as Element).closest('a[href]');
    if (link instanceof HTMLAnchorElement) {
      write({ path: link.pathname, offset: offsetOf(link), top: scroller.scrollTop });
    }
  });
  window.addEventListener('pagehide', () =>
    write(Object.assign(read(), { top: scroller.scrollTop })),
  );
}

export const SIDEBAR_SCRIPT = `(${keepSidebarPosition.toString()})()`;

import { withBase } from '@/lib/site';
import type { TocEntry } from '@/lib/types';

type SpecContentsProps = { entries: TocEntry[]; currentPage: string };

const CURRENT_PAGE_DEPTH = 3;

function isPageRoot(entry: TocEntry): boolean {
  return !entry.href.includes('#');
}

function containsPage(entry: TocEntry, page: string): boolean {
  return (
    (isPageRoot(entry) && entry.page === page) ||
    entry.children.some((child) => containsPage(child, page))
  );
}

function visibleChildren(entry: TocEntry, currentPage: string, depthBelowPage: number): TocEntry[] {
  if (entry.page === currentPage) {
    return entry.children.filter(
      (child) => isPageRoot(child) || depthBelowPage < CURRENT_PAGE_DEPTH,
    );
  }
  return entry.children.filter(isPageRoot);
}

type RowProps = {
  entry: TocEntry;
  depth: number;
  current: boolean;
  onPage: boolean;
  chevron: boolean;
};

function Row({ entry, depth, current, onPage, chevron }: RowProps) {
  return (
    <div
      className={`ci d${Math.min(depth, 6)}`}
      data-toc-id={onPage ? entry.id : undefined}
      data-active={current ? '' : undefined}
      data-on={onPage ? '' : undefined}
      data-c={chevron ? '' : undefined}
    >
      {entry.secno ? <span className="ci-n">{entry.secno}</span> : null}
      <a className="ci-l" href={withBase(entry.href)} aria-current={current ? 'page' : undefined}>
        {entry.title}
      </a>
    </div>
  );
}

function Node({
  entry,
  depth,
  currentPage,
  depthBelowPage,
}: {
  entry: TocEntry;
  depth: number;
  currentPage: string;
  depthBelowPage: number;
}) {
  const pageRoot = isPageRoot(entry);
  const onPage = entry.page === currentPage;
  const current = onPage && pageRoot;
  const nextDepth = pageRoot ? 1 : depthBelowPage + 1;
  const children = visibleChildren(entry, currentPage, depthBelowPage);
  if (!children.length) {
    return (
      <li>
        <Row
          entry={entry}
          depth={depth}
          current={current}
          onPage={onPage}
          chevron={entry.children.length > 0}
        />
      </li>
    );
  }
  return (
    <li>
      <details open={containsPage(entry, currentPage)}>
        <summary>
          <Row entry={entry} depth={depth} current={current} onPage={onPage} chevron />
        </summary>
        <ul role="list">
          {children.map((child) => (
            <Node
              key={child.id}
              entry={child}
              depth={depth + 1}
              currentPage={currentPage}
              depthBelowPage={nextDepth}
            />
          ))}
        </ul>
      </details>
    </li>
  );
}

export function SpecContents({ entries, currentPage }: SpecContentsProps) {
  return (
    <ul role="list" className="contents-tree">
      {entries.map((entry) => (
        <Node key={entry.id} entry={entry} depth={1} currentPage={currentPage} depthBelowPage={0} />
      ))}
    </ul>
  );
}

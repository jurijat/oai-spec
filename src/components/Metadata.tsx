import type { ReactNode } from 'react';

export type MetadataRow = { key: string; value: ReactNode };

function Rows({ rows }: { rows: MetadataRow[] }) {
  return (
    <dl className="flex flex-col gap-2 max-md:gap-1">
      {rows.map((row) => (
        <div key={row.key} className="flex gap-4 max-md:flex-col max-md:gap-1">
          <dt className="metadata-key w-[140px] flex-none pt-0.5 max-md:w-auto max-md:pt-0 max-md:text-caption max-md:tracking-normal">
            {row.key}
          </dt>
          <dd className="min-w-0 text-body-sm text-text-primary [&_a:hover]:underline [&_a]:text-text-link">
            {row.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

type MetadataProps = { rows: MetadataRow[]; more?: MetadataRow[]; moreLabel?: string };

export function Metadata({ rows, more, moreLabel = 'Show more' }: MetadataProps) {
  return (
    <div className="mt-4 rounded-md bg-bg-secondary px-5 py-4 max-md:px-4 max-md:py-3">
      <Rows rows={rows} />
      {more?.length ? (
        <details className="group mt-4 max-md:mt-1">
          <summary className="cursor-pointer list-none text-body-sm text-text-link hover:underline [&::-webkit-details-marker]:hidden">
            <span className="group-open:hidden">{moreLabel}</span>
            <span className="hidden group-open:inline">Show less</span>
          </summary>
          <div className="mt-3">
            <Rows rows={more} />
          </div>
        </details>
      ) : null}
    </div>
  );
}

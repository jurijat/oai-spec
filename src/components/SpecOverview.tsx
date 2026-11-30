import { Fragment } from 'react';
import { Icon } from '@/components/Icon';
import { withBase, withBaseHtml } from '@/lib/site';
import type { SpecFamily, SpecVersion } from '@/lib/types';

const CHIP =
  'inline-flex rounded-sm border border-lite-border-strong px-3 py-1.5 font-mono text-lite-mono text-lite-primary transition-colors hover:border-lite-accent hover:text-lite-accent';

function byMinor(versions: SpecVersion[]): [string, SpecVersion[]][] {
  const groups = new Map<string, SpecVersion[]>();
  for (const version of versions) {
    groups.set(version.minor, [...(groups.get(version.minor) ?? []), version]);
  }
  return [...groups];
}

function VersionChip({ version }: { version: SpecVersion }) {
  if (version.isLatest) {
    return (
      <a
        href={withBase(version.url)}
        className="inline-flex gap-2 rounded-sm bg-lite-subtle px-3 py-1.5 text-lite-mono text-lite-subtle-text transition-colors hover:underline"
      >
        <span className="font-mono">v{version.version}</span>
        <span>latest</span>
      </a>
    );
  }
  return (
    <a href={withBase(version.url)} className={CHIP}>
      v{version.version}
    </a>
  );
}

function SchemaIterations({ family }: { family: SpecFamily }) {
  if (!family.schemas.length) return null;
  return (
    <details className="group border-t border-lite-border p-6 md:p-8 lg:p-10">
      <summary className="flex h-9 cursor-pointer list-none items-center gap-3 [&::-webkit-details-marker]:hidden">
        <span className="text-lite-h3 text-lite-heading">Schema iterations</span>
        <span className="text-lite-small text-lite-tertiary max-md:hidden">
          Non-normative JSON Schemas for validation
        </span>
        <Icon
          name="chevronDown"
          className="ml-auto text-lite-secondary transition-transform group-open:rotate-180"
        />
      </summary>
      <div
        className="lite-notes mt-6 max-w-lite-notes text-lite-small text-lite-secondary"
        dangerouslySetInnerHTML={{ __html: withBaseHtml(family.introHtml) }}
      />
      <div className="mt-6 flex flex-col gap-6">
        {family.schemas.map((minor) => (
          <section key={minor.minor} aria-label={`Schemas for v${minor.minor}`}>
            <p className="text-lite-label text-lite-primary">v{minor.minor}</p>
            <ul role="list" className="mt-4 flex flex-col gap-4 md:mt-2.5 md:gap-2.5">
              {minor.kinds.map((kind) => {
                const [latest] = kind.iterations;
                return (
                  <li
                    key={kind.kind}
                    className="flex flex-col items-start gap-1.5 md:flex-row md:gap-4"
                  >
                    <span className="flex-none md:w-lite-schema">
                      <a href={withBase(latest.pageUrl ?? latest.url)} className={CHIP}>
                        {`${kind.kind}/${latest.date}`}
                      </a>
                    </span>
                    <span className="flex min-w-0 flex-col gap-0.5 text-lite-small md:flex-row md:gap-2 md:pt-1.5">
                      <span className="flex-none text-lite-tertiary">download iteration:</span>
                      <span className="text-lite-accent">
                        {kind.iterations.map((iteration, index) => (
                          <Fragment key={iteration.date}>
                            {index ? ', ' : null}
                            <a href={withBase(iteration.url)} className="hover:underline">
                              {iteration.date}
                            </a>
                          </Fragment>
                        ))}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </details>
  );
}

export function SpecOverview({ family }: { family: SpecFamily }) {
  const latest = family.versions.find((version) => version.isLatest) ?? family.versions[0];
  return (
    <>
      <div className="flex flex-col gap-8 p-6 md:p-8 lg:grid lg:grid-cols-2 lg:gap-12 xl:grid-cols-[minmax(0,1fr)_theme(width.lite-versions)] xl:gap-16 xl:p-10">
        <div className="flex flex-col">
          <h3 className="text-lite-h2 text-lite-heading">{family.name}</h3>
          <p className="mt-3 text-lite-body text-lite-secondary">{family.summary}</p>
          {latest ? (
            <div className="pt-8 lg:mt-auto">
              <a
                href={withBase(latest.url)}
                className="inline-flex h-10 items-center gap-2 rounded-sm bg-lite-fill px-4 text-lite-label text-lite-on-fill transition-colors hover:bg-lite-fill-hover"
              >
                Read v{latest.version}
                <Icon name="chevronRight" />
              </a>
            </div>
          ) : null}
        </div>
        <div>
          <p className="text-lite-label text-lite-primary">All versions</p>
          <ul role="list" className="mt-4 flex flex-col gap-4">
            {byMinor(family.versions).map(([minor, versions]) => (
              <li key={minor} className="flex items-start gap-2 md:gap-4 lg:gap-2 xl:gap-4">
                <span className="w-8 flex-none py-1.5 font-mono text-lite-mono text-lite-tertiary">
                  {minor}
                </span>
                <span className="flex min-w-0 flex-wrap items-start gap-2">
                  {versions.map((version) => (
                    <VersionChip key={version.file} version={version} />
                  ))}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <SchemaIterations family={family} />
    </>
  );
}

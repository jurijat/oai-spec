import type { Metadata } from 'next';
import { HeadingAnchor } from '@/components/HeadingAnchor';
import { SitePage } from '@/components/SitePage';
import { getRegistries } from '@/lib/content';
import { withBase, withBaseHtml } from '@/lib/site';

export const metadata: Metadata = { title: 'Registries', alternates: { canonical: '/registry/' } };

export default async function RegistriesPage() {
  const { registries, introHtml } = await getRegistries();
  return (
    <SitePage
      currentHref="/registry/"
      openSection="registry"
      crumbs={[{ label: 'Registries', href: '/registry/' }]}
      title="Registries"
      lead="Registries record values that are defined outside the specifications so they can evolve independently."
    >
      <div className="doc-table mt-4">
        <table className="registry-table">
          <thead>
            <tr>
              <th className="w-[260px]">Registry</th>
              <th>Contents</th>
              <th className="w-[100px]">Entries</th>
              <th className="w-[120px]">API</th>
            </tr>
          </thead>
          <tbody>
            {registries.map((registry) => (
              <tr key={registry.slug}>
                <td>
                  <a
                    href={withBase(registry.url)}
                    className="font-mono text-code text-text-link hover:underline"
                  >
                    {registry.shortName}
                  </a>
                </td>
                <td className="text-body-sm">{registry.summary}</td>
                <td className="text-body-sm">{registry.entries.length}</td>
                <td className="text-body-sm">
                  <a
                    href={withBase(`/api/${registry.slug}.json`)}
                    className="font-mono text-code-sm text-text-link hover:underline"
                  >
                    {registry.slug}.json
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <HeadingAnchor id="api" title="API and RSS" className="mt-4" />
      <div className="doc mt-4 max-w-prose">
        <ul>
          <li>
            <a href={withBase('/api/registries.json')}>registries.json</a> lists every registry.
          </li>
          <li>
            <code>/api/&lt;registry&gt;.json</code> returns the entries of one registry, as linked
            in the table above.
          </li>
          <li>
            <a href={withBase('/rss/feed.xml')}>feed.xml</a> is an RSS feed of all registry entries.
          </li>
        </ul>
      </div>
      <div
        className="doc mt-4 max-w-prose"
        dangerouslySetInnerHTML={{ __html: withBaseHtml(introHtml) }}
      />
    </SitePage>
  );
}

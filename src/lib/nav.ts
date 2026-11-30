import type { NavSection } from '@/components/SiteNav';
import { sortedRegistries } from '@/lib/content';
import type { Registry, SpecFamily } from '@/lib/types';

export function navSections(families: SpecFamily[], registries: Registry[]): NavSection[] {
  const specs = [...families]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((family) => ({
      id: family.id,
      label: family.name,
      href: `/${family.id}/`,
      children: [
        { label: 'All versions', href: `/${family.id}/` },
        ...family.versions.map((version) => ({
          label: `v${version.version}${version.isLatest ? ' (latest)' : ''}`,
          href: version.url,
        })),
      ],
    }));
  return [
    ...specs,
    {
      id: 'registry',
      label: 'Registries',
      href: '/registry/',
      children: sortedRegistries(registries).map((registry) => ({
        label: registry.shortName,
        href: registry.url,
      })),
    },
  ];
}

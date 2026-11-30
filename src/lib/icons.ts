import { figmaIcons, type IconData } from './icon-data.ts';

const supplementaryIcons = {
  sun: {
    width: 24,
    height: 24,
    viewBox: '0 0 24 24',
    paths: [
      {
        d: 'M12 16.25a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5Z',
        stroke: true,
        strokeWidth: 1.75,
      },
      {
        d: 'M12 2.75v1.5M12 19.75v1.5M4.22 4.22l1.06 1.06M18.72 18.72l1.06 1.06M2.75 12h1.5M19.75 12h1.5M4.22 19.78l1.06-1.06M18.72 5.28l1.06-1.06',
        stroke: true,
        strokeWidth: 1.75,
      },
    ],
  },
  menu: {
    width: 24,
    height: 24,
    viewBox: '0 0 24 24',
    paths: [{ d: 'M4 7h16M4 12h16M4 17h16', stroke: true, strokeWidth: 1.75 }],
  },
  close: {
    width: 24,
    height: 24,
    viewBox: '0 0 24 24',
    paths: [{ d: 'M6 6l12 12M18 6 6 18', stroke: true, strokeWidth: 1.75 }],
  },
  clear: {
    width: 16,
    height: 16,
    viewBox: '0 0 16 16',
    paths: [{ d: 'M4.5 4.5l7 7M11.5 4.5l-7 7', stroke: true, strokeWidth: 1.5 }],
  },
  search24: {
    width: 24,
    height: 24,
    viewBox: '0 0 16 16',
    paths: figmaIcons.search.paths,
  },
  arrowRight: {
    width: 16,
    height: 16,
    viewBox: '0 0 16 16',
    paths: [{ d: 'M3.5 8h9M9 4.5 12.5 8 9 11.5', stroke: true, strokeWidth: 1.5 }],
  },
} satisfies Record<string, IconData>;

const allIcons = { ...figmaIcons, ...supplementaryIcons };

export type IconName = keyof typeof allIcons;

export const icons: Record<IconName, IconData> = allIcons;

function attrs(path: IconData['paths'][number]): string {
  const parts = [`d="${path.d}"`];
  if (path.stroke) {
    parts.push(
      `stroke="currentColor" stroke-width="${path.strokeWidth ?? 1.5}" stroke-linecap="round" stroke-linejoin="round"`,
    );
  }
  parts.push(path.fill ? 'fill="currentColor"' : 'fill="none"');
  if (path.evenOdd) parts.push('fill-rule="evenodd" clip-rule="evenodd"');
  return parts.join(' ');
}

export function iconMarkup(name: IconName, size?: number, className = 'icon'): string {
  const icon: IconData = icons[name];
  const width = size ?? icon.width;
  const height = size ? (size * icon.height) / icon.width : icon.height;
  const paths = icon.paths.map((path) => `<path ${attrs(path)}/>`).join('');
  return `<svg class="${className}" width="${width}" height="${height}" viewBox="${icon.viewBox}" aria-hidden="true" focusable="false">${paths}</svg>`;
}

export function iconSymbol(name: IconName): string {
  const icon: IconData = icons[name];
  const paths = icon.paths.map((path) => `<path ${attrs(path)}/>`).join('');
  return `<symbol id="i-${name}" viewBox="${icon.viewBox}">${paths}</symbol>`;
}

export function iconRef(name: IconName, size?: number, className = 'icon'): string {
  const icon: IconData = icons[name];
  const width = size ?? icon.width;
  const height = size ? (size * icon.height) / icon.width : icon.height;
  return `<svg class="${className}" width="${width}" height="${height}" aria-hidden="true" focusable="false"><use href="#i-${name}"/></svg>`;
}

export const SPRITE_ICONS: IconName[] = ['anchor', 'copy', 'info', 'toggle'];

import clsx from 'clsx';
import { iconSymbol, icons, SPRITE_ICONS, type IconName } from '@/lib/icons';

type IconProps = { name: IconName; size?: number; className?: string };

export function Icon({ name, size, className }: IconProps) {
  const icon = icons[name];
  const width = size ?? icon.width;
  const height = size ? (size * icon.height) / icon.width : icon.height;
  return (
    <svg
      className={clsx('icon', className)}
      width={width}
      height={height}
      viewBox={icon.viewBox}
      aria-hidden="true"
      focusable="false"
    >
      {icon.paths.map((path, index) => (
        <path
          key={index}
          d={path.d}
          fill={path.fill ? 'currentColor' : 'none'}
          stroke={path.stroke ? 'currentColor' : undefined}
          strokeWidth={path.stroke ? path.strokeWidth : undefined}
          strokeLinecap={path.stroke ? 'round' : undefined}
          strokeLinejoin={path.stroke ? 'round' : undefined}
          fillRule={path.evenOdd ? 'evenodd' : undefined}
          clipRule={path.evenOdd ? 'evenodd' : undefined}
        />
      ))}
    </svg>
  );
}

export function IconSprite() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      <defs dangerouslySetInnerHTML={{ __html: SPRITE_ICONS.map(iconSymbol).join('') }} />
    </svg>
  );
}

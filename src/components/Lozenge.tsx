import clsx from 'clsx';
import type { ReactNode } from 'react';

type LozengeProps = { children: ReactNode; variant?: 'neutral' | 'brand'; className?: string };

export function Lozenge({ children, variant = 'neutral', className }: LozengeProps) {
  return <span className={clsx('lozenge', `lozenge-${variant}`, className)}>{children}</span>;
}

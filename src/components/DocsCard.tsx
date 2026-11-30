import { Icon } from '@/components/Icon';
import { Lozenge } from '@/components/Lozenge';
import { withBase } from '@/lib/site';

type DocsCardProps = {
  href: string;
  title: string;
  badge: string;
  description: string;
  linkLabel: string;
};

export function DocsCard({ href, title, badge, description, linkLabel }: DocsCardProps) {
  return (
    <a
      href={withBase(href)}
      className="group flex h-full flex-col rounded-md bg-bg-secondary p-6 transition-colors hover:bg-bg-tertiary"
    >
      <span className="-mr-6 flex flex-wrap items-center gap-x-2 gap-y-2">
        <span className="text-h4 text-text-primary">{title}</span>
        <Lozenge variant="brand">{badge}</Lozenge>
      </span>
      <span className="mt-1 text-body-sm text-text-secondary">{description}</span>
      <span className="mt-6 flex items-center gap-1 text-body-sm font-medium text-text-link">
        {linkLabel}
        <Icon name="arrowRight" className="transition-transform group-hover:translate-x-0.5" />
      </span>
    </a>
  );
}

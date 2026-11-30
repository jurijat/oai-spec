import { COPYRIGHT, FOOTER_LINKS } from '@/lib/site';

export function Footer() {
  return (
    <footer className="relative border-t border-border-subtle bg-bg-primary px-6 py-6 max-lg:px-10 max-md:px-5 lg:h-footer">
      <div className="flex items-center justify-between gap-6 max-lg:flex-col max-lg:items-start max-lg:gap-3">
        <p className="text-body-sm text-text-secondary max-lg:text-caption max-lg:font-normal max-lg:tracking-normal">
          {COPYRIGHT}
        </p>
        <ul className="flex flex-wrap items-center gap-6 text-body-sm max-lg:leading-[22px]">
          {FOOTER_LINKS.map((link) => (
            <li key={link.href}>
              <a href={link.href} className="text-text-link hover:underline">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}

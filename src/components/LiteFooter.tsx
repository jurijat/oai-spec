import { COPYRIGHT_HOLDER, LICENSE_URL, REPOSITORY_URL } from '@/lib/site';

const LINKS = [
  { label: 'GitHub', href: REPOSITORY_URL },
  { label: 'openapis.org', href: 'https://www.openapis.org/' },
];

export function LiteFooter() {
  return (
    <footer className="border-t border-lite-border bg-lite-page md:h-lite-footer">
      <div className="mx-auto flex h-full max-w-lite flex-col items-start gap-2 px-5 py-6 md:flex-row md:items-center md:justify-between md:gap-6 md:px-10 md:py-0 lg:px-20">
        <p className="text-lite-small text-lite-tertiary">
          © {COPYRIGHT_HOLDER} · Licensed under the{' '}
          <a href={LICENSE_URL} className="text-lite-accent hover:underline">
            Apache 2.0 License
          </a>
        </p>
        <ul role="list" className="flex flex-none gap-6 text-lite-small">
          {LINKS.map((link) => (
            <li key={link.href}>
              <a href={link.href} className="text-lite-accent hover:underline">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}

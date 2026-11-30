export const SITE_URL = 'https://spec.openapis.org';
export const SITE_NAME = 'OpenAPI Initiative Publications';
export const SITE_SHORT_NAME = 'Publications';
export const SITE_DESCRIPTION =
  'Authoritative HTML renderings of the OpenAPI Initiative specifications and extension registries.';
export const REPOSITORY_URL = 'https://github.com/OAI/spec.openapis.org';
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

export function withBase(href: string): string {
  return BASE_PATH && href.startsWith('/') && !href.startsWith('//') ? `${BASE_PATH}${href}` : href;
}

export function withBaseHtml(html: string): string {
  return BASE_PATH ? html.replace(/(\s(?:href|src)=")\/(?!\/)/g, `$1${BASE_PATH}/`) : html;
}

export const FOOTER_LINKS = [
  { label: 'openapis.org', href: 'https://www.openapis.org/' },
  { label: 'GitHub', href: REPOSITORY_URL },
  {
    label: 'Code of Conduct',
    href: 'https://github.com/OAI/OpenAPI-Specification/blob/main/CODE_OF_CONDUCT.md',
  },
];

export const COPYRIGHT_HOLDER = 'The Linux Foundation';
export const LICENSE_URL = 'https://www.apache.org/licenses/LICENSE-2.0';

export const COPYRIGHT =
  'Copyright © The Linux Foundation. Licensed under the Apache License, Version 2.0.';

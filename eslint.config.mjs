import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';
import prettier from 'eslint-config-prettier';

const config = [
  {
    ignores: [
      '.next/**',
      'out/**',
      'node_modules/**',
      '.content/**',
      'public/**',
      'oas/**',
      'arazzo/**',
      'overlay/**',
    ],
  },
  ...nextCoreWebVitals,
  ...nextTypescript,
  prettier,
  { rules: { '@next/next/no-html-link-for-pages': 'off' } },
];

export default config;

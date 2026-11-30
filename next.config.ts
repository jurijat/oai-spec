import type { NextConfig } from 'next';

const basePath = process.env.BASE_PATH ?? '';

const nextConfig: NextConfig = {
  output: 'export',
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  trailingSlash: false,
  skipTrailingSlashRedirect: true,
  images: { unoptimized: true },
  pageExtensions: ['ts', 'tsx'],
  outputFileTracingExcludes: { '*': ['oas/**', 'arazzo/**', 'overlay/**', 'registries/**'] },
};

export default nextConfig;

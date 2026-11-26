import type { NextConfig } from 'next';

// Vercel: leave NEXT_PUBLIC_BASE_PATH empty.
// GitHub Pages project site: set it to "/<repo-name>" (the workflow does this for you).
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

const nextConfig: NextConfig = {
  output: 'export',
  basePath,
  assetPrefix: basePath || undefined,
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;

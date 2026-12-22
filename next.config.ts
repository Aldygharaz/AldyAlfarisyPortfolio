import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'export',
  reactCompiler: true,
  trailingSlash: false,
  images: { unoptimized: true },
  poweredByHeader: false,
  // Berkas JavaScript kecil digabung: tiap berkas tambahan bisa menambah satu putaran jaringan ke LCP di HP.
  experimental: { turbopackChunking: { minChunkSize: 40_000 } },
};

export default nextConfig;

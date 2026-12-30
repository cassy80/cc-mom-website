import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: '/history/study',
        destination: '/history/study/index.html',
        permanent: false,
      },
    ];
  },
  async rewrites() {
    return [
      { source: '/history', destination: '/history/index.html' },
      { source: '/physics', destination: '/physics/index.html' },
    ];
  },
  /* config options here */
  experimental: {
    serverActions: {
      bodySizeLimit: '10mb',
    },
  },
};

export default nextConfig;

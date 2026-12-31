import type { NextConfig } from 'next';

const DEFAULT_PROD_API = 'https://shop-backend-j1sm.onrender.com/api';
const configuredApiUrl = (process.env.NEXT_PUBLIC_API_URL || DEFAULT_PROD_API).replace(
  /\/+$/,
  ''
);

const proxyOrigin = configuredApiUrl
  .replace(/\/api$/, '')
  .replace('://localhost', '://127.0.0.1');

const nextConfig: NextConfig = {
  devIndicators: false,
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${proxyOrigin}/api/:path*`,
      },
    ];
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
        ],
      },
    ];
  },
};

export default nextConfig;

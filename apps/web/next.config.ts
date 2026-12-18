import type { NextConfig } from 'next';
import { publicConfiguration } from './public-config.mjs';
const {api} = publicConfiguration(process.env);
const nextConfig: NextConfig = {
  distDir: process.env.SMILIX_TEST_DIST_DIR || '.next',
  async rewrites() { if(process.env.NEXT_PUBLIC_VERCEL_SERVICES==='true')return []; return process.env.NEXT_PUBLIC_SAME_ORIGIN_API==='true'
    ? [{ source: '/api/:path*', destination: `${api}/api/:path*` }]
    : [{ source: '/api/media/:id', destination: `${api}/api/media/:id` }]; },
  async headers() { return [{ source: '/:path*', headers: [
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'X-Frame-Options', value: 'DENY' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
    { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' }
  ] }]; }
};
export default nextConfig;

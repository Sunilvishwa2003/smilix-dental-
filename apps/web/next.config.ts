import type { NextConfig } from 'next';
const api = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
const nextConfig: NextConfig = {
  distDir: process.env.SMILIX_TEST_DIST_DIR || '.next',
  async rewrites() { return [{ source: '/api/media/:id', destination: `${api}/api/media/:id` }]; },
  async headers() { return [{ source: '/:path*', headers: [
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'X-Frame-Options', value: 'DENY' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
    { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' }
  ] }]; }
};
export default nextConfig;

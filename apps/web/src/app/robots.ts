import type { MetadataRoute } from 'next';
export default function robots(): MetadataRoute.Robots {
  const approved = process.env.NEXT_PUBLIC_SITE_APPROVED === 'true';
  const site = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/,'');
  return { rules: { userAgent: '*', ...(approved ? { allow: '/', disallow: '/admin' } : { disallow: '/' }) }, ...(approved && site ? { sitemap: `${site}/sitemap.xml` } : {}) };
}

import type { MetadataRoute } from 'next';
import { sampleTreatments } from '../lib';
export default function sitemap(): MetadataRoute.Sitemap {
  const site = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/,'');
  if (!site || process.env.NEXT_PUBLIC_SITE_APPROVED !== 'true') return [];
  return ['','/about','/treatments','/doctors','/gallery','/contact',...sampleTreatments.map(t=>`/treatments/${t.slug}`)].map(path=>({url:`${site}${path}`,changeFrequency:'monthly' as const,priority:path?0.7:1}));
}

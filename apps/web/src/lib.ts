export const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
export type Treatment = { _id: string; slug: string; name: string; summary: string; description?: string; image?: string; modelAsset?: string; benefits?: string[]; process?: string[]; faqs?: {question:string;answer:string}[] };
export type Doctor = { _id: string; name: string; qualification?: string; experience?: string; specialization?: string; availability?: string[]; image?: string; sample?: boolean };
export type PublicSiteSettings = { heroImage?: string; mobileHeroImage?: string; seoTitle?: string; seoDescription?: string; mission?: string; vision?: string };
export async function getPublic<T>(path: string, fallback: T): Promise<T> {
  // CMS publication and approval changes must take effect immediately, including
  // unpublishing content that should no longer be public.
  try { const res = await fetch(`${API}${path}`, { cache: 'no-store' }); return res.ok ? await res.json() : fallback; } catch { return fallback; }
}
export const sampleTreatments: Treatment[] = [
  ['dental-implants','Dental Implants','Restore the function and confidence of your smile.'],
  ['root-canal','Root Canal Treatment','Preserve a tooth with considered, gentle care.'],
  ['teeth-whitening','Teeth Whitening','Explore a brighter smile with clinician guidance.'],
  ['braces-aligners','Braces & Aligners','Find an alignment approach that fits your life.'],
  ['smile-makeover','Smile Makeover','A tailored pathway to a smile you love.'],
  ['kids-dentistry','Kids Dentistry','Positive dental experiences from the start.'],
  ['cosmetic-dentistry','Cosmetic Dentistry','Thoughtful enhancements with a natural result.'],
  ['tooth-extraction','Tooth Extraction','Careful treatment when removal is needed.'],
].map(([slug,name,summary])=>({_id:'',slug,name,summary,description:summary,benefits:['Individualised care','Clinician guidance'],process:['Consultation','Treatment plan','Follow-up'],faqs:[{question:'Is this suitable for me?',answer:'A dentist can advise after an examination.'}]}));

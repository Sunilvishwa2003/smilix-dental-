import PublicDataNotice from '../../../components/PublicDataNotice';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { API, completeTreatment, getPublic, sampleTreatments, type Treatment } from '../../../lib';

type Props={params:Promise<{slug:string}>};
const treatmentPath=(slug:string)=>`/api/treatments/${encodeURIComponent(slug)}`;
const treatmentAssets:Record<string,{image:string;alt:string}>={
  'dental-implants':{image:'dental-implant.webp',alt:'Educational illustration of a dental implant with crown, abutment and titanium fixture'},
  'root-canal':{image:'tooth-anatomy.webp',alt:'Educational cross-section of a tooth showing its internal anatomy'},
  'teeth-whitening':{image:'teeth-whitening.webp',alt:'Educational illustration related to teeth whitening'},
  'braces-aligners':{image:'dental-braces.webp',alt:'Educational dental arch illustration with braces'},
  'smile-makeover':{image:'crowns-bridges.webp',alt:'Educational illustration of dental crowns and a bridge'},
  'kids-dentistry':{image:'pediatric-anatomy.webp',alt:'Educational illustration of primary tooth anatomy'},
  'cosmetic-dentistry':{image:'tooth-filling.webp',alt:'Educational illustration of a tooth with a restoration'},
  'tooth-extraction':{image:'tooth-extraction.webp',alt:'Educational illustration of a tooth and extraction forceps'},
  'crowns-bridges':{image:'crowns-bridges.webp',alt:'Educational illustration of crowns and a bridge'},
  'tooth-fillings':{image:'tooth-filling.webp',alt:'Educational illustration of a restored tooth'},
  'dentures':{image:'complete-denture.webp',alt:'Educational illustration of a removable complete denture'},
  'laser-dentistry':{image:'laser-equipment.webp',alt:'Illustrative laser equipment, not a clinic photograph'},
  'teeth-cleaning':{image:'scaling-instruments.webp',alt:'Educational illustration of cleaning instruments and a tooth'},
};
const relatedSlugs:Record<string,string[]>={
  'crowns-bridges':['dental-implants','tooth-fillings','dentures'],'tooth-fillings':['root-canal','crowns-bridges','teeth-cleaning'],
  'dentures':['dental-implants','crowns-bridges','tooth-extraction'],'laser-dentistry':['teeth-cleaning','tooth-fillings','cosmetic-dentistry'],
  'teeth-cleaning':['teeth-whitening','kids-dentistry','tooth-fillings'],
  'dental-implants':['smile-makeover','braces-aligners','cosmetic-dentistry'], 'root-canal':['tooth-extraction','dental-implants','cosmetic-dentistry'],
  'teeth-whitening':['cosmetic-dentistry','smile-makeover','braces-aligners'], 'braces-aligners':['kids-dentistry','teeth-whitening','smile-makeover'],
  'smile-makeover':['cosmetic-dentistry','teeth-whitening','dental-implants'], 'kids-dentistry':['braces-aligners','root-canal','tooth-extraction'],
  'cosmetic-dentistry':['teeth-whitening','smile-makeover','root-canal'], 'tooth-extraction':['dental-implants','root-canal','kids-dentistry'],
};
async function publicTreatment(slug:string):Promise<Treatment|null>{
  const fallback=sampleTreatments.find(t=>t.slug===slug)||null;
  try{
    const response=await fetch(`${API}${treatmentPath(slug)}`,{cache:'no-store',signal:AbortSignal.timeout(8000)});
    if(response.status===404)return null;
    if(!response.ok)return fallback;const value=await response.json();return value&&typeof value.name==='string'&&typeof value._id==='string'&&value.slug===slug?value as Treatment:fallback;
  }catch{return fallback;}
}
export async function generateMetadata({params}:Props){
  const {slug}=await params;
  const item=await publicTreatment(slug);
  return {title:item?.name||'Treatment',description:item?.summary};
}
export default async function TreatmentDetail({params}:Props){
  const {slug}=await params;
  const [rawItem,allTreatments]=await Promise.all([publicTreatment(slug),getPublic<Treatment[]>('/api/treatments',sampleTreatments)]);
  if(!rawItem)notFound();
  const item=completeTreatment(rawItem);
  const asset=treatmentAssets[slug];
  const related=(relatedSlugs[slug]||[]).map(relatedSlug=>allTreatments.find(t=>t.slug===relatedSlug)).filter((t):t is Treatment=>Boolean(t)).map(completeTreatment);
  return <><PublicDataNotice paths={[treatmentPath(slug)]} href={`/treatments/${slug}`}/>
    <div className="detail-hero"><section className="page-hero"><div className="eyebrow">TREATMENT GUIDE / {item.name.toUpperCase()}</div><h1>{item.name}<em>.</em></h1><p>{item.description||item.summary}</p><Link className="button" href={`/appointment?treatment=${encodeURIComponent(item._id)}`}>Book Appointment</Link></section><div className={slug==='braces-aligners'?'treatment-images treatment-images-pair':'treatment-images'}><figure className="treatment-illustration"><img width={1024} height={1024} fetchPriority="high" className="treatment-main-image" src={item.image||`/assets/models/${asset?.image||'hero-tooth.webp'}`} alt={item.image?`Educational illustration for ${item.name}`:asset?.alt||'Educational tooth illustration'}/><figcaption>{slug==='braces-aligners'?'Braces: fixed orthodontic appliance':'Educational illustration; not a treatment result'}</figcaption></figure>{slug==='braces-aligners'&&<figure className="treatment-illustration"><img width={1024} height={1024} loading="lazy" decoding="async" src="/assets/models/clear-aligner.webp" alt="Educational illustration of a removable clear dental aligner"/><figcaption>Clear aligner: removable orthodontic appliance</figcaption></figure>}</div></div>
    <section className="rich-content"><div><span className="eyebrow">POTENTIAL BENEFITS</span><h2>What to<br/><em>consider.</em></h2><ul>{(item.benefits||[]).map(x=><li key={x}>{x}</li>)}</ul></div><div><span className="eyebrow">THE PROCESS</span><h2>Your care,<br/><em>step by step.</em></h2><ol>{(item.process||[]).map(x=><li key={x}>{x}</li>)}</ol><p>Benefits and process depend on assessment. Discuss suitability, risks and alternatives with your dentist.</p></div></section>
    {(item.suitability||item.limitations||item.alternatives)&&<section className="treatment-considerations section"><div className="section-kicker">BEFORE YOU DECIDE</div><h2>Suitability &amp;<br/><em>other options.</em></h2><div className="treatment-consideration-grid">{item.suitability&&<article><h3>Who may consider it</h3><p>{item.suitability}</p></article>}{item.limitations&&<article><h3>Limits and risks</h3><p>{item.limitations}</p></article>}{item.alternatives&&<article><h3>Alternatives</h3><p>{item.alternatives}</p></article>}</div><p className="treatment-disclaimer">This is general educational information. It does not diagnose or recommend care; a clinician should review your individual situation.</p></section>}
    <section className="faq section"><div className="section-kicker">FREQUENT QUESTIONS</div><h2>Good to <em>know.</em></h2><div className="faq-list">{(item.faqs||[]).map(f=><details key={f.question}><summary>{f.question}</summary><p>{f.answer}</p></details>)}</div></section>
    {related.length>0&&<section className="directory related-treatments"><div className="section-kicker">MORE TREATMENT GUIDES</div><h2>Related <em>care.</em></h2><div className="treatment-grid related-treatment-grid">{related.map(t=>{const relatedAsset=treatmentAssets[t.slug];return <Link className="related-treatment-card" key={t.slug} href={`/treatments/${t.slug}`}><img width={1024} height={1024} loading="lazy" decoding="async" src={t.image||`/assets/models/${relatedAsset?.image||'hero-tooth.webp'}`} alt={t.image?`Educational illustration for ${t.name}`:relatedAsset?.alt||'Educational tooth illustration'}/><strong>{t.name}</strong><span>{t.summary}</span><span className="text-link">View Treatment ↗</span></Link>})}</div><div className="detail-booking-cta"><p>Considering this treatment?</p><Link className="button" href={`/appointment?treatment=${encodeURIComponent(item._id)}`}>Book Appointment</Link></div></section>}
  </>;
}

import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPublic, sampleTreatments, type Treatment } from '../../../lib';
import InteractiveDentalModel, { type DentalModelMode } from '../../../components/InteractiveDentalModel';

type Props={params:Promise<{slug:string}>};
const treatmentPath=(slug:string)=>`/api/treatments/${encodeURIComponent(slug)}`;
export async function generateMetadata({params}:Props){
  const {slug}=await params, fallback=sampleTreatments.find(t=>t.slug===slug)||null;
  const item=await getPublic<Treatment|null>(treatmentPath(slug),fallback);
  return {title:item?.name||'Treatment',description:item?.summary};
}
export default async function TreatmentDetail({params}:Props){
  const {slug}=await params, fallback=sampleTreatments.find(t=>t.slug===slug)||null;
  const [item,allTreatments]=await Promise.all([getPublic<Treatment|null>(treatmentPath(slug),fallback),getPublic<Treatment[]>('/api/treatments',sampleTreatments)]);
  if(!item)notFound();
  const modes:Record<string,DentalModelMode[]>={'dental-implants':['implant','denture'],'root-canal':['anatomy','laser'],'braces-aligners':['braces','aligner'],'teeth-whitening':['whitening','cleaning'],'smile-makeover':['restorative'],'cosmetic-dentistry':['filling'],'kids-dentistry':['pediatric','chair'],'tooth-extraction':['extraction','instruments']};
  const related=allTreatments.filter(t=>t.slug!==item.slug).slice(0,3);
  return <>
    <div className="detail-hero"><section className="page-hero"><div className="eyebrow">TREATMENT GUIDE / {item.name.toUpperCase()}</div><h1>{item.name}<em>.</em></h1><p>{item.description||item.summary}</p><Link className="button" href={`/appointment?treatment=${encodeURIComponent(item._id)}`}>Request appointment</Link></section><div className="detail-art"><img className="detail-tooth-image" src={item.image||'/assets/molar-render.webp'} alt={item.image?`${item.name} educational illustration`:'Illustrative molar model; not a treatment result'}/></div></div>
    {modes[slug]?.map((mode,index)=><section className="section" key={mode}><InteractiveDentalModel mode={mode} modelUrl={index===0?item.modelAsset:undefined}/></section>)}
    <section className="rich-content"><div><span className="eyebrow">POTENTIAL BENEFITS</span><h2>What to<br/><em>expect.</em></h2><ul>{(item.benefits||[]).map(x=><li key={x}>{x}</li>)}</ul></div><div><span className="eyebrow">THE PROCESS</span><h2>Your care,<br/><em>step by step.</em></h2><ol>{(item.process||[]).map(x=><li key={x}>{x}</li>)}</ol><p>Every treatment plan depends on clinical assessment. Ask your dentist about suitability, risks and alternatives.</p></div></section>
    <section className="faq section"><div className="section-kicker">FREQUENT QUESTIONS</div><h2>Good to <em>know.</em></h2><div className="faq-list">{(item.faqs||[]).map(f=><details key={f.question}><summary>{f.question}</summary><p>{f.answer}</p></details>)}</div></section>
    {related.length>0&&<section className="directory related-treatments"><div className="section-kicker">MORE TREATMENT GUIDES</div><h2>Related <em>care.</em></h2><div className="treatment-grid">{related.map((t,i)=><Link className="treatment-card" key={t.slug} href={`/treatments/${t.slug}`}><span className="card-number">0{i+1}</span><h3>{t.name}</h3><p>{t.summary}</p><span className="card-arrow">View guide</span></Link>)}</div></section>}
  </>;
}

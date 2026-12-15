import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, CalendarDays, HeartPulse, ShieldCheck, Sparkles } from 'lucide-react';
import ToothScene from '../components/ToothScene';
import InteractiveDentalModel from '../components/InteractiveDentalModel';
import BookingPreview from '../components/BookingPreview';
import { getPublic, sampleTreatments, type PublicSiteSettings, type Treatment } from '../lib';
import type { CSSProperties } from 'react';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublic<PublicSiteSettings>('/api/site-settings',{});
  return {
    title:settings.seoTitle||'Smilix Dental Multispeciality Hospital',
    description:settings.seoDescription||'Explore dental treatments and request an appointment.',
  };
}

export default async function Home() {
  const treatments = await getPublic<Treatment[]>('/api/treatments',sampleTreatments);
  const testimonials = await getPublic<{_id:string;quote:string;attribution:string}[]>('/api/testimonials',[]);
  const siteSettings = await getPublic<PublicSiteSettings>('/api/site-settings',{ heroImage:'/assets/smilix-hero-banner.webp' });
  const heroStyle = {
    '--hero-image':`url("${siteSettings.heroImage||'/assets/smilix-hero-banner.webp'}")`,
    '--hero-image-mobile':siteSettings.mobileHeroImage?`url("${siteSettings.mobileHeroImage}")`:undefined,
  } as CSSProperties;
  return <>
    <section className="hero" style={heroStyle}><div className="hero-copy"><div className="eyebrow"><span className="pulse"/> A NEW STANDARD OF DENTAL CARE</div><h1>Feel good<br/>about your <em>smile.</em></h1><p>Modern dentistry with a personal touch. Explore expert-led care in a space designed to put you at ease.</p><div className="hero-actions"><Link className="button" href="/appointment">Book an appointment <ArrowRight size={18}/></Link><Link className="text-link" href="/treatments">Explore treatments <ArrowRight size={18}/></Link></div><div className="hero-note"><span className="note-star">✳</span><span>Care begins with a conversation.<small>Thoughtful care, centered on you</small></span></div></div><div className="hero-visual"><div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/><ToothScene/><div className="scene-label label-top"><span>01 / THE ART OF CARE</span><strong>Every smile has a story.</strong></div><div className="scene-label label-bottom"><span>DENTAL MODEL</span><strong>Drag when interactive ↗</strong></div></div><div className="hero-side">SMILIX · DENTAL</div></section>
    <BookingPreview treatments={treatments}/>
    <section className="intro section"><div className="section-kicker">WELCOME TO SMILIX <span>01 / 05</span></div><div className="intro-grid"><h2>Care that sees<br/><em>the whole you.</em></h2><div><p>We believe dental care should feel clear, calm and personal. From the first conversation to follow-up care, every step is shaped around your needs.</p><Link className="text-link" href="/about">Discover our approach <ArrowRight size={18}/></Link></div></div><div className="value-row"><div><HeartPulse/><strong>Person-first care</strong><span>Time to listen and explain.</span></div><div><ShieldCheck/><strong>Thoughtful planning</strong><span>Clear options at every step.</span></div><div><Sparkles/><strong>Modern techniques</strong><span>Contemporary tools and methods.</span></div></div></section>
    <section className="treatments-section section"><div className="section-kicker">WHAT WE DO <span>02 / 05</span></div><div className="section-heading"><h2>Care for every<br/><em>kind of smile.</em></h2><Link href="/treatments" className="text-link">All treatments <ArrowRight size={18}/></Link></div><div className="treatment-grid">{treatments.slice(0,4).map((item,i)=><Link className="treatment-card" key={item.slug} href={`/treatments/${item.slug}`}>{item.image&&<img className="treatment-card-image" src={item.image} alt="" loading="lazy"/>}<span className="card-number">0{i+1}</span><span className="card-symbol" aria-hidden>{['✦','◌','✧','⌁'][i]}</span><h3>{item.name}</h3><p>{item.summary}</p><span className="card-arrow">↗</span></Link>)}</div></section>
    <section className="feature-split"><div className="feature-art"><div className="feature-ring"/><img className="feature-tooth-img" src="/assets/molar-render.webp" alt="Illustrative healthy molar"/><span className="feature-caption">A closer look at dental implants</span></div><div className="feature-copy"><span className="section-kicker">SPOTLIGHT / DENTAL IMPLANTS</span><h2>Designed to<br/><em>feel like you.</em></h2><p>Implant treatment can be one option for replacing missing teeth. Our educational guide walks through the parts and the process.</p><Link className="button button-white" href="/treatments/dental-implants">Explore implants <ArrowRight size={18}/></Link></div></section>
    <section className="section"><div className="section-kicker">EXPLORE THE DETAILS</div><div className="section-heading"><h2>See how the<br/><em>parts connect.</em></h2></div><InteractiveDentalModel mode="implant"/></section>
    <section className="journey section"><div className="section-kicker">YOUR JOURNEY <span>03 / 05</span></div><div className="section-heading"><h2>Simple steps.<br/><em>Confident care.</em></h2></div><div className="journey-grid">{[['01','Tell us what you need','Choose a treatment and request a convenient time.'],['02','Meet your clinician','Discuss your concerns and explore suitable options.'],['03','Plan together','Understand the next steps, costs and follow-up before treatment.']].map(([n,title,body])=><div key={n}><span>{n}</span><h3>{title}</h3><p>{body}</p></div>)}</div></section>
    <section className="cta-band"><div><span className="section-kicker">READY WHEN YOU ARE</span><h2>Let’s start with<br/><em>a conversation.</em></h2></div><Link className="button button-white" href="/appointment">Request an appointment <CalendarDays size={18}/></Link></section>
    {testimonials.length>0&&<section className="section"><div className="section-kicker">PATIENT VOICES</div><h2>Words that <em>matter.</em></h2><div className="content-grid">{testimonials.slice(0,4).map(x=><blockquote className="panel" key={x._id}><p>“{x.quote}”</p><cite>{x.attribution}</cite></blockquote>)}</div></section>}
    <section className="faq section"><div className="section-kicker">GOOD TO KNOW <span>04 / 05</span></div><h2>Questions? <em>We’re here.</em></h2><div className="faq-list"><details><summary>How do I request an appointment?</summary><p>Choose a treatment, an available date and time, then provide your contact details. Your request remains pending until a clinic administrator confirms it.</p></details><details><summary>Can I choose a doctor?</summary><p>Yes. You can select an available profile or ask for any available clinician.</p></details><details><summary>Is this website a source of medical advice?</summary><p>No. The content is educational. A clinician can advise you after an examination.</p></details></div></section>
  </>;
}

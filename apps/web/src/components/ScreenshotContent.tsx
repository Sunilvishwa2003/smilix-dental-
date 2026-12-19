import EducationalVideo from './EducationalVideo';
import Link from 'next/link';
import { getPublic, validVideoUrl, type Doctor } from '../lib';
import DoctorPortrait from './DoctorPortrait';

type Content={_id:string;kind:string;title:string;role?:string;category?:string;description?:string;image?:string;alt?:string;videoUrl?:string;order:number};
export async function Leadership(){
  const items=(await getPublic<Content[]>('/api/site-content',[])).filter(x=>x.kind==='leadership');
  return items.length?<section className="section" aria-label="Leadership"><h2>Leadership</h2><div className="content-grid">{items.map(x=><article className="panel" key={x._id}><DoctorPortrait doctor={{_id:x._id,name:x.title,image:x.image}}/>{x.category&&<span className="eyebrow">{x.category}</span>}<h3>{x.title}</h3><p>{x.role}</p>{x.description&&<p>{x.description}</p>}</article>)}</div></section>:null;
}
export async function Specialists(){
  const doctors=await getPublic<Doctor[]>('/api/doctors',[]);
  return doctors.length?<section className="section" aria-label="Doctors and specialists"><h2>Doctors &amp; specialists</h2><div className="content-grid">{doctors.map(d=><article className="panel" key={d._id}><DoctorPortrait doctor={d}/><h3>{d.name}</h3>{d.role&&<p>{d.role}</p>}{d.qualification&&<p>{d.qualification}</p>}{d.specialization&&<p>{d.specialization}</p>}<Link className="text-link" href={`/doctors/${d._id}`}>View profile</Link><p><Link className="button" href={`/appointment?doctor=${d._id}`}>Book appointment</Link></p></article>)}</div></section>:null;
}
export async function PatientJourney(){
  const items=(await getPublic<Content[]>('/api/site-content',[])).filter(x=>x.kind==='journey');
  return <section className="journey section" aria-label="Patient journey"><h2>Your patient journey</h2>{items.length?<ol className="screenshot-journey">{items.map(x=><li className="panel" key={x._id}>{x.image&&<img src={x.image} alt={x.alt||x.title}/>}<h3>{x.title}</h3>{x.description&&<p>{x.description}</p>}</li>)}</ol>:<p className="muted">Our patient journey is awaiting content approval.</p>}</section>;
}
export async function VideoGallery(){
 const items=(await getPublic<Content[]>('/api/site-content',[])).filter(x=>x.kind==='video'&&validVideoUrl(x.videoUrl)&&x.image);
 return <section className="section" aria-label="Video gallery"><h2>Video gallery</h2>{items.length?<div className="content-grid">{items.map(x=><EducationalVideo key={x._id} title={x.title} image={x.image||''} alt={x.alt||x.title} source={x.videoUrl||''}/>)}</div>:<p className="muted" role="status">No approved videos are available yet. Staff can add a valid HTTPS video source and an approved thumbnail in Page sections.</p>}</section>;
}

type Clinic={address?:string;phone?:string;whatsapp?:string;openingHours?:string;timezone?:string;tagline?:string;facebookUrl?:string;instagramUrl?:string;youtubeUrl?:string};
export async function ClinicHours(){const s=await getPublic<Clinic>('/api/clinic-settings',{});const links=[['Facebook',s.facebookUrl],['Instagram',s.instagramUrl],['YouTube',s.youtubeUrl]].filter((pair):pair is [string,string]=>!!pair[1]&&pair[1].startsWith('https://'));return <>{s.openingHours&&<div className="clinic-hours"><strong>Opening hours</strong><p style={{whiteSpace:'pre-line'}}>{s.openingHours}</p><small>{s.timezone||'Asia/Kolkata'}</small>{s.tagline&&<p>{s.tagline}</p>}</div>}{links.length>0&&<nav aria-label="Social links">{links.map(([label,url])=><a key={label} href={url} target="_blank" rel="noreferrer">{label}</a>)}</nav>}</>}
export async function FloatingContacts(){const s=await getPublic<Clinic>('/api/clinic-settings',{});const phone=s.phone?.replace(/[^\d+]/g,'');let whatsapp='';try{const u=new URL(s.whatsapp||'');if(u.protocol==='https:'&&['wa.me','api.whatsapp.com'].includes(u.hostname))whatsapp=u.toString()}catch{}return <nav className="contact-float" aria-label="Quick contact">{phone&&/^\+?\d{7,15}$/.test(phone)&&<a href={`tel:${phone}`}>Call</a>}{whatsapp&&<a href={whatsapp} target="_blank" rel="noreferrer">WhatsApp</a>}{s.address&&<a href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(s.address)}`} target="_blank" rel="noreferrer">Directions</a>}<Link href="/appointment">Book appointment</Link></nav>}

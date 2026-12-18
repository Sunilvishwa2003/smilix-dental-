import PublicDataNotice from '../../components/PublicDataNotice';
import { Leadership } from '../../components/ScreenshotContent';
import Link from 'next/link';
import { getPublic, type Doctor, type PublicSiteSettings } from '../../lib';

type GalleryItem = { _id: string; title: string; category: string; image: string };
export const metadata = { title: 'About Smilix Dental' };

const serviceGroups = [
  ['Preventive and general dentistry', '/treatments'],
  ['Restorative dentistry', '/treatments/root-canal'],
  ['Dental implants and tooth replacement', '/treatments/dental-implants'],
  ['Braces and aligners', '/treatments/braces-aligners'],
  ['Cosmetic dentistry', '/treatments/cosmetic-dentistry'],
  ["Children’s dentistry", '/treatments/kids-dentistry'],
  ['Oral and surgical care', '/treatments/tooth-extraction'],
] as const;

export default async function About() {
  const [settings, doctors, gallery] = await Promise.all([
    getPublic<PublicSiteSettings>('/api/site-settings', {}),
    getPublic<Doctor[]>('/api/doctors', []),
    getPublic<GalleryItem[]>('/api/gallery', []),
  ]);
  const facilityPhotos = gallery.filter(item => /facility|clinic|interior|exterior/i.test(`${item.category} ${item.title}`));
  const heroPhoto = facilityPhotos[0];

  return <><PublicDataNotice paths={['/api/site-settings', '/api/doctors', '/api/gallery']} href="/about"/>
    <section className="page-hero about-hero">
      <div className="eyebrow">ABOUT SMILIX</div>
      <h1>Thoughtful care<br /><em>for every smile.</em></h1>
      <p>Smilix Dental is a multispeciality dental clinic serving children, adults and families in the Navalur–Thalambur area of Chennai. Its services cover preventive, restorative, orthodontic and cosmetic dental care.</p>
      <Link className="button" href="/appointment">Book an appointment <span aria-hidden="true">↗</span></Link>
    </section>

    <section className="about-introduction section" aria-labelledby="about-introduction-title">
      <div className="about-image-frame">
        <img src={heroPhoto?.image || '/assets/models/pediatric-anatomy.webp'} alt={heroPhoto?.title || 'Illustrative dental model; an approved clinic photograph is not available yet'} />
        <span>{heroPhoto ? heroPhoto.title : 'Illustrative dental image · clinic photograph pending approval'}</span>
      </div>
      <div className="about-intro-copy"><div className="section-kicker">OUR APPROACH</div><h2 id="about-introduction-title">Care built around<br /><em>clear conversations.</em></h2><p>Patients deserve clear information, thoughtful treatment planning and the space to make informed decisions with their clinician.</p></div>
    </section>

    <section className="about-values section" aria-labelledby="about-values-title">
      <div className="section-kicker">OUR PURPOSE</div><h2 id="about-values-title">Mission &amp; vision</h2>
      {settings.mission && settings.vision ? <div className="about-values-grid"><article className="panel"><span className="eyebrow">MISSION</span><p>{settings.mission}</p></article><article className="panel"><span className="eyebrow">VISION</span><p>{settings.vision}</p></article></div> : <p className="muted">Mission and vision drafts are awaiting approval before publication.</p>}
    </section>

    <section className="about-services section" aria-labelledby="about-services-title">
      <div className="section-kicker">AREAS OF CARE</div><div className="section-heading"><h2 id="about-services-title">Services for<br /><em>different needs.</em></h2><p>Explore the available treatment information. A clinician can discuss what is appropriate for an individual patient.</p></div>
      <div className="about-service-grid">{serviceGroups.map(([label, href], index) => <Link className="about-service-card" href={href} key={label}><span>0{index + 1}</span><strong>{label}</strong><span className="about-service-arrow" aria-hidden="true">↗</span></Link>)}</div>
    </section>

    <section className="about-facilities section" aria-labelledby="about-facilities-title">
      <div className="section-kicker">THE SPACE</div><h2 id="about-facilities-title">Facilities</h2>
      {facilityPhotos.length ? <div className="about-facility-grid">{facilityPhotos.map(photo => <figure className="about-facility-card" key={photo._id}><img src={photo.image} alt={photo.title} /><figcaption>{photo.title}</figcaption></figure>)}</div> : <div className="panel"><p>Approved clinic interior or exterior photographs and verified facility descriptions have not been supplied yet.</p></div>}
    </section>

    <section className="about-doctors section" aria-labelledby="about-doctors-title">
      <div className="section-kicker">THE PEOPLE WHO CARE</div><div className="section-heading"><h2 id="about-doctors-title">Meet our<br /><em>doctors.</em></h2><Link className="text-link" href="/doctors">Meet Our Doctors <span aria-hidden="true">↗</span></Link></div>
      {doctors.length ? <div className="about-doctor-grid">{doctors.map(doctor => <article className="about-doctor-card" key={doctor._id}>
        {doctor.image ? <img src={doctor.image} alt={`Portrait of ${doctor.name}`} /> : <div className="about-doctor-placeholder" aria-hidden="true">SD</div>}
        <div><h3>{doctor.name}</h3>{doctor.qualification && <p>{doctor.qualification}</p>}{doctor.specialization && <p>{doctor.specialization}</p>}<div className="about-doctor-links"><Link className="text-link" href={`/doctors/${doctor._id}`}>View profile <span aria-hidden="true">↗</span></Link><Link className="text-link" href={`/appointment?doctor=${encodeURIComponent(doctor._id)}`}>Book with doctor <span aria-hidden="true">↗</span></Link></div></div>
      </article>)}</div> : <div className="panel"><p>Doctor profiles will appear here after approval. Unapproved draft identities are not shown publicly.</p></div>}
    </section>

    <Leadership/>

    <section className="cta-band about-cta"><div><div className="section-kicker">YOUR NEXT STEP</div><h2>Let’s talk about<br /><em>your dental care.</em></h2></div><div className="hero-actions"><Link className="button button-white" href="/appointment">Book Appointment <span aria-hidden="true">↗</span></Link><Link className="text-link" href="/treatments">Explore Treatments <span aria-hidden="true">↗</span></Link></div></section>
  </>;
}

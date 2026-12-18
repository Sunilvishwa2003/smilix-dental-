import PublicDataNotice from '../../components/PublicDataNotice';
import ContactForm from '../../components/ContactForm';
import { getPublic } from '../../lib';

export const metadata = { title: 'Contact' };
type Settings = { displayedEmail?: string; timezone?: string; tagline?: string; address?: string; phone?: string; email?: string; whatsapp?: string; openingHours?: string; emergencyInstructions?: string; mapUrl?: string };
const googleHosts = new Set(['maps.google.com', 'google.com', 'www.google.com', 'maps.app.goo.gl', 'goo.gl']);

function approvedMapUrl(value?: string) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && googleHosts.has(url.hostname) && (url.hostname.includes('google.com') ? url.pathname === '/' || url.pathname.startsWith('/maps') : true) ? url : null;
  } catch { return null; }
}

function mapEmbedUrl(value?: string) {
  const url = approvedMapUrl(value);
  if (!url) return null;
  const cid = url.searchParams.get('cid');
  if (cid && /^\d+$/.test(cid)) return `https://maps.google.com/maps?cid=${cid}&output=embed`;
  if (url.pathname.startsWith('/maps')) {
    url.searchParams.set('output', 'embed');
    return url.toString();
  }
  const query = url.searchParams.get('q');
  if (query) return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&output=embed`;
  return null;
}

function directionsUrl(settings: Settings) {
  if (settings.address?.trim()) return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(settings.address.trim())}`;
  return approvedMapUrl(settings.mapUrl)?.toString() || null;
}

function phoneHref(value?: string) {
  if (!value) return null;
  const number = value.replace(/[^\d+]/g, '');
  return /^\+?\d{7,15}$/.test(number) ? `tel:${number}` : null;
}

function whatsappHref(value?: string) {
  if (!value) return null;
  try { const target = new URL(value); return target.protocol === 'https:' && ['wa.me', 'api.whatsapp.com'].includes(target.hostname) ? target.toString() : null; } catch { return null; }
}

export default async function Contact() {
  const settings = await getPublic<Settings>('/api/clinic-settings', {});
  const embed = mapEmbedUrl(settings.mapUrl);
  const directions = directionsUrl(settings);
  const phone = phoneHref(settings.phone);
  const whatsapp = whatsappHref(settings.whatsapp);
  const hasDetails = Boolean(settings.address || phone || settings.email || settings.displayedEmail || whatsapp || settings.openingHours);

  return <><PublicDataNotice paths={['/api/clinic-settings']} href="/contact"/>
    <section className="page-hero">
      <div className="eyebrow">LET&apos;S TALK</div>
      <h1>We&apos;re here<br /><em>to help.</em></h1>
      <p>Have a question? Send the team a message and we&apos;ll get back to you.</p>
    </section>
    <section className="rich-content contact-layout" aria-label="Contact Smilix Dental">
      <div className="contact-details">
        <div><h2>Visit or<br /><em>get in touch.</em></h2></div>
        {hasDetails ? <>
          {settings.address && <div className="contact-detail"><h3>Address</h3><p>{settings.address}</p></div>}
          {settings.openingHours && <div className="contact-detail"><h3>Opening hours</h3><p className="contact-hours">{settings.openingHours}</p><small>{settings.timezone||'Asia/Kolkata'}</small></div>}
          {(phone || settings.email || settings.displayedEmail || whatsapp || directions) && <nav className="contact-actions" aria-label="Contact actions">
            {phone && <a className="button" href={phone}>Call</a>}
            {(settings.displayedEmail||settings.email) && <a className="button button-secondary" href={`mailto:${settings.displayedEmail||settings.email}`}>Email</a>}
            {whatsapp && <a className="button button-secondary" href={whatsapp} target="_blank" rel="noreferrer">WhatsApp <span aria-hidden="true">↗</span></a>}
            {directions && <a className="button button-secondary" href={directions} target="_blank" rel="noreferrer">Directions <span aria-hidden="true">↗</span></a>}
          </nav>}
        </> : <p className="contact-pending" role="status">Verified clinic contact details will appear here after client approval.</p>}
        <section className="contact-emergency" aria-label="Emergency instructions">
          <h3>Emergency instructions</h3>
          <p>{settings.emergencyInstructions || 'Clinic-specific emergency instructions are awaiting client confirmation. This enquiry form is not for urgent requests.'}</p>
        </section>
      </div>
      <ContactForm />
    </section>
    {embed && <section className="contact-map-section section" aria-labelledby="contact-map-title">
      <div className="section-heading"><h2 id="contact-map-title">Find us</h2><p>Open directions in Google Maps if the map preview is unavailable.</p></div>
      <div className="contact-map-frame"><iframe title="Google Maps location for Smilix Dental" src={embed} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /></div>
      {directions && <a className="text-link" href={directions} target="_blank" rel="noreferrer">Open directions in Google Maps <span aria-hidden="true">↗</span></a>}
    </section>}
  </>;
}

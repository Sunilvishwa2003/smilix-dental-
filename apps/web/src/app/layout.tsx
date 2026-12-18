import { ClinicHours, FloatingContacts } from '../components/ScreenshotContent';
import type { Metadata } from 'next';
import Link from 'next/link';
import './styles.css';
import PageMotion from '../components/PageMotion';
import DemoNotice from '../components/DemoNotice';

export const metadata: Metadata = { title: { default: 'Smilix Dental Multispeciality Hospital', template: '%s | Smilix Dental' }, description: 'Explore dental treatments and request an appointment.', robots: process.env.NEXT_PUBLIC_SITE_APPROVED === 'true' ? { index: true, follow: true } : { index: false, follow: false } };
const links = [['About','/about'],['Treatments','/treatments'],['Doctors','/doctors'],['Gallery','/gallery'],['Contact','/contact']];
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" data-scroll-behavior="smooth"><body><DemoNotice/><a className="skip-link" href="#main-content">Skip to content</a><div className="topline" role="region" aria-label="Hospital identity">SMILIX DENTAL MULTISPECIALITY HOSPITAL</div><header className="site-header"><Link className="brand" href="/" aria-label="Smilix home"><span className="brand-icon">✦</span><span>smilix<small>DENTAL HOSPITAL</small></span></Link><nav aria-label="Main navigation">{links.map(([label,href])=><Link key={href} href={href}>{label}</Link>)}</nav><Link className="button button-small" href="/appointment">Book an appointment <span aria-hidden>↗</span></Link></header><PageMotion/><main id="main-content" tabIndex={-1} className="route-shell">{children}</main><footer className="site-footer"><div><Link className="brand light" href="/"><span className="brand-icon">✦</span><span>smilix<small>DENTAL HOSPITAL</small></span></Link><p>Thoughtful dentistry, thoughtfully delivered.</p></div><div><strong>Explore</strong><Link href="/treatments">Treatments</Link><Link href="/doctors">Doctors</Link><Link href="/about">Our approach</Link></div><div><strong>Visit</strong><Link href="/appointment">Request appointment</Link><Link href="/contact">Contact</Link><Link href="/privacy">Privacy notice</Link></div><div><strong>For staff</strong><Link href="/admin">Admin portal</Link><ClinicHours/></div><div className="footer-bottom">© 2026 Smilix Dental Multispeciality Hospital · Treatment content is general information, not a diagnosis.</div></footer><FloatingContacts/></body></html>;
}

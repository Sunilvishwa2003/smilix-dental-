import PublicDataNotice from '../../components/PublicDataNotice';
import Link from 'next/link';
import { getPublic, sampleTreatments, type Treatment } from '../../lib';
import TreatmentCards from '../../components/TreatmentCards';
export const metadata = { title: 'Treatments' };
export default async function Treatments(){const items=await getPublic<Treatment[]>('/api/treatments',sampleTreatments);return <><PublicDataNotice paths={['/api/treatments']} href="/treatments"/><section className="page-hero"><div className="eyebrow">EXPLORE OUR CARE</div><h1>Treatments for<br/><em>every smile.</em></h1><p>Learn about common dental treatment options. A clinician can help you understand what is suitable for your needs.</p></section><section className="directory"><TreatmentCards items={items} headingLevel={2}/></section></>}

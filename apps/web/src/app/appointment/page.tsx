import BookingForm from '../../components/BookingForm';
import { getPublic, sampleTreatments, type Doctor, type Treatment } from '../../lib';
export const metadata={title:'Request appointment'};
export default async function AppointmentPage(){const [treatments,doctors]=await Promise.all([getPublic<Treatment[]>('/api/treatments',sampleTreatments),getPublic<Doctor[]>('/api/doctors',[])]);return <><section className="page-hero"><div className="eyebrow">LET'S GET STARTED</div><h1>Make time for<br/><em>your smile.</em></h1><p>Choose your preferred treatment and time. Your request remains pending until the clinic confirms it.</p></section><BookingForm treatments={treatments} doctors={doctors}/></>}

import Link from 'next/link';
import { apiUrl, type Doctor } from '../../../lib';
import DoctorPortrait from '../../../components/DoctorPortrait';

type DoctorResult={doctor:Doctor|null;unavailable:boolean};
async function loadDoctor(id:string):Promise<DoctorResult>{
  try{
    const response=await fetch(apiUrl(`/api/doctors/${encodeURIComponent(id)}`),{cache:'no-store',signal:AbortSignal.timeout(8000)});
    if(!response.ok)return {doctor:null,unavailable:response.status!==404};
    const value=await response.json();return value&&typeof value._id==='string'&&typeof value.name==='string'?{doctor:value as Doctor,unavailable:false}:{doctor:null,unavailable:true};
  }catch{return {doctor:null,unavailable:true}}
}
const weekdays=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

export default async function DoctorPage({params}:{params:Promise<{id:string}>}){
  const {id}=await params;const result=await loadDoctor(id);const doctor=result.doctor;
  if(!doctor)return <section className="doctor-unavailable section" role="status" aria-live="polite"><span className="eyebrow">DOCTOR DIRECTORY</span><h1>{result.unavailable?'This profile is temporarily unavailable':'Profile not found'}</h1><p>{result.unavailable?'We could not load this profile right now. Please try again later or browse the doctor directory.':'This profile is not available or has not been approved for publication.'}</p><Link className="button" href="/doctors">Back to Doctors</Link>{result.unavailable&&<a className="text-link" href={`/doctors/${encodeURIComponent(id)}`}>Retry profile</a>}</section>;
  const availableDays=doctor.availableDays?.filter(day=>Number.isInteger(day)&&day>=0&&day<=6).map(day=>weekdays[day])||[];
  return <>
    <section className="doctor-profile-hero">
      <div className="doctor-profile-intro">
        <span className="eyebrow">APPROVED CLINICIAN PROFILE</span>
        <h1>{doctor.name}</h1>
        {doctor.role&&<p className="doctor-profile-role">{doctor.role}</p>}
        {doctor.qualification&&<p className="doctor-profile-qualification">{doctor.qualification}</p>}
        {doctor.specialization&&<p className="doctor-profile-specialty">{doctor.specialization}</p>}
        {doctor.experience&&<p className="doctor-profile-experience">{doctor.experience}</p>}
        <div className="doctor-profile-actions"><Link className="button" href={`/appointment?doctor=${encodeURIComponent(doctor._id)}`}>Book Appointment</Link><Link className="text-link" href="/doctors">Meet all doctors</Link></div>
      </div>
      <div className="doctor-profile-photo-wrap"><DoctorPortrait doctor={doctor} className="doctor-profile-photo"/></div>
    </section>
    <section className="doctor-profile-content section">
      <article className="doctor-profile-biography"><span className="section-kicker">ABOUT THE CLINICIAN</span><h2>Professional <em>profile.</em></h2><p>{doctor.biography||'A biography has not been provided for this profile.'}</p></article>
      <section className="doctor-availability panel"><span className="section-kicker">CONSULTATION</span><h2>Availability</h2>
        {doctor.availability?.length?<ul>{doctor.availability.map((entry,index)=><li key={`${entry}-${index}`}>{entry}</li>)}</ul>:availableDays.length?<><p>Available days</p><ul>{availableDays.map(day=><li key={day}>{day}</li>)}</ul></>:<p>Consultation availability has not been confirmed.</p>}
        <p className="muted">Appointment times shown in the booking form reflect the clinic’s current schedule.</p>
        <Link className="text-link" href={`/appointment?doctor=${encodeURIComponent(doctor._id)}`}>Choose a time with {doctor.name}</Link>
      </section>
    </section>
  </>;
}

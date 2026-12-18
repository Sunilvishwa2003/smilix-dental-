'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import DoctorPortrait from './DoctorPortrait';
import { API, type Doctor } from '../lib';

export default function DoctorDirectory(){
  const [doctors,setDoctors]=useState<Doctor[]>([]),[state,setState]=useState<'loading'|'ready'|'error'>('loading'),[retry,setRetry]=useState(0);
  useEffect(()=>{let current=true;setState('loading');fetch(`${API}/api/doctors`,{cache:'no-store'}).then(async response=>{if(!response.ok)throw Error('Doctor profiles unavailable');const value=await response.json();if(!Array.isArray(value))throw Error('Unexpected doctor response');if(current){setDoctors(value);setState('ready')}}).catch(()=>{if(current)setState('error')});return()=>{current=false}},[retry]);
  if(state==='loading')return <div className="doctor-state panel" role="status" aria-live="polite" aria-busy="true"><span className="loading-dot" aria-hidden="true"/>Loading approved doctor profiles…</div>;
  if(state==='error')return <div className="doctor-state panel" role="alert"><h2>Doctor profiles could not be loaded</h2><p>Please try again. You can still request an appointment without choosing a doctor.</p><button className="button" type="button" onClick={()=>setRetry(value=>value+1)}>Retry</button><Link className="text-link" href="/appointment">Book without choosing a doctor</Link></div>;
  if(!doctors.length)return <div className="doctor-state panel" role="status"><h2>Doctor profiles are being prepared</h2><p>Approved clinician profiles will appear here when their details are ready for publication.</p><Link className="button" href="/appointment">Request an appointment</Link></div>;
  return <div className="doctor-directory-grid">{doctors.map(doctor=><article className="doctor-directory-card" key={doctor._id}>
    <DoctorPortrait doctor={doctor} className="doctor-directory-photo"/>
    <div className="doctor-directory-copy"><span className="pill">{doctor.role||'CLINICIAN'}</span><h2>{doctor.name}</h2>
      {doctor.qualification&&<p>{doctor.qualification}</p>}{doctor.specialization&&<p>{doctor.specialization}</p>}{doctor.experience&&<p>{doctor.experience}</p>}
      <div className="doctor-card-actions"><Link className="button button-secondary" aria-label={`View ${doctor.name} profile`} href={`/doctors/${encodeURIComponent(doctor._id)}`}>View Profile</Link><Link className="button" aria-label={`Book an appointment with ${doctor.name}`} href={`/appointment?doctor=${encodeURIComponent(doctor._id)}`}>Book Appointment</Link></div>
    </div>
  </article>)}</div>;
}

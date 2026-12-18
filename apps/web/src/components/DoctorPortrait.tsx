'use client';
import { useState } from 'react';
import type { Doctor } from '../lib';

export default function DoctorPortrait({doctor,className='doctor-portrait'}:{doctor:Doctor;className?:string}){
  const [failed,setFailed]=useState(false);
  if(!doctor.image||failed)return <div className={`${className} doctor-avatar`} role="img" aria-label={`No approved photograph available for ${doctor.name}`}><span aria-hidden="true">SD</span></div>;
  return <img className={className} src={doctor.image} alt={`Profile photograph of ${doctor.name}`} onError={()=>setFailed(true)}/>;
}

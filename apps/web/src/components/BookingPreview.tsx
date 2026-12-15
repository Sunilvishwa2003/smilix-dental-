'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { API, type Treatment } from '../lib';

function tomorrowInKolkata(){
  const value=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const [year,month,day]=value.split('-').map(Number);const date=new Date(Date.UTC(year,month-1,day+1));
  return date.toISOString().slice(0,10);
}
export default function BookingPreview({treatments}:{treatments:Treatment[]}){
  const [date,setDate]=useState(tomorrowInKolkata),[treatment,setTreatment]=useState(treatments.find(x=>x._id)?._id||''),[slots,setSlots]=useState<string[]>([]),[selected,setSelected]=useState(''),[scheduleApproved,setScheduleApproved]=useState<boolean|null>(null),[loading,setLoading]=useState(true),[error,setError]=useState(''),[attempt,setAttempt]=useState(0);
  useEffect(()=>{
    if(!date){setSlots([]);setSelected('');setScheduleApproved(null);return}
    const controller=new AbortController();setLoading(true);setError('');setSlots([]);setSelected('');setScheduleApproved(null);
    fetch(`${API}/api/appointments/availability?date=${encodeURIComponent(date)}`,{signal:controller.signal})
      .then(async response=>{const value=await response.json();if(!response.ok)throw new Error(value.error||'Availability is temporarily unavailable.');return value})
      .then(value=>{setSlots(Array.isArray(value.slots)?value.slots:[]);setScheduleApproved(value.scheduleApproved===true)})
      .catch(reason=>{if(reason.name!=='AbortError')setError('Availability is temporarily unavailable. Please try again.')})
      .finally(()=>{if(!controller.signal.aborted)setLoading(false)});
    return()=>controller.abort();
  },[date,attempt]);
  const selectedTreatment=treatments.find(item=>item._id===treatment);
  const handoff=selectedTreatment&&selected&&date?`/appointment?treatment=${encodeURIComponent(treatment)}&date=${encodeURIComponent(date)}&time=${encodeURIComponent(selected)}`:'/appointment';
  return <section className="booking-preview section" aria-labelledby="booking-preview-title">
    <div className="section-kicker">A CONVENIENT FIRST STEP</div><div className="section-heading"><h2 id="booking-preview-title">Find a time<br/><em>that works.</em></h2><p>Preview available request times. Your appointment is not confirmed until the clinic follows up.</p></div>
    <div className="booking-preview-card">
      <div className="booking-preview-fields">
        <div className="field"><label htmlFor="preview-treatment">Treatment</label><select id="preview-treatment" value={treatment} onChange={e=>setTreatment(e.target.value)}><option value="">Select a treatment</option>{treatments.filter(item=>item._id).map(item=><option key={item._id} value={item._id}>{item.name}</option>)}</select></div>
        <div className="field"><label htmlFor="preview-date">Preferred date</label><input id="preview-date" type="date" min={tomorrowInKolkata()} value={date} onChange={e=>setDate(e.target.value)}/></div>
      </div>
      <div className="preview-slots" aria-live="polite"><p className="eyebrow">AVAILABLE TIMES · ASIA/KOLKATA</p>
        {loading&&<p role="status">Checking available times…</p>}
        {error&&<div className="error" role="alert">{error} <button type="button" className="text-link preview-retry" onClick={()=>setAttempt(x=>x+1)}>Retry</button></div>}
        {!loading&&!error&&scheduleApproved===false&&<p className="muted">Times will appear after the clinic approves its schedule. You can still request an appointment.</p>}
        {!loading&&!error&&scheduleApproved!==false&&slots.length===0&&<p className="muted">No available times for this date. Choose another date.</p>}
        {!loading&&!error&&slots.length>0&&<div className="slot-grid">{slots.map(time=><button type="button" key={time} aria-pressed={selected===time} className={selected===time?'selected':''} onClick={()=>setSelected(time)}>{time}</button>)}</div>}
      </div>
      <div className="booking-preview-actions"><span className="muted">{selectedTreatment?selectedTreatment.name:'Choose a treatment to continue'}{selected&&` · ${date} at ${selected}`}</span><Link className="button" aria-disabled={!selectedTreatment||!selected} tabIndex={selectedTreatment&&selected?0:-1} href={handoff} onClick={e=>{if(!selectedTreatment||!selected)e.preventDefault()}}>Continue booking ↗</Link></div>
    </div>
  </section>;
}

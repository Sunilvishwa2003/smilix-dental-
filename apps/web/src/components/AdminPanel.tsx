'use client';
import { useEffect, useRef, useState } from 'react';
import { API } from '../lib';
import ManageAppointments from './ManageAppointments';
import AdminContent from './AdminContent';
import AppointmentCalendar from './AppointmentCalendar';

type Appointment={_id:string;reference:string;patientName:string;phone:string;email:string;date:string;time:string;status:string;treatment?:{name:string};doctor?:{name:string}};
type AppointmentDetails=Appointment&{message?:string;privacyConsent:boolean;privacyConsentAt?:string;history:{status:string;at:string;by:string}[]};
type Lookup={_id:string;name:string};
type Dashboard={total:number;today:number;pending:number;confirmed:number;completed:number;cancelled:number;trend:{_id:string;count:number}[];recent:Appointment[];upcoming:{_id:string;reference:string;date:string;time:string;status:string}[]};
const nextStatuses:Record<string,string[]>={pending:['confirmed','cancelled'],confirmed:['completed','cancelled'],completed:[],cancelled:[]};

export default function AdminPanel(){
  const detailDialogRef=useRef<HTMLElement|null>(null),detailOpenerRef=useRef<HTMLElement|null>(null),dialogWasOpen=useRef(false);
  const [user,setUser]=useState(false),[authChecking,setAuthChecking]=useState(true),[loginLoading,setLoginLoading]=useState(false);
  const [calendar,setCalendar]=useState(false),[email,setEmail]=useState(''),[password,setPassword]=useState('');
  const [items,setItems]=useState<Appointment[]>([]),[stats,setStats]=useState<Dashboard|null>(null),[treatments,setTreatments]=useState<Lookup[]>([]),[doctors,setDoctors]=useState<Lookup[]>([]);
  const [search,setSearch]=useState(''),[status,setStatus]=useState(''),[date,setDate]=useState(''),[treatment,setTreatment]=useState(''),[doctor,setDoctor]=useState('');
  const [page,setPage]=useState(1),[pages,setPages]=useState(1),[refresh,setRefresh]=useState(0),[loading,setLoading]=useState(false),[error,setError]=useState('');
  const [detail,setDetail]=useState<AppointmentDetails|null>(null),[detailLoading,setDetailLoading]=useState(false);

  useEffect(()=>{fetch(`${API}/api/auth/me`,{credentials:'include'}).then(r=>setUser(r.ok)).catch(()=>setUser(false)).finally(()=>setAuthChecking(false))},[]);
  useEffect(()=>{if(!user)return;Promise.all([fetch(`${API}/api/admin/treatments`,{credentials:'include'}),fetch(`${API}/api/admin/doctors`,{credentials:'include'})]).then(async([t,d])=>{if(t.ok)setTreatments(await t.json());if(d.ok)setDoctors(await d.json())}).catch(()=>setError('Could not load filter options.'))},[user]);
  useEffect(()=>{if(!user)return;let active=true;setLoading(true);setError('');const query=new URLSearchParams({page:String(page),search,status,date,treatment,doctor});Promise.all([fetch(`${API}/api/admin/dashboard`,{credentials:'include'}),fetch(`${API}/api/admin/appointments?${query}`,{credentials:'include'})]).then(async([a,b])=>{if(!a.ok||!b.ok)throw Error('Could not load appointments.');const dashboard=await a.json(),list=await b.json();if(active){setStats(dashboard);setItems(list.items);setPages(list.pages||1)}}).catch(()=>{if(active)setError('Could not load dashboard. Please retry.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[user,page,search,status,date,treatment,doctor,refresh]);

  useEffect(()=>{
    if(!detail){if(dialogWasOpen.current){detailOpenerRef.current?.focus();dialogWasOpen.current=false}return}
    const dialog=detailDialogRef.current;if(!dialog)return;const activeDialog:HTMLElement=dialog;
    dialogWasOpen.current=true;
    const focusable=()=>Array.from(activeDialog.querySelectorAll<HTMLElement>('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')).filter(node=>node.offsetWidth||node.offsetHeight||node.getClientRects().length);
    focusable()[0]?.focus();
    function onKeyDown(event:KeyboardEvent){
      if(event.key==='Escape'){event.preventDefault();setDetail(null);return}
      if(event.key!=='Tab')return;
      const nodes=focusable();if(!nodes.length){event.preventDefault();return}
      const first=nodes[0],last=nodes[nodes.length-1];
      if(event.shiftKey&&(document.activeElement===first||!activeDialog.contains(document.activeElement))){event.preventDefault();last.focus()}
      else if(!event.shiftKey&&(document.activeElement===last||!activeDialog.contains(document.activeElement))){event.preventDefault();first.focus()}
    }
    document.addEventListener('keydown',onKeyDown);
    return()=>document.removeEventListener('keydown',onKeyDown);
  },[detail]);

  async function login(e:React.FormEvent){e.preventDefault();if(loginLoading)return;setError('');setLoginLoading(true);try{const r=await fetch(`${API}/api/auth/login`,{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password})});if(!r.ok)throw Error();setUser(true);setPassword('')}catch{setError('Login failed. Check credentials and API availability.')}finally{setLoginLoading(false)}}
  async function change(id:string,next:string){setError('');try{const r=await fetch(`${API}/api/admin/appointments/${id}/status`,{method:'PATCH',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({status:next})});if(!r.ok)throw Error();setRefresh(x=>x+1)}catch{setError('Could not update appointment. Please retry.')}}
  async function openDetails(id:string){detailOpenerRef.current=document.activeElement instanceof HTMLElement?document.activeElement:null;setDetail(null);setDetailLoading(true);setError('');try{const r=await fetch(`${API}/api/admin/appointments/${id}`,{credentials:'include'});if(!r.ok)throw Error();setDetail(await r.json())}catch{setError('Could not load appointment details.')}finally{setDetailLoading(false)}}
  async function signOut(){await fetch(`${API}/api/auth/logout`,{method:'POST',credentials:'include'});setUser(false);setStats(null);setItems([])}

  if(authChecking)return <section className="admin-layout"><p role="status">Checking staff access...</p></section>;
  if(!user)return <section className="admin-layout"><div className="form-wrap"><form className="form-card" onSubmit={login}><span className="eyebrow">SECURE STAFF ACCESS</span><h1 style={{fontSize:42,marginTop:20}}>Admin login</h1><div className="field"><label htmlFor="adminEmail">Email</label><input id="adminEmail" type="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} required/></div><div className="field"><label htmlFor="adminPassword">Password</label><input id="adminPassword" type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required/></div><button className="button" disabled={loginLoading}>{loginLoading?'Signing in...':'Sign in'}</button>{error&&<p className="error" role="alert">{error}</p>}</form></div></section>;

  return <section className="admin-layout">
    <div className="admin-head"><div><span className="eyebrow">SMILIX / STAFF PORTAL</span><h1 style={{fontSize:42,margin:'15px 0'}}>Appointments</h1></div><button className="button button-secondary" onClick={signOut}>Sign out</button></div>
    {stats&&<><div className="stats">{(['total','today','pending','confirmed','completed','cancelled'] as const).map(key=><div className="stat" key={key}><span>{key[0].toUpperCase()+key.slice(1)}</span><strong>{stats[key]}</strong></div>)}</div><div className="content-grid dashboard-panels">
      <div className="panel"><h3>Booking requests - last 7 days</h3><div className="trend" aria-label="Booking requests by day">{stats.trend?.length?stats.trend.map(day=><div key={day._id}><span className="trend-bar" style={{height:`${Math.max(8,day.count/Math.max(...stats.trend.map(x=>x.count))*100)}%`}} title={`${day.count} requests on ${day._id}`}/><small>{day._id.slice(5)}</small></div>):<p className="muted">No requests in this period.</p>}</div></div>
      <div className="panel"><h3>Recent booking requests</h3>{stats.recent?.length?stats.recent.map(item=><button className="content-row" key={item._id} onClick={()=>openDetails(item._id)}>{item.reference}<span>{item.date} - {item.time} - {item.status}</span></button>):<p className="muted">No recent requests.</p>}</div>
      <div className="panel"><h3>Upcoming appointments</h3>{stats.upcoming?.length?stats.upcoming.map(item=><button className="content-row" key={item._id} onClick={()=>openDetails(item._id)}>{item.reference}<span>{item.date} - {item.time} - {item.status}</span></button>):<p className="muted">No upcoming appointments.</p>}</div>
    </div></>}
    <ManageAppointments items={items} onSaved={()=>setRefresh(x=>x+1)}/>
    <div className="filters"><button className="button button-secondary" onClick={()=>setCalendar(!calendar)}>{calendar?'Hide calendar':'Show calendar'}</button><input aria-label="Search patient or phone" placeholder="Search patient or phone" value={search} onChange={e=>{setPage(1);setSearch(e.target.value)}}/><input aria-label="Filter date" type="date" value={date} onChange={e=>{setPage(1);setDate(e.target.value)}}/><select aria-label="Filter status" value={status} onChange={e=>{setPage(1);setStatus(e.target.value)}}><option value="">All statuses</option>{['pending','confirmed','completed','cancelled'].map(s=><option key={s}>{s}</option>)}</select><select aria-label="Filter treatment" value={treatment} onChange={e=>{setPage(1);setTreatment(e.target.value)}}><option value="">All treatments</option>{treatments.map(x=><option value={x._id} key={x._id}>{x.name}</option>)}</select><select aria-label="Filter doctor" value={doctor} onChange={e=>{setPage(1);setDoctor(e.target.value)}}><option value="">All doctors</option>{doctors.map(x=><option value={x._id} key={x._id}>{x.name}</option>)}</select></div>
    {calendar&&<AppointmentCalendar onSelectDate={value=>{setDate(value);setPage(1)}}/>}{error&&<p className="error" role="alert">{error}</p>}{loading&&<p role="status" className="muted">Loading appointments...</p>}
    <div className="table-wrap" tabIndex={0} aria-label="Appointment results; scroll horizontally to view all columns"><table><thead><tr><th>Reference</th><th>Patient</th><th>Phone</th><th>Treatment</th><th>Doctor</th><th>Date / time</th><th>Status</th></tr></thead><tbody>{items.map(item=><tr key={item._id}><td><button type="button" className="text-link" onClick={()=>openDetails(item._id)}>{item.reference}</button></td><td>{item.patientName}</td><td>{item.phone}</td><td>{item.treatment?.name||'-'}</td><td>{item.doctor?.name||'Any'}</td><td>{item.date} - {item.time}</td><td><select className="status-select" aria-label={`Status for ${item.reference}`} value={item.status} disabled={!nextStatuses[item.status]?.length} onChange={e=>change(item._id,e.target.value)}>{[item.status,...(nextStatuses[item.status]||[])].map(s=><option key={s}>{s}</option>)}</select></td></tr>)}</tbody></table>{!loading&&!items.length&&<p className="muted" style={{padding:20}}>No appointments found.</p>}</div>
    <div className="pagination"><button disabled={page<=1} onClick={()=>setPage(page-1)}>Previous</button><span>Page {page} of {pages}</span><button disabled={page>=pages} onClick={()=>setPage(page+1)}>Next</button></div>
    <AdminContent/>
    {detailLoading&&<div className="detail-backdrop"><section role="dialog" aria-modal="true" aria-label="Appointment details" className="detail-dialog"><p role="status">Loading appointment details...</p></section></div>}
    {detail&&<div className="detail-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setDetail(null)}}><section ref={detailDialogRef} role="dialog" aria-modal="true" aria-labelledby="appointment-detail-title" className="detail-dialog" tabIndex={-1}><button type="button" className="detail-close" onClick={()=>setDetail(null)} aria-label="Close appointment details">Close</button><span className="eyebrow">APPOINTMENT DETAILS</span><h2 id="appointment-detail-title">{detail.reference}</h2><dl><dt>Patient</dt><dd>{detail.patientName}</dd><dt>Phone</dt><dd>{detail.phone}</dd><dt>Email</dt><dd>{detail.email}</dd><dt>Treatment</dt><dd>{detail.treatment?.name||'Not selected'}</dd><dt>Clinician</dt><dd>{detail.doctor?.name||'Any available clinician'}</dd><dt>Date and time</dt><dd>{detail.date} at {detail.time} (Asia/Kolkata)</dd><dt>Status</dt><dd>{detail.status}</dd><dt>Privacy consent</dt><dd>{detail.privacyConsent?'Recorded':'Not recorded'}{detail.privacyConsentAt?` on ${new Date(detail.privacyConsentAt).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})}`:''}</dd>{detail.message&&<><dt>Patient message</dt><dd>{detail.message}</dd></>}</dl><h3>Status history</h3>{detail.history?.length?<ol>{detail.history.map((event,i)=><li key={`${event.status}-${event.at}-${i}`}>{event.status} - {new Date(event.at).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})} ({event.by})</li>)}</ol>:<p>No status history is available.</p>}</section></div>}
  </section>;
}

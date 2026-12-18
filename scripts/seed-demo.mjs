import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import {createHash,randomBytes} from 'node:crypto';
import {readFile,writeFile,mkdir,access} from 'node:fs/promises';
import path from 'node:path';
import * as models from '../apps/api/dist/models.js';
import {DEMO_DATABASE,DEMO_BATCH} from '../apps/api/dist/config.js';
import {kolkataNow,appointmentInput} from '../apps/api/dist/validation.js';
import {sampleTreatments} from '../apps/web/src/lib.ts';
import {extraServices} from './demo-services.mjs';

const database=process.argv.find(x=>x.startsWith('--database='))?.slice(11);
if(database!==DEMO_DATABASE||process.env.NODE_ENV==='production'||process.argv.some(x=>/^--(uri|host|source|production)/.test(x)))throw Error('Specify --database=smilix_demo_local; only the dedicated loopback demo target is allowed.');
const apply=process.argv.includes('--apply'),cleanup=process.argv.includes('--cleanup');
if(cleanup&&!apply)throw Error('Cleanup requires --cleanup --apply and the explicit demo database.');
const uri=`mongodb://127.0.0.1:27017/${database}`,batch=DEMO_BATCH;
const id=key=>new mongoose.Types.ObjectId(createHash('sha256').update(batch+':'+key).digest('hex').slice(0,24));
const fingerprint=items=>createHash('sha256').update(JSON.stringify(items)).digest('hex');
const report={database,batch,mode:cleanup?'cleanup':apply?'apply':'dry-run',created:{},matched:{},missingAssets:[],outboundNotifications:false};
const referenceSource='Client-supplied screenshots of smilix.in';
const syntheticSource='Synthetic local demonstration; not a real clinician, patient, endorsement or clinical approval.';
const ownModels=['Treatment','Doctor','Appointment','ContactEnquiry','ClinicSettings','Gallery','Testimonial','SiteSettings','SiteContent','Admin'];
let source;
try{
 await mongoose.connect(uri,{serverSelectionTimeoutMS:5000,autoIndex:false,autoCreate:false});
 if(cleanup){
  // Do not remove a seeded parent if an unowned appointment now relies on it.
  const treatments=await models.Treatment.find({seedBatch:batch}).distinct('_id');
  const doctors=await models.Doctor.find({seedBatch:batch}).distinct('_id');
  if(await models.Appointment.exists({seedBatch:{$ne:batch},$or:[{treatment:{$in:treatments}},{doctor:{$in:doctors}}]}))throw Error('Cleanup blocked by manually created appointment references. Remove those demo-only records through the UI first.');
  report.removed={};for(const name of ownModels)report.removed[name]=(await models[name].deleteMany({seedBatch:batch})).deletedCount;
  // Only the exact demo-owned metadata collection is removed; never drop the DB.
  await mongoose.connection.collection('demo_seed_state').deleteOne({_id:batch});
 }else{
  source=await mongoose.createConnection('mongodb://127.0.0.1:27017/smilix_development',{serverSelectionTimeoutMS:5000,autoIndex:false,autoCreate:false}).asPromise();
  const sourceCollections=['doctors','clinicsettings','sitecontents','sitesettings'];
  const originals={};for(const name of sourceCollections)originals[name]=await source.collection(name).find().sort({_id:1}).toArray();
  const sourceBefore=fingerprint(originals);
  // Refuse a populated unrelated target rather than quietly adopting its records.
  for(const name of ownModels){if(await models[name].exists({seedBatch:{$ne:batch}}))throw Error('Demo target contains unowned content; refusing to overwrite or adopt it.');}
  if(apply)for(const name of ownModels){await models[name].createCollection();await models[name].createIndexes();}
  const stateCollection=mongoose.connection.collection('demo_seed_state');
  const state=await stateCollection.findOne({_id:batch});
  const anchor=state?.anchor||kolkataNow().date;
  const countsBefore={};for(const name of ownModels)countsBefore[name]=await models[name].countDocuments({seedBatch:batch});
  async function put(name,key,values){
   const Model=models[name],existing=await Model.findOne({seedBatch:batch,seedKey:key}).lean();
   report[existing?'matched':'created'][name]=(report[existing?'matched':'created'][name]||0)+1;
   if(existing)return existing; // Includes timestamps: reruns never rewrite manual edits.
   const doc=new Model({_id:id(key),...values,seedBatch:batch,seedKey:key});await doc.validate();
   const createdAt=name==='Appointment'?values.history[0].at:new Date();const data={...doc.toObject(),createdAt,updatedAt:name==='Appointment'?values.history.at(-1).at:createdAt};if(apply)await Model.updateOne({_id:data._id},{$setOnInsert:data},{upsert:true,timestamps:false});return data;
  }
  const manifest=JSON.parse(await readFile('apps/web/public/models/ASSET_MANIFEST.json','utf8'));
  const assets=manifest.assets.map(a=>({...a,url:'/assets/models/'+path.basename(a.fallback)}));
  for(const a of assets)try{await access(path.join('apps/web/public',a.url));}catch{report.missingAssets.push(a.url)}
  if(report.missingAssets.length)throw Error('Mapped demo image is missing.');
  const mappings={'dental-implants':'dental-implant.webp','root-canal':'tooth-anatomy.webp','teeth-whitening':'teeth-whitening.webp','braces-aligners':'dental-braces.webp','smile-makeover':'crowns-bridges.webp','kids-dentistry':'pediatric-anatomy.webp','cosmetic-dentistry':'tooth-filling.webp','tooth-extraction':'tooth-extraction.webp'};
  const treatments=[];
  for(const service of [...sampleTreatments,...extraServices]){
   const {_id,modelAsset,...content}=service;const image='/assets/models/'+(mappings[service.slug]||service.image);
   if(!assets.some(a=>a.url===image))throw Error('Service image must be present in asset manifest.');
   treatments.push(await put('Treatment','treatment-'+service.slug,{...content,image,active:true,description:'Educational demonstration draft — awaiting clinical review. '+service.description}));
  }
  const norm=s=>s.toLowerCase().replace(/\bdr\.?\s*/g,'').replace(/[^a-z]/g,'');
  const roster=[['Dr. Nivedha Pravin',{role:'Clinical Director – Smilix Dental',category:'Clinical Leadership'}],['Dr. Imran Z',{qualification:'M.D.S.',specialization:'Prosthodontics & Implant Dentistry'}],['Dr. Amrin Rizwana',{qualification:'M.D.S.',specialization:'Orthodontics & Craniofacial Orthopaedics'}],...['Lavaniya','Sivaranjini','Ravi','Karthick'].map(n=>['Dr. '+n,{specialization:'Dentist'}])];
  for(const [name,fields]of roster){const matches=originals.doctors.filter(d=>norm(d.name)===norm(name));if(matches.length>1)throw Error('Ambiguous reference clinician identity requires review.');const {_id,__v,createdAt,updatedAt,...record}=matches[0]||{name,...fields,source:referenceSource,approved:false,active:false,sample:false,experience:'',biography:'',image:'',availability:[],availableDays:[]};await put('Doctor','reference-'+norm(name),record);}
  const clinicOriginal=originals.clinicsettings.find(s=>s.key==='clinic');
  const {_id:clinicId,__v:clinicVersion,createdAt:clinicCreated,updatedAt:clinicUpdated,...clinic}=clinicOriginal||{key:'clinic',approved:false,source:referenceSource,draftAddress:'First Floor, post office, 102, Thalambur Rd, opp. to Thalambur, near OMR, Navalur, Chennai, Tamil Nadu 600130, India.',draftPhone:'+91 75503 26555',draftWhatsapp:'https://wa.me/917550326555',draftDisplayedEmail:'drnivedhapravin@smilix.in',draftOpeningHours:'Monday–Saturday: 09:00–21:00; Sunday: 10:00–21:00',draftTimezone:'Asia/Kolkata'};
  const settings=await put('ClinicSettings','clinic',{...clinic,availableDays:clinic.availableDays?.length?clinic.availableDays:[1,2,3,4,5,6],slots:clinic.slots?.length?clinic.slots:['10:00','10:30','11:00','11:30','14:00','14:30','15:00','15:30','16:00']});
  if(settings.slots.some(t=>t<'09:00'||t>'20:30')||!settings.availableDays.length)throw Error('Demo booking schedule must stay within reference opening hours.');
  const originalSite=originals.sitesettings.find(s=>s.key==='site');if(originalSite){const {_id,__v,createdAt,updatedAt,...site}=originalSite;await put('SiteSettings','site',site);}
  const doctors=[];
  for(const [i,days]of [[1,[1,3,5]],[2,[2,4,6]],[3,[1,2,3,4,5,6]]]){
   const availableDays=days.filter(d=>settings.availableDays.includes(d));if(!availableDays.length)throw Error('Demo clinician has no days within clinic schedule.');
   doctors.push(await put('Doctor','clinician-'+i,{name:['Demo Clinician A — Preventive Care','Demo Clinician B — Restorative Care','Demo Clinician C — Consultation'][i-1],role:'Fictional demonstration clinician',specialization:['Demonstration preventive consultations','Demonstration restorative consultations','Demonstration general consultations'][i-1],qualification:'',experience:'',biography:syntheticSource+' No professional credentials are asserted.',image:'',source:syntheticSource,availableDays,availability:[`Demo only: weekdays ${availableDays.join(', ')}; clinic slots 09:00–21:00 Asia/Kolkata`],sample:true,approved:true,active:true}));
  }
  // Copy only reference content, without upgrading its approval or provenance.
  const founder=originals.sitecontents.find(x=>x.key==='founder-pravin');
  const {_id:founderId,__v:founderVersion,createdAt:fc,updatedAt:fu,...leadership}=founder||{key:'founder-pravin',kind:'leadership',title:'Mr. Pravin Palaniyappan',role:'Founder / Managing Director',category:'Founder and Leadership',approved:false,source:referenceSource,order:1};
  await put('SiteContent','leadership-founder',leadership);
  const journeyTitles=['Consultation','Assessment','Treatment Plan','Treatment','Follow-Up'];
  for(let i=0;i<5;i++){
   const original=originals.sitecontents.find(x=>x.kind==='journey'&&x.order===i+1);
   const {_id,__v,createdAt,updatedAt,...entry}=original||{key:`journey-${i+1}`,kind:'journey',title:journeyTitles[i],description:['Discuss your priorities and ask questions.','Review examination findings and suitable options.','Compare proposed care, alternatives and next steps.','Receive the agreed care and ask about aftercare.','Review progress and discuss ongoing prevention.'][i],image:assets[[10,1,2,4,12][i]].url,alt:'Educational dental illustration; not a clinic photograph',order:i+1,approved:false,source:referenceSource};
   await put('SiteContent','journey-'+(i+1),entry);
  }
  const topics=['Patient Education Video','Sporty Kid','5 Myths of Implants','Awareness','Preparing for a First Dental Visit','Cleaning Around Braces','Understanding Dental Fillings','Comparing Tooth Replacement Options','Caring for Removable Dentures','Questions to Ask About Whitening'];
  for(let i=0;i<10;i++){
   const original=originals.sitecontents.find(x=>x.kind==='video'&&x.title===topics[i]);
   const {_id,__v,createdAt,updatedAt,...entry}=original||{key:'demo-video-'+(i+1),kind:'video',title:topics[i],source:i<4?referenceSource:syntheticSource,order:i+1,description:'Draft educational topic. Source video, thumbnail rights and clinical review are pending.',approved:false,thumbnailApproved:false,videoUrl:'',image:'',alt:''};
   if(!entry.videoUrl){entry.approved=false;entry.thumbnailApproved=false;}
   if(entry.videoUrl)throw Error('Reference video needs separate review before importing into mail-disabled demo.');
   await put('SiteContent','video-'+(i+1),entry);
  }
  const galleryCaptions=['Molar structure model','Implant components','Internal tooth anatomy','Crowns and bridge design','Tooth restoration model','Extraction forceps and tooth','Fixed orthodontic appliance','Removable aligner','Complete denture model','Neutral laser equipment','Primary tooth anatomy','Scaling instrument context','Whitening arch illustration','Dental chair model','Examination instruments'];
  for(let i=0;i<assets.length;i++)await put('Gallery','gallery-'+assets[i].id,{title:`Illustration: ${galleryCaptions[i]}`,category:'Educational illustrations',image:assets[i].url,approved:true});
  const names=['Aarav Iyer','Ananya Menon','Rohan Nair','Kavya Raman','Arjun Shah','Meera Patel','Vihaan Rao','Diya Krishnan','Aditya Joshi','Sana Khan','Ishaan Reddy','Nisha Varma','Dev Mehta','Priya Kulkarni','Rahul Sinha','Tara Bose','Kiran Das','Sneha Pillai','Varun Kapoor','Asha Bhat','Neel Gupta','Pooja Naidu','Suraj Mishra','Reva Sen','Manav Jain'];
  const dayAt=offset=>{const d=new Date(anchor+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+offset);return {date:d.toISOString().slice(0,10),day:d.getUTCDay()}};
  const used=new Set();const distribution={pending:0,confirmed:0,completed:0,cancelled:0};
  for(let i=0;i<50;i++){
   const doctor=doctors[i%3];const past=i<20;const status=past?(i%4===0?'cancelled':'completed'):(i%5===0?'cancelled':i%2?'pending':'confirmed');let chosen;
   for(let offset=past?-35:2;offset<(past?-1:120);offset++){
    const d=dayAt(offset);if(!doctor.availableDays.includes(d.day)||!settings.availableDays.includes(d.day))continue;
    for(const time of settings.slots){const key=d.date+' '+time;if(!used.has(key)){chosen={date:d.date,time};used.add(key);break}}
    if(chosen)break;
   }
   if(!chosen)throw Error('Not enough coherent demo slots.');
   const treatment=treatments[i%13],patientName=names[i%names.length]+' (Demo)',phone='000000'+String(i+1).padStart(4,'0'),email=`demo.patient.${i+1}@example.com`;
   const input={patientName,phone,email,treatment:String(treatment._id),doctor:String(doctor._id),...chosen,message:'Synthetic demonstration booking; do not contact. '+['Consultation to understand treatment choices.','Please explain the stages at the visit.','I would like to discuss appointment timing.','First consultation for general dental care.','Follow-up discussion about preventive care.'][i%5],privacyConsent:true};appointmentInput.parse(input);
   const visit=new Date(chosen.date+'T'+chosen.time+':00+05:30');const at=new Date(Math.min(visit.valueOf()-3*86400000,Date.now()-86400000));const history=[{status:'pending',at,by:'demo-seed (synthetic consent only)'}];if(status==='confirmed'||status==='completed')history.push({status:'confirmed',at:new Date(at.valueOf()+3600000),by:'demo-seed'});if(status==='completed'||status==='cancelled')history.push({status,at:status==='completed'?new Date(visit.valueOf()+3600000):new Date(at.valueOf()+7200000),by:'demo-seed'});
   await put('Appointment','appointment-'+(i+1),{...input,reference:`SMX-${anchor.replaceAll('-','')}-${createHash('sha256').update(batch+':reference:'+i).digest('hex').slice(0,12).toUpperCase()}`,status,history,privacyConsentAt:at,acknowledgement:{status:'not-configured',attempts:0}});distribution[status]++;
  }
  const enquiries=['Do you offer an initial consultation to compare a bridge with an implant?','Which weekdays are available for a general dental examination?','Can I discuss clear aligners and fixed braces during the same consultation?','I would like information about a child’s first dental visit.','How can I arrange a cleaning assessment and home-care discussion?','Could you explain what to bring to a restorative consultation?','Is a consultation needed before deciding on teeth whitening?','I would like to understand options for replacing several missing teeth.','Can the dentist review an existing denture and discuss its fit?','How can I change the date of a pending appointment request?','I would like to ask about maintenance after a crown is fitted.','Can I book a visit to discuss the limits of cosmetic treatment?','What is the process for reviewing a tooth before a filling?','Could you explain the difference between cleaning and whitening?','I would like an appointment to compare removable replacement options.','Can a parent attend a consultation with a child?','I would like information about follow-up visits during orthodontic care.','Can the team explain how appointments are confirmed?','Which consultation should I choose to discuss a damaged restoration?','I would like to ask what questions to prepare before a treatment-planning visit.'];
  for(let i=0;i<20;i++)await put('ContactEnquiry','enquiry-'+(i+1),{name:names[(i+7)%names.length]+' (Demo)',phone:'000001'+String(i+1).padStart(4,'0'),email:`demo.enquiry.${i+1}@example.com`,message:enquiries[i]+' [Synthetic enquiry — do not contact.]'});
  const quotes=['The demonstration explains how a consultation is requested.','I could compare the educational treatment guides before choosing a topic.','The sample journey helped me understand the planned stages.','The booking preview clearly identified a pending request.','The illustration captions distinguished models from clinic photographs.','The demo form let me review the selected date and time.','The sample profile made the weekday availability easy to find.','The treatment guide encouraged questions about alternatives.','The example confirmation displayed a reference for the request.','The demonstration showed where a follow-up discussion would fit.'];
  for(let i=0;i<10;i++)await put('Testimonial','testimonial-'+(i+1),{quote:'DEMONSTRATION ONLY — '+quotes[i],attribution:`Fictional demonstration visitor ${i+1}`,provenance:syntheticSource+' No genuine consent exists.',active:false,verified:false,permissionToPublish:false,withdrawn:false});
  const credentialsFile='apps/api/data/demo/access.json';let credentials;
  try{credentials=JSON.parse(await readFile(credentialsFile,'utf8'));}catch{credentials={database,email:'demo-admin@example.com',password:randomBytes(24).toString('base64url')};if(apply){await mkdir(path.dirname(credentialsFile),{recursive:true});await writeFile(credentialsFile,JSON.stringify(credentials,null,2),{mode:0o600});}}
  if(credentials.database!==database)throw Error('Demo credential file has the wrong target.');
  await put('Admin','demo-admin',{email:credentials.email,passwordHash:await bcrypt.hash(credentials.password,12)});
  if(apply)await stateCollection.updateOne({_id:batch},{$setOnInsert:{anchor,createdAt:new Date()}},{upsert:true});
  const after={};for(const name of sourceCollections)after[name]=await source.collection(name).find().sort({_id:1}).toArray();
  if(fingerprint(after)!==sourceBefore)throw Error('Source records changed during import; review concurrent development edits.');
  report.sourcePreserved=true;report.referenceClinicians=7;report.demoClinicians=3;report.statusDistribution=distribution;report.anchor=anchor;report.credentialsFile=credentialsFile;
  report.counts={};for(const name of ownModels)report.counts[name]=apply?await models[name].countDocuments({seedBatch:batch}):countsBefore[name];
  if(apply){
   const appointments=await models.Appointment.find({seedBatch:batch}).lean();
   const seen=new Set();for(const a of appointments){if(a.acknowledgement?.status!=='not-configured')throw Error('Outbound queue must remain disabled.');if(!await models.Treatment.exists({_id:a.treatment})||!await models.Doctor.exists({_id:a.doctor}))throw Error('Broken appointment relation.');const d=await models.Doctor.findById(a.doctor);if(!d.availableDays.includes(new Date(a.date+'T00:00:00Z').getUTCDay())||!settings.slots.includes(a.time))throw Error('Appointment schedule mismatch.');if(['pending','confirmed'].includes(a.status)){const k=a.date+' '+a.time;if(seen.has(k))throw Error('Active slot conflict.');seen.add(k)}}
   report.relationshipsAndSlots='PASS';
  }
 }
 await mkdir('artifacts',{recursive:true});await writeFile(`artifacts/demo-${cleanup?'cleanup':apply?'seed':'dry-run'}.json`,JSON.stringify(report,null,2));console.log(JSON.stringify(report));
}catch(error){console.error(error instanceof Error&&/^(Specify|Cleanup|Demo target|Ambiguous|Not enough|Mapped|Service image|Reference video|Demo booking|Source records|Outbound|Broken|Appointment|Active slot|Demo credential)/.test(error.message)?error.message:'Demo operation failed; credentials and record details suppressed.');process.exitCode=1;}
finally{await source?.close();await mongoose.disconnect();}

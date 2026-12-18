import mongoose from 'mongoose';
import { Doctor, ClinicSettings, SiteContent } from '../apps/api/dist/models.js';

export const source = 'Client-supplied screenshots of smilix.in';
const normalize=value=>value.normalize('NFKD').toLowerCase().replace(/\b(dr|mr)\b/g,'').replace(/[^a-z0-9]/g,'');
export async function importScreenshotContent({apply=false}={}) {
  const result={doctors:{created:0,matched:0,updated:0,approvedPreserved:0},content:{created:0,matched:0,updated:0,approvedPreserved:0},settings:{created:0,updated:0},ambiguous:0};
  const roster=[
    {name:'Dr. Nivedha Pravin',role:'Clinical Director – Smilix Dental',category:'Clinical Leadership'},
    {name:'Dr. Imran Z',qualification:'M.D.S.',specialization:'Prosthodontics & Implant Dentistry',category:'Specialist'},
    {name:'Dr. Amrin Rizwana',qualification:'M.D.S.',specialization:'Orthodontics & Craniofacial Orthopaedics',category:'Specialist'}
  ];
  const doctors=await Doctor.find();
  // Ambiguous identities require human reconciliation; never create another copy.
  for(const incoming of roster){
    const matches=doctors.filter(x=>normalize(x.name)===normalize(incoming.name));
    if(matches.length>1){result.ambiguous++;continue}
    if(!matches.length){result.doctors.created++;if(apply)await Doctor.create({...incoming,source,experience:'',biography:'',image:'',availability:[],availableDays:[],approved:false,active:false,sample:false});continue}
    const doc=matches[0];result.doctors.matched++;
    if(doc.approved){result.doctors.approvedPreserved++;continue}
    const updates={};
    for(const [key,value] of Object.entries(incoming))if(!doc.get(key)||(key==='qualification'&&doc.get(key)==='MDS')||(key==='role'&&doc.get(key)==='Clinical Director'))updates[key]=value;
    if(doc.source!==source)updates.source=source;
    if(Object.keys(updates).length){result.doctors.updated++;if(apply){doc.set(updates);await doc.save()}}
  }
  const content=[{key:'founder-pravin',kind:'leadership',title:'Mr. Pravin Palaniyappan',role:'Founder / Managing Director',category:'Founder and Leadership',order:1},
    ...['Consultation','Assessment','Treatment Plan','Treatment','Follow-Up'].map((title,i)=>({key:`journey-${i+1}`,kind:'journey',title,order:i+1,
      description:['Discuss your concerns and questions with the dental team.','Review findings and understand the available options.','Discuss the proposed care, alternatives and next steps.','Receive the agreed care with an opportunity to ask questions.','Review progress and discuss ongoing dental care.'][i],
      image:'/assets/models/'+['pediatric-anatomy.webp','tooth-anatomy.webp','dental-implant.webp','tooth-filling.webp','teeth-whitening.webp'][i],alt:`Educational dental illustration for ${title.toLowerCase()}; not a clinic photograph`})),
    ...['Patient Education Video','Sporty Kid','5 Myths of Implants','Awareness'].map((title,i)=>({key:`screenshot-video-${i+1}`,kind:'video',title,order:i+1,videoUrl:'',image:'',alt:'',thumbnailApproved:false}))];
  const existing=await SiteContent.find();
  for(const incoming of content){
    const matches=existing.filter(x=>x.key===incoming.key||(x.kind===incoming.kind&&normalize(x.title)===normalize(incoming.title)));
    if(matches.length>1){result.ambiguous++;continue}
    if(!matches.length){result.content.created++;if(apply)await SiteContent.create({...incoming,source,approved:false});continue}
    const doc=matches[0];result.content.matched++;
    if(doc.approved){result.content.approvedPreserved++;continue}
    const updates={};for(const [k,v]of Object.entries(incoming))if(doc.get(k)===undefined||doc.get(k)===null)updates[k]=v;
    if(!doc.source)updates.source=source;
    if(Object.keys(updates).length){result.content.updated++;if(apply){doc.set(updates);await doc.save()}}
  }
  let settings=await ClinicSettings.findOne({key:'clinic'});
  if(!settings){result.settings.created++;settings=new ClinicSettings({key:'clinic',approved:false});settings.set('availableDays',undefined);settings.set('slots',undefined)}
  const draft={screenshotAddress:'First Floor, post office, 102, Thalambur Rd,\nopp. to Thalambur, near OMR, Navalur,\nChennai, Tamil Nadu 600130, India.',draftPhone:'+91 75503 26555',draftWhatsapp:'https://wa.me/917550326555',draftDisplayedEmail:'drnivedhapravin@smilix.in',draftTagline:'Crafting Healthy Smiles',draftOpeningHours:'Monday–Saturday: 09:00–21:00\nSunday: 10:00–21:00',draftTimezone:'Asia/Kolkata',contentSource:source};
  const changes={};for(const[k,v]of Object.entries(draft))if(!settings.get(k))changes[k]=v;
  if(!settings.draftAddress)changes.draftAddress=draft.screenshotAddress;
  const notes=[...new Set([...(settings.draftReviewNotes||[]),'Confirm exact screenshot landmark wording.','Confirm current opening hours and Sunday-closed booking configuration before changing availability.','Confirm emergency instructions separately.'])];
  if(JSON.stringify(notes)!==JSON.stringify(settings.draftReviewNotes))changes.draftReviewNotes=notes;
  if(Object.keys(changes).length){result.settings.updated++;if(apply){if(settings.isNew){settings.set(changes);await settings.save()}else await ClinicSettings.updateOne({_id:settings._id},{$set:changes},{runValidators:true})}}
  return result;
}

if(process.argv[1]?.endsWith('import-screenshot-content.mjs')){
  const database=process.argv.find(x=>x.startsWith('--database='))?.split('=')[1]||'smilix_development';
  if(database!=='smilix_development'&&!/^smilix_screenshot_test_\d+$/.test(database))throw Error('Only the named local development database or disposable screenshot test databases are permitted');
  try{
    await mongoose.connect(`mongodb://127.0.0.1:27017/${database}`,{serverSelectionTimeoutMS:5000});
    await SiteContent.init();
    console.log(JSON.stringify({database,mode:process.argv.includes('--apply')?'apply':'dry-run',...await importScreenshotContent({apply:process.argv.includes('--apply')})}));
  }catch{console.error('Screenshot import failed; connection details suppressed.');process.exitCode=1}
  finally{await mongoose.disconnect()}
}

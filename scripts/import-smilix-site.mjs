import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import * as models from '../apps/api/dist/models.js';
import {databaseUri} from '../apps/api/dist/config.js';
import {sampleTreatments} from '../apps/web/src/lib.ts';
import {extraServices} from './demo-services.mjs';
import {validVideoUrl} from '../apps/api/dist/validation.js';

const target='smilix_internship';
const mode=process.argv[2];
const local=mode==='--verify-local';
const db=local?'smilix_system_'+Date.now():target;
const base='https://smilix.in/';
const source=page=>base+page+'/';
const asset=name=>'/assets/models/'+name+'.webp';
const rows=[];
function draft(model,key,data){
 const _id=new mongoose.Types.ObjectId(createHash('sha256').update('smilix.in/'+model+'/'+key).digest('hex').slice(0,24));
 rows.push({model,key,data:{_id,...data}});
}
const images=['dental-implant','tooth-anatomy','teeth-whitening','dental-braces','crowns-bridges','pediatric-anatomy','tooth-filling','tooth-extraction'];
const mapping=Object.fromEntries(['dental-implants','root-canal','teeth-whitening','braces-aligners','smile-makeover','kids-dentistry','cosmetic-dentistry','tooth-extraction'].map((slug,i)=>[slug,images[i]]));
for(const {_id,modelAsset,image,...item} of [...sampleTreatments,...extraServices]){
 draft('Treatment',item.slug,{...item,image:mapping[item.slug]?asset(mapping[item.slug]):'/assets/models/'+image,active:false});
}
const roster=[
 ['Nivedha Pravin',{role:'Clinical Director - Smilix Dental',category:'Clinical Leadership'}],
 ['Imran Z',{qualification:'M.D.S.',specialization:'Prosthodontics & Implant Dentistry',category:'Specialist'}],
 ['Amrin Rizwana',{qualification:'M.D.S.',specialization:'Orthodontics & Craniofacial Orthopaedics',category:'Specialist'}],
 ...['Lavaniya','Sivaranjini','Ravi','Karthick'].map(name=>[name,{role:'Dentist'}])
];
for(const [name,fields] of roster)draft('Doctor',name,{name:'Dr. '+name,...fields,source:source('our-dentist'),approved:false,active:false,sample:false});
function content(key,kind,title,order,extra){
 draft('SiteContent',key,{key,kind,title,order,approved:false,thumbnailApproved:false,...extra});
}
content('founder-pravin','leadership','Mr. Pravin Palaniyappan',1,{role:'Founder / Managing Director',category:'Founder and Leadership',source:source('our-dentist')});
const journey=[
 ['Consultation','Tell the team what brought you in and what you hope to address.','exam-instruments'],
 ['Assessment','Review the findings of your examination with the dentist.','tooth-anatomy'],
 ['Treatment Plan','Compare suitable options, their limitations and the visits involved.','dental-braces'],
 ['Treatment','Go through the agreed procedure and discuss care at home.','tooth-filling'],
 ['Follow-Up','Review comfort and progress and plan the next check-up.','dental-chair']
];
journey.forEach(([title,description,img],i)=>content('journey-'+(i+1),'journey',title,i+1,{description,image:asset(img),alt:'Dental illustration for '+title,source:base}));
const videos=['Patient Education Video','Sporty Kid','5 Myths of Implants','Awareness','Root Canal Advice','Aligners Advice','Aligners Advice 2','Toothpaste Rating','Important Signs and Symptoms','Dental Advice During Pregnancy'];
const clips=['smilex-2','smilex-5','smilex-9','smilex-11','smilex3','smilex-14','smilex7','smilex-19','smilex21-1','smilex4'];
videos.forEach((title,i)=>content('screenshot-video-'+(i+1),'video',title,i+1,{source:source('video-gallery'),videoUrl:base+'wp-content/uploads/2026/10/'+clips[i]+'.mp4'}));
for(const [i,file] of ['1000227815.png','1000227811.jpg','1000227813.jpg','1000227816-1.jpg','1000227812-1.jpg'].entries()){
 draft('Gallery',file,{title:'Smilix Smile Gallery - '+(i+1),category:'Smile Gallery',image:base+'wp-content/uploads/2026/09/'+file,approved:false});
}
for(const [file,caption] of Object.entries({'dental-implant':'Implant fixture and crown','tooth-anatomy':'Inside a tooth','teeth-whitening':'Tooth shade comparison','dental-braces':'Orthodontic brackets and wire','clear-aligner':'Removable clear aligner','crowns-bridges':'Crowns and a fixed bridge','pediatric-anatomy':'Primary tooth anatomy','tooth-filling':'Restored tooth','tooth-extraction':'Extraction forceps and tooth','complete-denture':'Removable denture','scaling-instruments':'Cleaning instruments','laser-equipment':'Dental laser equipment','exam-instruments':'Dental examination tools','dental-chair':'Dental chair'})){
 draft('Gallery',file,{title:caption+' - illustration',category:'Dental education',image:asset(file),approved:false});
}
draft('SiteSettings','site',{key:'site',approved:false,seoTitle:'Smilix Multi-Speciality Dental | Navalur, Chennai',seoDescription:'Smilix Dental serves families in Navalur and Thalambur, Chennai. Care ranges from routine check-ups and fillings to orthodontics, implants and oral procedures.',mission:'Help children and adults understand their dental needs through clear conversations and individual treatment planning.',vision:'Make preventive and specialist dental care accessible to families in our community.'});
draft('ClinicSettings','clinic',{key:'clinic',approved:false,availableDays:undefined,slots:undefined,draftSource:source('contact-us'),contentSource:base,draftAddress:'First Floor, post office, 102, Thalambur Rd, opp. to Thalambur, near OMR, Navalur, Chennai, Tamil Nadu 600130, India.',draftPhone:'+91 75503 26555',draftEmail:'smilixdental@gmail.com',draftDisplayedEmail:'drnivedhapravin@smilix.in',draftWhatsapp:'https://wa.me/917550326555',draftMapUrl:'https://maps.google.com/?cid=1202956024607173652',draftTagline:'Crafting Healthy Smiles',draftTimezone:'Asia/Kolkata',draftOpeningHours:'Monday to Saturday 09:00-21:00\nSunday 10:00-21:00',draftReviewNotes:['Confirm landmark, hours and emergency instructions.','Approve booking days and slots separately before opening bookings.']});
const norm=x=>x.toLowerCase().replace(/^dr\.?\s*/,'').replace(/[^a-z0-9]/g,'');
async function run(write){
 const counts={};const inserts=[];
 for(const model of new Set(rows.map(r=>r.model))){
  const Model=models[model];
  const existing=await Model.find().select('name title key image slug kind').lean();
  const batch=rows.filter(r=>r.model===model);
  const fresh=[];
  for(const {data:d} of batch){
   const doc=new Model(d);await doc.validate();
   if(d.image?.startsWith('/assets/'))assert(fs.existsSync('apps/web/public'+d.image));
   if(d.videoUrl)assert(validVideoUrl(d.videoUrl));
   assert((d.active??d.approved)===false);
   if(existing.some(x=>x._id.equals(d._id)||(d.key&&x.key===d.key)||(d.slug&&x.slug===d.slug)||(d.name&&x.name&&norm(x.name)===norm(d.name))||(d.title&&x.title&&x.kind===d.kind&&norm(d.title)===norm(x.title))||(model==='Gallery'&&x.image===d.image)))continue;
   fresh.push(doc);
  }
  counts[model]={existing:existing.length,matched:batch.length-fresh.length,new:fresh.length};
  if(fresh.length)inserts.push(()=>Model.insertMany(fresh));
 }
 if(write)for(const insert of inserts)await insert();
 return counts;
}
try{
 assert(['--verify-local','--dry-run','--apply'].includes(mode));
 let uri='mongodb://127.0.0.1:27017/'+db;
 if(!local){
  const u=new URL(dotenv.parse(fs.readFileSync('apps/api/.env')).MONGODB_URI);
  assert(u.protocol==='mongodb+srv:'&&u.hostname.endsWith('.mongodb.net')&&['','/','/'+target].includes(u.pathname));
  u.pathname='/'+target;
  uri=databaseUri({NODE_ENV:'production',MONGODB_URI:u.href});
 }
 await mongoose.connect(uri,{autoCreate:false,autoIndex:false,serverSelectionTimeoutMS:10000});
 assert(mongoose.connection.name===db);
 const apply=mode!=='--dry-run';
 const counts=await run(apply);
 if(apply){
  const repeat=await run(false);
  assert(Object.values(repeat).every(c=>c.new===0));
  for(const model of Object.keys(counts)){
   const Model=models[model],ids=rows.filter(r=>r.model===model).map(r=>r.data._id);
   const saved=await Model.find({_id:{$in:ids}}).lean();
   assert(saved.length>=counts[model].new);
   counts[model].private=saved.filter(x=>x.approved===false||x.active===false).length;
   counts[model].total=repeat[model].existing;
  }
 }
 console.log(JSON.stringify({mode,db,counts,repeatVerified:apply}));
}catch(e){console.error('Import stopped',e.name,e.code||'',e.errors?Object.keys(e.errors):'');process.exitCode=1}
finally{if(local&&mongoose.connection.name===db&&/^smilix_system_\d+$/.test(db))await mongoose.connection.dropDatabase();await mongoose.disconnect()}

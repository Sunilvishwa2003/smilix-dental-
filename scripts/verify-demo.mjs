import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {writeFile} from 'node:fs/promises';
import * as models from '../apps/api/dist/models.js';

const uri='mongodb://127.0.0.1:27017/smilix_demo_local',batch='smilix-local-demo-v1';
if(process.env.NODE_ENV==='production')throw Error('Local verification only.');
const report={database:'smilix_demo_local',checks:[],outboundMessages:0};
const digest=rows=>createHash('sha256').update(JSON.stringify(rows)).digest('hex');
let original,fixture,cleanupFixture;
try{
 await mongoose.connect(uri,{serverSelectionTimeoutMS:5000});
 const names=['Treatment','Doctor','Appointment','ContactEnquiry','ClinicSettings','Gallery','Testimonial','SiteSettings','SiteContent','Admin'];
 async function snapshot(){const all={};for(const name of names)all[name]=await models[name].find({seedBatch:batch}).sort({_id:1}).lean();return digest(all);}
 const before=await snapshot();
 const dry=spawnSync(process.execPath,['--import','tsx','scripts/seed-demo.mjs','--database=smilix_demo_local','--dry-run'],{encoding:'utf8'});assert.equal(dry.status,0);assert.equal(await snapshot(),before);report.checks.push({name:'dry-run-preserves-documents',status:'PASS'});
 const repeat=spawnSync(process.execPath,['--import','tsx','scripts/seed-demo.mjs','--database=smilix_demo_local','--apply'],{encoding:'utf8'});assert.equal(repeat.status,0,'Repeat seed failed');assert.equal(await snapshot(),before,'Seed changed existing values or timestamps');
 report.checks.push({name:'repeat-is-byte-stable',status:'PASS'});
 original=await models.ContactEnquiry.findOne({seedBatch:batch,seedKey:'enquiry-1'}).lean();
 fixture={_id:original._id};await models.ContactEnquiry.collection.updateOne(fixture,{$set:{message:'Temporary verification edit; must survive seed rerun.'}});
 const rerun=spawnSync(process.execPath,['--import','tsx','scripts/seed-demo.mjs','--database=smilix_demo_local','--apply'],{encoding:'utf8'});assert.equal(rerun.status,0);assert.equal((await models.ContactEnquiry.findById(original._id)).message,'Temporary verification edit; must survive seed rerun.');
 await models.ContactEnquiry.collection.replaceOne(fixture,original);fixture=null;assert.equal(await snapshot(),before);
 report.checks.push({name:'manual-edit-preserved-and-test-edit-restored',status:'PASS'});
 for(const args of [['--database=smilix_development','--apply'],['--database=production','--apply'],['--database=smilix_demo_local','--uri=mongodb://example.invalid']]){const r=spawnSync(process.execPath,['--import','tsx','scripts/seed-demo.mjs',...args],{encoding:'utf8'});assert.notEqual(r.status,0);}
 report.checks.push({name:'unsafe-targets-rejected',status:'PASS'});
 const sample=await models.Appointment.findOne({seedBatch:batch}).lean();
 const {_id,seedBatch,seedKey,...temporary}=sample;cleanupFixture=new mongoose.Types.ObjectId();
 await models.Appointment.collection.insertOne({...temporary,_id:cleanupFixture,reference:'SMX-20990101-000000000001',status:'cancelled'});
 const guarded=spawnSync(process.execPath,['--import','tsx','scripts/seed-demo.mjs','--database=smilix_demo_local','--cleanup','--apply'],{encoding:'utf8'});assert.notEqual(guarded.status,0);assert.equal(await snapshot(),before);await models.Appointment.collection.deleteOne({_id:cleanupFixture});cleanupFixture=null;report.checks.push({name:'cleanup-refuses-unowned-appointment-references-without-deleting-seed',status:'PASS'});
 const testimonials=await models.Testimonial.find({seedBatch:batch}).lean();assert.equal(testimonials.length,10);assert(testimonials.every(t=>!t.active&&!t.verified&&!t.permissionToPublish&&!t.consentDate));
 const videos=await models.SiteContent.find({seedBatch:batch,kind:'video'}).lean();assert.equal(videos.length,10);assert(videos.every(v=>!v.approved&&!v.videoUrl&&!v.thumbnailApproved));
 assert.equal(await models.SiteContent.countDocuments({seedBatch:batch,kind:'journey'}),5);
 assert.equal(await models.Appointment.countDocuments({seedBatch:batch}),50);
 assert.equal(await models.Appointment.countDocuments({seedBatch:batch,'acknowledgement.status':{$ne:'not-configured'}}),0);
 assert.equal(await models.Doctor.countDocuments({seedBatch:batch,seedKey:/^reference-/}),7);
 report.checks.push({name:'draft-consent-video-journey-and-outbound-invariants',status:'PASS'});
 report.status='PASS';
}catch{report.status='FAIL';process.exitCode=1;}
finally{if(fixture&&original)await models.ContactEnquiry.collection.replaceOne(fixture,original);if(cleanupFixture)await models.Appointment.collection.deleteOne({_id:cleanupFixture});await mongoose.disconnect();await writeFile('artifacts/demo-invariants.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));}

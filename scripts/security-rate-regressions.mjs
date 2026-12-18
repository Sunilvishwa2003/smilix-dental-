// Bounded missing-evidence checks, never against the normal preview or patients.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {randomBytes} from 'node:crypto';
import {setTimeout as delay} from 'node:timers/promises';
import {writeFile,rm} from 'node:fs/promises';
import path from 'node:path';
import net from 'node:net';
import mongoose from 'mongoose';
import {Admin,Appointment,ContactEnquiry,MediaAsset} from '../apps/api/dist/models.js';
const name=`smilix_security_rate_${Date.now()}`,uri=`mongodb://127.0.0.1:27017/${name}`;
const env={...process.env,NODE_ENV:'test',MONGODB_URI:uri,JWT_SECRET:randomBytes(48).toString('hex'),PORT:'4044',WEB_ORIGIN:'http://localhost:3044',MEDIA_STORAGE_PROVIDER:'local',MEDIA_DIR:`data/${name}`,BOOKING_EMAIL_ENABLED:'false',SMTP_HOST:'',SMTP_FROM:'',SMTP_USER:'',SMTP_PASSWORD:'',CLOUDINARY_CLOUD_NAME:'',CLOUDINARY_API_KEY:'',CLOUDINARY_API_SECRET:''};
let api;const result={status:'FAIL',checks:{},cleanup:false};
try{
 await new Promise((r,j)=>{const p=net.createServer();p.once('error',j);p.listen({host:'127.0.0.1',port:4044,exclusive:true},()=>p.close(r))});
 await mongoose.connect(uri);await Promise.all([Admin.init(),Appointment.init(),ContactEnquiry.init(),MediaAsset.init()]);
 api=spawn(process.execPath,['dist/index.js'],{cwd:'apps/api',env,stdio:'ignore'});let ready=false;for(let i=0;i<80;i++){if(api.exitCode!==null)throw Error('Security fixture startup failed');try{ready=(await fetch('http://localhost:4044/api/health')).ok}catch{}if(ready)break;await delay(100)}assert.ok(ready);
 for(const[route,limit,status,body]of [['/api/auth/login',8,401,{email:'absent@example.invalid',password:'synthetic-invalid'}],['/api/contact',8,400,{}],['/api/appointments',40,400,{}]]){
  for(let n=0;n<limit;n++){const r=await fetch('http://localhost:4044'+route,{method:'POST',headers:{Origin:env.WEB_ORIGIN,'Content-Type':'application/json'},body:JSON.stringify(body)});assert.equal(r.status,status)}
  const blocked=await fetch('http://localhost:4044'+route,{method:'POST',headers:{Origin:env.WEB_ORIGIN,'Content-Type':'application/json'},body:JSON.stringify(body)});assert.equal(blocked.status,429);result.checks[route]={requestsBefore429:limit,rateLimited:true};
 }
 assert.equal(await Appointment.countDocuments(),0);assert.equal(await ContactEnquiry.countDocuments(),0);result.checks.noRecordsCreated=true;result.status='PASS';
}catch(e){result.error=e.message;process.exitCode=1}
finally{if(api&&api.exitCode===null){api.kill();await Promise.race([new Promise(r=>api.once('exit',r)),delay(5000)])}await mongoose.disconnect();const c=new mongoose.mongo.MongoClient(uri);await c.connect();try{assert.match(name,/^smilix_security_rate_\d+$/);await c.db(name).dropDatabase();result.cleanup=!(await c.db('admin').admin().listDatabases()).databases.some(d=>d.name===name)}finally{await c.close()}const folder=path.resolve('apps/api',env.MEDIA_DIR);assert.ok(folder.startsWith(path.resolve('apps/api/data')+path.sep));await rm(folder,{recursive:true,force:true});await writeFile('artifacts/security-rate-regressions.json',JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result))}

// Local SMTP capture never forwards email. --live requires an explicit recipient.
import assert from 'node:assert/strict';
import net from 'node:net';
import {spawn} from 'node:child_process';
import {randomBytes} from 'node:crypto';
import {setTimeout as delay} from 'node:timers/promises';
import {writeFile} from 'node:fs/promises';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import {Treatment,ClinicSettings,Appointment} from '../apps/api/dist/models.js';
dotenv.config({path:'apps/api/.env',quiet:true});
const live=process.argv.includes('--live'),required=['SMTP_HOST','SMTP_FROM','SMTP_USER','SMTP_PASSWORD','SMTP_TEST_RECIPIENT'];
const artifact=live?'artifacts/smtp-live-readiness.json':'artifacts/notification-regressions.json';
const missing=required.filter(k=>!process.env[k]?.trim());
if(live&&missing.length){const result={status:'BLOCKED',missing,sent:false,reason:'No live send without complete SMTP configuration and an explicitly designated test recipient.'};await writeFile(artifact,JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result));process.exit(0)}
if(live)assert.match(process.env.SMTP_TEST_RECIPIENT,/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/);
const dbName=`smilix_notification_test_${Date.now()}`,uri=`mongodb://127.0.0.1:27017/${dbName}`;
let server,api,worker,mode='slow',rcptCount=0;const sockets=new Set(),messages=[];
const result={status:'FAIL',mode:live?'designated live recipient':'local capture only',checks:{},cleanup:false};
const env={...process.env,MONGODB_URI:uri,JWT_SECRET:randomBytes(48).toString('hex'),NODE_ENV:'test',BOOKING_EMAIL_ENABLED:'true',PORT:'4042',WEB_ORIGIN:'http://localhost:3042',MEDIA_STORAGE_PROVIDER:'local',MEDIA_DIR:`data/${dbName}`,CLOUDINARY_CLOUD_NAME:'',CLOUDINARY_API_KEY:'',CLOUDINARY_API_SECRET:'',SMTP_HOST:live?process.env.SMTP_HOST:'127.0.0.1',SMTP_PORT:live?(process.env.SMTP_PORT||'587'):'4052',SMTP_FROM:live?process.env.SMTP_FROM:'clinic@example.invalid',SMTP_USER:live?process.env.SMTP_USER:'qa',SMTP_PASSWORD:live?process.env.SMTP_PASSWORD:'synthetic-only',SMTP_ALLOW_INSECURE_LOCAL:live?'false':'true'};
const poll=async fn=>{for(let i=0;i<100;i++){if(await fn())return;await delay(100)}throw Error('Notification state did not settle')};
try{
 await new Promise((resolve,reject)=>{const probe=net.createServer();probe.once('error',reject);probe.listen({host:'127.0.0.1',port:4042,exclusive:true},()=>probe.close(resolve))});
 if(!live){server=net.createServer(socket=>{sockets.add(socket);socket.on('error',()=>{});socket.on('close',()=>sockets.delete(socket));socket.write('220 synthetic.local ESMTP\r\n');let buffer='',data=false;
  socket.on('data',chunk=>{buffer+=chunk.toString();while(true){if(data){const end=buffer.indexOf('\r\n.\r\n');if(end<0)return;messages.push(buffer.slice(0,end));buffer=buffer.slice(end+5);data=false;setTimeout(()=>{if(!socket.destroyed)socket.write('250 2.0.0 accepted by local capture\r\n')},mode==='slow'?2500:0);continue}const end=buffer.indexOf('\r\n');if(end<0)return;const line=buffer.slice(0,end);buffer=buffer.slice(end+2);if(/^EHLO|^HELO/i.test(line))socket.write('250-synthetic.local\r\n250 AUTH PLAIN\r\n');else if(/^AUTH /i.test(line))socket.write('235 authenticated\r\n');else if(/^RCPT TO:/i.test(line)){rcptCount++;socket.write(mode==='reject'?'550 recipient rejected by local test\r\n':'250 recipient accepted\r\n')}else if(/^DATA$/i.test(line)){data=true;socket.write('354 send data\r\n')}else if(/^QUIT/i.test(line)){socket.end('221 goodbye\r\n')}else socket.write('250 ok\r\n')}})});await new Promise((r,j)=>{server.once('error',j);server.listen(4052,'127.0.0.1',r)})}
 await mongoose.connect(uri);await Promise.all([Treatment.init(),ClinicSettings.init(),Appointment.init()]);
 const t=await Treatment.create({slug:'synthetic-notification',name:'Synthetic notification treatment',summary:'Disposable fixture',active:true});await ClinicSettings.create({key:'clinic',approved:true,availableDays:[1,2,3,4,5,6],slots:['10:00','11:00']});
 api=spawn(process.execPath,['dist/index.js'],{cwd:'apps/api',env,stdio:'ignore'});await poll(async()=>{if(api.exitCode!==null)throw Error('Notification fixture startup failed');try{return(await fetch('http://localhost:4042/api/health')).ok}catch{return false}});
 const date=new Date(Date.now()+30*86400000);while(date.getUTCDay()===0)date.setUTCDate(date.getUTCDate()+1);const day=date.toISOString().slice(0,10);
 const body={patientName:'Synthetic notification fixture',phone:'+919000000001',email:live?process.env.SMTP_TEST_RECIPIENT:'capture@example.invalid',treatment:String(t._id),date:day,time:'10:00',privacyConsent:true,message:'PRIVATE_FIXTURE_NOTE_DONT_EMAIL'};
 const book=async data=>{const start=Date.now(),response=await fetch('http://localhost:4042/api/appointments',{method:'POST',headers:{Origin:env.WEB_ORIGIN,'Content-Type':'application/json'},body:JSON.stringify(data)});return {status:response.status,body:await response.json(),elapsed:Date.now()-start}};
 const first=await book(body);assert.equal(first.status,201);assert.equal(first.body.status,'pending');assert.deepEqual(Object.keys(first.body).sort(),['date','reference','status','time']);
 worker=spawn(process.execPath,['dist/notification-worker.js'],{cwd:'apps/api',env,stdio:'ignore'});
 await poll(async()=>['provider-accepted','unverified'].includes((await Appointment.findOne({reference:first.body.reference}).lean())?.acknowledgement?.status));
 const saved=await Appointment.findOne({reference:first.body.reference}).lean();assert.equal(saved.acknowledgement.status,'provider-accepted');result.checks.savedPending=true;result.checks.providerAccepted=true;result.deliveryEvidence=false;
 if(!live){assert.ok(first.elapsed<2000,'Receipt waited for delayed SMTP');assert.equal(messages.length,1);assert.ok(messages[0].includes(first.body.reference)&&messages[0].includes(day)&&messages[0].includes('Asia/Kolkata'));assert.ok(!messages[0].includes(body.message)&&!messages[0].includes(body.patientName));result.checks.receiptBeforeSmtpAcceptance=true;result.checks.safePendingTemplate=true;
  mode='reject';const second=await book({...body,time:'11:00'});assert.equal(second.status,201);await poll(async()=>(await Appointment.findOne({reference:second.body.reference}).lean())?.acknowledgement?.status==='permanent-failure');assert.equal(await Appointment.countDocuments({reference:second.body.reference,status:'pending'}),1);assert.equal((await book({...body,time:'11:00'})).status,409);assert.equal(rcptCount,2);result.checks.smtpFailureRetainsAppointment=true;result.checks.noDuplicateBookingOrPermanentFailureRetry=true;
 }
 result.status='PASS';
}catch(e){result.error=live?'Live notification test failed; inspect provider diagnostics privately. No delivery claimed.':e.message;process.exitCode=1}
finally{
 if(worker&&worker.exitCode===null){worker.kill();await Promise.race([new Promise(r=>worker.once('exit',r)),delay(5000)])}
 if(api&&api.exitCode===null){api.kill();await Promise.race([new Promise(r=>api.once('exit',r)),delay(5000)])}
 for(const s of sockets)s.destroy();if(server)await new Promise(r=>server.close(r));await mongoose.disconnect();
 const c=new mongoose.mongo.MongoClient(uri);await c.connect();try{assert.match(dbName,/^smilix_notification_test_\d+$/);await c.db(dbName).dropDatabase();result.cleanup=!(await c.db('admin').admin().listDatabases()).databases.some(d=>d.name===dbName)}finally{await c.close()}
 const{rm}=await import('node:fs/promises'),path=await import('node:path');const target=path.resolve('apps/api',env.MEDIA_DIR);assert.ok(target.startsWith(path.resolve('apps/api/data')+path.sep));await rm(target,{recursive:true,force:true});await writeFile(artifact,JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result));
}

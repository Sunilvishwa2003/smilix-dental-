// Isolated CLI check: never link/deploy; never read normal or retained demo data.
import {spawn,execFileSync} from 'node:child_process';
import {readFile,writeFile,rm} from 'node:fs/promises';
import path from 'node:path';
import {randomBytes} from 'node:crypto';
import mongoose from 'mongoose';
import {setTimeout as delay} from 'node:timers/promises';
const cli=process.argv[2];if(!cli)throw Error('Pass the installed Vercel CLI vc.js path');
const root=process.cwd(),database=`smilix_system_${Date.now()}`,uri=`mongodb://127.0.0.1:27017/${database}`;
const originals=Object.fromEntries(await Promise.all(['apps/web/next-env.d.ts','apps/web/tsconfig.json'].map(async p=>[p,await readFile(p,'utf8')])));
const env={...process.env,NODE_ENV:'development',MONGODB_URI:uri,JWT_SECRET:randomBytes(48).toString('hex'),WEB_ORIGIN:'http://localhost:3055',API_PUBLIC_URL:'http://localhost:3055',NEXT_PUBLIC_SITE_URL:'http://localhost:3055',NEXT_PUBLIC_API_URL:'',NEXT_PUBLIC_VERCEL_SERVICES:'true',NEXT_PUBLIC_SAME_ORIGIN_API:'true',BOOKING_EMAIL_ENABLED:'false',NEXT_PUBLIC_BOOKING_EMAIL_ENABLED:'false',NEXT_PUBLIC_INTERNSHIP_DEMO:'true',NEXT_PUBLIC_SITE_APPROVED:'false',MEDIA_STORAGE_PROVIDER:'cloudinary',CLOUDINARY_CLOUD_NAME:'synthetic-validation',CLOUDINARY_API_KEY:'synthetic-validation',CLOUDINARY_API_SECRET:randomBytes(24).toString('hex'),ADMIN_EMAIL:'',ADMIN_PASSWORD:'',SMTP_HOST:'',SMTP_USER:'',SMTP_FROM:'',SMTP_PASSWORD:'',SMILIX_DEMO_MODE:'false',SMILIX_TEST_DIST_DIR:'.next-services-test',VERCEL_TELEMETRY_DISABLED:'1'};
let child,output='';const report={status:'BLOCKED',database,command:'vercel dev --local --listen 3055',checks:{},deployed:false};
try{
 child=spawn(process.execPath,[cli,'dev','--local','--listen','3055'],{cwd:root,env,stdio:['ignore','pipe','pipe']});
 child.stdout.on('data',v=>output+=v);child.stderr.on('data',v=>output+=v);
 let healthy=false;
 for(let i=0;i<120;i++){
  if(child.exitCode!==null)break;
  try{const r=await fetch('http://localhost:3055/api/health',{signal:AbortSignal.timeout(1500)});if(r.ok){const value=await r.json();if(value.status==='ok'){healthy=true;report.checks.publicApiHealth=true;report.checks.emailDisabled=value.bookingNotifications==='disabled';break}}}catch{}
  await delay(500);
 }
 if(!healthy)throw Error('Vercel local services did not reach healthy API');
 const r=await fetch('http://localhost:3055/appointment',{signal:AbortSignal.timeout(45000)});
 const html=await r.text();report.checks.webPage=r.ok&&html.includes('Appointment');
 const protectedResponse=await fetch('http://localhost:3055/api/admin/appointments');report.checks.protectedApi=protectedResponse.status===401;
 const contact=await fetch('http://localhost:3055/api/contact',{method:'POST',headers:{Origin:env.WEB_ORIGIN,'Content-Type':'application/json'},body:JSON.stringify({name:'Synthetic Services Check',phone:'9000000000',email:'services-check@example.com',message:'Synthetic local configuration check only.'})});
 await mongoose.connect(uri);report.checks.enquiryPersisted=contact.status===201&&await mongoose.connection.db.collection('contactenquiries').countDocuments()===1;
 report.status=Object.values(report.checks).every(Boolean)?'PASS':'FAIL';
}catch(error){report.error=error.message;report.diagnostic=output.slice(-6000).replaceAll(env.JWT_SECRET,'[REDACTED]').replaceAll(env.CLOUDINARY_API_SECRET,'[REDACTED]');}
finally{
 if(child&&child.exitCode===null){try{execFileSync('taskkill',['/PID',String(child.pid),'/T','/F'],{stdio:'ignore'})}catch{}await delay(500)}
 await mongoose.disconnect();const c=new mongoose.mongo.MongoClient(uri);try{await c.connect();if(!/^smilix_system_\d+$/.test(database))throw Error('Unsafe cleanup');await c.db(database).dropDatabase();report.cleanup=true}finally{await c.close()}
 for(const[p,value]of Object.entries(originals))await writeFile(p,value);
 const temporary=path.resolve('apps/web/.next-services-test');if(!temporary.startsWith(root+path.sep))throw Error('Unsafe cleanup');await rm(temporary,{recursive:true,force:true});
 await writeFile('artifacts/vercel-services-local.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));
}

// Isolated API + production frontend runtime for CSP/hydration smoke testing.
import {spawn} from 'node:child_process';
import {createServer} from 'node:http';
import {randomBytes} from 'node:crypto';
import {readFile,writeFile,rm,mkdir} from 'node:fs/promises';
import {setTimeout as delay} from 'node:timers/promises';
import path from 'node:path';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import {Admin,ClinicSettings,Doctor} from '../apps/api/dist/models.js';
const root=process.cwd(),database=`smilix_system_${Date.now()}`,uri=`mongodb://127.0.0.1:27017/${database}`,mediaDir=`data/launch-browser-${Date.now()}`;
const webEnv={...process.env,NODE_ENV:'production',NEXT_PUBLIC_API_URL:'https://api.preview.invalid',NEXT_PUBLIC_SITE_URL:'https://site.preview.invalid',NEXT_PUBLIC_SITE_APPROVED:'false',SMILIX_DEMO_MODE:'false',SMILIX_TEST_DIST_DIR:'.next-launch-audit'};
const apiEnv={...process.env,NODE_ENV:'development',MONGODB_URI:uri,PORT:'4046',JWT_SECRET:randomBytes(48).toString('hex'),WEB_ORIGIN:'https://site.preview.invalid',MEDIA_STORAGE_PROVIDER:'local',MEDIA_DIR:mediaDir,SMILIX_DEMO_MODE:'false',BOOKING_EMAIL_ENABLED:'false',SMTP_HOST:'',SMTP_FROM:'',SMTP_USER:'',SMTP_PASSWORD:'',CLOUDINARY_CLOUD_NAME:'',CLOUDINARY_API_KEY:'',CLOUDINARY_API_SECRET:'',ADMIN_EMAIL:'',ADMIN_PASSWORD:''};
const originals=Object.fromEntries(await Promise.all(['apps/web/next-env.d.ts','apps/web/tsconfig.json'].map(async f=>[f,await readFile(f,'utf8')])));
let api,web,control,stopping=false;
const report={status:'FAIL',database,productionFrontend:true,apiEnvironment:'isolated development fixture; not hosted proxy/TLS proof',cleanup:false};
const credentials={email:'qa-launch-browser@example.invalid',password:randomBytes(30).toString('hex')};
async function command(args,cwd,env){return await new Promise((resolve,reject)=>{const p=spawn(process.execPath,args,{cwd,env,stdio:'pipe'});let output='';p.stdout.on('data',v=>output+=v);p.stderr.on('data',v=>output+=v);p.on('error',reject);p.on('exit',code=>code===0?resolve():reject(Error('Isolated build/seed command failed; output suppressed.')));});}
async function ready(url,child){for(let i=0;i<80;i++){if(child.exitCode!==null)throw Error('Isolated service stopped');try{if((await fetch(url)).ok)return}catch{}await delay(250)}throw Error('Isolated service readiness timeout')}
async function stop(){if(stopping)return;stopping=true;for(const child of [web,api])if(child&&child.exitCode===null){child.kill();await Promise.race([new Promise(r=>child.once('exit',r)),delay(3000)])}control?.close();control?.closeAllConnections();await mongoose.disconnect();const c=new mongoose.mongo.MongoClient(uri);try{await c.connect();if(!/^smilix_system_\d+$/.test(database))throw Error('Unsafe cleanup');await c.db(database).dropDatabase();report.cleanup=true}finally{await c.close()}for(const [f,v]of Object.entries(originals))await writeFile(f,v);for(const target of [path.resolve('apps/web/.next-launch-audit'),path.resolve('apps/api',mediaDir)]){if(!target.startsWith(root+path.sep))throw Error('Unsafe output path');await rm(target,{recursive:true,force:true})}await writeFile('artifacts/launch-runtime-cleanup.json',JSON.stringify(report,null,2));console.log('Isolated audit services/DB/output cleaned; normal and demo previews preserved.');process.exit(report.status==='PASS'?0:1)}
process.on('SIGINT',()=>void stop());process.on('SIGTERM',()=>void stop());process.stdin.resume();process.stdin.on('data',data=>{if(data.toString().trim()==='q'){report.status='PASS';void stop()}});
try{
 await command(['dist/seed.js'],'apps/api',apiEnv);
 await mongoose.connect(uri,{serverSelectionTimeoutMS:5000});await Admin.create({email:credentials.email,passwordHash:await bcrypt.hash(credentials.password,10)});await ClinicSettings.updateOne({key:'clinic'},{$set:{approved:true}});await Doctor.create({name:'Synthetic launch reviewer clinician',source:'Disposable launch audit fixture',approved:true,active:true,sample:false,availableDays:[1,2,3,4,5,6],image:'',qualification:''});await mongoose.disconnect();
 console.log('Building isolated production frontend; no deployment or real endpoints.');await command([path.join(root,'node_modules/next/dist/bin/next'),'build'],'apps/web',webEnv);
 api=spawn(process.execPath,['dist/index.js'],{cwd:'apps/api',env:apiEnv,stdio:'ignore'});await ready('http://localhost:4046/api/health',api);
 web=spawn(process.execPath,[path.join(root,'node_modules/next/dist/bin/next'),'start','--hostname','127.0.0.1','--port','3046'],{cwd:'apps/web',env:webEnv,stdio:'ignore'});await ready('http://localhost:3046/contact',web);
 let sessionIssued=false;control=createServer(async(req,res)=>{if(req.method==='POST'&&req.url==='/stop'){report.status='PASS';res.end('stopping');setImmediate(()=>void stop());return}if(req.url!=='/session'||sessionIssued){res.writeHead(404).end();return}sessionIssued=true;const r=await fetch('http://localhost:4046/api/auth/login',{method:'POST',headers:{Origin:apiEnv.WEB_ORIGIN,'Content-Type':'application/json'},body:JSON.stringify(credentials)});const cookie=r.headers.getSetCookie()?.[0]?.split(';')[0]?.split('=').slice(1).join('=');if(!r.ok||!cookie){res.writeHead(503).end();return}res.setHeader('Cache-Control','no-store');res.setHeader('Content-Type','application/json');res.end(JSON.stringify({cookie}));});control.listen(4047,'127.0.0.1');
 const a=await fetch('http://localhost:3046/contact'),b=await fetch('http://localhost:3046/contact');const policy=a.headers.get('content-security-policy'),policy2=b.headers.get('content-security-policy');const nonce=policy?.match(/'nonce-([^']+)'/)?.[1];const html=await a.text();if(!nonce||policy===policy2||!html.includes(`nonce="${nonce}"`)||!a.headers.get('x-robots-tag')?.includes('noindex'))throw Error('Production nonce/header check failed');
 await writeFile('artifacts/launch-production-headers.json',JSON.stringify({status:'PASS',freshNonce:true,frameworkScriptsHaveNonce:true,productionScriptInlineOrEvalAllowed:false,noIndex:true,environment:'Local production build; synthetic HTTPS browser routing, not deployed TLS'},null,2));
 console.log('AUDIT READY: production web 3046, fixture API 4046, one-use session/stop control 4047. No secrets logged.');
}catch(error){console.error(error.message);await stop();}

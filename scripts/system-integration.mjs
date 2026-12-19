// Runs the existing API integration suite only against disposable localhost data.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {randomBytes} from 'node:crypto';
import {setTimeout as delay} from 'node:timers/promises';
import {rm,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {createServer} from 'node:net';
import mongoose from 'mongoose';

const dbName=`smilix_system_${Date.now()}`;
const uri=`mongodb://127.0.0.1:27017/${dbName}`;
const mediaDir=`data/media-system-${Date.now()}`;
const env={...process.env,MONGODB_URI:uri,PORT:'4041',WEB_ORIGIN:'http://localhost:3041',WEB_ORIGINS:'https://smilix-preview.example.invalid',
  ADMIN_EMAIL:'qa-system@smilix.invalid',ADMIN_PASSWORD:randomBytes(24).toString('hex'),JWT_SECRET:randomBytes(48).toString('hex'),
  ADMIN_PASSWORD_RESET_ENABLED:'YES',ADMIN_PASSWORD_RESET_EMAIL:'qa-system@smilix.invalid',ADMIN_PASSWORD_RESET_TOKEN:randomBytes(32).toString('hex'),ADMIN_PASSWORD_RESET_EXPIRES_AT:new Date(Date.now()+15*60_000).toISOString(),
  NODE_ENV:'development',MEDIA_STORAGE_PROVIDER:'local',MEDIA_DIR:mediaDir,
  CLOUDINARY_CLOUD_NAME:'',CLOUDINARY_API_KEY:'',CLOUDINARY_API_SECRET:'',
  SMTP_HOST:'',SMTP_FROM:'',SMTP_USER:'',SMTP_PASSWORD:'',SMILIX_SYSTEM_TEST:'1',
  SYSTEM_TEST_API_URL:'http://localhost:4041',SYSTEM_TEST_WEB_ORIGIN:'http://localhost:3041'};
let api;
const result={status:'FAIL',database:dbName,scope:'Existing API integration: auth, approval privacy, booking concurrency/persistence/lifecycle, rescheduling, CMS, local media, settings and enquiries',cleanup:false};
function run(file,cwd='.',timeout=120000){return new Promise((resolve,reject)=>{
  const child=spawn(process.execPath,[file],{cwd,env,stdio:'pipe'});let output='';
  child.stdout.on('data',v=>output+=v);child.stderr.on('data',v=>output+=v);
  const timer=setTimeout(()=>{child.kill();reject(Error('Integration subprocess timeout'))},timeout);
  child.once('error',e=>{clearTimeout(timer);reject(e)});
  child.once('exit',code=>{clearTimeout(timer);code===0?resolve(output):reject(Error(output||`Subprocess exited ${code}`))});
})}
try{
  // Refuse an occupied port before seeding or contacting any existing API.
  await new Promise((resolve,reject)=>{const probe=createServer();probe.once('error',reject);probe.listen({host:'127.0.0.1',port:4041,exclusive:true},()=>probe.close(resolve))});
  await run('dist/seed.js','apps/api');
  api=spawn(process.execPath,['dist/index.js'],{cwd:'apps/api',env,stdio:'ignore'});
  let healthy=false;
  for(let i=0;i<60;i++){if(api.exitCode!==null)throw Error('Fixture API startup failed');try{healthy=(await fetch('http://localhost:4041/api/health')).ok}catch{}if(healthy)break;await delay(250)}
  assert.ok(healthy,'Fixture API health timeout');
  const loginBody=JSON.stringify({email:env.ADMIN_EMAIL,password:env.ADMIN_PASSWORD});
  const previewLogin=await fetch('http://localhost:4041/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json',Origin:'https://smilix-preview.example.invalid'},body:loginBody});
  assert.equal(previewLogin.status,200,'Explicitly configured preview origin should be allowed');
  const foreignLogin=await fetch('http://localhost:4041/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json',Origin:'https://untrusted.invalid'},body:loginBody});
  assert.equal(foreignLogin.status,403,'Unlisted origin must still be rejected');
  // Prove this listener has the freshly generated fixture password before the
  // legacy suite performs its public booking mutations.
  const identity=await fetch('http://localhost:4041/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json',Origin:env.WEB_ORIGIN},body:loginBody});
  assert.equal(identity.status,200,'Fixture API identity check failed');
  const nextPassword=randomBytes(24).toString('base64url');
  const resetBody=JSON.stringify({email:env.ADMIN_EMAIL,password:nextPassword,token:env.ADMIN_PASSWORD_RESET_TOKEN});
  const foreignReset=await fetch('http://localhost:4041/api/auth/password-reset',{method:'POST',headers:{'Content-Type':'application/json',Origin:'https://untrusted.invalid'},body:resetBody});
  assert.equal(foreignReset.status,403,'Password recovery must reject unlisted origins');
  const wrongToken=await fetch('http://localhost:4041/api/auth/password-reset',{method:'POST',headers:{'Content-Type':'application/json',Origin:env.WEB_ORIGIN},body:JSON.stringify({email:env.ADMIN_EMAIL,password:nextPassword,token:randomBytes(32).toString('hex')})});
  assert.equal(wrongToken.status,401,'Password recovery must reject an invalid token');
  const reset=await fetch('http://localhost:4041/api/auth/password-reset',{method:'POST',headers:{'Content-Type':'application/json',Origin:env.WEB_ORIGIN},body:resetBody});
  assert.equal(reset.status,200,'Enabled one-time admin password reset should succeed');
  const replay=await fetch('http://localhost:4041/api/auth/password-reset',{method:'POST',headers:{'Content-Type':'application/json',Origin:env.WEB_ORIGIN},body:resetBody});
  assert.equal(replay.status,409,'A reset token must not be reusable');
  const newIdentity=await fetch('http://localhost:4041/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json',Origin:env.WEB_ORIGIN},body:JSON.stringify({email:env.ADMIN_EMAIL,password:nextPassword})});
  assert.equal(newIdentity.status,200,'New administrator password should authenticate');
  const oldIdentity=await fetch('http://localhost:4041/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json',Origin:env.WEB_ORIGIN},body:loginBody});
  assert.equal(oldIdentity.status,401,'Previous administrator password should no longer authenticate');
  env.ADMIN_PASSWORD=nextPassword;
  const output=await run('scripts/integration.mjs');
  assert.match(output,/API integration:/);
  result.status='PASS';
}catch(error){result.error=error.message;process.exitCode=1}
finally{
  if(api&&api.exitCode===null){api.kill();await Promise.race([new Promise(r=>api.once('exit',r)),delay(5000)]);if(api.exitCode===null)api.kill('SIGKILL')}
  const client=new mongoose.mongo.MongoClient(uri);
  try{await client.connect();assert.match(dbName,/^smilix_system_\d+$/);await client.db(dbName).dropDatabase();assert.ok(!(await client.db('admin').admin().listDatabases()).databases.some(d=>d.name===dbName));result.cleanup=true}finally{await client.close()}
  const target=path.resolve('apps/api',mediaDir);assert.ok(target.startsWith(path.resolve('apps/api/data')+path.sep));await rm(target,{recursive:true,force:true});
  await writeFile('artifacts/system-api-integration-results.json',JSON.stringify(result,null,2)+'\n');
  console.log(JSON.stringify(result));
}

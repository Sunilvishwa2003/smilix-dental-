import http from 'node:http';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { rm } from 'node:fs/promises';
import path from 'node:path';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'node:crypto';

dotenv.config({ path: 'apps/api/.env', quiet: true });
const mongoUri = 'mongodb://127.0.0.1:27017';
const dbName = `smilix_a11y_state_${Date.now()}`;
const dbUri = `${mongoUri}/${dbName}`;
const apiPort = 4032;
const proxyPort=4033,controlPort=4034;
let proxy,control;let overrides={};
const webPort = 3032;
const mediaDir = `data/media-a11y-state-${Date.now()}`;
const mediaPath = path.resolve('apps/api', mediaDir);
const webDist = path.resolve('apps/web/.next-a11y-state');
const token = randomBytes(4).toString('hex').toUpperCase();
const testEmail = 'qa-audit@smilix.invalid';
const testPassword = 'QA-only-Audit-Temp-2026!';
const apiEnv = {
  ...process.env, MONGODB_URI: dbUri, JWT_SECRET: randomBytes(48).toString('hex'),
  ADMIN_EMAIL: testEmail, ADMIN_PASSWORD: testPassword, PORT: String(apiPort),
  WEB_ORIGIN: `http://localhost:${webPort}`, NODE_ENV: 'development',
  MEDIA_STORAGE_PROVIDER: 'local', MEDIA_DIR: mediaDir,
  SMTP_HOST: '', SMTP_FROM: '', SMTP_USER: '', SMTP_PASSWORD: '',
  CLOUDINARY_CLOUD_NAME: '', CLOUDINARY_API_KEY: '', CLOUDINARY_API_SECRET: '',
};
let api; let web; let connected = false; let cleanupDb = true;
const sleep = delay;
const testDate = (targetDay, offset = 1) => {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  for (let n = 0; n < offset || d.getUTCDay() !== targetDay; n++) d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
};
const waitReady = async (url, child, name) => {
  for (let i = 0; i < 120; i++) {
    if (child.exitCode !== null) throw new Error(`${name} stopped before readiness`);
    try { if ((await fetch(url)).ok) return; } catch {}
    await sleep(500);
  }
  throw new Error(`${name} readiness timed out`);
};
const stop = async child => {
  if (!child || child.exitCode !== null) return;
  child.kill();
  await Promise.race([new Promise(resolve => child.once('exit', resolve)), sleep(5000)]);
  if (child.exitCode === null) child.kill('SIGKILL');
};

try {
  await mongoose.connect(dbUri, { serverSelectionTimeoutMS: 5000 }); connected = true;
  const { Admin, ClinicSettings, Testimonial, Treatment, Doctor, Gallery, SiteContent } = await import('../apps/api/dist/models.js');
  await Promise.all([Admin.init(), ClinicSettings.init(), Testimonial.init(), Treatment.init()]);
  await Admin.create({ email: testEmail, passwordHash: await bcrypt.hash(testPassword, 10) });
  await ClinicSettings.create({ key: 'clinic', availableDays: [1,2,3,4,5,6], slots: ['10:00','11:00'], approved: true });
  const treatmentSlug = 'dental-implants';
  const treatment = await Treatment.create({ slug: treatmentSlug, name: `Synthetic QA Preview Treatment ${token}`, summary: 'Disposable homepage booking preview test fixture.', active: true });
  await Testimonial.collection.insertMany([{ quote: 'Synthetic legacy record without evidence.', attribution: 'Synthetic Legacy QA Fixture', verified: true, active: true }]);
  const monday = testDate(1); const tuesday = testDate(2); const sunday = testDate(0);
  const treatmentIds={'dental-implants':String(treatment._id)};
  for(const slug of ['root-canal','teeth-whitening','braces-aligners','smile-makeover','kids-dentistry','cosmetic-dentistry','tooth-extraction']){const t=await Treatment.create({slug,name:slug.split('-').map(w=>w[0].toUpperCase()+w.slice(1)).join(' '),summary:'Synthetic educational accessibility fixture.',active:true});treatmentIds[slug]=String(t._id)}
  const doctor=await Doctor.create({name:'Synthetic QA Clinician',approved:true,active:true,sample:false,availableDays:[1],biography:'Synthetic profile used only for accessibility testing.'});
  await Gallery.create({title:'Synthetic educational dental illustration',category:'QA illustrations',image:'/assets/models/dental-implant.webp',approved:true});
  await SiteContent.create({key:'qa-test-video',kind:'video',title:'Disposable MDN flower playback test',image:'/assets/models/dental-implant.webp',alt:'Educational placeholder for disposable playback test',videoUrl:'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',approved:true,thumbnailApproved:true,order:0,source:'MDN third-party test clip; not clinic content'});
  await mongoose.disconnect(); connected = false;

  api = spawn(process.execPath, ['dist/index.js'], { cwd: 'apps/api', env: apiEnv, stdio: 'ignore' });
  await waitReady(`http://127.0.0.1:${apiPort}/api/health`, api, 'API');
  const json=(res,status,body,origin)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store',...(origin?{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Credentials':'true'}:{})});res.end(JSON.stringify(body))};
  proxy=http.createServer((req,res)=>{const p=new URL(req.url,'http://localhost').pathname,key=req.method+' '+p,override=overrides[key]||overrides['*'];if(override&&req.method!=='OPTIONS'&&!p.startsWith('/api/auth')&&p!=='/api/health'){return json(res,override.status||503,override.body??{error:'Synthetic service unavailable'},req.headers.origin)}const forward=http.request({hostname:'127.0.0.1',port:apiPort,path:req.url,method:req.method,headers:{...req.headers,host:'localhost:'+apiPort}},up=>{res.writeHead(up.statusCode,up.headers);up.pipe(res)});forward.on('error',()=>json(res,503,{error:'Synthetic upstream unavailable'},req.headers.origin));req.pipe(forward)});
  control=http.createServer(async(req,res)=>{if(req.method==='POST'&&req.url==='/state'){let data='';for await(const chunk of req)data+=chunk;overrides=JSON.parse(data||'{}');return json(res,200,{ok:true})}json(res,200,{ok:true})});
  await Promise.all([new Promise(r=>proxy.listen(proxyPort,'127.0.0.1',r)),new Promise(r=>control.listen(controlPort,'127.0.0.1',r))]);
  const webEnv = { ...process.env, NEXT_PUBLIC_API_URL: `http://localhost:${proxyPort}`, NEXT_PUBLIC_SITE_URL: `http://localhost:${webPort}`, SMILIX_TEST_DIST_DIR: '.next-a11y-state' };
  web = spawn(process.execPath, ['../../node_modules/next/dist/bin/next', 'dev', '--port', String(webPort)], { cwd: 'apps/web', env: webEnv, stdio: 'ignore' });
  await waitReady(`http://localhost:${webPort}/admin`, web, 'Next.js');
  console.log(JSON.stringify({ status: 'ready', adminUrl: `http://localhost:${webPort}/admin`, publicUrl: `http://localhost:${webPort}`, testEmail, fixtureToken: token, doctorId:String(doctor._id),treatmentIds,proxyPort,controlPort,monday, tuesday, sunday, treatmentId: String(treatment._id), treatmentSlug, legacyAttribution: 'Synthetic Legacy QA Fixture' }));
  const activeWindow = Number(process.env.AUDIT_WAIT_MS) || 3600_000;
  console.log(`Isolated CMS servers ready for up to ${Math.round(activeWindow / 60_000)} minutes. Send q then Enter to clean up.`);
  await new Promise(resolve => { const timer = setTimeout(resolve, activeWindow); process.stdin.setEncoding('utf8'); process.stdin.on('data', value => { if (String(value).trim().toLowerCase() === 'q') { clearTimeout(timer); resolve(); } }); });
} finally {
  if (connected) await mongoose.disconnect().catch(() => {});
  process.stdin.pause();
  await Promise.all([stop(api), stop(web)]);
  for(const server of [proxy,control])if(server){server.closeAllConnections();await new Promise(r=>server.close(r))}
  if (cleanupDb) {
    await mongoose.disconnect().catch(()=>{});
    const cleanup=new mongoose.mongo.MongoClient(mongoUri);await cleanup.connect();try{if(!dbName.startsWith('smilix_a11y_state_'))throw Error('Unsafe cleanup');await cleanup.db(dbName).dropDatabase();if((await cleanup.db('admin').admin().listDatabases()).databases.some(d=>d.name===dbName))throw Error('Disposable database remains')}finally{await cleanup.close()}

  }
  if(!mediaPath.startsWith(path.resolve('apps/api/data')+path.sep)||!webDist.startsWith(path.resolve('apps/web')+path.sep))throw Error('Unsafe fixture output path');
  await rm(mediaPath, { recursive: true, force: true });
  await rm(webDist, { recursive: true, force: true });
  console.log('Synthetic CMS database, media directory and isolated Next build directory cleaned.');
}

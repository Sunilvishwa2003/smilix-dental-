import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { readFile } from 'node:fs/promises';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { v2 as cloudinary } from 'cloudinary';

dotenv.config({ path: 'apps/api/.env' });
const env = { ...process.env };
for (const key of ['CLOUDINARY_CLOUD_NAME','CLOUDINARY_API_KEY','CLOUDINARY_API_SECRET','ADMIN_EMAIL','ADMIN_PASSWORD']) assert.ok(env[key], `${key} must be configured`);
cloudinary.config({cloud_name:env.CLOUDINARY_CLOUD_NAME,api_key:env.CLOUDINARY_API_KEY,api_secret:env.CLOUDINARY_API_SECRET,secure:true});
const dbName = `smilix_cloudinary_test_${Date.now()}`;
const dbUri = `mongodb://127.0.0.1:27017/${dbName}`;
const port = 4027;
const base = `http://127.0.0.1:${port}`;
const folder = 'smilix-media-test';
let api;
let connected = false;
let blockedReason = null;
let cleanupComplete = false;
const isolatedEnv = { ...env, MONGODB_URI: dbUri, PORT: String(port), WEB_ORIGIN: 'http://localhost:3000', MEDIA_DIR: `data/${dbName}`, MEDIA_STORAGE_PROVIDER: 'cloudinary', CLOUDINARY_FOLDER: folder, NODE_ENV: 'development' };
const request = async (route, init = {}) => fetch(`${base}${route}`, { ...init, headers: { Origin: 'http://localhost:3000', ...init.headers } });
const stop = async () => { if (api && api.exitCode === null) { api.kill(); await Promise.race([new Promise(resolve => api.once('exit', resolve)), delay(5000)]); if (api.exitCode === null) api.kill('SIGKILL'); } };
try {
  const seed = spawn(process.execPath, ['dist/seed.js'], { cwd: 'apps/api', env: isolatedEnv, stdio: 'ignore' });
  assert.equal(await new Promise(resolve => seed.once('exit', resolve)), 0, 'Disposable local seed succeeds');
  api = spawn(process.execPath, ['dist/index.js'], { cwd: 'apps/api', env: isolatedEnv, stdio: 'ignore' });
  let ready = false;
  for (let i = 0; i < 60; i++) { if (api.exitCode !== null) throw new Error('API failed before readiness'); try { if ((await fetch(`${base}/api/health`)).ok) { ready = true; break; } } catch {} await delay(500); }
  assert.ok(ready, 'isolated API ready');
  const login = await request('/api/auth/login', { method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify({email:env.ADMIN_EMAIL,password:env.ADMIN_PASSWORD}) });
  assert.equal(login.status, 200, 'synthetic admin login');
  const cookie = login.headers.get('set-cookie')?.split(';')[0]; assert.ok(cookie);
  const webp = await readFile('apps/web/public/assets/models/dental-braces.webp');
  const glb = await readFile('apps/web/public/models/dental-braces.glb');
  const upload = async (bytes,mime,name) => {
    const response = await request('/api/admin/media',{method:'POST',headers:{Cookie:cookie,'Content-Type':mime,'X-File-Name':name},body:bytes});
    const body = await response.json();
    if (response.status === 502 && body.error === 'Media provider is temporarily unavailable') { blockedReason = 'Cloudinary upload endpoint unavailable'; return null; }
    assert.equal(response.status,201,JSON.stringify(body)); return body;
  };
  const image = await upload(webp,'image/webp','synthetic-cloudinary-check.webp');
  if (image) {
  const model = await upload(glb,'model/gltf-binary','synthetic-cloudinary-check.glb');
  assert.ok(model, 'Cloudinary GLB upload available');
  assert.equal(image.provider,'cloudinary'); assert.equal(image.providerResourceType,'image'); assert.equal(image.approved,false);
  assert.equal(model.provider,'cloudinary'); assert.equal(model.providerResourceType,'raw'); assert.equal(model.approved,false);
  for (const item of [image,model]) {
    assert.equal((await request(`/api/media/${item._id}`)).status,404,'anonymous draft hidden');
    assert.equal((await request(`/api/admin/media/${item._id}/preview`,{headers:{Cookie:cookie}})).status,200,'admin preview');
    assert.equal((await request(`/api/admin/media/${item._id}/preview`)).status,401,'anonymous preview denied');
  }
  await mongoose.connect(dbUri); connected=true;
  const { MediaAsset, Treatment } = await import('../apps/api/dist/models.js');
  for (const item of [image,model]) { const row=await MediaAsset.findById(item._id).lean(); assert.equal(row.provider,'cloudinary'); assert.equal(row.providerId,`${folder}/${row.providerId.split('/').at(-1)}`); assert.equal(row.providerResourceType,item.providerResourceType); assert.ok(row.providerFormat); }
  const treatment=await Treatment.findOne({slug:'dental-implants'}); assert.ok(treatment);
  treatment.image=`/api/media/${image._id}`; treatment.modelAsset=`/api/media/${model._id}`; await treatment.save();
  await mongoose.disconnect(); connected=false;
  for (const item of [image,model]) { const blocked=await request(`/api/admin/media/${item._id}`,{method:'DELETE',headers:{Cookie:cookie}}); assert.equal(blocked.status,409,'referenced deletion protected'); }
  for (const item of [image,model]) { const approved=await request(`/api/admin/media/${item._id}`,{method:'PATCH',headers:{Cookie:cookie,'Content-Type':'application/json'},body:JSON.stringify({approved:true})}); assert.equal(approved.status,200); let publicResponse=await request(`/api/media/${item._id}`); for(let retry=0;publicResponse.status===502&&retry<2;retry++){await delay(1000);publicResponse=await request(`/api/media/${item._id}`)} if(publicResponse.status!==200){const failure=await publicResponse.json().catch(()=>({}));console.log('DELIVERY_FAILURE='+JSON.stringify({resourceType:item.providerResourceType,status:publicResponse.status,error:failure.error||'Unavailable'}))} assert.equal(publicResponse.status,200,`approved ${item.providerResourceType} asset delivered`); const bytes=Buffer.from(await publicResponse.arrayBuffer()); assert.ok(bytes.length>1000); if(item.providerResourceType==='raw') assert.equal(bytes.toString('ascii',0,4),'glTF'); else { assert.match(publicResponse.headers.get('content-type')||'',/^image\//); const supported=bytes.toString('ascii',8,12)==='WEBP'||bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))||(bytes[0]===255&&bytes[1]===216&&bytes[2]===255)||(bytes.toString('ascii',4,8)==='ftyp'&&/avif|avis/.test(bytes.toString('ascii',8,32))); assert.ok(supported,'optimized image format signature'); } }
  // f_auto can deliver PNG/JPEG/AVIF instead of the original WebP.
  const replacement=await upload(webp,'image/webp','synthetic-cloudinary-replacement.webp');assert.ok(replacement);
  assert.equal((await request(`/api/admin/media/${replacement._id}`,{method:'PATCH',headers:{Cookie:cookie,'Content-Type':'application/json'},body:JSON.stringify({approved:true})})).status,200);
  await mongoose.connect(dbUri);connected=true;treatment.image=`/api/media/${replacement._id}`;await treatment.save();await mongoose.disconnect();connected=false;
  assert.equal((await request(`/api/admin/media/${image._id}`,{method:'DELETE',headers:{Cookie:cookie}})).status,200,'replaced image may be removed');
  assert.equal((await request(`/api/media/${image._id}`)).status,404,'replaced delivery ends');
  assert.equal((await request(`/api/media/${replacement._id}`)).status,200,'replacement delivery works');
  const proc=spawn(process.execPath,['scripts/reconcile_media.mjs'],{cwd:'apps/api',env:isolatedEnv,stdio:['ignore','pipe','pipe']});
  let reconcile=''; proc.stdout.on('data',c=>reconcile+=c); proc.stderr.on('data',c=>reconcile+=c); const rc=await new Promise(resolve=>proc.once('exit',resolve)); assert.equal(rc,0,'orphan reconciliation dry run'); assert.match(reconcile,/Dry run only/); assert.match(reconcile,/Cloudinary assets checked:/);
  await mongoose.connect(dbUri); connected=true; treatment.image=''; treatment.modelAsset=''; await treatment.save(); await mongoose.disconnect(); connected=false;
  for (const item of [replacement,model]) { const deleted=await request(`/api/admin/media/${item._id}`,{method:'DELETE',headers:{Cookie:cookie}}); assert.equal(deleted.status,200,'unlinked fixture deleted'); assert.equal((await request(`/api/media/${item._id}`)).status,404,'public access ended'); }
  console.log('PASS: isolated Cloudinary WebP and GLB upload, private draft, admin preview, Mongo metadata, approval delivery, image replacement, reference protection, dry-run reconciliation, public removal and provider cleanup.');
  console.log('DISPOSABLE_FIXTURES_CLEANED=true');
  }
} finally {
  await stop();
  if (connected) await mongoose.disconnect().catch(()=>{});
  const cleanupClient = new mongoose.mongo.MongoClient(dbUri);
  try {
    await cleanupClient.connect();
    const testDb=cleanupClient.db(dbName);
    const remaining=await testDb.collection('mediaassets').find({provider:'cloudinary',providerId:{$regex:`^${folder}/`}}).toArray();
    for (const item of remaining) await cloudinary.uploader.destroy(item.providerId,{resource_type:item.providerResourceType,type:'authenticated',invalidate:true});
    await testDb.dropDatabase();
    await cleanupClient.close();
    const verifyClient=new mongoose.mongo.MongoClient('mongodb://127.0.0.1:27017/admin');
    await verifyClient.connect();
    const stillPresent=(await verifyClient.db('admin').admin().listDatabases()).databases.some(item=>item.name===dbName);
    await verifyClient.close();
    if (stillPresent) throw new Error('Disposable database still exists after dropDatabase');
    cleanupComplete = true;
  } catch (error) {
    await cleanupClient.close().catch(()=>{});
    throw new Error(`Isolated Cloudinary test cleanup failed (${error?.name || 'Error'})`);
  }
}
if (blockedReason) console.log(`BLOCKED: ${blockedReason}; no provider upload was accepted. Isolated database cleanup ${cleanupComplete ? 'completed' : 'failed'}.`);

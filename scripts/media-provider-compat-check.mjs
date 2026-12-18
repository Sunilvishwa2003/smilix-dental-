import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

dotenv.config({ path: 'apps/api/.env' });
const sourceUri = process.env.MONGODB_URI;
assert.ok(sourceUri, 'API .env must configure MongoDB');
const source = new URL(sourceUri);
assert.ok(['127.0.0.1', 'localhost'].includes(source.hostname), 'This compatibility check only permits local MongoDB');
assert.match(source.pathname, /development/, 'Expected the configured source database to be development');
const dbName = `smilix_media_compat_${Date.now()}`;
source.pathname = `/${dbName}`;
const isolatedUri = source.toString();
const apiPort = 4017;
const apiBase = `http://127.0.0.1:${apiPort}`;
const mediaDir = `data/media-compat-${Date.now()}`;
const apiEnv = {
  ...process.env,
  MONGODB_URI: isolatedUri,
  PORT: String(apiPort),
  WEB_ORIGIN: 'http://localhost:3001',
  MEDIA_DIR: mediaDir,
  MEDIA_STORAGE_PROVIDER: 'local',
  NODE_ENV: 'development',
  CLOUDINARY_FOLDER: 'smilix-media-test',
};
let api;
let web;
let connected = false;
const sleep = delay;
const json = async (pathPart, init = {}) => {
  const response = await fetch(`${apiBase}${pathPart}`, {
    ...init,
    headers: { Origin: 'http://localhost:3001', ...init.headers },
  });
  let body;
  try { body = await response.json(); } catch { body = await response.text(); }
  return { response, body };
};

try {
  const seed = spawn(process.execPath, ['dist/seed.js'], { cwd: 'apps/api', env: apiEnv, stdio: 'ignore' });
  const seedCode = await new Promise((resolve, reject) => {
    seed.once('error', reject);
    seed.once('exit', resolve);
  });
  assert.equal(seedCode, 0, 'Isolated database seed must pass');
  await mongoose.connect(isolatedUri);
  const mediaCollection = mongoose.connection.collection('mediaassets');
  const currentIndexes = await mediaCollection.indexes();
  if (currentIndexes.some(index => index.name === 'provider_1_providerId_1')) await mediaCollection.dropIndex('provider_1_providerId_1');
  await mediaCollection.createIndex({ provider: 1, providerId: 1 }, { unique: true, sparse: true });
  await mongoose.disconnect();

  const startApi = (environment) => {
    api = spawn(process.execPath, ['dist/index.js'], { cwd: 'apps/api', env: environment, stdio: 'ignore' });
  };
  const waitReady = async () => {
    for (let i = 0; i < 60; i++) {
      if (api.exitCode !== null) throw new Error('API process exited before readiness');
      try { if ((await fetch(`${apiBase}/api/health`)).ok) return; } catch {}
      await sleep(500);
    }
    throw new Error('API did not become ready');
  };
  const stopApi = async () => {
    if (!api || api.exitCode !== null) return;
    api.kill();
    await Promise.race([new Promise(resolve => api.once('exit', resolve)), sleep(5000)]);
    if (api.exitCode === null) api.kill('SIGKILL');
    api = undefined;
  };
  startApi(apiEnv);
  await waitReady();
  await mongoose.connect(isolatedUri);
  const migratedIndex = (await mongoose.connection.collection('mediaassets').indexes()).find(index => index.name === 'provider_1_providerId_1');
  assert.equal(migratedIndex?.sparse, undefined, 'Startup migration removed the legacy sparse compound index');
  assert.deepEqual(migratedIndex?.partialFilterExpression, { providerId: { $type: 'string' } });
  await mongoose.disconnect();

  const login = await json('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD }) });
  assert.equal(login.response.status, 200, 'Admin login on the isolated DB');
  const cookie = login.response.headers.get('set-cookie')?.split(';')[0];
  assert.ok(cookie, 'Admin session cookie returned');

  const webp = await readFile('apps/web/public/assets/models/dental-braces.webp');
  const glb = await readFile('apps/web/public/models/dental-braces.glb');
  const upload = async (bytes, mime, name) => {
    const response = await fetch(`${apiBase}/api/admin/media`, { method: 'POST', body: bytes, headers: { Origin: 'http://localhost:3001', Cookie: cookie, 'Content-Type': mime, 'X-File-Name': name } });
    return { response, body: await response.json() };
  };
  const imageUpload = await upload(webp, 'image/webp', 'compat-image.webp');
  const modelUpload = await upload(glb, 'model/gltf-binary', 'compat-model.glb');
  assert.equal(imageUpload.response.status, 201);
  assert.equal(modelUpload.response.status, 201, JSON.stringify(modelUpload.body));
  for (const item of [imageUpload.body, modelUpload.body]) {
    assert.equal(item.provider, 'local');
    assert.equal(item.approved, false);
    assert.equal((await fetch(`${apiBase}/api/media/${item._id}`)).status, 404, 'Anonymous draft request is hidden');
    const preview = await fetch(`${apiBase}/api/admin/media/${item._id}/preview`, { headers: { Cookie: cookie } });
    assert.equal(preview.status, 200, 'Authenticated draft preview available');
    assert.equal((await fetch(`${apiBase}/api/admin/media/${item._id}/preview`)).status, 401, 'Anonymous preview denied');
  }
  await mongoose.connect(isolatedUri);
  connected = true;
  const { MediaAsset, Treatment } = await import('../apps/api/dist/models.js');
  for (const item of [imageUpload.body, modelUpload.body]) {
    const persisted = await MediaAsset.findById(item._id).lean();
    assert.equal(persisted.provider, 'local');
    assert.equal(persisted.size, item.size);
    assert.ok(persisted.fileName);
  }
  await mongoose.disconnect();
  connected = false;

  for (const item of [imageUpload.body, modelUpload.body]) {
    const result = await json(`/api/admin/media/${item._id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', Cookie: cookie }, body: JSON.stringify({ approved: true }) });
    assert.equal(result.response.status, 200);
    const publicAsset = await fetch(`${apiBase}/api/media/${item._id}`);
    assert.equal(publicAsset.status, 200, 'Approved media served through public media URL');
    assert.equal(publicAsset.headers.get('content-type'), item.mimeType);
    assert.deepEqual(Buffer.from(await publicAsset.arrayBuffer()), item.mimeType === 'image/webp' ? webp : glb);
  }

  await stopApi();
  apiEnv.MEDIA_STORAGE_PROVIDER = 'cloudinary';
  // Deliberately nonfunctional placeholders: provider startup is enabled, but no provider operation can run.
  apiEnv.CLOUDINARY_CLOUD_NAME = 'compatibility-check';
  apiEnv.CLOUDINARY_API_KEY = 'compatibility-check';
  apiEnv.CLOUDINARY_API_SECRET = 'compatibility-check';
  startApi(apiEnv);
  await waitReady();

  await mongoose.connect(isolatedUri);
  connected = true;
  const treatment = await Treatment.findOneAndUpdate({ slug: 'dental-implants' }, { $set: { image: `/api/media/${imageUpload.body._id}`, modelAsset: `/api/media/${modelUpload.body._id}` } }, { returnDocument: 'after' });
  assert.ok(treatment, 'Seeded implant treatment is available in isolated database');
  for (const item of [imageUpload.body, modelUpload.body]) {
    const deletion = await json(`/api/admin/media/${item._id}`, { method: 'DELETE', headers: { Cookie: cookie } });
    assert.equal(deletion.response.status, 409, 'Referenced deletion protected with Cloudinary selected');
  }
  const publicTreatment = await json(`/api/treatments/${treatment.slug}`);
  assert.equal(publicTreatment.response.status, 200);
  const renderImage = await fetch(`${apiBase}${publicTreatment.body.image}`);
  const renderModel = await fetch(`${apiBase}${publicTreatment.body.modelAsset}`);
  assert.equal(renderImage.status, 200, 'Local image record continues to render through Cloudinary-selected API');
  assert.equal(renderModel.status, 200, 'Local GLB record continues to load through Cloudinary-selected API');
  if (process.env.MEDIA_COMPAT_BROWSER === '1') {
    const webEnv = { ...process.env, NEXT_PUBLIC_API_URL: apiBase, NEXT_PUBLIC_SITE_URL: 'http://localhost:3001', SMILIX_TEST_DIST_DIR: '.next-media-compat' };
    let webOutput = '';
    web = spawn(process.execPath, ['../../node_modules/next/dist/bin/next', 'dev', '--port', '3001'], { cwd: 'apps/web', env: webEnv, stdio: ['ignore', 'pipe', 'pipe'] });
    web.stdout.on('data', chunk => { webOutput = (webOutput + chunk.toString()).slice(-2000); });
    web.stderr.on('data', chunk => { webOutput = (webOutput + chunk.toString()).slice(-2000); });
    for (let i = 0; i < 120; i++) {
      if (web.exitCode !== null) throw new Error(`Next.js exited before readiness: ${webOutput.replace(/\b\d{24}\b/g, '[id]').slice(-1000)}`);
      try { if ((await fetch('http://localhost:3001/')).status === 200) break; } catch {}
      await sleep(500);
      if (i === 119) throw new Error('Next.js did not become ready');
    }
    console.log('BROWSER_TEST_URL=http://localhost:3001/treatments/dental-implants');
    await sleep(Number(process.env.MEDIA_COMPAT_BROWSER_WAIT_MS) || 90_000);
    if (web.exitCode === null) web.kill();
    await Promise.race([new Promise(resolve => web.once('exit', resolve)), sleep(5000)]);
    if (web.exitCode === null) web.kill('SIGKILL');
    web = undefined;
  }
  await Treatment.updateOne({ _id: treatment._id }, { $unset: { image: 1, modelAsset: 1 } });
  for (const item of [imageUpload.body, modelUpload.body]) {
    const deletion = await json(`/api/admin/media/${item._id}`, { method: 'DELETE', headers: { Cookie: cookie } });
    assert.equal(deletion.response.status, 200, 'Unlinked local fixture removable after provider switch');
    assert.equal((await fetch(`${apiBase}/api/media/${item._id}`)).status, 404, 'Deleted local fixture is no longer public');
  }
  console.log('Isolated local-media compatibility: seed, admin preview, draft privacy, Mongo metadata, approval delivery, Cloudinary-selected local rendering, reference protection and fixture cleanup all passed. Live provider operations were not invoked.');
  await mongoose.disconnect();
  connected = false;
  await stopApi();
} finally {
  if (connected) await mongoose.disconnect().catch(() => {});
  if (web && web.exitCode === null) {
    web.kill();
    await Promise.race([new Promise(resolve => web.once('exit', resolve)), sleep(5000)]);
    if (web.exitCode === null) web.kill('SIGKILL');
  }
  if (api && api.exitCode === null) {
    api.kill();
    await Promise.race([new Promise(resolve => api.once('exit', resolve)), sleep(5000)]);
    if (api.exitCode === null) api.kill('SIGKILL');
  }
  await mongoose.disconnect().catch(()=>{});
  const cleanupClient=new mongoose.mongo.MongoClient(isolatedUri);
  let cleanup=false;
  try{await cleanupClient.connect();await cleanupClient.db(dbName).dropDatabase();cleanup=!(await cleanupClient.db('admin').admin().listDatabases()).databases.some(d=>d.name===dbName)}finally{await cleanupClient.close()}
  const { rm } = await import('node:fs/promises');
  const cleanupMedia=path.resolve('apps/api',mediaDir);assert.ok(cleanupMedia.startsWith(path.resolve('apps/api/data')+path.sep));
  await rm(cleanupMedia, { recursive: true, force: true });
  if (!cleanup) throw new Error('Could not drop isolated media compatibility database');
}

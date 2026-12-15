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
const dbName = `smilix_admin_cms_${Date.now()}`;
const dbUri = `${mongoUri}/${dbName}`;
const apiPort = 4022;
const webPort = 3022;
const mediaDir = `data/media-admin-cms-${Date.now()}`;
const mediaPath = path.resolve('apps/api', mediaDir);
const webDist = path.resolve('apps/web/.next-admin-cms');
const token = randomBytes(4).toString('hex').toUpperCase();
const testEmail = 'qa-cms@smilix.invalid';
const testPassword = 'QA-only-CMS-Temp-2026!';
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
  const { Admin, ClinicSettings, Testimonial, Treatment } = await import('../apps/api/dist/models.js');
  await Promise.all([Admin.init(), ClinicSettings.init(), Testimonial.init(), Treatment.init()]);
  await Admin.create({ email: testEmail, passwordHash: await bcrypt.hash(testPassword, 10) });
  await ClinicSettings.create({ key: 'clinic', availableDays: [1,2,3,4,5,6], slots: ['10:00','11:00'], approved: true });
  const treatmentSlug = `qa-home-preview-${token.toLowerCase()}`;
  const treatment = await Treatment.create({ slug: treatmentSlug, name: `Synthetic QA Preview Treatment ${token}`, summary: 'Disposable homepage booking preview test fixture.', active: true });
  await Testimonial.collection.insertMany([{ quote: 'Synthetic legacy record without evidence.', attribution: 'Synthetic Legacy QA Fixture', verified: true, active: true }]);
  const monday = testDate(1); const tuesday = testDate(2); const sunday = testDate(0);
  await mongoose.disconnect(); connected = false;

  api = spawn(process.execPath, ['dist/index.js'], { cwd: 'apps/api', env: apiEnv, stdio: 'ignore' });
  await waitReady(`http://127.0.0.1:${apiPort}/api/health`, api, 'API');
  const webEnv = { ...process.env, NEXT_PUBLIC_API_URL: `http://localhost:${apiPort}`, NEXT_PUBLIC_SITE_URL: `http://localhost:${webPort}`, SMILIX_TEST_DIST_DIR: '.next-admin-cms' };
  web = spawn(process.execPath, ['../../node_modules/next/dist/bin/next', 'dev', '--port', String(webPort)], { cwd: 'apps/web', env: webEnv, stdio: 'ignore' });
  await waitReady(`http://localhost:${webPort}/admin`, web, 'Next.js');
  console.log(JSON.stringify({ status: 'ready', adminUrl: `http://localhost:${webPort}/admin`, publicUrl: `http://localhost:${webPort}`, testEmail, fixtureToken: token, monday, tuesday, sunday, treatmentId: String(treatment._id), treatmentSlug, legacyAttribution: 'Synthetic Legacy QA Fixture' }));
  const activeWindow = Number(process.env.CMS_AUDIT_WAIT_MS) || 900_000;
  console.log(`Isolated CMS servers ready for up to ${Math.round(activeWindow / 60_000)} minutes. Send q then Enter to clean up.`);
  await new Promise(resolve => { const timer = setTimeout(resolve, activeWindow); process.stdin.setEncoding('utf8'); process.stdin.on('data', value => { if (String(value).trim().toLowerCase() === 'q') { clearTimeout(timer); resolve(); } }); });
} finally {
  if (connected) await mongoose.disconnect().catch(() => {});
  await Promise.all([stop(api), stop(web)]);
  if (cleanupDb) {
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 }).then(async () => {
      await mongoose.connection.useDb(dbName).dropDatabase();
      const remaining = (await mongoose.connection.db.admin().listDatabases()).databases.some(database => database.name === dbName);
      if (remaining) throw new Error('Disposable CMS database remains after cleanup');
      await mongoose.disconnect();
    }).catch(async error => { await mongoose.disconnect().catch(() => {}); if (error?.name !== 'MongoServerSelectionError') throw error; });
  }
  await rm(mediaPath, { recursive: true, force: true });
  await rm(webDist, { recursive: true, force: true });
  console.log('Synthetic CMS database, media directory and isolated Next build directory cleaned.');
}

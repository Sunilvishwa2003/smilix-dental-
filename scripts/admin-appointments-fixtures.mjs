import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { rm } from 'node:fs/promises';
import path from 'node:path';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'node:crypto';

dotenv.config({ path: 'apps/api/.env', quiet: true });
const uri = 'mongodb://127.0.0.1:27017';
const dbName = `smilix_admin_appt_${Date.now()}`;
const dbUri = `${uri}/${dbName}`;
const apiPort = 4021;
const webPort = 3021;
const mediaDir = `data/media-admin-appt-${Date.now()}`;
const mediaPath = path.resolve('apps/api', mediaDir);
const webDist = path.resolve('apps/web/.next-admin-appt');
const fixtureToken = randomBytes(4).toString('hex').toUpperCase();
const testEmail = 'qa-appointments@smilix.invalid';
const testPassword = 'QA-only-Sm1lix-Temp-2026!';
const apiEnv = {
  ...process.env,
  MONGODB_URI: dbUri,
  JWT_SECRET: randomBytes(48).toString('hex'),
  ADMIN_EMAIL: testEmail,
  ADMIN_PASSWORD: testPassword,
  PORT: String(apiPort),
  WEB_ORIGIN: `http://localhost:${webPort}`,
  NODE_ENV: 'development',
  MEDIA_STORAGE_PROVIDER: 'local',
  MEDIA_DIR: mediaDir,
  SMTP_HOST: '', SMTP_FROM: '', SMTP_USER: '', SMTP_PASSWORD: '',
  CLOUDINARY_CLOUD_NAME: '', CLOUDINARY_API_KEY: '', CLOUDINARY_API_SECRET: '',
};
const treatmentSlug = `qa-appointments-${fixtureToken.toLowerCase()}`;
let api;
let web;
let connected = false;
const sleep = delay;
const dateShift = (date, n) => {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day + n)).toISOString().slice(0, 10);
};
const formatKolkataDate = date => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
const today = formatKolkataDate(new Date());

try {
  await mongoose.connect(dbUri, { serverSelectionTimeoutMS: 5000 });
  connected = true;
  const { Admin, Treatment, Appointment } = await import('../apps/api/dist/models.js');
  await Promise.all([Admin.init(), Treatment.init(), Appointment.init()]);
  await Admin.create({ email: testEmail, passwordHash: await bcrypt.hash(testPassword, 10) });
  const treatment = await Treatment.create({
    slug: treatmentSlug, name: `Synthetic QA Treatment ${fixtureToken}`,
    summary: 'Disposable appointment workflow fixture', active: true,
  });

  const now = new Date();
  const oldCreatedAt = new Date(now.getTime() - 9 * 86400_000);
  const records = [];
  const statuses = ['pending', 'confirmed', 'completed', 'cancelled'];
  for (let i = 0; i < 45; i++) {
    const status = statuses[i % 4];
    const date = dateShift(today, i + 10);
    records.push({
      reference: `QA-${fixtureToken}-PAGE-${String(i).padStart(2, '0')}`,
      patientName: `QA ${fixtureToken} PAGE ${String(i).padStart(2, '0')}`,
      phone: '9999900100', email: `page-${i}-${fixtureToken.toLowerCase()}@example.invalid`,
      treatment: treatment._id, date, time: '10:00', status,
      privacyConsent: true, privacyConsentAt: oldCreatedAt,
      history: [{ status, at: oldCreatedAt, by: 'test-fixture' }],
      createdAt: oldCreatedAt, updatedAt: oldCreatedAt,
    });
  }
  const pastDate = dateShift(today, -1);
  records.push({
    reference: `QA-${fixtureToken}-LIFECYCLE`, patientName: `QA ${fixtureToken} LIFECYCLE`,
    phone: '9999900101', email: `lifecycle-${fixtureToken.toLowerCase()}@example.invalid`,
    treatment: treatment._id, date: pastDate, time: '09:00', status: 'confirmed',
    privacyConsent: true, privacyConsentAt: oldCreatedAt,
    history: [{ status: 'confirmed', at: oldCreatedAt, by: 'admin' }],
    createdAt: oldCreatedAt, updatedAt: oldCreatedAt,
  });
  records.push({
    reference: `QA-${fixtureToken}-TODAY`, patientName: `QA ${fixtureToken} TODAY`,
    phone: '9999900102', email: `today-${fixtureToken.toLowerCase()}@example.invalid`,
    treatment: treatment._id, date: today, time: '09:30', status: 'pending',
    privacyConsent: true, privacyConsentAt: now,
    history: [{ status: 'pending', at: now, by: 'patient' }],
    createdAt: now, updatedAt: now,
  });
  const utcBoundary = new Date(now);
  utcBoundary.setUTCDate(utcBoundary.getUTCDate() - 2);
  utcBoundary.setUTCHours(19, 0, 0, 0);
  const boundaryDate = formatKolkataDate(utcBoundary);
  records.push({
    reference: `QA-${fixtureToken}-BOUNDARY`, patientName: `QA ${fixtureToken} BOUNDARY`,
    phone: '9999900103', email: `boundary-${fixtureToken.toLowerCase()}@example.invalid`,
    treatment: treatment._id, date: dateShift(today, 7), time: '09:00', status: 'cancelled',
    privacyConsent: true, privacyConsentAt: utcBoundary,
    history: [{ status: 'cancelled', at: utcBoundary, by: 'admin' }],
    createdAt: utcBoundary, updatedAt: utcBoundary,
  });
  await Appointment.collection.insertMany(records);
  const expected = {
    total: records.length,
    today: records.filter(record => record.date === today).length,
    pending: records.filter(record => record.status === 'pending').length,
    confirmed: records.filter(record => record.status === 'confirmed').length,
    completed: records.filter(record => record.status === 'completed').length,
    cancelled: records.filter(record => record.status === 'cancelled').length,
    trend: { [today]: 1, [boundaryDate]: 1 },
    completedPageFilter: records.filter(record => record.status === 'completed').length,
  };
  await mongoose.disconnect();
  connected = false;

  const startApi = () => {
    api = spawn(process.execPath, ['dist/index.js'], { cwd: 'apps/api', env: apiEnv, stdio: 'ignore' });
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
  startApi();
  await waitReady(`http://127.0.0.1:${apiPort}/api/health`, api, 'API');
  const webEnv = {
    ...process.env,
    NEXT_PUBLIC_API_URL: `http://localhost:${apiPort}`,
    NEXT_PUBLIC_SITE_URL: `http://localhost:${webPort}`,
    SMILIX_TEST_DIST_DIR: '.next-admin-appt',
  };
  web = spawn(process.execPath, ['../../node_modules/next/dist/bin/next', 'dev', '--port', String(webPort)], { cwd: 'apps/web', env: webEnv, stdio: 'ignore' });
  await waitReady(`http://localhost:${webPort}/admin`, web, 'Next.js');

  console.log(JSON.stringify({
    status: 'ready',
    adminUrl: `http://localhost:${webPort}/admin`,
    bookingUrl: `http://localhost:${webPort}/appointment`,
    testEmail,
    treatmentSlug,
    fixtureToken,
    expected,
    pageRefs: records.slice(0, 45).map(item => item.reference),
    lifecycleReference: records[45].reference,
    bookingDateA: dateShift(today, 4),
    bookingDateB: dateShift(today, 5),
  }));
  const activeWindow = Number(process.env.APPOINTMENT_AUDIT_WAIT_MS) || 900_000;
  console.log(`Test server active for up to ${Math.round(activeWindow / 60_000)} minutes. Send q then Enter to clean up early.`);
  await new Promise(resolve => {
    const timer = setTimeout(resolve, activeWindow);
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', value => {
      if (String(value).trim().toLowerCase() === 'q') { clearTimeout(timer); resolve(); }
    });
  });
} finally {
  process.stdin.pause();
  if (connected) await mongoose.disconnect().catch(() => {});
  await Promise.all([stopProcess(api), stopProcess(web)]);
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 }).then(async () => {
    await mongoose.connection.useDb(dbName).dropDatabase();
    const remaining = (await mongoose.connection.db.admin().listDatabases()).databases.some(database => database.name === dbName);
    if (remaining) throw new Error('Disposable appointment database still exists after cleanup');
    await mongoose.disconnect();
  }).catch(async error => {
    await mongoose.disconnect().catch(() => {});
    if (error?.name !== 'MongoServerSelectionError') throw error;
  });
  await rm(mediaPath, { recursive: true, force: true });
  await rm(webDist, { recursive: true, force: true });
  console.log('Synthetic fixture database, media directory and isolated Next build directory cleaned.');
}

async function stopProcess(child) {
  if (!child || child.exitCode !== null) return;
  child.kill();
  await Promise.race([new Promise(resolve => child.once('exit', resolve)), sleep(5000)]);
  if (child.exitCode === null) child.kill('SIGKILL');
}

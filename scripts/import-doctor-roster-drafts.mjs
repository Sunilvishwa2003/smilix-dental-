import dotenv from 'dotenv';
import mongoose from 'mongoose';

dotenv.config({ path: 'apps/api/.env', quiet: true });

const roster = [
  { name: 'Dr. Nivedha Pravin', role: 'Clinical Director' },
  { name: 'Dr. Imran Z.', qualification: 'MDS', specialization: 'Prosthodontics & Implant Dentistry' },
  { name: 'Dr. Amrin Rizwana', qualification: 'MDS', specialization: 'Orthodontics & Craniofacial Orthopaedics' },
  { name: 'Dr. Lavaniya', specialization: 'Dentist' },
  { name: 'Dr. Sivaranjini', specialization: 'Dentist' },
  { name: 'Dr. Ravi', specialization: 'Dentist' },
  { name: 'Dr. Karthick', specialization: 'Dentist' },
].map(item => ({ ...item, key: normalize(item.name) }));

function normalize(name) {
  return name.normalize('NFKD').toLowerCase().replace(/\bdr\b/g, '').replace(/[^a-z0-9]/g, '');
}

if (!process.env.MONGODB_URI) {
  console.error('Doctor roster import blocked: MONGODB_URI is not configured.');
  process.exit(1);
}

const apply = process.argv.includes('--apply');
let connected = false;
try {
  let timeout;
  const connecting=mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 7000 });
  connecting.catch(()=>{});
  await Promise.race([connecting,new Promise((_,reject)=>{timeout=setTimeout(()=>reject(Object.assign(new Error('Database connection timed out'),{name:'DoctorRosterConnectionTimeout'})),12000)})]);
  clearTimeout(timeout);
  connected = true;
  const { Doctor } = await import('../apps/api/dist/models.js');
  const existing = await Doctor.find().select('name').maxTimeMS(7000).lean();
  const matches = new Map();
  for (const doctor of existing) {
    const key = normalize(doctor.name);
    matches.set(key, (matches.get(key) || 0) + 1);
  }
  const missing = roster.filter(item => !matches.has(item.key));
  const ambiguous = roster.filter(item => matches.get(item.key) > 1).length;
  let created = 0;
  if (apply) {
    for (const item of missing) {
      await Doctor.create({
        name: item.name,
        role: item.role || '',
        qualification: item.qualification || '',
        specialization: item.specialization || '',
        experience: '',
        biography: '',
        source: 'User-provided reference roster in the Smilix brief, 2026-12-16; unverified and unpublished',
        availability: [],
        availableDays: [],
        sample: false,
        approved: false,
        active: false,
      });
      created++;
    }
  }
  console.log(JSON.stringify({ mode: apply ? 'apply' : 'dry-run', databaseName: mongoose.connection.name, rosterEntries: roster.length, existingRecords: existing.length, alreadyPresent: roster.length - missing.length, missingProfiles: missing.length, ambiguousMatches: ambiguous, created }));
} catch (error) {
  const safeError = error && typeof error === 'object' ? { name: error.name, code: error.code } : {};
  console.error(JSON.stringify({ status: 'blocked', ...safeError, message: 'Could not connect to or update the configured MongoDB database; URI and credentials suppressed.' }));
  process.exitCode = 1;
} finally {
  if (connected) await mongoose.disconnect().catch(() => {});
}

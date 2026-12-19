import mongoose from 'mongoose';
import { Appointment, Doctor, SiteContent } from '../apps/api/dist/models.js';

const uri = 'mongodb://127.0.0.1:27017/smilix_development';
const apply = process.argv.includes('--apply');
const normalize = (value = '') => String(value).normalize('NFKD').toLowerCase()
  .replace(/\b(dr|mr)\b/g, '').replace(/[^a-z0-9]/g, '');
const equivalent = (a, b) => normalize(a) === normalize(b);
const provenance = 'Source: https://smilix.in/; previously gathered website roster and user-supplied screenshots. Screenshot capture date unknown. Verification pending clinic confirmation. Screenshot directly shows Dr. Nivedha Pravin, Dr. Imran Z, Dr. Amrin Rizwana, and Mr. Pravin Palaniyappan. Dr. Lavaniya, Dr. Sivaranjini, Dr. Ravi, and Dr. Karthick are from a previously gathered roster and require reconfirmation. A supplied reference email was a clinic contact, not a clinician contact.';

const roster = [
  { name: 'Dr. Nivedha Pravin', role: 'Clinical Director', category: 'Clinical Leadership' },
  { name: 'Dr. Imran Z', role: 'Specialist', category: 'Specialist', qualification: 'M.D.S.', specialization: 'Prosthodontics & Implant Dentistry' },
  { name: 'Dr. Amrin Rizwana', role: 'Specialist', category: 'Specialist', qualification: 'M.D.S.', specialization: 'Orthodontics & Craniofacial Orthopaedics' },
  { name: 'Dr. Lavaniya', role: 'Dentist', category: 'Dentist' },
  { name: 'Dr. Sivaranjini', role: 'Dentist', category: 'Dentist' },
  { name: 'Dr. Ravi', role: 'Dentist', category: 'Dentist' },
  { name: 'Dr. Karthick', role: 'Dentist', category: 'Dentist' }
];
const leader = { key: 'founder-pravin', kind: 'leadership', title: 'Mr. Pravin Palaniyappan', role: 'Founder / Managing Director', category: 'Leadership', order: 1 };

function fieldChanges(doc, incoming, fields, kind, report) {
  const changes = {};
  for (const key of fields) {
    const proposed = incoming[key];
    if (proposed === undefined) continue;
    const current = doc.get(key);
    if (current === undefined || current === null || current === '') changes[key] = proposed;
    else if (!equivalent(current, proposed)) report.conflicts.push({ kind, name: incoming.name ?? incoming.title, field: key, existingValue: current, suppliedValue: proposed });
  }
  const existingSource = doc.get('source');
  if (!existingSource) changes.source = provenance;
  return changes;
}

async function main() {
  if (process.argv.some(arg => arg.startsWith('--database=') || arg.startsWith('--uri='))) {
    throw new Error('This importer has a fixed local development database target; database overrides are forbidden.');
  }
  const report = {
    database: 'smilix_development (loopback only)', mode: apply ? 'apply' : 'dry-run',
    doctors: { created: [], updated: [], unchanged: [], ambiguous: [] },
    leadership: { created: false, updated: false, unchanged: false, ambiguous: false },
    conflicts: [], appointments: { count: 0, doctorReferencesPreserved: false }
  };
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  try {
    await Promise.all([Doctor.init(), SiteContent.init(), Appointment.init()]);
    const doctors = await Doctor.find().select('_id name role category qualification specialization experience biography source availability availableDays image active approved sample').exec();
    const appointments = await Appointment.find().select('_id doctor').lean().exec();
    const appointmentRefsBefore = appointments.map(a => `${a._id}:${a.doctor ?? ''}`).sort();
    report.appointments.count = appointments.length;

    for (const incoming of roster) {
      const matches = doctors.filter(doc => equivalent(doc.name, incoming.name));
      if (matches.length > 1) { report.doctors.ambiguous.push(incoming.name); continue; }
      if (!matches.length) {
        report.doctors.created.push(incoming.name);
        if (apply) {
          const doc = await Doctor.create({ ...incoming, source: provenance, experience: '', biography: '', image: '', availability: [], availableDays: [], approved: false, active: false, sample: false });
          doctors.push(doc);
        }
        continue;
      }
      const doc = matches[0];
      if (!report.doctors.approvalStates) report.doctors.approvalStates = [];
      report.doctors.approvalStates.push({ name: incoming.name, active: doc.active, approved: doc.approved, sample: doc.sample, privateSourcePresent: Boolean(doc.source), idPreserved: true });
      for (const key of ['qualification', 'specialization', 'experience', 'biography', 'image', 'availability', 'availableDays']) {
        if (Object.hasOwn(incoming, key)) continue;
        const current = doc.get(key);
        if (Array.isArray(current) ? current.length > 0 : current !== undefined && current !== null && current !== '') {
          report.conflicts.push({ kind: 'doctor', name: incoming.name, field: key, existingValue: current, suppliedValue: 'Not provided; retained for review' });
        }
      }
      const changes = fieldChanges(doc, incoming, ['role', 'category', 'qualification', 'specialization'], 'doctor', report);
      if (Object.keys(changes).length) {
        report.doctors.updated.push(incoming.name);
        if (apply) { doc.set(changes); await doc.save(); }
      } else report.doctors.unchanged.push(incoming.name);
    }

    const content = await SiteContent.find({ kind: 'leadership' }).exec();
    const leaderMatches = content.filter(doc => doc.key === leader.key || equivalent(doc.title, leader.title));
    report.leadership.doctorRecords = doctors.filter(doc => equivalent(doc.name, leader.title)).length;
    if (report.leadership.doctorRecords !== 0) throw new Error('Leadership record also exists as a Doctor and needs manual reconciliation.');
    if (leaderMatches.length > 1) report.leadership.ambiguous = true;
    else if (!leaderMatches.length) {
      report.leadership.created = true;
      if (apply) await SiteContent.create({ ...leader, source: provenance, approved: false });
    } else {
      const doc = leaderMatches[0];
      report.leadership.privateSourcePresent = Boolean(doc.source);
      report.leadership.approvedPreserved = doc.approved;
      const changes = fieldChanges(doc, leader, ['key', 'title', 'role', 'category', 'order'], 'leadership', report);
      if (Object.keys(changes).length) {
        report.leadership.updated = true;
        if (apply) { doc.set(changes); await doc.save(); }
      } else report.leadership.unchanged = true;
    }

    const appointmentsAfter = await Appointment.find().select('_id doctor').lean().exec();
    const appointmentRefsAfter = appointmentsAfter.map(a => `${a._id}:${a.doctor ?? ''}`).sort();
    report.appointments.doctorReferencesPreserved = JSON.stringify(appointmentRefsBefore) === JSON.stringify(appointmentRefsAfter);
    if (!report.appointments.doctorReferencesPreserved) throw new Error('Appointment references changed unexpectedly.');
    console.log(JSON.stringify(report, null, 2));
    if (report.doctors.ambiguous.length || report.leadership.ambiguous) process.exitCode = 2;
  } finally {
    await mongoose.disconnect();
  }
}

main().catch(error => { console.error(`Roster import failed (${error.name}); connection details suppressed.`); process.exitCode = 1; });

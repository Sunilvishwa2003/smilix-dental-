import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { Admin, ClinicSettings, Doctor, Treatment } from './models.js';

if (!process.env.MONGODB_URI || !/development|localhost|127\.0\.0\.1/.test(process.env.MONGODB_URI)) throw new Error('Seed only a development database');
await mongoose.connect(process.env.MONGODB_URI);
const entries = [
  ['dental-implants','Dental Implants','A long-term option for replacing missing teeth.'],
  ['root-canal','Root Canal Treatment','Care intended to preserve a tooth affected by infection.'],
  ['teeth-whitening','Teeth Whitening','Supervised options to brighten natural teeth.'],
  ['braces-aligners','Braces & Aligners','Options to improve tooth alignment.'],
  ['smile-makeover','Smile Makeover','A personalised plan combining suitable cosmetic treatments.'],
  ['kids-dentistry','Kids Dentistry','Gentle, age-appropriate dental care for children.'],
  ['cosmetic-dentistry','Cosmetic Dentistry','Treatments focused on the appearance of a smile.'],
  ['tooth-extraction','Tooth Extraction','Careful removal when a tooth cannot be preserved.'],
];
for (const [slug, name, summary] of entries) await Treatment.updateOne({ slug }, { $setOnInsert: { slug, name, summary, description: `${summary} A clinician should assess suitability and explain alternatives, benefits and risks.`, benefits: ['Individualised treatment planning', 'Clinician-guided care'], process: ['Consultation and assessment', 'Treatment planning', 'Care and follow-up'], faqs: [{ question: 'Is this right for me?', answer: 'A dentist can advise after an examination.' }], active: true } }, { upsert: true });
const draftServices = [
  ['crowns-bridges','Crowns and Bridges'],
  ['tooth-fillings','Tooth Fillings'],
  ['dentures','Dentures'],
  ['laser-dentistry','Laser Dentistry'],
  ['teeth-cleaning','Teeth Cleaning'],
];
for (const [slug, name] of draftServices) await Treatment.updateOne({ slug }, { $setOnInsert: { slug, name, summary: 'Publication pending clinical review.', description: 'Draft service profile. Clinical details await review.', benefits: [], process: [], faqs: [], active: false } }, { upsert: true });
await Doctor.updateOne({ name: 'Sample clinician' }, { $setOnInsert: { name: 'Sample clinician', qualification: 'Profile awaiting client approval', experience: 'Not provided', specialization: 'General dentistry', availability: ['Sample schedule: Monday–Saturday'], availableDays: [1,2,3,4,5,6], sample: true, active: true } }, { upsert: true });
await ClinicSettings.updateOne({ key: 'clinic' }, { $setOnInsert: { key: 'clinic', approved: false, availableDays: [1,2,3,4,5,6], slots: ['09:00','09:30','10:00','10:30','11:00','11:30','12:00','12:30','14:00','14:30','15:00','15:30','16:00','16:30','17:00','17:30'] } }, { upsert: true });
if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.length >= 12) {
  await Admin.updateOne({ email: process.env.ADMIN_EMAIL.toLowerCase() }, { $set: { passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD, 12) } }, { upsert: true });
}
await mongoose.disconnect();
console.log('Development sample data seeded');

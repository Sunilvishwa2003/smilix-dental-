import mongoose, { Schema } from 'mongoose';

const options = { timestamps: true } as const;
const treatmentSchema = new Schema({ slug: { type: String, required: true, unique: true }, name: { type: String, required: true }, summary: { type: String, required: true }, description: { type: String, default: '' }, image: String, modelAsset: String, benefits: [String], process: [String], faqs: [{ question: String, answer: String }], active: { type: Boolean, default: true } }, options);
const doctorSchema = new Schema({ name: { type: String, required: true }, qualification: String, experience: String, specialization: String, availability: [String], availableDays: [Number], image: String, sample: { type: Boolean, default: true }, approved: { type: Boolean, default: false }, active: { type: Boolean, default: true } }, options);
const appointmentSchema = new Schema({ reference: { type: String, required: true, unique: true }, patientName: { type: String, required: true }, phone: { type: String, required: true }, email: { type: String, required: true }, treatment: { type: Schema.Types.ObjectId, ref: 'Treatment', required: true }, doctor: { type: Schema.Types.ObjectId, ref: 'Doctor' }, date: { type: String, required: true }, time: { type: String, required: true }, message: String, privacyConsent: { type: Boolean, default: false }, privacyConsentAt: Date, status: { type: String, enum: ['pending','confirmed','completed','cancelled'], default: 'pending' }, history: [{ status: String, at: Date, by: String }] }, options);
// One active booking per clinic slot; MongoDB enforces this under concurrent requests.
appointmentSchema.index({ date: 1, time: 1 }, { unique: true, partialFilterExpression: { status: { $in: ['pending','confirmed'] } } });
appointmentSchema.index({ date: 1, status: 1 });
appointmentSchema.index({ patientName: 1, phone: 1 });
const adminSchema = new Schema({ email: { type: String, required: true, unique: true }, passwordHash: { type: String, required: true } }, options);
const contactSchema = new Schema({ name: { type: String, required: true }, email: { type: String, required: true }, phone: String, message: { type: String, required: true } }, options);
const settingsSchema = new Schema({ key: { type: String, default: 'clinic', unique: true }, address: String, phone: String, email: String, whatsapp: String, openingHours: String, mapUrl: String, availableDays: [Number], slots: [String], approved: { type: Boolean, default: false } }, options);
const auditSchema = new Schema({ actor: String, action: String, appointment: { type: Schema.Types.ObjectId, ref: 'Appointment' }, at: { type: Date, default: Date.now } });
const gallerySchema = new Schema({ title: String, category: String, image: String, approved: { type: Boolean, default: false } }, options);
const testimonialSchema = new Schema({ quote: String, attribution: String, verified: { type: Boolean, default: false }, active: { type: Boolean, default: false }, permissionToPublish: { type: Boolean, default: false }, provenance: { type: String, default: '' }, withdrawn: { type: Boolean, default: false } }, options);
const siteSettingsSchema = new Schema({ key: { type: String, default: 'site', unique: true }, heroImage: String, mobileHeroImage: String, seoTitle: String, seoDescription: String, mission: String, vision: String, approved: { type: Boolean, default: false } }, options);
const mediaAssetSchema = new Schema({ fileName: { type: String, default: '' }, originalName: { type: String, required: true }, mimeType: { type: String, required: true }, size: { type: Number, required: true }, altText: { type: String, default: '' }, approved: { type: Boolean, default: false }, provider: { type: String, enum: ['local','cloudinary'], default: 'local' }, providerId: String, providerResourceType: { type: String, enum: ['image','raw'] }, providerFormat: String }, options);
// Local records intentionally have no providerId. A sparse compound index still
// indexes them because `provider` exists, which incorrectly permits only one
// local asset. Scope uniqueness to actual provider IDs instead.
mediaAssetSchema.index({ provider: 1, providerId: 1 }, { unique: true, partialFilterExpression: { providerId: { $type: 'string' } } });
const slotSchema = new Schema({ date: String, time: String, appointment: { type: Schema.Types.ObjectId, ref: 'Appointment' } }, options);
slotSchema.index({ date: 1, time: 1 }, { unique: true });

export const Treatment = mongoose.model('Treatment', treatmentSchema);
export const Doctor = mongoose.model('Doctor', doctorSchema);
export const Appointment = mongoose.model('Appointment', appointmentSchema);
export const Admin = mongoose.model('Admin', adminSchema);
export const ContactEnquiry = mongoose.model('ContactEnquiry', contactSchema);
export const ClinicSettings = mongoose.model('ClinicSettings', settingsSchema);
export const AuditLog = mongoose.model('AuditLog', auditSchema);
export const Gallery = mongoose.model('Gallery', gallerySchema);
export const Testimonial = mongoose.model('Testimonial', testimonialSchema);
export const SiteSettings = mongoose.model('SiteSettings', siteSettingsSchema);
export const MediaAsset = mongoose.model('MediaAsset', mediaAssetSchema);
export const AppointmentSlot = mongoose.model('AppointmentSlot', slotSchema);

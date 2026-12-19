import mongoose, { Schema } from 'mongoose';

const options = { timestamps: true } as const;
const treatmentSchema = new Schema({ slug: { type: String, required: true, unique: true }, name: { type: String, required: true }, summary: { type: String, required: true }, description: { type: String, default: '' }, suitability: String, limitations: String, alternatives: String, image: String, modelAsset: String, benefits: [String], process: [String], faqs: [{ question: String, answer: String }], active: { type: Boolean, default: true } }, options);
const doctorSchema = new Schema({ name: { type: String, required: true }, role: String, category: String, qualification: String, experience: String, specialization: String, biography: { type: String, default: '' }, source: String, availability: [String], availableDays: [Number], image: String, sample: { type: Boolean, default: true }, approved: { type: Boolean, default: false }, active: { type: Boolean, default: true } }, options);
const appointmentSchema = new Schema({ submissionKey:String,submissionHash:String,reference: { type: String, required: true, unique: true }, patientName: { type: String, required: true }, phone: { type: String, required: true }, email: { type: String, required: true }, treatment: { type: Schema.Types.ObjectId, ref: 'Treatment', required: true }, doctor: { type: Schema.Types.ObjectId, ref: 'Doctor' }, date: { type: String, required: true }, time: { type: String, required: true }, message: String, privacyConsent: { type: Boolean, default: false }, privacyConsentAt: Date, status: { type: String, enum: ['pending','confirmed','completed','cancelled'], default: 'pending' }, history: [{ status: String, at: Date, by: String }], acknowledgement: { status: {type:String,enum:['not-configured','queued','preparing','sending','retry','provider-accepted','permanent-failure','exhausted','unverified']}, attempts:{type:Number,default:0},nextAttemptAt:Date,leaseToken:String,leaseUntil:Date,lastOutcome:String,attemptedAt:Date,finishedAt:Date } }, options);
// One active booking per clinic slot; MongoDB enforces this under concurrent requests.
appointmentSchema.index({ date: 1, time: 1 }, { unique: true, partialFilterExpression: { status: { $in: ['pending','confirmed'] } } });
appointmentSchema.index({ date: 1, status: 1 });
appointmentSchema.index({'acknowledgement.status':1,'acknowledgement.nextAttemptAt':1});
appointmentSchema.index({ patientName: 1, phone: 1 });
const adminSchema = new Schema({ email: { type: String, required: true, unique: true }, passwordHash: { type: String, required: true }, passwordResetTokenHash: String, passwordResetAt: Date }, options);
const contactSchema = new Schema({ submissionKey:String,submissionHash:String,name: { type: String, required: true }, email: { type: String, required: true }, phone: String, message: { type: String, required: true } }, options);
for(const schema of [appointmentSchema,contactSchema]){
 schema.index({submissionKey:1},{unique:true,partialFilterExpression:{submissionKey:{$type:'string'}}});
}
const settingsSchema = new Schema({
  key: { type: String, default: 'clinic', unique: true },
  address: String, phone: String, email: String, whatsapp: String,
  facebookUrl: String, instagramUrl: String, youtubeUrl: String, openingHours: String, emergencyInstructions: String, mapUrl: String,
  source: String, displayedEmail: String, tagline: String, timezone: String,
  screenshotAddress: String, draftDisplayedEmail: String, draftTagline: String, draftTimezone: String, contentSource: String,
  draftAddress: String, draftPhone: String, draftEmail: String, draftWhatsapp: String,
  draftOpeningHours: String, draftEmergencyInstructions: String, draftMapUrl: String, draftSource: String, draftReviewNotes: [String],
  availableDays: [Number], slots: [String], approved: { type: Boolean, default: false }
}, options);
const auditSchema = new Schema({ actor: String, action: String, appointment: { type: Schema.Types.ObjectId, ref: 'Appointment' }, at: { type: Date, default: Date.now } });
const gallerySchema = new Schema({ title: String, category: String, image: String, approved: { type: Boolean, default: false } }, options);
const testimonialSchema = new Schema({ quote: String, attribution: String, verified: { type: Boolean, default: false }, active: { type: Boolean, default: false }, permissionToPublish: { type: Boolean, default: false }, provenance: { type: String, default: '' }, consentDate: String, withdrawn: { type: Boolean, default: false } }, options);
const siteSettingsSchema = new Schema({ key: { type: String, default: 'site', unique: true }, heroImage: String, mobileHeroImage: String, seoTitle: String, seoDescription: String, mission: String, vision: String, approved: { type: Boolean, default: false } }, options);
const mediaAssetSchema = new Schema({ fileName: { type: String, default: '' }, originalName: { type: String, required: true }, mimeType: { type: String, required: true }, size: { type: Number, required: true }, altText: { type: String, default: '' }, approved: { type: Boolean, default: false }, provider: { type: String, enum: ['local','cloudinary'], default: 'local' }, providerId: String, providerResourceType: { type: String, enum: ['image','raw'] }, providerFormat: String }, options);
// Local records intentionally have no providerId. A sparse compound index still
// indexes them because `provider` exists, which incorrectly permits only one
// local asset. Scope uniqueness to actual provider IDs instead.
mediaAssetSchema.index({ provider: 1, providerId: 1 }, { unique: true, partialFilterExpression: { providerId: { $type: 'string' } } });
const slotSchema = new Schema({ date: String, time: String, appointment: { type: Schema.Types.ObjectId, ref: 'Appointment' } }, options);
// Stable local seed ownership; never changes publication/consent approval fields.
for(const schema of [treatmentSchema,doctorSchema,appointmentSchema,adminSchema,contactSchema,settingsSchema,gallerySchema,testimonialSchema,siteSettingsSchema,mediaAssetSchema,slotSchema]) schema.add({seedBatch:String,seedKey:String});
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

const siteContentSchema = new Schema({
  key: { type: String, required: true, unique: true },
  kind: { type: String, enum: ['leadership','journey','video'], required: true },
  title: { type: String, required: true, maxlength: 150 }, role: String, category: String,
  description: { type: String, default: '', maxlength: 2000 }, image: { type: String, default: '' },
  alt: { type: String, default: '', maxlength: 200 }, videoUrl: { type: String, default: '' },
  order: { type: Number, default: 0 }, approved: { type: Boolean, default: false },
  thumbnailApproved: { type: Boolean, default: false }, source: String
}, options);
siteContentSchema.add({seedBatch:String,seedKey:String});
export const SiteContent = mongoose.model('SiteContent', siteContentSchema);

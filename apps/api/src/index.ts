import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { rateLimit } from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { v2 as cloudinary } from 'cloudinary';
import { createHash, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';
import { readApiConfig, DEMO_BATCH, adminCookieOptions } from './config.js';
import { notificationQueueStatus } from './notification-outbox.js';
import {assertProductionDataClean} from './production-data.js';
import {submissionIdentity,sameSubmission} from './submission.js';
import { SiteContent, Admin, Appointment, AppointmentSlot, AuditLog, ClinicSettings, ContactEnquiry, Doctor, Treatment, Gallery, Testimonial, SiteSettings, MediaAsset } from './models.js';
import { adminAppointmentInput, adminPasswordResetInput, appointmentInput, contactInput, kolkataNow, loginInput, slots, validSlot, testimonialPublishable, validVideoUrl } from './validation.js';

const config = readApiConfig(process.env);
const app = express();
// Only clearly labelled synthetic clinicians opt into the isolated demonstration.
const doctorPublication = config.demo ? {active:true,approved:true,$or:[{sample:false},{sample:true,seedBatch:DEMO_BATCH,seedKey:/^clinician-/}]} : {active:true,approved:true,sample:false};
const {origin,origins, secret, mediaProvider, proxyHops} = config;
if (!['local','cloudinary'].includes(mediaProvider)) throw new Error('MEDIA_STORAGE_PROVIDER must be local or cloudinary');
const cloudinaryFolder = process.env.CLOUDINARY_FOLDER || 'smilix-media';
if (!/^[A-Za-z0-9_-]{1,64}$/.test(cloudinaryFolder)) throw new Error('CLOUDINARY_FOLDER must be a single alphanumeric folder name');
const cloudinaryConfig = cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true
});
const cloudinaryReady = Boolean(cloudinaryConfig.cloud_name && cloudinaryConfig.api_key && cloudinaryConfig.api_secret);
if (mediaProvider === 'cloudinary' && !cloudinaryReady) throw new Error('Cloudinary media storage is selected but CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET are not configured');
app.set('trust proxy', proxyHops);
app.disable('x-powered-by');
app.use(helmet({ strictTransportSecurity: process.env.NODE_ENV === 'production' ? undefined : false }));
app.use(cors({ origin:origins, credentials: true }));
app.use(express.json({ limit: '32kb' }));
app.use(cookieParser());
function noStore(_req: Request, res: Response, next: NextFunction) { res.setHeader('Cache-Control', 'private, no-store'); next(); }
app.use('/api/auth', noStore);
app.use('/api/auth/login', rateLimit({ windowMs: 15 * 60_000, limit: 8, standardHeaders: 'draft-8', legacyHeaders: false }));
app.use('/api/appointments', rateLimit({ windowMs: 15 * 60_000, limit: 40 }));
app.use('/api/contact', rateLimit({ windowMs: 15 * 60_000, limit: 8 }));
const mediaUploadLimit = rateLimit({ windowMs: 15 * 60_000, limit: 20, standardHeaders: 'draft-8', legacyHeaders: false });

const fail = (status: number, message: string) => Object.assign(new Error(message), { status });
const safe = (value: unknown) => typeof value === 'string' && /^[a-f\d]{24}$/i.test(value);
async function schedule(date: string, doctorId?: string) {
  const settings = await ClinicSettings.findOne({ key: 'clinic' }).lean();
  const allowedDays = settings?.availableDays ?? [1,2,3,4,5,6];
  const allowedSlots = settings?.slots ?? slots;
  const day = new Date(`${date}T00:00:00Z`).getUTCDay();
  let doctorDays = allowedDays;
  if (doctorId) {
    if (!safe(doctorId)) throw fail(400, 'Doctor unavailable');
    const doctor = await Doctor.findOne({ _id: doctorId, ...doctorPublication }).lean();
    if (!doctor) throw fail(400, 'Doctor unavailable');
    if (doctor.availableDays?.length) doctorDays = doctor.availableDays;
  }
  return { approved: settings?.approved === true, times: allowedDays.includes(day) && doctorDays.includes(day) ? allowedSlots.filter(time => validSlot(date, time, allowedSlots)) : [] };
}
function sameOrigin(req: Request, _res: Response, next: NextFunction) {
  if (!origins.includes(req.headers.origin||'')) return next(fail(403, 'Invalid origin'));
  next();
}
async function admin(req: Request, _res: Response, next: NextFunction) {
  try {
    const token = req.cookies?.smilix_admin;
    if (!token || !secret) throw new Error();
    const payload = jwt.verify(token, secret, { algorithms: ['HS256'] });
    if (typeof payload === 'string' || payload.role !== 'admin' || !await Admin.exists({ _id: payload.sub })) throw new Error();
    next();
  } catch { next(fail(401, 'Unauthorized')); }
}
function parse<T>(schema: { safeParse: (data: unknown) => { success: boolean; data?: T } }, body: unknown): T {
  const result = schema.safeParse(body);
  if (!result.success) throw fail(400, 'Invalid input');
  return result.data as T;
}
app.get('/api/health', (_req, res) => { const ready = mongoose.connection.readyState === 1; res.status(ready ? 200 : 503).json({ status: ready ? 'ok' : 'database-unavailable', demonstration:config.demo, bookingNotifications:config.emailEnabled?'configured':'disabled' }); });
app.get('/api/treatments', async (_req, res) => res.json(await Treatment.find({ active: true }).sort({ name: 1 }).lean()));
app.get('/api/treatments/:slug', async (req, res) => {
  const item = await Treatment.findOne({ slug: req.params.slug, active: true }).lean();
  if (!item) throw fail(404, 'Treatment not found');
  res.json(item);
});
const publicDoctorFields = 'name role category qualification experience specialization biography availability availableDays image';
app.get('/api/doctors', async (_req, res) => res.json(await Doctor.find(doctorPublication).select(publicDoctorFields).sort({ name: 1 }).lean()));
app.get('/api/doctors/:id', async (req, res) => {
  if (!safe(req.params.id)) throw fail(404, 'Doctor not found');
  const item = await Doctor.findOne({ _id: req.params.id, ...doctorPublication }).select(publicDoctorFields).lean();
  if (!item) throw fail(404, 'Doctor not found');
  res.json(item);
});
app.get('/api/clinic-settings', async (_req, res) => {
  const settings = await ClinicSettings.findOne({ key: 'clinic', approved: true }).select('address phone email whatsapp openingHours emergencyInstructions mapUrl displayedEmail tagline timezone facebookUrl instagramUrl youtubeUrl -_id').lean();
  res.json(settings || {});
});
app.get('/api/site-settings', async (_req, res) => {
  const settings = await SiteSettings.findOne({ key: 'site', approved: true }).select('heroImage mobileHeroImage seoTitle seoDescription mission vision -_id').lean();
  res.json(settings || {});
});
app.get('/api/gallery', async (_req, res) => res.json(await Gallery.find({ approved: true }).select('title category image').lean()));
// Require explicit permission and source evidence, and exact `withdrawn:false`
// so legacy records that predate these fields cannot leak onto the public site.
app.get('/api/testimonials', async (_req, res) => { const items=await Testimonial.find({ active:true,verified:true,permissionToPublish:true,withdrawn:false }).lean(); res.json(items.filter(item=>testimonialPublishable(item)).map(item=>({_id:item._id,quote:item.quote,attribution:item.attribution}))); });
app.get('/api/appointments/availability', async (req, res) => {
  const date = String(req.query.date || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw fail(400, 'Valid date required');
  const available = await schedule(date, typeof req.query.doctor === 'string' ? req.query.doctor : undefined);
  if (process.env.NODE_ENV === 'production' && !available.approved) return res.json({ date, slots: [], scheduleApproved: false });
  const taken = await Appointment.find({ date, status: { $in: ['pending','confirmed'] } }).select('time -_id').lean();
  const reserved = new Set(taken.map(item => item.time));
  res.json({ date, slots: available.times.filter(time => !reserved.has(time)), scheduleApproved: available.approved });
});
app.post('/api/appointments', sameOrigin, async (req, res) => {
  const input = parse(appointmentInput, req.body);
  const identity=submissionIdentity(req.headers['idempotency-key'],input);
  const receipt=(item:{reference:string;date:string;time:string;status:string})=>res.status(201).json({reference:item.reference,date:item.date,time:item.time,status:item.status});
  if(identity.submissionKey){const existing=await Appointment.findOne({submissionKey:identity.submissionKey}).lean();if(existing){sameSubmission(existing,identity);return receipt(existing)}}
  const available = await schedule(input.date, input.doctor);
  if (process.env.NODE_ENV === 'production' && !available.approved) throw fail(503, 'Clinic schedule is awaiting approval');
  if (!available.times.includes(input.time)) throw fail(400, 'Choose a future available slot');
  const treatment = await Treatment.exists({ _id: input.treatment, active: true });
  if (!treatment) throw fail(400, 'Treatment unavailable');
  if (input.doctor && !await Doctor.exists({ _id: input.doctor, ...doctorPublication })) throw fail(400, 'Doctor unavailable');
  const reference = `SMX-${kolkataNow().date.replaceAll('-', '')}-${randomBytes(6).toString('hex').toUpperCase()}`;
  try{const appointment = await Appointment.create({ ...input,...identity, privacyConsentAt: new Date(), reference, status: 'pending', history: [{ status: 'pending', at: new Date(), by: 'patient' }], acknowledgement: {status: config.emailEnabled ? 'queued' : 'not-configured',attempts:0,nextAttemptAt:config.emailEnabled?new Date():undefined} });
  return receipt(appointment);
  }catch(error){if(identity.submissionKey&&(error as {code?:number}).code===11000){const existing=await Appointment.findOne({submissionKey:identity.submissionKey}).lean();if(existing){sameSubmission(existing,identity);return receipt(existing)}}throw error}
});
app.post('/api/contact', sameOrigin, async (req, res) => {
  const input = parse(contactInput, req.body);
  const identity=submissionIdentity(req.headers['idempotency-key'],input);
  if(identity.submissionKey){const existing=await ContactEnquiry.findOne({submissionKey:identity.submissionKey}).lean();if(existing){sameSubmission(existing,identity);return res.status(201).json({message:'Enquiry received'})}}
  try{await ContactEnquiry.create({...input,...identity})}catch(error){if(!identity.submissionKey||(error as {code?:number}).code!==11000)throw error;const existing=await ContactEnquiry.findOne({submissionKey:identity.submissionKey}).lean();if(!existing)throw error;sameSubmission(existing,identity)}
  res.status(201).json({ message: 'Enquiry received' });
});
// Emergency recovery is inert unless an operator enables it with a short-lived,
// high-entropy token and a specific target email. The token hash is persisted
// on the Admin record so a successful token can never be replayed.
app.post('/api/auth/password-reset', sameOrigin, rateLimit({ windowMs: 15 * 60_000, limit: 3, standardHeaders: 'draft-8', legacyHeaders: false }), async (req, res) => {
  const token = process.env.ADMIN_PASSWORD_RESET_TOKEN || '';
  const targetEmail = (process.env.ADMIN_PASSWORD_RESET_EMAIL || '').trim().toLowerCase();
  const expiresAt = Date.parse(process.env.ADMIN_PASSWORD_RESET_EXPIRES_AT || '');
  if (process.env.ADMIN_PASSWORD_RESET_ENABLED !== 'YES' || token.length < 32 || !targetEmail
      || !Number.isFinite(expiresAt) || expiresAt <= Date.now() || expiresAt > Date.now() + 60 * 60_000) throw fail(404, 'Not found');
  const input = parse(adminPasswordResetInput, req.body);
  if (Buffer.byteLength(input.password, 'utf8') > 72) throw fail(400, 'Password is too long');
  if (input.email.trim().toLowerCase() !== targetEmail) throw fail(404, 'Not found');
  const expected = Buffer.from(token, 'utf8');
  const supplied = Buffer.from(input.token, 'utf8');
  if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) throw fail(401, 'Invalid reset token');
  const tokenHash = createHash('sha256').update(supplied).digest('hex');
  const passwordHash = await bcrypt.hash(input.password, 12);
  const now = new Date();
  const user = await Admin.findOne({ email: targetEmail }).select('_id').lean();
  if (user) {
    const result = await Admin.updateOne({ _id: user._id, passwordResetTokenHash: { $ne: tokenHash } }, { $set: { passwordHash, passwordResetTokenHash: tokenHash, passwordResetAt: now } });
    if (result.modifiedCount !== 1) throw fail(409, 'This reset link has already been used');
  } else {
    if (await Admin.countDocuments() !== 0) throw fail(409, 'No matching administrator account');
    try {
      await Admin.create({ email: targetEmail, passwordHash, passwordResetTokenHash: tokenHash, passwordResetAt: now });
    } catch (error) {
      if ((error as { code?: number }).code === 11000) throw fail(409, 'Administrator account changed during setup');
      throw error;
    }
  }
  res.json({ ok: true });
});
app.post('/api/auth/login', sameOrigin, async (req, res) => {
  if (!secret) throw fail(503, 'Authentication not configured');
  const input = parse(loginInput, req.body);
  const user = await Admin.findOne({ email: input.email.toLowerCase() });
  if (!user || !await bcrypt.compare(input.password, user.passwordHash)) throw fail(401, 'Invalid credentials');
  const token = jwt.sign({ sub: String(user._id), role: 'admin' }, secret, { expiresIn: '8h', algorithm: 'HS256' });
  const production = process.env.NODE_ENV === 'production';
  res.cookie('smilix_admin', token, { ...adminCookieOptions(production), maxAge: 8 * 3600_000 });
  res.json({ email: user.email });
});
app.post('/api/auth/logout', sameOrigin, (_req, res) => { res.clearCookie('smilix_admin', adminCookieOptions(config.production)); res.json({ ok: true }); });
app.get('/api/auth/me', admin, async (req, res) => {
  const token = jwt.verify(req.cookies.smilix_admin, secret!) as jwt.JwtPayload;
  const user = await Admin.findById(token.sub).select('email').lean();
  if (!user) throw fail(401, 'Unauthorized');
  res.json({ email: user.email });
});
app.use('/api/admin', noStore, admin);
app.get('/api/admin/notifications/status', async (_req,res)=>res.json(await notificationQueueStatus()));
app.get('/api/admin/dashboard', async (_req, res) => {
  const now = kolkataNow();
  const [total, pending, confirmed, completed, cancelled, today, recent, trend, upcoming] = await Promise.all([
    Appointment.countDocuments(), ...(['pending','confirmed','completed','cancelled'] as const).map(status => Appointment.countDocuments({ status })),
    Appointment.countDocuments({ date: now.date }), Appointment.find().sort({ createdAt: -1 }).limit(5).select('reference date time status treatment').populate('treatment', 'name').lean(),
    Appointment.aggregate([{ $match: { createdAt: { $gte: new Date(Date.now() - 7 * 86400000) } } }, { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: 'Asia/Kolkata' } }, count: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
    Appointment.find({ $or: [{ date: { $gt: now.date } }, { date: now.date, time: { $gte: now.time } }], status: { $in: ['pending','confirmed'] } }).sort({ date: 1, time: 1 }).limit(5).select('reference date time status').lean()
  ]);
  res.json({ total, pending, confirmed, completed, cancelled, today, recent, trend, upcoming });
});
app.get('/api/admin/appointments', async (req, res) => {
  const page = Math.max(1, Math.min(100000, Math.floor(Number(req.query.page)) || 1));
  const filter: Record<string, unknown> = {};
  if (['pending','confirmed','completed','cancelled'].includes(String(req.query.status))) filter.status = req.query.status;
  if (typeof req.query.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(req.query.date)) filter.date = req.query.date;
  if (safe(req.query.treatment)) filter.treatment = req.query.treatment;
  if (safe(req.query.doctor)) filter.doctor = req.query.doctor;
  if (typeof req.query.search === 'string' && req.query.search.trim()) {
    const escaped = req.query.search.trim().slice(0, 60).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [{ patientName: { $regex: escaped, $options: 'i' } }, { phone: { $regex: escaped } }, { reference: { $regex: escaped, $options: 'i' } }];
  }
  const total = await Appointment.countDocuments(filter);
  const pages = Math.max(1, Math.ceil(total / 20));
  const currentPage = Math.min(page, pages);
  const items = await Appointment.find(filter).sort({ date: -1, time: -1, _id: -1 }).skip((currentPage - 1) * 20).limit(20).populate('treatment', 'name').populate('doctor', 'name').lean();
  res.json({ items, total, page: currentPage, pages });
});
app.get('/api/admin/appointments/calendar', async (req, res) => {
  const month = String(req.query.month || '');
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw fail(400, 'Valid month required');
  const [year, number] = month.split('-').map(Number);
  const next = new Date(Date.UTC(year, number, 1)).toISOString().slice(0, 7) + '-01';
  const items = await Appointment.find({ date: { $gte: `${month}-01`, $lt: next }, status: { $ne: 'cancelled' } }).select('reference date time status -_id').sort({ date: 1, time: 1 }).lean();
  res.json({ month, items });
});
app.get('/api/admin/appointments/:id', async (req, res) => {
  if (!safe(req.params.id)) throw fail(404, 'Appointment not found');
  const item = await Appointment.findById(req.params.id).populate('treatment', 'name').populate('doctor', 'name').lean();
  if (!item) throw fail(404, 'Appointment not found');
  res.json(item);
});
app.post('/api/admin/appointments', sameOrigin, async (req, res) => {
  const input = parse(adminAppointmentInput, req.body);
  if (!(await schedule(input.date, input.doctor)).times.includes(input.time)) throw fail(400, 'Choose a future available slot');
  if (!await Treatment.exists({ _id: input.treatment, active: true })) throw fail(400, 'Treatment unavailable');
  if (input.doctor && !await Doctor.exists({ _id: input.doctor, ...doctorPublication })) throw fail(400, 'Doctor unavailable');
  const reference = `SMX-${kolkataNow().date.replaceAll('-', '')}-${randomBytes(6).toString('hex').toUpperCase()}`;
  const item = await Appointment.create({ ...input, reference, status: 'confirmed', history: [{ status: 'confirmed', at: new Date(), by: 'admin' }] });
  await AuditLog.create({ actor: 'admin', action: 'appointment:create', appointment: item._id });
  res.status(201).json(item);
});
app.patch('/api/admin/appointments/:id', sameOrigin, async (req, res) => {
  if (!safe(req.params.id)) throw fail(404, 'Appointment not found');
  const input = parse(z.object({ date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), time: z.string().regex(/^\d{2}:\d{2}$/) }), req.body);
  const item = await Appointment.findById(req.params.id);
  if (!item) throw fail(404, 'Appointment not found');
  if (!['pending','confirmed'].includes(item.status)) throw fail(409, 'Only active appointments can be rescheduled');
  if (!(await schedule(input.date, item.doctor?.toString())).times.includes(input.time)) throw fail(400, 'Choose a future available slot');
  item.date = input.date; item.time = input.time;
  item.history.push({ status: `rescheduled:${input.date}:${input.time}`, at: new Date(), by: 'admin' });
  await item.save();
  await AuditLog.create({ actor: 'admin', action: 'appointment:reschedule', appointment: item._id });
  res.json(item);
});
app.patch('/api/admin/appointments/:id/status', sameOrigin, async (req, res) => {
  if (!safe(req.params.id)) throw fail(404, 'Appointment not found');
  const status = req.body?.status;
  if (!['pending','confirmed','completed','cancelled'].includes(status)) throw fail(400, 'Invalid status');
  const item = await Appointment.findById(req.params.id);
  if (!item) throw fail(404, 'Appointment not found');
  const transitions: Record<string,string[]> = { pending: ['confirmed','cancelled'], confirmed: ['completed','cancelled'], completed: [], cancelled: [] };
  if (!transitions[item.status]?.includes(status)) throw fail(409, 'Invalid status transition');
  const now = kolkataNow();
  if (status === 'completed' && (item.date > now.date || item.date === now.date && item.time > now.time)) throw fail(400, 'Cannot complete a future appointment');
  const updated = await Appointment.findOneAndUpdate({ _id: item._id, status: item.status }, { $set: { status }, $push: { history: { status, at: new Date(), by: 'admin' } } }, { returnDocument: 'after', runValidators: true });
  if (!updated) throw fail(409, 'Appointment changed. Refresh and try again.');
  await AuditLog.create({ actor: 'admin', action: `status:${status}`, appointment: item._id });
  res.json(updated);
});
const localAsset = z.string().regex(/^(?:\/assets\/(?:models\/)?[A-Za-z0-9][A-Za-z0-9._-]{0,120}\.(?:png|jpe?g|webp)|\/api\/media\/[a-f\d]{24})$/i);
const optionalLocalAsset = localAsset.or(z.literal('')).optional();
const treatmentEdit = z.object({ slug: z.string().regex(/^[a-z0-9-]{3,80}$/), name: z.string().trim().min(2).max(100), summary: z.string().trim().min(10).max(400), description: z.string().trim().max(3000).optional(), suitability: z.string().trim().max(1500).optional(), limitations: z.string().trim().max(1500).optional(), alternatives: z.string().trim().max(1500).optional(), image: optionalLocalAsset, modelAsset: localAsset.or(z.literal('')).optional(), benefits: z.array(z.string().trim().max(200)).max(10).optional(), process: z.array(z.string().trim().max(200)).max(10).optional(), faqs: z.array(z.object({ question: z.string().trim().max(200), answer: z.string().trim().max(1000) })).max(20).optional(), active: z.boolean().optional() });
const httpsUrl = z.url().refine(value => {
  try { return new URL(value).protocol === 'https:'; }
  catch { return false; }
});
const optionalHttpsUrl = httpsUrl.or(z.literal('')).optional();
async function validateTreatmentModel(url?:string){if(!url?.startsWith('/api/media/'))return;const id=url.slice('/api/media/'.length);if(!safe(id)||!await MediaAsset.exists({_id:id,approved:true,mimeType:'model/gltf-binary'}))throw fail(400,'Select an approved GLB from the media library');}
const doctorEdit = z.object({ name: z.string().trim().min(2).max(100), role: z.string().trim().max(100).optional(), category: z.string().trim().max(100).optional(), qualification: z.string().trim().max(200).optional(), experience: z.string().trim().max(100).optional(), specialization: z.string().trim().max(150).optional(), biography: z.string().trim().max(3000).optional(), source: z.string().trim().max(300).optional(), availability: z.array(z.string().trim().max(100)).max(14).optional(), availableDays: z.array(z.number().int().min(0).max(6)).max(7).optional(), image: optionalHttpsUrl.or(localAsset).optional(), sample: z.boolean().optional(), approved: z.boolean().optional(), active: z.boolean().optional() });
async function validateDoctorImage(image?:string){if(!image?.startsWith('/api/media/'))return;const id=image.slice('/api/media/'.length);if(!safe(id)||!await MediaAsset.exists({_id:id,approved:true,mimeType:/^image\//}))throw fail(400,'Select an approved image from the media library');}
app.get('/api/admin/treatments', async (_req, res) => res.json(await Treatment.find().sort({ name: 1 }).lean()));
app.post('/api/admin/treatments', sameOrigin, async (req, res) => { const input=parse(treatmentEdit,req.body); await validateTreatmentModel(input.modelAsset); await validateDoctorImage(input.image); res.status(201).json(await Treatment.create(input)); });
app.patch('/api/admin/treatments/:id', sameOrigin, async (req, res) => {
  if (!safe(req.params.id)) throw fail(404, 'Treatment not found');
  const changes = parse(treatmentEdit.partial(), req.body);
  await validateTreatmentModel(changes.modelAsset); await validateDoctorImage(changes.image);
  const item = await Treatment.findByIdAndUpdate(req.params.id, changes, { returnDocument: 'after', runValidators: true });
  if (!item) throw fail(404, 'Treatment not found'); res.json(item);
});
app.delete('/api/admin/treatments/:id', sameOrigin, async (req, res) => {
  if (!safe(req.params.id)) throw fail(404, 'Treatment not found');
  if (await Appointment.exists({ treatment: req.params.id })) throw fail(409, 'Treatment is referenced by appointment history; deactivate it instead');
  const item = await Treatment.findByIdAndDelete(req.params.id);
  if (!item) throw fail(404, 'Treatment not found');
  res.json({ ok: true });
});
app.get('/api/admin/doctors', async (_req, res) => res.json(await Doctor.find().sort({ name: 1 }).lean()));
app.post('/api/admin/doctors', sameOrigin, async (req, res) => { const input=parse(doctorEdit, req.body); await validateDoctorImage(input.image); res.status(201).json(await Doctor.create(input)); });
app.patch('/api/admin/doctors/:id', sameOrigin, async (req, res) => {
  if (!safe(req.params.id)) throw fail(404, 'Doctor not found');
  const changes=parse(doctorEdit.partial(), req.body); await validateDoctorImage(changes.image);
  const item = await Doctor.findByIdAndUpdate(req.params.id, changes, { returnDocument: 'after', runValidators: true });
  if (!item) throw fail(404, 'Doctor not found'); res.json(item);
});
app.delete('/api/admin/doctors/:id', sameOrigin, async (req, res) => {
  if (!safe(req.params.id)) throw fail(404, 'Doctor not found');
  if (await Appointment.exists({ doctor: req.params.id })) throw fail(409, 'Doctor is referenced by appointment history; deactivate the profile instead');
  const item = await Doctor.findByIdAndDelete(req.params.id);
  if (!item) throw fail(404, 'Doctor not found');
  res.json({ ok: true });
});
const googleMapsUrl = z.string().url().max(1000).refine(value => {
  try { const url = new URL(value); return url.protocol === 'https:' && ['maps.google.com','google.com','www.google.com','maps.app.goo.gl','goo.gl'].includes(url.hostname) && (url.hostname.includes('google.com') ? (url.pathname === '/' || url.pathname.startsWith('/maps')) : true); } catch { return false; }
}, 'Use an HTTPS Google Maps URL');
const whatsappUrl = z.string().url().max(500).refine(value => {
  try { const url = new URL(value); return url.protocol === 'https:' && (url.hostname === 'wa.me' || url.hostname === 'api.whatsapp.com'); } catch { return false; }
}, 'Use a wa.me or api.whatsapp.com link');
const socialUrl=z.string().url().max(500).refine(value=>{try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password}catch{return false}},'Use an HTTPS social profile URL').or(z.literal('')).optional();
const settingsEdit = z.object({
  facebookUrl:socialUrl,instagramUrl:socialUrl,youtubeUrl:socialUrl,
  displayedEmail: z.email().or(z.literal('')).optional(), tagline: z.string().trim().max(150).optional(), timezone: z.literal('Asia/Kolkata').or(z.literal('')).optional(),
  screenshotAddress: z.string().trim().max(500).optional(), draftDisplayedEmail: z.email().or(z.literal('')).optional(), draftTagline: z.string().trim().max(150).optional(), draftTimezone: z.literal('Asia/Kolkata').or(z.literal('')).optional(), contentSource: z.string().trim().max(300).optional(),
  address: z.string().trim().max(300).optional(), phone: z.string().trim().max(30).optional(), email: z.email().or(z.literal('')).optional(), whatsapp: whatsappUrl.or(z.literal('')).optional(),
  openingHours: z.string().trim().max(300).optional(), emergencyInstructions: z.string().trim().max(1000).optional(), mapUrl: googleMapsUrl.or(z.literal('')).optional(), source: z.preprocess(value => value === '' ? undefined : value, z.string().url().max(500).optional()),
  draftAddress: z.string().trim().max(300).optional(), draftPhone: z.string().trim().max(30).optional(), draftEmail: z.email().or(z.literal('')).optional(), draftWhatsapp: whatsappUrl.or(z.literal('')).optional(),
  draftOpeningHours: z.string().trim().max(300).optional(), draftEmergencyInstructions: z.string().trim().max(1000).optional(), draftMapUrl: googleMapsUrl.or(z.literal('')).optional(), draftSource: z.preprocess(value => value === '' ? undefined : value, z.string().url().max(500).optional()), draftReviewNotes: z.array(z.string().trim().max(250)).max(10).optional(),
  availableDays: z.array(z.number().int().min(0).max(6)).max(7).optional(), slots: z.array(z.string().regex(/^\d{2}:\d{2}$/)).max(48).optional(), approved: z.boolean().optional()
});
app.get('/api/admin/clinic-settings', async (_req, res) => res.json(await ClinicSettings.findOne({ key: 'clinic' }).lean() || {}));
app.patch('/api/admin/clinic-settings', sameOrigin, async (req, res) => {
  const input = parse(settingsEdit, req.body);
  // Saving contact details must not turn an unset booking schedule into empty
  // arrays. Return the stored shape so the editor also preserves unset fields.
  const item = await ClinicSettings.findOneAndUpdate({ key: 'clinic' }, {
    $set: input, $setOnInsert: input.approved === undefined ? { approved: false } : {}
  }, { upsert: true, returnDocument: 'after', runValidators: true, setDefaultsOnInsert: false }).lean();
  res.json(item);
});
const siteSettingsEdit = z.object({ heroImage: optionalLocalAsset, mobileHeroImage: optionalLocalAsset, seoTitle: z.string().trim().max(100).optional(), seoDescription: z.string().trim().max(300).optional(), mission: z.string().trim().max(1000).optional(), vision: z.string().trim().max(1000).optional(), approved: z.boolean().optional() });
app.get('/api/admin/site-settings', async (_req, res) => res.json(await SiteSettings.findOne({ key: 'site' }).lean() || {}));
app.patch('/api/admin/site-settings', sameOrigin, async (req, res) => {const input=parse(siteSettingsEdit,req.body);await validateDoctorImage(input.heroImage);await validateDoctorImage(input.mobileHeroImage);res.json(await SiteSettings.findOneAndUpdate({key:'site'},{$set:input},{upsert:true,returnDocument:'after',runValidators:true}));});
const contentEdit = z.object({
  key: z.string().regex(/^[a-z0-9-]{3,100}$/), kind: z.enum(['leadership','journey','video']),
  title: z.string().trim().min(2).max(150), role: z.string().trim().max(150).optional(), category: z.string().trim().max(100).optional(),
  description: z.string().trim().max(2000).optional(), image: optionalLocalAsset, alt: z.string().trim().max(200).optional(),
  videoUrl: z.string().refine(value=>!value||validVideoUrl(value),'Use an HTTPS MP4 or valid YouTube/Vimeo video URL').optional(),
  order: z.number().int().min(0).max(1000), approved: z.boolean(), thumbnailApproved: z.boolean(), source: z.string().trim().max(300).optional()
});
async function validateContent(input: z.infer<typeof contentEdit>) {
  await validateDoctorImage(input.image);
  if(input.approved && input.kind==='video' && (!input.videoUrl || !input.image || !input.thumbnailApproved)) throw fail(400,'Publishing a video requires a valid video source and an approved thumbnail');
  if(input.approved && input.image && !input.alt) throw fail(400,'Add accessible alt text before publishing');
}
app.get('/api/site-content', async (_req,res)=>{const items=await SiteContent.find(config.demo?{$or:[{approved:true},{kind:'journey',seedBatch:DEMO_BATCH}]}:{approved:true}).select('-source -__v').sort({order:1}).lean();const allowed=await Promise.all(items.map(async item=>{if(item.kind!=='video')return true;if(!validVideoUrl(item.videoUrl)||!item.thumbnailApproved||!item.image||!item.alt)return false;return item.image.startsWith('/api/media/')?safe(item.image.slice('/api/media/'.length))&&!!await MediaAsset.exists({_id:item.image.slice('/api/media/'.length),approved:true,mimeType:/^image\//}):item.image.startsWith('/assets/')}));res.json(items.filter((_,index)=>allowed[index]))});
app.get('/api/admin/site-content', async (_req,res)=>res.json(await SiteContent.find().sort({kind:1,order:1}).lean()));
app.post('/api/admin/site-content',sameOrigin,async(req,res)=>{const input=parse(contentEdit,req.body);await validateContent(input);res.status(201).json(await SiteContent.create(input))});
app.patch('/api/admin/site-content/:id',sameOrigin,async(req,res)=>{if(!safe(req.params.id))throw fail(404,'Content not found');const input=parse(contentEdit,req.body);await validateContent(input);const item=await SiteContent.findByIdAndUpdate(req.params.id,input,{returnDocument:'after',runValidators:true});if(!item)throw fail(404,'Content not found');res.json(item)});
app.delete('/api/admin/site-content/:id',sameOrigin,async(req,res)=>{if(!safe(req.params.id))throw fail(404,'Content not found');if(!await SiteContent.findByIdAndDelete(req.params.id))throw fail(404,'Content not found');res.json({ok:true})});
app.get('/api/admin/contact', async (req,res)=>{
  if(req.query.page===undefined)return res.json(await ContactEnquiry.find().sort({createdAt:-1,_id:-1}).limit(100).lean());
  const page=Math.max(1,Math.floor(Number(req.query.page))||1),search=String(req.query.search||'').trim().slice(0,100).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const filter=search?{$or:[{name:{$regex:search,$options:'i'}},{email:{$regex:search,$options:'i'}},{phone:{$regex:search}}]}:{};
  const total=await ContactEnquiry.countDocuments(filter),pages=Math.max(1,Math.ceil(total/10)),currentPage=Math.min(page,pages);
  const items=await ContactEnquiry.find(filter).sort({createdAt:-1,_id:-1}).skip((currentPage-1)*10).limit(10).select('name createdAt').lean();
  res.json({items,total,pages,page:currentPage});
});
app.get('/api/admin/contact/:id',async(req,res)=>{if(!safe(req.params.id))throw fail(404,'Enquiry not found');const item=await ContactEnquiry.findById(req.params.id).lean();if(!item)throw fail(404,'Enquiry not found');res.json(item)});
app.delete('/api/admin/contact/:id', sameOrigin, async (req, res) => {
  if (!safe(req.params.id)) throw fail(404, 'Enquiry not found');
  const item = await ContactEnquiry.findByIdAndDelete(req.params.id);
  if (!item) throw fail(404, 'Enquiry not found');
  res.json({ ok: true });
});
const mediaRoot = path.resolve(process.env.MEDIA_DIR || 'data/media');
const mediaTypes = new Map([['image/jpeg',{ extension:'jpg', mime:'image/jpeg' }],['image/png',{ extension:'png', mime:'image/png' }],['image/webp',{ extension:'webp', mime:'image/webp' }],['model/gltf-binary',{ extension:'glb', mime:'model/gltf-binary' }],['application/octet-stream',{ extension:'glb', mime:'model/gltf-binary' }]]);
function validMedia(bytes: Buffer, mime: string) {
  if (mime === 'image/jpeg') return bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (mime === 'image/png') return bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
  if (mime === 'image/webp') return bytes.toString('ascii',0,4) === 'RIFF' && bytes.toString('ascii',8,12) === 'WEBP';
  return (mime === 'model/gltf-binary' || mime === 'application/octet-stream') && bytes.toString('ascii',0,4) === 'glTF' && bytes.readUInt32LE(4) === 2;
}
const mediaBinary = express.raw({ type: ['image/jpeg','image/png','image/webp','model/gltf-binary','application/octet-stream'], limit: '8mb' });
function cloudinaryUpload(bytes: Buffer, resourceType: 'image'|'raw', publicId: string, format: string) {
  return new Promise<import('cloudinary').UploadApiResponse>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({
      resource_type: resourceType, type: 'authenticated', public_id: publicId,
      ...(resourceType === 'raw' ? { format } : {}),
      overwrite: false, unique_filename: false, use_filename: false
    }, (error, result) => error || !result ? reject(error || new Error('Cloudinary upload failed')) : resolve(result));
    stream.end(bytes);
  });
}
function cloudinaryPreview(asset: { providerId?: string | null; providerResourceType?: string | null; providerFormat?: string | null }) {
  if (!asset.providerId || !asset.providerResourceType) throw fail(502, 'Cloudinary media metadata is incomplete');
  return cloudinary.utils.private_download_url(asset.providerId, asset.providerFormat || '', {
    resource_type: asset.providerResourceType as 'image'|'raw', type: 'authenticated', expires_at: Math.floor(Date.now() / 1000) + 120
  });
}
async function readCloudinaryAsset(url: string, expectedSize: number) {
  let upstream: globalThis.Response;
  try { upstream = await fetch(url, { signal: AbortSignal.timeout(15_000) }); }
  catch { throw fail(502, 'Media provider is temporarily unavailable'); }
  if (!upstream.ok) throw fail(502, 'Media provider could not deliver this asset');
  const bytes = Buffer.from(await upstream.arrayBuffer());
  if (bytes.length > 8 * 1024 * 1024 || (expectedSize > 0 && bytes.length !== expectedSize)) throw fail(502, 'Media provider returned an invalid asset');
  return { bytes, contentType: upstream.headers.get('content-type') };
}
app.get('/api/admin/media/:id/preview', async (req, res) => {
  if (!safe(req.params.id)) throw fail(404, 'Media not found');
  const asset = await MediaAsset.findById(req.params.id).lean(); if (!asset) throw fail(404, 'Media not found');
  if (asset.provider === 'cloudinary') { const file = await readCloudinaryAsset(cloudinaryPreview(asset), asset.size); res.setHeader('Cross-Origin-Resource-Policy','cross-origin'); res.setHeader('Cache-Control','private, no-store'); res.setHeader('X-Content-Type-Options','nosniff'); return res.type(file.contentType || asset.mimeType).send(file.bytes); }
  const bytes = await readFile(path.join(mediaRoot, asset.fileName));
  res.setHeader('Cache-Control','private, no-store'); res.setHeader('X-Content-Type-Options','nosniff'); res.setHeader('Cross-Origin-Resource-Policy','cross-origin'); res.type(asset.mimeType).send(bytes);
});
app.get('/api/media/:id', async (req, res) => {
  if (!safe(req.params.id)) throw fail(404, 'Media not found');
  const asset = await MediaAsset.findOne({ _id: req.params.id, approved: true }).lean();
  if (!asset) throw fail(404, 'Media not found');
  if (asset.provider === 'cloudinary') {
    if (!asset.providerId || !asset.providerResourceType) throw fail(502, 'Cloudinary media metadata is incomplete');
    const optimized = asset.providerResourceType === 'image'
      ? cloudinary.url(asset.providerId, { resource_type: 'image', type: 'authenticated', secure: true, sign_url: true, quality: 'auto', fetch_format: 'auto' })
      : cloudinaryPreview(asset);
    const file = await readCloudinaryAsset(optimized, asset.providerResourceType === 'image' ? 0 : asset.size);
    res.setHeader('Cache-Control','private, no-store'); res.setHeader('Cross-Origin-Resource-Policy','cross-origin'); res.setHeader('X-Content-Type-Options','nosniff');
    return res.type(file.contentType || asset.mimeType).send(file.bytes);
  }
  const bytes = await readFile(path.join(mediaRoot, asset.fileName));
  res.setHeader('Cache-Control','private, no-store'); res.setHeader('X-Content-Type-Options','nosniff'); res.setHeader('Cross-Origin-Resource-Policy','cross-origin');
  res.type(asset.mimeType).send(bytes);
});
app.get('/api/admin/media', async (_req, res) => res.json(await MediaAsset.find().sort({ createdAt: -1 }).lean()));
app.post('/api/admin/media', sameOrigin, mediaUploadLimit, mediaBinary, async (req, res) => {
  if (!Buffer.isBuffer(req.body) || req.body.length < 12) throw fail(400, 'Upload an image or GLB model');
  const mime = String(req.headers['content-type'] || '').split(';')[0].toLowerCase();
  const type = mediaTypes.get(mime);
  if (!type || !validMedia(req.body,mime)) throw fail(400, 'File content does not match a supported image or GLB format');
  let incomingName=String(req.headers['x-file-name']||'asset'); try{incomingName=decodeURIComponent(incomingName)}catch{}
  const originalName = incomingName.replace(/[\\/\x00-\x1f\x7f]/g,'_').slice(0,120) || 'asset';
  const altText = String(req.headers['x-asset-alt'] || '').trim().slice(0,200);
  const fileName = `${randomUUID()}.${type.extension}`;
  if (mediaProvider === 'cloudinary') {
    const resourceType = type.mime.startsWith('image/') ? 'image' : 'raw';
    const providerId = `${cloudinaryFolder}/${randomUUID()}`;
    let uploaded: import('cloudinary').UploadApiResponse;
    try { uploaded = await cloudinaryUpload(req.body, resourceType, providerId, type.extension); }
    catch { throw fail(502, 'Media provider is temporarily unavailable'); }
    try {
      const item = await MediaAsset.create({ originalName, mimeType:type.mime, size:req.body.length, altText, approved:false, provider:'cloudinary', providerId:uploaded.public_id, providerResourceType:resourceType, providerFormat:uploaded.format || type.extension });
      return res.status(201).json(item);
    } catch(error) {
      await cloudinary.uploader.destroy(uploaded.public_id, { resource_type:resourceType, type:'authenticated', invalidate:true }).catch(()=>{});
      throw error;
    }
  }
  await mkdir(mediaRoot,{recursive:true}); await writeFile(path.join(mediaRoot,fileName),req.body,{flag:'wx'});
  try {
    const item = await MediaAsset.create({ fileName, originalName, mimeType:type.mime, size:req.body.length, altText, approved:false, provider:'local' });
    res.status(201).json(item);
  } catch(error) { await unlink(path.join(mediaRoot,fileName)).catch(()=>{}); throw error; }
});
app.patch('/api/admin/media/:id', sameOrigin, async (req, res) => {
  if (!safe(req.params.id)) throw fail(404, 'Media not found');
  const input = parse(z.object({ altText:z.string().trim().max(200).optional(), approved:z.boolean().optional() }),req.body);
  const item = await MediaAsset.findByIdAndUpdate(req.params.id,input,{returnDocument:'after',runValidators:true});
  if (!item) throw fail(404, 'Media not found'); res.json(item);
});
app.delete('/api/admin/media/:id', sameOrigin, async (req, res) => {
  if (!safe(req.params.id)) throw fail(404, 'Media not found');
  const item = await MediaAsset.findById(req.params.id); if (!item) throw fail(404, 'Media not found');
  const url = `/api/media/${item.id}`;
  if (await Treatment.exists({ $or:[{image:url},{modelAsset:url}] }) || await Doctor.exists({image:url}) || await Gallery.exists({ image:url }) || await SiteContent.exists({image:url}) || await SiteSettings.exists({ $or:[{heroImage:url},{mobileHeroImage:url}] })) throw fail(409, 'Media is still referenced by published or draft content');
  if (item.provider === 'cloudinary' && item.providerId && item.providerResourceType) {
    await cloudinary.uploader.destroy(item.providerId, { resource_type:item.providerResourceType, type:'authenticated', invalidate:true });
  }
  await item.deleteOne(); if (item.provider !== 'cloudinary' && item.fileName) await unlink(path.join(mediaRoot,item.fileName)).catch(()=>{}); res.json({ok:true});
});
const galleryEdit = z.object({ title: z.string().trim().min(2).max(150), category: z.string().trim().min(2).max(80), image: httpsUrl.or(localAsset), approved: z.boolean().optional() });
app.get('/api/admin/gallery', async (_req, res) => res.json(await Gallery.find().lean()));
app.post('/api/admin/gallery', sameOrigin, async (req, res) => {const input=parse(galleryEdit,req.body);await validateDoctorImage(input.image);res.status(201).json(await Gallery.create(input));});
app.patch('/api/admin/gallery/:id', sameOrigin, async (req, res) => {
  if (!safe(req.params.id)) throw fail(404, 'Image not found');
  const input=parse(galleryEdit.partial(),req.body);await validateDoctorImage(input.image);
  const item = await Gallery.findByIdAndUpdate(req.params.id, input, { returnDocument: 'after', runValidators: true });
  if (!item) throw fail(404, 'Image not found'); res.json(item);
});
app.delete('/api/admin/gallery/:id', sameOrigin, async (req, res) => {
  if (!safe(req.params.id)) throw fail(404, 'Image not found');
  const item = await Gallery.findByIdAndDelete(req.params.id);
  if (!item) throw fail(404, 'Image not found');
  res.json({ ok: true });
});
const testimonialEdit = z.object({ quote: z.string().trim().max(500).optional(), attribution: z.string().trim().max(100).optional(), verified: z.boolean().optional(), active: z.boolean().optional(), permissionToPublish: z.boolean().optional(), provenance: z.string().trim().max(200).optional(), consentDate:z.string().regex(/^\d{4}-\d{2}-\d{2}$/).or(z.literal('')).optional(), withdrawn: z.boolean().optional() });
function validateTestimonialPublication(input: Parameters<typeof testimonialPublishable>[0]) {
  if(input.active===true&&input.verified===true&&input.withdrawn!==true&&!testimonialPublishable({...input,withdrawn:input.withdrawn??false}))throw fail(400,'Publishing requires editorial approval, confirmed consent, a valid consent date, quote, attribution and private source reference');
}
app.get('/api/admin/testimonials', async (_req, res) => res.json(await Testimonial.find().lean()));
app.post('/api/admin/testimonials', sameOrigin, async (req, res) => { const input = parse(testimonialEdit, req.body); if(input.withdrawn){input.active=false;input.permissionToPublish=false} validateTestimonialPublication(input); res.status(201).json(await Testimonial.create(input)); });
app.patch('/api/admin/testimonials/:id', sameOrigin, async (req, res) => {
  if (!safe(req.params.id)) throw fail(404, 'Testimonial not found');
  const changes = parse(testimonialEdit.partial(), req.body);
  if(changes.withdrawn){changes.active=false;changes.permissionToPublish=false}
  const current = await Testimonial.findById(req.params.id).lean();
  if (!current) throw fail(404, 'Testimonial not found');
  validateTestimonialPublication({ ...current, ...changes });
  const item = await Testimonial.findByIdAndUpdate(req.params.id, changes, { returnDocument: 'after', runValidators: true });
  if (!item) throw fail(404, 'Testimonial not found'); res.json(item);
});
app.delete('/api/admin/testimonials/:id', sameOrigin, async (req, res) => {
  if (!safe(req.params.id)) throw fail(404, 'Testimonial not found');
  const item = await Testimonial.findByIdAndDelete(req.params.id);
  if (!item) throw fail(404, 'Testimonial not found');
  res.json({ ok: true });
});
app.use((_req, _res, next) => next(fail(404, 'Not found')));
app.use((error: Error & { status?: number; code?: number }, _req: Request, res: Response, _next: NextFunction) => {
  if ((error as Error & {type?:string}).type === 'entity.parse.failed') return res.status(400).json({error:'Invalid JSON input'});
  if (error.code === 11000) return res.status(409).json({ error: _req.path.includes('/site-content') ? 'A content entry with this key already exists' : 'This appointment slot is already reserved' });
  const status = error.status && error.status >= 400 && error.status < 600 ? error.status : 500;
  res.status(status).json({ error: status === 500 ? 'Internal server error' : error.message });
});

const {uri} = config;
// Keep index creation ordered so the legacy sparse compound media index is
// removed before the replacement partial index is built. The API does not
// listen until every declared index is ready.
mongoose.set('autoIndex', false);
try {
  await mongoose.connect(uri, {serverSelectionTimeoutMS:10000});
} catch {
  console.error(uri.startsWith('mongodb+srv:')
    ? 'API startup failed: MongoDB Atlas connection could not be established. Check Atlas network access, cluster availability and TLS/network connectivity. For local development, run npm run dev from the repository root.'
    : 'API startup failed: MongoDB connection could not be established. Confirm the local MongoDB service is running and MONGODB_URI is correct.');
  process.exit(1);
}
try {
if(config.production)await assertProductionDataClean();
// An empty Atlas staging DB has no media namespace yet. Ensure the collection
// exists before inspecting legacy indexes; this never inserts/publishes data.
await MediaAsset.createCollection();
const mediaIndexes = await MediaAsset.collection.indexes();
const legacyMediaIndex = mediaIndexes.find(index => index.name === 'provider_1_providerId_1'
  && index.sparse === true
  && index.unique === true
  && !index.partialFilterExpression);
if (legacyMediaIndex?.name) await MediaAsset.collection.dropIndex(legacyMediaIndex.name);
await Promise.all([
  SiteContent.createIndexes(), Admin.createIndexes(), Appointment.createIndexes(), AuditLog.createIndexes(),
  ClinicSettings.createIndexes(), ContactEnquiry.createIndexes(), Doctor.createIndexes(),
  Gallery.createIndexes(), MediaAsset.createIndexes(), SiteSettings.createIndexes(),
  Testimonial.createIndexes(), Treatment.createIndexes(), AppointmentSlot.createIndexes()
]); } catch(error) { console.error(error instanceof Error&&error.message.startsWith('Production startup refused:')?error.message:'API startup failed: database indexes could not be initialized. Review the migration procedure.'); process.exit(1); }
app.listen(config.port, config.demo?'127.0.0.1':'0.0.0.0', () => console.log('Smilix API ready'));

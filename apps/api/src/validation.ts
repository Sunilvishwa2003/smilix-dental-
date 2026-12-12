import { z } from 'zod';

const appointmentFields = z.object({
  patientName: z.string().trim().min(2).max(100),
  phone: z.string().trim().regex(/^\+?[0-9\s-]{10,16}$/),
  email: z.email().max(254),
  treatment: z.string().regex(/^[a-f\d]{24}$/i),
  doctor: z.string().regex(/^[a-f\d]{24}$/i).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  message: z.string().trim().max(1000).optional(),
});
export const appointmentInput = appointmentFields.extend({ privacyConsent: z.literal(true) });
export const adminAppointmentInput = appointmentFields;
export const contactInput = z.object({ name: z.string().trim().min(2).max(100), email: z.email().max(254), phone: z.string().trim().max(20).optional(), message: z.string().trim().min(5).max(2000) });
export const loginInput = z.object({ email: z.email(), password: z.string().min(1) });
export const slots = ['09:00','09:30','10:00','10:30','11:00','11:30','12:00','12:30','14:00','14:30','15:00','15:30','16:00','16:30','17:00','17:30'];
export function kolkataNow() {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
  const get = (type: string) => parts.find(part => part.type === type)?.value ?? '';
  return { date: `${get('year')}-${get('month')}-${get('day')}`, time: `${get('hour')}:${get('minute')}` };
}
export function validSlot(date: string, time: string, allowedSlots = slots) {
  const parsed = new Date(`${date}T00:00:00Z`);
  const now = kolkataNow();
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === date && allowedSlots.includes(time) && (date > now.date || date === now.date && time > now.time);
}

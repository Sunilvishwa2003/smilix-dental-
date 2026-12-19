import { z } from 'zod';

const appointmentFields = z.object({
  patientName: z.string().trim().min(2).max(100),
  phone: z.string().trim().regex(/^\+?(?=(?:[ -]*\d){10,16}[ -]*$)[0-9 -]{10,16}$/),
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
export const adminPasswordResetInput = z.object({ email: z.email().max(254), password: z.string().min(16).max(72), token: z.string().min(32).max(256) });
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

export function testimonialPublishable(input:{quote?:string|null;attribution?:string|null;verified?:boolean;active?:boolean;permissionToPublish?:boolean;provenance?:string|null;consentDate?:string|null;withdrawn?:boolean},today=kolkataNow().date){
  const date=input.consentDate||'';
  const parsed=new Date(`${date}T00:00:00Z`);
  return input.active===true&&input.verified===true&&input.permissionToPublish===true&&input.withdrawn===false&&(input.quote||'').trim().length>=10&&(input.attribution||'').trim().length>=2&&!!(input.provenance||'').trim()&&/^\d{4}-\d{2}-\d{2}$/.test(date)&&!Number.isNaN(parsed.valueOf())&&parsed.toISOString().slice(0,10)===date&&date<=today;
}

export function validVideoUrl(value?:string|null){try{if(!value||value.length>2000)return false;const u=new URL(value);if(u.protocol!=='https:'||u.username||u.password)return false;if(/\.mp4$/i.test(u.pathname))return true;const id=/^[A-Za-z0-9_-]{11}$/;if(u.hostname==='youtu.be')return id.test(u.pathname.slice(1));if(['youtube.com','www.youtube.com'].includes(u.hostname))return u.pathname==='/watch'?id.test(u.searchParams.get('v')||''):/^\/(embed|shorts)\/[A-Za-z0-9_-]{11}$/.test(u.pathname);return ['vimeo.com','www.vimeo.com'].includes(u.hostname)&&/^\/\d+$/.test(u.pathname)}catch{return false}}

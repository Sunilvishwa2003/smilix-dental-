import nodemailer from 'nodemailer';
import type {SmtpConfig} from './config.js';
export type BookingReceipt={reference:string;email:string;date:string;time:string};
export function bookingMessage(booking:BookingReceipt,from:string){
  if(!/^SMX-\d{8}-[A-F0-9]{12}$/.test(booking.reference)||!/^\d{4}-\d{2}-\d{2}$/.test(booking.date)||!/^\d{2}:\d{2}$/.test(booking.time)||!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(booking.email)||/[\r\n]/.test(from))throw new Error('Invalid booking notification input');
  const instant=new Date(`${booking.date}T${booking.time}:00+05:30`);
  if(Number.isNaN(instant.valueOf())||new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(instant)!==booking.date)throw new Error('Invalid appointment date');
  const readable=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'long',timeStyle:'short'}).format(instant);
  return {from,to:booking.email,subject:`Smilix appointment request ${booking.reference}`,text:`We received your appointment request.\n\nReference: ${booking.reference}\nRequested appointment: ${booking.date} at ${booking.time} (Asia/Kolkata, UTC+05:30)\nLocal date and time: ${readable}\nRequest status when submitted: Pending clinic confirmation.\n\nThis is a request receipt, not a confirmed appointment. Any later clinic confirmation or cancellation takes precedence. Save your reference and contact the clinic about changes. Do not create another booking if an email is delayed.`,messageId:`<smilix-${booking.reference}@${from.split('@').at(-1)}>`,disableFileAccess:true,disableUrlAccess:true};
}
export async function sendAcknowledgement(booking:BookingReceipt,config:SmtpConfig){
  const transport=nodemailer.createTransport({host:config.host,port:config.port,secure:config.port===465,requireTLS:!config.insecureLocal,auth:{user:config.user,pass:config.password},connectionTimeout:5000,greetingTimeout:5000,socketTimeout:10000,dnsTimeout:5000,logger:false,debug:false,disableFileAccess:true,disableUrlAccess:true});
  try{const info=await transport.sendMail({...bookingMessage(booking,config.from),signal:AbortSignal.timeout(45000)});
    const accepted=info.accepted.some(x=>x.toLowerCase()===booking.email.toLowerCase());
    if(!accepted)throw new Error('Recipient not accepted');
    return 'provider-accepted' as const;
  }finally{try{transport.close()}catch{/* Connection cleanup cannot reverse known SMTP acceptance. */}}
}

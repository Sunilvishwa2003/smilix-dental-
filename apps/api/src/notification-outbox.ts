import {randomUUID} from 'node:crypto';
import {Appointment} from './models.js';
import {sendAcknowledgement} from './notifications.js';
import type {SmtpConfig} from './config.js';
export const MAX_ATTEMPTS=3,LEASE_MS=120000;
// Only definite negative replies / pre-connection failures can be retried.
// ECONNECTION/CONN alone can also occur after DATA: never assume it is safe.
export function failureOutcome(error:unknown,smtpAccepted=false){
 if(smtpAccepted)return 'unverified' as const;
 const e=(error??{}) as {responseCode?:number;code?:string;originalCode?:string};
 if(e.responseCode&&e.responseCode>=400&&e.responseCode<500)return 'retry' as const;
 if(e.responseCode&&e.responseCode>=500&&e.responseCode<600)return 'permanent-failure' as const;
 if(e.code==='EDNS'||e.code==='ECONNREFUSED'||e.originalCode==='ECONNREFUSED')return 'retry' as const;
 return 'unverified' as const;
}
export async function recoverExpiredClaims(now=new Date()){
 // Sending might already have reached the SMTP server. Surface it, never resend.
 const interrupted=await Appointment.updateMany({'acknowledgement.status':'sending',$or:[{'acknowledgement.leaseUntil':{$lte:now}},{'acknowledgement.leaseUntil':{$exists:false}}]},{$set:{'acknowledgement.status':'unverified','acknowledgement.lastOutcome':'interrupted-or-expired','acknowledgement.finishedAt':now}});
 if(interrupted.modifiedCount)console.error('Interrupted notification sends require private queue review; no automatic resend.');
 await Appointment.updateMany({'acknowledgement.status':{$in:['queued','retry','preparing']},'acknowledgement.attempts':{$gte:MAX_ATTEMPTS},$or:[{'acknowledgement.leaseUntil':{$lte:now}},{'acknowledgement.leaseUntil':{$exists:false}}]},{$set:{'acknowledgement.status':'exhausted','acknowledgement.lastOutcome':'attempt-limit','acknowledgement.finishedAt':now},$unset:{'acknowledgement.leaseToken':1,'acknowledgement.leaseUntil':1}});
}
export async function processNextAcknowledgement(config:SmtpConfig,{retryBaseMs=30000}={}){
 const now=new Date(),token=randomUUID();await recoverExpiredClaims(now);
 const job=await Appointment.findOneAndUpdate({$and:[{$or:[{'acknowledgement.status':{$in:['queued','retry']},$or:[{'acknowledgement.nextAttemptAt':{$lte:now}},{'acknowledgement.nextAttemptAt':{$exists:false}}]},{'acknowledgement.status':'preparing',$or:[{'acknowledgement.leaseUntil':{$lte:now}},{'acknowledgement.leaseUntil':{$exists:false}}]}]},{$or:[{'acknowledgement.attempts':{$lt:MAX_ATTEMPTS}},{'acknowledgement.attempts':{$exists:false}}]}]},{$set:{'acknowledgement.status':'preparing','acknowledgement.leaseToken':token,'acknowledgement.leaseUntil':new Date(now.valueOf()+LEASE_MS),'acknowledgement.attemptedAt':now},$inc:{'acknowledgement.attempts':1}},{returnDocument:'after',sort:{'acknowledgement.nextAttemptAt':1,_id:1},projection:'reference email date time acknowledgement'});
 if(!job)return false;
 // Fencing prevents an expired preparer from starting external work.
 const started=await Appointment.updateOne({_id:job._id,'acknowledgement.status':'preparing','acknowledgement.leaseToken':token,'acknowledgement.leaseUntil':{$gt:new Date()}},{$set:{'acknowledgement.status':'sending'}});
 if(!started.modifiedCount)return true;
 const fence={_id:job._id,'acknowledgement.leaseToken':token,'acknowledgement.status':{$in:['sending','unverified'] as const}};
 let smtpAccepted=false;
 try{
  await sendAcknowledgement({reference:job.reference,email:job.email,date:job.date,time:job.time},config);
  smtpAccepted=true;
  await Appointment.updateOne(fence,{$set:{'acknowledgement.status':'provider-accepted','acknowledgement.lastOutcome':'smtp-accepted','acknowledgement.finishedAt':new Date()},$unset:{'acknowledgement.leaseToken':1,'acknowledgement.leaseUntil':1,'acknowledgement.nextAttemptAt':1}});
 }catch(error){
  const outcome=failureOutcome(error,smtpAccepted),attempt=job.acknowledgement?.attempts||1;
  const state=outcome==='retry'&&attempt>=MAX_ATTEMPTS?'exhausted':outcome;
  await Appointment.updateOne(fence,{$set:{'acknowledgement.status':state,'acknowledgement.lastOutcome':state,'acknowledgement.finishedAt':new Date(),...(state==='retry'?{'acknowledgement.nextAttemptAt':new Date(Date.now()+retryBaseMs*2**(attempt-1))}:{})},$unset:{'acknowledgement.leaseToken':1,'acknowledgement.leaseUntil':1,...(state!=='retry'?{'acknowledgement.nextAttemptAt':1}:{})}});
  console.error('Booking notification attempt did not record SMTP acceptance; inspect the protected queue status. Appointment retained.');
 }
 return true;
}
export async function notificationQueueStatus(){
 const now=new Date(),counts=await Appointment.aggregate([{$match:{'acknowledgement.status':{$exists:true}}},{$group:{_id:'$acknowledgement.status',count:{$sum:1}}}]);
 const dueFilter={'acknowledgement.status':{$in:['queued','retry'] as const},$or:[{'acknowledgement.nextAttemptAt':{$lte:now}},{'acknowledgement.nextAttemptAt':{$exists:false}}]};
 const due=await Appointment.countDocuments(dueFilter);
 const oldest=await Appointment.findOne(dueFilter).sort({'acknowledgement.nextAttemptAt':1,createdAt:1}).select('createdAt acknowledgement.nextAttemptAt').lean();
 const stale=await Appointment.countDocuments({'acknowledgement.status':{$in:['preparing','sending']},$or:[{'acknowledgement.leaseUntil':{$lte:now}},{'acknowledgement.leaseUntil':{$exists:false}}]});
 return {counts:Object.fromEntries(counts.map(x=>[x._id,x.count])),due,stale,oldestDueAt:oldest?.acknowledgement?.nextAttemptAt||oldest?.createdAt||null,deliveryVerified:false};
}

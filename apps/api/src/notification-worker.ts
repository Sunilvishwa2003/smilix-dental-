import 'dotenv/config';
import mongoose from 'mongoose';
import {setTimeout as delay} from 'node:timers/promises';
import {readNotificationWorkerConfig} from './config.js';
import {processNextAcknowledgement} from './notification-outbox.js';
import {assertProductionDataClean} from './production-data.js';
let stopping=false,configurationReady=false;
for(const signal of ['SIGTERM','SIGINT'] as const)process.on(signal,()=>{stopping=true});
try{
 const config=readNotificationWorkerConfig(process.env);configurationReady=true;
 await mongoose.connect(config.uri,{serverSelectionTimeoutMS:10000,autoIndex:false,autoCreate:false});
 if(process.env.NODE_ENV==='production')await assertProductionDataClean(true);
 console.log('Notification worker ready; durable queue polling enabled.');
 while(!stopping){
  try{const worked=await processNextAcknowledgement(config.smtp,{retryBaseMs:config.retryBaseMs});if(!worked&&!stopping)await delay(config.pollMs)}
  catch{console.error('Notification worker database/processing unavailable; persisted jobs retained.');if(!stopping)await delay(config.pollMs)}
 }
}catch(error){console.error(!configurationReady&&error instanceof Error?error.message:'Notification worker startup failed. Check MongoDB access privately; secrets suppressed.');process.exitCode=1}
finally{await mongoose.disconnect();console.log('Notification worker stopped.')}

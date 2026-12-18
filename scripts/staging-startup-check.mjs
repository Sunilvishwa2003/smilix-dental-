// A brand-new empty local DB tests bootstrap/readiness without running a seeder.
// Local Mongo requires development mode: this is not Atlas/production TLS proof.
import {spawn} from 'node:child_process';
import {createServer} from 'node:net';
import {randomBytes} from 'node:crypto';
import {writeFile,rm} from 'node:fs/promises';
import {setTimeout as delay} from 'node:timers/promises';
import mongoose from 'mongoose';
import path from 'node:path';
const database=`smilix_staging_boot_${Date.now()}`,uri=`mongodb://127.0.0.1:27017/${database}`,port=4056;
const mediaDir=`data/${database}`;let api,logs="";
const result={status:'FAIL',database,environment:'Empty disposable loopback DB; development API; no seed/import',cleanup:false,initialDefect:'Reproduced startup index failure; direct empty-collection probe returned MongoDB NamespaceNotFound code 26 before createCollection.'};
try{
 await new Promise((resolve,reject)=>{const s=createServer();s.once('error',reject);s.listen(port,'127.0.0.1',()=>s.close(resolve))});
 api=spawn(process.execPath,['dist/index.js'],{cwd:'apps/api',stdio:'pipe',env:{...process.env,NODE_ENV:'development',PORT:String(port),MONGODB_URI:uri,WEB_ORIGIN:'https://staging-web.example.invalid',JWT_SECRET:randomBytes(40).toString('hex'),MEDIA_DIR:mediaDir,MEDIA_STORAGE_PROVIDER:'local',SMILIX_DEMO_MODE:'false',BOOKING_EMAIL_ENABLED:'false',ADMIN_EMAIL:'',ADMIN_PASSWORD:'',SMTP_HOST:'',SMTP_USER:'',SMTP_FROM:'',SMTP_PASSWORD:'',CLOUDINARY_CLOUD_NAME:'',CLOUDINARY_API_KEY:'',CLOUDINARY_API_SECRET:''}});
 api.stdout.on('data',d=>logs+=d);api.stderr.on('data',d=>logs+=d);
 let health;for(let i=0;i<80;i++){if(api.exitCode!==null)throw Error('Empty API boot failed before health');try{const r=await fetch(`http://127.0.0.1:${port}/api/health`);if(r.ok){health=await r.json();break}}catch{}await delay(200)}
 if(health?.status!=='ok'||health.bookingNotifications!=='disabled')throw Error('Empty API health failed');
 const c=new mongoose.mongo.MongoClient(uri);try{await c.connect();const db=c.db(database);result.appointments=await db.collection('appointments').countDocuments();result.doctors=await db.collection('doctors').countDocuments();result.treatments=await db.collection('treatments').countDocuments();const indexes=await db.collection('appointments').indexes();if(!indexes.some(i=>i.unique&&i.partialFilterExpression))throw Error('Slot index missing')}finally{await c.close()}
 if(result.appointments||result.doctors||result.treatments)throw Error('Startup imported data');result.health=health;result.status='PASS';
}catch(error){result.error=error.message;const safe=logs.match(/API startup failed:[^\r\n]*/);if(safe)result.startupCategory=safe[0];process.exitCode=1}
finally{if(api&&api.exitCode===null){api.kill();await Promise.race([new Promise(r=>api.once('exit',r)),delay(3000)])}const c=new mongoose.mongo.MongoClient(uri);try{await c.connect();if(!/^smilix_staging_boot_\d+$/.test(database))throw Error('Unsafe target');await c.db(database).dropDatabase();result.cleanup=true}finally{await c.close()}const target=path.resolve('apps/api',mediaDir);if(!target.startsWith(path.resolve('apps/api/data')+path.sep))throw Error('Unsafe path');await rm(target,{recursive:true,force:true});await writeFile('artifacts/staging-startup-check.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result))}

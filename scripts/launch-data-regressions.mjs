// Disposable only; never contacts source, demo, staging or production data.
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import {spawn} from 'node:child_process';
import {createHash} from 'node:crypto';
import {writeFile} from 'node:fs/promises';
import {assertProductionDataClean} from '../apps/api/dist/production-data.js';
import {Admin} from '../apps/api/dist/models.js';

const name=`smilix_system_${Date.now()}`,uri=`mongodb://127.0.0.1:27017/${name}`;
const report={status:'FAIL',database:name,checks:[],cleanup:false};
const run=()=>new Promise((resolve,reject)=>{const child=spawn(process.execPath,['dist/seed.js'],{cwd:'apps/api',env:{...process.env,NODE_ENV:'development',MONGODB_URI:uri,ADMIN_EMAIL:'qa-launch@example.invalid',ADMIN_PASSWORD:'Synthetic-Launch-Only-2026!',SMTP_HOST:'',SMTP_USER:'',SMTP_FROM:'',SMTP_PASSWORD:''},stdio:'ignore'});child.once('error',reject);child.once('exit',code=>resolve(code))});
try{
 await mongoose.connect(uri,{serverSelectionTimeoutMS:5000,autoIndex:false,autoCreate:false});
 await assertProductionDataClean();await assertProductionDataClean(true);report.checks.push('Empty isolated target passes API and worker data gates');
 await mongoose.connection.collection('appointments').insertOne({seedBatch:'synthetic-launch-test',reference:'Synthetic audit marker only'});
 await assert.rejects(()=>assertProductionDataClean(),/Production startup refused/);await assert.rejects(()=>assertProductionDataClean(true),/Production startup refused/);
 await mongoose.connection.collection('appointments').deleteMany({seedBatch:'synthetic-launch-test'});report.checks.push('Marked appointment refuses API and worker startup without mutating it');
 await mongoose.connection.collection('doctors').insertOne({sample:true,name:'Synthetic audit placeholder'});await assert.rejects(()=>assertProductionDataClean(),/Production startup refused/);await assertProductionDataClean(true);await mongoose.connection.collection('doctors').deleteMany({name:'Synthetic audit placeholder'});report.checks.push('API rejects sample profiles; least-privilege worker checks only appointment data');
 assert.equal(await run(),0);const first=await Admin.findOne().lean();const hash=createHash('sha256').update(first.passwordHash).digest('hex');assert.equal(await run(),0);const second=await Admin.findOne().lean();assert.equal(createHash('sha256').update(second.passwordHash).digest('hex'),hash);assert.equal(String(first._id),String(second._id));assert.equal(await Admin.countDocuments(),1);report.checks.push('Development seed rerun preserves administrator hash and ID');report.status='PASS';
}catch{report.error='Launch data regression failed; record contents suppressed.';process.exitCode=1;}
finally{await mongoose.disconnect();const c=new mongoose.mongo.MongoClient(uri);try{await c.connect();assert.match(name,/^smilix_system_\d+$/);await c.db(name).dropDatabase();report.cleanup=true;}finally{await c.close()}await writeFile('artifacts/launch-data-regressions.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));}

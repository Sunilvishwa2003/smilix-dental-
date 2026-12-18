// Logical fixture-only restoration, NOT an Atlas snapshot/mongodump validation.
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import {gzipSync,gunzipSync} from 'node:zlib';
import {mkdir,writeFile,readFile,rm} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
const stamp=Date.now(),names=[`smilix_restore_source_${stamp}`,`smilix_restore_target_${stamp}`];
const folder=path.resolve('node_modules/.cache/smilix-restore',String(stamp)),archive=path.join(folder,'synthetic-only.json.gz');
const encode=value=>value instanceof Date?{$smilixDate:value.toISOString()}:value&&value._bsontype==='ObjectId'?{$smilixObjectId:String(value)}:Array.isArray(value)?value.map(encode):value&&typeof value==='object'?Object.fromEntries(Object.entries(value).map(([k,v])=>[k,encode(v)])):value;
const decode=value=>Array.isArray(value)?value.map(decode):value&&typeof value==='object'?Object.keys(value).length===1&&value.$smilixDate?new Date(value.$smilixDate):Object.keys(value).length===1&&value.$smilixObjectId?new mongoose.Types.ObjectId(value.$smilixObjectId):Object.fromEntries(Object.entries(value).map(([k,v])=>[k,decode(v)])):value;
const client=new mongoose.mongo.MongoClient('mongodb://127.0.0.1:27017');
const report={status:'FAIL',format:'Fixture logical JSON/gzip; explicit ObjectId/Date tags. Not a general BSON/native production backup.',checks:{},cleanup:false};
try{
 await client.connect();const source=client.db(names[0]),target=client.db(names[1]);assert.notEqual(names[0],names[1]);
 const t=new mongoose.Types.ObjectId(),created=new Date('2026-12-17T00:00:00Z');
 await source.collection('treatments').insertOne({_id:t,name:'Synthetic restore fixture',slug:'synthetic-restore',active:false,createdAt:created});
 await source.collection('appointments').createIndex({date:1,time:1},{unique:true,partialFilterExpression:{status:{$in:['pending','confirmed']}}});
 await source.collection('appointments').insertOne({reference:'QA-RESTORE-SYNTHETIC',patientName:'Synthetic restore fixture',phone:'+919000000001',email:'restore@example.invalid',message:'Synthetic fixture only',createdAt:created,updatedAt:created,treatment:t,date:'2030-01-07',time:'10:00',status:'pending',privacyConsent:true,privacyConsentAt:created,history:[{status:'pending',at:created,by:'fixture'}],acknowledgement:{status:'not-configured'}});
 await source.collection('clinicsettings').insertOne({key:'clinic',approved:false,draftReviewNotes:['Synthetic restore fixture only'],availableDays:[1,2,3,4,5,6],slots:['10:00']});
 const collections=[];
 for(const name of ['treatments','appointments','clinicsettings']){const indexes=await source.collection(name).indexes();collections.push({name,documents:encode(await source.collection(name).find().sort({_id:1}).toArray()),indexes:encode(indexes.filter(i=>i.name!=='_id_').map(({key,name,unique,partialFilterExpression})=>({key,name,...(unique?{unique}:{}),...(partialFilterExpression?{partialFilterExpression}:{})})))})}
 await mkdir(folder,{recursive:true});const compressed=gzipSync(Buffer.from(JSON.stringify({format:1,collections})));await writeFile(archive,compressed);const bytes=await readFile(archive);assert.equal(createHash('sha256').update(bytes).digest('hex'),createHash('sha256').update(compressed).digest('hex'));
 const snapshot=JSON.parse(gunzipSync(bytes).toString('utf8'));assert.equal((await target.listCollections().toArray()).length,0);
 for(const item of snapshot.collections){assert.ok(['treatments','appointments','clinicsettings'].includes(item.name));const collection=target.collection(item.name);await collection.insertMany(decode(item.documents));for(const index of decode(item.indexes)){const{key,...options}=index;await collection.createIndex(key,options)}assert.deepEqual(encode(await collection.find().sort({_id:1}).toArray()),item.documents)}
 const restored=await target.collection('appointments').findOne({reference:'QA-RESTORE-SYNTHETIC'});assert.ok(restored.privacyConsentAt instanceof Date);assert.equal(String(restored.treatment),String(t));assert.equal(restored.status,'pending');
 await assert.rejects(()=>target.collection('appointments').insertOne({date:restored.date,time:restored.time,status:'confirmed'}),error=>error.code===11000);
 assert.equal((await target.collection('clinicsettings').findOne()).approved,false);
 report.checks={archiveReadBack:true,recordsAndTypesRestored:true,relationshipsPreserved:true,consentAndHistoryPreserved:true,publicationStatePreserved:true,uniqueSlotIndexRestored:true,sourceUnaffected:await source.collection('appointments').countDocuments()===1};report.status='PASS';
}catch(error){report.error=error.message;process.exitCode=1}
finally{for(const name of names){assert.match(name,/^smilix_restore_(source|target)_\d+$/);await client.db(name).dropDatabase()}report.cleanup=!(await client.db('admin').admin().listDatabases()).databases.some(d=>names.includes(d.name));await client.close();assert.ok(folder.startsWith(path.resolve('node_modules/.cache/smilix-restore')+path.sep));await rm(folder,{recursive:true,force:true});await writeFile('artifacts/backup-restore-drill.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report))}

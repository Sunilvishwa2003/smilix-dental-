// Exercise administrative utilities exclusively in disposable local databases.
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import {spawn} from 'node:child_process';
import {writeFile} from 'node:fs/promises';
import {Admin,Doctor} from '../apps/api/dist/models.js';
import {resetLocalAdmin} from './reset-local-admin.mjs';
const stamp=Date.now(),names=[`smilix_bootstrap_test_${stamp}`,`smilix_login_reset_test_${stamp}`,`smilix_roster_test_${stamp}`];
const uri=name=>`mongodb://127.0.0.1:27017/${name}`;
const email='qa-utilities@smilix.invalid',password='QA-only-Utilities-2026!';
const report={status:'FAIL',checks:[],cleanup:false};
const run=(file,args,env)=>new Promise((resolve,reject)=>{let output='';const p=spawn(process.execPath,[file,...args],{env:{...process.env,...env},stdio:'pipe'});const timer=setTimeout(()=>{p.kill();reject(Error('Utility test timeout'))},30000);p.stdout.on('data',x=>output+=x);p.stderr.on('data',x=>output+=x);p.once('exit',code=>{clearTimeout(timer);resolve({code,output})});p.once('error',e=>{clearTimeout(timer);reject(e)})});
try{
 const env={MONGODB_URI:uri(names[0]),ADMIN_EMAIL:email,ADMIN_PASSWORD:password,ADMIN_BOOTSTRAP_CONFIRM:'YES',ADMIN_BOOTSTRAP_TARGET:'staging'};
 assert.equal((await run('scripts/bootstrap-admin.mjs',[],{...env,ADMIN_BOOTSTRAP_CONFIRM:''})).code,1);
 assert.equal((await run('scripts/bootstrap-admin.mjs',[],env)).code,0);
 assert.equal((await run('scripts/bootstrap-admin.mjs',[],env)).code,1);
 await mongoose.connect(uri(names[0]));assert.equal(await Admin.countDocuments(),1);assert.ok(await bcrypt.compare(password,(await Admin.findOne()).passwordHash));await mongoose.disconnect();
 report.checks.push({name:'Bootstrap confirmation, hashed create and repeat refusal',status:'PASS'});
 await mongoose.connect(uri(names[1]));await Admin.init();const original=await Admin.create({email,passwordHash:await bcrypt.hash(password,4)});const id=String(original._id),hash=original.passwordHash;await mongoose.disconnect();
 await resetLocalAdmin({database:names[1],email,password,apply:false});
 await mongoose.connect(uri(names[1]));assert.equal((await Admin.findById(id)).passwordHash,hash);await mongoose.disconnect();
 await assert.rejects(()=>resetLocalAdmin({database:names[1],email,password:'short',apply:true}));
 const replacement='QA-only-Replacement-2026!';await resetLocalAdmin({database:names[1],email,password:replacement,apply:true});
 await mongoose.connect(uri(names[1]));const changed=await Admin.findOne();assert.equal(String(changed._id),id);assert.ok(await bcrypt.compare(replacement,changed.passwordHash));await Admin.create({email:'second@smilix.invalid',passwordHash:hash});await mongoose.disconnect();
 await assert.rejects(()=>resetLocalAdmin({database:names[1],email,password,apply:true}));
 report.checks.push({name:'Admin reset dry-run, minimum length, ID preservation and ambiguity refusal',status:'PASS'});
 const rosterEnv={MONGODB_URI:uri(names[2])};
 const first=await run('scripts/import-doctor-roster-drafts.mjs',['--apply'],rosterEnv);assert.equal(first.code,0);assert.equal(JSON.parse(first.output.trim()).created,7);
 const second=await run('scripts/import-doctor-roster-drafts.mjs',['--apply'],rosterEnv);assert.equal(second.code,0);assert.equal(JSON.parse(second.output.trim()).created,0);
 await mongoose.connect(uri(names[2]));assert.equal(await Doctor.countDocuments(),7);assert.equal(await Doctor.countDocuments({approved:true}),0);assert.equal(await Doctor.countDocuments({active:true}),0);await mongoose.disconnect();
 report.checks.push({name:'Seven-doctor importer idempotence and unpublished defaults',status:'PASS'});report.status='PASS';
}catch(e){report.error=e.message;process.exitCode=1}
finally{
 await mongoose.disconnect();const c=new mongoose.mongo.MongoClient('mongodb://127.0.0.1:27017');await c.connect();try{for(const n of names){assert.match(n,/^smilix_(bootstrap_test|login_reset_test|roster_test)_\d+$/);await c.db(n).dropDatabase()}const dbs=(await c.db('admin').admin().listDatabases()).databases;assert.ok(names.every(n=>!dbs.some(d=>d.name===n)));report.cleanup=true}finally{await c.close()}
 await writeFile('artifacts/all-tests-utilities.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));
}

import assert from 'node:assert/strict';
import {spawn,execFileSync} from 'node:child_process';
import {randomBytes} from 'node:crypto';
import {readdir,readFile,writeFile,rm} from 'node:fs/promises';
import path from 'node:path';
import dotenv from 'dotenv';
dotenv.config({path:'apps/api/.env',quiet:true});
const services=process.argv.includes('--services');
const root=process.cwd(),dist=path.resolve('apps/web/.next-production-review');
const generatedFiles=['apps/web/next-env.d.ts','apps/web/tsconfig.json'];
const originals=await Promise.all(generatedFiles.map(file=>readFile(file,'utf8')));
const privateKeys=['JWT_SECRET','MONGODB_URI','CLOUDINARY_API_KEY','CLOUDINARY_API_SECRET','SMTP_PASSWORD','ADMIN_PASSWORD'];
const canaries=Object.fromEntries(privateKeys.map(k=>[k,`TEST_ONLY_${randomBytes(32).toString('hex')}`]));
const env={...process.env,...canaries,NODE_ENV:'production',NEXT_PUBLIC_API_URL:'https://api.preview.invalid',NEXT_PUBLIC_SITE_URL:'https://site.preview.invalid',NEXT_PUBLIC_SITE_APPROVED:'false',NEXT_PUBLIC_INTERNSHIP_DEMO:'true',NEXT_PUBLIC_BOOKING_EMAIL_ENABLED:'false',NEXT_PUBLIC_SAME_ORIGIN_API:'true',SMILIX_TEST_DIST_DIR:'.next-production-review'};
if(services){env.NEXT_PUBLIC_VERCEL_SERVICES='true';env.NEXT_PUBLIC_API_URL='';delete env.SMILIX_API_URL;}
const run=(bin,args,cwd,childEnv,timeout=180000)=>new Promise((resolve,reject)=>{const p=spawn(bin,args,{cwd,env:childEnv,stdio:'pipe'});let output='';const timer=setTimeout(()=>{p.kill();reject(Error('Configuration check timeout'))},timeout);p.stdout.on('data',v=>output+=v);p.stderr.on('data',v=>output+=v);p.once('exit',code=>{clearTimeout(timer);resolve({code,output})});p.once('error',e=>{clearTimeout(timer);reject(e)})});
const report={status:'FAIL',checks:{},sourceLeaks:[],buildLeaks:[]};
async function files(dir){const out=[];for(const e of await readdir(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())out.push(...await files(p));else if(e.isFile())out.push(p)}return out}
try{
 const apiEnv={...env,MONGODB_URI:'mongodb+srv://cluster.preview.invalid/smilix_production',WEB_ORIGIN:'http://localhost:3000',API_PUBLIC_URL:'https://api.preview.invalid',TRUST_PROXY_HOPS:'1',MEDIA_STORAGE_PROVIDER:'cloudinary',CLOUDINARY_CLOUD_NAME:'synthetic'};
 const rejectedApi=await run(process.execPath,['dist/index.js'],path.resolve('apps/api'),apiEnv,15000);assert.notEqual(rejectedApi.code,0);assert.match(rejectedApi.output,/WEB_ORIGIN must/);assert.ok(!Object.values(canaries).some(value=>rejectedApi.output.includes(value)));report.checks.apiRejectsUnsafeOriginWithoutSecretLogs=true;
 const next=path.resolve('node_modules/next/dist/bin/next');
 const rejected=await run(process.execPath,[next,'build'],path.resolve('apps/web'),{...env,...(services?{NEXT_PUBLIC_SITE_URL:''}:{NEXT_PUBLIC_API_URL:''})},30000);assert.notEqual(rejected.code,0);assert.match(rejected.output,services?/NEXT_PUBLIC_SITE_URL is required/:/NEXT_PUBLIC_API_URL is required/);report.checks[services?'servicesMissingSiteFailsBeforeBuild':'webMissingApiFailsBeforeBuild']=true;
 const built=await run(process.execPath,[next,'build'],path.resolve('apps/web'),env);assert.equal(built.code,0,'Production web build failed; no secret-bearing output printed');report.checks.productionWebBuild=true;
 for(const file of await files(dist)){const content=await readFile(file);for(const[k,v]of Object.entries(canaries))if(content.includes(Buffer.from(v)))report.buildLeaks.push({key:k,file:path.relative(root,file)})}
 const tracked=execFileSync('git',['ls-files','--cached','--others','--exclude-standard','-z'],{encoding:'utf8'}).split('\0').filter(Boolean);
 for(const file of tracked){if(/(^|\/)(node_modules|\.git|artifacts)\//.test(file))continue;let bytes;try{bytes=await readFile(file)}catch{continue}for(const key of privateKeys){const value=process.env[key];if(value&&value.length>=8&&!/^(replace|change|your-|example|test.only)/i.test(value)&&bytes.includes(Buffer.from(value)))report.sourceLeaks.push({key,file})}}
 assert.equal(report.sourceLeaks.length,0,'Configured private value appears in tracked source; values suppressed');assert.equal(report.buildLeaks.length,0,'Server secret canary appeared in web build output');report.checks.serverSecretsNotInBuild=true;report.checks.currentSourceValuesRedactedScan=true;report.status='PASS';
}catch(e){report.error=e.message;process.exitCode=1}
finally{assert.ok(dist.startsWith(path.resolve('apps/web')+path.sep)&&path.basename(dist)==='.next-production-review');await rm(dist,{recursive:true,force:true});for(let i=0;i<generatedFiles.length;i++)await writeFile(generatedFiles[i],originals[i]);await writeFile(services?'artifacts/vercel-services-production-build.json':'artifacts/production-config-check.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report))}

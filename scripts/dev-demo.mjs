import {spawn} from 'node:child_process';
import {createServer} from 'node:net';
import {createServer as createHttpServer} from 'node:http';
import {randomBytes} from 'node:crypto';
import {readFile,writeFile,mkdir,unlink} from 'node:fs/promises';
import path from 'node:path';

if(process.env.NODE_ENV==='production')throw Error('Demo preview is local development only.');
const root=process.cwd(),database='smilix_demo_local';
const args=process.argv.slice(2);if(args.some(x=>x!==`--database=${database}`)||!args.includes(`--database=${database}`))throw Error('Use --database=smilix_demo_local');
for(const port of [3010,4010,4012])await new Promise((resolve,reject)=>{const server=createServer();server.once('error',()=>reject(Error(`Demo port ${port} is occupied. Stop the existing demo first.`)));server.listen(port,'127.0.0.1',()=>server.close(resolve));});
const credentials=JSON.parse(await readFile('apps/api/data/demo/access.json','utf8'));
if(credentials.database!==database)throw Error('Run demo seed first.');
// Snapshot generated Next files; demo dev must not alter the normal preview configuration.
const originals={};for(const file of ['apps/web/next-env.d.ts','apps/web/tsconfig.json'])originals[file]=await readFile(file,'utf8');
await mkdir('apps/api/data/demo',{recursive:true});
await writeFile('apps/api/data/demo/generated-config.json',JSON.stringify(originals),{mode:0o600});
const shared={...process.env,NODE_ENV:'development',SMILIX_DEMO_MODE:'true',BOOKING_EMAIL_ENABLED:'false',SMTP_HOST:'',SMTP_FROM:'',SMTP_USER:'',SMTP_PASSWORD:'',SMTP_ALLOW_INSECURE_LOCAL:'',ADMIN_EMAIL:'',ADMIN_PASSWORD:'',CLOUDINARY_CLOUD_NAME:'',CLOUDINARY_API_KEY:'',CLOUDINARY_API_SECRET:'',MONGODB_URI:`mongodb://127.0.0.1:27017/${database}`,MEDIA_STORAGE_PROVIDER:'local',MEDIA_DIR:'data/demo/media',JWT_SECRET:randomBytes(48).toString('hex'),WEB_ORIGIN:'http://localhost:3010',API_PUBLIC_URL:'http://localhost:4010',NEXT_PUBLIC_API_URL:'http://localhost:4010',NEXT_PUBLIC_SITE_URL:'http://localhost:3010',NEXT_PUBLIC_SITE_APPROVED:'false',PORT:'4010',SMILIX_TEST_DIST_DIR:'.next-demo'};
const api=spawn(process.execPath,['dist/index.js'],{cwd:path.join(root,'apps/api'),env:shared,stdio:['ignore','pipe','pipe']});
let web,stopping=false;const log=chunk=>{const s=chunk.toString();if(/ready|failed|Error|error|Compil|GET|POST|Starting|Local:|Network:|Next.js/.test(s))process.stdout.write(s)};api.stdout.on('data',log);api.stderr.on('data',log);
const stopToken=randomBytes(32).toString('hex');
const control=createHttpServer((req,res)=>{if(req.method!=='POST'||req.url!=='/stop'||req.headers.authorization!==`Bearer ${stopToken}`){res.writeHead(404).end();return}res.end('Stopping local demo');setImmediate(()=>void stop());});
await new Promise(resolve=>control.listen(4012,'127.0.0.1',resolve));
await writeFile('apps/api/data/demo/runner.json',JSON.stringify({database,token:stopToken}),{mode:0o600});
async function stopChild(child){if(!child||child.exitCode!==null)return;child.kill();await Promise.race([new Promise(resolve=>child.once('exit',resolve)),new Promise((_,reject)=>setTimeout(()=>reject(Error('Demo child did not stop; check local demo ports.')),3000))]);}
async function stop(){if(stopping)return;stopping=true;await stopChild(web);await stopChild(api);control.close();control.closeAllConnections();process.stdin.pause();for(const [file,data]of Object.entries(originals))await writeFile(file,data);await unlink('apps/api/data/demo/generated-config.json').catch(()=>{});await unlink('apps/api/data/demo/runner.json').catch(()=>{});console.log('Demo stopped; seeded database retained.');process.exit(process.exitCode||0);}
process.on('SIGINT',()=>void stop());process.on('SIGTERM',()=>void stop());
api.on('error',()=>{console.error('Demo API startup failed.');void stop();process.exitCode=1});
api.on('exit',()=>{if(!stopping){console.error('Demo API exited; preview stopped.');void stop();process.exitCode=1}});
try{
 let ready=false;for(let i=0;i<50;i++){try{const r=await fetch('http://localhost:4010/api/health');if(r.ok){ready=true;break}}catch{}await new Promise(r=>setTimeout(r,200));}
 if(!ready)throw Error('Demo API health failed; confirm local MongoDB and API build.');
 web=spawn(process.execPath,[path.join(root,'scripts/demo-web.mjs')],{cwd:path.join(root,'apps/web'),env:shared,stdio:['pipe','pipe','pipe']});web.stdout.on('data',log);web.stderr.on('data',log);web.on('error',()=>{console.error('Demo frontend startup failed.');process.exitCode=1;void stop()});web.on('exit',()=>{if(!stopping){console.error('Demo frontend exited.');process.exitCode=1;void stop()}});
 console.log('LOCAL DEMONSTRATION: http://localhost:3010 (API 4010). Email worker is disabled and must not run against this DB.');
 console.log('Admin sign-in details: apps/api/data/demo/access.json (ignored local file; do not share or commit).');
 process.stdin.resume();process.stdin.on('data',data=>{if(data.toString().trim()==='q')void stop().then(()=>process.stdin.pause())});
}catch(error){console.error(error.message);await stop();process.exitCode=1;}

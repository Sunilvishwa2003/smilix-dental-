import { spawn } from 'node:child_process';
import path from 'node:path';
import { createServer } from 'node:net';

// Explicit local mode avoids inheriting an unreachable hosted MongoDB URI or
// a stale preview API port. Existing secrets are loaded by the API's dotenv.
const root = process.cwd();
const occupied=[];
for (const [name, port] of [['frontend',3000],['API',4000]]) {
  try { await new Promise((resolve,reject)=>{const probe=createServer();probe.once('error',reject);probe.listen({port,exclusive:true},()=>probe.close(resolve));}); }
  catch { occupied.push({name,port}); }
}
if (occupied.length) {
  if (occupied.length===2) {
    try {
      const [health,frontend]=await Promise.all([
        fetch('http://localhost:4000/api/health',{signal:AbortSignal.timeout(3000)}),
        fetch('http://localhost:3000/appointment',{signal:AbortSignal.timeout(10000)})
      ]);
      if(health.ok && (await health.json()).status==='ok' && frontend.ok && (await frontend.text()).includes('Smilix')) {
        console.log('Smilix is already running: http://localhost:3000 (API healthy on port 4000). Reusing the existing preview.');
        process.exit(0);
      }
    } catch {}
  }
  for(const {name,port} of occupied) console.error(`Cannot start ${name}: port ${port} is already in use or unavailable. Stop the conflicting service before retrying.`);
  process.exit(1);
}
const api = spawn(process.execPath, [path.join(root, 'node_modules/tsx/dist/cli.mjs'), 'watch', 'src/index.ts'], {
  cwd: path.join(root, 'apps/api'), stdio: 'inherit',
  env: { ...process.env, MONGODB_URI: 'mongodb://127.0.0.1:27017/smilix_development', PORT: '4000', WEB_ORIGIN: 'http://localhost:3000' }
});
const web = spawn(process.execPath, [path.join(root, 'node_modules/next/dist/bin/next'), 'dev', '--port', '3000'], {
  cwd: path.join(root, 'apps/web'), stdio: 'inherit',
  env: { ...process.env, NEXT_PUBLIC_API_URL: 'http://localhost:4000', SMILIX_TEST_DIST_DIR: '.next' }
});
function stop() { stopping=true; api.kill(); web.kill(); }
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
let stopping=false;
function failed(name, code) { if(stopping)return;stopping=true;console.error(`${name} stopped (exit ${code ?? 'signal'}). Local preview startup failed; check the service output above.`);process.exitCode=1;stop(); }
api.on('error',()=>failed('API',1));
web.on('error',()=>failed('Frontend',1));
api.on('exit',code=>failed('API',code));
web.on('exit',code=>failed('Frontend',code));
const readiness=setTimeout(async()=>{try{const r=await fetch('http://localhost:4000/api/health',{signal:AbortSignal.timeout(3000)});if(!r.ok)throw Error();}catch{failed('API health check: confirm local MongoDB is running and API settings are valid',1)}},30000);
readiness.unref();

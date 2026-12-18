import {readFile} from 'node:fs/promises';
import {createConnection} from 'node:net';
try{
 const config=JSON.parse(await readFile('apps/api/data/demo/runner.json','utf8'));
 if(config.database!=='smilix_demo_local'||!/^[a-f0-9]{64}$/.test(config.token))throw Error();
 const r=await fetch('http://127.0.0.1:4012/stop',{method:'POST',headers:{Authorization:`Bearer ${config.token}`},signal:AbortSignal.timeout(5000)});
 if(!r.ok)throw Error();
 const listening=port=>new Promise(resolve=>{const s=createConnection({host:'127.0.0.1',port});s.once('connect',()=>{s.destroy();resolve(true)});s.once('error',()=>resolve(false));});
 let stopped=false;for(let i=0;i<50;i++){if(!(await Promise.all([3010,4010,4012].map(listening))).some(Boolean)){stopped=true;break}await new Promise(resolve=>setTimeout(resolve,100));}
 if(!stopped)throw Error();console.log('Local demo stopped; ports closed. Seeded records are retained.');
}catch{console.error('No reachable demo runner. The normal development preview has not been changed.');process.exitCode=1;}

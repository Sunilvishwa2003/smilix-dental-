// Validate lockfile/workspace install planning without deleting live node_modules.
import {spawn} from 'node:child_process';
import {mkdir,copyFile,rm,writeFile} from 'node:fs/promises';
import path from 'node:path';
const root=process.cwd(),target=path.resolve('apps/api/data/staging-install-check');
if(!target.startsWith(path.resolve('apps/api/data')+path.sep))throw Error('Unsafe install-check path');
const report={status:'FAIL',mode:'Offline dry-run in isolated manifest-only directory; no dependency install or live node_modules mutation',command:'npm ci --include=dev --dry-run --ignore-scripts --offline --cache .cache',cleanup:false};
try{
 for(const file of ['package.json','package-lock.json','apps/web/package.json','apps/api/package.json']){await mkdir(path.dirname(path.join(target,file)),{recursive:true});await copyFile(path.join(root,file),path.join(target,file))}
 const code=await new Promise((resolve,reject)=>{const child=process.platform==='win32'?spawn(process.env.ComSpec||'cmd.exe',['/d','/s','/c',report.command],{cwd:target,stdio:'pipe',windowsHide:true}):spawn('npm',['ci','--include=dev','--dry-run','--ignore-scripts','--offline','--cache','.cache'],{cwd:target,stdio:'pipe'});child.stdout.resume();child.stderr.resume();child.once('error',reject);child.once('exit',resolve)});
 report.status=code===0?'PASS':'BLOCKED';report.exitCode=code;if(code!==0)report.reason='Offline install planning failed; actual hosted registry/install validation remains pending.';
}finally{await rm(target,{recursive:true,force:true});report.cleanup=true;await writeFile('artifacts/staging-install-check.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report))}

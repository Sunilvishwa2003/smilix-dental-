import http from 'node:http';
import {spawn} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import {rm} from 'node:fs/promises';
import path from 'node:path';
const dist=path.resolve('apps/web/.next-a11y-offline');let web,proxy;
try{
 for(const port of [3035,4039]){let free=false;try{await fetch(`http://127.0.0.1:${port}`)}catch{free=true}if(!free)throw Error('Dedicated QA port is occupied')}
 if(!(await fetch('http://localhost:4033/api/health')).ok)throw Error('Start a11y-state-fixtures first');
 web=spawn(process.execPath,['../../node_modules/next/dist/bin/next','dev','--port','3035'],{cwd:'apps/web',env:{...process.env,NEXT_PUBLIC_API_URL:'http://localhost:4039',NEXT_PUBLIC_SITE_URL:'http://localhost:3035',SMILIX_TEST_DIST_DIR:'.next-a11y-offline'},stdio:'ignore'});
 let ready=false;for(let i=0;i<100;i++){try{if((await fetch('http://localhost:3035/contact')).ok){ready=true;break}}catch{}await delay(300)}if(!ready)throw Error('Offline preview startup failed');console.log('OFFLINE_PREVIEW_READY: web 3035, deliberately unreachable API 4039. Send r to restore, q to clean.');
 await new Promise(resolve=>{const timer=setTimeout(resolve,600000);process.stdin.setEncoding('utf8');process.stdin.on('data',async value=>{const command=String(value).trim();if(command==='q'){clearTimeout(timer);resolve()}else if(command==='r'&&!proxy){proxy=http.createServer((req,res)=>{const forward=http.request({hostname:'127.0.0.1',port:4033,path:req.url,method:req.method,headers:{...req.headers,host:'localhost:4033',origin:'http://localhost:3032'}},up=>{res.writeHead(up.statusCode,{...up.headers,'access-control-allow-origin':req.headers.origin||'http://localhost:3035','access-control-allow-credentials':'true'});up.pipe(res)});forward.on('error',()=>{res.writeHead(503);res.end('QA upstream unavailable')});req.pipe(forward)});await new Promise(r=>proxy.listen(4039,'127.0.0.1',r));console.log('QA_API_RESTORED')}})});
}finally{process.stdin.pause();if(web&&web.exitCode===null){web.kill();await Promise.race([new Promise(r=>web.once('exit',r)),delay(3000)]);if(web.exitCode===null)web.kill('SIGKILL')}if(proxy){proxy.closeAllConnections();await new Promise(r=>proxy.close(r))}if(!dist.startsWith(path.resolve('apps/web')+path.sep))throw Error('Unsafe output path');await rm(dist,{recursive:true,force:true});console.log('Offline fixture server and output cleaned.')}

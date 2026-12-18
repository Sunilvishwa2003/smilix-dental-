// One-use local browser verification bridge; never part of the application.
// Transfers an HttpOnly demo session without printing or embedding the password.
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const credentials=JSON.parse(await readFile('apps/api/data/demo/access.json','utf8'));
if(credentials.database!=='smilix_demo_local')throw Error('Wrong demo target');
const health=await(await fetch('http://localhost:4010/api/health')).json();if(!health.demonstration||health.bookingNotifications!=='disabled')throw Error('Demo health guard failed');
let used=false;
const server=createServer(async(req,res)=>{
 if(used||req.url!=='/login'||req.headers.host!=='localhost:4011'){res.writeHead(404).end();return}used=true;
 try{const r=await fetch('http://localhost:4010/api/auth/login',{method:'POST',headers:{Origin:'http://localhost:3010','Content-Type':'application/json'},body:JSON.stringify(credentials)});if(!r.ok)throw Error();res.writeHead(302,{'Set-Cookie':r.headers.getSetCookie(),'Location':'http://localhost:3010/admin','Cache-Control':'no-store'}).end();}
 catch{res.writeHead(503).end('Demo session verification failed');}
 finally{server.close();}
});server.listen(4011,'127.0.0.1',()=>console.log('One-use demo session bridge ready on localhost:4011/login; no credentials logged.'));setTimeout(()=>server.close(),60000).unref();

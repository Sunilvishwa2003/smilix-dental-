// Local-only wrapper keeps the HTTP listener in the owned child process so
// Windows shutdown does not depend on process-tree enumeration permissions.
import next from 'next';
import {createServer} from 'node:http';
if(process.env.NODE_ENV!=='development'||process.env.SMILIX_DEMO_MODE!=='true'||process.env.NEXT_PUBLIC_API_URL!=='http://localhost:4010')throw Error('Demo web wrapper is local-only.');
const app=next({dev:true,dir:process.cwd(),hostname:'127.0.0.1',port:3010});
const handle=app.getRequestHandler();await app.prepare();
const server=createServer((req,res)=>handle(req,res));
server.listen(3010,'127.0.0.1',()=>console.log('Demo frontend ready: http://localhost:3010'));

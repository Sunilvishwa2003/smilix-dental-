import next from 'next';import {createServer} from 'node:http';
if(process.env.FREE_DEMO_TEST!=='true')throw Error('Disposable test runner only');
const app=next({dev:true,dir:process.cwd(),hostname:'127.0.0.1',port:3050});const handle=app.getRequestHandler();await app.prepare();createServer((req,res)=>handle(req,res)).listen(3050,'127.0.0.1',()=>console.log('Free-demo fixture frontend ready'));

import test from 'node:test';
import assert from 'node:assert/strict';
import {runtimeApiUrl} from './runtime-api.mjs';
import {publicConfiguration} from './public-config.mjs';
test('services build and middleware need only public origins, not runtime binding',()=>{
 const env={NODE_ENV:'production',NEXT_PUBLIC_SITE_URL:'https://smilix.example.invalid',NEXT_PUBLIC_VERCEL_SERVICES:'true',NEXT_PUBLIC_SAME_ORIGIN_API:'true'};
 assert.equal(publicConfiguration(env).api,env.NEXT_PUBLIC_SITE_URL);
 assert.throws(()=>runtimeApiUrl('/api/treatments',env),/binding is unavailable/);
 assert.equal(runtimeApiUrl('/api/treatments',env,true),'/api/treatments');
});
test('runtime binding preserves prefix, query and changes between invocations',()=>{
 const env={NEXT_PUBLIC_VERCEL_SERVICES:'true',SMILIX_API_URL:'http://internal.invalid/service/api-target'};
 assert.equal(runtimeApiUrl('/api/treatments?active=true',env),'http://internal.invalid/service/api-target/api/treatments?active=true');
 env.SMILIX_API_URL='https://second.invalid/';
 assert.equal(runtimeApiUrl('/api/health',env),'https://second.invalid/api/health');
 assert.throws(()=>runtimeApiUrl('/api/health',{...env,SMILIX_API_URL:'file:///tmp'}));
 assert.throws(()=>runtimeApiUrl('//foreign.invalid',env));
});
test('normal previews and external-host profile retain existing routing',()=>{
 assert.equal(runtimeApiUrl('/api/health',{}),'http://localhost:4000/api/health');
 assert.equal(runtimeApiUrl('/api/health',{NEXT_PUBLIC_API_URL:'http://localhost:4010'}),'http://localhost:4010/api/health');
 assert.equal(runtimeApiUrl('/api/contact',{NEXT_PUBLIC_SAME_ORIGIN_API:'true'},true),'/api/contact');
});

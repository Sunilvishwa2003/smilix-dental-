import test from 'node:test';
import assert from 'node:assert/strict';
import {contentSecurityPolicy} from './security-policy.mjs';
test('production CSP requires a fresh nonce and omits executable inline/eval allowances',()=>{
 const policy=contentSecurityPolicy({api:'https://api.example.invalid',nonce:'a'.repeat(32),production:true});const script=policy.split(';').find(x=>x.trim().startsWith('script-src'));
 assert(script.includes("'nonce-"));assert(script.includes("'strict-dynamic'"));assert(!script.includes('unsafe-inline'));assert(!script.includes('unsafe-eval'));
 for(const directive of ["object-src 'none'","frame-ancestors 'none'","form-action 'self'",'upgrade-insecure-requests','connect-src'])assert(policy.includes(directive));
 assert(policy.includes('frame-src https://www.google.com https://maps.google.com https://www.youtube-nocookie.com https://player.vimeo.com'));
 assert.throws(()=>contentSecurityPolicy({api:'https://api.example.invalid',nonce:'bad',production:true}));
 const dev=contentSecurityPolicy({api:'http://localhost:4000',nonce:'b'.repeat(32),production:false});assert(dev.includes("'unsafe-eval'"));assert(!dev.includes('upgrade-insecure-requests'));
});

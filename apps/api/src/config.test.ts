import test from 'node:test';
import assert from 'node:assert/strict';
import {readApiConfig,smtpConfig,assertDevelopmentSeedTarget,readNotificationWorkerConfig,adminCookieOptions} from './config.js';
const local={MONGODB_URI:'mongodb://127.0.0.1:27017/smilix_test',JWT_SECRET:'test-only-local-secret-with-32-characters'};
const production={...local,NODE_ENV:'production',MONGODB_URI:'mongodb+srv://cluster.example.invalid/smilix_production',JWT_SECRET:'QaOnly-72e4cb63d9f10a85-29cf76db1a40e358',WEB_ORIGIN:'https://smilix.example.invalid',API_PUBLIC_URL:'https://api.example.invalid',TRUST_PROXY_HOPS:'1',CLOUDINARY_CLOUD_NAME:'qa',CLOUDINARY_API_KEY:'qa-key',CLOUDINARY_API_SECRET:'qa-secret'};
test('production requires explicit non-local HTTPS origins and server secrets',()=>{
 assert.equal(readApiConfig(local).origin,'http://localhost:3000');assert.equal(readApiConfig(production).proxyHops,1);
 for(const key of ['WEB_ORIGIN','API_PUBLIC_URL','JWT_SECRET','MONGODB_URI','TRUST_PROXY_HOPS'] as const)assert.throws(()=>readApiConfig({...production,[key]:undefined}));
 for(const value of ['http://clinic.example.invalid','https://localhost','https://127.1','https://[::1]','https://user:pass@host.invalid','https://host.invalid/path','https://host.invalid?secret=x'])assert.throws(()=>readApiConfig({...production,WEB_ORIGIN:value}));
 assert.throws(()=>readApiConfig({...production,JWT_SECRET:'replace-with-a-long-random-secret-at-least-32-characters'}));
});
test('production rejects development Mongo targets, insecure database options and ephemeral media',()=>{
 for(const value of ['mongodb://127.0.0.1:27017/smilix_production','mongodb://2130706433/prod?tls=true','mongodb://[0:0:0:0:0:0:0:1]/prod?tls=true','mongodb+srv://cluster.invalid/smilix_development','mongodb+srv://cluster.invalid/prod?tls=false','mongodb+srv://cluster.invalid/prod?tlsAllowInvalidCertificates=true','mongodb://remote.invalid/prod'])assert.throws(()=>readApiConfig({...production,MONGODB_URI:value}));
 assert.throws(()=>readApiConfig({...production,NODE_ENV:'staging'}));
 assert.throws(()=>readApiConfig({...production,MEDIA_STORAGE_PROVIDER:'local'}));assert.throws(()=>readApiConfig({...production,CLOUDINARY_API_SECRET:''}));assert.throws(()=>readApiConfig({...production,TRUST_PROXY_HOPS:'-1'}));assert.throws(()=>readApiConfig({...production,PORT:'bad'}));
});
test('SMTP is optional but partial configuration and insecure production relays fail clearly',()=>{
 assert.equal(smtpConfig({SMTP_PORT:'587'}),null);assert.throws(()=>smtpConfig({SMTP_HOST:'mail.invalid'}));
 const smtp={SMTP_HOST:'mail.invalid',SMTP_FROM:'qa@example.invalid',SMTP_USER:'qa',SMTP_PASSWORD:'test-only'};
 assert.equal(smtpConfig(smtp)?.port,587);assert.throws(()=>smtpConfig({...smtp,SMTP_FROM:'qa@example.invalid\r\nBcc: other@example.invalid'}));assert.throws(()=>smtpConfig({...smtp,SMTP_PORT:'0'}));assert.throws(()=>smtpConfig({...smtp,SMTP_ALLOW_INSECURE_LOCAL:'true'}));assert.throws(()=>smtpConfig({...smtp,SMTP_HOST:'127.0.0.1',SMTP_ALLOW_INSECURE_LOCAL:'true',NODE_ENV:'production'}));
});
test('development seed refuses remote/demo/production targets and admits named disposable fixtures',()=>{
 for(const name of ['smilix_development','smilix_system_123','smilix_cloudinary_test_123','smilix_media_compat_123'])assert.doesNotThrow(()=>assertDevelopmentSeedTarget({MONGODB_URI:'mongodb://127.0.0.1:27017/'+name}));
 for(const uri of ['mongodb+srv://development.remote.invalid/smilix_development','mongodb://127.0.0.1:27017/production','mongodb://127.0.0.1:27017/smilix_demo_local','mongodb://evil.invalid/smilix_development','mongodb://127.0.0.1:27017/smilix_development?tls=false'])assert.throws(()=>assertDevelopmentSeedTarget({MONGODB_URI:uri}));
 assert.throws(()=>assertDevelopmentSeedTarget({NODE_ENV:'production',MONGODB_URI:'mongodb://127.0.0.1:27017/smilix_development'}));
 for(const db of ['smilix_demo_local','smilix_test_123','smilix_qa'])assert.throws(()=>readApiConfig({...production,MONGODB_URI:'mongodb+srv://cluster.invalid/'+db}));
});
test('production worker needs DB/SMTP but no HTTP proxy, JWT or web-origin settings',()=>{
 const worker={NODE_ENV:'production',MONGODB_URI:'mongodb+srv://cluster.example.invalid/smilix_production',SMTP_HOST:'mail.example.invalid',SMTP_FROM:'qa@example.invalid',SMTP_USER:'synthetic-qa',SMTP_PASSWORD:'test-only-placeholder'};
 assert.equal(readNotificationWorkerConfig(worker).smtp.host,worker.SMTP_HOST);
 assert.throws(()=>readApiConfig({...production,TRUST_PROXY_HOPS:undefined}));
});
test('HTTPS staging uses Render PORT and matching secure cross-origin cookie options',()=>{
 assert.equal(readApiConfig({...production,PORT:'10000'}).port,10000);
 assert.deepEqual(adminCookieOptions(true),{httpOnly:true,secure:true,sameSite:'none',path:'/'});
 assert.deepEqual(adminCookieOptions(false),{httpOnly:true,secure:false,sameSite:'lax',path:'/'});
 assert.equal(readApiConfig({...production,WEB_ORIGIN:'https://smilix-staging.example.invalid'}).origin,'https://smilix-staging.example.invalid');
 assert.throws(()=>readApiConfig({...production,WEB_ORIGIN:'https://*.vercel.app'}));
});
test('web origin allowlist accepts only exact validated origins',()=>{
 const config=readApiConfig({...production,WEB_ORIGINS:'https://smilix-preview.example.invalid, https://smilix.example.invalid'});
 assert.deepEqual(config.origins,['https://smilix.example.invalid','https://smilix-preview.example.invalid']);
 assert.throws(()=>readApiConfig({...production,WEB_ORIGINS:'https://*.vercel.app'}));
 assert.throws(()=>readApiConfig({...production,WEB_ORIGINS:'https://preview.example.invalid/path'}));
 assert.throws(()=>readApiConfig({...production,WEB_ORIGINS:'https://preview.example.invalid,'}));
});

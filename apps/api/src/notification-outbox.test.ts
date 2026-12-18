import test from 'node:test';
import assert from 'node:assert/strict';
import {failureOutcome,MAX_ATTEMPTS,LEASE_MS} from './notification-outbox.js';
import {readNotificationWorkerConfig,readApiConfig} from './config.js';
test('only definite SMTP rejection or pre-connection failure retries automatically',()=>{
 assert.equal(failureOutcome({responseCode:450,command:'RCPT TO'}),'retry');assert.equal(failureOutcome({responseCode:451,command:'DATA'}),'retry');assert.equal(failureOutcome({responseCode:550}),'permanent-failure');assert.equal(failureOutcome({code:'ESOCKET',originalCode:'ECONNREFUSED'}),'retry');assert.equal(failureOutcome({code:'EDNS'}),'retry');
 for(const e of [{code:'ECONNECTION',command:'CONN'},{code:'ETIMEDOUT'},{code:'EABORT'},null,{},new Error('synthetic')])assert.equal(failureOutcome(e),'unverified');
 assert.equal(failureOutcome({originalCode:'ECONNREFUSED'},true),'unverified');assert.equal(failureOutcome({responseCode:450},true),'unverified');
 assert.equal(MAX_ATTEMPTS,3);assert.ok(LEASE_MS>45000);
});
test('worker only needs database and SMTP; fast mode is local capture only',()=>{
 const local={NODE_ENV:'test',MONGODB_URI:'mongodb://127.0.0.1:27017/smilix_test',SMTP_HOST:'127.0.0.1',SMTP_FROM:'qa@example.invalid',SMTP_USER:'qa',SMTP_PASSWORD:'synthetic-only',SMTP_ALLOW_INSECURE_LOCAL:'true'};
 assert.equal(readNotificationWorkerConfig(local).pollMs,2000);assert.equal(readNotificationWorkerConfig({...local,NOTIFICATION_TEST_FAST:'true'}).retryBaseMs,40);assert.throws(()=>readNotificationWorkerConfig({...local,SMTP_HOST:''}));assert.throws(()=>readNotificationWorkerConfig({...local,NODE_ENV:'production',NOTIFICATION_TEST_FAST:'true'}));
 const api=readApiConfig({NODE_ENV:'test',MONGODB_URI:local.MONGODB_URI,JWT_SECRET:'synthetic-only-32-character-config-secret',BOOKING_EMAIL_ENABLED:'true'});assert.equal(api.emailEnabled,true);assert.equal(api.smtp,null);
});

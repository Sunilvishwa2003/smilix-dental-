import test from 'node:test';import assert from 'node:assert/strict';
import {submissionIdentity,sameSubmission} from './submission.js';
import {readApiConfig} from './config.js';
test('submission identities validate keys and reject changed payload replay',()=>{
 const key='12345678-1234-4234-8234-123456789abc',a=submissionIdentity(key,{message:'Synthetic enquiry'});
 assert.deepEqual(a,submissionIdentity(key,{message:'Synthetic enquiry'}));assert.deepEqual(submissionIdentity(undefined,{}),{});
 assert.throws(()=>submissionIdentity('bad-key',{}));assert.doesNotThrow(()=>sameSubmission(a,a));assert.throws(()=>sameSubmission(a,submissionIdentity(key,{message:'Different request'})));
});
test('explicitly disabled booking email needs no SMTP and ignores stale partial settings',()=>{
 const config=readApiConfig({NODE_ENV:'development',MONGODB_URI:'mongodb://127.0.0.1:27017/smilix_test',JWT_SECRET:'test-only-123456789012345678901234567890',BOOKING_EMAIL_ENABLED:'false',SMTP_HOST:'stale.invalid'});
 assert.equal(config.emailEnabled,false);assert.equal(config.smtp,null);
});

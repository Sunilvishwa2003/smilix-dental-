import {test} from 'node:test';
import assert from 'node:assert/strict';
import {localDemoMode,readNotificationWorkerConfig} from './config.js';
test('demo requires explicit loopback target and cannot enable outbound mail or production',()=>{
 const good={SMILIX_DEMO_MODE:'true',NODE_ENV:'development',MONGODB_URI:'mongodb://127.0.0.1:27017/smilix_demo_local',BOOKING_EMAIL_ENABLED:'false'};
 assert.equal(localDemoMode(good),true);
 for(const changes of [{NODE_ENV:'production'},{MONGODB_URI:'mongodb://127.0.0.1:27017/smilix_development'},{MONGODB_URI:'mongodb+srv://example.invalid/smilix_demo_local'},{BOOKING_EMAIL_ENABLED:'true'},{SMTP_HOST:'example.invalid'},{SMILIX_DEMO_MODE:'false'}])assert.throws(()=>localDemoMode({...good,...changes}));
 assert.throws(()=>readNotificationWorkerConfig(good),/never process/);
 assert.equal(localDemoMode({NODE_ENV:'development',MONGODB_URI:'mongodb://127.0.0.1:27017/smilix_development'}),false);
});

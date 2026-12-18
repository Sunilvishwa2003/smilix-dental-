import test from 'node:test';
import assert from 'node:assert/strict';
import {databaseUri} from './config.js';

const validate=(uri:string)=>databaseUri({NODE_ENV:'production',MONGODB_URI:uri});
const isolationError={message:'Production MONGODB_URI requires a separate non-local database with verified TLS'};
const atlas='mongodb+srv://synthetic-user:synthetic-password@cluster.example.invalid/';

test('Atlas SRV permits implicit TLS with an explicit isolated database',()=>{
 for(const suffix of ['smilix_internship','smilix_internship?retryWrites=true&w=majority','smilix_internship?tls=true','smilix_internship?tlsInsecure=false&tlsAllowInvalidCertificates=false&tlsAllowInvalidHostnames=false']){
  const uri=atlas+suffix;assert.equal(validate(uri),uri);
 }
});

test('missing and disallowed database names trigger the exact production isolation error',()=>{
 for(const name of ['', '?retryWrites=true&w=majority','admin','local','test','ADMIN','smilix_development','mydevelopmentdb','demo','smilix-demo','smilix_demo_local','smilix_test_123','smilix-qa','smilix_%64emo'])assert.throws(()=>validate(atlas+name),isolationError);
});

test('local hosts and every prohibited TLS option retain the exact isolation error',()=>{
 for(const host of ['localhost','sub.localhost','127.0.0.1','127.1','2130706433','0.0.0.0','[::]','[::1]','[0:0:0:0:0:0:0:1]','[::ffff:127.0.0.1]','remote.invalid,localhost'])assert.throws(()=>validate(`mongodb://${host}/smilix_internship?tls=true`),isolationError);
 for(const option of ['tls=false','ssl=false','tlsInsecure=true','tlsAllowInvalidCertificates=true','tlsAllowInvalidHostnames=true','sslValidate=false','TLS=false']){
  assert.throws(()=>validate(atlas+'smilix_internship?'+option),isolationError);
  assert.throws(()=>validate(atlas+'smilix_internship?retryWrites=true&'+option),isolationError);
 }
});

test('standard MongoDB needs explicit TLS; malformed inputs have distinct errors',()=>{
 assert.equal(validate('mongodb://remote.invalid/smilix_internship?tls=true'),'mongodb://remote.invalid/smilix_internship?tls=true');
 assert.equal(validate('mongodb://remote.invalid/smilix_internship?ssl=true'),'mongodb://remote.invalid/smilix_internship?ssl=true');
 assert.throws(()=>validate('mongodb://remote.invalid/smilix_internship'),{message:'Production MongoDB requires SRV TLS or tls=true'});
 assert.throws(()=>validate(''),{message:'MONGODB_URI is required'});
 assert.throws(()=>validate('https://remote.invalid/db'),{message:'MONGODB_URI must use the MongoDB protocol'});
 assert.throws(()=>validate(atlas+'%ZZ'),{message:'Invalid production MONGODB_URI host or database'});
});

import {createHash} from 'node:crypto';
export function submissionIdentity(header:unknown,input:unknown){
 if(header===undefined)return {};
 if(typeof header!=='string'||!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(header))throw Object.assign(new Error('Invalid submission key'),{status:400});
 return {submissionKey:header.toLowerCase(),submissionHash:createHash('sha256').update(JSON.stringify(input)).digest('hex')};
}
export function sameSubmission(existing:{submissionHash?:string|null},identity:{submissionHash?:string}){
 if(existing.submissionHash!==identity.submissionHash)throw Object.assign(new Error('Submission key already belongs to another request'),{status:409});
}

export type SubmissionAttempt={body:string;key:string};
export function submissionAttempt(previous:SubmissionAttempt|null,body:string):SubmissionAttempt{
 return previous?.body===body?previous:{body,key:crypto.randomUUID()};
}

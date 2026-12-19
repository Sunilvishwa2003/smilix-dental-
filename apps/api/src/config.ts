type Environment = Record<string, string | undefined>;
export function adminCookieOptions(production:boolean){
 return {httpOnly:true,secure:production,sameSite:production?'none' as const:'lax' as const,path:'/'};
}
export function assertDevelopmentSeedTarget(env:Environment){
 if(env.NODE_ENV==='production'||!/^mongodb:\/\/(127\.0\.0\.1|localhost):27017\/(smilix_development|smilix_(system|cloudinary_test|media_compat)_\d+)$/.test(env.MONGODB_URI||''))throw new Error('Development seed requires an explicitly named loopback development or disposable test database');
}
export const DEMO_DATABASE = 'smilix_demo_local';
export const DEMO_BATCH = 'smilix-local-demo-v1';
export function localDemoMode(env:Environment){
  const demo=env.SMILIX_DEMO_MODE==='true';
  if(demo&&(env.NODE_ENV!=='development'||env.MONGODB_URI!==`mongodb://127.0.0.1:27017/${DEMO_DATABASE}`||env.BOOKING_EMAIL_ENABLED!=='false'||['SMTP_HOST','SMTP_FROM','SMTP_USER','SMTP_PASSWORD'].some(k=>!!env[k])))throw new Error('Demo mode requires the dedicated loopback demo database, development mode and disabled outbound email');
  if(!demo&&env.MONGODB_URI?.split('?')[0].endsWith('/'+DEMO_DATABASE))throw new Error('The demo database requires explicit local demo mode');
  return demo;
}
export type SmtpConfig = {host:string;port:number;from:string;user:string;password:string;insecureLocal:boolean};
export function publicOrigin(value:string|undefined,key:string,production:boolean,fallback?:string){
  const input=value||(!production?fallback:undefined);
  if(!input)throw new Error(`${key} is required`);
  try{const u=new URL(input);const h=u.hostname.toLowerCase().replace(/^\[|\]$/g,'');
    if(!['http:','https:'].includes(u.protocol)||u.hostname.includes('*')||u.username||u.password||u.pathname!=='/'||u.search||u.hash)throw Error();
    if(production&&(u.protocol!=='https:'||h==='localhost'||h.endsWith('.localhost')||/^(127\.|0\.0\.0\.0$|::1$|::$|::ffff:)/.test(h)))throw Error();
    return u.origin;
  }catch{throw new Error(`${key} must be an absolute ${production?'non-local HTTPS':'HTTP(S)'} origin without credentials, paths or query strings`)}
}
export function allowedWebOrigins(env:Environment,primaryOrigin:string,production:boolean){
  const configured=env.WEB_ORIGINS;
  if(configured===undefined||configured.trim()==='')return [primaryOrigin];
  const additional=configured.split(',').map(value=>{
    if(!value.trim())throw new Error('WEB_ORIGINS must be a comma-separated list of exact origins');
    return publicOrigin(value.trim(),'WEB_ORIGINS',production);
  });
  return [...new Set([primaryOrigin,...additional])];
}
export function smtpConfig(env:Environment):SmtpConfig|null{
  const keys=['SMTP_HOST','SMTP_FROM','SMTP_USER','SMTP_PASSWORD'] as const;
  if(!keys.some(k=>env[k]))return null;
  const missing=keys.filter(k=>!env[k]?.trim());if(missing.length)throw new Error(`Incomplete SMTP configuration: ${missing.join(', ')}`);
  const host=env.SMTP_HOST!,from=env.SMTP_FROM!,port=Number(env.SMTP_PORT||587);
  if(!/^[A-Za-z0-9.-]+$/.test(host)||!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(from)||/[\r\n]/.test(env.SMTP_USER!))throw new Error('Invalid SMTP_HOST, SMTP_FROM or SMTP_USER');
  if(!Number.isInteger(port)||port<1||port>65535)throw new Error('SMTP_PORT must be an integer from 1 to 65535');
  const insecureLocal=env.SMTP_ALLOW_INSECURE_LOCAL==='true';
  if(insecureLocal&&(env.NODE_ENV==='production'||!['localhost','127.0.0.1'].includes(host)))throw new Error('Insecure SMTP is restricted to explicit local non-production tests');
  return {host,port,from,user:env.SMTP_USER!,password:env.SMTP_PASSWORD!,insecureLocal};
}
export function databaseUri(env:Environment){
  const uri=env.MONGODB_URI,production=env.NODE_ENV==='production';
  if(!uri)throw new Error('MONGODB_URI is required');
  if(!/^mongodb(?:\+srv)?:\/\//.test(uri))throw new Error('MONGODB_URI must use the MongoDB protocol');
  if(production){
    const authority=uri.split('://')[1].split('/')[0].split('@').at(-1)!;
    let localHost=false,database='';
    try{database=decodeURIComponent(uri.split('://')[1].split('/')[1]?.split('?')[0]||'');localHost=authority.split(',').some(host=>{const h=new URL(`http://${host}`).hostname.toLowerCase().replace(/^\[|\]$/g,'');return h==='localhost'||h.endsWith('.localhost')||/^(127\.|0\.0\.0\.0$|::1$|::$|::ffff:)/.test(h)})}catch{throw new Error('Invalid production MONGODB_URI host or database')}
    if(localHost||!database||/^(admin|local|test)$|development|(^|[_-])(demo|test|qa)([_-]|$)/i.test(database)||/[?&](tls|ssl)=false|[?&](tlsInsecure|tlsAllowInvalidCertificates|tlsAllowInvalidHostnames)=true|[?&]sslValidate=false/i.test(uri))throw new Error('Production MONGODB_URI requires a separate non-local database with verified TLS');
    if(!uri.startsWith('mongodb+srv:')&&!/[?&](tls|ssl)=true/i.test(uri))throw new Error('Production MongoDB requires SRV TLS or tls=true');
  }
  return uri;
}
export function readApiConfig(env:Environment){
  const demo=localDemoMode(env);
  if(env.NODE_ENV&&!['development','test','production'].includes(env.NODE_ENV))throw new Error('NODE_ENV must be development, test or production');
  const production=env.NODE_ENV==='production';const secret=env.JWT_SECRET,uri=env.MONGODB_URI;
  if(!secret||secret.length<32||!uri)throw new Error('Set MONGODB_URI and a JWT_SECRET of at least 32 characters');
  databaseUri(env);
  if(production&&(/^(replace|change|your-|example)/i.test(secret)||new Set(secret).size<8))throw new Error('Production JWT_SECRET must be a unique random secret');
  const origin=publicOrigin(env.WEB_ORIGIN,'WEB_ORIGIN',production,'http://localhost:3000');
  const origins=allowedWebOrigins(env,origin,production);
  const apiOrigin=publicOrigin(env.API_PUBLIC_URL,'API_PUBLIC_URL',production,'http://localhost:4000');
  if(production&&env.TRUST_PROXY_HOPS===undefined)throw new Error('TRUST_PROXY_HOPS must be explicitly configured in production');
  const proxyHops=Number(env.TRUST_PROXY_HOPS??0);if(!Number.isInteger(proxyHops)||proxyHops<0||proxyHops>5)throw new Error('TRUST_PROXY_HOPS must be an integer from 0 to 5');
  const mediaProvider=env.MEDIA_STORAGE_PROVIDER||(production?'cloudinary':'local');
  if(!['local','cloudinary'].includes(mediaProvider)||production&&mediaProvider!=='cloudinary')throw new Error('Use local or cloudinary media; production requires cloudinary');
  if(mediaProvider==='cloudinary'&&['CLOUDINARY_CLOUD_NAME','CLOUDINARY_API_KEY','CLOUDINARY_API_SECRET'].some(k=>!env[k]?.trim()))throw new Error('Cloudinary requires CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET');
  const port=Number(env.PORT||4000);if(!Number.isInteger(port)||port<1||port>65535)throw new Error('PORT must be an integer from 1 to 65535');
  if(env.BOOKING_EMAIL_ENABLED!==undefined&&!['true','false'].includes(env.BOOKING_EMAIL_ENABLED))throw new Error('BOOKING_EMAIL_ENABLED must be true or false');
  const smtp=env.BOOKING_EMAIL_ENABLED==='false'?null:smtpConfig(env);
  const emailEnabled=env.BOOKING_EMAIL_ENABLED===undefined?!!smtp:env.BOOKING_EMAIL_ENABLED==='true';
  return {production,secret,uri,origin,origins,apiOrigin,proxyHops,mediaProvider,port,smtp,emailEnabled,demo};
}

export function readNotificationWorkerConfig(env:Environment){
  if(env.SMILIX_DEMO_MODE==='true'||env.MONGODB_URI?.split('?')[0].endsWith('/'+DEMO_DATABASE))throw new Error('Notification workers must never process the local demo database');
  if(env.NODE_ENV&&!['development','test','production'].includes(env.NODE_ENV))throw new Error('NODE_ENV must be development, test or production');
  const uri=databaseUri(env),smtp=smtpConfig(env);if(!smtp)throw new Error('Notification worker requires SMTP_HOST, SMTP_FROM, SMTP_USER and SMTP_PASSWORD');
  const fast=env.NOTIFICATION_TEST_FAST==='true';if(fast&&(env.NODE_ENV!=='test'||!smtp.insecureLocal))throw new Error('Fast worker settings require the local test SMTP capture');
  return {uri,smtp,pollMs:fast?50:2000,retryBaseMs:fast?40:30000};
}

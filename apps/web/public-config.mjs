/** @param {Record<string, string | undefined>} env */
export function publicConfiguration(env){
 if(env.NODE_ENV&&!['development','test','production'].includes(env.NODE_ENV))throw Error('NODE_ENV must be development, test or production');
 const production=env.NODE_ENV==='production';
 for(const key of ['NEXT_PUBLIC_VERCEL_SERVICES','NEXT_PUBLIC_SAME_ORIGIN_API','NEXT_PUBLIC_BOOKING_EMAIL_ENABLED','NEXT_PUBLIC_INTERNSHIP_DEMO'])if(env[key]!==undefined&&!['true','false'].includes(env[key]))throw Error(key+' must be true or false');
 if(env.NEXT_PUBLIC_INTERNSHIP_DEMO==='true'&&(env.NEXT_PUBLIC_BOOKING_EMAIL_ENABLED!=='false'||env.NEXT_PUBLIC_SITE_APPROVED==='true'))throw Error('Internship demo requires disabled email and indexing');
 for(const [key,value]of Object.entries(env))if(value&&/^NEXT_PUBLIC_.*(SECRET|PASSWORD|MONGODB|SMTP|API_KEY|TOKEN|PRIVATE)/i.test(key))throw Error(`Server-only configuration must not use ${key}`);
 /** @param {string} key @param {string} fallback */
 const origin=(key,fallback)=>{const value=env[key]||(!production?fallback:'');if(!value)throw Error(`${key} is required in production`);try{const u=new URL(value),h=u.hostname.replace(/^\[|\]$/g,'').toLowerCase();if(!['http:','https:'].includes(u.protocol)||u.hostname.includes('*')||u.username||u.password||u.pathname!=='/'||u.search||u.hash||production&&(u.protocol!=='https:'||h==='localhost'||h.endsWith('.localhost')||/^(127\.|0\.0\.0\.0$|::1$|::$|::ffff:)/.test(h)))throw Error();return u.origin}catch{throw Error(`${key} must be a valid ${production?'non-local HTTPS':'HTTP(S)'} origin`)}};
 const site=origin('NEXT_PUBLIC_SITE_URL','http://localhost:3000');
 // Services bindings are unavailable at build time and in middleware. Only
 // public site configuration is used there; functions resolve the binding.
 const services=env.NEXT_PUBLIC_VERCEL_SERVICES==='true';
 if(services&&env.NEXT_PUBLIC_SAME_ORIGIN_API!=='true')throw Error('Vercel Services requires same-origin browser API requests');
 const api=services?site:origin('NEXT_PUBLIC_API_URL','http://localhost:4000');if(!services&&env.NEXT_PUBLIC_SAME_ORIGIN_API==='true'&&api===site)throw Error('API gateway upstream must differ from the frontend origin');return {api,site};
}

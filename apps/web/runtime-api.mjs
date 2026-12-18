/** Resolve each server request lazily, preserving a binding's base path.
 * @param {string} path
 * @param {Record<string,string|undefined>} env
 * @param {boolean} browser
 */
export function runtimeApiUrl(path,env,browser=false){
 if(!/^\/api(?:\/|\?|$)/.test(path)||path.includes('..'))throw Error('Expected an application API path');
 const services=env.NEXT_PUBLIC_VERCEL_SERVICES==='true';
 if(browser&&(services||env.NEXT_PUBLIC_SAME_ORIGIN_API==='true'))return path;
 if(services){
  const binding=env.SMILIX_API_URL;
  if(!binding)throw Error('SMILIX_API_URL service binding is unavailable at runtime');
  const base=new URL(binding);
  if(!['http:','https:'].includes(base.protocol)||base.username||base.password||base.search||base.hash)throw Error('Invalid API service binding');
  return new URL(path.slice(1),base.href.replace(/\/?$/,'/')).href;
 }
 const upstream=env.NEXT_PUBLIC_API_URL||(env.NODE_ENV!=='production'?'http://localhost:4000':'');
 if(!upstream)throw Error('NEXT_PUBLIC_API_URL is required outside Vercel Services');
 return `${upstream.replace(/\/$/,'')}${path}`;
}

// Nonces protect executable inline scripts; existing React style attributes and
// the approved HTTPS media URL fields require the explicitly scoped allowances.
export function contentSecurityPolicy({api,nonce,production}){
 if(!/^[a-f0-9]{32}$/.test(nonce))throw Error('Invalid CSP nonce');
 const origin=new URL(api).origin;
 return ["default-src 'self'",`script-src 'self' ${production?`'nonce-${nonce}' 'strict-dynamic'`:"'unsafe-inline' 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com","font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: blob: https:",`connect-src 'self' ${origin}${production?'':' ws: wss:'}`,
  "media-src 'self' blob: https:","worker-src 'self' blob:","frame-src https://www.google.com https://maps.google.com https://www.youtube-nocookie.com https://player.vimeo.com",
  "object-src 'none'","base-uri 'self'","form-action 'self'","frame-ancestors 'none'",...(production?['upgrade-insecure-requests']:[])].join('; ');
}

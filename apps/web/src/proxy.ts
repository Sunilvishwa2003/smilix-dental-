import {NextResponse,type NextRequest} from 'next/server';
import {publicConfiguration} from '../public-config.mjs';
import {contentSecurityPolicy} from '../security-policy.mjs';

export function proxy(request:NextRequest){
 const nonce=crypto.randomUUID().replaceAll('-','');
 const {api}=publicConfiguration(process.env);
 const policy=contentSecurityPolicy({api,nonce,production:process.env.NODE_ENV==='production'});
 const headers=new Headers(request.headers);
 // Overwrite browser-supplied values; Next extracts the nonce for its scripts.
 headers.set('x-nonce',nonce);headers.set('Content-Security-Policy',policy);
 const response=NextResponse.next({request:{headers}});
 response.headers.set('Content-Security-Policy',policy);
 if(process.env.NEXT_PUBLIC_SITE_APPROVED!=='true'||request.nextUrl.pathname.startsWith('/admin'))response.headers.set('X-Robots-Tag','noindex, nofollow, noarchive');
 return response;
}
export const config={matcher:['/((?!_next/static|_next/image|assets/|models/|icon.svg|favicon.ico).*)']};

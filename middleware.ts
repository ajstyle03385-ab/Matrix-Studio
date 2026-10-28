import { NextRequest, NextResponse } from 'next/server';
import {READER_COOKIE,READER_LIFETIME,readerId,newReaderSession} from './lib/reader-session';
import { canonicalPath, createRateLimiter, sameOrigin, securityHeaders } from './lib/security';
import { searchIndexingAllowed } from './lib/indexing-policy';
const allow=createRateLimiter();
export async function middleware(request:NextRequest) {
  const url=new URL(request.url), path=url.pathname;
  const development=process.env.NODE_ENV!=='production';
  const nonce=btoa(crypto.randomUUID());
  const policy=securityHeaders(nonce,development);
  const crawlerMeta=path==='/robots.txt'||path==='/sitemap.xml';
  const finish=(response:NextResponse)=>{
    for(const [name,value] of Object.entries(policy))response.headers.set(name,value);
    // HTML includes request-specific nonces and, on some pages, account controls.
    // Public immutable assets are excluded by the matcher and retain their caching.
    response.headers.set('Cache-Control',crawlerMeta&&searchIndexingAllowed(process.env)?'public, max-age=3600':'private, no-store');
    if(path.startsWith('/api/')||path.startsWith('/admin')||path==='/author'||!searchIndexingAllowed(process.env))response.headers.set('X-Robots-Tag','noindex, nofollow');
    return response;
  };
  if(!['GET','HEAD','OPTIONS'].includes(request.method)&&!sameOrigin(request))return finish(NextResponse.json({error:'Invalid request origin.'},{status:403}));
  const sensitive=path==='/api/calculate'||path.startsWith('/api/admin/')||path==='/api/reports';
  if(sensitive && request.method!=='OPTIONS'){
    // CF-Connecting-IP is trusted only when the origin is behind the Cloudflare edge.
    const ip=process.env.VERCEL?request.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim():request.headers.get('cf-connecting-ip');
    const key=(ip||'local')+':'+(path.startsWith('/api/admin/')?'admin':path);
    if(!allow(key,path==='/api/calculate'?30:60))return finish(NextResponse.json({error:'Too many requests. Please try again in a minute.'},{status:429,headers:{'Retry-After':'60'}}));
  }
  if(['GET','HEAD'].includes(request.method)){
    const canonical=canonicalPath(path);
    if(canonical!==path){url.pathname=canonical;return finish(NextResponse.redirect(url,308));}
  }
  const headers=new Headers(request.headers);
  headers.set('x-nonce',nonce);headers.set('x-site-path',path);headers.set('x-site-locale',path==='/es'||path.startsWith('/es/')?'es':'en');headers.set('content-security-policy',policy['Content-Security-Policy']);
  let readerToken:string|null=null;
  if(!crawlerMeta && !await readerId(request.cookies.get(READER_COOKIE)?.value)){
    readerToken=await newReaderSession();
    if(readerToken){
      const pairs=(request.headers.get('cookie')||'').split(';').map(s=>s.trim()).filter(s=>s&&!s.startsWith(READER_COOKIE+'='));
      headers.set('cookie',[...pairs,`${READER_COOKIE}=${readerToken}`].join('; '));
    }
  }
  const response=NextResponse.next({request:{headers}});
  if(readerToken)response.cookies.set(READER_COOKIE,readerToken,{httpOnly:true,sameSite:'lax',secure:url.protocol==='https:',path:'/',maxAge:READER_LIFETIME});
  return finish(response);
}
export const config={matcher:['/((?!_next/|assets/|@|node_modules/|api/blog/media/|favicon\\.|.*\\.(?:css|js|svg|png|jpg|jpeg|webp|woff2)$).*)']};

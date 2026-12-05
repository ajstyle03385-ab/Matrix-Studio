// Shared request policy; no credentials or request bodies are logged.
export function sameOrigin(request: Request) {
  if (request.headers.get('sec-fetch-site') === 'cross-site') return false;
  const origin = request.headers.get('origin');
  return !origin || origin === new URL(request.url).origin;
}
export function canonicalPath(path: string) {
  // Normalize public page paths only; never rewrite case-sensitive asset IDs.
  if (/^\/es(?:\/(?:about-us|contact-us|dmca|terms-and-conditions))?\/*$/i.test(path))return path.toLowerCase().replace(/\/+$/, '');
  if (!/^\/(?:blog(?:\/[a-z0-9-]+)?|about-us|contact-us|dmca|terms-and-conditions|privacy-policy|guides(?:\/[a-z0-9-]+)?|author(?:\/[a-z0-9-]+)?)\/*$/i.test(path)) return path;
  return path.toLowerCase().replace(/\/+$/, '');
}
export function securityHeaders(nonce: string, development: boolean): Record<string,string> {
  return {
    'Content-Security-Policy': ["default-src 'self'", `script-src 'self' 'nonce-${nonce}'${development ? " 'unsafe-eval'" : ''}`, "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com", "font-src 'self' https://fonts.gstatic.com", "img-src 'self' data: blob:", `connect-src 'self'${development ? ' ws: wss:' : ''}`, "object-src 'none'", "base-uri 'self'", "form-action 'self'"].join('; '),
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  };
}
// Best-effort per-isolate protection. Hosting must additionally enforce edge limits.
export function createRateLimiter(maxKeys=10000) {
  const windows=new Map<string,{count:number;expires:number}>();
  return (key:string,limit:number,now=Date.now())=>{
    const current=windows.get(key);
    if(current && current.expires>now){if(current.count>=limit)return false;current.count++;return true;}
    if(windows.size>=maxKeys){for(const [k,v] of windows){if(v.expires<=now)windows.delete(k);}}
    if(windows.size>=maxKeys) return false;
    windows.set(key,{count:1,expires:now+60000});return true;
  };
}
export class RequestBodyError extends Error { constructor(public status:number,message:string){super(message);} }
export async function readLimitedBytes(request:Request,maxBytes:number) {
  if(Number(request.headers.get('content-length'))>maxBytes)throw new RequestBodyError(413,'Request too large.');
  const reader=request.body?.getReader();if(!reader)return new Uint8Array();
  const chunks:Uint8Array[]=[];let size=0;
  try {while(true){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>maxBytes){await reader.cancel();throw new RequestBodyError(413,'Request too large.');}chunks.push(value);}}finally{reader.releaseLock();}
  const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}return bytes;
}

export async function readLimitedBody(request:Request,maxBytes:number){return new TextDecoder().decode(await readLimitedBytes(request,maxBytes));}

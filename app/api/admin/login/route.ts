import { getDatabaseClient } from '@/db';
const env=process.env;
import { ADMIN_COOKIE, validOrigin } from '@/lib/blog-auth';
import { createSession, SESSION_SECONDS, verifyPassword } from '@/lib/admin-crypto';
import { readLimitedBody, RequestBodyError } from '@/lib/security';
function cookie(request:Request,value:string,age:number){return `${ADMIN_COOKIE}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${age}${new URL(request.url).protocol==='https:'?'; Secure':''}`;}
export async function POST(request:Request){
 if(!validOrigin(request))return Response.json({error:'Invalid request origin.'},{status:403});
 if(!env.TURSO_DATABASE_URL || !env.BLOG_ADMIN_USERNAME || !env.BLOG_ADMIN_PASSWORD_HASH || !env.BLOG_SESSION_SECRET || env.BLOG_SESSION_SECRET.length<32)return Response.json({error:'Admin login is not configured.'},{status:503});
 try {
 const raw=JSON.parse(await readLimitedBody(request,2048));
 if(typeof raw.username!=='string'||typeof raw.password!=='string'||raw.password.length>256)return Response.json({error:'Invalid username or password.'},{status:400});
 const db=getDatabaseClient();
 // Vercel supplies this header at its trusted proxy; outside Vercel use a shared bucket.
 const ip=env.VERCEL?request.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim():'local';
 const now=Date.now(),key='login:'+(ip||'unknown');
 await db.execute({sql:'DELETE FROM admin_login_attempts WHERE expires_at <= ?',args:[now]});
 const result=await db.execute({sql:'INSERT INTO admin_login_attempts (key, attempts, expires_at) VALUES (?, 1, ?) ON CONFLICT(key) DO UPDATE SET attempts=attempts+1 RETURNING attempts',args:[key,now+15*60*1000]});
 const attempt=result.rows[0];
 if(!attempt || Number(attempt.attempts)>5)return Response.json({error:'Too many login attempts. Try again in 15 minutes.'},{status:429,headers:{'Retry-After':'900'}});
 const valid=await verifyPassword(raw.password,env.BLOG_ADMIN_PASSWORD_HASH);
 if(!valid || raw.username!==env.BLOG_ADMIN_USERNAME)return Response.json({error:'Invalid username or password.'},{status:401});
 await db.execute({sql:'DELETE FROM admin_login_attempts WHERE key = ?',args:[key]});
 const token=await createSession(env.BLOG_SESSION_SECRET+env.BLOG_ADMIN_PASSWORD_HASH);
 return Response.json({ok:true},{headers:{'Set-Cookie':cookie(request,token,SESSION_SECONDS),'Cache-Control':'no-store'}});
 }catch(error){return Response.json({error:error instanceof SyntaxError?'Invalid login request.':'Login unavailable. Please try again.'},{status:error instanceof RequestBodyError?error.status:error instanceof SyntaxError?400:503});}
}
export async function DELETE(request:Request){
 if(!validOrigin(request))return Response.json({error:'Invalid request origin.'},{status:403});
 return Response.json({ok:true},{headers:{'Set-Cookie':cookie(request,'',0),'Cache-Control':'no-store'}});
}

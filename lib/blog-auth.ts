import { sameOrigin } from './security';
import { env } from 'cloudflare:workers';
import { cookies } from 'next/headers';
import { verifySession } from './admin-crypto';
export const ADMIN_COOKIE='matrix_admin';
export async function isBlogAdmin(){
 if(!env.BLOG_SESSION_SECRET || env.BLOG_SESSION_SECRET.length<32 || !env.BLOG_ADMIN_PASSWORD_HASH)return false;
 const token=(await cookies()).get(ADMIN_COOKIE)?.value;
 return !!token && verifySession(token,env.BLOG_SESSION_SECRET+env.BLOG_ADMIN_PASSWORD_HASH);
}
export function validOrigin(req:Request){return sameOrigin(req);}

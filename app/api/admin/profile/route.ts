import {getDb} from '@/db';
import {authorProfiles} from '@/db/schema';
import {eq} from 'drizzle-orm';
import {isBlogAdmin,validOrigin} from '@/lib/blog-auth';
import {validateAuthor} from '@/lib/author-policy';
import {readLimitedBody,RequestBodyError} from '@/lib/security';
export async function GET(){if(!await isBlogAdmin())return Response.json({error:'Administrator access is required.'},{status:403});try{const rows=await getDb().select().from(authorProfiles);return Response.json({profiles:rows.map(profile=>({...profile,links:JSON.parse(profile.linksJson)}))},{headers:{'Cache-Control':'no-store'}});}catch{return Response.json({error:'Author profiles are unavailable. Apply the author profile database migration.'},{status:503});}}
export async function PUT(request:Request){
 if(!await isBlogAdmin())return Response.json({error:'Administrator access is required.'},{status:403});
 if(!validOrigin(request))return Response.json({error:'Invalid request origin.'},{status:403});
 let input,raw;try{raw=JSON.parse(await readLimitedBody(request,15000));input=validateAuthor(raw);if(!input.name)throw new Error('Enter an author name.');if(raw.userId!==undefined && (typeof raw.userId!=='string'||raw.userId.length>200))throw new Error('Invalid author.');}catch(e){return Response.json({error:e instanceof SyntaxError?'Send valid JSON.':e instanceof Error?e.message:'Invalid profile.'},{status:e instanceof RequestBodyError?e.status:400});}
 try{const db=getDb();const userId=raw.userId||crypto.randomUUID();const [old]=await db.select().from(authorProfiles).where(eq(authorProfiles.userId,userId));if(raw.userId&&!old)return Response.json({error:'Author not found.'},{status:404});if(old&&old.slug!==input.slug)return Response.json({error:'The profile URL cannot change after saving; this preserves article links.'},{status:409});const {links,...fields}=input;const values={...fields,userId,linksJson:JSON.stringify(links),updatedAt:Date.now()};await db.insert(authorProfiles).values(values).onConflictDoUpdate({target:authorProfiles.userId,set:values});return Response.json({profile:{...values,links}});}catch{return Response.json({error:'Profile could not be saved. The URL may already be in use.'},{status:409});}
}

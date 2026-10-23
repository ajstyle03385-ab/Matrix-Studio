import { getChatGPTUser } from '@/app/chatgpt-auth';
import { readLimitedBody, RequestBodyError } from '@/lib/security';
import { getDb } from '@/db';
import { blogPosts,authorProfiles,articleAuthors } from '@/db/schema';
import { and,desc,eq,sql } from 'drizzle-orm';
import { isBlogAdmin,validOrigin } from '@/lib/blog-auth';
import { validatePost } from '@/lib/blog-policy';
import { HOME_GUIDE_SLUG } from '@/lib/home-guide';
export async function GET(){if(!await isBlogAdmin())return Response.json({error:'Blog administrator access is required.'},{status:403});try{const db=getDb();const posts=await db.select().from(blogPosts).orderBy(desc(blogPosts.updatedAt));const links=await db.select().from(articleAuthors);const linked=new Map(links.map(row=>[row.postId,row.userId]));return Response.json({posts:posts.map(post=>({...post,authorId:linked.get(post.id)||'',useAuthorProfile:linked.has(post.id)}))},{headers:{'Cache-Control':'no-store'}});}catch{return Response.json({error:'Articles could not be loaded. Check the database migrations and try again.'},{status:503});}}
export async function POST(req:Request){
 if(!await isBlogAdmin())return Response.json({error:'Blog administrator access is required.'},{status:403});
 if(!validOrigin(req))return Response.json({error:'Invalid request origin.'},{status:403});
 let raw:Record<string,unknown>,input;
 try{const text=await readLimitedBody(req,110000);if(text.length>110000)return Response.json({error:'Article is too large.'},{status:413});raw=JSON.parse(text);input=validatePost(raw);}catch(e){return Response.json({error:e instanceof Error?e.message:'Invalid article.'},{status:e instanceof RequestBodyError?e.status:400});}
 try{const db=getDb(),now=Date.now();const user=raw.useAuthorProfile===true&&!raw.authorId?await getChatGPTUser():null;const authorId=raw.useAuthorProfile===false?'':typeof raw.authorId==='string'&&raw.authorId?raw.authorId:(raw.useAuthorProfile===true?user?.userId||'':'');const useProfile=!!authorId;if(raw.useAuthorProfile===true&&!authorId)return Response.json({error:'Select a saved author.'},{status:400});
 if(useProfile){const [profile]=await db.select().from(authorProfiles).where(and(eq(authorProfiles.userId,authorId),eq(authorProfiles.published,true)));if(!profile)return Response.json({error:'Publish your author profile before linking it to an article.'},{status:400});input.author=profile.name;}
 const attribution=(id:string)=>useProfile?db.insert(articleAuthors).values({postId:id,userId:authorId}).onConflictDoUpdate({target:articleAuthors.postId,set:{userId:authorId}}):db.delete(articleAuthors).where(eq(articleAuthors.postId,id));
 if(raw.id){if(typeof raw.id!=='string'||!Number.isInteger(raw.revision))return Response.json({error:'Invalid article version.'},{status:400});const [old]=await db.select().from(blogPosts).where(eq(blogPosts.id,raw.id));if(!old)return Response.json({error:'Article not found.'},{status:404});if(old.slug===HOME_GUIDE_SLUG&&input.slug!==HOME_GUIDE_SLUG)return Response.json({error:'The homepage guide URL cannot be changed.'},{status:400});if(old.revision!==raw.revision)return Response.json({error:'This article changed in another tab. Reload it before saving.'},{status:409});
 const eligible=and(eq(blogPosts.id,raw.id),eq(blogPosts.revision,old.revision));
 const link=useProfile?db.insert(articleAuthors).select(db.select({postId:blogPosts.id,userId:sql<string>`${authorId}`.as('user_id')}).from(blogPosts).where(eligible)).onConflictDoUpdate({target:articleAuthors.postId,set:{userId:authorId}}):db.delete(articleAuthors).where(and(eq(articleAuthors.postId,raw.id),sql`EXISTS (SELECT 1 FROM ${blogPosts} WHERE ${eligible})`));
 const update=db.update(blogPosts).set({...input,updatedAt:now,publishedAt:input.status==='published'?(old.publishedAt||now):null,revision:old.revision+1}).where(and(eq(blogPosts.id,raw.id),eq(blogPosts.revision,old.revision))).returning();
 const [,rows]=await db.batch([link,update]);
 if(!rows.length)return Response.json({error:'Another update was saved first. Reload this article.'},{status:409});return Response.json({post:{...rows[0],authorId,useAuthorProfile:useProfile}});}
 const id=crypto.randomUUID();const insert=db.insert(blogPosts).values({...input,id,createdAt:now,updatedAt:now,publishedAt:input.status==='published'?now:null,revision:1}).returning();const [rows]=await db.batch([insert,attribution(id)]);const post=rows[0];return Response.json({post:{...post,authorId,useAuthorProfile:useProfile}},{status:201});
 }catch(e){if(String(e).toLowerCase().includes('unique'))return Response.json({error:'That URL slug is already in use. Choose a different one.'},{status:409});return Response.json({error:'The article was not saved. Please try again.'},{status:503});}
}

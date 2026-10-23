import { readLimitedBody, RequestBodyError } from '@/lib/security';
import { getChatGPTUser } from '@/app/chatgpt-auth';
import { getDb } from '@/db';
import { reports } from '@/db/schema';
import { and, desc, eq, count } from 'drizzle-orm';
import { calculate, validateInput } from '@/lib/matrix';
export async function GET() {
 const user=await getChatGPTUser(); if(!user)return Response.json({error:'Sign in to view your saved readings.'},{status:401});
 try { const rows=await getDb().select().from(reports).where(eq(reports.userId,user.userId)).orderBy(desc(reports.createdAt)).limit(200); return Response.json({reports:rows.map(r=>({id:r.id,title:r.title,mode:r.mode,createdAt:r.createdAt,result:JSON.parse(r.resultJson)}))}); }
 catch {return Response.json({error:'Your readings could not be loaded. Please try again.'},{status:503});}
}
export async function POST(request:Request) {
 const user=await getChatGPTUser(); if(!user)return Response.json({error:'Sign in to save your reading.'},{status:401});
 if(request.headers.get('origin') && request.headers.get('origin')!==new URL(request.url).origin)return Response.json({error:'Invalid request origin.'},{status:403});
 let result;
 try {const body=await readLimitedBody(request,3000);if(body.length>3000)return Response.json({error:'Request too large.'},{status:413});result=calculate(validateInput(JSON.parse(body)));} catch(e){return Response.json({error:e instanceof Error?e.message:'Invalid details.'},{status:e instanceof RequestBodyError?e.status:400});}
 try { const db=getDb();const total=await db.select({n:count()}).from(reports).where(eq(reports.userId,user.userId));if(total[0].n>=200)return Response.json({error:'You have reached the preview limit of 200 saved readings.'},{status:409});
 const id=crypto.randomUUID(), title=result.input.mode==='compatibility'?`${result.input.name} & ${result.input.partnerName}`:result.input.name;
 await db.insert(reports).values({id,userId:user.userId,title,mode:result.input.mode,inputJson:JSON.stringify(result.input),resultJson:JSON.stringify(result),createdAt:Date.now()});return Response.json({id},{status:201});}
 catch{return Response.json({error:'Your reading was not saved. Please try again.'},{status:503});}
}
export async function DELETE(request:Request) {
 const user=await getChatGPTUser();if(!user)return Response.json({error:'Please sign in.'},{status:401});
 if(request.headers.get('origin') && request.headers.get('origin')!==new URL(request.url).origin)return Response.json({error:'Invalid request origin.'},{status:403});
 const id=new URL(request.url).searchParams.get('id');if(!id)return Response.json({error:'A report ID is required.'},{status:400});
 try {await getDb().delete(reports).where(and(eq(reports.id,id),eq(reports.userId,user.userId)));return Response.json({ok:true});}catch{return Response.json({error:'Could not delete this reading.'},{status:503});}
}
export async function PUT(request:Request){
 const user=await getChatGPTUser();if(!user)return Response.json({error:'Sign in to update your reading.'},{status:401});
 if(request.headers.get('origin')&&request.headers.get('origin')!==new URL(request.url).origin)return Response.json({error:'Invalid request origin.'},{status:403});
 let result,id:string;
 try{const body=await readLimitedBody(request,3000);if(body.length>3000)return Response.json({error:'Request too large.'},{status:413});const raw=JSON.parse(body);if(typeof raw.id!=='string'||!raw.id)throw new Error('A saved reading ID is required.');id=raw.id;result=calculate(validateInput(raw));}catch(e){return Response.json({error:e instanceof Error?e.message:'Invalid details.'},{status:e instanceof RequestBodyError?e.status:400});}
 try{const title=result.input.mode==='compatibility'?`${result.input.name} & ${result.input.partnerName}`:result.input.name;const updated=await getDb().update(reports).set({title,mode:result.input.mode,inputJson:JSON.stringify(result.input),resultJson:JSON.stringify(result)}).where(and(eq(reports.id,id),eq(reports.userId,user.userId))).returning({id:reports.id});if(!updated.length)return Response.json({error:'Saved reading not found.'},{status:404});return Response.json({id});}catch{return Response.json({error:'Your changes were not saved. Please try again.'},{status:503});}
}

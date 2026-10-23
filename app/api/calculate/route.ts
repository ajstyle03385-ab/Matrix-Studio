import { calculate, validateInput } from '@/lib/matrix';
import { readLimitedBody, RequestBodyError } from '@/lib/security';
export async function POST(request:Request) {
 let raw:unknown;
 try {raw=JSON.parse(await readLimitedBody(request,3000));}
 catch(e){return Response.json({error:e instanceof RequestBodyError?e.message:'Send valid JSON details.'},{status:e instanceof RequestBodyError?e.status:400});}
 let input;
 try {input=validateInput(raw);}catch(e){return Response.json({error:e instanceof Error?e.message:'Invalid details.'},{status:400});}
 try {return Response.json(calculate(input));}catch{return Response.json({error:'Unable to calculate. Please try again.'},{status:500});}
}

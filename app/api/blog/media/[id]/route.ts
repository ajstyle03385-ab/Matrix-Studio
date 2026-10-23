import { readImage } from '@/lib/media';
export async function GET(req:Request,{params}:{params:Promise<{id:string}>}){
 const{id}=await params;
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(id))return new Response('Not found',{status:404});
 try{
  const object=await readImage(id);
  if(!object || object.statusCode!==200)return new Response('Not found',{status:404});
  const contentType=object.blob.contentType;
  if(!['image/jpeg','image/png','image/webp'].includes(contentType))return new Response('Not found',{status:404});
  return new Response(object.stream,{headers:{'Content-Type':contentType,'Cache-Control':'public, max-age=31536000, immutable','X-Content-Type-Options':'nosniff'}});
 }catch{return new Response('Image unavailable',{status:503});}
}

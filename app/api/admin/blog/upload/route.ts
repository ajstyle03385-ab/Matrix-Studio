import { readLimitedBytes, RequestBodyError } from '@/lib/security';
import { saveImage } from '@/lib/media';
import { isBlogAdmin,validOrigin } from '@/lib/blog-auth';
import { imageType } from '@/lib/blog-policy';
export async function POST(req:Request){
 if(!await isBlogAdmin())return Response.json({error:'Blog administrator access is required.'},{status:403});
 if(!validOrigin(req))return Response.json({error:'Invalid request origin.'},{status:403});
 if(Number(req.headers.get('content-length'))>4.24*1024*1024)return Response.json({error:'Maximum image size is 4 MB.'},{status:413});
 try{const data=await new Response(await readLimitedBytes(req,4.24*1024*1024),{headers:{'Content-Type':req.headers.get('content-type')||''}}).formData(),file=data.get('file');if(!file||typeof file==='string'||file.size>4*1024*1024||file.size===0)return Response.json({error:'Choose a JPG, PNG or WebP image up to 4 MB.'},{status:400});const bytes=new Uint8Array(await file.arrayBuffer()),type=imageType(bytes);if(!type)return Response.json({error:'Only JPG, PNG and WebP images are supported.'},{status:400});if(!process.env.BLOB_READ_WRITE_TOKEN)return Response.json({error:'Image storage is not available yet.'},{status:503});const id=crypto.randomUUID();await saveImage(id,bytes,type);return Response.json({url:'/api/blog/media/'+id},{status:201});}catch(e){return Response.json({error:e instanceof RequestBodyError?e.message:'The image could not be uploaded. Please try again.'},{status:e instanceof RequestBodyError?e.status:503});}
}

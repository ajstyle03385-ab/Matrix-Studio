import { put, get } from '@vercel/blob';
// The store is private; the media route serves only validated image IDs publicly.
export async function saveImage(id:string,bytes:Uint8Array,contentType:string){
 await put('blog/'+id,Buffer.from(bytes),{access:'private',addRandomSuffix:false,contentType,cacheControlMaxAge:31536000});
}
export async function readImage(id:string){return get('blog/'+id,{access:'private',useCache:true});}

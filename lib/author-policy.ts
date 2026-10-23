export type AuthorInput={slug:string;name:string;bio:string;experience:string;expertise:string;photo:string;links:string[];published:boolean};
export function validateAuthor(raw:unknown):AuthorInput{
 if(!raw||typeof raw!=='object')throw new Error('Invalid author profile.');const data=raw as Record<string,unknown>;
 const field=(key:string,max:number)=>{if(typeof data[key]!=='string'||data[key].length>max)throw new Error(`Invalid ${key}.`);return data[key].trim();};
 const slug=field('slug',80),name=field('name',80),bio=field('bio',3000),experience=field('experience',2000),expertise=field('expertise',500),photo=field('photo',200);
 if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))throw new Error('Choose a lowercase profile URL using letters, numbers and hyphens.');
 if(photo&&!/^\/api\/blog\/media\/[0-9a-f-]{36}$/.test(photo))throw new Error('Upload the profile photograph using the image control.');
 if(typeof data.published!=='boolean')throw new Error('Choose profile visibility.');
 if(data.published&&(!name||bio.length<40))throw new Error('Add your real name and a biography of at least 40 characters before publishing.');
 if(!Array.isArray(data.links)||data.links.length>5)throw new Error('Use up to five public profile links.');
 const links=data.links.filter(value=>typeof value!=='string'||value.trim()!=='').map((value:unknown)=>{if(typeof value!=='string'||value.length>300)throw new Error('Invalid profile link.');const url=new URL(value);if(url.protocol!=='https:'||url.username||url.password)throw new Error('Profile links must use HTTPS without credentials.');return url.href;});
 return {slug,name,bio,experience,expertise,photo,links,published:data.published};
}

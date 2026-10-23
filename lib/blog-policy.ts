export function canManageBlog(user:{email:string}|null, configuredEmail:string|undefined){
 const allowed=configuredEmail?.trim().toLowerCase();
 return !!allowed && !!user?.email && user.email.trim().toLowerCase()===allowed;
}
export type PostInput={title:string;slug:string;excerpt:string;content:string;category:string;author:string;coverImage:string;coverAlt:string;status:'draft'|'published'|'archived'};
export function slugify(value:string){return value.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,80).replace(/-+$/g,'');}
export function validatePost(raw:unknown):PostInput {
 if(!raw||typeof raw!=='object')throw new Error('Invalid article.');
 const r=raw as Record<string,unknown>;
 const field=(name:string,max:number,required=false)=>{if(typeof r[name]!=='string')throw new Error(`Invalid ${name}.`);const v=(r[name] as string).trim();if(v.length>max||required&&!v)throw new Error(`${name} must contain ${required?'1–':''}${max} characters or fewer.`);return v;};
 const title=field('title',180,true),slug=field('slug',80,true),content=field('content',100000),excerpt=field('excerpt',300),category=field('category',60),author=field('author',80,true),coverImage=field('coverImage',200),coverAlt=field('coverAlt',200);
 if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))throw new Error('URL slug can contain lowercase letters, numbers and single hyphens.');
 if(coverImage&&!/^\/api\/blog\/media\/[0-9a-f-]{36}$/.test(coverImage))throw new Error('Upload a cover image using the editor.');
 if(!['draft','published','archived'].includes(String(r.status)))throw new Error('Invalid publication status.');
 if(r.status==='published'&&(!content||!excerpt))throw new Error('Add article content and a short excerpt before publishing.');
 if(coverImage&&!coverAlt)throw new Error('Add a short description for the cover image.');
 return {title,slug,content,excerpt,category,author,coverImage,coverAlt,status:r.status as PostInput['status']};
}
export function imageType(bytes:Uint8Array){if(bytes.length>=8&&[137,80,78,71,13,10,26,10].every((v,i)=>bytes[i]===v))return'image/png';if(bytes.length>=3&&bytes[0]===255&&bytes[1]===216&&bytes[2]===255)return'image/jpeg';if(bytes.length>=12&&String.fromCharCode(...bytes.slice(0,4))==='RIFF'&&String.fromCharCode(...bytes.slice(8,12))==='WEBP')return'image/webp';return null;}
export function safeHref(value:string){return /^https?:\/\//i.test(value)||(/^\/(?!\/)/.test(value)&&!/[\\\s]/.test(value))?value:null;}

import { canIndex,translatedPaths } from '@/lib/seo';
import type { MetadataRoute } from 'next';
import { guides } from '@/lib/guides';
import { getDb } from '@/db';
import { blogPosts,authorProfiles } from '@/db/schema';
import { and,eq,ne } from 'drizzle-orm';
import { HOME_GUIDE_SLUG,SITE_URL } from '@/lib/home-guide';
export const dynamic='force-dynamic';
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 if(!canIndex)return [];
 const posts=await getDb().select({slug:blogPosts.slug,updatedAt:blogPosts.updatedAt}).from(blogPosts).where(and(eq(blogPosts.status,'published'),ne(blogPosts.slug,HOME_GUIDE_SLUG)));
 const authors=await getDb().select({slug:authorProfiles.slug,updatedAt:authorProfiles.updatedAt}).from(authorProfiles).where(eq(authorProfiles.published,true));
 const localized=translatedPaths.flatMap(path=>{const en=SITE_URL+path,es=SITE_URL+'/es'+(path==='/'?'':path),languages={en,es,'x-default':en};return [{url:en,alternates:{languages}},{url:es,alternates:{languages}}];});
 return [...localized,{url:SITE_URL+'/blog'},{url:SITE_URL+'/privacy-policy'},{url:SITE_URL+'/guides'},...guides.map(g=>({url:`${SITE_URL}/guides/${g.slug}`})),...authors.map(a=>({url:`${SITE_URL}/author/${a.slug}`,lastModified:new Date(a.updatedAt)})),...posts.map(p=>({url:`${SITE_URL}/blog/${p.slug}`,lastModified:new Date(p.updatedAt)}))];
}

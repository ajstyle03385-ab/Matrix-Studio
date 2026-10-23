import { cache } from 'react';
import { getDb } from '@/db';
import { blogPosts } from '@/db/schema';
import { and,eq } from 'drizzle-orm';
import { defaultHomeGuide,HOME_GUIDE_SLUG } from './home-guide';
export const getHomeGuide=cache(async()=>{
 try {const [post]=await getDb().select().from(blogPosts).where(and(eq(blogPosts.slug,HOME_GUIDE_SLUG),eq(blogPosts.status,'published')));if(post)return {...post,custom:true};}catch{/* Keep the calculator and starter guide available if content storage is unavailable. */}
 return {...defaultHomeGuide,updatedAt:null,custom:false};
});

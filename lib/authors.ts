import { cache } from 'react';
import { getDb } from '@/db';
import { authorProfiles, articleAuthors, blogPosts } from '@/db/schema';
import { and,eq,desc,ne } from 'drizzle-orm';
import { HOME_GUIDE_SLUG } from './home-guide';
export const findAuthor=cache(async(slug:string)=>{const [profile]=await getDb().select().from(authorProfiles).where(and(eq(authorProfiles.slug,slug),eq(authorProfiles.published,true)));return profile;});
export const articleAuthor=cache(async(postId:string)=>{const [row]=await getDb().select({profile:authorProfiles}).from(articleAuthors).innerJoin(authorProfiles,eq(articleAuthors.userId,authorProfiles.userId)).where(and(eq(articleAuthors.postId,postId),eq(authorProfiles.published,true)));return row?.profile;});
export async function authorArticles(userId:string){return getDb().select({slug:blogPosts.slug,title:blogPosts.title,excerpt:blogPosts.excerpt}).from(articleAuthors).innerJoin(blogPosts,eq(articleAuthors.postId,blogPosts.id)).where(and(eq(articleAuthors.userId,userId),eq(blogPosts.status,'published'),ne(blogPosts.slug,HOME_GUIDE_SLUG))).orderBy(desc(blogPosts.publishedAt));}

import { articleAuthor } from '@/lib/authors';
import { headers } from 'next/headers';
import { getDb } from '@/db';
import { blogPosts } from '@/db/schema';
import { and,eq } from 'drizzle-orm';
import { notFound,redirect } from 'next/navigation';
import { isBlogAdmin } from '@/lib/blog-auth';
import BlogShell from '../blog-shell';
import RichText from '../rich-text';
import { HOME_GUIDE_SLUG,SITE_URL } from '@/lib/home-guide';
import { pageMetadata, serializeJsonLd } from '@/lib/seo';
import { cache } from 'react';
export const dynamic='force-dynamic';
const findPost=cache(async (slug:string)=>{return (await getDb().select().from(blogPosts).where(and(eq(blogPosts.slug,slug),eq(blogPosts.status,'published'))))[0];});
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){
 const slug=(await params).slug;
 if(slug===HOME_GUIDE_SLUG)redirect('/');
 const p=await findPost(slug);
 if(!p)notFound();
 const metadata=pageMetadata(`${p.title} - Your Matrix Destiny`,p.excerpt,`/blog/${p.slug}`,p.coverImage);
 return {...metadata,openGraph:{...metadata.openGraph,type:'article' as const,publishedTime:p.publishedAt?new Date(p.publishedAt).toISOString():undefined,modifiedTime:new Date(p.updatedAt).toISOString(),authors:[p.author]}};
}
export default async function Article({params}:{params:Promise<{slug:string}>}){const slug=(await params).slug;if(slug===HOME_GUIDE_SLUG)redirect('/');const post=await findPost(slug);if(!post)notFound();const [admin,profile]=await Promise.all([isBlogAdmin(),articleAuthor(post.id)]);return <BlogShell admin={admin}><script nonce={(await headers()).get('x-nonce')||undefined} type="application/ld+json" dangerouslySetInnerHTML={{__html:serializeJsonLd({
 '@context':'https://schema.org','@graph':[
 {'@type':'BlogPosting',headline:post.title,description:post.excerpt,url:`${SITE_URL}/blog/${post.slug}`,mainEntityOfPage:`${SITE_URL}/blog/${post.slug}`,author:profile?{'@type':'Person',name:profile.name,url:`${SITE_URL}/author/${profile.slug}`,'@id':`${SITE_URL}/author/${profile.slug}#person`}:post.author==='Your Matrix Destiny'?{'@type':'Organization',name:post.author}:undefined,publisher:{'@type':'Organization',name:'Your Matrix Destiny',url:SITE_URL},datePublished:post.publishedAt?new Date(post.publishedAt).toISOString():undefined,dateModified:new Date(post.updatedAt).toISOString(),image:post.coverImage?new URL(post.coverImage,SITE_URL).href:undefined,inLanguage:'en'},
 {'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:SITE_URL+'/'},{'@type':'ListItem',position:2,name:'Journal',item:SITE_URL+'/blog'},{'@type':'ListItem',position:3,name:post.title,item:`${SITE_URL}/blog/${post.slug}`}]}
 ]
 })}}/><main className="wrap article-page"><a className="text-button" href="/blog">← All stories</a><header className="article-heading"><p className="eyebrow">{post.category||'JOURNAL'}</p><h1>{post.title}</h1><p className="article-deck">{post.excerpt}</p><div className="article-byline"><span>{profile?<a href={`/author/${profile.slug}`}>{profile.name}</a>:post.author}</span><span>{new Date(post.publishedAt!).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})}</span><span>{Math.max(1,Math.ceil(post.content.split(/\s+/).length/200))} min read</span></div></header>{post.coverImage&&<img className="article-cover" src={post.coverImage} alt={post.coverAlt} width={1600} height={900} fetchPriority="high"/>}<RichText content={post.content}/><div className="article-end"><span>✧</span><p>Keep exploring your own perspective.</p><a href="/" className="button secondary">Explore your matrix ↗</a></div></main></BlogShell>;}

import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import BlogShell from '../../blog/blog-shell';
import RichText from '../../blog/rich-text';
import { findGuide, guides } from '@/lib/guides';
import { SITE_URL, pageMetadata, serializeJsonLd } from '@/lib/seo';
export function generateStaticParams(){return guides.map(g=>({slug:g.slug}));}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const guide=findGuide((await params).slug);if(!guide)notFound();const metadata=pageMetadata(guide.metaTitle,guide.description,`/guides/${guide.slug}`);return {...metadata,openGraph:{...metadata.openGraph,type:'article' as const}};}
export default async function GuidePage({params}:{params:Promise<{slug:string}>}){
 const guide=findGuide((await params).slug);if(!guide)notFound();
 const url=`${SITE_URL}/guides/${guide.slug}`;
 const related=guides.filter(g=>g.slug!==guide.slug);
 return <BlogShell><script nonce={(await headers()).get('x-nonce')||undefined} type="application/ld+json" dangerouslySetInnerHTML={{__html:serializeJsonLd({'@context':'https://schema.org','@graph':[
  {'@type':'Article',headline:guide.title,description:guide.description,url,mainEntityOfPage:url,author:{'@type':'Organization',name:'Your Matrix Destiny',url:SITE_URL},publisher:{'@type':'Organization',name:'Your Matrix Destiny',url:SITE_URL},inLanguage:'en'},
  {'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:SITE_URL+'/'},{'@type':'ListItem',position:2,name:'Guides',item:SITE_URL+'/guides'},{'@type':'ListItem',position:3,name:guide.title,item:url}]},
 ]})}}/><main className="wrap article-page"><a className="text-button" href="/guides">← All guides</a><header className="article-heading"><p className="eyebrow">{guide.eyebrow}</p><h1>{guide.title}</h1><p className="article-deck">{guide.description}</p><div className="article-byline"><span>Your Matrix Destiny</span><span>{Math.max(1,Math.ceil(guide.content.split(/\s+/).length/200))} min read</span></div></header><RichText content={guide.content}/><div className="article-end"><span>✧</span><p>Related guides: {related.map((g,i)=><span key={g.slug}>{i>0&&' · '}<a href={`/guides/${g.slug}`}>{g.short}</a></span>)}</p><a href="/#calculator" className="button secondary">Calculate your matrix ↗</a></div></main></BlogShell>;
}

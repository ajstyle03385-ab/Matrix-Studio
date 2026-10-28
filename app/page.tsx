import { headers } from 'next/headers';
import Studio from './studio';
import HomeGuide from './home-guide';
import { isBlogAdmin } from '@/lib/blog-auth';
import { getChatGPTUser } from './chatgpt-auth';
import { getHomeGuide } from '@/lib/home-guide-server';
import { SITE_URL, pageMetadata, serializeJsonLd } from '@/lib/seo';
export const dynamic='force-dynamic';
export async function generateMetadata(){const guide=await getHomeGuide();return pageMetadata(`${guide.title} - Density Matrix`, guide.excerpt, '/', guide.coverImage);}
export default async function Page(){const [user,admin,guide]=await Promise.all([getChatGPTUser(),isBlogAdmin(),getHomeGuide()]);return <><script nonce={(await headers()).get('x-nonce')||undefined} type="application/ld+json" dangerouslySetInnerHTML={{__html:serializeJsonLd({'@context':'https://schema.org','@graph':[{'@type':'WebSite','@id':SITE_URL+'/#website',name:'Density Matrix',alternateName:['Yours Matrix Destiny','yoursmatrixdestiny.com','Destiny Matrix Calculator'],url:SITE_URL+'/',description:guide.excerpt,inLanguage:'en',publisher:{'@id':SITE_URL+'/#organization'}},{'@type':'Organization','@id':SITE_URL+'/#organization',name:'Density Matrix',alternateName:'Yours Matrix Destiny',url:SITE_URL+'/',image:SITE_URL+'/logo-512.png',logo:{'@type':'ImageObject','@id':SITE_URL+'/#logo',url:SITE_URL+'/logo-512.png',contentUrl:SITE_URL+'/logo-512.png',width:512,height:512,caption:'Density Matrix'},email:'gokuzeus44@gmail.com'}]})}}/><Studio signedIn={!!user} blogAdmin={admin} homeTitle={guide.title} homeDescription={guide.excerpt}><HomeGuide admin={admin}/></Studio></>;}

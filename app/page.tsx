import { headers } from 'next/headers';
import Studio from './studio';
import HomeGuide from './home-guide';
import { isBlogAdmin } from '@/lib/blog-auth';
import { getChatGPTUser } from './chatgpt-auth';
import { getHomeGuide } from '@/lib/home-guide-server';
import { guides } from '@/lib/guides';
import { SITE_URL, pageMetadata, serializeJsonLd } from '@/lib/seo';
export const dynamic='force-dynamic';
const HOME_TITLE='Free Destiny Matrix Calculator by Date of Birth | Your Matrix Destiny';
const HOME_H1='Free Destiny Matrix Calculator';
const HOME_DESCRIPTION='Calculate your Destiny Matrix chart by date of birth. Explore personal, compatibility and child readings with original interpretations and a downloadable chart.';
export async function generateMetadata(){const guide=await getHomeGuide();return pageMetadata(HOME_TITLE, HOME_DESCRIPTION, '/', guide.coverImage);}
export default async function Page(){const [user,admin,guide]=await Promise.all([getChatGPTUser(),isBlogAdmin(),getHomeGuide()]);return <><script nonce={(await headers()).get('x-nonce')||undefined} type="application/ld+json" dangerouslySetInnerHTML={{__html:serializeJsonLd({'@context':'https://schema.org','@graph':[{'@type':'WebSite','@id':SITE_URL+'/#website',name:'Your Matrix Destiny',alternateName:['Yours Matrix Destiny','yoursmatrixdestiny.com','Destiny Matrix Calculator'],url:SITE_URL+'/',description:HOME_DESCRIPTION,inLanguage:'en',publisher:{'@id':SITE_URL+'/#organization'}},{'@type':'WebApplication','@id':SITE_URL+'/#calculator',name:HOME_H1,url:SITE_URL+'/',description:HOME_DESCRIPTION,applicationCategory:'LifestyleApplication',operatingSystem:'Any',browserRequirements:'Requires JavaScript',isAccessibleForFree:true,offers:{'@type':'Offer',price:'0',priceCurrency:'USD'},publisher:{'@id':SITE_URL+'/#organization'}},{'@type':'Organization','@id':SITE_URL+'/#organization',name:'Your Matrix Destiny',alternateName:'Yours Matrix Destiny',url:SITE_URL+'/',image:SITE_URL+'/logo-512.png',logo:{'@type':'ImageObject','@id':SITE_URL+'/#logo',url:SITE_URL+'/logo-512.png',contentUrl:SITE_URL+'/logo-512.png',width:512,height:512,caption:'Your Matrix Destiny'},email:'gokuzeus44@gmail.com'}]})}}/><Studio signedIn={!!user} blogAdmin={admin} homeTitle={HOME_H1} homeDescription={HOME_DESCRIPTION}><nav className="home-guides wrap" aria-label="Destiny Matrix guides"><p className="eyebrow">DESTINY MATRIX GUIDES</p><ul>{guides.map(g=><li key={g.slug}><a href={`/guides/${g.slug}`}>{g.short}</a></li>)}</ul></nav><HomeGuide admin={admin}/></Studio></>;}

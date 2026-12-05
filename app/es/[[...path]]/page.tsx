import {notFound} from 'next/navigation';
import {headers} from 'next/headers';
import SiteHeader from '@/app/site-header';
import Calculator from '../calculator';
import {spanishPages} from '@/lib/i18n/es-pages';
import {pageMetadata,SITE_URL,serializeJsonLd} from '@/lib/seo';
import {getChatGPTUser} from '@/app/chatgpt-auth';
export const dynamic='force-dynamic';
async function content(params:Promise<{path?:string[]}>){const {path=[]}=await params;const key=path.join('/');if(!Object.hasOwn(spanishPages,key))notFound();return {key,page:spanishPages[key],url:'/es'+(key?'/'+key:'')};}
export async function generateMetadata({params}:{params:Promise<{path?:string[]}>}){const {page,url}=await content(params);return pageMetadata(`${page.title} | Your Matrix Destiny`,page.description,url);}
export default async function SpanishPage({params}:{params:Promise<{path?:string[]}>}){const {key,page}=await content(params);const user=!key?await getChatGPTUser():null;return <><SiteHeader locale="es" pagePath={key?'/'+key:'/'}/><main><section className="info-page wrap localized-intro"><p className="eyebrow">YOUR MATRIX DESTINY</p><h1>{page.title}</h1><p className="info-intro">{page.description}</p>{!key&&<a className="button primary" href="#calculator">Calcular mi matriz</a>}</section>{!key&&<Calculator signedIn={!!user}/>}<article className="info-page wrap localized-guide" id="metodo">{page.sections.map(([title,body])=><section className="info-content" key={title}><h2>{title}</h2><p>{body}</p></section>)}{key&&<a className="button secondary" href="mailto:gokuzeus44@gmail.com">gokuzeus44@gmail.com</a>}{key==='about-us'&&<a className="button secondary" href="/author" hrefLang="en">Perfiles de autor (English)</a>}</article></main><footer className="blog-footer wrap"><a href="/es">Volver a la calculadora</a><span>Numerolog?a para reflexionar. Tus decisiones importan.</span></footer>{!key&&<script nonce={(await headers()).get('x-nonce')||undefined} type="application/ld+json" dangerouslySetInnerHTML={{__html:serializeJsonLd({'@context':'https://schema.org','@type':'WebSite',name:'Your Matrix Destiny',url:SITE_URL+'/es',inLanguage:'es',description:page.description})}}/>}</>;}

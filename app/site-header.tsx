'use client';
import { useEffect, useRef, useState } from 'react';
import { getMessages,localizedPath,type Locale } from '@/lib/i18n';
import { Bookmark, Menu, X } from 'lucide-react';

const labels=getMessages('en').navigation;
export const siteLinks = [
  ['/guides', labels.guides], ['/blog', labels.blog], ['/contact-us', labels.contact], ['/about-us', labels.about],
  ['/dmca', labels.dmca], ['/terms-and-conditions', labels.terms],
] as const;

export default function SiteHeader({onHome, onReadings,locale='en',pagePath='/'}:{onHome?:()=>void;onReadings?:()=>void;locale?:Locale;pagePath?:string}) {
  const labels=getMessages(locale).navigation;
  const links=[['/guides',labels.guides],['/blog',labels.blog],['/contact-us',labels.contact],['/about-us',labels.about],['/dmca',labels.dmca],['/terms-and-conditions',labels.terms]];
  const [open,setOpen]=useState(false);
  const header=useRef<HTMLElement>(null);
  const toggle=useRef<HTMLButtonElement>(null);
  useEffect(()=>{
    if(!open)return;
    function key(event:KeyboardEvent){if(event.key==='Escape'){setOpen(false);toggle.current?.focus();}}
    function outside(event:PointerEvent){if(!header.current?.contains(event.target as Node))setOpen(false);}
    document.addEventListener('keydown',key);
    document.addEventListener('pointerdown',outside);
    return ()=>{document.removeEventListener('keydown',key);document.removeEventListener('pointerdown',outside);};
  },[open]);
  return <header className="site-header" ref={header}><div className="header-inner">
    <a className="logo-button" href={localizedPath('/',locale)} aria-label={labels.home} onClick={onHome?e=>{e.preventDefault();setOpen(false);onHome();}:undefined}><span className="brand"><svg width="29" height="29" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2 38 20 20 38 2 20Z"/><rect x="8" y="8" width="24" height="24"/><circle cx="20" cy="20" r="7"/></svg>your matrix<span>destiny</span></span></a>
    <nav id="site-navigation" aria-label="Main navigation" className={open?'open':''}>{links.map(([href,label])=><a key={href} href={href==='/blog'?href:localizedPath(href,locale)} onClick={()=>setOpen(false)}>{label}</a>)}<a className="language-switch" href={locale==='en'?localizedPath(pagePath,'es'):pagePath} hrefLang={locale==='en'?'es':'en'} lang={locale==='en'?'es':'en'}>{locale==='en'?'Espa?ol':'English'}</a></nav>
    <div className="header-end">{onReadings&&<button className="account-button" onClick={()=>{setOpen(false);onReadings();}} aria-label={labels.readings}><Bookmark size={18}/></button>}<button ref={toggle} className="mobile-toggle" onClick={()=>setOpen(!open)} aria-label={open?labels.close:labels.open} aria-expanded={open} aria-controls="site-navigation">{open?<X/>:<Menu/>}</button></div>
  </div></header>;
}

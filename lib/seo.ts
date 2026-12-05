import type { Metadata } from 'next';

// Set NEXT_PUBLIC_SITE_URL at build time when moving to a custom domain.
import { SITE_URL } from './home-guide';
export { SITE_URL };
export const SITE_NAME = 'Your Matrix Destiny';
import { searchIndexingAllowed } from './indexing-policy';
export const canIndex = searchIndexingAllowed(process.env);

export const translatedPaths=['/','/about-us','/contact-us','/dmca','/terms-and-conditions'];
export function pageMetadata(title: string, description: string, path: string, image?: string): Metadata {
  const spanish=path==='/es'||path.startsWith('/es/');
  const englishPath=spanish?(path.slice(3)||'/'):path;
  const languages=translatedPaths.includes(englishPath)?{en:new URL(englishPath,SITE_URL).href,es:new URL('/es'+(englishPath==='/'?'':englishPath),SITE_URL).href,'x-default':new URL(englishPath,SITE_URL).href}:undefined;
  const url = new URL(path, SITE_URL).href;
  const images = [image ? { url: new URL(image, SITE_URL).href } : { url: new URL('/logo-512.png', SITE_URL).href, width: 512, height: 512, alt: SITE_NAME }];
  return {
    title, description, alternates: { canonical: url, languages },
    openGraph: { type: 'website', title, description, url, siteName: SITE_NAME, locale: spanish?'es_ES':'en_US', images },
    twitter: { card: image ? 'summary_large_image' : 'summary', title, description, images: images.map(item => item.url) },
  };
}

// Escape HTML delimiters in user-editable article fields inside script elements.
export function serializeJsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
}

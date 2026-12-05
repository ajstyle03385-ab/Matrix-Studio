import { headers } from 'next/headers';
import type { Metadata } from 'next';
import { canIndex, SITE_URL, pageMetadata } from '@/lib/seo';
import './globals.css';
import './reading-polish.css';
const googleVerifications = Array.from(new Set([
 ...(process.env.GOOGLE_SITE_VERIFICATION ? [process.env.GOOGLE_SITE_VERIFICATION] : []),
 'ia3DufQ1mgDwiMdG3GxNaTHf7j5pFn4kaLY5XByxqRk',
 'GVWmAu8qKZFWvZoWkKIJP76SwleG3MQs5W1HBxezuZk',
]));
export const metadata: Metadata = {
 metadataBase: new URL(SITE_URL),
 applicationName: 'Your Matrix Destiny',
 ...pageMetadata('Your Matrix Destiny - Destiny Matrix Calculator', 'Calculate your destiny matrix from your birth date and explore symbolic numerology, compatibility readings and practical guides.', '/'),
 alternates: undefined,
 robots: { index: canIndex, follow: canIndex },
 icons: { icon: [{url:'/favicon.ico',sizes:'32x32 48x48 96x96',type:'image/x-icon'},{url:'/favicon-96x96.png',sizes:'96x96',type:'image/png'},{url:'/favicon.svg',type:'image/svg+xml'}], shortcut: [{url:'/favicon.ico',type:'image/x-icon'}], apple: [{url:'/apple-touch-icon.png',sizes:'180x180',type:'image/png'}] },
 verification: { google: googleVerifications },
};
export default async function Layout({children}:{children:React.ReactNode}){const requestHeaders=await headers();const nonce=requestHeaders.get('x-nonce')||undefined;const locale=requestHeaders.get('x-site-locale')==='es'?'es':'en';return <html lang={locale}><head><link rel="preconnect" href="https://fonts.googleapis.com"/><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous"/><link nonce={nonce} rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;450;500;550;600;650;700&family=Libre+Caslon+Display&display=swap"/></head><body>{children}</body></html>;}

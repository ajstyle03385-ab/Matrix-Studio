import type { MetadataRoute } from 'next';
import { canIndex, SITE_URL } from '@/lib/seo';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: canIndex
      ? { userAgent: '*', allow: ['/', '/api/blog/media/'], disallow: ['/api/', '/admin/', '/signin-with-chatgpt', '/signout-with-chatgpt', '/callback'] }
      : { userAgent: '*', disallow: '/' },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}

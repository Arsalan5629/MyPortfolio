import type { MetadataRoute } from 'next';
import { portfolioConfig } from '@/config/portfolio.config';

export const dynamic = 'force-static';

 














export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/edit', '/admin', '/analytics', '/api/'],
      },
    ],
    sitemap: `${portfolioConfig.site.url.replace(/\/$/, '')}/sitemap.xml`,
    host: portfolioConfig.site.url.replace(/\/$/, ''),
  };
}

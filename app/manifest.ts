 








import type { MetadataRoute } from 'next';
import { portfolioConfig } from '@/config/portfolio.config';
import { APPEARANCE_META, configuredAppearance } from '@/lib/theme';

export const dynamic = 'force-static';

export default function manifest(): MetadataRoute.Manifest {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
   
   
  const themeColor = APPEARANCE_META[configuredAppearance(portfolioConfig.theme.defaultAppearance)].themeColor;
  return {
    name: portfolioConfig.site.title,
    short_name: portfolioConfig.site.title.split('—')[0]?.trim() || 'Arsalan Abro',
    description: portfolioConfig.site.description,
    start_url: `${basePath}/`,
    scope: `${basePath}/`,
    display: 'standalone',
    orientation: 'portrait-primary',
    background_color: themeColor,
    theme_color: themeColor,
    lang: portfolioConfig.site.locale,
    categories: ['portfolio', 'productivity', 'utilities'],
     
     
    icons: [
      { src: `${basePath}/icon.svg`, sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
      { src: `${basePath}/icons/icon-192.png`, sizes: '192x192', type: 'image/png' },
      { src: `${basePath}/icons/icon-512.png`, sizes: '512x512', type: 'image/png' },
      { src: `${basePath}/icons/icon-512.png`, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}

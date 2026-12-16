 







import type { Metadata, Viewport } from 'next';
import localPortfolio from '@/content/portfolio.json';
import { getGraph } from '@/lib/source';
import { portfolioConfig } from '@/config/portfolio.config';
import { fontVariables } from '@/lib/fonts';
import { absoluteUrl, siteUrl } from '@/lib/seo';
import { publicAssetUrl } from '@/lib/asset-url';
import { APPEARANCE_META, configuredAppearance, type Appearance, type AppearanceChoice } from '@/lib/theme';
import { AppearanceScript } from '@/components/theme/AppearanceScript';
import { AppearanceProvider } from '@/components/theme/AppearanceProvider';
import { Shell } from '@/components/layout/Shell';
import { Footer } from '@/components/layout/Footer';
import { ScrollManager } from '@/components/layout/ScrollManager';
import { AnalyticsProvider } from '@/components/analytics/Provider';
import { OfflineProvider } from '@/components/offline/OfflineProvider';
import 'katex/dist/katex.min.css';
import '@/styles/tokens.css';
import '@/styles/globals.css';

 




export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: portfolioConfig.site.title,
     
     
    template: `%s — ${portfolioConfig.site.title.split('—')[0]?.trim() || 'Arsalan Abro'}`,
  },
  description: portfolioConfig.site.description,
  keywords: [
    ...(localPortfolio.profile?.name ? [localPortfolio.profile.name] : []),
    ...(localPortfolio.profile?.briefing?.domains ?? []),
    ...localPortfolio.skills.filter((s) => s.featured).map((s) => s.name),
    'Arsalan Abro portfolio',
    'Computer Science',
  ],
  authors: [{ 
    name: localPortfolio.profile?.name || 'Portfolio Author', 
    url: localPortfolio.profile?.links?.find((l) => l.type === 'website')?.url || siteUrl 
  }],
  creator: localPortfolio.profile?.name || 'Portfolio Author',
  publisher: localPortfolio.profile?.name || 'Portfolio Author',
  applicationName: portfolioConfig.site.title,
  

  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
  openGraph: {
    type: 'website',
    siteName: portfolioConfig.site.title,
    locale: portfolioConfig.site.locale.replace('-', '_'),
    url: absoluteUrl('/'),
  },
  twitter: {
    card: 'summary_large_image',
    title: portfolioConfig.site.title,
    description: portfolioConfig.site.description,
  },
  formatDetection: { email: false, address: false, telephone: false },
  icons: {
    icon: [
      { url: publicAssetUrl('/icon.svg'), type: 'image/svg+xml' },
      { url: publicAssetUrl('/icons/icon-192.png'), sizes: '192x192', type: 'image/png' },
    ],
    apple: publicAssetUrl('/apple-touch-icon.png'),
  },
  manifest: publicAssetUrl('/manifest.webmanifest'),
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  

  themeColor: APPEARANCE_META[configuredAppearance(portfolioConfig.theme.defaultAppearance)].themeColor,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { bundle } = await getGraph();
  const { profile } = bundle.data;

   
  const configured = portfolioConfig.theme.defaultAppearance;
  const fallback: Appearance = configuredAppearance(configured);
  

  const defaultChoice: AppearanceChoice = configured === 'system' ? 'system' : fallback;

  const githubUrl = profile.links?.find((link) => link.url.startsWith('https://github.com/'))?.url;

  return (
    

    <html
      lang={portfolioConfig.site.locale}
      className={fontVariables}
      data-appearance={fallback}
      suppressHydrationWarning
    >
      <head>
        <AppearanceScript fallback={fallback} defaultChoice={defaultChoice} />
      </head>
      <body>
        <AppearanceProvider defaultChoice={defaultChoice} fallback={fallback}>
          <OfflineProvider />
          <ScrollManager />
          {portfolioConfig.features.analytics ? <AnalyticsProvider /> : null}
          <Shell
            profile={{ name: profile.name, avatar: profile.avatar }}
            startupName={bundle.data.startup?.name}
            appearance={defaultChoice}
            githubUrl={githubUrl}
            footer={<Footer profile={profile} />}
          >
            {children}
          </Shell>
        </AppearanceProvider>
      </body>
    </html>
  );
}

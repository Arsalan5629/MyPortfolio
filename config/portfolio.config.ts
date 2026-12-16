 










export interface PortfolioConfig {
  site: {
     
    url: string;
     
    title: string;
    description: string;
    locale: string;
  };
  dataSource:
    | { type: 'local' }
    | { type: 'remote'; url: string };
  theme: {
     







    primary: string;
    secondary: string;
    defaultAppearance: 'dark' | 'light' | 'system' | 'contrast' | 'sepia';
  };
  features: {
    editMode: boolean;
    search: boolean;
    graph: boolean;
    analytics: boolean;
     
    agent: boolean;
     
    exampleNotice: boolean;
  };
  navigation: {
     
    primary: string[];
    secondary: string[];
  };
}

import portfolioData from '@/content/portfolio.json';

const profileName = portfolioData.profile?.name ?? 'Arsalan Abro';
export const portfolioConfig: PortfolioConfig = {
  site: {
    url: process.env.NEXT_PUBLIC_SITE_URL || 'https://arsalan5629.github.io/MyPortfolio',
    title: `${profileName} — AI & Software Developer`,
    description:
      portfolioData.profile?.positioning ||
      'A Computer Science student building practical AI applications and software projects.',
    locale: 'en',
  },

   
   
  dataSource: { type: 'local' },

  theme: {
    primary: 'oklch(0.12 0.08 278)',
    secondary: 'oklch(0.78 0.16 250)',
    defaultAppearance: 'dark',
  },

  features: {
    editMode: process.env.GITHUB_PAGES !== 'true',
    search: process.env.GITHUB_PAGES !== 'true',
    graph: true,
    analytics: process.env.GITHUB_PAGES !== 'true',
    agent: process.env.GITHUB_PAGES !== 'true',
    exampleNotice: false,
  },

  navigation: {
    primary: ['experience', 'projects', 'skills'],
    secondary: ['education', 'certifications', 'awards'],
  },
};

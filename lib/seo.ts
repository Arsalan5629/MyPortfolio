 

















import type { Metadata } from 'next';
import { portfolioConfig } from '@/config/portfolio.config';
import { CATEGORIES, type CategoryDefinition } from '@/lib/categories';
import type { Portfolio, Profile, ResolvedEntity } from '@/types/portfolio';

 



export const siteUrl = portfolioConfig.site.url.replace(/\/$/, '');

 
export const metadataBase = new URL(siteUrl);

 
export function absoluteUrl(path = '/'): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${siteUrl}${path.startsWith('/') ? path : `/${path}`}`;
}

interface StaticPage {
  title: string;
  description: string;
   
  path: string;
   
  type?: 'website' | 'article';
   
  images?: string[];
}

 












export function staticPage({
  title,
  description,
  path,
  type = 'website',
  images = [absoluteUrl('/opengraph-image')],
}: StaticPage): Metadata {
  const url = absoluteUrl(path);
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      type,
      url,
      siteName: portfolioConfig.site.title,
      locale: portfolioConfig.site.locale.replace('-', '_'),
      images,
    },
    twitter: { card: 'summary_large_image', title, description, images },
  };
}

 
function compact<T extends Record<string, unknown>>(value: T): T {
  const result: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(value)) {
    if (entry === undefined || entry === null) continue;
    if (Array.isArray(entry) && entry.length === 0) continue;
    if (typeof entry === 'object' && !Array.isArray(entry) && Object.keys(entry).length === 0) continue;
    result[key] = entry;
  }
  return result as T;
}

type Json = Record<string, unknown>;

const PERSON_ID = `${siteUrl}/#person`;
const WEBSITE_ID = `${siteUrl}/#website`;

 
function sameAs(profile: Profile): string[] {
  return profile.links
    .map((link) => link.url)
    .filter((url) => /^https?:\/\//.test(url))
    .slice(0, 12);
}



export function personEntity(profile: Profile, portfolio: Portfolio): Json {
  

  const works = (['publications', 'research'] as const)
    .flatMap((kind) => portfolio[kind].map((item) => ({ kind, item })))
    .slice(0, 24)
    .map(({ kind, item }, index) =>
      compact({
        '@type': kind === 'publications' ? 'ScholarlyArticle' : 'CreativeWork',
        position: index + 1,
        name: item.name,
        url: absoluteUrl(`/${kind}/${item.slug}`),
        abstract: item.summary,
      }),
    );

   
   
  const current = portfolio.experience
    .filter((record) => record.period?.ongoing)
    .slice(0, 8)
    .map((record) =>
      compact({
        '@type': 'Role',
        roleName: record.role,
        startDate: record.period?.startDate,
        worksFor: record.organisation
          ? {
              '@type': 'Organization',
              name: record.organisation,
              url: absoluteUrl(`/experience/${record.slug}`),
            }
          : undefined,
      }),
    );

  const knowsAbout = Array.from(
    new Set([...(profile.briefing?.domains ?? []), ...(profile.briefing?.industries ?? [])]),
  ).slice(0, 16);

  const education = portfolio.education.map((edu) =>
    compact({
      '@type': 'EducationalOrganization',
      name: edu.institution,
    }),
  );

  return compact({
    '@type': 'Person',
    '@id': PERSON_ID,
    name: profile.name,
    url: absoluteUrl('/'),
    description: profile.positioning,
    jobTitle: portfolio.experience.find((record) => record.period?.ongoing)?.role,
    email: profile.email ? `mailto:${profile.email}` : undefined,
    image: profile.avatar ? absoluteUrl(profile.avatar) : undefined,
    address: profile.location
      ? { '@type': 'PostalAddress', addressLocality: profile.location }
      : undefined,
    sameAs: sameAs(profile),
    alumniOf: education.length ? education : undefined,
    worksFor: current.length ? current : undefined,
    knowsAbout: knowsAbout.length ? knowsAbout : undefined,
    hasOccupationalCredential: portfolio.certifications
      .slice(0, 12)
      .map((record) => ({ '@type': 'EducationalOccupationalCredential', name: record.name })),
    mainEntityOfPage: works.length
      ? {
          '@type': 'ItemList',
          numberOfItems: portfolio.publications.length + portfolio.research.length,
          itemListElement: works,
        }
      : undefined,
  });
}

 
export function websiteEntity(profile: Profile, portfolio: Portfolio): Json {
  

  const sections = (Object.keys(CATEGORIES) as (keyof typeof CATEGORIES)[])
    .filter((kind) => (portfolio[kind] as unknown[] | undefined)?.length)
    .map((kind) =>
      compact({
        '@type': 'SiteNavigationElement',
        name: CATEGORIES[kind].label,
        description: CATEGORIES[kind].question,
        url: absoluteUrl(`/${String(kind)}`),
      }),
    );

  return compact({
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: profile.name || portfolioConfig.site.title,
    alternateName: portfolioConfig.site.title,
    url: absoluteUrl('/'),
    description: profile.positioning ?? portfolioConfig.site.description,
    inLanguage: portfolioConfig.site.locale,
    publisher: { '@id': PERSON_ID },
    codeRepository: profile.links?.find((l) => l.type === 'repository' && l.url.includes('github.com'))?.url || profile.links?.find((l) => l.type === 'repository')?.url,
    hasPart: sections.length ? sections : undefined,
  });
}

 
export function breadcrumbEntity(trail: { label: string; href?: string }[]): Json {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((crumb, index) =>
      compact({
        '@type': 'ListItem',
         
         
         
         
        position: index + 1,
        name: crumb.label,
        item: crumb.href && index < trail.length - 1 ? absoluteUrl(crumb.href) : undefined,
      }),
    ),
  };
}

 
export function itemListEntity(definition: CategoryDefinition, entities: ResolvedEntity[]): Json {
  return compact({
    '@type': 'ItemList',
    name: definition.label,
    description: definition.note,
     
     
    numberOfItems: entities.length,
    itemListElement: entities.slice(0, 100).map((entity, index) =>
      compact({
        '@type': 'ListItem',
        position: index + 1,
        name: entity.data.name,
        url: absoluteUrl(entity.href),
        description: entity.data.summary,
      }),
    ),
  });
}



export function entityPageEntity(
  entity: ResolvedEntity,
  definition: CategoryDefinition,
  profile: Profile,
): Json {
  const data = entity.data;
  const isArticle = entity.kind === 'research' || entity.kind === 'publications';
  

  const image = data.media.find((item) => item.type === 'image' && item.visibility === 'public')?.url;
  const keywords = [...data.tags, ...data.technologies].slice(0, 12).join(', ');

  return compact({
    '@type': isArticle ? 'Article' : 'CreativeWork',
    '@id': absoluteUrl(entity.href),
    name: data.name,
    headline: isArticle ? data.name : undefined,
    url: absoluteUrl(entity.href),
    abstract: isArticle ? undefined : data.summary,
    description: data.summary ?? data.description?.slice(0, 300),
    articleBody: isArticle ? data.description?.slice(0, 5000) : undefined,
    image: image ? absoluteUrl(image) : undefined,
    datePublished: data.period?.startDate,
     
     
    dateModified: data.period?.ongoing ? undefined : data.period?.endDate ?? data.period?.startDate,
    keywords: keywords || undefined,
    provider: data.organisation ? { '@type': 'Organization', name: data.organisation } : undefined,
    author: { '@type': 'Person', name: profile.name, '@id': PERSON_ID },
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@type': 'Thing', name: definition.singular },
  });
}

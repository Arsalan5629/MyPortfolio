 














import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';

import { getGraph } from '@/lib/source';
import { categoryFor } from '@/lib/categories';
import { evidenceForSkill } from '@/lib/graph';
import { portfolioConfig } from '@/config/portfolio.config';
import { EntityDetail } from '@/components/entity/EntityDetail';
import { Related, PrevNext } from '@/components/entity/Related';
import { Ruler } from '@/components/layout/Ruler';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { EntityJsonLd } from '@/components/seo/JsonLd';
import type { EntityKind } from '@/types/portfolio';

 
export async function entityMetadata(category: string, slug: string): Promise<Metadata> {
  const definition = categoryFor(category);
  if (!definition) return {};

  const { graph } = await getGraph();
  const entity = graph.get(definition.kind as EntityKind, slug);
  if (!entity) return {};

  const description = entity.data.summary ?? entity.data.description?.slice(0, 160) ?? definition.note;
  const image = entity.data.media.find((item) => item.type === 'image' && item.visibility === 'public')?.url;

  return {
    title: entity.data.name,
    description,
    alternates: { canonical: entity.href },
    openGraph: {
      title: `${entity.data.name} — ${definition.singular}`,
      description,
       
       
       
      type: entity.kind === 'research' || entity.kind === 'publications' ? 'article' : 'website',
      url: `${portfolioConfig.site.url}${entity.href}`,
      

      images: image ? [{ url: image, alt: entity.data.name, width: 1200, height: 630 }] : undefined,
      siteName: portfolioConfig.site.title,
    },
    twitter: { card: image ? 'summary_large_image' : 'summary', title: entity.data.name, description },
  };
}

interface EntityPageBodyProps {
  category: string;
  slug: string;
   
  renderBody?: (body: string) => ReactNode;
}

export async function EntityPageBody({ category, slug, renderBody }: EntityPageBodyProps) {
  const definition = categoryFor(category);
  if (!definition) notFound();

  const { graph, bundle } = await getGraph();
  const entity = graph.get(definition.kind as EntityKind, slug);
  if (!entity) notFound();

  const { previous, next } = graph.siblings(entity);

   
   
  const edges = definition.kind === 'skills' ? evidenceForSkill(graph, entity.data.id) : graph.neighbours(entity);

  const body = entity.data.body;
  const reading = Boolean(body && renderBody);
   
   
  const immersive = entity.data.presentation === 'immersive';

  const trail = [
    { label: 'Surface', href: '/' },
    { label: definition.label, href: `/${definition.kind}` },
    { label: entity.data.name },
  ];

  return (
    <div className={`page ${immersive ? 'page--wide' : ''}`}>
      

      <EntityJsonLd entity={entity} definition={definition} profile={bundle.data.profile} trail={trail} />
      <Breadcrumbs trail={trail} />
      <Ruler depth={reading ? 5 : 3} label={reading ? 'Full technical record' : definition.singular} />

      <EntityDetail entity={entity} />

      {reading ? <section className="section">{renderBody!(body!)}</section> : null}

      {!immersive ? (
        <>
          <Related
            edges={edges}
            title={definition.kind === 'skills' ? 'Where this has actually been used' : 'Connected work'}
          />

          <PrevNext previous={previous} next={next} />
        </>
      ) : null}
    </div>
  );
}

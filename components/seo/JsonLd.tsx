 










import { breadcrumbEntity, entityPageEntity, itemListEntity, personEntity, websiteEntity } from '@/lib/seo';
import type { CategoryDefinition } from '@/lib/categories';
import type { ResolvedEntity, Portfolio, Profile } from '@/types/portfolio';

type Json = Record<string, unknown>;

export function JsonLd({ nodes, label }: { nodes: Json[]; label?: string }) {
  if (nodes.length === 0) return null;
  const payload = nodes.length === 1 ? nodes[0] : { '@context': 'https://schema.org', '@graph': nodes };
  const graph = nodes.length === 1 ? { ...payload, '@context': 'https://schema.org' } : payload;
  return (
    <script
      type="application/ld+json"
      data-label={label}
       
       
      dangerouslySetInnerHTML={{ __html: JSON.stringify(graph).replace(/</g, '\\u003c') }}
    />
  );
}

 
export function ProfileJsonLd({ profile, portfolio }: { profile: Parameters<typeof personEntity>[0]; portfolio: Parameters<typeof personEntity>[1] }) {
  return <JsonLd label="profile" nodes={[personEntity(profile, portfolio), websiteEntity(profile, portfolio)]} />;
}

 
export function HubJsonLd({ definition, entities, trail }: { definition: Parameters<typeof itemListEntity>[0]; entities: Parameters<typeof itemListEntity>[1]; trail: { label: string; href?: string }[] }) {
  return <JsonLd label="hub" nodes={[itemListEntity(definition, entities), breadcrumbEntity(trail)]} />;
}

 
export function EntityJsonLd({ entity, definition, profile, trail }: { entity: Parameters<typeof entityPageEntity>[0]; definition: Parameters<typeof entityPageEntity>[1]; profile: Parameters<typeof entityPageEntity>[2]; trail: { label: string; href?: string }[] }) {
  return <JsonLd label="entity" nodes={[entityPageEntity(entity, definition, profile), breadcrumbEntity(trail)]} />;
}

 
export function BreadcrumbJsonLd({ trail }: { trail: { label: string; href?: string }[] }) {
  return <JsonLd label="breadcrumbs" nodes={[breadcrumbEntity(trail)]} />;
}

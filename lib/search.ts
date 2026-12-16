 













import { ENTITY_KINDS } from '@/types/portfolio';
import type { Entity, EntityKind, Portfolio } from '@/types/portfolio';
import { hrefFor } from '@/lib/graph';

export interface SearchRecord {
  kind: EntityKind;
  id: string;
  name: string;
  summary: string;
  href: string;
  organisation?: string;
  status?: string;
   




  updatedAt?: string;
   
  haystack: string;
}

 






export function buildIndex(portfolio: Portfolio): SearchRecord[] {
  const records: SearchRecord[] = [];
  for (const kind of ENTITY_KINDS) {
    for (const entity of portfolio[kind] ?? []) {
      records.push({
        kind,
        id: entity.id,
        name: entity.name,
        summary: entity.summary ?? entity.description?.slice(0, 120) ?? '',
        href: hrefFor(kind, entity.slug),
        organisation: entity.organisation,
        status: entity.status,
        updatedAt: entity.period?.endDate ?? entity.period?.startDate,
        haystack: buildHaystack(entity, kind),
      });
    }
  }
  return records;
}

 

 




function scoreRecord(record: SearchRecord, terms: string[]): number {
  const name = record.name.toLowerCase();
  const summary = (record.summary ?? '').toLowerCase();
  const organisation = (record.organisation ?? '').toLowerCase();
  let score = 0;
  for (const term of terms) {
    if (name === term) score += 100;
    else if (name.startsWith(term)) score += 40;
    else if (name.includes(term)) score += 20;
    else if (summary.includes(term)) score += 8;
    else if (organisation.includes(term)) score += 8;
     
     
     
    else if (record.haystack.includes(term)) score += 1;
    else return 0;
  }
  return score;
}

 



export function search(records: SearchRecord[], query: string, limit = 12): SearchRecord[] {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];

   
  const scored: { record: SearchRecord; score: number }[] = [];
  for (const record of records) {
    const score = scoreRecord(record, terms);
    if (score > 0) scored.push({ record, score });
  }

   
   
   
   
   
   
   
   
   
   
   
   
   
   
   
   
  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const byDate = (b.record.updatedAt ?? '').localeCompare(a.record.updatedAt ?? '');
    if (byDate !== 0) return byDate;
    return a.record.name.localeCompare(b.record.name);
  });

  return scored.slice(0, limit).map((entry) => entry.record);
}

 
















export function buildHaystack(entity: Entity, kind: EntityKind): string {
  const body = (entity.body ?? '')
    .replace(/```[\s\S]*?```/g, ' ')  
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')  
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_~`|]/g, ' ')
    .replace(/\s+/g, ' ');

  return [
    entity.name,
    entity.summary,
    entity.description,
    body,
    entity.organisation,
    entity.status,
     
     
    kind,
    ...entity.tags,
    ...entity.technologies,
     
    ...entity.links.map((link) => link.label),
     
     
    ...entity.evidence.map((evidence) => `${evidence.claim} ${evidence.note ?? ''}`),
    ...entity.timeline.map((event) => `${event.label} ${event.detail ?? ''}`),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
}

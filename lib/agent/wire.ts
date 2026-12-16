 
















import type { KnowledgeRecord, KnowledgePayload, KnowledgeRecordWire, PortfolioKnowledge } from './types';
import type { EntityKind } from '@/types/portfolio';

 






export function assertNoMaps(value: unknown, path = '$'): void {
  if (value instanceof Map || value instanceof Set) {
    throw new TypeError(`Map or Set reached the wire at ${path}; it would arrive as {}`);
  }
  if (Array.isArray(value)) {
    value.forEach((entry, index) => assertNoMaps(entry, `${path}[${index}]`));
    return;
  }
  if (value !== null && typeof value === 'object') {
    for (const [key, entry] of Object.entries(value)) {
      assertNoMaps(entry, `${path}.${key}`);
    }
  }
}



function withText(record: KnowledgeRecordWire): KnowledgeRecord {
  return { ...record, text: record.text ?? '' } as KnowledgeRecord;
}

export function rehydrateKnowledge(payload: KnowledgePayload): PortfolioKnowledge {
  assertNoMaps(payload);

  const records = payload.records.map(withText);

  const byKey = new Map<string, KnowledgeRecord>();
  const byKind = new Map<EntityKind, KnowledgeRecord[]>();

  for (const record of records) {
    byKey.set(record.key, record);
    const bucket = byKind.get(record.kind);
    if (bucket) bucket.push(record);
    else byKind.set(record.kind, [record]);
  }

  return {
    profile: payload.profile,
    availability: payload.availability,
    services: payload.services,
    records,
    byKey,
    byKind,
    experienceSpan: payload.experienceSpan,
    navigation: payload.navigation,
     
     
     
    generatedAt: '',
  };
}

 
export function canRetrieveLocally(payload: KnowledgePayload): boolean {
  return payload.records.every((record) => typeof record.text === 'string' && record.text.length > 0);
}
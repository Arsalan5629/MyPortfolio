 





















import type { EntityRef, KnowledgeRecord, PortfolioKnowledge } from './types';

export type MatchState = 'strong' | 'partial' | 'documented-uncorroborated' | 'unverified';

export interface EvidenceClassification {
  state: MatchState;
   
  weight: number;
   
  receipts: EntityRef[];
   
  rationale: string;
}

 
const RECEIPT_KINDS: ReadonlySet<string> = new Set(['products', 'projects', 'research']);

 
const SUPPORTING_KINDS: ReadonlySet<string> = new Set(['experience', 'certifications', 'awards', 'leadership']);

 







export function classifyRecord(record: KnowledgeRecord): EvidenceClassification {
  const receipts = record.evidence
    .filter((edge) => RECEIPT_KINDS.has(edge.kind))
    .sort((a, b) => a.name.localeCompare(b.name));
  const supporting = record.evidence.filter((edge) => SUPPORTING_KINDS.has(edge.kind));

  const named = receipts[0]?.name ?? supporting[0]?.name ?? null;

  if (receipts.length === 0 && supporting.length === 0) {
    return {
      state: 'documented-uncorroborated',
      weight: 0.25,
      receipts: [],
      rationale: `The portfolio has a record for this (${record.name}${
        record.depth ? `, self-rated "${record.depth}"` : ''
      }), but nothing in it points back to show where it was used.`,
    };
  }

  if (receipts.length === 0) {
    return {
      state: 'partial',
      weight: 0.5,
      receipts: [],
      rationale: `Mentioned in ${supporting.map((edge) => edge.name).join(' and ')}, which is not the same as having built something with it.`,
    };
  }

   
   
  const deep = record.depth === 'deep' || record.depth === 'expert';
  const state: MatchState = deep ? 'strong' : 'partial';
  return {
    state,
    weight: deep ? 1 : 0.5,
    receipts: receipts.slice(0, 4),
    rationale:
      state === 'strong'
        ? `Used in ${named} and ${receipts.length} other project${receipts.length === 1 ? '' : 's'}, self-rated "${record.depth}".`
        : `Used in ${named}${receipts.length > 1 ? ` and ${receipts.length - 1} more` : ''}${
            record.depth ? `, self-rated "${record.depth}"` : ', with no self-assessed depth'
          }.`,
  };
}

 
export function unverified(term: string): EvidenceClassification {
  return {
    state: 'unverified',
    weight: 0,
    receipts: [],
    rationale: `The portfolio does not document ${term}. That is a statement about this site, not a claim that the candidate cannot do it.`,
  };
}

 
export function classifyAll(
  keys: readonly string[],
  knowledge: PortfolioKnowledge,
): { key: string; record: KnowledgeRecord; classification: EvidenceClassification }[] {
  const out: { key: string; record: KnowledgeRecord; classification: EvidenceClassification }[] = [];
  for (const key of keys) {
    const record = knowledge.byKey.get(key);
    if (!record) continue;
    out.push({ key, record, classification: classifyRecord(record) });
  }
  return out;
}

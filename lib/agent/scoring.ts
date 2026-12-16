 






















import { classifyRecord, unverified, type EvidenceClassification, type MatchState } from './evidence';
import type { NormalisedTerm } from './normalize';
import type { KnowledgeRecord, PortfolioKnowledge } from './types';

 
export const REQUIREMENT_WEIGHTS = {
  required: 1,
  preferred: 0.5,
  unknown: 0.5,
} as const;

 
export const STATE_WEIGHTS: Record<MatchState, number> = {
  strong: 1,
  partial: 0.5,
  'documented-uncorroborated': 0.25,
  unverified: 0,
};

export type ScoreGrade = 'strong' | 'partial' | 'documented-uncorroborated' | 'unverified';

export interface RequirementScore {
  term: string;
  raw: string;
  level: keyof typeof REQUIREMENT_WEIGHTS;
  state: ScoreGrade;
  weight: number;
   
  ratio: number;
   
  best: KnowledgeRecord | null;
  classification: EvidenceClassification;
   
  ambiguous: boolean;
   
  family: string | null;
  familyMembers: string[];
  rationale: string;
}

export interface MatchResult {
   
  score: number;
  grade: ScoreGrade;
  requirements: RequirementScore[];
   
  missingRequired: string[];
  missingPreferred: string[];
   
  unverifiable: string[];
   
  ambiguous: string[];
   







  documentedOnlyScore: number;
   
  coverage: number;
  basis: 'requirements' | 'empty';
}

 
function gradeFor(ratio: number): ScoreGrade {
  if (ratio >= 0.999) return 'strong';
  if (ratio >= 0.5) return 'partial';
  if (ratio > 0) return 'documented-uncorroborated';
  return 'unverified';
}

export interface ScoreOptions {
   
  classify?: (record: KnowledgeRecord) => EvidenceClassification;
}

 






export interface TermReading {
   
  record: KnowledgeRecord;
  classification: EvidenceClassification;
   




  receipts: number;
}

 








export function scoreReadings(
  term: NormalisedTerm,
  knowledge: PortfolioKnowledge,
  options: ScoreOptions = {},
): TermReading[] {
  const classify = options.classify ?? classifyRecord;
  const keys = term.canonicalIds.length > 0 ? term.canonicalIds : term.familyMembers;

  const readings: TermReading[] = [];
  const seen = new Set<string>();
  for (const key of keys) {
    if (seen.has(key)) continue;
    seen.add(key);
    const record = knowledge.byKey.get(key);
    if (!record) continue;
    const classification = classify(record);
    readings.push({ record, classification, receipts: classification.receipts.length });
  }

  return sortReadings(readings);
}

 









export function sortReadings(readings: TermReading[]): TermReading[] {
  const rank: Record<ScoreGrade, number> = {
    strong: 0,
    partial: 1,
    'documented-uncorroborated': 2,
    unverified: 3,
  };
  return [...readings].sort((a, b) => {
    const byState = rank[a.classification.state] - rank[b.classification.state];
    if (byState !== 0) return byState;
     
     
    if (b.receipts !== a.receipts) return b.receipts - a.receipts;
    return a.record.name.localeCompare(b.record.name);
  });
}

 






export function scoreTerm(term: NormalisedTerm, knowledge: PortfolioKnowledge, options: ScoreOptions = {}): RequirementScore {
  const classify = options.classify ?? classifyRecord;
  const ambiguous = term.ambiguous || term.canonicalIds.length > 1;

   
   
   
   
   
   
   
   
   
  const viaFamily = term.canonicalIds.length === 0 && term.familyMembers.length > 0;

  if (term.canonicalIds.length === 0 && !viaFamily) {
    const none = unverified(term.raw);
    return {
      term: term.term,
      raw: term.raw,
      level: term.level,
      state: 'unverified',
      weight: REQUIREMENT_WEIGHTS[term.level],
      ratio: 0,
      best: null,
      classification: none,
      ambiguous: false,
      family: term.family,
      familyMembers: term.familyMembers,
      rationale: none.rationale,
    };
  }

  let best: { record: KnowledgeRecord; classification: EvidenceClassification } | null = null;
  for (const key of viaFamily ? term.familyMembers : term.canonicalIds) {
    const record = knowledge.byKey.get(key);
    if (!record) continue;
    const classification = classify(record);
    if (!best || classification.weight > best.classification.weight) best = { record, classification };
  }

  if (!best) {
    return {
      term: term.term,
      raw: term.raw,
      level: term.level,
      state: 'unverified',
      weight: REQUIREMENT_WEIGHTS[term.level],
      ratio: 0,
      best: null,
      classification: unverified(term.raw),
      ambiguous,
      family: term.family,
      familyMembers: term.familyMembers,
      rationale: `The portfolio has a record under a different name for "${term.raw}" but no record that identifies it directly.`,
    };
  }

  const classification = viaFamily ? capAtPartial(best.classification) : best.classification;
  const ratio = classification.weight;

  return {
    term: term.term,
    raw: term.raw,
    level: term.level,
    state: classification.state,
    weight: REQUIREMENT_WEIGHTS[term.level],
    ratio,
    best: best.record,
    classification,
    ambiguous,
    family: term.family,
    familyMembers: term.familyMembers,
    rationale: viaFamily
      ? `The portfolio documents ${best.record.name}, which is in the same family as "${term.raw}", but no record identifies ${term.raw} directly.`
      : classification.rationale,
  };
}

 
function capAtPartial(classification: EvidenceClassification): EvidenceClassification {
  if (classification.state !== 'strong') return classification;
  return {
    ...classification,
    state: 'partial',
    weight: STATE_WEIGHTS.partial,
    rationale: `Held at partial: "${classification.rationale}"`,
  };
}

export interface MatchInput {
  terms: readonly NormalisedTerm[];
  knowledge: PortfolioKnowledge;
  options?: ScoreOptions;
}



export function scoreMatch(input: MatchInput): MatchResult {
  const { knowledge } = input;
  const scored = input.terms.map((term) => scoreTerm(term, knowledge, input.options));

   
  const countable = scored.filter((requirement) => !requirement.ambiguous);

  const missingRequired: string[] = [];
  const missingPreferred: string[] = [];
  const unverifiable: string[] = [];
  const ambiguous: string[] = [];

  let weighted = 0;
  let possible = 0;
  let documentedWeighted = 0;
  let documentedPossible = 0;

  for (const requirement of scored) {
    if (requirement.ambiguous) {
      ambiguous.push(requirement.raw);
      continue;
    }

    if (requirement.state === 'unverified') unverifiable.push(requirement.raw);

    weighted += requirement.ratio * requirement.weight;
    possible += requirement.weight;

     
     
    if (requirement.state !== 'unverified') {
      documentedWeighted += requirement.ratio * requirement.weight;
      documentedPossible += requirement.weight;
    }

    if (requirement.level === 'required' && requirement.ratio < 0.999) missingRequired.push(requirement.raw);
    if (requirement.level === 'preferred' && requirement.ratio < 0.999) missingPreferred.push(requirement.raw);
  }

  const score = possible === 0 ? 0 : Math.floor((weighted / possible) * 100);
  const documentedOnlyScore =
    documentedPossible === 0 ? 0 : Math.floor((documentedWeighted / documentedPossible) * 100);

  return {
    score,
    grade: gradeFor(possible === 0 ? 0 : weighted / possible),
    requirements: scored,
    missingRequired,
    missingPreferred,
    unverifiable,
    ambiguous,
    documentedOnlyScore,
    coverage: possible === 0 ? 0 : weighted / possible,
    basis: scored.length === 0 ? 'empty' : 'requirements',
  };
}

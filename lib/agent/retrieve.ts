 
















import { normaliseTerm } from './text';
import type { KnowledgeRecord, PortfolioKnowledge } from './types';
import { createFastRuntimeEmbedder } from './models/fast-embedder';

export interface ScoredRecord {
  key: string;
  record: KnowledgeRecord;
   
  lexical: number;
   
  semantic: number | null;
   
  score: number;
   
  matchedTerms: string[];
}

export interface Embedder {
   
  readonly ready: boolean;
   
  similarity(query: string, document: string): Promise<number | null>;
   












  scoresFor?(
    query: string,
    records: readonly { key: string; text: string }[],
  ): Promise<Map<string, number> | null>;
}

export interface RetrieveOptions {
  limit?: number;
  kinds?: readonly string[];
  embedder?: Embedder | null;
   








  semanticWeight?: number;
   
  minScore?: number;
   



  backfillRatio?: number;
}

const DEFAULTS = {
  limit: 8,
  semanticWeight: 0.35,
  minScore: 0.12,
   








  backfillRatio: 0.5,
} as const;

 








const K1 = 1.4;
const B = 0.72;

export interface LexicalIndex {
   
  postings: Map<string, Map<number, number>>;
  lengths: number[];
  averageLength: number;
}

 
export function buildLexicalIndex(records: readonly KnowledgeRecord[]): LexicalIndex {
  const postings = new Map<string, Map<number, number>>();
  const lengths: number[] = [];

  records.forEach((record, index) => {
    const terms = record.text.split(/\s+/).filter(Boolean);
    lengths.push(terms.length);
    for (const term of terms) {
      let entry = postings.get(term);
      if (!entry) {
        entry = new Map();
        postings.set(term, entry);
      }
      entry.set(index, (entry.get(index) ?? 0) + 1);
    }
  });

  const averageLength =
    lengths.length === 0 ? 0 : lengths.reduce((sum, value) => sum + value, 0) / lengths.length;

  return { postings, lengths, averageLength };
}

function lexicalScores(index: LexicalIndex, queryTerms: readonly string[]): Map<number, number> {
  const scores = new Map<number, number>();
  const total = index.lengths.length;
  if (total === 0 || index.averageLength === 0) return scores;

  for (const term of queryTerms) {
    const entry = index.postings.get(term);
    if (!entry) continue;
     
     
     
    const documentFrequency = entry.size;
    if (documentFrequency / total > 0.6) continue;

    const idf = Math.log(1 + (total - documentFrequency + 0.5) / (documentFrequency + 0.5));

    for (const [index_, frequency] of entry) {
      const length = index.lengths[index_] ?? 0;
      const denominator = frequency + K1 * (1 - B + (B * length) / index.averageLength);
      const contribution = idf * ((frequency * (K1 + 1)) / (denominator || 1));
      scores.set(index_, (scores.get(index_) ?? 0) + contribution);
    }
  }

  return scores;
}

 
function normalise(scores: Map<number, number>): Map<number, number> {
  let max = 0;
  for (const value of scores.values()) if (value > max) max = value;
  if (max === 0) return new Map();
  const out = new Map<number, number>();
  for (const [key, value] of scores) out.set(key, value / max);
  return out;
}

 






export async function retrieve(
  question: string,
  knowledge: PortfolioKnowledge,
  index: LexicalIndex,
  options: RetrieveOptions = {},
): Promise<ScoredRecord[]> {
  const limit = options.limit ?? DEFAULTS.limit;
  const semanticWeight = options.semanticWeight ?? DEFAULTS.semanticWeight;
  const minScore = options.minScore ?? DEFAULTS.minScore;
  const embedder = options.embedder ?? null;

  const all = knowledge.records;
  const pool = options.kinds?.length
    ? all.filter((record) => options.kinds?.includes(record.kind))
    : all;
  const poolIndexes = new Set(pool.map((record) => all.indexOf(record)));

  const queryTerms = normaliseTerm(question).split(' ').filter((term) => term.length >= 2);
  const rawLexical = lexicalScores(index, queryTerms);
  const lexical = normalise(rawLexical);

   
  const matched = new Map<number, string[]>();
  for (const term of queryTerms) {
    const entry = index.postings.get(term);
    if (!entry) continue;
    for (const documentIndex of entry.keys()) {
      if (!poolIndexes.has(documentIndex)) continue;
      const list = matched.get(documentIndex) ?? [];
      list.push(term);
      matched.set(documentIndex, list);
    }
  }

  const effectiveEmbedder =
    options.embedder === null ? null : (options.embedder ?? createFastRuntimeEmbedder());

  let semantic = new Map<number, number>();
  if (effectiveEmbedder?.ready) {
    try {
       
       
       
      const raw = new Map<number, number>();

      if (effectiveEmbedder.scoresFor) {
        const byKey = await effectiveEmbedder.scoresFor(
          question,
          pool.map((record) => ({ key: record.key, text: record.text })),
        );
        if (byKey) {
          for (const [key, value] of byKey) {
            const position = pool.findIndex((record) => record.key === key);
            if (position !== -1) raw.set(all.indexOf(pool[position] as KnowledgeRecord), value);
          }
        }
      } else {
        const pairs = await Promise.all(
          pool.map(async (record, position) => ({
            position,
            value: await effectiveEmbedder.similarity(question, record.text),
          })),
        );
        for (const pair of pairs) {
          if (pair.value === null) continue;
          raw.set(all.indexOf(pool[pair.position] as KnowledgeRecord), pair.value);
        }
      }

      semantic = normalise(raw);
    } catch {
      semantic = new Map();
    }
  }

  const results: ScoredRecord[] = [];
  for (const record of pool) {
    const documentIndex = all.indexOf(record);
    const lexicalScore = lexical.get(documentIndex) ?? 0;
    const semanticScore = semantic.get(documentIndex) ?? null;
    if (lexicalScore === 0 && semanticScore === null) continue;

    const score =
      semanticScore === null
        ? lexicalScore
        : lexicalScore * (1 - semanticWeight) + semanticScore * semanticWeight;

    if (score < minScore) continue;

    results.push({
      key: record.key,
      record,
      lexical: lexicalScore,
      semantic: semanticScore,
      score,
      matchedTerms: matched.get(documentIndex) ?? [],
    });
  }

  results.sort((a, b) => b.score - a.score || a.key.localeCompare(b.key));
  const top = results[0]?.score ?? 0;
  const floor = top * (options.backfillRatio ?? DEFAULTS.backfillRatio);
  return results.filter((result) => result.score >= floor).slice(0, limit);
}

 





export const NO_EMBEDDER: Embedder = {
  ready: false,
  async similarity() {
    return null;
  },
};

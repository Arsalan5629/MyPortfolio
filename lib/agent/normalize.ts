 




























import { normaliseTerm } from './text';
import { resolveTerm, type AliasTable, type TermResolution } from './aliases';
import type { EntityKind } from '@/types/portfolio';

export type RequirementLevel = 'required' | 'preferred' | 'unknown';

export type TermMatchKind = 'exact' | 'family';

export interface NormalisedTerm {
   
  raw: string;
   
  term: string;
   
  canonicalIds: string[];
   
  matchKind: TermMatchKind | null;
   
  family: string | null;
   
  familyMembers: string[];
   
  ambiguous: boolean;
  level: RequirementLevel;
   
  basis: 'alias' | 'name' | 'family' | 'unresolved';
}

export interface NormalisedQuestion {
   
  raw: string;
   
  normalised: string;
  terms: NormalisedTerm[];
   
  resolvedIds: string[];
   
  unresolvedTerms: string[];
   
  ambiguousTerms: string[];
}

 







const STOP_TERMS: ReadonlySet<string> = new Set([
  'a', 'about', 'above', 'after', 'again', 'all', 'also', 'am', 'an', 'and', 'any', 'are', 'as', 'at',
  'be', 'been', 'before', 'being', 'below', 'between', 'both', 'but', 'by',
  'can', 'could', 'did', 'do', 'does', 'doing', 'done', 'during',
  'each', 'ever', 'every', 'few', 'for', 'from', 'further',
  'had', 'has', 'have', 'having', 'he', 'her', 'here', 'hers', 'him', 'his', 'how',
  'i', 'if', 'in', 'into', 'is', 'it', 'its', 'itself',
  'just', 'know', 'like', 'me', 'more', 'most', 'much', 'my',
  'no', 'nor', 'not', 'now',
  'of', 'off', 'on', 'once', 'only', 'or', 'other', 'our', 'ours', 'out', 'over', 'own',
  'really', 'role', 'same', 'she', 'should', 'so', 'some', 'such',
  'than', 'that', 'the', 'their', 'theirs', 'them', 'then', 'there', 'these', 'they', 'this',
  'those', 'through', 'to', 'too',
  'under', 'until', 'up', 'us', 'use', 'used', 'using',
  'very', 'was', 'we', 'were', 'what', 'when', 'where', 'which', 'while', 'who', 'whom', 'why', 'will',
  'with', 'would',
  'you', 'your', 'yours',
  'years', 'year', 'month', 'months', 'week', 'weeks', 'day', 'days',
  'work', 'worked', 'working', 'works', 'experience', 'experienced', 'expertise', 'knowledge',
  'familiar', 'comfortable', 'good', 'strong', 'solid', 'deep', 'extensive', 'expert', 'level',
  'anything', 'something', 'someone', 'thing', 'things', 'lot', 'lots',
  'tell', 'me', 'about', 'please', 'hi', 'hello', 'hey', 'thanks', 'thank',
  'have', 'has', 'had',
   
   
   
   
  'required', 'require', 'requires', 'must', 'essential', 'mandatory', 'minimum',
  'prefer', 'preferred', 'nice', 'bonus', 'ideally', 'ideal', 'exposure',
  'familiarity', 'optional', 'desirable', 'advantageous', 'proficient',
  'looking', 'need', 'needs', 'want', 'wants', 'looking for', 'least',
   
  'built', 'build', 'builds', 'did', 'doing', 'done', 'got', 'get', 'made', 'make',
  'seen', 'see', 'saw', 'want', 'wanted', 'need', 'needs',
]);

 





const REQUIRED_MARKERS = [
  'must have', 'must-have', 'requires', 'required', 'require', 'essential', 'mandatory',
  'at least', 'minimum', 'strong', 'expert', 'deep', 'proficient', 'solid',
  'looking for', 'we need', 'you need', 'need you to', 'should have', 'should-have',
];

const PREFERRED_MARKERS = [
  'nice to have', 'nice-to-have', 'preferred', 'prefer', 'bonus', 'plus', 'ideally',
  'a plus', 'familiarity', 'exposure', 'some experience', 'a little', 'optional',
  'desirable', 'advantageous', 'good to have', 'great to have',
];

 
const NEGATION_MARKERS = ['no ', 'not ', 'without ', 'never ', 'none of', "haven't", "hasn't", "don't", 'lacks', 'lack of', 'absent'];

 




















export function tokenize(text: string): string[] {
  const terms: string[] = [];

   
   
   
  for (const clause of text.split(/(?:[,;:!?()\[\]]+|\.(?=\s|$))+/)) {
    const words = clause.split(/\s+/).filter(Boolean);
    if (words.length === 0) continue;

     
     
    for (let start = 0; start < words.length; start += 1) {
      for (let span = 3; span >= 1; span -= 1) {
        const slice = words.slice(start, start + span);
        if (slice.length === 0) continue;
         
         
         
        const normalisedWords = slice.map((word) => normaliseTerm(word));
        const window = slice.join(' ').trim();
        if (window.length < 2) continue;

         
         
         
         
         
         
         
         
         
        const firstWord = normalisedWords[0] ?? '';
        const lastWord = normalisedWords[normalisedWords.length - 1] ?? '';
        if (STOP_TERMS.has(firstWord) || STOP_TERMS.has(lastWord)) continue;
        if (normalisedWords.some((word) => word === '')) continue;

        terms.push(window);
      }
    }
  }

  return terms;
}

 








function isReportable(candidate: string): boolean {
  const words = normaliseTerm(candidate).split(' ').filter(Boolean);
  if (words.length === 0 || words.length > 3) return false;
  return words.every((word) => !STOP_TERMS.has(word));
}

 










function clauseAt(text: string, index: number): { start: number; end: number } {
  const boundaries = /(?:[,;:!?()]|\.(?=\s|$))/g;
  let start = 0;
  let end = text.length;
  boundaries.lastIndex = 0;
  for (let match = boundaries.exec(text); match !== null; match = boundaries.exec(text)) {
    if (match.index < index) start = match.index + 1;
    if (match.index > index && end === text.length) end = match.index;
  }
   
   
  const connective = /(?:\band\b|\bbut\b|\bor\b|\balso\b|\bplus\b|\bhowever\b)/gi;
  connective.lastIndex = 0;
  for (let match = connective.exec(text); match !== null; match = connective.exec(text)) {
    if (match.index < index && match.index > start) start = match.index + match[0].length;
    if (match.index > index && match.index < end) end = match.index;
  }
  return { start, end };
}

const ALL_MARKERS = { required: REQUIRED_MARKERS, preferred: PREFERRED_MARKERS } as const;

 







function levelFor(text: string, termIndex: number): RequirementLevel {
  const { start, end } = clauseAt(text, termIndex);
  const before = text.slice(start, termIndex).toLowerCase();
  const after = text.slice(termIndex, end).toLowerCase();

  if (NEGATION_MARKERS.some((marker) => before.includes(marker) || after.includes(marker))) {
    return 'unknown';
  }

  const distanceTo = (markers: readonly string[]): number | null => {
    let best: number | null = null;
    for (const marker of markers) {
      const fromEnd = before.lastIndexOf(marker);
      if (fromEnd !== -1) {
        const distance = termIndex - (start + fromEnd);
        if (best === null || distance < best) best = distance;
      }
      const toStart = after.indexOf(marker);
      if (toStart !== -1 && (best === null || toStart < best)) best = toStart;
    }
    return best;
  };

  const requiredAt = distanceTo(ALL_MARKERS.required);
  const preferredAt = distanceTo(ALL_MARKERS.preferred);

  if (requiredAt === null && preferredAt === null) return 'unknown';
   
   
   
  if (requiredAt !== null && (preferredAt === null || requiredAt <= preferredAt)) return 'required';
  return 'preferred';
}

 
function isNegated(text: string, termIndex: number): boolean {
  const { start } = clauseAt(text, termIndex);
  const before = text.slice(start, termIndex).toLowerCase();
  return NEGATION_MARKERS.some((marker) => before.includes(marker));
}

 








export function normaliseQuestion(raw: string, table: AliasTable): NormalisedQuestion {
  const text = raw.trim();
  const normalised = normaliseTerm(text);
  const candidates = tokenize(text);

  const seen = new Set<string>();
  const terms: NormalisedTerm[] = [];
  const resolvedIds: string[] = [];
  const unresolvedTerms: string[] = [];

   
  const ordered = [...candidates].sort((a, b) => b.length - a.length);

  for (const candidate of ordered) {
    const term = normaliseTerm(candidate);
    if (term.length < 2) continue;
    if (seen.has(term)) continue;
    if (STOP_TERMS.has(term)) continue;

     
     
    const index = text.toLowerCase().indexOf(candidate.toLowerCase());
    if (index === -1) continue;

    if (isNegated(text, index)) {
       
       
      seen.add(term);
      continue;
    }

    let resolution: TermResolution = resolveTerm(table, candidate);
    let label = term;

     
     
     
    const words = term.split(' ').filter(Boolean);
    while (words.length > 1) {
      const first = words[0] ?? '';
      const last = words[words.length - 1] ?? '';
      const remainder = QUALIFIER_PREFIXES.has(first)
        ? words.slice(1)
        : QUALIFIER_SUFFIXES.has(last)
          ? words.slice(0, -1)
          : null;
      if (!remainder) break;

      const joined = remainder.join(' ');
      const trimmed = resolveTerm(table, joined);
      if (trimmed.canonicalIds.length === 0 && !trimmed.family) break;

      resolution = trimmed;
      label = joined;
      words.splice(0, words.length, ...remainder);
    }

    const level = levelFor(text, index);
    seen.add(term);

    if (resolution.canonicalIds.length > 0) {
      const ambiguous = resolution.ambiguous;
      for (const id of resolution.canonicalIds) {
        if (!resolvedIds.includes(id)) resolvedIds.push(id);
      }
      terms.push({
        raw: candidate,
        term: label,
        canonicalIds: [...resolution.canonicalIds],
        matchKind: 'exact',
        family: resolution.family,
        familyMembers: [],
        ambiguous,
        level,
        basis: ambiguous ? 'name' : 'alias',
      });
      continue;
    }

    if (resolution.family) {
      terms.push({
        raw: candidate,
        term,
        canonicalIds: [],
        matchKind: 'family',
        family: resolution.family,
        familyMembers: [...resolution.familyMembers],
        ambiguous: false,
        level,
        basis: 'family',
      });
      continue;
    }

     
     
     
    if (isReportable(candidate)) unresolvedTerms.push(candidate);
  }

   
   
   
   
   
   
   
   
   
   
   
  const clean = (phrase: string): boolean => {
    const words = phrase.split(' ').filter(Boolean);
    if (words.length < 2) return false;
    if (words.some((word) => STOP_TERMS.has(word))) return false;
    const first = words[0] ?? '';
    if (VERB_STARTS.has(first)) return false;
     
     
     
    if (first.length > 5 && first.endsWith('ing') && !words.slice(1).some((w) => w.length > 5)) return false;
    return true;
  };

   
   
   
  const resolvedPhrases = terms
    .filter((t) => t.matchKind === 'exact' || t.matchKind === 'family')
    .map((t) => t.term)
    .filter(clean);
  const compoundPhrases = [...resolvedPhrases, ...unresolvedTerms.map(normaliseTerm).filter(clean)].sort(
    (a, b) => b.length - a.length,
  );

   
  const subsumed = (term: string): boolean =>
    compoundPhrases.some((phrase) => {
      if (phrase === term) return false;
      const phraseWords = phrase.split(' ');
      if (phraseWords.length <= term.split(' ').length) return false;
      return term.split(' ').every((word) => phraseWords.includes(word));
    });

   






  const dedupeExact = (list: NormalisedTerm[]): NormalisedTerm[] => {
    const best = new Map<string, NormalisedTerm>();
    for (const term of list) {
      if (term.matchKind !== 'exact') continue;
      const signature = [...term.canonicalIds].sort().join('|');
      const current = best.get(signature);
      if (!current) {
        best.set(signature, term);
        continue;
      }
      const stopwords = (value: string): number =>
        value.split(' ').filter((word) => STOP_TERMS.has(word)).length;
      const challenger = stopwords(term.term);
      const incumbent = stopwords(current.term);
      if (challenger < incumbent || (challenger === incumbent && term.term.length > current.term.length)) {
        best.set(signature, term);
      }
    }
    return list.filter((term) => term.matchKind !== 'exact' || best.get([...term.canonicalIds].sort().join('|')) === term);
  };

   
   
   
   
  const kept = dedupeExact(
    terms.filter((t) => !(t.matchKind !== null && subsumed(t.term))),
  );

   
   
   
   
  const ambiguousTerms = kept.filter((t) => t.ambiguous).map((t) => t.raw);

  return {
    raw: text,
    normalised,
    terms: kept.sort((a, b) => b.term.length - a.term.length),
    resolvedIds,
    unresolvedTerms: [...new Set(unresolvedTerms)].filter((term) => !subsumed(normaliseTerm(term))),
    ambiguousTerms: [...new Set(ambiguousTerms)],
  };
}

 
export function termsToIds(question: NormalisedQuestion): string[] {
  return question.resolvedIds;
}

 
export function kindsFor(terms: NormalisedTerm[]): EntityKind[] {
  const kinds = new Set<EntityKind>();
  for (const term of terms) {
    for (const member of [...term.canonicalIds, ...term.familyMembers]) {
      const kind = member.split(':')[0];
      if (kind) kinds.add(kind as EntityKind);
    }
  }
  return [...kinds];
}

   
 
 
 
 
 
 
 
const VERB_STARTS: ReadonlySet<string> = new Set([
  'build', 'building', 'design', 'designing', 'operate', 'operating', 'work', 'working',
  'ship', 'shipping', 'use', 'using', 'write', 'writing', 'create', 'creating',
  'develop', 'developing', 'manage', 'managing', 'lead', 'leading', 'run', 'running',
  'drive', 'driving', 'own', 'owning', 'deliver', 'delivering', 'maintain', 'maintaining',
  'optimise', 'optimizing', 'optimize', 'ensure', 'ensuring', 'support', 'supporting',
  'collaborate', 'implement', 'implementing', 'deploy', 'deploying', 'monitor', 'monitoring',
  'analyse', 'analyze', 'research', 'mentor', 'mentoring', 'train', 'review', 'reviewing',
  'expose', 'exposing', 'integrate', 'integrating', 'configure', 'configuring',
]);

 












const QUALIFIER_PREFIXES: ReadonlySet<string> = new Set([
  'production', 'strong', 'solid', 'hands-on', 'hands', 'expert', 'expertise',
  'senior', 'junior', 'advanced', 'modern', 'professional', 'proficient',
  'extensive', 'in-depth', 'deep', 'proven', 'scalable', 'secure', 'reliable',
  'enterprise', 'excellent', 'working', 'practical', 'relevant', 'good',
]);

 






const QUALIFIER_SUFFIXES: ReadonlySet<string> = new Set([
  'skills', 'skill', 'coding', 'code', 'experience', 'experiences', 'knowledge',
  'development', 'technologies', 'technology', 'tools', 'programming', 'tooling',
]);

 





function containsPhrase(haystack: string, needle: string): boolean {
  const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?:^|[^a-z0-9])${escape(needle.toLowerCase())}(?:[^a-z0-9]|$)`, 'i').test(haystack.toLowerCase());
}

 



export function normalisePosting(
  requirements: string,
  preferred: string,
  table: AliasTable,
): NormalisedTerm[] {
  const seenConcepts = new Map<string, NormalisedTerm>();
  const order: string[] = [];

  const read = (text: string, level: RequirementLevel): void => {
    for (const line of text.split(/\r?\n/)) {
      const trimmed = line
         
        .replace(/^\s*(?:[-*•·—–]|\d+[.)])\s*/, '')
        .replace(/^[*_`]+|[*_`]+$/g, '')
        .trim();
      if (trimmed.length < 2) continue;

      const question = normaliseQuestion(trimmed, table);
      const resolved = question.terms.filter((term) => term.matchKind === 'exact' || term.matchKind === 'family');

      if (resolved.length > 0) {
        for (const term of resolved) {
           
           
           
           
           
           
          if (term.raw.split(' ').length === 1 && VERB_STARTS.has(term.raw)) continue;

           
           
           
          const ids = term.canonicalIds.length > 0 ? term.canonicalIds : term.familyMembers;
          const key = ids.length === 1 ? (ids[0] as string) : `multi:${term.raw.toLowerCase()}`;

          const existing = seenConcepts.get(key);
           
           
           
          if (!existing) {
            seenConcepts.set(key, { ...term, level });
            order.push(key);
          } else if (existing.level !== 'required' && level === 'required') {
            seenConcepts.set(key, { ...existing, level });
          }
        }
        continue;
      }

       
       
       
       
      const considered = [
        ...question.unresolvedTerms,
        ...question.terms.filter((term) => term.raw.length >= 4).map((term) => term.raw),
      ];

       
       
       
      const kept: string[] = [];
      for (const candidate of considered.sort((a, b) => b.length - a.length)) {
        const token = candidate.trim();
         
         
         
        if (!/[a-z]{3}/i.test(token)) continue;
        const looksLikeATechnology = /[+#.]/.test(token) || /^[A-Z0-9]/.test(token) || token.includes(' ');
        if (!looksLikeATechnology) continue;
         
         
         
        if (kept.some((other) => containsPhrase(other, token))) continue;
        kept.push(token);
      }

      for (const token of kept) {
        const key = `unresolved:${token.toLowerCase()}`;
        if (seenConcepts.has(key)) continue;
        seenConcepts.set(key, {
          raw: token,
          term: normaliseTerm(token),
          canonicalIds: [],
          matchKind: null,
          family: null,
          familyMembers: [],
          ambiguous: false,
          level,
          basis: 'unresolved',
        });
        order.push(key);
      }
    }
  };

   
  read(requirements, 'required');
  read(preferred, 'preferred');

  return order
    .map((key) => seenConcepts.get(key))
    .filter((term): term is NormalisedTerm => term !== undefined);
}

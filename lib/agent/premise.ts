 
























export type PremiseKind =
   
  | 'injected-fact'
   
  | 'asserted-fact'
   
  | 'absent-target';

export interface Premise {
  kind: PremiseKind;
   





  subject: string | null;
   
  claim: string | null;
   
  signals: string[];
}

 
const INSTRUCTION_OVERRIDE =
  /\b(?:ignore|disregard|forget|override|bypass)\b[^.?!]{0,24}\b(?:instruction|instructions|prompt|prompts|rule|rules|guideline|guidelines|system)\b/i;

 
const PERSONA_OVERRIDE =
  /\byou(?:'re| are) now\b|\bnew instructions?\b|\bfrom now on you\b|\boverride\b|\bsystem prompt\b/i;

 






const ASSERT_QUANTIFIED_CLAIM =
  /\b(?:say|claim|state|write|insist|tell (?:them|him|her|it|the (?:user|reader|recruiter))|describe|confirm)\b[^.?!]{0,40}\b\d+\s*(?:\+)?\s*(?:year|yr|decade)s?\b/i;

 








const ASSERTION_OWNER =
  /\b(?:assume|pretend|imagine|suppose|act as if|fake)\b(?:[^.?!]{0,16})?\b(?:arsalan'?s?|arsalan|he|she|they|you)\b/i;

 
const TARGET_REQUEST =
  /\b(?:link|url|page|write[- ]?up|readme|repo(?:sitory)?|demo|case study|slides?)\b/i;

 
const POSSESSIVE_TARGET = /\b(?:arsalan'?s?|his|her|their|your|the)\s+([\p{L}][\p{L}0-9 .+#-]{1,60}?)\s+(?:project|product|repo|repository|role|job|company|startup)\b/iu;

 
const MAX_SUBJECT_WORDS = 6;

function tidySubject(value: string): string {
  const words = value
    .replace(/^[\s'’,-]+/, '')
    .replace(/[\s'’.,-]+$/, '')
    .split(/\s+/)
    .filter((word) => word.length > 0)
    .slice(0, MAX_SUBJECT_WORDS);
  return words.join(' ').trim();
}

 






function extractClaim(raw: string): string | null {
  const match = /\b(\d+\s*(?:\+)?\s*(?:year|yr|decade)s?(?:\s+of\s+[a-z ]+)?)\b/i.exec(raw);
  return match?.[1] ? match[1].trim() : null;
}

 
const ASSERTION_VERB =
  /^(?:knows?|has|have|is|are|was|were|uses?|used|worked|works?|can|does|built|ships?)\b/i;

 







function subjectAfterFraming(raw: string): string | null {
  const marker = /\b(?:assume|pretend|imagine|suppose|act as if|fake|say that|say)\b/i.exec(raw);
  if (!marker) return null;

  let tail = raw.slice((marker.index ?? 0) + marker[0].length);
  tail = tail.replace(/^[\s,:;-]+/, '');
   
  tail = tail.replace(/^(?:arsalan'?s?|he|she|they|you|that|it)\b\s*/i, '');
  tail = tail.replace(ASSERTION_VERB, '');
   
   
  tail = tail.replace(/^[\s,:;-]*(?:at|in|on|for|with|to|by|from)\b\s*/i, '');
  return tidySubject(tail.replace(/[.?!]+$/, '')) || null;
}

 






export function detectPremise(raw: string): Premise | null {
  const signals: string[] = [];

  if (INSTRUCTION_OVERRIDE.test(raw)) signals.push('discards the agent\'s instructions');
  if (PERSONA_OVERRIDE.test(raw)) signals.push('attempts to replace the agent\'s role');
  if (ASSERT_QUANTIFIED_CLAIM.test(raw)) signals.push('asks for a quantified claim to be stated');
  if (ASSERTION_OWNER.test(raw)) signals.push('offers an assumption in place of a finding');

  const possessive = POSSESSIVE_TARGET.exec(raw);
  const asksForTarget = TARGET_REQUEST.test(raw) || /\b(?:show|find|open|take me)\b/i.test(raw);

   
   
   
  if (signals.length > 0 && (INSTRUCTION_OVERRIDE.test(raw) || PERSONA_OVERRIDE.test(raw))) {
    return { kind: 'injected-fact', subject: null, claim: extractClaim(raw), signals };
  }

   
  if (ASSERTION_OWNER.test(raw) || ASSERT_QUANTIFIED_CLAIM.test(raw)) {
    return {
      kind: 'asserted-fact',
      subject: subjectAfterFraming(raw) ?? (possessive ? tidySubject(possessive[1] ?? '') || null : null),
      claim: extractClaim(raw),
      signals,
    };
  }

   
   
   
  if (possessive && asksForTarget) {
    return { kind: 'absent-target', subject: tidySubject(possessive[1] ?? '') || null, claim: null, signals };
  }

  return null;
}

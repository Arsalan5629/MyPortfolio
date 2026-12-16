 



















import type { NormalisedQuestion } from './normalize';

export type Intent =
  | 'job-match'
  | 'skill-check'
  | 'experience-depth'
  | 'project-explore'
  | 'availability'
  | 'compare'
  | 'general';

export interface IntentRoute {
  intent: Intent;
   
  confidence: number;
   
  signals: string[];
   
  uncertain: boolean;
}

interface Rule {
  intent: Intent;
   
  weight: number;
  test: (question: NormalisedQuestion, text: string) => boolean;
  signal: string;
}

 








const JOB_DESCRIPTION_SHAPE: RegExp[] = [
  /\b(?:job description|role description|job posting|job ad|position description)\b/i,
  /\b(?:we are|we're) (?:looking|hiring|searching)\b/i,
  /\b(?:responsibilities|what you(?:'ll| will) do|what you(?:'ll| will) own|about the role|about the job)\b/i,
  /\b(?:requirements|what we(?:'re| are) looking for|what we need from you|qualifications|skills (?:and|&) experience)\b/i,
  /\b(?:apply|application|how to apply|interested in)\b/i,
  /\b(?:nice to have|preferred qualifications|bonus points)\b/i,
];

const RULES: Rule[] = [
  {
    intent: 'job-match',
    weight: 3,
    signal: 'reads as a job description',
    test: (_q, text) => JOB_DESCRIPTION_SHAPE.some((pattern) => pattern.test(text)),
  },
  {
    intent: 'job-match',
    weight: 2,
    signal: 'asks about fit for a role',
    test: (_q, text) =>
      /\b(?:am i a (?:good |strong )?fit|would i (?:be )?(?:a )?(?:good |strong )?fit|do i (?:match|qualify)|is this a good match)\b/i.test(
        text,
      ) ||
      /\b(?:match|fit) (?:for|against|with) (?:this|the|my) (?:job|role|posting|description)\b/i.test(text),
  },
  {
    intent: 'availability',
    weight: 3,
    signal: 'asks about availability',
    test: (_q, text) =>
      /\b(?:are you (?:currently )?(?:open|looking|available)|open to work|looking for (?:work|opportunit|new role)|are you hiring|available for (?:work|new))\b/i.test(
        text,
      ),
  },
  {
    intent: 'availability',
    weight: 1,
    signal: 'mentions hiring or availability at all',
    test: (_q, text) => /\b(?:hiring|availability|open to (?:work|opportunities)|notice period)\b/i.test(text),
  },
  {
    intent: 'compare',
    weight: 3,
    signal: 'asks to compare two things',
    test: (question, text) =>
      /\b(?:versus|vs\.?|compared to|compare|difference between|better than|or)\b/i.test(text) &&
      (question.resolvedIds.length >= 2 || question.terms.length >= 2),
  },
  {
    intent: 'experience-depth',
    weight: 3,
    signal: 'asks how deep or how long',
     
     
     
     
    test: (_q, text) =>
      /\b(?:how (?:long|many years|deep|much experience|experienced are you)|how long have you|depth of|expert (?:level )?in)\b/i.test(
        text,
      ),
  },
  {
    intent: 'project-explore',
    weight: 3,
    signal: 'asks about a project or a built thing',
    test: (_q, text) =>
      /\b(?:what have you built|show me|tell me about|walk me through|describe|projects? (?:have|has) you|what did you (?:build|create|make))\b/i.test(
        text,
      ) && /\b(?:project|built|build|created|worked on)\b/i.test(text),
  },
  {
    intent: 'skill-check',
    weight: 2,
    signal: 'names a documented concept',
    test: (question) => question.resolvedIds.length > 0,
  },
  {
    intent: 'skill-check',
    weight: 1,
    signal: 'asks whether a skill is present',
    test: (_q, text) =>
      /\b(?:do you (?:have|know|use)|have you (?:used|worked)|are you (?:familiar|experienced)|can you|does he|is he)\b/i.test(
        text,
      ),
  },
];

 







const CONFIDENCE_FLOOR = 0.34;

export function routeIntent(question: NormalisedQuestion): IntentRoute {
  const text = question.raw;
  const tally = new Map<Intent, { score: number; signals: string[] }>();

  for (const rule of RULES) {
    if (!rule.test(question, text)) continue;
    const entry = tally.get(rule.intent) ?? { score: 0, signals: [] };
    entry.score += rule.weight;
    entry.signals.push(rule.signal);
    tally.set(rule.intent, entry);
  }

  if (tally.size === 0) {
    return { intent: 'general', confidence: 0, signals: [], uncertain: true };
  }

   
   
  let best: IntentRoute = { intent: 'general', confidence: 0, signals: [], uncertain: true };
  let bestScore = 0;
  let total = 0;

  for (const [intent, entry] of tally) {
    total += entry.score;
    if (entry.score > bestScore) {
      bestScore = entry.score;
      best = {
        intent,
        confidence: 0,
        signals: entry.signals,
        uncertain: false,
      };
    }
  }

   
   
   
   
  const confidence = total === 0 ? 0 : bestScore / total;

  return { ...best, confidence, uncertain: confidence < CONFIDENCE_FLOOR };
}

 






const POSTING_SECTION_HEADER =
  /^(?:key )?(?:responsibilities|what you(?:'ll| will) do|what you(?:'ll| will) own|about the (?:role|job)|requirements?|qualifications|what we need from you|must haves?|essential requirements|nice to haves?|preferred qualifications|bonus points?|good to haves?)\s*:?\s*$/i;

 
export function looksLikeJobDescription(text: string): boolean {
  const hits = JOB_DESCRIPTION_SHAPE.filter((pattern) => pattern.test(text)).length;
   
   
   
   
   
   
   
   
   
   
   
  const hasSectionHeader = text.split(/\r?\n/).some((line) => POSTING_SECTION_HEADER.test(line.trim()));
  return hits >= 2 || hasSectionHeader;
}

 







export function splitPosting(text: string): { requirements: string; preferred: string; role: string | null } {
  const lines = text.split(/\r?\n/);
  let current: 'role' | 'requirements' | 'preferred' = 'role';
  const role: string[] = [];
  const requirements: string[] = [];
  const preferred: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.length === 0) continue;

    if (/^(?:key )?responsibilities|what you(?:'ll| will) do|about the role\b/i.test(trimmed)) {
      current = 'requirements';
      continue;
    }
    if (/^(?:requirements?|qualifications|must haves?|essential)\b/i.test(trimmed)) {
      current = 'requirements';
      continue;
    }
    if (/^(?:nice to haves?|preferred|bonus|desirable|good to have)\b/i.test(trimmed)) {
      current = 'preferred';
      continue;
    }

    if (current === 'role') role.push(trimmed);
    else if (current === 'requirements') requirements.push(trimmed);
    else preferred.push(trimmed);
  }

  return {
    requirements: requirements.join('\n'),
    preferred: preferred.join('\n'),
    role: role[0] ?? null,
  };
}

 
export const ROUTER_RULES = RULES.map((rule) => ({
  intent: rule.intent,
  weight: rule.weight,
  signal: rule.signal,
}));

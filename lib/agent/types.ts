 




















import type { EntityKind } from '@/types/portfolio';
 
import type { MatchResult } from './scoring';

 

 










export const MATCH_STATES = ['strong', 'partial', 'documented-uncorroborated', 'unverified'] as const;

export type MatchState = (typeof MATCH_STATES)[number];

 










export type { MatchResult, RequirementScore, ScoreGrade } from './scoring';

export const REQUIREMENT_CATEGORIES = ['technical', 'experience', 'education', 'domain', 'responsibility'] as const;
export type RequirementCategory = (typeof REQUIREMENT_CATEGORIES)[number];

export const IMPORTANCES = ['required', 'preferred', 'unknown'] as const;
export type Importance = (typeof IMPORTANCES)[number];

 

export interface KnowledgeLink {
  label: string;
  url: string;
  type: string;
}

 
export interface EntityRef {
  key: string;
  kind: EntityKind;
  id: string;
  name: string;
  href: string;
}

 







export interface KnowledgeRecord {
   
  key: string;
  kind: EntityKind;
  id: string;
  slug: string;
  name: string;
  href: string;
  summary: string;
   
  text: string;
   
  technologies: string[];
  tags: string[];
  aliases?: string[];
  organisation?: string;
  status?: string;
   
  depth?: string;
  period?: { start?: string; end?: string; ongoing: boolean };
  featured: boolean;
   
  evidence: EntityRef[];
  links: KnowledgeLink[];
}

export interface ExperienceSpan {
   
  months: number;
  years: number;
   
  first: string;
  last: string;
   
  gapMonths: number;
   
  roles: { key: string; name: string; organisation: string; href: string; start?: string; end?: string; ongoing: boolean }[];
}

export interface AvailabilityKnowledge {
  status: 'open-to-work' | 'looking-for-opportunities' | 'closed';
  note?: string;
  updatedAt?: string;
   




  statement: string | null;
}

export interface PortfolioKnowledge {
  profile: {
    name: string;
    discipline?: string;
    positioning?: string;
    location?: string;
    email?: string;
    focus?: string;
    domains: string[];
    industries: string[];
    specialisation?: string;
    philosophy?: string;
     
    statedYearsActive?: number;
    links: KnowledgeLink[];
  };
  availability: AvailabilityKnowledge;
  taxonomy?: {
    families?: Record<string, string[]>;
    aliases?: Record<string, string[]>;
  };
   
  services: never[];
  records: KnowledgeRecord[];
  byKey: Map<string, KnowledgeRecord>;
  byKind: Map<EntityKind, KnowledgeRecord[]>;
  experienceSpan: ExperienceSpan;
  navigation: NavigationTarget[];
  generatedAt: string;
}

 

export interface NavigationTarget {
  id: string;
  label: string;
  href: string;
  kind: 'page' | 'category' | 'entity';
  entityKind?: EntityKind;
}

 

export interface JobRequirement {
  id: string;
   
  originalText: string;
   
  canonicalId?: string;
   
  label: string;
  category: RequirementCategory;
  importance: Importance;
   
  matchedTerms: string[];
}

 

export type AgentAction =
  | { type: 'navigate'; target: string }
  | { type: 'open_project'; projectId: string }
  | { type: 'open_product'; productId: string }
  | { type: 'open_experience'; experienceId: string }
  | { type: 'open_skill'; skillId: string }
  | { type: 'show_match_result' }
  | { type: 'clear_conversation' };

 

export interface VerifiedContextItem {
  label: string;
  detail: string;
  href?: string;
}

 

 







export type KnowledgeRecordWire = Omit<KnowledgeRecord, 'text'> & { text?: string };

 






export interface KnowledgePayload {
  profile: PortfolioKnowledge['profile'];
  availability: AvailabilityKnowledge;
  services: never[];
  records: KnowledgeRecordWire[];
  experienceSpan: ExperienceSpan;
  navigation: NavigationTarget[];
   










   
  corpusIncluded: boolean;
   
  corpusBytes?: number;
}

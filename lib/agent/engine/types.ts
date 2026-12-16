 









import type { AliasTable } from '../aliases';
import type { NormalisedQuestion } from '../normalize';
import type { Intent, IntentRoute } from '../intent';
import type { Embedder, LexicalIndex } from '../retrieve';
import type {
  CheckedAction,
  NavigationRegistry,
  ProposedAction,
} from '../navigation';
import type { MatchResult } from '../scoring';
import type { BuildKnowledgeOptions } from '../knowledge';
import type { EntityRef, NavigationTarget, PortfolioKnowledge } from '../types';
import type { Portfolio } from '@/types/portfolio';
import type { PortfolioGraph } from '@/lib/graph';

 








export interface ConversationLayer {
  select(
    question: string,
    retrieved: readonly {
      key: string;
      name: string;
      summary?: string;
      kind?: string;
      evidenceState?: string;
      receiptNames?: readonly string[];
    }[],
    history: readonly ConversationTurn[],
    facts?: Record<string, unknown>,
    onToken?: (token: string) => void,
  ): Promise<{
    keys: readonly string[];
    dropped?: readonly { key: string; reason: string }[];
     




    text?: string;
     







    proposals?: readonly ProposedAction[];
  }>;
}

 
export interface ConversationTurn {
  question: string;
  answer: string;
  keys: readonly string[];
}

 






export interface CardPlan {
  key: string;
  href: string;
  label: string;
  action: ActionPlan;
}

 







export type ActionPlan =
  | { kind: 'none'; reason: string }
  | { kind: 'anchor'; href: string; label: string; note: string }
  | { kind: 'offer'; hrefs: readonly { href: string; label: string }[]; note: string };

export interface AgentAnswer {
  question: string;
  intent: Intent;
  routing: IntentRoute;
  normalised: NormalisedQuestion;
   
  text: string;
   
  cards: EntityRef[];
  navigation: NavigationTarget[];
   
  match?: MatchResult;
   
  subject?: string;
   
  empty: boolean;
   
  caveats: string[];
   








  actions?: readonly CheckedAction[];
}

export interface Engine {
  knowledge: PortfolioKnowledge;
  aliases: AliasTable;
  lexical: LexicalIndex;
  navigation: NavigationRegistry;
   






  readonly history: ConversationTurn[];
   


  clearHistory(): void;
   


  plan(answer: AgentAnswer, here: string): CardPlan[];
  answer(
    question: string,
    options?: {
      embedder?: Embedder | null;
      conversation?: ConversationLayer | null;
      onToken?: (token: string) => void;
    },
  ): Promise<AgentAnswer>;
}

export interface BuildEngineOptions extends BuildKnowledgeOptions {
  portfolio: Portfolio;
  graph?: PortfolioGraph;
  embedder?: Embedder | null;
}

export interface EngineFromKnowledgeOptions {
   




  navigation: NavigationRegistry;
  embedder?: Embedder | null;
}

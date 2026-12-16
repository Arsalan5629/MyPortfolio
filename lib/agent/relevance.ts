 






































import type { KnowledgeRecord, PortfolioKnowledge } from './types';

 
export interface RelevantRecord {
  record: KnowledgeRecord;
   
  via: 'co-occurrence' | 'tag';
   







  bridge: string;
   
  isSubject: boolean;
}

 
const LIMIT = 4;

 
const EVIDENCE_KINDS: ReadonlySet<string> = new Set(['projects', 'products', 'experience']);

 



const DEPTH_WEIGHT: Readonly<Record<string, number>> = {
  deep: 3,
  expert: 3,
  specialist: 2,
  proficient: 1,
  working: 0.5,
  familiar: 0.25,
};

 
















const CONCEPT_FIELDS: Readonly<Record<string, readonly string[]>> = {
  rust: ['Systems Programming', 'Programming Language'],
  zig: ['Systems Programming', 'Programming Language'],
  c: ['Systems Programming', 'Programming Language'],
  'c++': ['Systems Programming', 'Programming Language'],
  cpp: ['Systems Programming', 'Programming Language'],
  elixir: ['Programming Language', 'Distributed Systems'],
  erlang: ['Programming Language', 'Distributed Systems'],
  haskell: ['Programming Language', 'Functional Programming'],
  clojure: ['Programming Language'],
  scala: ['Programming Language'],
  kotlin: ['Programming Language', 'Mobile'],
  swift: ['Programming Language', 'Mobile'],
  java: ['Programming Language', 'Microservices'],
  'java/spring': ['Programming Language', 'Web Framework'],
  spring: ['Programming Language', 'Web Framework'],
  php: ['Programming Language', 'Web Framework'],
  laravel: ['Programming Language', 'Web Framework'],
  ruby: ['Programming Language', 'Web Framework'],
  rails: ['Programming Language', 'Web Framework'],
  solidity: ['Programming Language', 'Distributed Systems'],
  web3: ['Programming Language', 'Distributed Systems'],
  wordpress: ['Web Framework'],
  oracle: ['Relational Database'],
  sqlserver: ['Relational Database'],
  cassandra: ['NoSQL Database'],
  snowflake: ['Serverless'],
  clickhouse: ['NoSQL Database'],
  rabbitmq: ['Message Broker'],
  activemq: ['Message Broker'],
  ansible: ['DevOps'],
  terraform: ['DevOps'],
  pulumi: ['DevOps'],
  helm: ['Container Orchestration'],
  openshift: ['Container Orchestration'],
  jest: ['Testing Framework'],
  mocha: ['Testing Framework'],
  vitest: ['Testing Framework'],
  cypress: ['End-to-End Testing'],
  selenium: ['End-to-End Testing'],
  webpack: ['Module Federation'],
  vite: ['Frontend Framework'],
  vue: ['Frontend Framework'],
  angular: ['Frontend Framework'],
  svelte: ['Frontend Framework'],
  redux: ['State Management'],
  grpc: ['gRPC APIs'],
  openapi: ['OpenAPI'],
  mysql: ['Relational Database'],
  mariadb: ['Relational Database'],
  sqlite: ['Relational Database'],
  elasticsearch: ['Semantic Search'],
  lucene: ['Semantic Search'],
  pinecone: ['Vector Database'],
  weaviate: ['Vector Database'],
  chroma: ['Vector Database'],
  langchain: ['Machine Learning Framework'],
  pytorch: ['Deep Learning Framework'],
  tensorflow: ['Deep Learning Framework'],
  cuda: ['GPU Acceleration'],
  rocm: ['GPU Acceleration'],
  opencv: ['Deep Learning'],
  'scikit-learn': ['Machine Learning'],
  airflow: ['Workflow Orchestration'],
  spark: ['Stream Processing'],
  flink: ['Stream Processing'],
  dbt: ['CI Automation'],
  hazelcast: ['Distributed Caching'],
  memcached: ['Distributed Caching'],
  'github actions': ['CI Automation'],
  jenkins: ['CI Automation'],
  circleci: ['CI Automation'],
  gitlab: ['CI Automation'],
  ios: ['Mobile'],
  android: ['Mobile'],
  'react native': ['Mobile'],
};

 






const HEAD_NOUNS = new Set([
  'project', 'projects', 'skill', 'skills', 'experience', 'experiences', 'work',
  'works', 'job', 'jobs', 'role', 'roles', 'stack', 'tool', 'tools', 'tooling',
  'resume', 'cv', 'background', 'history', 'usage', 'use',
]);

 
const LEAD_WORDS = new Set([
  'compare', 'show', 'tell', 'list', 'find', 'explain', 'describe', 'give',
  'mention', 'talk', 'discuss', 'summarise', 'summarize', 'any', 'much', 'many',
  'more', 'most', 'best', 'good', 'strong', 'deep', 'extensive', 'ask',
]);

 






const META_SUBJECTS = new Set([
  'site', 'website', 'web', 'page', 'pages', 'app', 'application', 'ui',
  'interface', 'thing', 'things', 'stuff', 'something', 'anything', 'content',
  'portfolio', 'this', 'that', 'it', 'me', 'him', 'her', 'them', 'us', 'here',
  'name', 'person', 'team', 'company', 'employer', 'client', 'clients',
]);

 
























export function subjectFromUnresolved(
  unresolved: readonly string[],
  knowledge: PortfolioKnowledge,
): { subject: string | null; allNoise: boolean } {
  const ownerTokens = new Set(tokens(knowledge.profile.name ?? ''));
  const skillTokens = new Set<string>();
  for (const record of knowledge.byKind.get('skills') ?? []) {
    for (const tag of record.tags) for (const token of tokens(tag)) skillTokens.add(token);
  }

  let sawRealTerm = false;

  for (const phrase of unresolved) {
    let words = phrase.split(/\s+/).filter(Boolean);
     
    while (words.length > 0 && LEAD_WORDS.has(words[0]!.toLowerCase())) words = words.slice(1);
    while (words.length > 0 && HEAD_NOUNS.has(words[words.length - 1]!.toLowerCase())) words = words.slice(0, -1);
    if (words.length === 0) continue;

    for (const word of words) {
      const lower = word.toLowerCase();
      if (META_SUBJECTS.has(lower)) continue;
      if (ownerTokens.has(lower)) continue;
      if (FRAMING.has(lower)) continue;
      if (NOISE.has(lower)) continue;
      if (HEAD_NOUNS.has(lower) || LEAD_WORDS.has(lower)) continue;

       
       
      sawRealTerm = true;

       
      if (CONCEPT_FIELDS[lower]) return { subject: word, allNoise: false };
       
       
      if (/[+#.]/.test(word) || /\d/.test(word)) return { subject: word, allNoise: false };
       
       
      if (/^[A-Z]/.test(word) && lower.length > 1) return { subject: word, allNoise: false };
       
       
       
       
       
      if (words.length === 1 && skillTokens.has(lower)) return { subject: word, allNoise: false };
    }
  }

  return { subject: null, allNoise: !sawRealTerm };
}

 







const FRAMING = new Set([
  'interesting', 'impressive', 'great', 'cool', 'nice', 'awesome', 'special',
  'unique', 'amazing', 'remarkable', 'favourite', 'favorite', 'best', 'standout',
  'stand-out', 'strongest', 'top', 'main', 'primary', 'coolest', 'wild', 'crazy',
]);

 
const NOISE = new Set([
  'work', 'works', 'worked', 'working', 'experience', 'experiences', 'experienced',
  'expertise', 'familiar', 'familiarity', 'comfortable', 'skill', 'skills', 'use',
  'used', 'using', 'know', 'knows', 'known', 'like', 'good', 'solid', 'strong',
  'deep', 'extensive', 'expert', 'level', 'years', 'year', 'months', 'month',
  'with', 'about', 'much', 'many', 'any', 'some', 'tell', 'show', 'does', 'do',
  'have', 'has', 'had', 'arsalan', 'there', 'anything', 'something',
]);

function tokens(value: string): Set<string> {
  return new Set(
    value
      .toLowerCase()
      .split(/[^a-z0-9+.#]+/)
      .filter((token) => token.length > 1 && !NOISE.has(token)),
  );
}

function depthWeight(record: KnowledgeRecord): number {
  return DEPTH_WEIGHT[String(record.depth)] ?? 0;
}

 
function bridgesFor(record: KnowledgeRecord, limit = 2): string[] {
  return record.evidence
    .filter((edge) => EVIDENCE_KINDS.has(edge.kind))
    .map((edge) => edge.name)
    .slice(0, limit);
}

 






function byCoOccurrence(subject: KnowledgeRecord, knowledge: PortfolioKnowledge): RelevantRecord[] {
  const subjectBridges = new Map<string, string>();
  for (const edge of subject.evidence) {
    if (!EVIDENCE_KINDS.has(edge.kind)) continue;
     
     
    const existing = subjectBridges.get(edge.key);
    if (!existing || edge.name.length > existing.length) subjectBridges.set(edge.key, edge.name);
  }
  if (subjectBridges.size === 0) return [];

  const found: RelevantRecord[] = [];
  for (const candidate of knowledge.byKind.get('skills') ?? []) {
    if (candidate.key === subject.key) continue;
    for (const edge of candidate.evidence) {
      if (!EVIDENCE_KINDS.has(edge.kind)) continue;
      const bridge = subjectBridges.get(edge.key);
      if (!bridge) continue;
      found.push({
        record: candidate,
        via: 'co-occurrence',
        bridge,
        isSubject: false,
      });
      break;
    }
  }
  return found;
}

 






function byTag(subject: KnowledgeRecord, knowledge: PortfolioKnowledge): RelevantRecord[] {
  const subjectTags = new Set(subject.tags.map((tag) => tag.toLowerCase()));
  if (subjectTags.size === 0) return [];

  const found: RelevantRecord[] = [];
  for (const candidate of knowledge.byKind.get('skills') ?? []) {
    if (candidate.key === subject.key) continue;
    const shared = candidate.tags
      .map((tag) => tag.toLowerCase())
      .find((tag) => subjectTags.has(tag));
    if (!shared) continue;
    found.push({ record: candidate, via: 'tag', bridge: shared, isSubject: false });
  }
  return found;
}

 






function rank(item: RelevantRecord, score: { via: 'co-occurrence' | 'tag'; evidence: number }): number {
  const base = score.via === 'co-occurrence' ? 1000 : 0;
  return base + score.evidence * 10 + depthWeight(item.record);
}

 







export function relevantTo(subject: KnowledgeRecord, knowledge: PortfolioKnowledge): RelevantRecord[] {
  const coOccurred = byCoOccurrence(subject, knowledge);
  const tagged = byTag(subject, knowledge);

  const scored = [
    ...coOccurred.map((item) => ({ item, score: { via: 'co-occurrence' as const, evidence: item.record.evidence.length } })),
    ...tagged.map((item) => ({ item, score: { via: 'tag' as const, evidence: item.record.evidence.length } })),
  ];

  const byKey = new Map<string, { item: RelevantRecord; score: number }>();
  for (const entry of scored) {
    const existing = byKey.get(entry.item.record.key);
     
    if (existing && existing.score >= rank(entry.item, entry.score)) continue;
    byKey.set(entry.item.record.key, { item: entry.item, score: rank(entry.item, entry.score) });
  }

  return [...byKey.values()]
    .sort((a, b) => b.score - a.score || a.item.record.name.localeCompare(b.item.record.name))
    .slice(0, LIMIT)
    .map((entry) => entry.item);
}

 








export function relevanceForSubject(
  subject: string,
  knowledge: PortfolioKnowledge,
): { method: 'field'; records: RelevantRecord[] } {
  const wanted = tokens(subject);
  if (wanted.size === 0) return { method: 'field', records: [] };

   
  const fields = new Set<string>();
  for (const key of wanted) {
    for (const field of CONCEPT_FIELDS[key] ?? []) fields.add(field.toLowerCase());
  }

  const skills = knowledge.byKind.get('skills') ?? [];
  const scored: { record: KnowledgeRecord; shared: number }[] = [];

  for (const record of skills) {
    let shared = 0;
     
     
    for (const tag of record.tags) {
      if (fields.has(tag.toLowerCase())) shared += 3;
    }
     
     
     
    for (const tag of record.tags) {
      const tagTokens = tokens(tag);
      for (const wantedToken of wanted) {
        if (tagTokens.has(wantedToken)) {
          shared += 1;
          break;
        }
      }
    }
     
     
    const recordTokens = tokens(record.text);
    for (const wantedToken of wanted) {
      if (recordTokens.has(wantedToken)) shared += 1;
    }
    if (shared > 0) scored.push({ record, shared });
  }

  scored.sort(
    (a, b) =>
      b.shared - a.shared ||
      b.record.evidence.length - a.record.evidence.length ||
      depthWeight(b.record) - depthWeight(a.record) ||
      a.record.name.localeCompare(b.record.name),
  );

  const bridgeFor = (record: KnowledgeRecord): string => {
    const authored = record.tags.find((tag) => fields.has(tag.toLowerCase()));
    if (authored) return authored;
    const lexical = record.tags.find((tag) => {
      const tagTokens = tokens(tag);
      return [...wanted].some((wantedToken) => tagTokens.has(wantedToken));
    });
    return lexical ?? record.tags[0] ?? '';
  };

  return {
    method: 'field',
    records: scored.slice(0, LIMIT).map(({ record }) => ({
      record,
      via: 'tag' as const,
      bridge: bridgeFor(record),
      isSubject: false,
    })),
  };
}

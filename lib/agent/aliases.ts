 

































import { normaliseTerm, squashed } from './text';
import type { Portfolio } from '@/types/portfolio';
import type { KnowledgeRecord, PortfolioKnowledge } from './types';

 

 







export const FORBIDDEN_EQUIVALENCES: readonly (readonly [string, string])[] = [
  ['pytorch', 'tensorflow'],
  ['kafka', 'nats'],
  ['redis', 'postgresql'],
  ['aws', 'azure'],
] as const;

 

 








export const FAMILIES: Readonly<Record<string, readonly string[]>> = {
  'deep learning frameworks': [
    'pytorch',
    'tensorflow',
    'jax',
    'evotorch',
    'onnx',
    'tensorrt',
    'litert',
  ],
  'message brokers and event transport': [
    'apache-kafka',
    'nats-messaging',
    'mqtt-protocol',
    'aws-eventbridge-eventbus',
  ],
  'document and key-value databases': [
    'redis',
    'mongodb',
    'dynamodb',
    'aws-memorydb',
    'neo4j-graph-database',
  ],
  'relational databases': ['postgresql', 'timescaledb'],
  'vector search stores': ['qdrant', 'pgvector'],
  'container orchestration': ['kubernetes-eks', 'docker-swarm'],
  'polyglot api styles': ['rest-apis', 'grpc', 'ocelot-api-gateway', 'aws-api-gateway'],
  'frontend frameworks': ['nextjs', 'flutter'],
  'test automation': [
    'pytest-automated-testing',
    'xunit-net',
    'playwright',
    'patrol-flutter-end-to-end-testing',
    'polyglot-test-framework',
  ],
  'agent and workflow frameworks': ['langchain', 'langgraph', 'temporal-io', 'microsoft-semantic-kernel'],
  'model runtimes and inference': ['onnx', 'tensorrt', 'litert'],
};

 

 




















const HAND_ALIASES: Readonly<Record<string, readonly string[]>> = {
  'kubernetes-eks': ['k8s', 'k8', 'kubernetes', 'amazon eks', 'eks', 'container orchestration'],
  'dotnet-core': ['dotnet', '.net', '.net core', 'dotnet core', 'asp.net', 'asp.net core', 'netcore', 'c# backend'],
  csharp: ['c#', 'c sharp', 'csharp'],
  python: ['python', 'python3'],
  'artificial-intelligence': ['ai', 'a.i.'],
  typescript: ['typescript'],
  golang: ['golang', 'go lang'],
  postgresql: ['postgresql', 'postgres', 'sql postgresql', 'psql'],
  redis: ['redis', 'redis cluster', 'key-value store', 'key value store'],
  mongodb: ['mongodb', 'mongo', 'document database'],
  apachekafka: ['apache kafka', 'kafka'],
  pytorch: ['pytorch', 'torch', 'pytorch cuda', 'cuda'],
  tensorflow: ['tensorflow', 'keras'],
  grpc: ['grpc', 'protobuf', 'protocol buffers', 'grpc apis'],
  nextjs: ['next.js', 'nextjs', 'next js'],
  flutter: ['flutter', 'flutter bloc'],
  'computer-vision': [
    'computer vision',
    'cv',
    'vision',
    'image processing',
    'object detection',
    'visual tracking',
    'image segmentation',
    'opencv',
    'yolo',
  ],
  'ffmpeg-real-time-video-streaming': ['ffmpeg', 'real-time video streaming', 'video streaming'],
  'temporal-io': ['temporal', 'temporal io', 'temporal.io'],
  microservices: ['microservices', 'microservice', 'micro services', 'microservice architecture'],
  'solutions-architecture': [
    'distributed systems',
    'distributed system',
    'event-driven architecture',
    'event driven',
    'system design',
  ],
  'iam-saml-oidc': ['iam', 'sso', 'sso integration', 'saml', 'saml 2.0', 'oidc', 'oauth2', 'oauth', 'openid'],
  onnx: ['onnx', 'onnx runtime', 'onnxruntime'],
  tensorrt: [
    'tensorrt',
    'nvidia jetson',
    'jetson',
    'jetson nano',
    'edge ai',
    'ai edge',
    'ai on edge',
    'ai at the edge',
    'edge intelligence',
    'edge compute',
    'edge-compute',
    'embedded ai',
    'edge-first',
  ],
  litert: [
    'litert',
    'tflite',
    'tensorflow lite',
    'on-device ai',
    'mobile ai',
    'on-device inference',
    'ai edge',
    'edge ai',
  ],
  'docker-containerization': ['docker compose', 'docker-compose', 'containerization', 'containers'],
  'git-version-control-monorepo': ['git', 'github', 'monorepo', 'version control'],
  ray: ['ray', 'ray.io'],
   
   
   
  'module-federations': [
    'mfe',
    'module federation',
    'module federations',
    'module-federation',
    'module-federations',
    'microfrontend',
    'micro frontends',
    'micro-frontends',
    'micro frontend',
    'micro-frontend',
  ],
  'micro-frontends': [
    'microfrontends',
    'micro frontends',
    'micro-frontend',
    'micro frontend',
    'micro-frontend architecture',
    'microfrontends architecture',
    'mfe',
    'module federation',
    'module federations',
    'module-federation',
  ],
};

 





 

export interface AliasTable {
   
  byTerm: Map<string, string[]>;
   









  primaryByTerm: Map<string, string[]>;
   
  termsFor: Map<string, string[]>;
   
  familyOf: Map<string, string>;
   
  familyMembers: Map<string, string[]>;
   






  families: Map<string, string[]>;
   
  canonicalIds: string[];
}

function skillIdForSlug(slug: string, skills: Portfolio['skills']): string | undefined {
  return skills.find((skill) => skill.slug === slug)?.id;
}

 





export function buildAliasTable(knowledge: PortfolioKnowledge): AliasTable {
  const portfolioSkills = knowledge.byKind.get('skills') ?? [];
  const byTerm = new Map<string, string[]>();
  const primaryByTerm = new Map<string, string[]>();
  const termsFor = new Map<string, string[]>();
  const familyOf = new Map<string, string>();
  const familyMembers = new Map<string, string[]>();

   
   
   
   
   
   
  const canonicalIdForSlug = new Map<string, string>();
  for (const record of portfolioSkills) canonicalIdForSlug.set(record.slug, record.key);

  const push = (map: Map<string, string[]>, term: string, canonicalId: string): void => {
    const key = normaliseTerm(term);
    if (key.length < 2) return;
    const existing = map.get(key);
    if (!existing) {
      map.set(key, [canonicalId]);
    } else if (!existing.includes(canonicalId)) {
      existing.push(canonicalId);
    }
  };

  const add = (term: string, canonicalId: string): void => {
    push(byTerm, term, canonicalId);
    const key = normaliseTerm(term);
    const owned = termsFor.get(canonicalId);
    if (key.length >= 2) {
      if (!owned) termsFor.set(canonicalId, [key]);
      else if (!owned.includes(key)) owned.push(key);
    }
  };

   
   
   
  for (const record of portfolioSkills) {
    const canonicalId = record.key;
    push(primaryByTerm, record.name, canonicalId);
    push(primaryByTerm, record.slug, canonicalId);
    for (const term of [record.name, record.slug, ...record.tags, ...record.technologies]) {
      add(term, canonicalId);
    }
     
    if (record.aliases && Array.isArray(record.aliases)) {
      for (const alias of record.aliases) {
        add(alias, canonicalId);
        push(primaryByTerm, alias, canonicalId);
      }
    }
  }

   
  if (knowledge.taxonomy?.aliases) {
    for (const [slug, aliases] of Object.entries(knowledge.taxonomy.aliases)) {
      const canonicalId = canonicalIdForSlug.get(slug);
      if (!canonicalId) continue;
      for (const alias of aliases) {
        add(alias, canonicalId);
        push(primaryByTerm, alias, canonicalId);
      }
    }
  }

   
   
  for (const [slug, aliases] of Object.entries(HAND_ALIASES)) {
    const canonicalId = canonicalIdForSlug.get(slug);
    if (!canonicalId) continue;
    for (const alias of aliases) {
      add(alias, canonicalId);
       
       
       
      push(primaryByTerm, alias, canonicalId);
    }
  }

   
   
   
   
  const combinedFamilies: Record<string, string[]> = {};
  for (const [family, members] of Object.entries(FAMILIES)) {
    combinedFamilies[family] = [...members];
  }
  if (knowledge.taxonomy?.families) {
    for (const [family, members] of Object.entries(knowledge.taxonomy.families)) {
      if (combinedFamilies[family]) {
        combinedFamilies[family] = [...new Set([...combinedFamilies[family], ...members])];
      } else {
        combinedFamilies[family] = [...members];
      }
    }
  }

  const families = new Map<string, string[]>();
  for (const [family, members] of Object.entries(combinedFamilies)) {
    const present = members
      .map((slug) => canonicalIdForSlug.get(slug))
      .filter((id): id is string => id !== undefined);
    if (present.length > 0) families.set(family, present);
    for (const canonicalId of present) {
      familyOf.set(canonicalId, family);
       
       
      familyMembers.set(canonicalId, present.filter((id) => id !== canonicalId));
    }
  }

  const canonicalIds = portfolioSkills.map((record) => record.key).sort();

  return { byTerm, primaryByTerm, termsFor, familyOf, familyMembers, families, canonicalIds };
}

 







export function siblingsInFamily(table: AliasTable, canonicalId: string): string[] {
  return table.familyMembers.get(canonicalId) ?? [];
}

 

export interface TermResolution {
   
  term: string;
   
  canonicalIds: string[];
   
  ambiguous: boolean;
   




  family: string | null;
  familyMembers: string[];
}

 








 
function words(text: string): string[] {
  return text.split(/[^a-z0-9+#.]+/).filter(Boolean);
}

 















 









function termContainsCandidate(term: string, candidate: string): boolean {
  return words(candidate).length >= 2 && containsPhrase(candidate, term);
}

function containsPhrase(haystack: string, needle: string): boolean {
  const h = words(haystack);
  const n = words(needle);
  if (n.length === 0 || h.length < n.length) return false;
  const sameWord = (a: string, b: string): boolean => {
    if (a === b) return true;
    const shorter = a.length <= b.length ? a : b;
    const longer = a.length <= b.length ? b : a;
     
     
     
     
     
    return shorter.length >= 4 && longer.startsWith(shorter) && shorter.length / longer.length >= 0.75;
  };

  for (let start = 0; start + n.length <= h.length; start += 1) {
    let matched = true;
    for (let offset = 0; offset < n.length; offset += 1) {
      if (!sameWord(h[start + offset] ?? '', n[offset] ?? '')) {
        matched = false;
        break;
      }
    }
    if (matched) return true;
  }
  return false;
}

export function resolveTerm(table: AliasTable, rawTerm: string): TermResolution {
  const term = normaliseTerm(rawTerm);
  const empty: TermResolution = { term, canonicalIds: [], ambiguous: false, family: null, familyMembers: [] };
  if (term.length < 2) return empty;

   
   
   
  const primary = table.primaryByTerm.get(term);
  if (primary && primary.length > 0) {
    return {
      term,
      canonicalIds: [...primary],
      ambiguous: primary.length > 1,
      family: table.familyOf.get(primary[0] ?? '') ?? null,
      familyMembers: [],
    };
  }

  const direct = table.byTerm.get(term);
  if (direct && direct.length > 0) {
    return {
      term,
      canonicalIds: [...direct],
      ambiguous: direct.length > 1,
      family: table.familyOf.get(direct[0] ?? '') ?? null,
      familyMembers: [],
    };
  }

   
   
  const squashedTerm = squashed(rawTerm);
  if (squashedTerm.length >= 2) {
    for (const [candidate, ids] of table.primaryByTerm) {
      if (squashed(candidate) === squashedTerm) {
        return {
          term,
          canonicalIds: [...ids],
          ambiguous: ids.length > 1,
          family: table.familyOf.get(ids[0] ?? '') ?? null,
          familyMembers: [],
        };
      }
    }
  }

   
   
   
   
   
   
   
   
   
   
   
   
   
   
   
   
   
   
   
   
  if (term.length >= 4) {
    const nameMatches: string[] = [];
    for (const [candidate, ids] of table.primaryByTerm) {
      if (containsPhrase(term, candidate) || termContainsCandidate(term, candidate)) {
        nameMatches.push(...ids);
      }
    }
    if (nameMatches.length > 0) {
      const unique = [...new Set(nameMatches)];
      return {
        term,
        canonicalIds: unique,
        ambiguous: unique.length > 1,
        family: table.familyOf.get(unique[0] ?? '') ?? null,
        familyMembers: [],
      };
    }
  }

  const family = findFamilyForTerm(table, term);
  if (family) {
    return {
      term,
      canonicalIds: [],
      ambiguous: false,
      family: family.name,
      familyMembers: family.members,
    };
  }

  return empty;
}

 







function findFamilyForTerm(table: AliasTable, term: string): { name: string; members: string[] } | null {
  const termWords = term.split(' ');
  for (const [name, members] of table.families) {
    const familyWords = name.split(' ');
    const sharesAWord = familyWords.some(
      (word) => word.length >= 4 && termWords.some((t) => t === word || (t.length >= 4 && word.startsWith(t))),
    );
    if (sharesAWord) return { name, members };
  }
  return null;
}

 





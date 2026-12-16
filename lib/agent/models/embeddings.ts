 
































import type { Embedder } from '../retrieve';
import { chunkAll, PASSAGE_PREFIX, QUERY_PREFIX, type Chunk } from './chunk';
import { modelForRole } from '../registry';
import { loadModel } from './brain';

 
export const E5_DIMENSIONS = 384;

 
export type RecordVectors = Float32Array[];

export interface VectorStore {
   
  readonly byHash: Map<string, Map<string, RecordVectors>>;
}

 
export function emptyVectorStore(): VectorStore {
  return { byHash: new Map() };
}

 

 








export function contentHash(text: string): string {
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
   
  return `${(hash >>> 0).toString(36)}-${text.length.toString(36)}`;
}

 
export function corpusHash(records: readonly { key: string; text: string }[]): string {
   
   
   
  const parts = records
    .map((record) => `${record.key}:${contentHash(record.text)}`)
    .sort();
  return contentHash(parts.join('\n'));
}

 



export function meanPool(rows: readonly (readonly number[])[], mask?: readonly number[]): Float32Array {
  const first = rows[0];
  if (first === undefined) return new Float32Array(0);

  const dimensions = first.length;
  const out = new Float32Array(dimensions);
  let counted = 0;

  for (let row = 0; row < rows.length; row += 1) {
    if (mask?.[row] === 0) continue;
    counted += 1;
    const values = rows[row] ?? [];
    for (let column = 0; column < dimensions; column += 1) {
      const cell = out[column];
      if (cell === undefined) continue;
      out[column] = cell + (values[column] ?? 0);
    }
  }

  if (counted === 0) return out;
  for (let column = 0; column < dimensions; column += 1) {
    const cell = out[column];
    if (cell === undefined) continue;
    out[column] = cell / counted;
  }
  return out;
}



export function l2Normalise(vector: Float32Array): Float32Array {
  let sum = 0;
  for (const value of vector) sum += value * value;
  if (sum === 0) return vector;
  const inverse = 1 / Math.sqrt(sum);
  for (let index = 0; index < vector.length; index += 1) {
     
     
     
    const current = vector[index];
    if (current === undefined) continue;
    vector[index] = current * inverse;
  }
  return vector;
}

 
export function cosine(a: Float32Array, b: Float32Array): number | null {
  if (a.length === 0 || a.length !== b.length) return null;
  let dot = 0;
  for (let index = 0; index < a.length; index += 1) {
     
     
     
    const left = a[index];
    const right = b[index];
    if (left === undefined || right === undefined) return null;
    if (!Number.isFinite(left) || !Number.isFinite(right)) return null;
    dot += left * right;
  }
  if (!Number.isFinite(dot)) return null;
   
   
  return Math.max(-1, Math.min(1, dot));
}



export function aggregateByMax(
  query: Float32Array,
  vectors: ReadonlyMap<string, RecordVectors>,
): Map<string, number> {
  const scores = new Map<string, number>();

  for (const [recordKey, chunks] of vectors) {
    let best: number | null = null;
    for (const chunk of chunks) {
      const value = cosine(query, chunk);
      if (value === null) continue;
      if (best === null || value > best) best = value;
    }
    if (best !== null) scores.set(recordKey, best);
  }

  return scores;
}

 

export function storeFor(store: VectorStore, hash: string): Map<string, RecordVectors> {
  const existing = store.byHash.get(hash);
  if (existing) return existing;
  const created: Map<string, RecordVectors> = new Map();
  store.byHash.set(hash, created);
  return created;
}

export function vectorsFor(
  store: VectorStore,
  hash: string,
  recordKey: string,
): RecordVectors | null {
  return store.byHash.get(hash)?.get(recordKey) ?? null;
}

 



export interface FeatureExtractionPipeline {
  (text: string, options?: Record<string, unknown>): Promise<{ data: ArrayLike<number> }>;
  dispose?: () => Promise<void>;
}

export interface EmbedderState {
  readonly ready: boolean;
  readonly backend: 'webgpu' | 'wasm';
   
  readonly embedded: number;
  readonly total: number;
   
  readonly failed: number;
  

  readonly error?: string;
}

export interface E5Embedder extends Embedder {
  readonly backend: 'webgpu' | 'wasm';
   
  indexCorpus(
    records: readonly { key: string; text: string }[],
    onProgress?: (state: EmbedderState) => void,
  ): Promise<void>;
  

  scoresFor(
    question: string,
    records: readonly { key: string; text: string }[],
  ): Promise<Map<string, number> | null>;
   
  dispose(): Promise<void>;
  state(): EmbedderState;
}

export interface CreateEmbedderOptions {
   
  pipeline?: FeatureExtractionPipeline;
  backend?: 'webgpu' | 'wasm';
   
  load?: () => Promise<FeatureExtractionPipeline | null>;
  

  restore?: (hash: string) => Promise<Map<string, RecordVectors> | null>;
   
  save?: (hash: string, vectors: Map<string, RecordVectors>) => Promise<void>;
}



export function modelIdForRole(role: 'embedding' | 'conversation'): string {
  return modelForRole(role).id;
}

 
const EMBED_OPTIONS = { pooling: 'mean', normalize: true } as const;



export async function createE5Embedder(
  store: VectorStore = emptyVectorStore(),
  options: CreateEmbedderOptions = {},
): Promise<E5Embedder | null> {
  const backend = options.backend ?? 'wasm';
  const model = modelForRole('embedding');

  const loaded =
    options.pipeline !== undefined
      ? options.pipeline
      : await (options.load ?? defaultLoader(model.id, backend))();

  if (!loaded) return null;
   
   
  const pipeline = loaded as FeatureExtractionPipeline;

  let hash = '';
  let embedded = 0;
  let total = 0;
  let failed = 0;
  let error: string | undefined;

  const report = (): void => {
    currentState = { ready: true, backend, embedded, total, failed, ...(error ? { error } : {}) };
  };
  let currentState: EmbedderState = { ready: true, backend, embedded: 0, total: 0, failed: 0 };

   
  function adopt(raw: ArrayLike<number>): Float32Array | null {
    if (raw.length !== E5_DIMENSIONS) {
      error = `expected ${E5_DIMENSIONS}-dimension vectors, pipeline returned ${raw.length}`;
      return null;
    }
     
     
     
    return l2Normalise(Float32Array.from(raw));
  }

  async function embedPassage(text: string): Promise<Float32Array | null> {
    try {
      const output = await pipeline(`${PASSAGE_PREFIX}${text}`, { ...EMBED_OPTIONS });
      return adopt(output.data);
    } catch {
      return null;
    }
  }

  async function embedQuery(question: string): Promise<Float32Array | null> {
    try {
      const output = await pipeline(`${QUERY_PREFIX}${question}`, { ...EMBED_OPTIONS });
      return adopt(output.data);
    } catch {
      return null;
    }
  }

  return {
    ready: true,
    backend,

    

    async similarity(question: string, document: string): Promise<number | null> {
      try {
        const query = await embedQuery(question);
        const passage = await embedPassage(document);
        if (!query || !passage) return null;
        return cosine(query, passage);
      } catch {
        return null;
      }
    },

    async indexCorpus(
      records: readonly { key: string; text: string }[],
      onProgress?: (state: EmbedderState) => void,
    ): Promise<void> {
      hash = corpusHash(records);
      const target = storeFor(store, hash);
      const chunks = chunkAll(records);

       
       
      const byRecord = new Map<string, Chunk[]>();
      for (const chunk of chunks) {
        const bucket = byRecord.get(chunk.recordKey);
        if (bucket) bucket.push(chunk);
        else byRecord.set(chunk.recordKey, [chunk]);
      }

      

      if (options.restore && target.size === 0) {
        const restored = await options.restore(hash).catch(() => null);
        if (restored) {
          for (const [recordKey, vectors] of restored) {
            const wanted = byRecord.get(recordKey);
            if (wanted && vectors.length === wanted.length) target.set(recordKey, vectors);
          }
        }
      }

      total = chunks.length;
      embedded = 0;
      failed = 0;
      error = undefined;

      for (const record of records) {
        const wanted = byRecord.get(record.key);
        if (!wanted) continue;

         
         
        const existing = target.get(record.key);
        if (existing && existing.length === wanted.length) {
          embedded += wanted.length;
          report();
          onProgress?.(currentState);
          continue;
        }

         
         
        const vectors: RecordVectors = [];
        for (const chunk of wanted) {
          const vector = await embedPassage(chunk.text);
          if (vector) vectors.push(vector);
          else failed += 1;

           
           
          embedded += 1;
          report();
          onProgress?.(currentState);
           
          await new Promise((resolve) => setTimeout(resolve, 0));
        }

        if (vectors.length > 0) target.set(record.key, vectors);
      }

      

      if (options.save && failed === 0 && target.size > 0) {
         
         
         
        void options.save(hash, new Map(target));
      }
    },

    async scoresFor(
      question: string,
      records: readonly { key: string; text: string }[],
    ): Promise<Map<string, number> | null> {
       
       
       
      const corpusKey = records.length > 0 ? corpusHash(records) : hash;
      const vectors = store.byHash.get(corpusKey);
      if (!vectors || vectors.size === 0) return null;

      const query = await embedQuery(question);
      if (!query) {
        report();
        return null;
      }

      const scores = aggregateByMax(query, vectors);
      report();
      return scores.size > 0 ? scores : null;
    },

    async dispose(): Promise<void> {
      try {
        await pipeline.dispose?.();
      } catch {
         
         
      }
    },

    state() {
      report();
      return currentState;
    },
  };
}



function defaultLoader(
  modelId: string,
  backend: 'webgpu' | 'wasm',
): () => Promise<FeatureExtractionPipeline | null> {
  return async () => {
     
     
     
    if (modelId !== modelForRole('embedding').id) return null;
    try {
      const loaded = await loadModel({ role: 'embedding', backend });
      return loaded.pipeline as FeatureExtractionPipeline;
    } catch {
      return null;
    }
  };
}



export function scoreCorpus(
  query: Float32Array,
  store: VectorStore,
  corpusKey: string,
): Map<string, number> | null {
  const vectors = store.byHash.get(corpusKey);
  if (!vectors || vectors.size === 0) return null;
  return aggregateByMax(query, vectors);
}

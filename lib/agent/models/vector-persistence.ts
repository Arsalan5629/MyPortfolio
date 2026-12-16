 


























import { emptyVectorStore, type RecordVectors, type VectorStore } from './embeddings';

const DATABASE_NAME = 'portfolio-agent-vectors';
const DATABASE_VERSION = 1;
const STORE_NAME = 'corpora';

 







export const MAX_PERSISTED_CORPORA = 2;

 






interface IdbRequest<T> {
  result: T;
  onsuccess: (() => void) | null;
  onerror: (() => void) | null;
  error: Error | null;
}

interface IdbDatabase {
  transaction(store: string, mode: 'readonly' | 'readwrite'): {
    objectStore(name: string): {
      get(key: string): IdbRequest<unknown>;
      put(value: unknown, key: string): IdbRequest<unknown>;
      delete(key: string): IdbRequest<unknown>;
      getAllKeys(): IdbRequest<unknown>;
      clear(): IdbRequest<unknown>;
    };
  };
  close(): void;
}

interface PersistedCorpus {
   
  hash: string;
   
  model: string;
   
  backend: string;
   
  vectors: Record<string, number[][]>;
   
  savedAt: number;
}

function indexedDbFactory(): IDBFactory | null {
   
   
  const candidate = (globalThis as { indexedDB?: IDBFactory }).indexedDB;
  return candidate ?? null;
}

function openDatabase(factory: IDBFactory): Promise<IdbDatabase> {
  return new Promise((resolve, reject) => {
    let request: IDBOpenDBRequest;
    try {
      request = factory.open(DATABASE_NAME, DATABASE_VERSION);
    } catch (error) {
       
      reject(error instanceof Error ? error : new Error('IndexedDB unavailable'));
      return;
    }

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME);
    };
    request.onsuccess = () => resolve(request.result as IdbDatabase);
    request.onerror = () => reject(request.error ?? new Error('IndexedDB unavailable'));
     
    request.onblocked = () => reject(new Error('IndexedDB blocked'));
  });
}

 
function fromRequest<T>(request: IdbRequest<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed'));
  });
}

 







function revive(entry: unknown, model: string, dimensions: number): Map<string, RecordVectors> | null {
  if (!entry || typeof entry !== 'object') return null;
  const record = entry as Partial<PersistedCorpus>;

   
   
   
  if (record.model !== model) return null;
  if (!record.hash || !record.vectors || typeof record.vectors !== 'object') return null;

  const out = new Map<string, RecordVectors>();
  for (const [recordKey, list] of Object.entries(record.vectors)) {
    if (!Array.isArray(list)) continue;
    const vectors: RecordVectors = [];
    for (const vector of list) {
      if (!Array.isArray(vector) || vector.length !== dimensions) continue;
      vectors.push(Float32Array.from(vector as number[]));
    }
     
     
    if (vectors.length > 0) out.set(recordKey, vectors);
  }

  return out.size > 0 ? out : null;
}

 





export async function restoreVectors(
  hash: string,
  model: string,
  dimensions: number,
): Promise<Map<string, RecordVectors> | null> {
  const factory = indexedDbFactory();
  if (!factory) return null;

  let db: IdbDatabase;
  try {
    db = await openDatabase(factory);
  } catch {
    return null;
  }

  try {
    const request = db.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).get(hash);
    return revive(await fromRequest(request), model, dimensions);
  } catch {
    return null;
  } finally {
    db.close();
  }
}

 









export async function persistVectors(
  hash: string,
  model: string,
  backend: string,
  vectors: Map<string, RecordVectors>,
): Promise<boolean> {
  const factory = indexedDbFactory();
  if (!factory || vectors.size === 0) return false;

  let db: IdbDatabase;
  try {
    db = await openDatabase(factory);
  } catch {
    return false;
  }

  try {
     
     
     
    const serialisable: Record<string, number[][]> = {};
    for (const [recordKey, list] of vectors) {
      serialisable[recordKey] = list.map((vector) => Array.from(vector));
    }

    const entry: PersistedCorpus = {
      hash,
      model,
      backend,
      vectors: serialisable,
      savedAt: Date.now(),
    };

    const store = db.transaction(STORE_NAME, 'readwrite').objectStore(STORE_NAME);
    await fromRequest(store.put(entry, hash));

     
     
     
    const keys = (await fromRequest(store.getAllKeys())) as IDBValidKey[];
    if (keys.length > MAX_PERSISTED_CORPORA) {
      const stale = keys.slice(0, keys.length - MAX_PERSISTED_CORPORA);
      for (const key of stale) await fromRequest(store.delete(String(key)));
    }

    return true;
  } catch {
     
     
    return false;
  } finally {
    db.close();
  }
}

 
export async function clearPersistedVectors(): Promise<void> {
  const factory = indexedDbFactory();
  if (!factory) return;
  try {
    const db = await openDatabase(factory);
    try {
      await fromRequest(db.transaction(STORE_NAME, 'readwrite').objectStore(STORE_NAME).clear());
    } finally {
      db.close();
    }
  } catch {
     
  }
}

 











export async function persistentVectorStore(
  hash: string,
  model: string,
  dimensions: number,
): Promise<{ store: VectorStore; restored: Map<string, RecordVectors> | null }> {
  const store = emptyVectorStore();
  const restored = await restoreVectors(hash, model, dimensions);
  if (restored) store.byHash.set(hash, restored);
  return { store, restored };
}
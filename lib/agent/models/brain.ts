 




































/* eslint-disable no-restricted-imports */
import {
  auditRegistry,
  coldBytes,
  formatMb,
  modelForRole,
  type ModelBackend,
  type ModelRole,
} from '../registry';

 






export type BrainState =
  | { status: 'idle' }
   
  | { status: 'detecting' }
  | {
      status: 'downloading';
      backend: ModelBackend;
      role: ModelRole;
      bytesLoaded: number;
      bytesTotal: number;
    }
  | {
      status: 'ready';
      backend: ModelBackend;
      fromCache: boolean;
       
      loadMs: number;
       






      fellBack: boolean;
    }
  | { status: 'failed'; reason: BrainFailure };

 







export type BrainFailure =
  | { kind: 'registry'; problems: string[] }
  | { kind: 'fetch'; message: string; url: string }
  | { kind: 'webgpu-unavailable'; message: string; fellBackTo: ModelBackend }
  | { kind: 'unsupported'; message: string }
  | { kind: 'load'; message: string }
  | { kind: 'cancelled' };

 

 







 









export async function detectBackend(
  devices: readonly ModelBackend[] = ['webgpu', 'wasm'],
): Promise<{
  backend: ModelBackend;
   
  fellBack: boolean;
  reason?: string;
}> {
   
   
   
   
   
   
   
  if (!devices.includes('webgpu')) {
    return {
      backend: 'wasm',
      fellBack: true,
      reason: 'WebGPU is disabled for this model by measurement; see the registry',
    };
  }

  const nav = globalThis.navigator as (Navigator & { gpu?: unknown }) | undefined;
  const gpu = nav?.gpu as { requestAdapter(): Promise<unknown> } | undefined;

  if (!gpu) {
    return { backend: 'wasm', fellBack: false, reason: 'no navigator.gpu' };
  }

  try {
    const adapter = await gpu.requestAdapter();
    if (adapter) return { backend: 'webgpu', fellBack: false };
    return {
      backend: 'wasm',
      fellBack: true,
      reason: 'navigator.gpu is present but requestAdapter() returned null',
    };
  } catch (error) {
    return {
      backend: 'wasm',
      fellBack: true,
      reason: `requestAdapter() threw: ${error instanceof Error ? error.message : String(error)}`,
    };
  }
}

 



export async function isCached(url: string): Promise<boolean> {
  const cacheStorage = (globalThis as { caches?: CacheStorage }).caches;
  if (!cacheStorage) return false;
  try {
    const cache = await cacheStorage.open('transformers-cache');
    const hit = await cache.match(url);
    return hit !== undefined;
  } catch {
     
     
    return false;
  }
}



export async function deleteCachedModel(url: string): Promise<boolean> {
  const cacheStorage = (globalThis as { caches?: CacheStorage }).caches;
  if (!cacheStorage) return false;
  try {
    const cache = await cacheStorage.open('transformers-cache');
    const keys = await cache.keys();
    let deletedAny = false;
    const directHit = await cache.match(url);
    if (directHit) {
      await cache.delete(url);
      deletedAny = true;
    }
    const repoMatch = url.match(/huggingface\.co\/([^/]+\/[^/]+)/i);
    const repoPath = repoMatch ? repoMatch[1] : null;

    for (const request of keys) {
      if (request.url === url || (repoPath && request.url.includes(repoPath))) {
        await cache.delete(request);
        deletedAny = true;
      }
    }
    return deletedAny;
  } catch {
    return false;
  }
}

 



const BACKEND_KEY = 'agent-backend-preference';

interface BackendPreference {
   
  [modelId: string]: 'wasm' | 'webgpu';
}

function readPreference(modelId: string): 'wasm' | 'webgpu' | undefined {
  try {
    const raw = globalThis.localStorage?.getItem(BACKEND_KEY);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as BackendPreference;
    const value = parsed[modelId];
    return value === 'wasm' || value === 'webgpu' ? value : undefined;
  } catch {
     
    return undefined;
  }
}

function writePreference(modelId: string, backend: 'wasm' | 'webgpu'): void {
  try {
    const store = globalThis.localStorage;
    if (!store) return;
    let current: BackendPreference = {};
    try {
      current = JSON.parse(store.getItem(BACKEND_KEY) ?? '{}') as BackendPreference;
    } catch {
      current = {};
    }
     
     
     
     
    if (backend !== 'wasm') return;
    store.setItem(BACKEND_KEY, JSON.stringify({ ...current, [modelId]: backend }));
  } catch {
     
  }
}

 

export interface LoadOptions {
   
  role?: ModelRole;
   
  backend?: ModelBackend;
   
  onState?: (state: BrainState) => void;
  signal?: AbortSignal;
  

  load?: () => Promise<TransformersModule>;
}

 
export interface LoadedModel {
  readonly role: ModelRole;
  readonly backend: ModelBackend;
   
  readonly fromCache: boolean;
   
  readonly loadMs: number;
   
  readonly fellBack: boolean;
  

  readonly pipeline: unknown;
}



const TASK_FOR_ROLE: Record<ModelRole, 'feature-extraction' | 'text-generation'> = {
  embedding: 'feature-extraction',
  conversation: 'text-generation',
  fluent: 'text-generation',
  smollm: 'text-generation',
};



interface TransformersModule {
  pipeline: (task: string, model: string, options?: Record<string, unknown>) => Promise<unknown>;
  env: {
    allowLocalModels: boolean;
    useBrowserCache: boolean;
    remoteHost?: string;
    remotePathTemplate?: string;
    version: string;
    backends?: { onnx?: { wasm?: { wasmPaths?: string | { wasm?: string } } } };
  };
}



export function ortWasmPath(transformers: TransformersModule): string {
  return `https://cdn.jsdelivr.net/npm/@huggingface/transformers@${transformers.env.version}/dist/`;
}

 
function configure(mod: TransformersModule): TransformersModule {
   
   
   
  mod.env.allowLocalModels = false;
  mod.env.useBrowserCache = true;
  const wasm = mod.env.backends?.onnx?.wasm;
  if (wasm) {
    wasm.wasmPaths = ortWasmPath(mod);
     
     
     
    (wasm as { numThreads?: number }).numThreads = 1;
  }
   
  const globalOrt = (globalThis as { ort?: { env?: { wasm?: { numThreads?: number } } } }).ort;
  if (globalOrt?.env?.wasm) {
    globalOrt.env.wasm.numThreads = 1;
  }
  return mod;
}

 
async function loadTransformers(): Promise<TransformersModule> {
  return configure((await import('@huggingface/transformers')) as unknown as TransformersModule);
}



async function loadSeparateTransformers(version: string): Promise<TransformersModule> {
  const url = `https://cdn.jsdelivr.net/npm/@huggingface/transformers@${version}`;
  return configure((await import(/* webpackIgnore: true */ url)) as unknown as TransformersModule);
}

 
async function attempt(
  transformers: TransformersModule,
  role: ModelRole,
  backend: ModelBackend,
  fromCache: boolean,
  onState: ((state: BrainState) => void) | undefined,
): Promise<LoadedModel> {
  const model = modelForRole(role);
  const artifact = model.artifact;

  if (!fromCache) {
    onState?.({
      status: 'downloading',
      backend,
      role,
      bytesLoaded: 0,
      bytesTotal: artifact.bytes,
    });
  }

  let bytesLoaded = 0;
  let bytesTotal = artifact.bytes;

  transformers.env.remoteHost = 'https://huggingface.co/';
  transformers.env.remotePathTemplate = '{model}/resolve/{revision}/';

  const pipeline = await transformers.pipeline(TASK_FOR_ROLE[role], model.id, {
     
     
     
     
    dtype: artifact.dtype,
    device: backend,
    session_options: {
      intraOpNumThreads: 1,
      interOpNumThreads: 1,
      executionMode: 'sequential',
    },
    progress_callback: (event: unknown) => {
      const progress = event as {
        status?: string;
        loaded?: number;
        total?: number;
        file?: string;
      };
       
       
      if (progress?.status !== 'progress' || typeof progress.loaded !== 'number') return;
      if (progress.file !== undefined && !/onnx.*\.onnx$/i.test(progress.file)) return;

      bytesLoaded = progress.loaded;
      if (typeof progress.total === 'number' && progress.total > 0) bytesTotal = progress.total;
      onState?.({ status: 'downloading', backend, role, bytesLoaded, bytesTotal });
    },
  });

  return {
    role,
    backend,
    fromCache,
    loadMs: 0,
    fellBack: false,
    pipeline,
  };
}



export async function loadModel(options: LoadOptions): Promise<LoadedModel> {
  const { role = 'embedding', onState, signal } = options;
  const started = Date.now();
  const emit = (state: BrainState): void => onState?.(state);

   
   
  const problems = auditRegistry();
  if (problems.length > 0) {
    const failure: BrainFailure = {
      kind: 'registry',
      problems: problems.map((problem) => `${problem.model}: ${problem.reason}`),
    };
    emit({ status: 'failed', reason: failure });
    throw new Error('model registry is inconsistent');
  }

  if (signal?.aborted) {
    emit({ status: 'failed', reason: { kind: 'cancelled' } });
    throw new Error('load cancelled');
  }

  emit({ status: 'detecting' });

  let backend = options.backend;
  let fellBack = false;

   
   
   
   
  const model = modelForRole(role);
  const remembered = options.backend ? undefined : readPreference(model.id);

   
   
   
   
  if (options.backend) {
    backend = options.backend;
  } else if (!model.devices.includes('webgpu')) {
    backend = 'wasm';
     
    fellBack = false;
  } else if (remembered === 'wasm') {
    backend = 'wasm';
    fellBack = true;
  } else {
    const detected = await detectBackend();
    backend = detected.backend;
    fellBack = detected.fellBack;
  }

  const transformers = await (options.load ?? loadTransformers)();
  let loaded: LoadedModel;

  try {
    loaded = await attempt(
      transformers,
      role,
      backend,
      await isCached(modelForRole(role).artifact.url),
      emit,
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);

     
    if (backend !== 'webgpu') {
      const failure = classifyLoadFailure(message, modelForRole(role).artifact.url);
      emit({ status: 'failed', reason: failure });
      throw error instanceof Error ? error : new Error(message);
    }

     
    let fallbackSuccess = false;

     
    const onnxBackends = transformers.env.backends?.onnx as Record<string, unknown> | undefined;
    const isWebGlSupported = Boolean(onnxBackends && 'webgl' in onnxBackends && typeof (globalThis as { WebGLRenderingContext?: unknown }).WebGLRenderingContext !== 'undefined');

    if (isWebGlSupported) {
      try {
         
        const webglModule = options.load
          ? await options.load()
          : await loadSeparateTransformers(transformers.env.version);
        const warm = await isCached(modelForRole(role).artifact.url);
        loaded = await attempt(webglModule, role, 'webgl' as ModelBackend, warm, emit);
        fellBack = true;
        fallbackSuccess = true;
      } catch {
         
      }
    }

    if (!fallbackSuccess) {
      try {
         
        const retryModule = options.load
          ? await options.load()
          : await loadSeparateTransformers(transformers.env.version);
        const warm = await isCached(modelForRole(role).artifact.url);
        loaded = await attempt(retryModule, role, 'wasm', warm, emit);
        fellBack = true;
         
         
        writePreference(modelForRole(role).id, 'wasm');
      } catch {
         
         
        const failure: BrainFailure = {
          kind: 'unsupported',
          message: 'Model is not supported on your device or browser. Please try a supported browser or device.',
        };
        emit({ status: 'failed', reason: failure });
        throw error instanceof Error ? error : new Error(message);
      }
    } else {
       
    }
  }

   
  if (!loaded!) {
    throw new Error('Model failed to initialize on any supported backend');
  }

  if (signal?.aborted) {
     
     
     
     
    emit({ status: 'failed', reason: { kind: 'cancelled' } });
    throw new Error('load cancelled');
  }

  const result: LoadedModel = { ...loaded, loadMs: Date.now() - started, fellBack };
  if (process.env.NODE_ENV !== 'production') {
    console.log(`[Agent Model] Initialized ${role} model with backend: ${result.backend}`);
  }
  emit({
    status: 'ready',
    backend: result.backend,
    fromCache: result.fromCache,
    loadMs: result.loadMs,
    fellBack: result.fellBack,
  });
  return result;
}



export function classifyLoadFailure(
  message: string,
  url: string,
): BrainFailure {
  return /fetch|network|ENOTFOUND|ETIMEDOUT|ECONNRESET|Failed to load|404|403/i.test(message)
    ? { kind: 'fetch', message, url }
    : { kind: 'load', message };
}

 

export interface BrainSummary {
  readonly label: string;
   
  readonly detail: string;
  readonly tone: 'idle' | 'active' | 'ready' | 'error';
}



export function describeBrain(state: BrainState): BrainSummary {
  switch (state.status) {
    case 'idle':
      return { label: 'Optional', detail: 'Answers work now, without a model.', tone: 'idle' };
    case 'detecting':
      return { label: 'Checking', detail: 'Looking for WebGPU, falling back to WASM.', tone: 'active' };
    case 'downloading': {
      const pct = state.bytesTotal > 0 ? Math.round((state.bytesLoaded / state.bytesTotal) * 100) : 0;
      return {
        label: 'Downloading',
        detail: `${state.backend.toUpperCase()} · ${pct}%`,
        tone: 'active',
      };
    }
    case 'ready': {
       
      const device = state.fellBack ? `${state.backend.toUpperCase()} (WebGPU unavailable)` : state.backend.toUpperCase();
      return {
        label: 'Ready',
        detail: state.fromCache
          ? `${device} · already downloaded`
          : `${device} · ${Math.round(state.loadMs / 100) / 10}s`,
        tone: 'ready',
      };
    }
    case 'failed':
      return {
        label: 'Unavailable',
        detail: failureText(state.reason),
        tone: 'error',
      };
  }
}

function failureText(failure: BrainFailure): string {
  switch (failure.kind) {
    case 'registry':
      return `Configuration error: ${failure.problems[0] ?? 'see console'}`;
    case 'fetch':
      return `Could not download the model. ${failure.message}`;
    case 'webgpu-unavailable':
      return `WebGPU unavailable, using ${failure.fellBackTo.toUpperCase()}.`;
    case 'unsupported':
      return failure.message;
    case 'load':
      return `The model failed to load. ${failure.message}`;
    case 'cancelled':
      return 'Cancelled.';
  }
}



export function coldLoadSummary(
  backend: ModelBackend,
  roles: readonly ModelRole[] = ['embedding', 'conversation'],
): string {
  return formatMb(coldBytes(roles));
}

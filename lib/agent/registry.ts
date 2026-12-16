 







































 
export type ModelBackend = 'webgpu' | 'wasm';

export type ModelRole = 'embedding' | 'conversation' | 'fluent' | 'smollm';

export interface ModelArtifact {
   







  readonly url: string;
   
  readonly bytes: number;
   



  readonly dtype: 'q4f16' | 'int8';
}

export interface ModelDefinition {
  readonly id: string;
  readonly role: ModelRole;
   
  readonly label: string;
   









  readonly artifact: ModelArtifact;

   































  readonly devices: readonly ModelBackend[];
   



  readonly autoDownload: boolean;
}

 




export const EMBEDDING_MODEL: ModelDefinition = {
  id: 'Xenova/all-MiniLM-L6-v2',
  role: 'embedding',
  label: 'Semantic search (all-MiniLM-L6-v2)',
  autoDownload: true,
  artifact: {
    url: 'https://huggingface.co/Xenova/all-MiniLM-L6-v2/resolve/main/onnx/model_int8.onnx',
    bytes: 22_972_370,
    dtype: 'int8',
  },
  devices: ['wasm'],
};

 







export const CONVERSATION_MODEL: ModelDefinition = {
  id: 'onnx-community/Qwen2.5-0.5B-Instruct',
  role: 'conversation',
  label: 'Conversation (Qwen2.5 0.5B)',
  autoDownload: true,
  artifact: {
    url: 'https://huggingface.co/onnx-community/Qwen2.5-0.5B-Instruct/resolve/main/onnx/model_int8.onnx',
    bytes: 512_096_557,
    dtype: 'int8',
  },
  devices: ['wasm'],
};

 


export const SMOLLM_MODEL: ModelDefinition = {
  id: 'onnx-community/SmolLM2-360M-Instruct-ONNX',
  role: 'smollm',
  label: 'SmolLM2 360M Instruct (Ultra-light)',
  autoDownload: false,
  artifact: {
    url: 'https://huggingface.co/onnx-community/SmolLM2-360M-Instruct-ONNX/resolve/main/onnx/model_int8.onnx',
    bytes: 363_115_149,
    dtype: 'int8',
  },
  devices: ['wasm'],
};

 



export const FLUENT_MODEL: ModelDefinition = {
  id: 'onnx-community/Qwen2.5-1.5B-Instruct',
  role: 'fluent',
  label: 'Conversation, higher quality (Qwen2.5 1.5B)',
  autoDownload: false,
  artifact: {
    url: 'https://huggingface.co/onnx-community/Qwen2.5-1.5B-Instruct/resolve/main/onnx/model_int8.onnx',
    bytes: 1_578_954_293,
    dtype: 'int8',
  },
   
   
  devices: ['wasm'],
};

export const MODELS: readonly ModelDefinition[] = [
  EMBEDDING_MODEL,
  CONVERSATION_MODEL,
  SMOLLM_MODEL,
  FLUENT_MODEL,
];

export function modelForRole(role: ModelRole): ModelDefinition {
  const found = MODELS.find((model) => model.role === role);
  if (!found) {
     
     
    throw new Error(`No model registered for role "${role}"`);
  }
  return found;
}

 






export function coldBytes(roles: readonly ModelRole[] = ['embedding', 'conversation']): number {
  return roles.reduce((sum, role) => sum + modelForRole(role).artifact.bytes, 0);
}

 
export function formatMb(bytes: number): string {
  return `${Math.round(bytes / 1_000_000)} MB`;
}

 

 



export const FALLBACK_FORBIDDEN = [
  'onnx-community/Qwen2.5-1.5B-Instruct/resolve/main/onnx/model.onnx',
  'onnx-community/Qwen2.5-1.5B-Instruct/resolve/main/onnx/model_fp16.onnx',
] as const;

 
export const MIN_PLAUSIBLE_ONNX_BYTES = 20_000_000;

export interface RegistryProblem {
  readonly model: string;
  readonly reason: string;
}



export function auditRegistry(models: readonly ModelDefinition[] = MODELS): RegistryProblem[] {
  const problems: RegistryProblem[] = [];

  for (const model of models) {
    const { artifact } = model;
    const tail = artifact.url.split('/').pop() ?? '';

    if (!artifact.url.startsWith('https://')) {
      problems.push({ model: model.id, reason: 'url is not https' });
    }
    if (artifact.dtype === 'int8' && !tail.includes('int8')) {
      problems.push({ model: model.id, reason: `dtype says int8 but url says ${tail}` });
    }
    if (artifact.dtype === 'q4f16' && !tail.includes('q4f16')) {
      problems.push({ model: model.id, reason: `dtype says q4f16 but url says ${tail}` });
    }
     
     
     
     
     
    if (artifact.dtype === 'q4f16') {
      problems.push({
        model: model.id,
        reason: 'q4f16 fails session creation on WebGPU here; use int8 for every device',
      });
    }
    if (artifact.bytes < MIN_PLAUSIBLE_ONNX_BYTES) {
      problems.push({
        model: model.id,
        reason: `${artifact.bytes} bytes is an LFS pointer, not weights`,
      });
    }
    for (const forbidden of FALLBACK_FORBIDDEN) {
      if (artifact.url.endsWith(forbidden)) {
        problems.push({ model: model.id, reason: 'points at a known LFS pointer' });
      }
    }

     
     
    if (model.devices.length === 0) {
      problems.push({ model: model.id, reason: 'no usable device: every entry was excluded' });
    }
    for (const device of model.devices) {
      if (device !== 'webgpu' && device !== 'wasm') {
        problems.push({ model: model.id, reason: `unknown device "${device}"` });
      }
    }
  }

  return problems;
}

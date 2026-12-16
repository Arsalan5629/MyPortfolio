 













 
const SWEEP_BUDGET_MS = 760;

 
export const PULSE_CHAR_MS = 340;

 




const STEP_MIN_MS = 22;
const STEP_MAX_MS = 40;

 
export const PULSE_REPEAT_DELAY_MS = 6000;

 
const STAGGER_STEP_MS = 55;
const STAGGER_MAX_MS = 360;

 




export function pulseStagger(index: number): number {
  return Math.min(Math.max(index, 0) * STAGGER_STEP_MS, STAGGER_MAX_MS);
}

export interface PulseTiming {
   
  length: number;
   
  step: number;
   
  char: number;
   
  total: number;
}

export function pulseTiming(text: string): PulseTiming {
   
   
  const length = Array.from(text).length;
  const char = PULSE_CHAR_MS;

  if (length <= 1) {
    return { length, step: 0, char, total: char };
  }

  const ideal = Math.round(SWEEP_BUDGET_MS / (length - 1));
  const step = Math.min(STEP_MAX_MS, Math.max(STEP_MIN_MS, ideal));

  return { length, step, char, total: step * (length - 1) + char };
}

 




export const PULSE_REST = {
  y: '0px',
  scale: '1',
  rotate: '0deg',
  blur: '0px',
  brightness: '1',
} as const;

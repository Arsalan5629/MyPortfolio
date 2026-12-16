'use client';

 






















import { useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { pulseTiming, PULSE_REPEAT_DELAY_MS } from '@/lib/pulse';
import styles from './PeriodPulse.module.css';

 
type PulseVars = CSSProperties & {
  '--i': number;
  '--pulse-dur': string;
  '--pulse-step': string;
};

type PulseState = 'idle' | 'view' | 'repeat';

 
const SETTLE_MS = 80;

interface PeriodPulseProps {
  text: string;
  className?: string;
   



  stagger?: number;
   
  repeat?: boolean;
}

export function PeriodPulse({ text, className, stagger = 0, repeat = false }: PeriodPulseProps) {
  const glyphs = useMemo(() => Array.from(text), [text]);
  const timing = useMemo(() => pulseTiming(text), [text]);

  const [state, setState] = useState<PulseState>('idle');
  const nodeRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const node = nodeRef.current;
    if (!node || glyphs.length === 0) return;
     
     
     
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (typeof IntersectionObserver === 'undefined') return;

    let done = false;
    const timers: number[] = [];
    const after = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));

    const observer = new IntersectionObserver(
      (entries) => {
        if (done) return;
        if (!entries.some((entry) => entry.isIntersecting)) return;

         
        observer.disconnect();

        const first = timing.total + SETTLE_MS;
        after(stagger, () => setState('view'));
        after(stagger + first, () => setState('idle'));

        if (repeat) {
          const second = PULSE_REPEAT_DELAY_MS;
          after(stagger + first + second, () => setState('repeat'));
          after(stagger + first + second + first, () => setState('idle'));
        }
      },
       
       
      { threshold: 0.5 },
    );

    observer.observe(node);
    return () => {
      done = true;
      observer.disconnect();
      timers.forEach(window.clearTimeout);
    };
  }, [glyphs.length, repeat, stagger, timing.total]);

  if (glyphs.length === 0) return null;

  return (
    <span
      ref={nodeRef}
      className={className ? `${className} ${styles.run}` : styles.run}
      data-state={state}
      style={{ '--pulse-dur': `${timing.char}ms`, '--pulse-step': `${timing.step}ms` } as PulseVars}
    >
      {glyphs.map((glyph, index) => (
        <span
           
          key={index}
          className={styles.glyph}
          style={{ '--i': index } as PulseVars}
        >
          {glyph}
        </span>
      ))}
    </span>
  );
}

 













import type { MetaphorMark as MarkName } from '@/lib/categories';

const PATHS: Record<MarkName, { d: string; title: string }> = {
   
  artifact: {
    title: 'A finished object inside a display frame',
    d: 'M3 4h4M3 4v4M21 4h-4M21 4v4M3 20h4M3 20v-4M21 20h-4M21 20v-4M8.5 9.5h7v5h-7zM8.5 12h7M12 9.5v5',
  },
   
  experiment: {
    title: 'A flask with a marked level line',
    d: 'M10 3v6.2L5.6 17.4A2 2 0 0 0 7.4 20.4h9.2a2 2 0 0 0 1.8-3L14 9.2V3M8.6 3h6.8M7.7 15h8.6',
  },
   
  notebook: {
    title: 'An open notebook with ruled pages',
    d: 'M12 6.4v13M12 6.4C10.2 5.1 7.8 4.6 4 4.8v12.6c3.8-.2 6.2.3 8 1.6M12 6.4c1.8-1.3 4.2-1.8 8-1.6v12.6c-3.8-.2-6.2.3-8 1.6M6.6 8.7h3M6.6 11.4h3M14.4 8.7h3M14.4 11.4h3',
  },
   
  route: {
    title: 'A route with marked stations',
    d: 'M3 18.5h4.2l3.3-7.4 3.2 4.2 2.4-9.8H21',
  },
   
  foundation: {
    title: 'Load-bearing layers',
    d: 'M4 18.5h16M6 14.8h12M8.5 11h7M10.8 7.3h2.4M4 21h16',
  },
   
  instrument: {
    title: 'A caliper measuring a workpiece',
    d: 'M4 4v13.5M20 4v13.5M4 17.5h16M9 4v9M15 4v9M9 13h6M11.4 20.5h1.2',
  },
   
  library: {
    title: 'Shelved volumes',
    d: 'M4 5.5h3v13H4zM9 5.5h3v13H9zM14.6 6.2l2.9.8-3.4 12.5-2.9-.8zM3 21h18',
  },
   
  seal: {
    title: 'An issued seal',
    d: 'M12 3l7.4 4.3v8.6L12 20.2 4.6 15.9V7.3zM9 11.7l2.2 2.2 4.1-4.5',
  },
   
  milestone: {
    title: 'A marker post',
    d: 'M7 3.5v17M7 5h10.5l-2.4 3.2 2.4 3.2H7',
  },
   
  network: {
    title: 'A hub connected to nodes',
    d: 'M12 12m-2.4 0a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0-4.8 0M5 5m-1.7 0a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0-3.4 0M19 5m-1.7 0a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0-3.4 0M5 19m-1.7 0a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0-3.4 0M19 19m-1.7 0a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0-3.4 0M6.2 6.2l4 4M17.8 6.2l-4 4M6.2 17.8l4-4M17.8 17.8l-4-4',
  },
   
  contribution: {
    title: 'Contributions converging on a point',
    d: 'M12 13.2v7.3M3.5 4.5l7.3 7.3M20.5 4.5l-7.3 7.3M8.6 20.5h6.8M12 11.3a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6',
  },
   
  channel: {
    title: 'A signal across a channel',
    d: 'M3 12h2.6l1.8-5.6 2.4 11.2 2.4-8.4 1.9 5.6 1.5-2.8H21',
  },
   
  trajectory: {
    title: 'An arc rising past a horizon',
    d: 'M3 17.5h18M3.5 20C6 10.8 12.2 5.4 20.5 4M20.5 4l-4.3.4M20.5 4l-.5 4.2',
  },
   
  incubator: {
    title: 'A chamber with something rising inside',
    d: 'M5 8.5h14v11.5H5zM5 8.5L7.5 4h9L19 8.5M12 17.5v-5M12 12.5l-2 2M12 12.5l2 2',
  },
   
  copy: {
    title: 'Review this portfolio’s data and setup',
    d: 'M8 4h10a2 2 0 0 1 2 2v10M6 8h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2z',
  },
   
  'arrow-back': {
    title: 'An arrow pointing back',
    d: 'M20 12H4M10 6L4 12l6 6',
  },
   
  'arrow-next': {
    title: 'An arrow pointing forward',
    d: 'M4 12h16M14 6l6 6-6 6',
  },
   
  'arrow-left': {
    title: 'An arrow pointing left',
    d: 'M20 12H4M10 6L4 12l6 6',
  },
  'arrow-right': {
    title: 'An arrow pointing right',
    d: 'M4 12h16M14 6l6 6-6 6',
  },
  previous: {
    title: 'Previous entry',
    d: 'M20 12H4M10 6L4 12l6 6',
  },
  next: {
    title: 'Next entry',
    d: 'M4 12h16M14 6l6 6-6 6',
  },
};

export interface MetaphorMarkProps {
  name: MarkName;
  size?: number;
   
  labelled?: boolean;
  className?: string;
}

export function MetaphorMark({ name, size = 20, labelled = false, className }: MetaphorMarkProps) {
  const mark = PATHS[name];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.25}
      strokeLinecap="square"
      strokeLinejoin="miter"
      className={className}
      role={labelled ? 'img' : 'presentation'}
      aria-hidden={labelled ? undefined : true}
      aria-label={labelled ? mark?.title : undefined}
      focusable="false"
    >
      <path d={mark?.d ?? ''} />
    </svg>
  );
}

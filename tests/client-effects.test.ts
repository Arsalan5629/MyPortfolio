 





















import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const COMPONENTS = ['components/agent/AgentWidget.tsx', 'components/search/CommandMenu.tsx'];

const read = (relative: string): string => readFileSync(resolve(process.cwd(), relative), 'utf8');

 
const RETURNS_CLEANUP = /return\s*(?:\(\s*\)\s*=>|function\s*\w*\s*\([^)]*\))\s*\{/;

 






function stateNameFor(setterTail: string): string {
  return setterTail.charAt(0).toLowerCase() + setterTail.slice(1);
}

 











interface Effect {
  body: string;
  deps: string;
}

function effectsOf(source: string): Effect[] {
  const effects: Effect[] = [];

  for (const match of source.matchAll(/useEffect\(/g)) {
    const open = source.indexOf('(', match.index);
    if (open === -1) continue;

    let i = open + 1;
     
     
    let depth = 1;
    let bodyStart = -1;
    let bodyEnd = -1;

    while (i < source.length) {
      const c = source[i];

      if (c === '/' && source[i + 1] === '/') {
        while (i < source.length && source[i] !== '\n') i++;
        continue;
      }
      if (c === '/' && source[i + 1] === '*') {
        i += 2;
        while (i < source.length && !(source[i] === '*' && source[i + 1] === '/')) i++;
        i += 2;
        continue;
      }
      if (c === "'" || c === '"' || c === '`') {
        const quote = c;
        i++;
        while (i < source.length && source[i] !== quote) {
          if (source[i] === '\\') i++;
          i++;
        }
        i++;
        continue;
      }

      if (c === '{') {
        if (depth === 1) bodyStart = i;
        depth++;
      } else if (c === '(') {
        depth++;
      } else if (c === '}') {
        depth--;
        if (depth === 1) bodyEnd = i;
      } else if (c === ')') {
        depth--;
        if (depth === 0) break;
      }
      i++;
    }

    if (bodyStart === -1 || bodyEnd === -1) continue;

    const body = source.slice(bodyStart + 1, bodyEnd);
    const after = source.slice(bodyEnd + 1);
    const found = /^\s*,\s*\[([^\]]*)\]/.exec(after);

    effects.push({ body, deps: found?.[1] ?? '' });
  }

  return effects;
}

 
function isSelfCancelling({ body, deps }: Effect): boolean {
  if (!deps.trim() || !RETURNS_CLEANUP.test(body)) return false;

  return [...body.matchAll(/\bset([A-Z]\w*)\s*\(/g)].some((match) => {
    if (!match[1]) return false;
    return new RegExp(`\\b${stateNameFor(match[1])}\\b`).test(deps);
  });
}

test('no effect cancels async work it started by setting its own dependency', () => {
  const offenders: string[] = [];

  for (const relative of COMPONENTS) {
    for (const effect of effectsOf(read(relative))) {
      if (!isSelfCancelling(effect)) continue;
      offenders.push(
        `${relative}: returns a cleanup and sets state that is also a dependency`,
      );
    }
  }

  assert.deepEqual(offenders, [], offenders.join('\n'));
});

test('the reader finds every effect and its real dependencies', () => {
   
   
  const effects = effectsOf(read('components/search/CommandMenu.tsx'));

  assert.equal(effects.length, 3, 'expected the three useEffect calls in CommandMenu');
  assert.equal(effects[0]?.deps.trim(), 'open');
   
  assert.ok(
    !effects.some((effect) => effect.deps.trim() === 'query'),
    'a dependency array belonging to a useMemo was read as an effect dependency',
  );
});

test('the guard still detects the pattern it was written for', () => {
   
   
  const broken = `
    const [indexState, setIndexState] = useState('idle');
    useEffect(() => {
      if (!open || indexState !== 'idle') return;
      let cancelled = false;
      setIndexState('loading');
      fetch('/api/search').then((r) => r.json()).then((records) => {
        if (cancelled) return;
        setIndexState('ready');
      });
      return () => { cancelled = true; };
    }, [open, indexState]);
  `;

  assert.equal(effectsOf(broken).filter(isSelfCancelling).length, 1);
});

test('an effect that re-registers a listener is not flagged', () => {
   
   
  const fine = `
    useEffect(() => {
      const onKey = (event) => setActive((v) => v + 1);
      window.addEventListener('keydown', onKey);
      setOpen(true);
    }, [open, active]);
  `;

  assert.equal(effectsOf(fine).filter(isSelfCancelling).length, 0);
});

test('a brace inside a string or comment does not end the effect early', () => {
  const tricky = `
    useEffect(() => {
      const closing = '}';
       
      setOpen(true);
    }, [open]);
  `;

  const [effect] = effectsOf(tricky);
  assert.ok(effect?.body.includes('setOpen(true)'), 'the body was cut short');
});
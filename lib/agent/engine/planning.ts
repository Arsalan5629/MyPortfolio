 






import type { ResolvedAction } from '../navigation';
import type { ActionPlan } from './types';

 
export function normaliseHref(href: string): string {
  return href.split('#')[0]?.split('?')[0]?.replace(/\/$/, '') ?? href;
}

 






export function planAction(
  action: ResolvedAction,
  context: { here: string; entityHref?: string | null },
): ActionPlan {
  if (!action.ok || action.href === null) {
    return { kind: 'none', reason: action.ok ? 'no destination' : action.reason.code };
  }

  const here = normaliseHref(context.here);
  const target = normaliseHref(action.href);

   
   
   
  if (here === target) {
    return {
      kind: 'anchor',
      href: `${action.href}#record`,
      label: action.label,
      note: 'You are already on this page — this points at the record itself.',
    };
  }

   
   
  if (action.kind === 'compare' && context.entityHref) {
    const from = normaliseHref(context.entityHref);
    if (from !== target) {
      return {
        kind: 'offer',
        hrefs: [{ href: from, label: 'Back to this record' }],
        note: 'Opening the other record will replace this page.',
      };
    }
  }

  return { kind: 'anchor', href: action.href, label: action.label, note: '' };
}

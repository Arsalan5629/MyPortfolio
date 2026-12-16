 

















import { CATEGORY_LIST } from '@/lib/categories';
import { hrefFor } from '@/lib/graph';
import type { EntityKind, Portfolio } from '@/types/portfolio';
import type { NavigationTarget } from './types';

export interface NavigationRegistry {
   
  targets: NavigationTarget[];
   
  byId: Map<string, NavigationTarget>;
}

 







const STATIC_PAGES: readonly { id: string; label: string; href: string; conditional?: (p: Portfolio) => boolean }[] = [
  { id: 'home', label: 'Home', href: '/' },
  { id: 'explore', label: 'Explore', href: '/explore' },
  { id: 'startup', label: 'Startup', href: '/startup', conditional: (p) => Boolean(p.startup) },
  { id: 'future', label: 'Trajectory', href: '/future' },
];

 













export function buildNavigationRegistry(portfolio: Portfolio): NavigationRegistry {
  const targets: NavigationTarget[] = [];

  for (const page of STATIC_PAGES) {
    if (page.conditional && !page.conditional(portfolio)) continue;
    targets.push({ id: page.id, label: page.label, href: page.href, kind: 'page' });
  }

  for (const category of CATEGORY_LIST) {
    targets.push({
      id: category.kind,
      label: category.label,
      href: `/${category.kind}`,
      kind: 'category',
      entityKind: category.kind,
    });
  }

  return {
    targets,
    byId: new Map(targets.map((target) => [target.id, target])),
  };
}



export function navigationRegistryFromTargets(targets: readonly NavigationTarget[]): NavigationRegistry {
  return {
    targets: [...targets],
    byId: new Map(targets.map((target) => [target.id, target])),
  };
}

 



export type ActionKind = 'navigate' | 'compare' | 'none';

export interface ActionRequest {
  kind: ActionKind;
  

  targetId: string;
  label?: string;
}

export type ActionRejection =
  | { code: 'unknown-target'; targetId: string }
  | { code: 'empty-target' }
  | { code: 'malformed-target'; targetId: string }
  | { code: 'not-navigable'; targetId: string; reason: string };

export type ResolvedAction =
  | { ok: true; kind: ActionKind; href: string | null; label: string; targetId: string }
  | { ok: false; kind: ActionKind; reason: ActionRejection };

const ENTITY_KEY = /^[a-z]+:[a-z0-9][a-z0-9-]*$/;



export function resolveAction(
  request: ActionRequest,
  registry: NavigationRegistry,
  hasEntity: (key: string) => boolean,
  hrefForKey: (key: string) => string | undefined,
): ResolvedAction {
  const targetId = request.targetId.trim();

  if (targetId.length === 0) {
    return { ok: false, kind: request.kind, reason: { code: 'empty-target' } };
  }

   
   
  const known = registry.byId.get(targetId);
  if (known) {
    return {
      ok: true,
      kind: request.kind,
      href: request.kind === 'navigate' ? known.href : null,
      label: request.label ?? known.label,
      targetId,
    };
  }

   
  if (!ENTITY_KEY.test(targetId)) {
    return { ok: false, kind: request.kind, reason: { code: 'malformed-target', targetId } };
  }

  if (!hasEntity(targetId)) {
    return { ok: false, kind: request.kind, reason: { code: 'unknown-target', targetId } };
  }

  const href = hrefForKey(targetId);

   
   
  if (!href) {
    return {
      ok: false,
      kind: request.kind,
      reason: {
        code: 'not-navigable',
        targetId,
        reason: 'this record has no page of its own',
      },
    };
  }

  return { ok: true, kind: request.kind, href, label: request.label ?? targetId, targetId };
}

 



export interface ProposedAction {
  kind: string;
  targetId: string;
  label?: string;
}

 
export interface CheckedAction {
  kind: ActionKind;
  href: string | null;
  label: string;
  targetId: string;
}

const ACTION_KINDS: readonly string[] = ['navigate', 'compare', 'none'];



export const MAX_ACTIONS = 2;



export function checkActions(
  proposed: readonly ProposedAction[],
  registry: NavigationRegistry,
  hasEntity: (key: string) => boolean,
  hrefForKey: (key: string) => string | undefined,
): CheckedAction[] {
  const checked: CheckedAction[] = [];

  for (const action of proposed) {
     
     
     
    if (checked.length >= MAX_ACTIONS) break;

     
     
    if (!ACTION_KINDS.includes(action.kind)) continue;

     
     
     
    if (checked.some((entry) => entry.targetId === action.targetId.trim())) continue;

    const resolved = resolveAction(
      {
        kind: action.kind as ActionKind,
        targetId: action.targetId,
        ...(action.label ? { label: action.label } : {}),
      },
      registry,
      hasEntity,
      hrefForKey,
    );

    if (resolved.ok) {
      checked.push({
        kind: resolved.kind,
        href: resolved.href,
        label: resolved.label,
        targetId: resolved.targetId,
      });
    }
  }

  return checked;
}

 
export const STATIC_PAGE_HREFS = STATIC_PAGES.map((page) => page.href);

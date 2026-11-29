import { useEffect, useState } from 'react';
import type { CollectionId } from './codex-types';

/**
 * Hash routes (plain ASCII names so they survive being shared):
 *   ''                       → home
 *   #atlas #grimoire #forge #chronicle #lexicon #codex #colophon
 *   #<collection>            → collection index
 *   #<collection>--<slug>    → entry
 */
export type Route =
  | { name: 'home' }
  | { name: 'page'; page: PageName }
  | { name: 'collection'; collection: CollectionId }
  | { name: 'entry'; collection: CollectionId; slug: string }
  | { name: 'missing'; hash: string };

export const PAGES = ['codex', 'atlas', 'grimoire', 'forge', 'chronicle', 'lexicon', 'colophon', 'web'] as const;
export type PageName = (typeof PAGES)[number];

const COLLECTION_IDS: CollectionId[] = [
  'lore', 'veins', 'aspects', 'hands', 'concords', 'techniques', 'characters',
  'regions', 'factions', 'peoples', 'creatures', 'artifacts', 'deities', 'events',
];

export function parseHash(hash: string): Route {
  const h = decodeURIComponent(hash.replace(/^#/, '')).trim();
  if (!h || h === 'home') return { name: 'home' };
  if ((PAGES as readonly string[]).includes(h)) return { name: 'page', page: h as PageName };
  if ((COLLECTION_IDS as string[]).includes(h)) return { name: 'collection', collection: h as CollectionId };
  const i = h.indexOf('--');
  if (i > 0) {
    const c = h.slice(0, i);
    const slug = h.slice(i + 2);
    if ((COLLECTION_IDS as string[]).includes(c) && slug) return { name: 'entry', collection: c as CollectionId, slug };
  }
  return { name: 'missing', hash: h };
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));
  useEffect(() => {
    const on = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}

export function go(hash: string): void {
  if (window.location.hash === hash) return;
  window.location.hash = hash;
}

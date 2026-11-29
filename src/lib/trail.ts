import { useEffect, useState } from 'react';
import { load, save } from './store';

/** The last entries this reader opened, newest first. */
let trail: string[] = load<string[]>('trail', []);
const subs = new Set<() => void>();

export function pushTrail(slug: string): void {
  trail = [slug, ...trail.filter((s) => s !== slug)].slice(0, 8);
  save('trail', trail);
  subs.forEach((f) => f());
}

export function useTrail(): string[] {
  const [, force] = useState(0);
  useEffect(() => {
    const f = () => force((n) => n + 1);
    subs.add(f);
    return () => {
      subs.delete(f);
    };
  }, []);
  return trail;
}

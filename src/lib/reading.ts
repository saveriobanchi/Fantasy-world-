import { useEffect, useState } from 'react';
import { load, save, remove } from './store';

/** Which entries this reader has opened. Drives sealed entries and progress. */
let read: Set<string> = new Set(load<string[]>('read', []));
const subs = new Set<() => void>();

export function markRead(slug: string): void {
  if (read.has(slug)) return;
  read = new Set(read).add(slug);
  save('read', [...read]);
  subs.forEach((f) => f());
}

export function resetReading(): void {
  read = new Set();
  remove('read');
  subs.forEach((f) => f());
}

export function useReadSet(): Set<string> {
  const [, force] = useState(0);
  useEffect(() => {
    const f = () => force((n) => n + 1);
    subs.add(f);
    return () => {
      subs.delete(f);
    };
  }, []);
  return read;
}

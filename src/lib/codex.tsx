import React, { createContext, useContext } from 'react';
import type { Codex, Entry, CollectionId, CollectionMeta } from './codex-types';

const Ctx = createContext<Codex | null>(null);

export function CodexProvider({ codex, children }: { codex: Codex; children: React.ReactNode }) {
  return <Ctx.Provider value={codex}>{children}</Ctx.Provider>;
}

export function useCodex(): Codex {
  const c = useContext(Ctx);
  if (!c) throw new Error('useCodex outside provider');
  return c;
}

export function getEntry(codex: Codex, slug: string | undefined): Entry | undefined {
  return slug ? codex.entries[slug] : undefined;
}

export function entriesOf(codex: Codex, id: CollectionId): Entry[] {
  return (codex.order[id] ?? []).map((s) => codex.entries[s]).filter(Boolean);
}

export function collectionMeta(codex: Codex, id: CollectionId): CollectionMeta {
  return codex.collections.find((c) => c.id === id)!;
}

/** Colour of an aspect slug (falls back to gold). */
export function aspectColor(codex: Codex, slug: string): string {
  const e = codex.entries[slug];
  return (e?.data.color as string) ?? '#e2ae48';
}

export function str(v: unknown): string | undefined {
  return typeof v === 'string' ? v : undefined;
}

export function strs(v: unknown): string[] {
  return Array.isArray(v) ? (v.filter((x) => typeof x === 'string') as string[]) : [];
}

export function num(v: unknown): number | undefined {
  return typeof v === 'number' ? v : undefined;
}

/** "1312 MC", "3 BM". */
export function formatYear(y: number | undefined): string {
  if (y === undefined) return '—';
  const n = Math.abs(y);
  const txt = n >= 10000 ? n.toLocaleString('en-GB') : String(n);
  return y < 0 ? `${txt} BM` : `${txt} MC`;
}

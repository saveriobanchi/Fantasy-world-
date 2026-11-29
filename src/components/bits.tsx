/** Small shared pieces: references, aspect chips, entry sigils, grade badges. */
import React from 'react';
import { useCodex, aspectColor, str } from '../lib/codex';
import { entryHash, GRADE_LABEL, GRADE_HEAT, GRADE_ORDER, type Entry, type Grade } from '../lib/codex-types';
import { Sigil } from '../art/Sigil';
import { Glyph, ASPECT_GLYPHS, HAND_GLYPHS } from '../art/glyphs';
import { useReadSet } from '../lib/reading';

export function Ref({ slug, children, className }: { slug: string | undefined; children?: React.ReactNode; className?: string }) {
  const codex = useCodex();
  if (!slug) return null;
  const e = codex.entries[slug];
  if (!e) return <span className={className}>{children ?? slug}</span>;
  return (
    <a className={`xref ${className ?? ''}`} href={entryHash(e.collection, e.slug)}>
      {children ?? e.title}
    </a>
  );
}

export function RefList({ slugs }: { slugs: string[] }) {
  if (!slugs.length) return <span className="muted">—</span>;
  return (
    <span className="ref-list">
      {slugs.map((s, i) => (
        <React.Fragment key={s}>
          {i ? ', ' : ''}
          <Ref slug={s} />
        </React.Fragment>
      ))}
    </span>
  );
}

export function AspectChip({ slug, link = true }: { slug: string; link?: boolean }) {
  const codex = useCodex();
  const e = codex.entries[slug];
  const color = aspectColor(codex, slug);
  const style = { ['--asp' as string]: color } as React.CSSProperties;
  const inner = (
    <>
      <Glyph g={ASPECT_GLYPHS[slug]} size={16} width={1.7} />
      {e?.title ?? slug}
    </>
  );
  return link && e ? (
    <a className="chip" style={style} href={entryHash('aspects', slug)}>
      {inner}
    </a>
  ) : (
    <span className="chip" style={style}>
      {inner}
    </span>
  );
}

export function HandChip({ slug }: { slug: string }) {
  const codex = useCodex();
  const e = codex.entries[slug];
  return (
    <a className="chip chip--hand" href={entryHash('hands', slug)}>
      <Glyph g={HAND_GLYPHS[slug]} size={16} width={1.7} />
      {e?.title ?? slug}
    </a>
  );
}

export function gradeIndex(g: unknown): number {
  const i = GRADE_ORDER.indexOf(g as Grade);
  return i < 0 ? 0 : i;
}

export function EntrySigil({ entry, size = 120, sealed }: { entry: Entry; size?: number; sealed?: boolean }) {
  const codex = useCodex();
  const asp = entry.aspects.map((a) => ({ slug: a, color: aspectColor(codex, a) }));
  // aspects and paradox entries show their own glyph
  if (entry.collection === 'aspects') asp.splice(0, asp.length, { slug: entry.slug, color: str(entry.data.color) ?? '#e2ae48' });
  const hand = entry.collection === 'hands' ? entry.slug : str(entry.data.hand);
  const lines = entry.collection === 'characters' ? Math.min(8, gradeIndex(entry.data.grade)) : 0;
  return (
    <Sigil
      seed={entry.slug}
      kind={entry.collection}
      aspects={entry.collection === 'hands' ? [] : asp}
      hand={hand}
      lines={lines}
      size={size}
      sealed={sealed}
    />
  );
}

export function GradeBadge({ grade }: { grade: unknown }) {
  const g = (grade as Grade) ?? 'none';
  if (!g || g === 'none') return <span className="muted">—</span>;
  const heat = GRADE_HEAT[g];
  return (
    <span className={`grade grade--${g}`}>
      <ConeIcon grade={g} />
      <span>{GRADE_LABEL[g]}</span>
      {heat ? <span className="grade__heat mono">{heat}°</span> : g === 'gilded' ? <span className="grade__heat mono">past the cone</span> : null}
    </span>
  );
}

/** A witness cone that slumps further with each Firing. */
export function ConeIcon({ grade, size = 18 }: { grade: Grade; size?: number }) {
  const i = Math.max(0, GRADE_ORDER.indexOf(grade) - 1);
  const bend = Math.min(1, i / 7);
  if (grade === 'gilded' || grade === 'calamity') {
    return (
      <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
        <path d="M5 20h14 M7 20c1-2 3-2.6 5-2.6s4 .6 5 2.6" fill="none" stroke="var(--gold)" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="12" cy="16" r="1.3" fill="var(--gold-hi)" />
      </svg>
    );
  }
  const tipX = 12 + bend * 8;
  const tipY = 4 + bend * 12;
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      <path d="M5 20h14" stroke="var(--ink-3)" strokeWidth="1.4" strokeLinecap="round" />
      <path d={`M9 20 Q ${10 + bend * 3} ${10 - bend * 2} ${tipX} ${tipY} Q ${13 + bend * 3} ${11 + bend * 4} 15 20Z`} fill="none" stroke="var(--gold)" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}

export function useIsRead(slug: string): boolean {
  return useReadSet().has(slug);
}

export function isSealed(entry: Entry, readCount: number, read: Set<string>): boolean {
  return !!entry.sealed && readCount < entry.sealed.after && !read.has(entry.slug);
}

export const STATUS_LABEL: Record<string, string> = {
  canon: 'Canon',
  contested: 'Contested',
  rumor: 'Rumour',
  apocryphal: 'Apocryphal',
};

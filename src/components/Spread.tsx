/**
 * An open spread of the codex: a verso (left) and a recto (right) page, with a
 * gutter between them that is a mended crack. The seam is seeded per spread,
 * so no two gutters in the book are alike.
 */
import React, { useMemo } from 'react';
import { rng } from '../lib/rng';
import { crack, toPath } from '../art/crack';

export function Gutter({ seed }: { seed: string }) {
  const lines = useMemo(() => {
    const r = rng('gutter:' + seed);
    return crack(r, [20, -10], [20, 1010], { segments: 26, jitter: 0.32, branchChance: 0.35, branchLen: 0.06, depth: 1, width: 2.4 }).map((l) => ({
      d: toPath(l.pts),
      w: l.w,
    }));
  }, [seed]);
  return (
    <svg className="gutter" viewBox="0 0 40 1000" preserveAspectRatio="none" aria-hidden="true">
      {lines.map((l, i) => (
        <path key={i} d={l.d} fill="none" stroke="var(--seam)" strokeWidth={l.w} vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </svg>
  );
}

export function Spread({
  verso,
  recto,
  seed,
  className = '',
  versoClass = '',
  rectoClass = '',
  label,
  versoStyle,
}: {
  verso: React.ReactNode;
  recto: React.ReactNode;
  seed: string;
  className?: string;
  versoClass?: string;
  rectoClass?: string;
  label?: string;
  versoStyle?: React.CSSProperties;
}) {
  return (
    <section className={`spread ${className}`} aria-label={label}>
      <div className={`page page--verso ${versoClass}`} style={versoStyle}>
        {verso}
      </div>
      <Gutter seed={seed} />
      <div className={`page page--recto ${rectoClass}`}>{recto}</div>
    </section>
  );
}

import React, { useMemo, useId } from 'react';
import { rng } from '../lib/rng';
import { crack, toPath, pathLength } from './crack';

/** A full-width kintsugi divider, unique per seed. */
export function CrackRule({
  seed,
  height = 28,
  animate = false,
  className,
}: {
  seed: string;
  height?: number;
  animate?: boolean;
  className?: string;
}) {
  const id = useId().replace(/:/g, '');
  const lines = useMemo(() => {
    const r = rng('rule:' + seed);
    const y0 = height * (0.3 + r() * 0.4);
    const y1 = height * (0.3 + r() * 0.4);
    return crack(r, [-10, y0], [1010, y1], { segments: 34, jitter: 0.32, branchChance: 0.16, branchLen: 0.022, depth: 1, width: 1.6 });
  }, [seed, height]);
  return (
    <svg
      className={`crack-rule ${animate ? 'is-drawing' : ''} ${className ?? ''}`}
      viewBox={`0 0 1000 ${height}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      style={{ height }}
    >
      <defs>
        <linearGradient id={`g${id}`} x1="0" x2="1">
          <stop offset="0" stopColor="var(--gold-lo)" />
          <stop offset="0.35" stopColor="var(--gold-hi)" />
          <stop offset="0.6" stopColor="var(--gold)" />
          <stop offset="1" stopColor="var(--gold-lo)" />
        </linearGradient>
      </defs>
      {lines.map((l, i) => {
        const len = pathLength(l.pts);
        return (
          <path
            key={i}
            d={toPath(l.pts)}
            fill="none"
            stroke={`url(#g${id})`}
            strokeWidth={l.w}
            vectorEffect="non-scaling-stroke"
            strokeLinejoin="round"
            strokeLinecap="round"
            style={animate ? ({ ['--len' as string]: len, ['--delay' as string]: `${l.depth * 500}ms` } as React.CSSProperties) : undefined}
          />
        );
      })}
    </svg>
  );
}

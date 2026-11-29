/**
 * Procedural sigils. Every entry gets one: a vessel-ring whose inner shape
 * depends on the collection, its aspects' glyphs in their pigments, and a
 * kintsugi crack seeded from its slug. Characters also grow veinlines for
 * each Firing they have passed — the Mark grows as the gilder does.
 */
import React, { useMemo, useId } from 'react';
import { rng } from '../lib/rng';
import { crack, toPath } from './crack';
import { ASPECT_GLYPHS, COLLECTION_GLYPHS, HAND_GLYPHS } from './glyphs';

type Shape = 'circle' | 'hex' | 'oct' | 'diamond' | 'square' | 'tri' | 'vesica' | 'shield' | 'double';

const SHAPE_BY_COLLECTION: Record<string, Shape> = {
  lore: 'square',
  veins: 'double',
  aspects: 'circle',
  hands: 'hex',
  concords: 'vesica',
  techniques: 'hex',
  characters: 'circle',
  regions: 'oct',
  factions: 'shield',
  peoples: 'tri',
  creatures: 'diamond',
  artifacts: 'square',
  deities: 'vesica',
  events: 'oct',
  forge: 'hex',
};

function poly(n: number, r: number, rot = -90): string {
  return (
    Array.from({ length: n }, (_, i) => {
      const a = ((i / n) * 360 + rot) * (Math.PI / 180);
      return `${i ? 'L' : 'M'}${(50 + Math.cos(a) * r).toFixed(2)} ${(50 + Math.sin(a) * r).toFixed(2)}`;
    }).join(' ') + 'Z'
  );
}

function shapePath(s: Shape): string {
  switch (s) {
    case 'hex':
      return poly(6, 36, -90);
    case 'oct':
      return poly(8, 36, -67.5);
    case 'diamond':
      return poly(4, 37, -90);
    case 'square':
      return poly(4, 38, -45);
    case 'tri':
      return poly(3, 38, -90).replace(/Z$/, 'Z');
    case 'vesica':
      return 'M50 15 A28 28 0 0 1 50 85 A28 28 0 0 1 50 15Z';
    case 'shield':
      return 'M26 22 H74 V50 C74 66 63 76 50 82 C37 76 26 66 26 50Z';
    case 'double':
    case 'circle':
    default:
      return 'M50 14 A36 36 0 1 1 49.99 14Z';
  }
}

export interface SigilProps {
  seed: string;
  kind: string;
  aspects?: { slug: string; color: string }[];
  hand?: string;
  lines?: number;
  size?: number;
  className?: string;
  title?: string;
  sealed?: boolean;
}

export function Sigil({ seed, kind, aspects = [], hand, lines = 0, size = 120, className, title, sealed }: SigilProps) {
  const uid = useId().replace(/:/g, '');
  const shape = SHAPE_BY_COLLECTION[kind] ?? 'circle';

  const art = useMemo(() => {
    const r = rng(`sigil:${seed}`);
    const a0 = r() * Math.PI * 2;
    const a1 = a0 + Math.PI * (0.65 + r() * 0.7);
    const p0: [number, number] = [50 + Math.cos(a0) * 46, 50 + Math.sin(a0) * 46];
    const p1: [number, number] = [50 + Math.cos(a1) * 46, 50 + Math.sin(a1) * 46];
    const cracks = crack(r, p0, p1, { segments: 9, jitter: 0.55, branchChance: 0.28, branchLen: 0.32, depth: 1, width: 1.5 });
    // veinlines: short branches off the main crack, one per Firing
    const main = cracks[0].pts;
    const veins: string[] = [];
    for (let i = 0; i < lines; i++) {
      const p = main[1 + Math.floor(r() * (main.length - 2))];
      const ang = r() * Math.PI * 2;
      const len = 6 + r() * 9;
      const sub = crack(r, p, [p[0] + Math.cos(ang) * len, p[1] + Math.sin(ang) * len], { segments: 4, jitter: 0.6, depth: 0 });
      veins.push(toPath(sub[0].pts));
    }
    const ticks = 18 + Math.floor(r() * 22);
    const tickOff = r() * 360;
    return { cracks, veins, ticks, tickOff };
  }, [seed, lines]);

  const glyphs = aspects.length
    ? aspects.slice(0, 2).map((a) => ({ g: ASPECT_GLYPHS[a.slug] ?? HAND_GLYPHS[a.slug], color: a.color }))
    : [{ g: (hand && HAND_GLYPHS[hand]) || COLLECTION_GLYPHS[kind] || COLLECTION_GLYPHS.lore, color: 'var(--ink-2)' }];

  const inner = shapePath(shape);
  const scale = glyphs.length === 1 ? 1.45 : 1.05;

  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={`sigil ${className ?? ''}`}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <defs>
        <clipPath id={`c${uid}`}>
          <circle cx="50" cy="50" r="47" />
        </clipPath>
        <linearGradient id={`gold${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--gold-hi)" />
          <stop offset="0.5" stopColor="var(--gold)" />
          <stop offset="1" stopColor="var(--gold-lo)" />
        </linearGradient>
        <radialGradient id={`bg${uid}`} cx="0.35" cy="0.3" r="0.9">
          <stop offset="0" stopColor="var(--ground-sheen)" />
          <stop offset="1" stopColor="var(--ground-2)" />
        </radialGradient>
      </defs>

      <circle cx="50" cy="50" r="47" fill={`url(#bg${uid})`} stroke="var(--rule-2)" strokeWidth="0.8" />
      {/* rim ticks */}
      <g stroke="var(--ink-3)" strokeWidth="0.55" opacity="0.7">
        {Array.from({ length: art.ticks }, (_, i) => {
          const a = ((i / art.ticks) * 360 + art.tickOff) * (Math.PI / 180);
          const long = i % 4 === 0;
          return (
            <line
              key={i}
              x1={50 + Math.cos(a) * 43.5}
              y1={50 + Math.sin(a) * 43.5}
              x2={50 + Math.cos(a) * (long ? 40 : 41.8)}
              y2={50 + Math.sin(a) * (long ? 40 : 41.8)}
            />
          );
        })}
      </g>
      <path d={inner} fill="none" stroke="var(--ink-3)" strokeWidth="0.8" />
      {shape === 'double' ? <circle cx="50" cy="50" r="30" fill="none" stroke="var(--ink-3)" strokeWidth="0.6" /> : null}

      {sealed ? (
        <g transform="translate(50 50) scale(1.5) translate(-12 -12)" stroke="var(--seal-ink)" fill="none" strokeWidth="1.3" strokeLinecap="round">
          <path d="M6.5 11h11v9.5h-11Z M8.5 11V8a3.5 3.5 0 0 1 7 0v3" />
        </g>
      ) : (
        glyphs.map((gl, i) => {
          const dx = glyphs.length === 1 ? 0 : i === 0 ? -12.5 : 12.5;
          const col = `color-mix(in oklab, ${gl.color} var(--asp-mix), var(--ink))`;
          return gl.g ? (
            <g
              key={i}
              transform={`translate(${50 + dx} 50) scale(${scale}) translate(-12 -12)`}
              fill="none"
              stroke={col}
              strokeWidth={1.35}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d={gl.g.d} />
              {gl.g.dots?.map(([x, y, rr], j) => <circle key={j} cx={x} cy={y} r={rr} fill={col} stroke="none" />)}
            </g>
          ) : null;
        })
      )}

      <g clipPath={`url(#c${uid})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
        {art.cracks.map((l, i) => (
          <path key={i} d={toPath(l.pts)} stroke={`url(#gold${uid})`} strokeWidth={l.w * 0.9} />
        ))}
        {art.veins.map((d, i) => (
          <path key={`v${i}`} d={d} stroke={`url(#gold${uid})`} strokeWidth={0.8} />
        ))}
      </g>
    </svg>
  );
}

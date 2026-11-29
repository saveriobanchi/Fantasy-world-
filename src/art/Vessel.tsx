/**
 * The frontispiece vessel: a vermilion-lacquer bowl holding a pool of ichor,
 * with a shard broken from its rim. On load its cracks fill with gold.
 * Geometry is computed, cracks are seeded, so the art is reproducible.
 */
import React, { useMemo } from 'react';
import { rng } from '../lib/rng';
import { crack, toPath, pathLength, type Pt } from './crack';

const CX = 320;
const RIM_Y = 250;
const RX = 236;
const RY = 52;

const BODY = `M${CX - RX} ${RIM_Y} C ${CX - RX + 6} 380, ${CX - 120} 470, ${CX - 58} 482 L ${CX + 58} 482 C ${CX + 120} 470, ${CX + RX - 6} 380, ${CX + RX} ${RIM_Y} A ${RX} ${RY} 0 0 1 ${CX - RX} ${RIM_Y} Z`;
const FOOT = `M${CX - 58} 482 L ${CX + 58} 482 L ${CX + 47} 508 L ${CX - 47} 508 Z`;
// the shard missing from the right of the rim
const SHARD: Pt[] = [
  [CX + 150, RIM_Y + 38],
  [CX + 176, RIM_Y + 28],
  [CX + 212, RIM_Y + 22],
  [CX + 236, RIM_Y + 2],
  [CX + 232, RIM_Y + 52],
  [CX + 214, RIM_Y + 96],
  [CX + 190, RIM_Y + 118],
  [CX + 172, RIM_Y + 92],
  [CX + 160, RIM_Y + 70],
];
const SHARD_D = 'M' + SHARD.map((p) => p.join(' ')).join(' L') + 'Z';

export function Vessel({ animate = true, className }: { animate?: boolean; className?: string }) {
  const cracks = useMemo(() => {
    const r = rng('vessel:eskar');
    const lines = [
      ...crack(r, [CX - 150, RIM_Y + 36], [CX - 60, 470], { segments: 14, jitter: 0.5, branchChance: 0.3, branchLen: 0.4, depth: 2, width: 2.6 }),
      ...crack(r, [CX - 30, RIM_Y + 52], [CX + 40, 478], { segments: 13, jitter: 0.45, branchChance: 0.3, branchLen: 0.35, depth: 2, width: 2.2 }),
      ...crack(r, [CX + 150, RIM_Y + 40], [CX + 70, 420], { segments: 10, jitter: 0.5, branchChance: 0.35, branchLen: 0.45, depth: 1, width: 2.4 }),
      ...crack(r, [CX - RX + 8, RIM_Y + 10], [CX - 120, 360], { segments: 9, jitter: 0.5, branchChance: 0.3, branchLen: 0.4, depth: 1, width: 1.8 }),
      ...crack(r, [CX + 190, RIM_Y + 118], [CX + 120, 450], { segments: 8, jitter: 0.5, branchChance: 0.3, branchLen: 0.3, depth: 1, width: 1.6 }),
    ];
    return lines.map((l) => ({ d: toPath(l.pts), len: pathLength(l.pts), w: l.w, depth: l.depth }));
  }, []);

  const embers = useMemo(() => {
    const r = rng('embers');
    return Array.from({ length: 14 }, () => ({
      x: CX - 150 + r() * 300,
      y: RIM_Y - 10 + r() * 20,
      s: 1 + r() * 2.2,
      d: 5 + r() * 7,
      delay: r() * -12,
      drift: (r() - 0.5) * 60,
    }));
  }, []);

  return (
    <svg className={`vessel ${animate ? 'is-gilding' : ''} ${className ?? ''}`} viewBox="0 0 640 600" role="img" aria-labelledby="vessel-t">
      <title id="vessel-t">A vermilion lacquer bowl full of liquid gold. A shard has broken from its rim, and its cracks are filling with gold.</title>
      <defs>
        <radialGradient id="v-glow" cx="0.5" cy="0.42" r="0.5">
          <stop offset="0" stopColor="var(--gold-glow)" />
          <stop offset="1" stopColor="transparent" />
        </radialGradient>
        <linearGradient id="v-body" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#5e160e" />
          <stop offset="0.22" stopColor="#a52b19" />
          <stop offset="0.36" stopColor="#d8492c" />
          <stop offset="0.44" stopColor="#b73520" />
          <stop offset="0.78" stopColor="#7d1e12" />
          <stop offset="1" stopColor="#3f0e08" />
        </linearGradient>
        <linearGradient id="v-shade" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.55" />
        </linearGradient>
        <radialGradient id="v-inner" cx="0.5" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#2a1d14" />
          <stop offset="1" stopColor="#0b0806" />
        </radialGradient>
        <radialGradient id="v-pool" cx="0.42" cy="0.4" r="0.7">
          <stop offset="0" stopColor="#fff1c2" />
          <stop offset="0.25" stopColor="#ffd77a" />
          <stop offset="0.6" stopColor="#e2a73c" />
          <stop offset="1" stopColor="#7a5414" />
        </radialGradient>
        <linearGradient id="v-gold" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#fff0b8" />
          <stop offset="0.4" stopColor="#f2c25a" />
          <stop offset="1" stopColor="#a4761f" />
        </linearGradient>
        <filter id="v-bloom" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3.2" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <clipPath id="v-clip-body">
          <path d={BODY} />
        </clipPath>
        <clipPath id="v-clip-shard">
          <path d={SHARD_D} />
        </clipPath>
        <mask id="v-mask">
          <rect x="0" y="0" width="640" height="600" fill="#fff" />
          <path d={SHARD_D} fill="#000" />
        </mask>
      </defs>

      <ellipse cx={CX} cy={300} rx="300" ry="270" fill="url(#v-glow)" />
      <ellipse cx={CX} cy={520} rx="210" ry="18" fill="#000" opacity="0.28" />

      {/* the bowl, with its shard missing */}
      <g mask="url(#v-mask)">
        <BowlBody cracks={cracks} />
      </g>

      {/* the missing shard, floating free */}
      <g className="vessel__shard">
        <g transform={`translate(34 -64) rotate(14 ${CX + 194} ${RIM_Y + 60})`}>
          <g clipPath="url(#v-clip-shard)">
            <BowlBody cracks={cracks} />
          </g>
          <path d={SHARD_D} fill="none" stroke="url(#v-gold)" strokeWidth="2.4" strokeLinejoin="round" filter="url(#v-bloom)" />
        </g>
      </g>
      {/* gold edge where the shard broke away */}
      <path d={SHARD_D} fill="none" stroke="url(#v-gold)" strokeWidth="2" strokeLinejoin="round" filter="url(#v-bloom)" className="vessel__break" />

      <g className="vessel__embers" aria-hidden="true">
        {embers.map((e, i) => (
          <circle
            key={i}
            cx={e.x}
            cy={e.y}
            r={e.s}
            fill="#ffd98a"
            style={{ animationDuration: `${e.d}s`, animationDelay: `${e.delay}s`, ['--drift' as string]: `${e.drift}px` } as React.CSSProperties}
          />
        ))}
      </g>
    </svg>
  );
}

function BowlBody({ cracks }: { cracks: { d: string; len: number; w: number; depth: number }[] }) {
  return (
    <g>
      <path d={BODY} fill="url(#v-body)" />
      <path d={BODY} fill="url(#v-shade)" />
      {/* wear: the black under-lacquer showing through, negoro style */}
      <g clipPath="url(#v-clip-body)" opacity="0.5">
        <ellipse cx={CX - 160} cy={430} rx="60" ry="22" fill="#1a0a06" transform={`rotate(-38 ${CX - 160} 430)`} />
        <ellipse cx={CX + 150} cy={445} rx="40" ry="14" fill="#1a0a06" transform={`rotate(32 ${CX + 150} 445)`} />
      </g>
      {/* highlight band */}
      <path d={`M${CX - 168} ${RIM_Y + 40} C ${CX - 160} 360, ${CX - 110} 430, ${CX - 70} 456`} fill="none" stroke="#ffb59a" strokeOpacity="0.28" strokeWidth="9" strokeLinecap="round" clipPath="url(#v-clip-body)" />
      <path d={FOOT} fill="#4a110a" />
      <path d={`M${CX - 58} 482 L ${CX + 58} 482`} stroke="url(#v-gold)" strokeWidth="1.6" />
      {/* interior and pool */}
      <ellipse cx={CX} cy={RIM_Y} rx={RX} ry={RY} fill="url(#v-inner)" />
      <ellipse className="vessel__pool" cx={CX} cy={RIM_Y + 10} rx={RX - 34} ry={RY - 14} fill="url(#v-pool)" />
      <ellipse cx={CX - 40} cy={RIM_Y + 4} rx={70} ry={8} fill="#fffbe6" opacity="0.45" className="vessel__glint" />
      <ellipse cx={CX} cy={RIM_Y} rx={RX} ry={RY} fill="none" stroke="url(#v-gold)" strokeWidth="3.2" />
      {/* cracks */}
      <g clipPath="url(#v-clip-body)" fill="none" strokeLinecap="round" strokeLinejoin="round" filter="url(#v-bloom)">
        {cracks.map((c, i) => (
          <path
            key={i}
            className="vessel__crack"
            d={c.d}
            stroke="url(#v-gold)"
            strokeWidth={c.w}
            style={{ ['--len' as string]: c.len, ['--delay' as string]: `${300 + c.depth * 650 + i * 40}ms` } as React.CSSProperties}
          />
        ))}
      </g>
    </g>
  );
}

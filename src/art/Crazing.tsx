/**
 * The Crazing — the script Rhen wrote by cracking glaze. Each letter is a set
 * of strokes across a 3×3 grid of points; vowels carry a bead of gold. Strokes
 * are drawn with a seeded tremor so the writing looks cracked, not ruled.
 *
 *   0 1 2
 *   3 4 5
 *   6 7 8
 */
import React, { useMemo } from 'react';
import { rng } from '../lib/rng';

const G: Record<string, number[][]> = {
  a: [[6, 1, 8], [3, 5]],
  b: [[0, 6], [0, 5, 6]],
  c: [[2, 0, 6, 8]],
  d: [[0, 6], [0, 2, 7, 6]],
  e: [[2, 0, 6, 8], [3, 4]],
  f: [[6, 0, 2], [3, 4]],
  g: [[2, 0, 6, 8, 4]],
  h: [[0, 6], [2, 8], [3, 5]],
  i: [[1, 7]],
  j: [[1, 2, 8, 6]],
  k: [[0, 6], [2, 3, 8]],
  l: [[0, 6, 8]],
  m: [[6, 0, 4, 2, 8]],
  n: [[6, 0, 8, 2]],
  o: [[0, 2, 8, 6, 0]],
  p: [[6, 0, 2, 5, 3]],
  q: [[0, 2, 8, 6, 0], [4, 8]],
  r: [[6, 0, 2, 4, 8]],
  s: [[2, 0, 3, 5, 8, 6]],
  t: [[0, 2], [1, 7]],
  u: [[0, 6, 8, 2]],
  v: [[0, 7, 2]],
  w: [[0, 6, 4, 8, 2]],
  x: [[0, 8], [2, 6]],
  y: [[0, 4, 2], [4, 7]],
  z: [[0, 2, 6, 8]],
};
const VOWELS = new Set(['a', 'e', 'i', 'o', 'u']);

function point(i: number, cell: number, pad: number): [number, number] {
  const step = (cell - pad * 2) / 2;
  return [pad + (i % 3) * step, pad + Math.floor(i / 3) * step];
}

export function Crazing({
  text,
  size = 28,
  gap = 0.35,
  stroke = 'var(--gold)',
  width = 1.6,
  vertical = false,
  className,
  label,
}: {
  text: string;
  size?: number;
  gap?: number;
  stroke?: string;
  width?: number;
  vertical?: boolean;
  className?: string;
  label?: string;
}) {
  const glyphs = useMemo(() => {
    const chars = text.toLowerCase().split('');
    const out: { paths: string[]; bead?: [number, number]; x: number; y: number }[] = [];
    let cursor = 0;
    chars.forEach((ch, ci) => {
      if (ch === ' ') {
        cursor += size * 0.6;
        return;
      }
      const strokes = G[ch];
      if (!strokes) {
        if (ch === ',' || ch === '.' || ch === '·') cursor += size * 0.4;
        return;
      }
      const r = rng(`craze:${ch}:${ci}:${text}`);
      const pad = size * 0.14;
      const paths = strokes.map((s) => {
        const pts = s.map((p) => {
          const [x, y] = point(p, size, pad);
          return [x + (r() - 0.5) * size * 0.07, y + (r() - 0.5) * size * 0.07] as [number, number];
        });
        // a short crack tail off the last point
        const last = pts[pts.length - 1];
        const prev = pts[pts.length - 2] ?? last;
        const ang = Math.atan2(last[1] - prev[1], last[0] - prev[0]) + (r() - 0.5) * 1.4;
        const tail: [number, number] = [last[0] + Math.cos(ang) * size * 0.12, last[1] + Math.sin(ang) * size * 0.12];
        return [...pts, tail].map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
      });
      const bead = VOWELS.has(ch) ? point(4, size, pad) : undefined;
      const pos = vertical ? { x: 0, y: cursor } : { x: cursor, y: 0 };
      out.push({ paths, bead: bead ? [bead[0] + size * 0.22, bead[1] - size * 0.22] : undefined, ...pos });
      cursor += size * (1 + gap);
    });
    return { out, length: Math.max(cursor - size * gap, size) };
  }, [text, size, gap, vertical]);

  const w = vertical ? size : glyphs.length;
  const h = vertical ? glyphs.length : size;
  return (
    <svg
      className={`crazing ${className ?? ''}`}
      viewBox={`0 0 ${w} ${h}`}
      width={w}
      height={h}
      role="img"
      aria-label={label ?? `${text} (in the Crazing script)`}
    >
      <g fill="none" stroke={stroke} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round">
        {glyphs.out.map((g, i) => (
          <g key={i} transform={`translate(${g.x} ${g.y})`}>
            {g.paths.map((d, j) => (
              <path key={j} d={d} />
            ))}
            {g.bead ? <circle cx={g.bead[0]} cy={g.bead[1]} r={size * 0.055} fill="var(--gold-hi)" stroke="none" /> : null}
          </g>
        ))}
      </g>
    </svg>
  );
}

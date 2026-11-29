/**
 * The cover of the codex: a board of red negoro lacquer that cracked and was
 * mended in gold. The board is broken into shards by a Voronoi fracture with
 * jagged seams (each seam is generated once and shared by the two shards it
 * divides). The central shard carries the title; each of the fourteen around
 * it opens a gathering. Geometry is seeded, so every visitor holds the same book.
 */
import React, { useMemo } from 'react';
import { rng } from '../lib/rng';
import { useCodex } from '../lib/codex';
import type { CollectionMeta } from '../lib/codex-types';

type P = [number, number];

interface Layout {
  w: number;
  h: number;
  centre: P;
  inner: { rx: number; ry: number; start: number };
  outer: { rx: number; ry: number; start: number };
  fillers: P[];
  title: { size: number; y: number };
  /** room kept clear for labels: sides, top, bottom (the frame may crop the board) */
  safe: [number, number, number];
}

const LANDSCAPE: Layout = {
  w: 1600,
  h: 1000,
  centre: [800, 500],
  inner: { rx: 545, ry: 330, start: -Math.PI / 2 + 0.25 },
  outer: { rx: 650, ry: 430, start: -Math.PI / 2 + 0.1 },
  fillers: [
    [30, 30],
    [1570, 40],
    [40, 975],
    [1565, 965],
  ],
  title: { size: 150, y: 0 },
  safe: [110, 70, 110],
};

const PORTRAIT: Layout = {
  w: 620,
  h: 1300,
  centre: [310, 610],
  inner: { rx: 250, ry: 360, start: -Math.PI / 2 + 0.3 },
  outer: { rx: 300, ry: 560, start: -Math.PI / 2 + 0.15 },
  fillers: [
    [10, 10],
    [610, 10],
    [10, 1290],
    [610, 1290],
  ],
  title: { size: 84, y: 0 },
  safe: [34, 60, 190],
};

/** keep the part of poly nearer to a than to b */
function clipHalf(poly: P[], a: P, b: P): P[] {
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const nx = b[0] - a[0];
  const ny = b[1] - a[1];
  const side = (p: P) => (p[0] - mx) * nx + (p[1] - my) * ny;
  const out: P[] = [];
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i];
    const q = poly[(i + 1) % poly.length];
    const sp = side(p);
    const sq = side(q);
    if (sp <= 0) out.push(p);
    if ((sp < 0 && sq > 0) || (sp > 0 && sq < 0)) {
      const t = sp / (sp - sq);
      out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
    }
  }
  return out;
}

const key = (p: P) => `${Math.round(p[0] * 2) / 2},${Math.round(p[1] * 2) / 2}`;

function build(layout: Layout, seed: string) {
  const r = rng(seed);
  const { w, h } = layout;
  const sites: { p: P; kind: 'title' | 'gathering' | 'filler'; i?: number }[] = [{ p: layout.centre, kind: 'title' }];
  const ring = (n: number, o: Layout['inner'], offset: number) => {
    for (let k = 0; k < n; k++) {
      const a = o.start + (k / n) * Math.PI * 2 + (r() - 0.5) * 0.28;
      const rad = 0.9 + r() * 0.16;
      sites.push({ p: [layout.centre[0] + Math.cos(a) * o.rx * rad, layout.centre[1] + Math.sin(a) * o.ry * rad], kind: 'gathering', i: offset + k });
    }
  };
  ring(6, layout.inner, 0);
  ring(8, layout.outer, 6);
  for (const f of layout.fillers) sites.push({ p: f, kind: 'filler' });

  const board: P[] = [
    [0, 0],
    [w, 0],
    [w, h],
    [0, h],
  ];
  const cells = sites.map((s, i) => {
    let poly = board;
    sites.forEach((o, j) => {
      if (i !== j) poly = clipHalf(poly, s.p, o.p);
    });
    return poly;
  });

  // jagged seams, generated once per edge and shared by both shards
  const seams = new Map<string, P[]>();
  const onBorder = (p: P) => p[0] < 0.5 || p[1] < 0.5 || p[0] > w - 0.5 || p[1] > h - 0.5;
  const seam = (a: P, b: P): P[] => {
    const ka = key(a);
    const kb = key(b);
    const k = ka < kb ? `${ka}|${kb}` : `${kb}|${ka}`;
    let pts = seams.get(k);
    if (!pts) {
      const [p0, p1] = ka < kb ? [a, b] : [b, a];
      const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
      pts = [p0];
      if (!(onBorder(p0) && onBorder(p1)) && len > 4) {
        const n = Math.max(2, Math.ceil(len / 26));
        const nx = -(p1[1] - p0[1]) / len;
        const ny = (p1[0] - p0[0]) / len;
        const amp = Math.min(11, len * 0.05);
        for (let s = 1; s < n; s++) {
          const t = s / n;
          const off = (r() - 0.5) * 2 * amp * Math.sin(Math.PI * t) ** 0.4;
          pts.push([p0[0] + (p1[0] - p0[0]) * t + nx * off, p0[1] + (p1[1] - p0[1]) * t + ny * off]);
        }
      }
      pts.push(p1);
      seams.set(k, pts);
    }
    return ka < kb ? pts : [...pts].reverse();
  };

  return cells.map((poly, i) => {
    const pts: P[] = [];
    poly.forEach((p, j) => {
      const q = poly[(j + 1) % poly.length];
      const run = seam(p, q);
      pts.push(...run.slice(0, -1));
    });
    const d = 'M' + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L') + 'Z';
    // centroid of the convex cell, for labels and the lift direction
    let cx = 0;
    let cy = 0;
    poly.forEach((p) => {
      cx += p[0];
      cy += p[1];
    });
    cx /= poly.length;
    cy /= poly.length;
    const dx = cx - layout.centre[0];
    const dy = cy - layout.centre[1];
    const dl = Math.hypot(dx, dy) || 1;
    // the label goes at the point deepest inside the shard (and clear of the board's edges)
    const xs = poly.map((p) => p[0]);
    const ys = poly.map((p) => p[1]);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const edgeDist = (x: number, y: number) => {
      let m = Infinity;
      for (let j = 0; j < poly.length; j++) {
        const a = poly[j];
        const b = poly[(j + 1) % poly.length];
        const ex = b[0] - a[0];
        const ey = b[1] - a[1];
        const len = Math.hypot(ex, ey) || 1;
        // signed distance to the edge line; positive inside for this winding
        const dd = ((x - a[0]) * ey - (y - a[1]) * ex) / len;
        m = Math.min(m, Math.abs(dd));
      }
      const [sx, st, sb] = layout.safe;
      const frame = Math.min(x - sx, w - sx - x, (y - st) * 1.6, (h - sb - y) * 1.6);
      return Math.min(m, frame);
    };
    const inside = (x: number, y: number) => {
      let sign = 0;
      for (let j = 0; j < poly.length; j++) {
        const a = poly[j];
        const b = poly[(j + 1) % poly.length];
        const c = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]);
        if (c !== 0) {
          if (sign === 0) sign = Math.sign(c);
          else if (Math.sign(c) !== sign) return false;
        }
      }
      return true;
    };
    let lx = cx;
    let ly = cy;
    let lr = 0;
    for (let gx = 0; gx <= 28; gx++) {
      for (let gy = 0; gy <= 28; gy++) {
        const x = x0 + ((x1 - x0) * gx) / 28;
        const y = y0 + ((y1 - y0) * gy) / 28;
        if (!inside(x, y)) continue;
        // prefer wide, low-ish spots: labels are wider than tall
        const dist = edgeDist(x, y);
        if (dist > lr) {
          lr = dist;
          lx = x;
          ly = y;
        }
      }
    }
    return { ...sites[i], d, cx: lx, cy: ly, lr, ux: dx / dl, uy: dy / dl, shade: r() };
  });
}

function Board({ layout, collections, cls }: { layout: Layout; collections: CollectionMeta[]; cls: string }) {
  const shards = useMemo(() => build(layout, `cover:${layout.w}x${layout.h}`), [layout]);
  const { w, h } = layout;
  const id = cls;
  return (
    <svg className={`cover__board ${cls}`} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMid slice" role="group" aria-label="The cover of the codex, broken into fourteen shards; each opens a gathering">
      <defs>
        <pattern id={`${id}-gold`} patternUnits="userSpaceOnUse" width="420" height="420">
          <image href="textures/goldleaf.webp" width="420" height="420" preserveAspectRatio="xMidYMid slice" />
        </pattern>
        <pattern id={`${id}-lac`} patternUnits="userSpaceOnUse" width="700" height="700">
          <image href="textures/lacquer.webp" width="700" height="700" preserveAspectRatio="xMidYMid slice" />
        </pattern>
        <filter id={`${id}-wear`} x="-5%" y="-5%" width="110%" height="110%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        {shards.map((s, i) => (
          <clipPath id={`${id}-c${i}`} key={i}>
            <path d={s.d} />
          </clipPath>
        ))}
      </defs>
      <rect width={w} height={h} fill="var(--board-under)" />
      {shards.map((s, i) => {
        const fill = s.kind === 'title' ? '#191110' : `hsl(${7 + s.shade * 5} ${68 + s.shade * 8}% ${37 + s.shade * 6}%)`;
        const body = (
          <g className="shard__body">
            <path d={s.d} fill={fill} />
            <path d={s.d} fill={`url(#${id}-lac)`} opacity={s.kind === 'title' ? 0.35 : 0.5} style={{ mixBlendMode: 'multiply' }} />
            {/* worn lacquer: the black shows through near every edge */}
            <g clipPath={`url(#${id}-c${i})`}>
              <path d={s.d} fill="none" stroke="#120a08" strokeWidth={s.kind === 'title' ? 0 : 30} opacity={0.42} filter={`url(#${id}-wear)`} />
            </g>
            <path d={s.d} fill="none" stroke={`url(#${id}-gold)`} strokeWidth="5" strokeLinejoin="round" />
            <path d={s.d} fill="none" stroke="#fff1c4" strokeWidth="0.8" strokeLinejoin="round" opacity="0.45" />
          </g>
        );
        if (s.kind === 'gathering' && s.i !== undefined && collections[s.i]) {
          const c = collections[s.i];
          // fit the label to the room inside the shard
          const k = Math.max(layout.w < 1000 ? 0.72 : 0.62, Math.min(1.08, s.lr / 105));
          const nameSize = 25 * k;
          const words = c.title.split(' ');
          const est = c.title.length * nameSize * 0.62;
          let label = [c.title];
          if (est > s.lr * 2.5 && words.length > 1) {
            let best = 1;
            let bestDiff = Infinity;
            for (let cut = 1; cut < words.length; cut++) {
              const diff = Math.abs(words.slice(0, cut).join(' ').length - words.slice(cut).join(' ').length);
              if (diff < bestDiff) {
                bestDiff = diff;
                best = cut;
              }
            }
            label = [words.slice(0, best).join(' '), words.slice(best).join(' ')];
          }
          const numSize = 58 * k;
          return (
            <a
              key={i}
              href={`#${c.id}`}
              className="shard"
              aria-label={`Gathering ${c.numeral}: ${c.title}`}
              style={{ ['--dx' as string]: `${(s.ux * 14).toFixed(1)}px`, ['--dy' as string]: `${(s.uy * 14).toFixed(1)}px`, ['--i' as string]: s.i } as React.CSSProperties}
            >
              {body}
              <g className="shard__label" fill={`url(#${id}-gold)`}>
                <text x={s.cx} y={s.cy - 6 * k} textAnchor="middle" className="shard__num" style={{ fontSize: numSize }}>
                  {c.numeral}
                </text>
                {label.map((l, j) => (
                  <text key={j} x={s.cx} y={s.cy + (30 + j * 26) * k} textAnchor="middle" className="shard__name" style={{ fontSize: nameSize }}>
                    {l}
                  </text>
                ))}
                <rect x={s.cx - 3} y={s.cy - 64 * k} width="6" height="6" transform={`rotate(45 ${s.cx} ${s.cy - 61 * k})`} className="shard__lozenge" />
              </g>
            </a>
          );
        }
        if (s.kind === 'title') {
          return (
            <g key={i} className="shard shard--title">
              {body}
              <g fill={`url(#${id}-gold)`} textAnchor="middle">
                <text x={s.cx} y={s.cy - layout.title.size * 0.62} className="cover__kicker" style={{ fontSize: layout.title.size * 0.215 }}>
                  The Vey Codex
                </text>
                <text x={s.cx} y={s.cy + layout.title.size * 0.28} className="cover__title" style={{ fontSize: layout.title.size }}>
                  Eskar
                </text>
                <text x={s.cx} y={s.cy + layout.title.size * 0.62} className="cover__sub" style={{ fontSize: layout.title.size * 0.24 }}>
                  or, the Gilded Wound
                </text>
              </g>
            </g>
          );
        }
        return (
          <g key={i} className="shard shard--filler">
            {body}
          </g>
        );
      })}
    </svg>
  );
}

export function Cover() {
  const codex = useCodex();
  return (
    <section className="cover" aria-labelledby="cover-title">
      <h1 id="cover-title" className="visually-hidden">
        Eskar, or the Gilded Wound: the Vey Codex
      </h1>
      <Board layout={LANDSCAPE} collections={codex.collections} cls="cover__land" />
      <Board layout={PORTRAIT} collections={codex.collections} cls="cover__port" />
      <p className="cover__hint">
        <span className="sc">Tessara · MCCCXII</span> Each shard is a gathering: choose one to open it, or turn the board to read from the beginning.
      </p>
    </section>
  );
}

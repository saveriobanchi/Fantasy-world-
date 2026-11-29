/**
 * The world map, drawn procedurally from canon: a fractal coastline around
 * fixed control points, the Gash as a seeded tear of gold, the Pale creeping
 * over the north, and the lantern line beaded with one mark per hundred
 * lanterns (lit or dark, from the 1312 count). Region markers come from the
 * `coords` of region entries, so new places appear on the map automatically.
 */
import React, { useMemo, useId } from 'react';
import { rng, type Rng } from '../lib/rng';
import { crack, toPath, type Pt } from '../art/crack';
import { useCodex, entriesOf, str } from '../lib/codex';
import type { Entry } from '../lib/codex-types';

const W = 1000;
const H = 700;

const COAST: Pt[] = [
  [150, -30], [860, -30], [850, 70], [876, 140], [850, 210], [872, 280], [846, 345], [866, 410], [822, 470], [838, 532],
  [792, 590], [722, 642], [632, 674], [522, 670], [420, 652], [338, 612], [276, 562], [226, 502], [192, 456], [208, 416],
  [162, 388], [178, 342], [140, 302], [166, 256], [130, 212], [156, 162], [118, 100], [140, 40],
];

const ISLANDS: Pt[][] = [
  // Tsugane main island
  [[888, 268], [916, 260], [936, 288], [946, 330], [932, 376], [914, 412], [893, 396], [884, 352], [878, 310]],
  [[948, 236], [962, 240], [966, 256], [952, 262]],
  [[862, 424], [880, 420], [884, 440], [866, 446]],
  [[952, 398], [964, 402], [960, 418], [948, 414]],
  [[962, 296], [972, 300], [968, 312], [958, 308]],
  // Drowned Reach archipelago
  [[96, 340], [122, 334], [130, 356], [108, 368], [90, 360]],
  [[70, 392], [96, 386], [104, 410], [80, 418]],
  [[118, 436], [140, 430], [150, 452], [126, 460]],
  [[52, 448], [66, 444], [72, 462], [56, 466]],
  [[132, 380], [146, 378], [150, 392], [136, 396]],
];

const GASH: Pt[] = [
  [262, 184], [322, 246], [392, 300], [458, 350], [528, 398], [598, 444], [668, 494], [718, 548], [742, 586],
];

function fractal(r: Rng, pts: Pt[], levels: number, rough: number, closed = true): Pt[] {
  let cur = pts;
  for (let l = 0; l < levels; l++) {
    const next: Pt[] = [];
    const n = closed ? cur.length : cur.length - 1;
    for (let i = 0; i < n; i++) {
      const a = cur[i];
      const b = cur[(i + 1) % cur.length];
      next.push(a);
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const len = Math.hypot(dx, dy);
      const off = (r() - 0.5) * len * rough;
      next.push([(a[0] + b[0]) / 2 + (-dy / len) * off, (a[1] + b[1]) / 2 + (dx / len) * off]);
    }
    if (!closed) next.push(cur[cur.length - 1]);
    cur = next;
  }
  return cur;
}

const poly = (pts: Pt[]) => 'M' + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L') + 'Z';

function inPoly(p: Pt, vs: Pt[]): boolean {
  let inside = false;
  for (let i = 0, j = vs.length - 1; i < vs.length; j = i++) {
    const [xi, yi] = vs[i];
    const [xj, yj] = vs[j];
    if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function scatter(r: Rng, n: number, box: [number, number, number, number], land: Pt[], avoid?: (p: Pt) => boolean): Pt[] {
  const out: Pt[] = [];
  let guard = 0;
  while (out.length < n && guard++ < n * 30) {
    const p: Pt = [box[0] + r() * (box[2] - box[0]), box[1] + r() * (box[3] - box[1])];
    if (inPoly(p, land) && !(avoid && avoid(p))) out.push(p);
  }
  return out;
}

function distToPolyline(p: Pt, line: Pt[]): number {
  let best = Infinity;
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1];
    const b = line[i];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)));
    best = Math.min(best, Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy)));
  }
  return best;
}

export interface MapProps {
  mini?: boolean;
  selected?: string;
  onSelect?: (slug: string) => void;
}

export function WorldMap({ mini = false, selected, onSelect }: MapProps) {
  const uid = useId().replace(/:/g, '');
  const codex = useCodex();
  const regions = entriesOf(codex, 'regions').filter((e) => Array.isArray(e.data.coords));

  const g = useMemo(() => {
    const r = rng('eskar-map-v1');
    const land = fractal(r, COAST, 5, 0.32);
    const islands = ISLANDS.map((is) => fractal(r, is, 3, 0.35));
    const gashLine = fractal(r, GASH, 4, 0.22, false);
    // gash as a tapering polygon
    const left: Pt[] = [];
    const right: Pt[] = [];
    gashLine.forEach((p, i) => {
      const t = i / (gashLine.length - 1);
      const a = gashLine[Math.max(0, i - 1)];
      const b = gashLine[Math.min(gashLine.length - 1, i + 1)];
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const len = Math.hypot(dx, dy) || 1;
      const w = (1.5 + 10 * Math.pow(Math.sin(Math.PI * t), 0.75)) * (0.75 + r() * 0.5);
      left.push([p[0] + (-dy / len) * w, p[1] + (dx / len) * w]);
      right.push([p[0] - (-dy / len) * w, p[1] - (dx / len) * w]);
    });
    const gashPoly = [...left, ...right.reverse()];
    // side cracks off the gash
    const side = [] as { d: string; w: number }[];
    for (let i = 4; i < gashLine.length - 4; i += 3 + Math.floor(r() * 4)) {
      const p = gashLine[i];
      const ang = Math.atan2(GASH[GASH.length - 1][1] - GASH[0][1], GASH[GASH.length - 1][0] - GASH[0][0]) + (r() < 0.5 ? -1 : 1) * (0.7 + r() * 0.8);
      const len = 18 + r() * 46;
      for (const l of crack(r, p, [p[0] + Math.cos(ang) * len, p[1] + Math.sin(ang) * len], { segments: 6, jitter: 0.6, depth: 1, branchChance: 0.3, width: 1.1 })) {
        side.push({ d: toPath(l.pts), w: l.w });
      }
    }
    // the Pale's southern edge
    const paleEdge = fractal(
      r,
      [[-20, 92], [180, 84], [330, 98], [480, 88], [640, 100], [800, 86], [1020, 96]],
      5,
      0.18,
      false,
    );
    const palePoly = [[-20, -20] as Pt, ...paleEdge, [1020, -20] as Pt];
    // lantern line: 100 beads, 31 lit (one bead per hundred lanterns)
    const beads: { p: Pt; lit: boolean }[] = [];
    const litSet = new Set<number>();
    const lr = rng('lantern-count-1312');
    while (litSet.size < 31) {
      // cluster around Vigil (bead ~46)
      const c = Math.round(46 + (lr() - 0.5) * 2 * (lr() < 0.6 ? 18 : 50));
      if (c >= 0 && c < 100) litSet.add(c);
    }
    for (let i = 0; i < 100; i++) {
      const t = i / 99;
      const x = 190 + t * 650;
      const y = 112 + Math.sin(t * Math.PI * 2.2) * 5 + t * 4;
      beads.push({ p: [x, y], lit: litSet.has(i) });
    }
    // rivers through Aurel and the Riven Fields
    const rivers = [
      crack(r, [236, 300], [420, 520], { segments: 12, jitter: 0.6, depth: 1, branchChance: 0.25, width: 1 }),
      crack(r, [470, 380], [430, 520], { segments: 8, jitter: 0.6, depth: 0, width: 0.9 }),
      crack(r, [760, 300], [820, 470], { segments: 9, jitter: 0.6, depth: 0, width: 0.9 }),
    ].flat();

    const nearGash = (p: Pt) => distToPolyline(p, gashLine) < 26;
    const trees = scatter(r, 120, [140, 150, 300, 290], land, nearGash);
    const pines = scatter(r, 70, [180, 118, 840, 175], land, (p) => p[1] < 116 || nearGash(p));
    const peaks = scatter(r, 34, [580, 120, 730, 215], land, nearGash);
    const grass = scatter(r, 90, [610, 240, 840, 440], land, nearGash);
    const sand = scatter(r, 260, [420, 548, 800, 672], land, nearGash);
    const fields = scatter(r, 40, [420, 430, 540, 510], land, nearGash);
    return { land, islands, gashLine, gashPoly, side, palePoly, paleEdge, beads, rivers, trees, pines, peaks, grass, sand, fields };
  }, []);

  const labelFor = (e: Entry) => {
    const [x, y] = e.data.coords as [number, number];
    const kind = str(e.data.kind);
    const city = kind === 'city' || kind === 'ruin';
    return { x, y, city, kind };
  };

  return (
    <svg className={`worldmap ${mini ? 'worldmap--mini' : ''}`} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Map of Eskar: the continent, the Gash, the Pale in the north and the lantern line">
      <defs>
        <pattern id={`sea${uid}`} width="18" height="9" patternUnits="userSpaceOnUse">
          <path d="M0 6 Q4.5 3 9 6 T18 6" fill="none" stroke="var(--rule)" strokeWidth="0.7" />
        </pattern>
        <pattern id={`tess${uid}`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(12)">
          <rect x="0.6" y="0.6" width="5.8" height="5.8" fill="none" stroke="var(--rule-2)" strokeWidth="0.5" />
        </pattern>
        <linearGradient id={`gash${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff0b8" />
          <stop offset="0.5" stopColor="#f2c25a" />
          <stop offset="1" stopColor="#b7811f" />
        </linearGradient>
        <linearGradient id={`pale${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--pale)" stopOpacity="0.85" />
          <stop offset="0.8" stopColor="var(--pale)" stopOpacity="0.45" />
          <stop offset="1" stopColor="var(--pale)" stopOpacity="0.15" />
        </linearGradient>
        <filter id={`glow${uid}`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id={`mottle${uid}`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.008 0.05" numOctaves="3" seed="11" />
          <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -2.2 1.35" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
        <clipPath id={`land${uid}`}>
          <path d={poly(g.land)} />
        </clipPath>
        <radialGradient id={`vign${uid}`} cx="0.5" cy="0.5" r="0.75">
          <stop offset="0.65" stopColor="transparent" />
          <stop offset="1" stopColor="var(--ground)" stopOpacity="0.8" />
        </radialGradient>
      </defs>

      <rect width={W} height={H} fill="var(--ground)" />
      <rect width={W} height={H} fill={`url(#sea${uid})`} opacity="0.7" />

      {/* coast halo + land */}
      <path d={poly(g.land)} fill="none" stroke="var(--rule-2)" strokeWidth="7" opacity="0.35" />
      {g.islands.map((is, i) => (
        <path key={i} d={poly(is)} fill="var(--ground-3)" stroke="var(--ink-3)" strokeWidth="0.9" />
      ))}
      <path d={poly(g.land)} fill="var(--ground-3)" stroke="var(--ink-3)" strokeWidth="1.1" />

      <g clipPath={`url(#land${uid})`}>
        {/* Aurel as mosaic */}
        <ellipse cx="318" cy="352" rx="108" ry="74" fill={`url(#tess${uid})`} opacity="0.9" />
        {/* terrain */}
        <g stroke="color-mix(in oklab, #54C474 var(--asp-mix), var(--ink))" strokeWidth="0.9" fill="none" opacity="0.55">
          {g.trees.map((p, i) => (
            <g key={i}>
              <line x1={p[0]} y1={p[1]} x2={p[0]} y2={p[1] + 5} />
              <circle cx={p[0]} cy={p[1] - 1.5} r="2.2" />
            </g>
          ))}
        </g>
        <g stroke="var(--ink-3)" strokeWidth="0.8" fill="none" opacity="0.6">
          {g.pines.map((p, i) => (
            <path key={i} d={`M${p[0] - 2.6} ${p[1] + 3} L${p[0]} ${p[1] - 4} L${p[0] + 2.6} ${p[1] + 3}`} />
          ))}
        </g>
        <g stroke="var(--ink-2)" strokeWidth="1" fill="none" opacity="0.75">
          {g.peaks.map((p, i) => (
            <path key={i} d={`M${p[0] - 7} ${p[1] + 5} L${p[0] - 1} ${p[1] - 6} L${p[0] + 2} ${p[1] - 1} L${p[0] + 4} ${p[1] - 3} L${p[0] + 8} ${p[1] + 5}`} />
          ))}
        </g>
        <circle cx="664" cy="160" r="3.4" fill="var(--seal)" opacity="0.85" />
        <g stroke="color-mix(in oklab, #3FC2A7 var(--asp-mix), var(--ink))" strokeWidth="0.8" opacity="0.5">
          {g.grass.map((p, i) => (
            <path key={i} d={`M${p[0]} ${p[1]} l2 -5 M${p[0] + 3} ${p[1]} l1.5 -4`} />
          ))}
        </g>
        <g fill="color-mix(in oklab, #D3A266 var(--asp-mix), var(--ink))" opacity="0.55">
          {g.sand.map((p, i) => (
            <circle key={i} cx={p[0]} cy={p[1]} r={i % 7 === 0 ? 1.2 : 0.7} />
          ))}
        </g>
        <g stroke="var(--ink-3)" strokeWidth="0.7" opacity="0.5">
          {g.fields.map((p, i) => (
            <path key={i} d={`M${p[0] - 4} ${p[1]} h8 M${p[0] - 3} ${p[1] + 3} h6`} />
          ))}
        </g>
        <g fill="none" stroke="color-mix(in oklab, #5D7FE0 var(--asp-mix), var(--ink))" opacity="0.55" strokeLinecap="round">
          {g.rivers.map((l, i) => (
            <path key={i} d={toPath(l.pts)} strokeWidth={l.w} />
          ))}
        </g>
      </g>

      {/* the Gash */}
      <g filter={`url(#glow${uid})`}>
        <path d={poly(g.gashPoly)} fill={`url(#gash${uid})`} />
        <g fill="none" stroke={`url(#gash${uid})`} strokeLinecap="round">
          {g.side.map((s, i) => (
            <path key={i} d={s.d} strokeWidth={s.w} />
          ))}
        </g>
      </g>
      <path d={toPath(g.gashLine)} fill="none" stroke="#fff6d8" strokeWidth="1.1" opacity="0.8" />

      {/* the Pale */}
      <path d={poly(g.palePoly)} fill={`url(#pale${uid})`} />
      <path d={poly(g.palePoly)} fill="var(--pale)" filter={`url(#mottle${uid})`} opacity="0.35" />
      <path d={toPath(g.paleEdge)} fill="none" stroke="var(--pale)" strokeWidth="1" strokeDasharray="2 4" opacity="0.8" />

      {/* lantern line */}
      <g>
        {g.beads.map((b, i) =>
          b.lit ? (
            <circle key={i} cx={b.p[0]} cy={b.p[1]} r={mini ? 2.6 : 2.3} fill="#ffd27a" filter={mini ? undefined : `url(#glow${uid})`} />
          ) : (
            <circle key={i} cx={b.p[0]} cy={b.p[1]} r="1.7" fill="none" stroke="var(--ink-3)" strokeWidth="0.7" />
          ),
        )}
      </g>

      <rect width={W} height={H} fill={`url(#vign${uid})`} pointerEvents="none" />

      {!mini ? (
        <>
          <path id={`gashpath${uid}`} d={toPath(GASH.map(([x, y]) => [x - 10, y - 16]))} fill="none" />
          <text className="map-label map-label--gash">
            <textPath href={`#gashpath${uid}`} startOffset="22%">
              THE OPEN VEIN
            </textPath>
          </text>
          <text x="500" y="46" textAnchor="middle" className="map-label map-label--pale">
            THE CICATRIX
          </text>
          <text x="500" y="64" textAnchor="middle" className="map-note">
            Here the wound has healed. Nothing here has a name.
          </text>
          {regions.map((e) => {
            const L = labelFor(e);
            if (e.slug === 'the-cicatrix' || e.slug === 'the-open-vein') return null;
            const active = selected === e.slug;
            return (
              <g
                key={e.slug}
                className={`map-place ${L.city ? 'map-place--city' : 'map-place--realm'} ${active ? 'is-active' : ''}`}
                role="button"
                tabIndex={0}
                aria-label={`${e.title}${active ? ' (selected)' : ''}`}
                aria-pressed={active}
                onClick={() => onSelect?.(e.slug)}
                onKeyDown={(ev) => {
                  if (ev.key === 'Enter' || ev.key === ' ') {
                    ev.preventDefault();
                    onSelect?.(e.slug);
                  }
                }}
              >
                <circle cx={L.x} cy={L.y} r={L.city ? 16 : 30} fill="transparent" />
                {L.city ? (
                  <>
                    <circle cx={L.x} cy={L.y} r={active ? 5.5 : 4} className="map-dot" />
                    <text x={L.x + 8} y={L.y + 4} className="map-city">
                      {e.title.split(',')[0]}
                    </text>
                  </>
                ) : (
                  <text x={L.x} y={L.y} textAnchor="middle" className="map-label">
                    {e.title.replace(/^The /, '').toUpperCase()}
                  </text>
                )}
              </g>
            );
          })}
          {/* compass & scale */}
          <g transform="translate(70 620)" className="map-compass" aria-hidden="true">
            <path d="M0 -26 L5 -5 L26 0 L5 5 L0 26 L-5 5 L-26 0 L-5 -5Z" fill="none" stroke="var(--ink-3)" strokeWidth="0.9" />
            <path d="M0 -26 L5 -5 L0 0Z M0 26 L-5 5 L0 0Z" fill="var(--gold)" />
            <text y="-32" textAnchor="middle" className="map-note">
              N
            </text>
          </g>
          <g transform="translate(130 640)" aria-hidden="true">
            <path d="M0 0 H176 M0 -4 V4 M88 -3 V3 M176 -4 V4" stroke="var(--ink-3)" strokeWidth="1" />
            <text x="0" y="-9" className="map-note">
              0
            </text>
            <text x="176" y="-9" textAnchor="end" className="map-note">
              100 leagues
            </text>
          </g>
          <g transform="translate(700 650)" aria-hidden="true">
            <circle cx="0" cy="-4" r="3" fill="#ffd27a" />
            <circle cx="12" cy="-4" r="2" fill="none" stroke="var(--ink-3)" strokeWidth="0.8" />
            <text x="22" y="0" className="map-note">
              each bead, a hundred lanterns — 31 still lit
            </text>
          </g>
        </>
      ) : null}
    </svg>
  );
}

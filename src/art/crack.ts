/**
 * Kintsugi crack generator. A crack is a jittered polyline that wanders toward
 * its target and throws off thinner branches, like crazing in a glaze.
 */
import type { Rng } from '../lib/rng';

export type Pt = [number, number];
export interface CrackLine {
  pts: Pt[];
  w: number;
  depth: number;
}

export interface CrackOpts {
  segments?: number;
  jitter?: number;
  branchChance?: number;
  branchLen?: number;
  depth?: number;
  width?: number;
}

export function crack(r: Rng, from: Pt, to: Pt, o: CrackOpts = {}, out: CrackLine[] = [], level = 0): CrackLine[] {
  const segments = o.segments ?? 14;
  const jitter = o.jitter ?? 0.35;
  const branchChance = o.branchChance ?? 0.22;
  const branchLen = o.branchLen ?? 0.35;
  const depth = o.depth ?? 2;
  const width = o.width ?? 2;

  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const seg = len / segments;

  const pts: Pt[] = [from];
  let drift = 0;
  for (let i = 1; i < segments; i++) {
    const t = i / segments;
    drift = drift * 0.55 + (r() - 0.5) * 2 * jitter * seg;
    // occasional sharp kink, the signature of a real crack
    const kink = r() < 0.12 ? (r() - 0.5) * jitter * seg * 3 : 0;
    const off = drift + kink;
    pts.push([from[0] + dx * t + nx * off, from[1] + dy * t + ny * off]);
  }
  pts.push(to);
  out.push({ pts, w: width, depth: level });

  if (level < depth) {
    for (let i = 2; i < pts.length - 2; i++) {
      if (r() > branchChance) continue;
      const p = pts[i];
      const side = r() < 0.5 ? -1 : 1;
      const ang = Math.atan2(dy, dx) + side * (0.45 + r() * 0.75);
      const bl = len * branchLen * (0.35 + r() * 0.65);
      const end: Pt = [p[0] + Math.cos(ang) * bl, p[1] + Math.sin(ang) * bl];
      crack(
        r,
        p,
        end,
        { ...o, segments: Math.max(4, Math.round(segments * 0.5)), width: width * 0.55, branchChance: branchChance * 0.7 },
        out,
        level + 1,
      );
    }
  }
  return out;
}

export function toPath(pts: Pt[]): string {
  return pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
}

export function pathLength(pts: Pt[]): number {
  let l = 0;
  for (let i = 1; i < pts.length; i++) l += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return l;
}

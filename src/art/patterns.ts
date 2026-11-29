/**
 * Traditional Japanese repeat patterns, drawn as SVG tiles and returned as CSS
 * background values in any colour. Each aspect wears one (see lib/worlds).
 *   seigaiha  blue-sea waves        asanoha  hemp-leaf star     kikko  tortoise-shell hexagons
 *   shippo    seven-treasure rings  uroko    dragon scales      yagasuri  arrow fletching
 *   ichimatsu chequer               same     shark-skin dots
 */
const enc = (svg: string) => `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;

function seigaiha(c: string, s = 40) {
  const h = s / 2;
  const rings = (cx: number, cy: number) =>
    [1, 0.75, 0.5, 0.25].map((k) => `<circle cx="${cx}" cy="${cy}" r="${(h * k).toFixed(2)}"/>`).join('');
  return `<svg xmlns='http://www.w3.org/2000/svg' width='${s}' height='${h}'><g fill='none' stroke='${c}' stroke-width='1'>${rings(0, h)}${rings(s, h)}${rings(h, h * 1.5)}${rings(h, -h * 0.5)}${rings(0, 0)}${rings(s, 0)}</g></svg>`;
}

function asanoha(c: string, s = 36) {
  const H = s * Math.sqrt(3);
  const pts: [number, number][] = [];
  const lines: string[] = [];
  // triangle lattice over a 2x tile, lines from each vertex to each triangle's centroid
  for (let row = -1; row <= 2; row++) {
    for (let col = -1; col <= 2; col++) {
      const x = col * s + (row % 2 ? s / 2 : 0);
      const y = row * (H / 2);
      pts.push([x, y]);
      const tri = [
        [[x, y], [x + s, y], [x + s / 2, y + H / 2]],
        [[x + s, y], [x + s / 2, y + H / 2], [x + s * 1.5, y + H / 2]],
      ];
      for (const t of tri) {
        const cx = (t[0][0] + t[1][0] + t[2][0]) / 3;
        const cy = (t[0][1] + t[1][1] + t[2][1]) / 3;
        for (const v of t) lines.push(`M${v[0].toFixed(1)} ${v[1].toFixed(1)}L${cx.toFixed(1)} ${cy.toFixed(1)}`);
        lines.push(`M${t[0][0]} ${t[0][1]}L${t[1][0]} ${t[1][1]}L${t[2][0]} ${t[2][1]}Z`);
      }
    }
  }
  return `<svg xmlns='http://www.w3.org/2000/svg' width='${s}' height='${H.toFixed(1)}'><path d='${lines.join('')}' fill='none' stroke='${c}' stroke-width='0.8'/></svg>`;
}

function kikko(c: string, r = 16) {
  const w = r * Math.sqrt(3);
  const hex = (cx: number, cy: number, rr: number) =>
    Array.from({ length: 6 }, (_, i) => {
      const a = (Math.PI / 3) * i + Math.PI / 6;
      return `${i ? 'L' : 'M'}${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)}`;
    }).join('') + 'Z';
  const cells = [
    [0, 0], [w, 0], [w / 2, r * 1.5], [0, r * 3], [w, r * 3], [-w / 2, r * 1.5], [w * 1.5, r * 1.5],
  ];
  const d = cells.map(([x, y]) => hex(x, y, r) + hex(x, y, r * 0.62)).join('');
  return `<svg xmlns='http://www.w3.org/2000/svg' width='${w.toFixed(1)}' height='${r * 3}'><path d='${d}' fill='none' stroke='${c}' stroke-width='0.9'/></svg>`;
}

function shippo(c: string, s = 32) {
  const r = s / 2;
  const circ = [[0, 0], [s, 0], [0, s], [s, s], [r, r]].map(([x, y]) => `<circle cx='${x}' cy='${y}' r='${r}'/>`).join('');
  return `<svg xmlns='http://www.w3.org/2000/svg' width='${s}' height='${s}'><g fill='none' stroke='${c}' stroke-width='0.9'>${circ}</g></svg>`;
}

function uroko(c: string, s = 28) {
  const h = s * 0.86;
  return `<svg xmlns='http://www.w3.org/2000/svg' width='${s}' height='${(h * 2).toFixed(1)}'><g fill='${c}'><path d='M0 ${h}L${s / 2} 0L${s} ${h}Z'/><path d='M${-s / 2} ${h * 2}L0 ${h}L${s / 2} ${h * 2}Z M${s / 2} ${h * 2}L${s} ${h}L${s * 1.5} ${h * 2}Z'/></g></svg>`;
}

function yagasuri(c: string, s = 24) {
  const h = s * 1.6;
  return `<svg xmlns='http://www.w3.org/2000/svg' width='${s * 2}' height='${h}'><g fill='${c}'><path d='M0 0L${s / 2} ${h * 0.25}L${s} 0V${h * 0.5}L${s / 2} ${h * 0.75}L0 ${h * 0.5}Z'/><path d='M${s} ${h * 0.5}L${s * 1.5} ${h * 0.75}L${s * 2} ${h * 0.5}V${h}L${s * 1.5} ${h * 1.25}L${s} ${h}Z' opacity='.55'/><path d='M${s} ${-h * 0.5}L${s * 1.5} ${-h * 0.25}L${s * 2} ${-h * 0.5}V0L${s * 1.5} ${h * 0.25}L${s} 0Z' opacity='.55'/></g></svg>`;
}

function ichimatsu(c: string, s = 18) {
  return `<svg xmlns='http://www.w3.org/2000/svg' width='${s * 2}' height='${s * 2}'><g fill='${c}'><rect width='${s}' height='${s}'/><rect x='${s}' y='${s}' width='${s}' height='${s}'/></g></svg>`;
}

function same(c: string, s = 26) {
  const dots: string[] = [];
  for (const [cx, cy] of [[0, s], [s, s], [s / 2, s / 2], [s / 2, s * 1.5]]) {
    for (let k = 1; k <= 3; k++) {
      const rr = (s / 2) * (k / 3);
      for (let i = 0; i < 6 + k * 4; i++) {
        const a = Math.PI + (Math.PI * i) / (5 + k * 4);
        dots.push(`<circle cx='${(cx + Math.cos(a) * rr).toFixed(1)}' cy='${(cy + Math.sin(a) * rr).toFixed(1)}' r='0.9'/>`);
      }
    }
  }
  return `<svg xmlns='http://www.w3.org/2000/svg' width='${s}' height='${s}'><g fill='${c}'>${dots.join('')}</g></svg>`;
}

const MAKERS: Record<string, (c: string) => string> = { seigaiha, asanoha, kikko, shippo, uroko, yagasuri, ichimatsu, same };
const cache = new Map<string, string>();

export function pattern(name: string, color: string): string {
  const key = `${name}|${color}`;
  if (!cache.has(key)) {
    const make = MAKERS[name] ?? MAKERS.seigaiha;
    cache.set(key, enc(make(color)));
  }
  return cache.get(key)!;
}

export const PATTERN_NAMES = Object.keys(MAKERS);

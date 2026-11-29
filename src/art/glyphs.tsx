/**
 * The iconography of Eskar. Every glyph is drawn on a 24×24 grid with a single
 * stroke weight, so aspects, hands and collections read as one family.
 */
import React from 'react';

const spiral = (() => {
  const pts: string[] = [];
  for (let i = 0; i <= 60; i++) {
    const t = (i / 60) * Math.PI * 3.4;
    const r = 0.9 + t * 0.78;
    pts.push(`${(12 + Math.cos(t) * r).toFixed(2)} ${(12 + Math.sin(t) * r).toFixed(2)}`);
  }
  return 'M' + pts.join(' L');
})();

const arc = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const p = (a: number) => `${(cx + Math.cos((a * Math.PI) / 180) * r).toFixed(2)} ${(cy + Math.sin((a * Math.PI) / 180) * r).toFixed(2)}`;
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
  return `M${p(a0)} A${r} ${r} 0 ${large} 1 ${p(a1)}`;
};

const rays = (n: number, r0: number, r1: number, off = 0) =>
  Array.from({ length: n }, (_, i) => {
    const a = ((i / n) * 360 + off) * (Math.PI / 180);
    return `M${(12 + Math.cos(a) * r0).toFixed(2)} ${(12 + Math.sin(a) * r0).toFixed(2)} L${(12 + Math.cos(a) * r1).toFixed(2)} ${(12 + Math.sin(a) * r1).toFixed(2)}`;
  }).join(' ');

/** path data (stroked) + optional filled dots */
interface G {
  d: string;
  dots?: [number, number, number][];
}

export const ASPECT_GLYPHS: Record<string, G> = {
  gleam: { d: `M16 12a4 4 0 1 1-8 0a4 4 0 1 1 8 0 ${rays(8, 6.4, 9.6, 22.5)}` },
  gloam: { d: 'M15.5 4.6a7.6 7.6 0 1 0 0 14.8a6 6 0 0 1 0-14.8Z' },
  flame: { d: 'M5 18L12 5l7 13 M9 18l3-5.5 3 5.5' },
  frost: { d: `${rays(6, 0, 9)} M12 5.5l-1.8-1.8M12 5.5l1.8-1.8M12 18.5l-1.8 1.8M12 18.5l1.8 1.8` },
  tempest: { d: spiral },
  torpor: { d: 'M4.5 7.5h15M4.5 12h15M4.5 16.5h15M12 4v16' },
  bone: { d: 'M6 6h12v12H6Z M6 12h12 M12 6v12' },
  brine: { d: 'M3.5 8c2.1-2 4.2-2 6.3 0s4.2 2 6.3 0 2.8-1.4 4.4-0.6 M3.5 12.5c2.1-2 4.2-2 6.3 0s4.2 2 6.3 0 2.8-1.4 4.4-0.6 M3.5 17c2.1-2 4.2-2 6.3 0s4.2 2 6.3 0 2.8-1.4 4.4-0.6' },
  heft: { d: 'M5.5 6.5h13L12 16.5Z', dots: [[12, 19.6, 1.4]] },
  hollow: { d: arc(12, 12, 7.5, 35, 325), dots: [[12, 12, 1.3]] },
  echo: { d: `${arc(17, 12, 3.2, 125, 235)} ${arc(17, 12, 6.6, 135, 225)} ${arc(17, 12, 10, 142, 218)}` },
  omen: { d: `${arc(7, 12, 3.2, -55, 55)} ${arc(7, 12, 6.6, -45, 45)} ${arc(7, 12, 10, -38, 38)}` },
  root: { d: 'M12 20.5V9 M12 13.5L6.5 7 M12 11.5l5.5-6 M12 17l-3 3.5 M12 17l3 3.5' },
  rot: { d: 'M12 3.5V15 M12 10.5L6.5 17 M12 12.5l5.5 6 M12 7L9 3.5 M12 7l3-3.5' },
  marrow: { d: 'M12 3.5v17', dots: [[12, 6, 1.8], [12, 10, 1.8], [12, 14, 1.8], [12, 18, 1.8]] },
  mirror: { d: `${arc(16, 12, 7, 125, 235)} ${arc(8, 12, 7, -55, 55)} M12 4v16` },
  verity: { d: 'M3 12c3.6-5.2 14.4-5.2 18 0c-3.6 5.2-14.4 5.2-18 0Z M14.6 12a2.6 2.6 0 1 1-5.2 0a2.6 2.6 0 1 1 5.2 0' },
  veil: { d: 'M17 12a5 5 0 1 1-10 0a5 5 0 1 1 10 0 M3 9.5c3-1.6 6-1.6 9 0s6 1.6 9 0 M3 14.5c3-1.6 6-1.6 9 0s6 1.6 9 0' },
  seam: { d: 'M3 12h18 M6 9l2 6 M10 9l2 6 M14 9l2 6 M18 9l2 6' },
  sunder: { d: 'M7 20l3.2-6.4-1.6-.8L12.4 4 M14.4 20l2.4-5.2-1.4-.6L18 8' },
};

export const HAND_GLYPHS: Record<string, G> = {
  kindle: { d: 'M19 12a7 7 0 1 1-14 0a7 7 0 1 1 14 0 M12 8.5c1.8 1.7 1.8 5.3 0 7c-1.8-1.7-1.8-5.3 0-7Z' },
  loose: { d: 'M4 12h14 M13 6.5L18.5 12 13 17.5 M4 8.5l2.5 3.5L4 15.5' },
  bend: { d: 'M5 17c0-6.5 3-10 9.5-10 M11.5 3.8L15 7l-3.5 3.2 M19 9v10' },
  forge: { d: 'M4 8h14l-2 4H8l2 3v3h6v-3l2-3', dots: [[19.5, 5.5, 1.2]] },
  ward: { d: 'M12 3.5l7.5 3v5.2c0 4.3-3.2 7.4-7.5 8.8c-4.3-1.4-7.5-4.5-7.5-8.8V6.5Z M12 8v8' },
  etch: { d: 'M3.5 16l3.4-7 3.4 7 3.4-7 3.4 7 3.4-7 M3.5 19.5h17' },
};

export const COLLECTION_GLYPHS: Record<string, G> = {
  lore: { d: 'M12 6.5C9.5 5 6.5 4.6 3.5 5v13c3-.4 6 0 8.5 1.5 2.5-1.5 5.5-1.9 8.5-1.5V5c-3-.4-6 0-8.5 1.5Zm0 0V19.5' },
  veins: { d: 'M12 3v6l-4 4 1.5 3L7 21 M12 9l4 3-1 4 3 5 M8 13H4' },
  aspects: { d: 'M12 3l9 9-9 9-9-9Z M12 8l4 4-4 4-4-4Z' },
  hands: { d: 'M7 13V6.5a1.5 1.5 0 0 1 3 0V12 M10 11V4.5a1.5 1.5 0 0 1 3 0V12 M13 11.5V6a1.5 1.5 0 0 1 3 0v7 M16 10a1.5 1.5 0 0 1 3 0v4c0 4-2.8 6.5-6.5 6.5S7 18 5.5 15.5L4 13a1.5 1.5 0 0 1 2.6-1.5L7 12.5' },
  concords: { d: 'M15 12a5.5 5.5 0 1 1-11 0a5.5 5.5 0 1 1 11 0 M20 12a5.5 5.5 0 1 1-11 0a5.5 5.5 0 1 1 11 0' },
  techniques: { d: 'M12 3l2.3 6.1L21 9.5l-5.2 4.1L17.6 20 12 16.4 6.4 20l1.8-6.4L3 9.5l6.7-.4Z' },
  characters: { d: 'M15.5 8a3.5 3.5 0 1 1-7 0a3.5 3.5 0 1 1 7 0 M4.5 20.5c.8-4.2 3.8-6.5 7.5-6.5s6.7 2.3 7.5 6.5' },
  regions: { d: 'M2.5 19.5L9 8l3.5 6 2.5-4 6.5 9.5Z M7.5 10.6L9 12l1.4-1.4' },
  factions: { d: 'M6 21V3.5 M6 4.5h12l-3 4 3 4H6' },
  peoples: { d: 'M10 6.5a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0 M19 6.5a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0 M14.5 13.5a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0 M3 14c.5-2 2-3 4.5-3 M21 14c-.5-2-2-3-4.5-3 M7 21c.4-2.4 2.4-4 5-4s4.6 1.6 5 4' },
  creatures: { d: 'M2.5 12c3.5-5.6 15.5-5.6 19 0c-3.5 5.6-15.5 5.6-19 0Z M12 8.2c1 1.2 1 6.4 0 7.6c-1-1.2-1-6.4 0-7.6Z' },
  artifacts: { d: 'M8.5 3.5h7 M9.5 3.5v3C6 8 4.5 10.5 4.5 13.5c0 4 3.4 7 7.5 7s7.5-3 7.5-7c0-3-1.5-5.5-5-7v-3 M10 12l2 2 1-2.5 2 1' },
  deities: { d: 'M11.5 12a4.5 4.5 0 1 1-9 0a4.5 4.5 0 1 1 9 0 M21.5 12a4.5 4.5 0 1 1-9 0a4.5 4.5 0 1 1 9 0 M12 4v16' },
  events: { d: 'M6.5 3.5h11 M6.5 20.5h11 M7.5 3.5c0 5 9 6 9 8.5s-9 3.5-9 8.5 M16.5 3.5c0 5-9 6-9 8.5s9 3.5 9 8.5' },
};

export const UI_GLYPHS: Record<string, G> = {
  home: { d: 'M4 9.5c0-1.4 3.6-2.5 8-2.5s8 1.1 8 2.5-3.6 2.5-8 2.5-8-1.1-8-2.5Z M4 9.5c0 5.8 3.2 10 8 10s8-4.2 8-10 M12 12.2l-1.5 3 1.5 1.3-.8 2.5' },
  codex: COLLECTION_GLYPHS.lore,
  atlas: { d: 'M20.5 12a8.5 8.5 0 1 1-17 0a8.5 8.5 0 1 1 17 0 M15.5 8.5l-2 5-5 2 2-5Z M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22' },
  grimoire: { d: 'M12 2.5l8.5 5v9L12 21.5l-8.5-5v-9Z M8 12c1.7-2.4 6.3-2.4 8 0c-1.7 2.4-6.3 2.4-8 0Z', dots: [[12, 12, 1.2]] },
  chronicle: COLLECTION_GLYPHS.events,
  forge: { d: 'M3.5 9h12l-2 4h-6l2 3v3.5h6V16l2-3 M16 6.5l2-3 M19 9l2.5-1 M18.5 4.5l1-1.5' },
  lexicon: { d: 'M3.5 19l4.5-13 4.5 13 M5 15h6 M14 10.5c.6-1.3 1.7-2 3.2-2 2 0 3.3 1.2 3.3 3.2V19 M20.5 13.5c-4.8 0-6.8.9-6.8 3.1 0 1.5 1.2 2.4 2.9 2.4 2.2 0 3.9-1.6 3.9-4' },
  colophon: { d: 'M5 3.5h11l3 3v14H5Z M16 3.5v3h3 M8.5 11h7M8.5 14.5h7M8.5 18h4' },
  search: { d: 'M16.5 10.5a6 6 0 1 1-12 0a6 6 0 1 1 12 0 M15 15l5.5 5.5' },
  sun: { d: `M15.5 12a3.5 3.5 0 1 1-7 0a3.5 3.5 0 1 1 7 0 ${rays(8, 6, 8.6)}` },
  moon: { d: 'M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5Z' },
  system: { d: 'M20.5 12a8.5 8.5 0 1 1-17 0a8.5 8.5 0 1 1 17 0 M12 3.5v17' },
  menu: { d: 'M4 7h16M4 12h16M4 17h10' },
  close: { d: 'M6 6l12 12M18 6L6 18' },
  left: { d: 'M15 5l-7 7 7 7' },
  right: { d: 'M9 5l7 7-7 7' },
  up: { d: 'M5 15l7-7 7 7' },
  seal: { d: 'M5 5h14v14H5Z M9 9h6v6H9Z' },
  copy: { d: 'M8.5 8.5h11v11h-11Z M15.5 8.5v-4h-11v11h4' },
  trash: { d: 'M5 7h14 M9.5 7V4.5h5V7 M7 7l1 13h8l1-13' },
  shuffle: { d: 'M3.5 7h3.5c4.5 0 5.5 10 10 10h3.5 M3.5 17H7c1.6 0 2.7-1.2 3.6-2.8 M13.4 9.8C14.3 8.2 15.4 7 17 7h3.5 M18 4.5L20.5 7 18 9.5 M18 14.5l2.5 2.5-2.5 2.5' },
  lock: { d: 'M6.5 11h11v9.5h-11Z M8.5 11V8a3.5 3.5 0 0 1 7 0v3', dots: [[12, 15.5, 1.3]] },
};

export function Glyph({
  g,
  size = 20,
  stroke = 'currentColor',
  width = 1.5,
  title,
  className,
}: {
  g: G | undefined;
  size?: number;
  stroke?: string;
  width?: number;
  title?: string;
  className?: string;
}) {
  if (!g) return null;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke={stroke}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
    >
      {title ? <title>{title}</title> : null}
      <path d={g.d} />
      {g.dots?.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={stroke} stroke="none" />)}
    </svg>
  );
}

export function Icon({ name, size = 20, title }: { name: keyof typeof UI_GLYPHS; size?: number; title?: string }) {
  return <Glyph g={UI_GLYPHS[name]} size={size} title={title} />;
}

export function glyphFor(slug: string): G | undefined {
  return ASPECT_GLYPHS[slug] ?? HAND_GLYPHS[slug];
}

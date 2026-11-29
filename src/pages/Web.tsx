/**
 * The Web — every entry as a star, every citation as a thread. A small force
 * simulation (no library) lays out the codex, clustered by collection; the
 * canvas supports hover, search, collection filters, pan and zoom.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useCodex } from '../lib/codex';
import { entryHash, type Codex, type CollectionId } from '../lib/codex-types';
import { WORLDS, entryIcon } from '../lib/worlds';
import { GIcon, UIcon } from '../art/Icons';
import { rng } from '../lib/rng';
import { go } from '../lib/router';
import { PageHero } from '../components/PageHero';

interface Node {
  slug: string;
  c: CollectionId;
  x: number;
  y: number;
  vx: number;
  vy: number;
  deg: number;
  r: number;
}

let cached: { nodes: Node[]; edges: [number, number][]; centres: { c: CollectionId; x: number; y: number }[] } | null = null;

function layout(codex: Codex) {
  if (cached) return cached;
  const slugs = Object.keys(codex.entries);
  const index = new Map(slugs.map((s, i) => [s, i]));
  const ids = codex.collections.map((c) => c.id);
  const R = rng('web-layout');
  const nodes: Node[] = slugs.map((s) => {
    const e = codex.entries[s];
    const k = ids.indexOf(e.collection);
    const a = (k / ids.length) * Math.PI * 2;
    return { slug: s, c: e.collection, x: Math.cos(a) * 420 + (R() - 0.5) * 120, y: Math.sin(a) * 420 + (R() - 0.5) * 120, vx: 0, vy: 0, deg: 0, r: 3 };
  });
  const seen = new Set<string>();
  const edges: [number, number][] = [];
  for (const [to, froms] of Object.entries(codex.backlinks)) {
    const b = index.get(to);
    if (b === undefined) continue;
    for (const f of froms) {
      const a = index.get(f);
      if (a === undefined || a === b) continue;
      const key = a < b ? `${a}-${b}` : `${b}-${a}`;
      if (seen.has(key)) continue;
      seen.add(key);
      edges.push([a, b]);
    }
  }
  for (const [a, b] of edges) {
    nodes[a].deg++;
    nodes[b].deg++;
  }
  nodes.forEach((n) => (n.r = 2.6 + Math.sqrt(n.deg) * 1.25));
  const anchors = ids.map((_, k) => {
    const a = (k / ids.length) * Math.PI * 2;
    return [Math.cos(a) * 380, Math.sin(a) * 380];
  });
  // simulate
  for (let t = 0; t < 280; t++) {
    const alpha = 1 - t / 300;
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        let dx = a.x - b.x;
        let dy = a.y - b.y;
        let d2 = dx * dx + dy * dy;
        if (d2 < 1) {
          dx = R() - 0.5;
          dy = R() - 0.5;
          d2 = 1;
        }
        if (d2 > 32400) continue;
        const f = (480 / d2) * Math.max(alpha, 0.35);
        a.vx += dx * f;
        a.vy += dy * f;
        b.vx -= dx * f;
        b.vy -= dy * f;
      }
    }
    for (const [i, j] of edges) {
      const a = nodes[i];
      const b = nodes[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.sqrt(dx * dx + dy * dy) || 1;
      const same = a.c === b.c;
      const f = ((d - (same ? 40 : 120)) / d) * (same ? 0.014 : 0.0012) * alpha;
      a.vx += dx * f;
      a.vy += dy * f;
      b.vx -= dx * f;
      b.vy -= dy * f;
    }
    nodes.forEach((n) => {
      const [ax, ay] = anchors[ids.indexOf(n.c)];
      n.vx += (ax - n.x) * 0.03;
      n.vy += (ay - n.y) * 0.03;
      n.vx *= 0.82;
      n.vy *= 0.82;
      n.x += Math.max(-30, Math.min(30, n.vx));
      n.y += Math.max(-30, Math.min(30, n.vy));
    });
  }
  const centres = ids.map((c) => {
    const own = nodes.filter((n) => n.c === c);
    const x = own.reduce((t, n) => t + n.x, 0) / (own.length || 1);
    const y = own.reduce((t, n) => t + n.y, 0) / (own.length || 1);
    const ds = own.map((n) => Math.hypot(n.x - x, n.y - y)).sort((p, q) => p - q);
    const spread = Math.max(ds[Math.floor(ds.length * 0.85)] ?? 30, 30);
    // push the label to the outer edge of its constellation
    const len = Math.hypot(x, y) || 1;
    return { c, x: x + (x / len) * (spread + 26), y: y + (y / len) * (spread + 26) };
  });
  cached = { nodes, edges, centres };
  return cached;
}

/** Bookcloth colours are dark; on lamplit (dark) paper, lift them toward the ink so they read. */
function tintFor(light: boolean) {
  const cache = new Map<string, string>();
  return (hex: string) => {
    if (light) return hex;
    let v = cache.get(hex);
    if (!v) {
      const n = parseInt(hex.slice(1), 16);
      const mix = (c: number, t: number) => Math.round(c + (t - c) * 0.5);
      const r = mix((n >> 16) & 255, 0xef);
      const g = mix((n >> 8) & 255, 0xe5);
      const b = mix(n & 255, 0xd1);
      v = `rgb(${r},${g},${b})`;
      cache.set(hex, v);
    }
    return v;
  };
}

export function Web() {
  const codex = useCodex();
  const { nodes, edges, centres } = useMemo(() => layout(codex), [codex]);
  const canvas = useRef<HTMLCanvasElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [pinned, setPinned] = useState<number | null>(null);
  const [q, setQ] = useState('');
  const [off, setOff] = useState<Set<string>>(new Set());
  const view = useRef({ x: 0, y: 0, k: 0.8 });
  const [, setTick] = useState(0);
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);

  const neighbours = useMemo(() => {
    const m = new Map<number, Set<number>>();
    edges.forEach(([a, b]) => {
      if (!m.has(a)) m.set(a, new Set());
      if (!m.has(b)) m.set(b, new Set());
      m.get(a)!.add(b);
      m.get(b)!.add(a);
    });
    return m;
  }, [edges]);

  const matches = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return null;
    return new Set(nodes.map((n, i) => (codex.entries[n.slug].title.toLowerCase().includes(t) ? i : -1)).filter((i) => i >= 0));
  }, [q, nodes, codex]);

  const focus = pinned ?? hover;

  // fit on mount
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const w = el.clientWidth;
    const xs = [...nodes.map((n) => n.x), ...centres.map((c) => c.x)];
    const ys = [...nodes.map((n) => n.y), ...centres.map((c) => c.y)];
    const spanX = Math.max(...xs) - Math.min(...xs) + 220;
    const spanY = Math.max(...ys) - Math.min(...ys) + 60;
    view.current = { x: 0, y: 0, k: Math.min(1.2, (w - 20) / spanX, (el.clientHeight - 20) / spanY) };
    setTick((n) => n + 1);
  }, [nodes, centres]);

  // draw
  useEffect(() => {
    const cv = canvas.current;
    const el = wrap.current;
    if (!cv || !el) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = el.clientWidth;
    const h = el.clientHeight;
    cv.width = w * dpr;
    cv.height = h * dpr;
    cv.style.width = `${w}px`;
    cv.style.height = `${h}px`;
    const ctx = cv.getContext('2d')!;
    const css = getComputedStyle(document.documentElement);
    const ink = css.getPropertyValue('--ink').trim() || '#efe6d4';
    const rule = css.getPropertyValue('--rule-2').trim() || '#4d3f2e';
    const gold = css.getPropertyValue('--gold').trim() || '#e2ae48';
    const ground = css.getPropertyValue('--ground').trim() || '#0e0b09';
    const { x: vx, y: vy, k } = view.current;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.translate(w / 2 + vx, h / 2 + vy);
    ctx.scale(k, k);
    const nb = focus !== null ? neighbours.get(focus) : undefined;
    const lit = (i: number) => {
      if (off.has(nodes[i].c)) return false;
      if (matches) return matches.has(i);
      if (focus === null) return true;
      return i === focus || !!nb?.has(i);
    };
    const light = ground.startsWith('#') && parseInt(ground.slice(1, 3), 16) > 128;
    const tint = tintFor(light);
    const dim = focus !== null || !!matches;
    // constellation names, at the rim of each cluster
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `${13 / Math.max(0.6, k)}px "IM Fell English SC", Georgia, serif`;
    for (const ce of centres) {
      if (off.has(ce.c)) continue;
      ctx.globalAlpha = dim ? 0.25 : 0.8;
      ctx.fillStyle = tint(WORLDS[ce.c].color);
      const title = (codex.collections.find((c) => c.id === ce.c)?.title ?? ce.c).toUpperCase();
      const spaced = title.split('').join(String.fromCharCode(8202));
      ctx.lineWidth = 4 / k;
      ctx.strokeStyle = ground;
      ctx.strokeText(spaced, ce.x, ce.y);
      ctx.fillText(spaced, ce.x, ce.y);
    }
    // threads, tinted by the collection they leave from
    ctx.globalCompositeOperation = light ? 'source-over' : 'lighter';
    for (const [a, b] of edges) {
      const on = focus !== null && (a === focus || b === focus);
      if (off.has(nodes[a].c) || off.has(nodes[b].c)) continue;
      if (on) continue;
      ctx.strokeStyle = nodes[a].c === nodes[b].c ? tint(WORLDS[nodes[a].c].color) : rule;
      ctx.globalAlpha = dim ? 0.05 : nodes[a].c === nodes[b].c ? 0.32 : 0.22;
      ctx.lineWidth = 0.7 / k;
      ctx.beginPath();
      ctx.moveTo(nodes[a].x, nodes[a].y);
      ctx.lineTo(nodes[b].x, nodes[b].y);
      ctx.stroke();
    }
    // halos
    nodes.forEach((n, i) => {
      if (!lit(i) || n.deg < 6) return;
      const r = n.r * (3.2 + Math.min(3, n.deg / 12));
      const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, r);
      g.addColorStop(0, tint(WORLDS[n.c].color));
      g.addColorStop(1, 'transparent');
      ctx.globalAlpha = light ? 0.12 : 0.2;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalCompositeOperation = 'source-over';
    // the focused star's threads, in gold
    if (focus !== null) {
      ctx.strokeStyle = gold;
      ctx.globalAlpha = 0.85;
      ctx.lineWidth = 1.3 / k;
      for (const [a, b] of edges) {
        if (a !== focus && b !== focus) continue;
        if (off.has(nodes[a].c) || off.has(nodes[b].c)) continue;
        ctx.beginPath();
        ctx.moveTo(nodes[a].x, nodes[a].y);
        ctx.lineTo(nodes[b].x, nodes[b].y);
        ctx.stroke();
      }
    }
    // stars
    nodes.forEach((n, i) => {
      const on = lit(i);
      const r = n.r * (i === focus ? 1.8 : 1);
      ctx.globalAlpha = on ? 1 : 0.12;
      ctx.fillStyle = tint(WORLDS[n.c].color);
      ctx.beginPath();
      ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
      ctx.fill();
      if (on && !light && n.deg >= 10) {
        ctx.fillStyle = '#fff6e0';
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.arc(n.x, n.y, r * 0.38, 0, Math.PI * 2);
        ctx.fill();
      }
      if (i === focus) {
        ctx.globalAlpha = 1;
        ctx.strokeStyle = gold;
        ctx.lineWidth = 2 / k;
        ctx.beginPath();
        ctx.arc(n.x, n.y, r + 4 / k, 0, Math.PI * 2);
        ctx.stroke();
      }
    });
    // labels
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    const fs = 12 / Math.max(0.7, k);
    ctx.font = `italic ${fs}px "IM Fell English", Georgia, serif`;
    nodes.forEach((n, i) => {
      const show = (focus !== null && (i === focus || nb?.has(i))) || (matches?.has(i) ?? false) || (focus === null && !matches && n.deg >= 22 && k > 0.55);
      if (!show || off.has(n.c)) return;
      const t = codex.entries[n.slug].title;
      ctx.lineWidth = 3 / k;
      ctx.strokeStyle = ground;
      ctx.strokeText(t, n.x, n.y - n.r - 5 / k);
      ctx.fillStyle = i === focus ? gold : ink;
      ctx.fillText(t, n.x, n.y - n.r - 5 / k);
    });
  });

  const toWorld = (cx: number, cy: number) => {
    const el = wrap.current!;
    const rect = el.getBoundingClientRect();
    const { x, y, k } = view.current;
    return [(cx - rect.left - el.clientWidth / 2 - x) / k, (cy - rect.top - el.clientHeight / 2 - y) / k];
  };
  const pick = (cx: number, cy: number) => {
    const [wx, wy] = toWorld(cx, cy);
    let best = -1;
    let bd = Infinity;
    nodes.forEach((n, i) => {
      if (off.has(n.c)) return;
      const d = (n.x - wx) ** 2 + (n.y - wy) ** 2;
      const lim = (n.r + 6 / view.current.k) ** 2;
      if (d < lim && d < bd) {
        bd = d;
        best = i;
      }
    });
    return best >= 0 ? best : null;
  };

  const zoom = (f: number) => {
    view.current.k = Math.max(0.25, Math.min(4, view.current.k * f));
    setTick((n) => n + 1);
  };

  const f = focus !== null ? codex.entries[nodes[focus].slug] : undefined;
  const fN = focus !== null ? [...(neighbours.get(focus) ?? [])].map((i) => codex.entries[nodes[i].slug]) : [];
  const top = useMemo(() => [...nodes].sort((a, b) => b.deg - a.deg).slice(0, 12), [nodes]);

  return (
    <div className="web">
      <PageHero page="web">
        <p className="eyebrow">
          Bound in at the end · {nodes.length} leaves, {edges.length} citations
        </p>
        <h1 className="page-head__title display">The Web of Citations</h1>
        <p className="page-head__lede">
          A chart of the codex drawn like a map of the heavens: each star a leaf, inked in its gathering&apos;s cloth, each thread a citation between two
          leaves. Point at a star to see what it binds; choose it to pin it.
        </p>
      </PageHero>
      <div className="web__tools">
        <label className="filters__search">
          <span className="visually-hidden">Find in the web</span>
          <input id="web-q" type="search" placeholder="Light up a name…" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <div className="web__legend" aria-label="Show or hide collections">
          {codex.collections.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`web__chip ${off.has(c.id) ? 'is-off' : ''}`}
              style={{ ['--world' as string]: WORLDS[c.id].color } as React.CSSProperties}
              aria-pressed={!off.has(c.id)}
              onClick={() =>
                setOff((s) => {
                  const n = new Set(s);
                  n.has(c.id) ? n.delete(c.id) : n.add(c.id);
                  return n;
                })
              }
            >
              <span className="web__dot" /> {c.title}
            </button>
          ))}
        </div>
      </div>
      <div className="web__stage">
        <div
          className="web__canvas"
          ref={wrap}
          tabIndex={0}
          aria-label="Graph of the codex. Use the panel and the lists for keyboard browsing; plus and minus zoom."
          onKeyDown={(e) => {
            if (e.key === '+' || e.key === '=') zoom(1.2);
            if (e.key === '-') zoom(1 / 1.2);
          }}
          onWheel={(e) => {
            zoom(e.deltaY < 0 ? 1.12 : 1 / 1.12);
          }}
          onPointerDown={(e) => {
            drag.current = { x: e.clientX, y: e.clientY, moved: false };
            (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (drag.current && (e.buttons & 1)) {
              const dx = e.clientX - drag.current.x;
              const dy = e.clientY - drag.current.y;
              if (Math.abs(dx) + Math.abs(dy) > 3) drag.current.moved = true;
              view.current.x += dx;
              view.current.y += dy;
              drag.current.x = e.clientX;
              drag.current.y = e.clientY;
              setTick((n) => n + 1);
            } else {
              setHover(pick(e.clientX, e.clientY));
            }
          }}
          onPointerUp={(e) => {
            if (drag.current && !drag.current.moved) {
              const p = pick(e.clientX, e.clientY);
              setPinned(p);
            }
            drag.current = null;
          }}
          onPointerLeave={() => setHover(null)}
        >
          <canvas ref={canvas} />
          <div className="web__zoom">
            <button type="button" className="icon-btn" onClick={() => zoom(1.25)} aria-label="Zoom in">
              <UIcon name="plus" />
            </button>
            <button type="button" className="icon-btn" onClick={() => zoom(0.8)} aria-label="Zoom out">
              <UIcon name="minus" />
            </button>
          </div>
        </div>
        <aside className="web__panel" aria-live="polite">
          {f ? (
            <>
              <p className="eyebrow" style={{ ['--world' as string]: WORLDS[f.collection].color } as React.CSSProperties}>
                <GIcon name={entryIcon(f)} size={16} /> {codex.collections.find((c) => c.id === f.collection)?.title} · {f.folio}
              </p>
              <h2 className="display web__title">{f.title}</h2>
              {f.epithet ? <p className="epithet">{f.epithet}</p> : null}
              <p className="web__sum">{f.summary}</p>
              <a className="btn btn--gold btn--sm" href={entryHash(f.collection, f.slug)}>
                Open {f.title}
              </a>
              <p className="eyebrow">Bound to {fN.length}</p>
              <ul className="web__links">
                {fN.map((e) => (
                  <li key={e.slug}>
                    <button type="button" onClick={() => setPinned(nodes.findIndex((n) => n.slug === e.slug))} style={{ ['--world' as string]: WORLDS[e.collection].color } as React.CSSProperties}>
                      <span className="web__dot" /> {e.title}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <>
              <p className="eyebrow">Most bound</p>
              <ul className="web__links">
                {top.map((n) => {
                  const e = codex.entries[n.slug];
                  return (
                    <li key={n.slug}>
                      <button type="button" onClick={() => setPinned(nodes.indexOf(n))} style={{ ['--world' as string]: WORLDS[e.collection].color } as React.CSSProperties}>
                        <span className="web__dot" /> {e.title} <span className="mono muted">{n.deg}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              <p className="muted web__hint">Drag to pan · scroll or ± to zoom · choose a star to pin it</p>
            </>
          )}
          {pinned !== null ? (
            <button type="button" className="btn btn--sm btn--ghost" onClick={() => setPinned(null)}>
              Unpin
            </button>
          ) : null}
          {f ? (
            <button type="button" className="btn btn--sm" onClick={() => go(entryHash(f.collection, f.slug))}>
              Read it now <UIcon name="arrow-right" size={16} />
            </button>
          ) : null}
        </aside>
      </div>
    </div>
  );
}

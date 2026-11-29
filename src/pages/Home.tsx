import React, { useMemo } from 'react';
import { useCodex, entriesOf, aspectColor, str, strs } from '../lib/codex';
import { entryHash, GRADE_LABEL, type Grade } from '../lib/codex-types';
import { Vessel } from '../art/Vessel';
import { Crazing } from '../art/Crazing';
import { CrackRule } from '../art/Crack';
import { Glyph, ASPECT_GLYPHS } from '../art/glyphs';
import { GIcon, UIcon } from '../art/Icons';
import { Orn } from '../art/Ornament';
import { pattern } from '../art/patterns';
import { EntrySigil } from '../components/bits';
import { Plate } from '../components/Plate';
import { WorldMap } from '../components/WorldMap';
import { rng } from '../lib/rng';
import { WORLDS, PLATES, ASPECT_PATTERN, entryColor, entryIcon, entryPlate } from '../lib/worlds';

const DISPATCHES: { slug: string; figure: string; unit: string; line: string }[] = [
  { slug: 'the-lantern-count', figure: '3,117', unit: 'of 10,000', line: 'lanterns still burn on the northern line.' },
  { slug: 'the-grey-cough', figure: 'I', unit: 'king', line: 'coughs grey in Tessara, and seven Houses count votes.' },
  { slug: 'hadrun-vesh', figure: '40,000', unit: 'pilgrims', line: 'march north from the glass to welcome the Second Cut.' },
  { slug: 'vesper-quill', figure: 'VII', unit: 'ledges down', line: 'a Delver heard something climbing.' },
];

const LEADS = ['kaia-unmended', 'caelen-ashgrove', 'eira-halvard', 'kuragane-jinsei', 'amaori-sayo', 'seraphine-corvane', 'torvik-ironlantern', 'isavel-castellane'];

const WALL = ['vael-wyrm', 'ul-vathra', 'glasswing', 'the-sunken', 'drowned-choir', 'kiln-salamander', 'the-blanched', 'rawling'];

function shardClip(seed: string): string {
  const r = rng('shard:' + seed);
  const j = () => (r() * 6).toFixed(1);
  return `polygon(${j()}% 0%, ${(46 + r() * 10).toFixed(1)}% ${j()}%, 100% ${j()}%, ${100 - +j()}% ${(48 + r() * 10).toFixed(1)}%, 100% 100%, ${(40 + r() * 20).toFixed(1)}% ${100 - +j()}%, 0% 100%, ${j()}% ${(40 + r() * 20).toFixed(1)}%)`;
}

export function Home() {
  const codex = useCodex();
  const veins = entriesOf(codex, 'veins');
  const chars = [...entriesOf(codex, 'characters')].sort((a, b) => {
    const ia = LEADS.indexOf(a.slug);
    const ib = LEADS.indexOf(b.slug);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });
  const total = Object.keys(codex.entries).length;
  const wall = WALL.map((s) => codex.entries[s]).filter(Boolean);
  const color = (e: (typeof chars)[number]) => entryColor(e, (a) => aspectColor(codex, a));
  const marble = (m: string) => ({ ['--marble' as string]: `url(textures/${m}.webp)` }) as React.CSSProperties;
  const lantern = codex.entries['the-lantern-count'];
  const witnessLine = useMemo(
    () => 'I have read every word Mehren has written. She is honest, which is rarer than truthful. When she is wrong in these pages, she is wrong in good faith. I will tell you when.',
    [],
  );

  return (
    <div className="home2">
      {/* ── I · frontispiece ─────────────────────────────────────────────── */}
      <section className="fp craze-overlay" style={marble('marble-gold')}>
        <div className="fp__ground" aria-hidden="true" />
        <div className="fp__text">
          <Orn name="ornament45" width={220} ink="gold" className="fp__crest" />
          <p className="eyebrow fp__eyebrow">
            <b>The Vey Codex</b> · the Glass Archive, Tessara · {codex.meta.year} MC
          </p>
          <h1 className="fp__title">
            <span className="fp__word display gold-leaf">Eskar</span>
            <CrackRule seed="title-crack" height={40} animate className="fp__crack" />
          </h1>
          <p className="fp__sub epithet">The Gilded Wound</p>
          <p className="fp__lede">
            The world is the crust over a wound in heaven. Beneath its skin, the gold still runs. {total} entries on its magic, peoples, houses,
            monsters and history, annotated in the margins by someone who was there for all of it.
          </p>
          <div className="fp__actions">
            <a className="btn btn--gold" href="#codex">
              <UIcon name="books" /> Open the codex
            </a>
            <a className="btn" href="#grimoire">
              <UIcon name="sparkle" /> Learn the magic
            </a>
            <a className="btn btn--ghost" href="#web">
              <UIcon name="graph" /> Walk the web
            </a>
          </div>
          <div className="fp__motto">
            <Crazing text="kai ora" size={26} label="Kai, ora — in the Crazing script" />
            <span>
              <span className="brush">Kai, ora.</span> <span className="muted">Broken, golden.</span>
            </span>
          </div>
        </div>
        <div className="fp__art">
          <Orn name="ornament23" ink="gold" className="fp__halo" />
          <Vessel />
        </div>
      </section>

      {/* ── II · dispatches (vermilion band) ─────────────────────────────── */}
      <section className="band band--seal craze-overlay" aria-labelledby="dispatch-h">
        <div className="band__inner">
          <h2 id="dispatch-h" className="band__label">
            <Orn name="ornament61" width={40} ink="pale" /> Dispatches from the year of the Grey Crown
          </h2>
          <ol className="dispatch2">
            {DISPATCHES.map((d) => {
              const e = codex.entries[d.slug];
              return (
                <li key={d.slug}>
                  <a href={e ? entryHash(e.collection, e.slug) : '#chronicle'}>
                    <span className="dispatch2__fig display">{d.figure}</span>
                    <span className="dispatch2__unit mono">{d.unit}</span>
                    <span className="dispatch2__line">{d.line}</span>
                  </a>
                </li>
              );
            })}
          </ol>
          {lantern ? (
            <div className="lanterns" role="img" aria-label="Lantern line: 3,117 of 10,000 lanterns lit, drawn as 100 beads">
              {Array.from({ length: 100 }, (_, i) => (
                <span key={i} className={(i * 37) % 100 < 31 ? 'on' : ''} />
              ))}
            </div>
          ) : null}
        </div>
      </section>

      {/* ── III · the ten veins ───────────────────────────────────────────── */}
      <section className="h-section" aria-labelledby="veins-h">
        <header className="h-head">
          <span className="h-head__num display" aria-hidden="true">
            II
          </span>
          <div>
            <p className="eyebrow">
              <b>The Ten Veins</b> · nine pairs and the wound beneath
            </p>
            <h2 id="veins-h" className="h-head__title display">
              Every spell leans toward one end of one of them
            </h2>
          </div>
          <Orn name="ornament38" width={150} ink="gold" className="h-head__orn" />
        </header>
        <ol className="veinband__list veinband--v2">
          {veins.map((v) => {
            const [a, b] = strs(v.data.poles);
            const hidden = !!v.data.hidden;
            return (
              <li key={v.slug} className={hidden ? 'is-hidden' : ''}>
                <a href={entryHash('veins', v.slug)}>
                  <span className="veinband__num display">{str(v.data.numeral)}</span>
                  <span className="veinband__poles">
                    {[a, b].map((p) => {
                      const pe = codex.entries[p];
                      if (!pe) return null;
                      const c = aspectColor(codex, p);
                      return (
                        <span
                          key={p}
                          className="veinband__pole"
                          style={{ ['--asp' as string]: c, ['--pattern' as string]: pattern(ASPECT_PATTERN[p] ?? 'seigaiha', 'rgba(0,0,0,.18)') } as React.CSSProperties}
                        >
                          <span className="veinband__swatch">
                            <Glyph g={ASPECT_GLYPHS[p]} size={26} stroke="rgba(10,6,2,.75)" width={1.6} />
                          </span>
                          <span className="veinband__name">{pe.title}</span>
                        </span>
                      );
                    })}
                  </span>
                  <span className="veinband__axis mono">{str(v.data.axis)}</span>
                </a>
              </li>
            );
          })}
        </ol>
      </section>

      {/* ── IV · the world in shards ─────────────────────────────────────── */}
      <section className="h-section" aria-labelledby="shards-h">
        <header className="h-head">
          <span className="h-head__num display" aria-hidden="true">
            XIV
          </span>
          <div>
            <p className="eyebrow">
              <b>The codex</b> · fourteen collections
            </p>
            <h2 id="shards-h" className="h-head__title display">
              The world, in shards
            </h2>
          </div>
        </header>
        <div className="shards__grid shards--v2">
          {codex.collections.map((c) => {
            const w = WORLDS[c.id];
            return (
              <a
                key={c.id}
                href={`#${c.id}`}
                className="shard shard2"
                style={{ clipPath: shardClip(c.id), ['--world' as string]: w.color, ['--world-deep' as string]: w.deep } as React.CSSProperties}
              >
                <span className="shard2__art" aria-hidden="true">
                  <Plate plate={PLATES[w.plate]} tint={w.color} />
                </span>
                <span className="shard__num display">{c.numeral}</span>
                <span className="shard2__icon">
                  <GIcon name={w.icon} size={30} />
                </span>
                <span className="shard__title">{c.title}</span>
                <span className="shard__blurb">{c.blurb}</span>
                <span className="shard__count mono">{codex.order[c.id].length} entries</span>
              </a>
            );
          })}
        </div>
      </section>

      {/* ── V · the witness, on marbled paper ────────────────────────────── */}
      <section className="interlude" style={marble('marble-ink')} aria-label="The Witness">
        <div className="interlude__paper">
          <Orn name="ornament46" width={170} ink="seal" />
          <blockquote>
            <p>{witnessLine}</p>
            <footer>
              <span className="interlude__seal" aria-hidden="true">
                <Crazing text="sel" size={22} stroke="#f7ead0" width={1.8} />
              </span>
              Marginalia of the Witness, beside the Vein of Word
            </footer>
          </blockquote>
        </div>
      </section>

      {/* ── VI · dramatis personae strip ─────────────────────────────────── */}
      <section className="h-section" aria-labelledby="personae-h">
        <header className="h-head h-head--row">
          <div>
            <p className="eyebrow">
              <b>VII</b> · Dramatis Personae
            </p>
            <h2 id="personae-h" className="h-head__title display">
              The people the year turns on
            </h2>
          </div>
          <a className="btn btn--sm" href="#characters">
            All {chars.length} persons <UIcon name="arrow-right" size={16} />
          </a>
        </header>
        <div className="strip" role="list">
          {chars.map((e) => (
            <a key={e.slug} role="listitem" className="portrait-card strip__item" href={entryHash('characters', e.slug)} style={{ ['--world' as string]: color(e) } as React.CSSProperties}>
              <Orn name="frame10" ink="world" />
              <EntrySigil entry={e} size={112} />
              <span className="portrait-card__name">{e.title}</span>
              {e.epithet ? <span className="portrait-card__epithet">{e.epithet}</span> : null}
              <span className="portrait-card__meta">{GRADE_LABEL[(e.data.grade as Grade) ?? 'none']}</span>
            </a>
          ))}
        </div>
      </section>

      {/* ── VII · plates from the archive ────────────────────────────────── */}
      <section className="h-section wall-section" aria-labelledby="wall-h">
        <header className="h-head h-head--row">
          <div>
            <p className="eyebrow">
              <b>XI</b> · Plates from the Archive
            </p>
            <h2 id="wall-h" className="h-head__title display">
              The things that live in the gold
            </h2>
          </div>
          <a className="btn btn--sm" href="#creatures">
            Open the bestiary <UIcon name="arrow-right" size={16} />
          </a>
        </header>
        <div className="wall">
          {wall.map((e, i) => {
            const c = entryColor(e, (a) => aspectColor(codex, a));
            return (
              <a key={e.slug} className={`wall__item wall__item--${i}`} href={entryHash('creatures', e.slug)} style={{ ['--world' as string]: c } as React.CSSProperties}>
                <Plate plate={entryPlate(e, (s) => codex.entries[s])} tint={c} />
                <span className="wall__label">
                  <GIcon name={entryIcon(e)} size={18} />
                  <span>{e.title}</span>
                  <span className="mono">{GRADE_LABEL[(e.data.grade as Grade) ?? 'none']}</span>
                </span>
              </a>
            );
          })}
        </div>
      </section>

      {/* ── VIII · atlas & web ───────────────────────────────────────────── */}
      <section className="h-section duo" aria-label="Atlas and Web">
        <a className="duo__card" href="#atlas" style={{ ['--world' as string]: WORLDS.regions.color } as React.CSSProperties}>
          <span className="duo__media">
            <WorldMap mini />
          </span>
          <span className="duo__text">
            <span className="eyebrow">
              <b>VIII</b> · The Atlas
            </span>
            <span className="duo__title display">A continent cut in two</span>
            <span className="duo__lede">The Gash runs eleven hundred miles from the Mothwood to the glass. North of the lanterns, the land goes white.</span>
          </span>
        </a>
        <a className="duo__card" href="#web" style={{ ['--world' as string]: WORLDS.deities.color } as React.CSSProperties}>
          <span className="duo__media duo__media--web" aria-hidden="true">
            <MiniConstellation />
          </span>
          <span className="duo__text">
            <span className="eyebrow">
              <b>∞</b> · The Web
            </span>
            <span className="duo__title display">Every shard, and what binds it</span>
            <span className="duo__lede">All {total} entries as stars, every citation a thread. Find what connects a dying king to a girl in the snow.</span>
          </span>
        </a>
      </section>
    </div>
  );
}

/** A decorative star field in collection colours, seeded so it never changes. */
function MiniConstellation() {
  const codex = useCodex();
  const stars = useMemo(() => {
    const r = rng('mini-constellation');
    const ids = codex.collections.map((c) => c.id);
    return Array.from({ length: 140 }, (_, i) => {
      const k = i % ids.length;
      const a = (k / ids.length) * Math.PI * 2 + (r() - 0.5) * 0.7;
      const d = 40 + r() * 120;
      return { x: 200 + Math.cos(a) * d * 1.6, y: 130 + Math.sin(a) * d * 0.8, c: WORLDS[ids[k]].color, s: 1 + r() * 3 };
    });
  }, [codex]);
  const lines = useMemo(() => {
    const r = rng('mini-lines');
    return Array.from({ length: 120 }, () => [Math.floor(r() * stars.length), Math.floor(r() * stars.length)] as [number, number]).filter(
      ([a, b]) => Math.hypot(stars[a].x - stars[b].x, stars[a].y - stars[b].y) < 90,
    );
  }, [stars]);
  return (
    <svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice">
      <g stroke="var(--rule-2)" strokeWidth="0.6" opacity="0.7">
        {lines.map(([a, b], i) => (
          <line key={i} x1={stars[a].x} y1={stars[a].y} x2={stars[b].x} y2={stars[b].y} />
        ))}
      </g>
      {stars.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.s} fill={s.c} />
      ))}
    </svg>
  );
}

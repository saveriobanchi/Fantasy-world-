import React, { useMemo, useState } from 'react';
import { useCodex, entriesOf, aspectColor, str, strs } from '../lib/codex';
import { entryHash, GRADE_HEAT, GRADE_LABEL, type Grade } from '../lib/codex-types';
import { Glyph, ASPECT_GLYPHS, HAND_GLYPHS, Icon } from '../art/glyphs';
import { CrackRule } from '../art/Crack';
import { ConeIcon } from '../components/bits';
import { ASPECT_ORDER, HAND_ORDER, WORKINGS, type AspectId, type HandId } from '../lib/workings';
import { EntryCard } from '../components/EntryCard';
import { go } from '../lib/router';
import { PageHero } from '../components/PageHero';

const SURFACE = ASPECT_ORDER.filter((a) => a !== 'seam' && a !== 'sunder');

export function Grimoire() {
  const codex = useCodex();
  return (
    <div className="grimoire">
      <PageHero page="grimoire">
        <p className="eyebrow">Bound in at the end · the grammar of the Gilded Art</p>
        <h1 className="page-head__title display">The Grimoire</h1>
        <p className="page-head__lede">
          An aspect is the noun of a working and a Hand is its verb; Concords, Sigils, Stitches, the Craze and Gilding are grammar built on the two.
          The wheel below turns, the sentence below can be composed, and every Concord has its square in the table.
        </p>
        <div className="chip-row">
          <a className="btn btn--sm" href={entryHash('lore', 'the-grammar-of-ichor')}>
            Read the full primer
          </a>
          <a className="btn btn--sm btn--ghost" href="#forge">
            Forge your own technique <Icon name="right" />
          </a>
        </div>
      </PageHero>
      <CrackRule seed="grimoire" animate />

      <section className="g-section" aria-labelledby="g-wheel">
        <div className="g-section__head">
          <span className="g-num display">I</span>
          <div>
            <h2 id="g-wheel" className="section-head__title display">
              The wheel of Veins
            </h2>
            <p className="section-head__lede">
              Each line through the centre is a Vein; its two ends are opposite aspects. The hidden tenth sits at the heart, because it runs
              beneath all the others. Choose a pole.
            </p>
          </div>
        </div>
        <VeinWheel />
      </section>

      <section className="g-section" aria-labelledby="g-sentence">
        <div className="g-section__head">
          <span className="g-num display">II</span>
          <div>
            <h2 id="g-sentence" className="section-head__title display">
              Build a sentence
            </h2>
            <p className="section-head__lede">Pick a noun and a verb. The working is what happens when you say them together.</p>
          </div>
        </div>
        <SentenceBuilder />
      </section>

      <section className="g-section" aria-labelledby="g-tempo">
        <div className="g-section__head">
          <span className="g-num display">III</span>
          <div>
            <h2 id="g-tempo" className="section-head__title display">
              The Tempo Law
            </h2>
            <p className="section-head__lede">
              The slower the working, the more it does with less. Battles are won by the swift Hands; wars by the slow ones.
            </p>
          </div>
        </div>
        <TempoChart />
      </section>

      <section className="g-section" aria-labelledby="g-matrix">
        <div className="g-section__head">
          <span className="g-num display">IV</span>
          <div>
            <h2 id="g-matrix" className="section-head__title display">
              Concords &amp; Paradoxes
            </h2>
            <p className="section-head__lede">
              Two aspects from different Veins blend into a Concord. The two poles of one Vein held at once make a Paradox. Gold cells are
              named in the Collegium registers; the dark ones have never been recorded — or nobody survived to record them.
            </p>
          </div>
        </div>
        <ConcordMatrix />
      </section>

      <section className="g-section" aria-labelledby="g-fire">
        <div className="g-section__head">
          <span className="g-num display">V</span>
          <div>
            <h2 id="g-fire" className="section-head__title display">
              The Firings
            </h2>
            <p className="section-head__lede">
              Gilders and monsters are graded by kiln heat. Examiners set witness cones around a candidate; the cones slump at the heat of
              her strongest working. Past Seventh Fire, the cones simply melt.
            </p>
          </div>
        </div>
        <Firings />
      </section>

      <section className="g-section" aria-labelledby="g-deeper">
        <div className="g-section__head">
          <span className="g-num display">VI</span>
          <div>
            <h2 id="g-deeper" className="section-head__title display">
              The deeper grammar
            </h2>
          </div>
        </div>
        <div className="card-grid">
          {['ichor', 'awakening', 'sigils-and-laws', 'stitches', 'the-craze', 'gilding', 'grades-and-firings', 'the-pale-and-the-raw']
            .map((s) => codex.entries[s])
            .filter(Boolean)
            .map((e) => (
              <EntryCard key={e.slug} entry={e} />
            ))}
        </div>
      </section>
    </div>
  );
}

/* ── I. Vein wheel ───────────────────────────────────────────────────────── */

function VeinWheel() {
  const codex = useCodex();
  const [sel, setSel] = useState<string>('flame');
  const veins = entriesOf(codex, 'veins').filter((v) => !v.data.hidden);
  const C = 320;
  const R = 232;

  const poles: { slug: string; x: number; y: number; ang: number; vein: string }[] = [];
  veins.forEach((v, i) => {
    const [a, b] = strs(v.data.poles);
    const ang = (i * 20 - 90) * (Math.PI / 180);
    poles.push({ slug: a, x: C + Math.cos(ang) * R, y: C + Math.sin(ang) * R, ang, vein: v.slug });
    poles.push({ slug: b, x: C - Math.cos(ang) * R, y: C - Math.sin(ang) * R, ang: ang + Math.PI, vein: v.slug });
  });
  const hidden = [
    { slug: 'seam', x: C - 44, y: C },
    { slug: 'sunder', x: C + 44, y: C },
  ];
  const e = codex.entries[sel];
  const selPole = poles.find((p) => p.slug === sel);
  const opp = e ? str(e.data.opposite) : undefined;

  const pick = (s: string) => setSel(s);
  const key = (s: string) => (ev: React.KeyboardEvent) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      pick(s);
    }
  };

  return (
    <div className="wheel">
      <svg viewBox="0 0 640 640" className="wheel__svg" role="group" aria-label="The wheel of Veins: choose an aspect">
        <circle cx={C} cy={C} r={R} fill="none" stroke="var(--rule-2)" strokeWidth="1" />
        <circle cx={C} cy={C} r={R + 44} fill="none" stroke="var(--rule)" strokeWidth="0.8" strokeDasharray="2 6" />
        {veins.map((v, i) => {
          const ang = (i * 20 - 90) * (Math.PI / 180);
          const active = selPole?.vein === v.slug;
          return (
            <line
              key={v.slug}
              x1={C + Math.cos(ang) * (R - 30)}
              y1={C + Math.sin(ang) * (R - 30)}
              x2={C - Math.cos(ang) * (R - 30)}
              y2={C - Math.sin(ang) * (R - 30)}
              stroke={active ? 'var(--gold)' : 'var(--rule-2)'}
              strokeWidth={active ? 1.8 : 0.9}
              className="wheel__spoke"
            />
          );
        })}
        <circle cx={C} cy={C} r="86" fill="var(--ground)" stroke="var(--rule-2)" />
        <path d={`M${C - 70} ${C} H${C + 70}`} stroke="var(--rule)" />
        <text x={C} y={C - 50} textAnchor="middle" className="wheel__center-label">
          THE HIDDEN VEIN
        </text>
        {[...poles, ...hidden].map((p) => {
          const color = aspectColor(codex, p.slug);
          const active = sel === p.slug;
          const isOpp = opp === p.slug;
          const label = codex.entries[p.slug]?.title ?? p.slug;
          const isHidden = p.slug === 'seam' || p.slug === 'sunder';
          const r = isHidden ? 24 : 27;
          const ang = 'ang' in p ? (p as { ang: number }).ang : 0;
          return (
            <g
              key={p.slug}
              className={`wheel__pole ${active ? 'is-active' : ''} ${isOpp ? 'is-opp' : ''}`}
              role="button"
              tabIndex={0}
              aria-label={`${label}${active ? ' (selected)' : ''}`}
              aria-pressed={active}
              onClick={() => pick(p.slug)}
              onKeyDown={key(p.slug)}
              style={{ ['--asp' as string]: color } as React.CSSProperties}
            >
              <circle cx={p.x} cy={p.y} r={r + 6} fill="transparent" />
              <circle cx={p.x} cy={p.y} r={r} className="wheel__disc" />
              <g transform={`translate(${p.x - 12} ${p.y - 12})`}>
                <path d={ASPECT_GLYPHS[p.slug]?.d} fill="none" stroke="rgba(12,8,4,.78)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                {ASPECT_GLYPHS[p.slug]?.dots?.map(([x, y, rr], j) => <circle key={j} cx={x} cy={y} r={rr} fill="rgba(12,8,4,.78)" />)}
              </g>
              {!isHidden ? (
                <text
                  x={C + Math.cos(ang) * (R + 54)}
                  y={C + Math.sin(ang) * (R + 54) + 5}
                  textAnchor="middle"
                  className="wheel__label"
                >
                  {label}
                </text>
              ) : (
                <text x={p.x} y={p.y + 42} textAnchor="middle" className="wheel__label wheel__label--small">
                  {label}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      {e ? (
        <aside className="wheel__panel" style={{ ['--asp' as string]: aspectColor(codex, sel) } as React.CSSProperties} aria-live="polite">
          <p className="eyebrow">
            {codex.entries[str(e.data.vein) ?? '']?.title} · {str(e.data.pigment)}
          </p>
          <h3 className="wheel__title display">{e.title}</h3>
          <p className="epithet">{e.epithet}</p>
          <p className="wheel__essence">{str(e.data.essence)}</p>
          <ul className="manifest">
            {strs(e.data.manifestations)
              .slice(0, 4)
              .map((m) => (
                <li key={m}>{m}</li>
              ))}
          </ul>
          <p className="wheel__weak">
            <span className="eyebrow">Weakness</span> {str(e.data.weakness)}
          </p>
          <div className="chip-row">
            <a className="btn btn--sm btn--gold" href={entryHash('aspects', e.slug)}>
              Read {e.title}
            </a>
            {opp ? (
              <button type="button" className="btn btn--sm" onClick={() => pick(opp)}>
                Opposite: {codex.entries[opp]?.title}
              </button>
            ) : null}
          </div>
        </aside>
      ) : null}
    </div>
  );
}

/* ── II. Sentence builder ────────────────────────────────────────────────── */

function SentenceBuilder() {
  const codex = useCodex();
  const [a, setA] = useState<AspectId>('flame');
  const [h, setH] = useState<HandId>('loose');
  const asp = codex.entries[a];
  const hand = codex.entries[h];
  return (
    <div className="sentence">
      <div className="sentence__pickers">
        <fieldset className="picker">
          <legend className="eyebrow">Noun · aspect</legend>
          <div className="picker__grid picker__grid--aspects">
            {ASPECT_ORDER.map((s) => (
              <button
                key={s}
                type="button"
                className={`pick ${a === s ? 'is-on' : ''}`}
                style={{ ['--asp' as string]: aspectColor(codex, s) } as React.CSSProperties}
                aria-pressed={a === s}
                onClick={() => setA(s)}
              >
                <Glyph g={ASPECT_GLYPHS[s]} size={18} width={1.7} />
                <span>{codex.entries[s]?.title ?? s}</span>
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset className="picker">
          <legend className="eyebrow">Verb · Hand</legend>
          <div className="picker__grid picker__grid--hands">
            {HAND_ORDER.map((s) => (
              <button key={s} type="button" className={`pick pick--hand ${h === s ? 'is-on' : ''}`} aria-pressed={h === s} onClick={() => setH(s)}>
                <Glyph g={HAND_GLYPHS[s]} size={18} width={1.7} />
                <span>{codex.entries[s]?.title ?? s}</span>
              </button>
            ))}
          </div>
        </fieldset>
      </div>
      <output className="sentence__out" style={{ ['--asp' as string]: aspectColor(codex, a) } as React.CSSProperties} aria-live="polite">
        <span className="sentence__formula display">
          <span className="sentence__noun">{asp?.title}</span>
          <span className="sentence__dot">·</span>
          <span>{hand?.title}</span>
        </span>
        <span className="sentence__text">{WORKINGS[a][h]}</span>
        <span className="sentence__links">
          <a href={entryHash('aspects', a)}>{asp?.title}</a>
          <a href={entryHash('hands', h)}>{hand?.title}</a>
          <a href="#forge">Take it to the Forge →</a>
        </span>
      </output>
    </div>
  );
}

/* ── III. Tempo chart ───────────────────────────────────────────────────── */

const COST: Record<HandId, number> = { kindle: 1.3, loose: 1.4, bend: 1.0, forge: 1.1, ward: 0.85, etch: 0.7 };

function TempoChart() {
  const codex = useCodex();
  const hands = HAND_ORDER.map((s) => codex.entries[s]).filter(Boolean);
  const W = 720;
  const H = 280;
  const pad = { l: 64, r: 48, t: 30, b: 56 };
  const cw = (W - pad.l - pad.r) / hands.length;
  const maxCost = 1.5;
  const y = (v: number) => pad.t + (1 - v / maxCost) * (H - pad.t - pad.b);
  const ty = (t: number) => pad.t + (1 - t / 5) * (H - pad.t - pad.b);
  const pts = hands.map((e, i) => [pad.l + cw * i + cw / 2, ty(Number(e.data.tempo))]);
  return (
    <figure className="tempo">
      <div className="tempo__scroll">
        <svg viewBox={`0 0 ${W} ${H}`} className="tempo__svg" role="img" aria-label="Ichor cost per effect falls as working time rises, from Kindle to Etch">
          {[0.5, 1, 1.5].map((v) => (
            <g key={v}>
              <line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} stroke="var(--rule)" strokeDasharray="2 4" />
              <text x={pad.l - 10} y={y(v) + 4} textAnchor="end" className="chart-tick">
                ×{v}
              </text>
            </g>
          ))}
          {hands.map((e, i) => {
            const c = COST[e.slug as HandId];
            const x = pad.l + cw * i + cw * 0.22;
            return (
              <g key={e.slug}>
                <rect x={x} y={y(c)} width={cw * 0.56} height={y(0) - y(c)} fill="color-mix(in oklab, var(--gold) 70%, transparent)" />
                <text x={x + cw * 0.28} y={y(c) - 8} textAnchor="middle" className="chart-val">
                  ×{c}
                </text>
                <text x={pad.l + cw * i + cw / 2} y={H - pad.b + 22} textAnchor="middle" className="chart-cat">
                  {e.title}
                </text>
                <text x={pad.l + cw * i + cw / 2} y={H - pad.b + 40} textAnchor="middle" className="chart-tick">
                  {String(e.data.tempoName).toLowerCase()}
                </text>
              </g>
            );
          })}
          <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke="var(--seal-ink)" strokeWidth="2" />
          {pts.map((p, i) => (
            <circle key={i} cx={p[0]} cy={p[1]} r="4" fill="var(--ground)" stroke="var(--seal-ink)" strokeWidth="2" />
          ))}
          <line x1={pad.l} x2={W - pad.r} y1={y(0)} y2={y(0)} stroke="var(--ink-3)" />
          {[1, 3, 5].map((t) => (
            <text key={t} x={W - pad.r + 4} y={ty(t) + 4} className="chart-tick" fill="var(--seal-ink)">
              {t}
            </text>
          ))}
          <text x={pad.l - 10} y={pad.t - 10} textAnchor="end" className="chart-tick">cost</text>
          <text x={W - pad.r + 4} y={pad.t - 10} className="chart-tick">tempo</text>
        </svg>
      </div>
      <figcaption className="tempo__legend">
        <span>
          <i className="lg lg--bar" /> ichor cost per unit of effect (lower is cheaper)
        </span>
        <span>
          <i className="lg lg--line" /> time to form a working, 1–5
        </span>
      </figcaption>
    </figure>
  );
}

/* ── IV. Concord matrix ─────────────────────────────────────────────────── */

function ConcordMatrix() {
  const codex = useCodex();
  const [hover, setHover] = useState<string | null>(null);
  const concords = entriesOf(codex, 'concords');
  const byPair = useMemo(() => {
    const m = new Map<string, string>();
    concords.forEach((c) => {
      const [a, b] = strs(c.data.poles);
      m.set([a, b].sort().join('|'), c.slug);
    });
    return m;
  }, [concords]);
  const cell = 30;
  const off = 34;
  const n = SURFACE.length;
  const size = off + n * cell + 2;
  const hv = hover ? codex.entries[hover] : undefined;
  const named = concords.filter((c) => c.data.kind === 'concord').length;

  return (
    <div className="matrix">
      <div className="matrix__scroll">
        <svg viewBox={`0 0 ${size} ${size}`} className="matrix__svg" role="grid" aria-label={`Concord matrix: ${named} named Concords and ${concords.length - named} Paradoxes`}>
          {SURFACE.map((s, i) => (
            <g key={s} style={{ ['--asp' as string]: aspectColor(codex, s) } as React.CSSProperties}>
              <g transform={`translate(${off + i * cell + 5} 6) scale(0.85)`}>
                <path d={ASPECT_GLYPHS[s].d} fill="none" stroke="color-mix(in oklab, var(--asp) var(--asp-mix), var(--ink))" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </g>
              <g transform={`translate(6 ${off + i * cell + 5}) scale(0.85)`}>
                <path d={ASPECT_GLYPHS[s].d} fill="none" stroke="color-mix(in oklab, var(--asp) var(--asp-mix), var(--ink))" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            </g>
          ))}
          {SURFACE.map((a, i) =>
            SURFACE.map((b, j) => {
              if (j <= i) return null;
              const slug = byPair.get([a, b].sort().join('|'));
              const x = off + j * cell;
              const yy = off + i * cell;
              const ca = aspectColor(codex, a);
              const cb = aspectColor(codex, b);
              if (!slug) {
                return <circle key={`${a}${b}`} cx={x + cell / 2} cy={yy + cell / 2} r="1.4" fill="var(--rule-2)" />;
              }
              const e = codex.entries[slug];
              const paradox = e.data.kind === 'paradox';
              return (
                <g
                  key={slug}
                  className={`matrix__cell ${hover === slug ? 'is-hover' : ''}`}
                  role="gridcell"
                  tabIndex={0}
                  aria-label={`${codex.entries[a]?.title} and ${codex.entries[b]?.title}: ${e.title}${paradox ? ' (Paradox)' : ''}`}
                  onMouseEnter={() => setHover(slug)}
                  onFocus={() => setHover(slug)}
                  onClick={() => go(entryHash('concords', slug))}
                  onKeyDown={(ev) => {
                    if (ev.key === 'Enter') go(entryHash('concords', slug));
                  }}
                >
                  <path d={`M${x + 2} ${yy + 2} H${x + cell - 2} L${x + 2} ${yy + cell - 2}Z`} fill={`color-mix(in oklab, ${ca} var(--asp-mix), var(--ink))`} />
                  <path d={`M${x + cell - 2} ${yy + 2} V${yy + cell - 2} H${x + 2}Z`} fill={`color-mix(in oklab, ${cb} var(--asp-mix), var(--ink))`} />
                  <rect x={x + 2} y={yy + 2} width={cell - 4} height={cell - 4} fill="none" stroke={paradox ? 'var(--gold-hi)' : 'var(--ground)'} strokeWidth={paradox ? 2 : 1} />
                </g>
              );
            }),
          )}
        </svg>
      </div>
      <aside className="matrix__panel" aria-live="polite">
        {hv ? (
          <>
            <p className="eyebrow">{hv.data.kind === 'paradox' ? 'Paradox' : 'Concord'} · {str(hv.data.rarity)}</p>
            <h3 className="display matrix__title">{hv.title}</h3>
            <p className="chip-row">
              {strs(hv.data.poles).map((p) => (
                <span key={p} className="chip" style={{ ['--asp' as string]: aspectColor(codex, p) } as React.CSSProperties}>
                  <Glyph g={ASPECT_GLYPHS[p]} size={16} width={1.7} />
                  {codex.entries[p]?.title}
                </span>
              ))}
            </p>
            <p className="matrix__sum">{hv.summary}</p>
            <a className="btn btn--sm btn--gold" href={entryHash('concords', hv.slug)}>
              Read {hv.title}
            </a>
          </>
        ) : (
          <>
            <p className="eyebrow">Registers of the Collegium</p>
            <p className="matrix__count display">
              {named}
              <span> of 144</span>
            </p>
            <p className="matrix__sum">
              pairings have a name. Gold-framed cells on the diagonal are Paradoxes. Point at a cell to read it; choose it to open the entry.
            </p>
            <p className="matrix__sum muted">
              The tenth Paradox, <a className="xref" href={entryHash('concords', 'the-golden-repair')}>the Golden Repair</a>, sits outside the grid with the
              Hidden Vein.
            </p>
          </>
        )}
      </aside>
    </div>
  );
}

/* ── V. Firings ─────────────────────────────────────────────────────────── */

const FIRINGS: Grade[] = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'gilded'];

function Firings() {
  const codex = useCodex();
  const chars = entriesOf(codex, 'characters');
  const creatures = entriesOf(codex, 'creatures');
  return (
    <div className="firings">
      <ol className="firings__row">
        {FIRINGS.map((g) => {
          const people = chars.filter((c) => c.data.grade === g);
          const beasts = creatures.filter((c) => c.data.grade === g || (g === 'gilded' && c.data.grade === 'calamity'));
          return (
            <li key={g} className={`firing firing--${g}`}>
              <ConeIcon grade={g} size={56} />
              <span className="firing__name">{GRADE_LABEL[g]}</span>
              <span className="firing__heat mono">{GRADE_HEAT[g] ? `${GRADE_HEAT[g]}°` : 'past the cone'}</span>
              <ul className="firing__people">
                {people.map((p) => (
                  <li key={p.slug}>
                    <a className="xref" href={entryHash('characters', p.slug)}>
                      {p.title}
                    </a>
                  </li>
                ))}
              </ul>
              {beasts.length ? (
                <span className="firing__beasts mono">
                  {beasts.length} {g === 'gilded' ? 'calamity-class ' : ''}creature{beasts.length > 1 ? 's' : ''}
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

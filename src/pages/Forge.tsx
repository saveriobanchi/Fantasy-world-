/**
 * The Forge — build a technique with the grammar of ichor, see its Law, Limit,
 * Price, grade and risk, and keep it in your own grimoire. Includes the
 * Awakening, a short questionnaire that finds your affinity and Grip.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { useCodex, aspectColor, str } from '../lib/codex';
import { entryHash, GRADE_LABEL, type Grade } from '../lib/codex-types';
import { Glyph, ASPECT_GLYPHS, HAND_GLYPHS, Icon } from '../art/glyphs';
import { Sigil } from '../art/Sigil';
import { CrackRule } from '../art/Crack';
import { rng, pick } from '../lib/rng';
import { load, save } from '../lib/store';
import {
  ASPECT_ORDER,
  HAND_ORDER,
  WORKINGS,
  ASPECT_ROOT,
  HAND_PARTICLE,
  HAND_GLOSS,
  ASPECT_NOUNS,
  HAND_FORMS,
  type AspectId,
  type HandId,
} from '../lib/workings';
import { PageHero } from '../components/PageHero';

type Target = 'self' | 'touch' | 'one' | 'many' | 'place';
type Duration = 'instant' | 'sustained' | 'lasting';

const TARGETS: { id: Target; label: string; clause: string; mult: number }[] = [
  { id: 'self', label: 'Yourself', clause: 'upon the gilder alone', mult: 0.8 },
  { id: 'touch', label: 'By touch', clause: 'upon whatever the gilder touches', mult: 1 },
  { id: 'one', label: 'One target', clause: 'upon one chosen target within sight', mult: 1.2 },
  { id: 'many', label: 'Many', clause: 'upon every chosen target within a stone’s throw', mult: 1.6 },
  { id: 'place', label: 'A place', clause: 'throughout a bounded place the gilder has walked', mult: 1.8 },
];

const DURATIONS: { id: Duration; label: string; clause: string; mult: number; tempo: number }[] = [
  { id: 'instant', label: 'An instant', clause: 'for a single heartbeat', mult: 1, tempo: 0 },
  { id: 'sustained', label: 'Sustained', clause: 'for as long as the gilder holds it', mult: 1.3, tempo: 0 },
  { id: 'lasting', label: 'Lasting', clause: 'until the working is broken or the condition met', mult: 1.7, tempo: 1 },
];

const STITCHES: { id: string; vow: string; price: string; pressure: number }[] = [
  { id: 'open-palm', vow: 'Speak the Law aloud to the enemy before working it.', price: 'Every foe knows exactly what is coming.', pressure: 1 },
  { id: 'lidded-eye', vow: 'Keep one eye closed by vow, for life.', price: 'Half the world, gone, forever.', pressure: 1 },
  { id: 'single-name', vow: 'Work no other technique on any day this one is used.', price: 'A gilder of one sentence.', pressure: 2 },
  { id: 'dusk', vow: 'It may be worked only between sunset and moonrise.', price: 'Useless for most of every day.', pressure: 2 },
  { id: 'blood', vow: 'Every working draws the gilder’s own blood.', price: 'A scar for every casting.', pressure: 1 },
  { id: 'named-foe', vow: 'It may be turned on one person only, named at the vow.', price: 'Against anyone else, nothing at all.', pressure: 3 },
  { id: 'no-retreat', vow: 'Once begun, the gilder may not step back until it ends.', price: 'There is no running away.', pressure: 1 },
  { id: 'witnessed', vow: 'It works only while someone the gilder loves is watching.', price: 'Alone, it fails. So do they.', pressure: 2 },
];

const HAND_BASE: Record<HandId, { power: number; cost: number; tempo: number }> = {
  kindle: { power: 2.2, cost: 1.3, tempo: 1 },
  loose: { power: 3, cost: 1.4, tempo: 2 },
  bend: { power: 2.6, cost: 1, tempo: 3 },
  forge: { power: 2.8, cost: 1.1, tempo: 3 },
  ward: { power: 2.4, cost: 0.85, tempo: 4 },
  etch: { power: 2.5, cost: 0.7, tempo: 5 },
};

const TEMPO_NAME = ['', 'Swift', 'Quick', 'Measured', 'Slow', 'Slowest'];

interface ForgeState {
  aspects: AspectId[];
  hand: HandId;
  target: Target;
  duration: Duration;
  stitches: string[];
  seed: number;
  name: string;
}

interface Saved extends ForgeState {
  id: string;
  title: string;
  created: number;
}

const DEFAULT: ForgeState = { aspects: ['flame', 'tempest'], hand: 'loose', target: 'one', duration: 'instant', stitches: [], seed: 1, name: '' };

function gradeFor(power: number, kind: string): Grade {
  if (kind === 'forbidden') return 'gilded';
  const steps: [number, Grade][] = [
    [2.6, 'first'],
    [3.4, 'second'],
    [4.4, 'third'],
    [5.6, 'fourth'],
    [7, 'fifth'],
    [8.8, 'sixth'],
    [11, 'seventh'],
  ];
  for (const [t, g] of steps) if (power < t) return g;
  return 'gilded';
}

export function Forge() {
  const codex = useCodex();
  const [s, setS] = useState<ForgeState>(() => load<ForgeState>('forge:draft', DEFAULT));
  const [saved, setSaved] = useState<Saved[]>(() => load<Saved[]>('forge:grimoire', []));
  const [toast, setToast] = useState<{ text: string; undo?: () => void } | null>(null);
  const [gilded, setGilded] = useState(0);
  const [tab, setTab] = useState<'forge' | 'awaken'>('forge');

  useEffect(() => save('forge:draft', s), [s]);
  useEffect(() => save('forge:grimoire', saved), [saved]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(t);
  }, [toast]);

  const veinOf = (a: string) => str(codex.entries[a]?.data.vein);

  const result = useMemo(() => {
    const [a1, a2] = s.aspects;
    const forbidden = s.aspects.some((a) => a === 'seam' || a === 'sunder');
    let kind = 'simple';
    let concord: string | undefined;
    if (a2) {
      if (veinOf(a1) === veinOf(a2)) kind = 'paradox';
      else kind = 'concord';
      const found = Object.values(codex.entries).find(
        (e) => e.collection === 'concords' && [...(e.data.poles as string[])].sort().join('|') === [a1, a2].sort().join('|'),
      );
      concord = found?.slug;
    }
    if (forbidden) kind = 'forbidden';
    const base = HAND_BASE[s.hand];
    const tgt = TARGETS.find((t) => t.id === s.target)!;
    const dur = DURATIONS.find((d) => d.id === s.duration)!;
    const stitches = STITCHES.filter((x) => s.stitches.includes(x.id));
    const pressure = stitches.reduce((n, x) => n + x.pressure, 0);
    const kindMult = { simple: 1, concord: concord ? 1.4 : 1.25, paradox: 2.2, forbidden: 3 }[kind as 'simple'] ?? 1;
    const power = base.power * tgt.mult * dur.mult * kindMult * (1 + pressure * 0.22);
    const weight = Math.min(10, Math.max(1, Math.round(base.cost * tgt.mult * dur.mult * kindMult * 2.2 / (1 + pressure * 0.12))));
    const tempo = Math.min(5, base.tempo + dur.tempo);
    let risk = 3 + pressure * 6 + (kind === 'paradox' ? 24 : 0) + (kind === 'forbidden' ? 58 : 0) + (kind === 'concord' && !concord ? 12 : 0) + (tgt.id === 'many' || tgt.id === 'place' ? 4 : 0) - (tempo - 1) * 2;
    risk = Math.max(1, Math.min(97, Math.round(risk)));
    const grade = gradeFor(power, kind);

    // name
    const r = rng(`${s.seed}:${s.aspects.join('-')}:${s.hand}`);
    let noun = pick(r, ASPECT_NOUNS[a1]);
    if (concord) noun = codex.entries[concord].title;
    else if (a2) noun = `${pick(r, ASPECT_NOUNS[a2])}-${noun.toLowerCase()}`;
    const title = s.name.trim() || pick(r, HAND_FORMS[s.hand]).replace('{N}', noun);
    const incant = `${HAND_PARTICLE[s.hand]} ${a1 ? ASPECT_ROOT[a1] : ''}${a2 ? '-' + ASPECT_ROOT[a2] : ''}, ora`;
    const gloss = `${HAND_GLOSS[s.hand]}, ${a1 ? codex.entries[a1]?.title.toLowerCase() : ''}${a2 ? ' and ' + codex.entries[a2]?.title.toLowerCase() : ''}; gold.`;

    const working = a1 ? WORKINGS[a1][s.hand] : '';
    const second = a2 ? WORKINGS[a2][s.hand] : '';
    const law = a1
      ? `${working.replace(/\.$/, '')}${a2 ? `, joined with ${codex.entries[a2]?.title}: ${second.charAt(0).toLowerCase()}${second.slice(1).replace(/\.$/, '')}` : ''} — ${tgt.clause}, ${dur.clause}.`
      : '';
    const weak = (a: AspectId | undefined) => (a ? String(codex.entries[a]?.data.weakness ?? '').split('. ')[0].replace(/\.$/, '') + '.' : '');
    const limit = [weak(a1), a2 ? weak(a2) : '', tempo >= 4 ? 'Too slow to answer a sudden blow.' : tempo <= 1 ? 'Reaches no farther than the gilder’s own skin and steel.' : '']
      .filter(Boolean)
      .join(' ');
    const priceBits = [
      `${weight} measure${weight > 1 ? 's' : ''} of ichor each working.`,
      ...stitches.map((x) => x.price),
      kind === 'paradox' ? 'Holding opposites splits the gilder’s attention; a lapse turns the working on its maker.' : '',
      kind === 'forbidden' ? 'The Hidden Vein opens a matching wound in its gilder, and the Cauterists will come.' : '',
    ].filter(Boolean);
    return { kind, concord, power, weight, tempo, risk, grade, title, incant, gloss, law, limit, price: priceBits.join(' ') };
  }, [s, codex]);

  const toggleAspect = (a: AspectId) => {
    setS((cur) => {
      if (cur.aspects.includes(a)) return { ...cur, aspects: cur.aspects.filter((x) => x !== a) };
      const next = cur.aspects.length >= 2 ? [cur.aspects[1], a] : [...cur.aspects, a];
      return { ...cur, aspects: next as AspectId[] };
    });
  };
  const toggleStitch = (id: string) =>
    setS((cur) => {
      if (cur.stitches.includes(id)) return { ...cur, stitches: cur.stitches.filter((x) => x !== id) };
      if (cur.stitches.length >= 3) return cur;
      return { ...cur, stitches: [...cur.stitches, id] };
    });

  const gild = () => {
    if (!s.aspects.length) return;
    const entry: Saved = { ...s, id: `${Date.now()}`, title: result.title, created: Date.now() };
    setSaved((list) => [entry, ...list].slice(0, 60));
    setGilded((n) => n + 1);
    setToast({ text: `“${result.title}” is set in your grimoire.` });
  };

  const remove = (id: string) => {
    const before = saved;
    setSaved((list) => list.filter((x) => x.id !== id));
    setToast({ text: 'Technique struck from your grimoire.', undo: () => setSaved(before) });
  };

  const copy = async () => {
    const text = `${result.title}\n${result.kind === 'simple' ? 'Working' : result.kind} · ${GRADE_LABEL[result.grade]} · ${s.hand}\nIncantation: ${result.incant}\nLaw: ${result.law}\nLimit: ${result.limit}\nPrice: ${result.price}`;
    try {
      await navigator.clipboard.writeText(text);
      setToast({ text: 'Copied to your clipboard.' });
    } catch {
      setToast({ text: 'Your browser refused the clipboard. Select the card text to copy it.' });
    }
  };

  const kindLabel = { simple: 'Simple working', concord: result.concord ? `Concord · ${codex.entries[result.concord].title}` : 'Unrecorded Concord', paradox: `Paradox${result.concord ? ' · ' + codex.entries[result.concord].title : ''}`, forbidden: 'Forbidden · the Hidden Vein' }[result.kind as 'simple'];

  return (
    <div className="forge">
      <PageHero page="forge" className="forge__head">
        <p className="eyebrow">
          <b>The Forge</b> · a game of the Gilded Art
        </p>
        <h1 className="page-head__title display">Forge a technique</h1>
        <p className="page-head__lede">
          Choose up to two aspects and a Hand, shape the working, bind it with Stitches if you dare. The Forge tells you its Law, Limit and Price, the Firing
          it would need, and how likely it is to unravel. Gild the ones you like into your own grimoire.
        </p>
        <div className="forge__tabs" role="tablist" aria-label="Forge mode">
          <button role="tab" type="button" aria-selected={tab === 'forge'} className={tab === 'forge' ? 'is-on' : ''} onClick={() => setTab('forge')}>
            The anvil
          </button>
          <button role="tab" type="button" aria-selected={tab === 'awaken'} className={tab === 'awaken' ? 'is-on' : ''} onClick={() => setTab('awaken')}>
            Find your Grip
          </button>
        </div>
      </PageHero>
      <CrackRule seed="forge" animate />

      {tab === 'awaken' ? (
        <Awakening
          onUse={(a, h) => {
            setS((cur) => ({ ...cur, aspects: [a], hand: h, seed: cur.seed + 1, name: '' }));
            setTab('forge');
          }}
        />
      ) : (
        <div className="forge__grid">
          <div className="forge__controls">
            <fieldset className="picker">
              <legend className="eyebrow">
                I · Aspects <span className="muted">— choose up to two</span>
              </legend>
              <div className="picker__grid picker__grid--aspects">
                {ASPECT_ORDER.map((a) => {
                  const on = s.aspects.includes(a);
                  const hidden = a === 'seam' || a === 'sunder';
                  return (
                    <button
                      key={a}
                      type="button"
                      className={`pick ${on ? 'is-on' : ''} ${hidden ? 'pick--hidden' : ''}`}
                      style={{ ['--asp' as string]: aspectColor(codex, a) } as React.CSSProperties}
                      aria-pressed={on}
                      onClick={() => toggleAspect(a)}
                      title={hidden ? 'The Hidden Vein. Forbidden in every realm.' : codex.entries[a]?.summary}
                    >
                      <Glyph g={ASPECT_GLYPHS[a]} size={18} width={1.7} />
                      <span>{codex.entries[a]?.title}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
            <fieldset className="picker">
              <legend className="eyebrow">II · Hand</legend>
              <div className="picker__grid picker__grid--hands">
                {HAND_ORDER.map((h) => (
                  <button key={h} type="button" className={`pick pick--hand ${s.hand === h ? 'is-on' : ''}`} aria-pressed={s.hand === h} onClick={() => setS({ ...s, hand: h })} title={codex.entries[h]?.summary}>
                    <Glyph g={HAND_GLYPHS[h]} size={18} width={1.7} />
                    <span>{codex.entries[h]?.title}</span>
                  </button>
                ))}
              </div>
            </fieldset>
            <div className="forge__row">
              <fieldset className="picker">
                <legend className="eyebrow">III · Upon</legend>
                <div className="seg">
                  {TARGETS.map((t) => (
                    <button key={t.id} type="button" className={s.target === t.id ? 'is-on' : ''} aria-pressed={s.target === t.id} onClick={() => setS({ ...s, target: t.id })}>
                      {t.label}
                    </button>
                  ))}
                </div>
              </fieldset>
              <fieldset className="picker">
                <legend className="eyebrow">IV · For</legend>
                <div className="seg">
                  {DURATIONS.map((d) => (
                    <button key={d.id} type="button" className={s.duration === d.id ? 'is-on' : ''} aria-pressed={s.duration === d.id} onClick={() => setS({ ...s, duration: d.id })}>
                      {d.label}
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>
            <fieldset className="picker">
              <legend className="eyebrow">
                V · Stitches <span className="muted">— up to three; each narrows the flow and raises the pressure</span>
              </legend>
              <div className="stitches">
                {STITCHES.map((x) => {
                  const on = s.stitches.includes(x.id);
                  const full = !on && s.stitches.length >= 3;
                  return (
                    <button key={x.id} type="button" className={`stitch ${on ? 'is-on' : ''}`} aria-pressed={on} disabled={full} onClick={() => toggleStitch(x.id)}>
                      <span className="stitch__mark" aria-hidden="true">
                        {'+'.repeat(x.pressure)}
                      </span>
                      <span>{x.vow}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
            <div className="forge__name">
              <label htmlFor="forge-name" className="eyebrow">
                VI · Name it yourself <span className="muted">— or let the Forge name it</span>
              </label>
              <div className="forge__name-row">
                <input id="forge-name" type="text" placeholder={result.title} value={s.name} maxLength={48} onChange={(e) => setS({ ...s, name: e.target.value })} />
                <button type="button" className="btn btn--sm" onClick={() => setS({ ...s, name: '', seed: s.seed + 1 })} title="Draw another name">
                  <Icon name="shuffle" size={16} /> Another name
                </button>
              </div>
            </div>
          </div>

          <div className="forge__out">
            <article className={`techcard techcard--${result.kind} ${gilded ? 'is-gilded' : ''}`} key={gilded} aria-live="polite">
              {s.aspects.length ? (
                <>
                  <div className="techcard__top">
                    <Sigil seed={result.title} kind="forge" aspects={s.aspects.map((a) => ({ slug: a, color: aspectColor(codex, a) }))} hand={s.hand} size={112} />
                    <div className="techcard__titles">
                      <p className="eyebrow">{kindLabel}</p>
                      <h2 className="techcard__title display">{result.title}</h2>
                      <p className="techcard__incant brush">
                        {result.incant} <span className="muted"> — {result.gloss}</span>
                      </p>
                    </div>
                  </div>
                  <dl className="techcard__stats">
                    <div>
                      <dt>Firing</dt>
                      <dd>{GRADE_LABEL[result.grade]}</dd>
                    </div>
                    <div>
                      <dt>Weight</dt>
                      <dd>
                        <span className="meter" aria-label={`${result.weight} of 10`}>
                          {Array.from({ length: 10 }, (_, i) => (
                            <i key={i} className={i < result.weight ? 'on' : ''} />
                          ))}
                        </span>
                      </dd>
                    </div>
                    <div>
                      <dt>Tempo</dt>
                      <dd>{TEMPO_NAME[result.tempo]}</dd>
                    </div>
                    <div>
                      <dt>Unravel</dt>
                      <dd className={result.risk > 40 ? 'danger' : ''}>{result.risk}%</dd>
                    </div>
                  </dl>
                  <div className="techcard__llp">
                    <p>
                      <span className="eyebrow">Law</span>
                      {result.law}
                    </p>
                    <p>
                      <span className="eyebrow">Limit</span>
                      {result.limit}
                    </p>
                    <p>
                      <span className="eyebrow">Price</span>
                      {result.price}
                    </p>
                  </div>
                  {result.concord ? (
                    <p className="techcard__note">
                      The Collegium knows this blend:{' '}
                      <a className="xref" href={entryHash('concords', result.concord)}>
                        {codex.entries[result.concord].title}
                      </a>
                      .
                    </p>
                  ) : result.kind === 'concord' ? (
                    <p className="techcard__note">No register names this pairing. You would be the first — or the latest of those who did not write it down.</p>
                  ) : null}
                  {result.kind === 'forbidden' ? (
                    <aside className="witness">
                      <span className="witness__sign" aria-hidden="true" />
                      <div className="witness__body">
                        <p>You reached for the Hidden Vein. Two people alive can do that. You have just made a third, on paper. Be careful what you write down.</p>
                      </div>
                    </aside>
                  ) : null}
                  <div className="techcard__actions">
                    <button type="button" className="btn btn--gold" onClick={gild}>
                      <Icon name="forge" /> Gild it
                    </button>
                    <button type="button" className="btn btn--sm" onClick={copy}>
                      <Icon name="copy" size={16} /> Copy
                    </button>
                    <button type="button" className="btn btn--sm btn--ghost" onClick={() => setS(DEFAULT)}>
                      Reset
                    </button>
                  </div>
                </>
              ) : (
                <div className="techcard__empty">
                  <p className="display">An empty anvil</p>
                  <p>Choose at least one aspect to begin. Try Flame and Tempest for lightning, or Brine and Marrow for blood.</p>
                </div>
              )}
            </article>

            <section className="grimoire-list" aria-labelledby="mine-h">
              <h2 id="mine-h" className="section-title">
                <span className="display">Your grimoire</span>
                <span className="mono muted">{saved.length}</span>
              </h2>
              {saved.length ? (
                <ul>
                  {saved.map((x) => (
                    <li key={x.id}>
                      <button type="button" className="grimoire-list__load" onClick={() => setS({ aspects: x.aspects, hand: x.hand, target: x.target, duration: x.duration, stitches: x.stitches, seed: x.seed, name: x.name || x.title })}>
                        <span className="grimoire-list__dots">
                          {x.aspects.map((a) => (
                            <span key={a} className="dot" style={{ ['--asp' as string]: aspectColor(codex, a) } as React.CSSProperties} />
                          ))}
                        </span>
                        <span>{x.title}</span>
                        <span className="mono muted">{codex.entries[x.hand]?.title}</span>
                      </button>
                      <button type="button" className="icon-btn" aria-label={`Strike ${x.title} from your grimoire`} onClick={() => remove(x.id)}>
                        <Icon name="trash" size={16} />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="muted">Nothing gilded yet. Techniques you gild are kept in this browser, ready to reopen.</p>
              )}
            </section>
          </div>
        </div>
      )}

      {toast ? (
        <div className="toast" role="status">
          <span>{toast.text}</span>
          {toast.undo ? (
            <button
              type="button"
              onClick={() => {
                toast.undo?.();
                setToast(null);
              }}
            >
              Undo
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

/* ── The Awakening ──────────────────────────────────────────────────────── */

type Weights = Partial<Record<AspectId | HandId, number>>;
const QUESTIONS: { q: string; a: { t: string; w: Weights }[] }[] = [
  {
    q: 'At your First Crack, what broke you open?',
    a: [
      { t: 'Grief, for someone I could not save.', w: { root: 2, echo: 2, rot: 1 } },
      { t: 'Rage, at someone who should have known better.', w: { flame: 3, tempest: 1 } },
      { t: 'Fear, alone, in the dark.', w: { gloam: 2, hollow: 2, veil: 1 } },
      { t: 'Love, too much of it at once.', w: { mirror: 3, gleam: 1 } },
      { t: 'Wonder, at something no one else could see.', w: { verity: 2, omen: 2, gleam: 1 } },
      { t: 'Stubbornness. I refused to die.', w: { marrow: 3, torpor: 1, bone: 1 } },
    ],
  },
  {
    q: 'Where do you go when you need to think?',
    a: [
      { t: 'Somewhere high, where the wind is.', w: { tempest: 2, omen: 1 } },
      { t: 'Into water: a bath, a river, the sea.', w: { brine: 3, echo: 1 } },
      { t: 'A workshop. My hands think for me.', w: { bone: 2, flame: 1, heft: 1 } },
      { t: 'A garden, or deep in a forest.', w: { root: 2, rot: 1 } },
      { t: 'A quiet room with a single lamp.', w: { verity: 2, gleam: 1, frost: 1 } },
      { t: 'Nowhere. I keep moving.', w: { hollow: 2, tempest: 1 } },
    ],
  },
  {
    q: 'Someone you trust lies to you. You…',
    a: [
      { t: 'Say so, at once.', w: { loose: 2, kindle: 1 } },
      { t: 'Let them, and remember.', w: { etch: 3, frost: 1 } },
      { t: 'Ask questions until the lie collapses.', w: { bend: 2, verity: 1 } },
      { t: 'Make sure it cannot hurt anyone I protect.', w: { ward: 3 } },
      { t: 'Build my own version of the truth.', w: { forge: 2, veil: 1 } },
      { t: 'Shrug. I trust myself, not them.', w: { kindle: 2, marrow: 1 } },
    ],
  },
  {
    q: 'In a fight, you are the one who…',
    a: [
      { t: '…strikes first.', w: { loose: 3 } },
      { t: '…holds the line.', w: { ward: 3, torpor: 1 } },
      { t: '…takes the battlefield apart and rearranges it.', w: { bend: 3 } },
      { t: '…won it the night before.', w: { etch: 3 } },
      { t: '…brought the right weapon.', w: { forge: 3 } },
      { t: '…simply does not fall down.', w: { kindle: 3 } },
    ],
  },
  {
    q: 'What would you give up for power?',
    a: [
      { t: 'My comfort.', w: { frost: 2, torpor: 1 } },
      { t: 'My name.', w: { veil: 2, mirror: 1 } },
      { t: 'My memories.', w: { echo: 2, gloam: 1 } },
      { t: 'My future.', w: { omen: 2, rot: 1 } },
      { t: 'My body’s safety.', w: { marrow: 2, flame: 1 } },
      { t: 'Nothing. If it must be taken, I will cut it free.', w: { sunder: 3 } },
    ],
  },
];

function Awakening({ onUse }: { onUse: (a: AspectId, h: HandId) => void }) {
  const codex = useCodex();
  const [answers, setAnswers] = useState<number[]>(() => load<number[]>('awaken:answers', []));
  useEffect(() => save('awaken:answers', answers), [answers]);
  const done = answers.length === QUESTIONS.length;
  const step = Math.min(answers.length, QUESTIONS.length - 1);

  const res = useMemo(() => {
    if (!done) return null;
    const w: Record<string, number> = {};
    answers.forEach((ai, qi) => {
      Object.entries(QUESTIONS[qi].a[ai].w).forEach(([k, v]) => (w[k] = (w[k] ?? 0) + (v ?? 0)));
    });
    const asp = [...ASPECT_ORDER].sort((x, y) => (w[y] ?? 0) - (w[x] ?? 0) || ASPECT_ORDER.indexOf(x) - ASPECT_ORDER.indexOf(y))[0];
    const hand = [...HAND_ORDER].sort((x, y) => (w[y] ?? 0) - (w[x] ?? 0) || HAND_ORDER.indexOf(x) - HAND_ORDER.indexOf(y))[0];
    return { asp, hand };
  }, [answers, done]);

  if (done && res) {
    const a = codex.entries[res.asp];
    const h = codex.entries[res.hand];
    const hidden = res.asp === 'sunder';
    return (
      <section className="awaken awaken--done">
        <div className="awaken__result">
          <Sigil seed={`awaken:${answers.join('')}`} kind="characters" aspects={[{ slug: res.asp, color: aspectColor(codex, res.asp) }]} lines={1} size={180} />
          <div>
            <p className="eyebrow">Your Mark has opened</p>
            <h2 className="display awaken__title">
              {a?.title} · {h?.title}
            </h2>
            <p className="awaken__text">
              Your affinity is <a className="xref" href={entryHash('aspects', res.asp)}>{a?.title}</a>: {String(a?.data.essence ?? '').toLowerCase()} Your Grip
              is <a className="xref" href={entryHash('hands', res.hand)}>{h?.title}</a>, the Hand of {String(h?.data.grip ?? '').toLowerCase()}.
            </p>
            <p className="awaken__temper">{str(a?.data.temperament)}</p>
            {hidden ? (
              <aside className="witness">
                <span className="witness__sign" aria-hidden="true" />
                <div className="witness__body">
                  <p>I see you. There has not been one of you in thirteen hundred years, and now there are two in the same season. Do not tell the Cauterists.</p>
                </div>
              </aside>
            ) : null}
            <div className="chip-row">
              <button type="button" className="btn btn--gold" onClick={() => onUse(res.asp, res.hand)}>
                <Icon name="forge" /> Forge with this
              </button>
              <button type="button" className="btn btn--sm" onClick={() => setAnswers([])}>
                Awaken again
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const Q = QUESTIONS[step];
  return (
    <section className="awaken" aria-labelledby="awaken-q">
      <div className="awaken__progress" aria-label={`Question ${step + 1} of ${QUESTIONS.length}`}>
        {QUESTIONS.map((_, i) => (
          <span key={i} className={i < answers.length ? 'on' : i === step ? 'now' : ''} />
        ))}
      </div>
      <p className="eyebrow">
        Question {step + 1} of {QUESTIONS.length}
      </p>
      <h2 id="awaken-q" className="display awaken__q">
        {Q.q}
      </h2>
      <div className="awaken__answers">
        {Q.a.map((ans, i) => (
          <button key={i} type="button" className="awaken__answer" onClick={() => setAnswers([...answers, i])}>
            <span className="mono">{String.fromCharCode(65 + i)}</span>
            <span>{ans.t}</span>
          </button>
        ))}
      </div>
      {answers.length ? (
        <button type="button" className="btn btn--sm btn--ghost" onClick={() => setAnswers(answers.slice(0, -1))}>
          <Icon name="left" size={16} /> Back
        </button>
      ) : null}
    </section>
  );
}

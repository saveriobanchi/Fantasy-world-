import React, { useMemo } from 'react';
import { useCodex, entriesOf, aspectColor, str, strs } from '../lib/codex';
import { entryHash } from '../lib/codex-types';
import { Vessel } from '../art/Vessel';
import { Crazing } from '../art/Crazing';
import { CrackRule } from '../art/Crack';
import { Glyph, ASPECT_GLYPHS, COLLECTION_GLYPHS, Icon } from '../art/glyphs';
import { EntrySigil } from '../components/bits';
import { rng } from '../lib/rng';
import { WorldMap } from '../components/WorldMap';

const DISPATCHES: { slug: string; figure: string; unit: string; line: string }[] = [
  { slug: 'the-lantern-count', figure: '3,117', unit: 'of 10,000', line: 'lanterns still burn on the northern line.' },
  { slug: 'the-grey-cough', figure: 'I', unit: 'king', line: 'coughs grey in Tessara, and seven Houses count votes.' },
  { slug: 'hadrun-vesh', figure: '∞', unit: 'pilgrims', line: 'march north from the glass to welcome the Second Cut.' },
  { slug: 'vesper-quill', figure: 'VII', unit: 'ledges down', line: 'a Delver heard something climbing.' },
];

const FEATURED = ['kaia-unmended', 'caelen-ashgrove', 'eira-halvard', 'kuragane-jinsei'];

/** An irregular shard outline for each collection card, seeded so it never changes. */
function shardClip(seed: string): string {
  const r = rng('shard:' + seed);
  const j = () => (r() * 7).toFixed(1);
  return `polygon(${j()}% 0%, ${(46 + r() * 10).toFixed(1)}% ${j()}%, 100% ${j()}%, ${100 - +j()}% ${(48 + r() * 10).toFixed(1)}%, 100% 100%, ${(40 + r() * 20).toFixed(1)}% ${100 - +j()}%, 0% 100%, ${j()}% ${(40 + r() * 20).toFixed(1)}%)`;
}

export function Home() {
  const codex = useCodex();
  const veins = entriesOf(codex, 'veins');
  const total = Object.keys(codex.entries).length;
  const featured = FEATURED.map((s) => codex.entries[s]).filter(Boolean);
  const witnessLine = useMemo(
    () =>
      'I have read every word Mehren has written. She is honest, which is rarer than truthful. When she is wrong in these pages, she is wrong in good faith. I will tell you when.',
    [],
  );

  return (
    <div className="home">
      <section className="hero">
        <div className="hero__text">
          <p className="eyebrow hero__eyebrow">
            <b>The Vey Codex</b> · the Glass Archive, Tessara · {codex.meta.year} MC
          </p>
          <h1 className="hero__title display">
            <span className="hero__word">Eskar</span>
            <CrackRule seed="title-crack" height={40} animate className="hero__crack" />
          </h1>
          <p className="hero__sub epithet">The Gilded Wound</p>
          <p className="hero__lede">
            The world is the crust over a wound in heaven. Beneath its skin, the gold still runs. Here are {total} entries on its
            magic, its peoples and houses, its monsters and its history, annotated in the margins by someone who was there for all of it.
          </p>
          <div className="hero__actions">
            <a className="btn btn--gold" href="#codex">
              <Icon name="codex" /> Open the codex
            </a>
            <a className="btn" href="#grimoire">
              <Icon name="grimoire" /> Learn the magic
            </a>
            <a className="btn btn--ghost" href="#forge">
              <Icon name="forge" /> Forge a technique
            </a>
          </div>
          <div className="hero__motto">
            <Crazing text="kai ora" size={30} label="Kai, ora — in the Crazing script" />
            <span>
              <span className="brush">Kai, ora.</span> <span className="muted">Broken, golden. Carved over every Kilnborn forge.</span>
            </span>
          </div>
        </div>
        <div className="hero__art">
          <Vessel />
        </div>
      </section>

      <section className="dispatches" aria-labelledby="dispatch-h">
        <h2 id="dispatch-h" className="eyebrow">
          Dispatches · the year of the Grey Crown
        </h2>
        <ol className="dispatches__list">
          {DISPATCHES.map((d) => {
            const e = codex.entries[d.slug];
            return (
              <li key={d.slug}>
                <a href={e ? entryHash(e.collection, e.slug) : '#chronicle'}>
                  <span className="dispatch__fig display">{d.figure}</span>
                  <span className="dispatch__unit mono">{d.unit}</span>
                  <span className="dispatch__line">{d.line}</span>
                </a>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="veinband" aria-labelledby="veins-h">
        <header className="section-head">
          <p className="eyebrow">
            <b>II</b> · The Ten Veins
          </p>
          <h2 id="veins-h" className="section-head__title display">
            Nine pairs of opposites, and the wound beneath them
          </h2>
          <p className="section-head__lede">
            On nine days the cut crazed outward and every crack became a pair: light and dark, heat and cold, self and other. Every
            spell in Eskar leans toward one end of one of them.
          </p>
        </header>
        <ol className="veinband__list">
          {veins.map((v) => {
            const [a, b] = strs(v.data.poles);
            const pa = codex.entries[a];
            const pb = codex.entries[b];
            const hidden = !!v.data.hidden;
            return (
              <li key={v.slug} className={hidden ? 'is-hidden' : ''}>
                <a href={entryHash('veins', v.slug)}>
                  <span className="veinband__num display">{str(v.data.numeral)}</span>
                  <span className="veinband__poles">
                    {[pa, pb].map((p) =>
                      p ? (
                        <span key={p.slug} className="veinband__pole" style={{ ['--asp' as string]: aspectColor(codex, p.slug) } as React.CSSProperties}>
                          <span className="veinband__swatch">
                            <Glyph g={ASPECT_GLYPHS[p.slug]} size={26} stroke="rgba(10,6,2,.7)" width={1.6} />
                          </span>
                          <span className="veinband__name">{p.title}</span>
                        </span>
                      ) : null,
                    )}
                  </span>
                  <span className="veinband__axis mono">{str(v.data.axis)}</span>
                </a>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="shards" aria-labelledby="shards-h">
        <header className="section-head">
          <p className="eyebrow">
            <b>The codex</b> · fourteen collections
          </p>
          <h2 id="shards-h" className="section-head__title display">
            The world, in shards
          </h2>
        </header>
        <div className="shards__grid">
          {codex.collections.map((c) => (
            <a key={c.id} href={`#${c.id}`} className="shard" style={{ clipPath: shardClip(c.id) }}>
              <span className="shard__num display">{c.numeral}</span>
              <Glyph g={COLLECTION_GLYPHS[c.id]} size={28} className="shard__glyph" />
              <span className="shard__title">{c.title}</span>
              <span className="shard__blurb">{c.blurb}</span>
              <span className="shard__count mono">{codex.order[c.id].length} entries</span>
            </a>
          ))}
        </div>
      </section>

      <section className="witness-band" aria-label="The Witness">
        <CrackRule seed="witness-band" height={22} />
        <blockquote className="witness-band__quote">
          <span className="witness-band__mark" aria-hidden="true" />
          <p>{witnessLine}</p>
          <footer className="mono">Marginalia of the Witness, beside the Vein of Word</footer>
        </blockquote>
        <CrackRule seed="witness-band-2" height={22} />
      </section>

      <section className="personae" aria-labelledby="personae-h">
        <header className="section-head section-head--row">
          <div>
            <p className="eyebrow">
              <b>VII</b> · Dramatis Personae
            </p>
            <h2 id="personae-h" className="section-head__title display">
              Four of the people the year turns on
            </h2>
          </div>
          <a className="btn btn--sm" href="#characters">
            All {codex.order.characters.length} persons <Icon name="right" />
          </a>
        </header>
        <div className="personae__grid">
          {featured.map((e) => (
            <a key={e.slug} className="persona" href={entryHash(e.collection, e.slug)}>
              <EntrySigil entry={e} size={128} />
              <span className="persona__name display">{e.title}</span>
              {e.epithet ? <span className="persona__epithet epithet">{e.epithet}</span> : null}
              <span className="persona__sum">{e.summary}</span>
            </a>
          ))}
        </div>
      </section>

      <section className="atlas-teaser" aria-labelledby="atlas-h">
        <div className="atlas-teaser__text">
          <p className="eyebrow">
            <b>VIII</b> · The Atlas
          </p>
          <h2 id="atlas-h" className="section-head__title display">
            A continent cut in two
          </h2>
          <p className="section-head__lede">
            The Gash runs eleven hundred miles from the Mothwood to the glass of the Sunscar. North of the lantern line, the land goes
            white and quiet. Everything else is somewhere in between.
          </p>
          <a className="btn btn--gold" href="#atlas">
            <Icon name="atlas" /> Open the atlas
          </a>
        </div>
        <a className="atlas-teaser__map" href="#atlas" aria-label="Open the atlas">
          <WorldMap mini />
        </a>
      </section>
    </div>
  );
}

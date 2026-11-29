/** Contents and the general index: every leaf of the codex, gathering by gathering. */
import React from 'react';
import { useCodex, entriesOf } from '../lib/codex';
import { entryHash } from '../lib/codex-types';
import { useReadSet } from '../lib/reading';
import { isSealed } from '../components/bits';
import { Spread } from '../components/Spread';
import { Contents } from '../components/Contents';
import { WORLDS } from '../lib/worlds';

export function CodexIndex() {
  const codex = useCodex();
  const read = useReadSet();
  const total = Object.keys(codex.entries).length;
  return (
    <div className="index">
      <Spread
        seed="codex-index"
        className="spread--contents spread--index"
        label="How to read the codex, and its contents"
        verso={
          <div className="howto">
            <h1 className="howto__title">The Codex</h1>
            <p className="howto__lede">
              {total} leaves in fourteen gatherings, {codex.meta.words.toLocaleString()} words, every reference checked against every other before the
              book was bound.
            </p>
            <ol className="howto__steps">
              <li>
                <span className="sc">To begin,</span> read the <a href={entryHash('lore', 'the-vey-codex')}>foreword</a>, then{' '}
                <a href={entryHash('lore', 'the-grammar-of-ichor')}>the Grammar of Ichor</a>, which explains the Art.
              </li>
              <li>
                <span className="sc">To follow a life,</span> start with <a href={entryHash('characters', 'kaia-unmended')}>Kaia</a> and follow the
                dotted underlines.
              </li>
              <li>
                <span className="sc">To wander,</span> use the thumb index on the fore-edge, or press the die in the running head to open the book at a leaf
                you have not read.
              </li>
            </ol>
            <p className="howto__actions">
              <a className="btn btn--gold" href={entryHash('lore', 'the-vey-codex')}>
                Read the foreword
              </a>
              <a className="btn" href="#web">
                See every link at once
              </a>
            </p>
          </div>
        }
        recto={<Contents compact />}
      />

      <section className="genindex" aria-labelledby="genindex-h">
        <h2 id="genindex-h" className="genindex__title sc">
          General index
        </h2>
        <div className="genindex__cols index__list">
          {codex.collections.map((c) => {
            const entries = entriesOf(codex, c.id);
            return (
              <section
                key={c.id}
                className="genindex__group index__col cloth"
                style={{ ['--cloth' as string]: WORLDS[c.id].color } as React.CSSProperties}
                aria-labelledby={`ix-${c.id}`}
              >
                <h3 id={`ix-${c.id}`} className="genindex__head">
                  <a href={`#${c.id}`}>
                    <span className="genindex__num">{c.numeral}</span> {c.title}
                  </a>
                </h3>
                <ol className="genindex__entries index__entries">
                  {entries.map((e) => {
                    const sealed = isSealed(e, read.size, read);
                    return (
                      <li key={e.slug} className={read.has(e.slug) ? 'is-read' : ''}>
                        <a href={entryHash(e.collection, e.slug)}>
                          <span className="genindex__t">{sealed ? 'a sealed leaf' : e.title}</span>
                          <span className="genindex__f mono">{e.folio.split('·')[1]}</span>
                        </a>
                      </li>
                    );
                  })}
                </ol>
              </section>
            );
          })}
        </div>
      </section>
    </div>
  );
}

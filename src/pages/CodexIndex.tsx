import React from 'react';
import { useCodex, entriesOf } from '../lib/codex';
import { entryHash } from '../lib/codex-types';
import { Glyph, COLLECTION_GLYPHS } from '../art/glyphs';
import { CrackRule } from '../art/Crack';
import { useReadSet } from '../lib/reading';
import { isSealed } from '../components/bits';
import { PageHero } from '../components/PageHero';

export function CodexIndex() {
  const codex = useCodex();
  const read = useReadSet();
  const total = Object.keys(codex.entries).length;
  return (
    <div className="index">
      <PageHero page="codex">
        <p className="eyebrow">
          <b>The Vey Codex</b> · index of shards
        </p>
        <h1 className="page-head__title display">The Codex</h1>
        <p className="page-head__lede">
          {total} entries in fourteen collections, {codex.meta.words.toLocaleString()} words, every one of them cross-checked against the
          others. Start anywhere. The gold will lead you on.
        </p>
        <div className="index__start">
          <a className="btn btn--gold" href={entryHash('lore', 'the-vey-codex')}>
            Begin with the foreword
          </a>
          <a className="btn" href={entryHash('lore', 'the-grammar-of-ichor')}>
            The grammar of ichor
          </a>
          <a className="btn btn--ghost" href={entryHash('characters', 'kaia-unmended')}>
            Meet Kaia
          </a>
        </div>
      </PageHero>
      <CrackRule seed="codex-index" animate />
      <div className="index__list">
        {codex.collections.map((c) => {
          const entries = entriesOf(codex, c.id);
          return (
            <section key={c.id} className="index__col" aria-labelledby={`ix-${c.id}`}>
              <header>
                <span className="index__num display" aria-hidden="true">
                  {c.numeral}
                </span>
                <h2 id={`ix-${c.id}`}>
                  <a href={`#${c.id}`}>
                    <Glyph g={COLLECTION_GLYPHS[c.id]} size={18} /> {c.title}
                  </a>
                </h2>
                <span className="mono muted">{entries.length}</span>
              </header>
              <p className="index__blurb">{c.blurb}</p>
              <ol className="index__entries">
                {entries.map((e) => {
                  const sealed = isSealed(e, read.size, read);
                  return (
                    <li key={e.slug} className={read.has(e.slug) ? 'is-read' : ''}>
                      <a href={entryHash(e.collection, e.slug)}>
                        <span className="mono muted">{e.folio.split('·')[1]}</span>
                        <span>{sealed ? '— sealed —' : e.title}</span>
                      </a>
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>
    </div>
  );
}

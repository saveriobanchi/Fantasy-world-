import React from 'react';
import { useCodex, entriesOf, str } from '../lib/codex';
import { entryHash } from '../lib/codex-types';
import { Glyph, ASPECT_GLYPHS } from '../art/glyphs';
import { Crazing } from '../art/Crazing';
import { CrackRule } from '../art/Crack';
import { resetReading, useReadSet } from '../lib/reading';

export function Colophon() {
  const codex = useCodex();
  const read = useReadSet();
  const aspects = entriesOf(codex, 'aspects');
  return (
    <div className="colophon">
      <header className="page-head">
        <p className="eyebrow">
          <b>Colophon</b> · how this codex is made
        </p>
        <h1 className="page-head__title display">Of the making of this book</h1>
        <p className="page-head__lede">
          The Vey Codex is a living document. Every entry is a small text file; every link between entries is checked before the book is bound;
          every sigil, crack and map is drawn by rule from the entry it belongs to, so a new entry arrives already illustrated.
        </p>
      </header>
      <CrackRule seed="colophon" animate />

      <section className="colo-stats" aria-label="The codex in numbers">
        {codex.collections.map((c) => (
          <a key={c.id} href={`#${c.id}`} className="colo-stat">
            <span className="display">{codex.order[c.id].length}</span>
            <span className="mono">{c.title}</span>
          </a>
        ))}
        <div className="colo-stat colo-stat--big">
          <span className="display">{codex.meta.words.toLocaleString()}</span>
          <span className="mono">words of lore</span>
        </div>
      </section>

      <section className="colo-grid">
        <div>
          <h2 className="section-title display">Two voices</h2>
          <p className="colo-text">
            The body of every entry is written by <a className="xref" href={entryHash('characters', 'mehren-vey')}>Mehren Vey</a>, Archivist, in the year
            1312 MC: learned, careful, sometimes wrong. In the margins writes someone who is never wrong and does not always tell. Their notes are set in
            italic beside a small gold ring.
          </p>
        </div>
        <div>
          <h2 className="section-title display">The pigments</h2>
          <p className="colo-text">Each aspect has a colour ground from a real pigment, and a glyph drawn on a 24-point grid.</p>
          <ul className="colo-pigments">
            {aspects.map((a) => (
              <li key={a.slug}>
                <a href={entryHash('aspects', a.slug)} style={{ ['--asp' as string]: str(a.data.color) } as React.CSSProperties}>
                  <span className="colo-pigment__chip">
                    <Glyph g={ASPECT_GLYPHS[a.slug]} size={20} stroke="rgba(10,6,2,.75)" width={1.6} />
                  </span>
                  <span>
                    <b>{a.title}</b>
                    <span className="mono muted">{str(a.data.pigment)}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="section-title display">The type</h2>
          <div className="colo-type">
            <p className="display" style={{ fontSize: '2.2rem' }}>Castoro Titling</p>
            <p className="mono muted">Inscriptions, titles, numerals</p>
            <p className="epithet" style={{ fontSize: '1.6rem' }}>Castoro Italic</p>
            <p className="mono muted">Epithets and the Witness</p>
            <p style={{ fontSize: '1.2rem' }}>Literata, for reading at length</p>
            <p className="mono muted">Body text</p>
            <p className="brush" style={{ fontSize: '1.5rem', color: 'var(--gold-ink)' }}>Yuji Syuku, for chants</p>
            <p className="mono muted">Incantations</p>
            <p className="mono">DM Mono · ledgers, folios, figures</p>
          </div>
        </div>
        <div>
          <h2 className="section-title display">The Crazing</h2>
          <p className="colo-text">
            The script of the Old Tongue, drawn on a grid of nine points. Every vowel carries a bead of gold. Here is the motto of the Kilnborn forges:
          </p>
          <Crazing text="ora en kai" size={34} label="Ora en kai — gold is in the break" />
          <p className="brush" style={{ color: 'var(--gold-ink)', fontSize: '1.2rem' }}>Ora en kai — gold is in the break.</p>
        </div>
        <div>
          <h2 className="section-title display">Growing the codex</h2>
          <ol className="colo-steps">
            <li>Add a Markdown file to the collection&apos;s folder. Its filename is its address.</li>
            <li>Fill the frontmatter fields the collection asks for; link other entries with double brackets.</li>
            <li>Run the validator. It refuses any broken link, unknown field or contradiction it can detect.</li>
            <li>The new entry gets its folio number, sigil, card, map marker or timeline place automatically.</li>
          </ol>
          <p className="colo-text muted">The repository&apos;s docs folder holds the World Bible, the Lore Guide and the Art Bible.</p>
        </div>
        <div>
          <h2 className="section-title display">Your reading</h2>
          <p className="colo-text">
            This browser remembers which entries you have opened ({read.size} of {Object.keys(codex.entries).length}). One sealed entry opens after twelve.
          </p>
          <button type="button" className="btn btn--sm" onClick={resetReading}>
            Forget my reading
          </button>
        </div>
      </section>
    </div>
  );
}

import React from 'react';
import { useCodex, entriesOf, str } from '../lib/codex';
import { entryHash } from '../lib/codex-types';
import { Glyph, ASPECT_GLYPHS } from '../art/glyphs';
import { Crazing } from '../art/Crazing';
import { CrackRule } from '../art/Crack';
import { resetReading, useReadSet } from '../lib/reading';
import { PageHero } from '../components/PageHero';
import { Plate } from '../components/Plate';
import { GIcon, UIcon } from '../art/Icons';
import { Orn } from '../art/Ornament';
import { PLATES } from '../lib/worlds';

/** Every borrowed image in the codex, with its maker and licence. Kept in step with docs/ASSETS.md. */
const CREDITS: { what: string; who: string; licence: string; href: string; art: React.ReactNode }[] = [
  {
    what: 'Plates of living forms',
    who: 'Ernst Haeckel, lithographs by Adolf Giltsch, Kunstformen der Natur (1904). Scans from Wikimedia Commons, gathered by the haeckel-pokedex project.',
    licence: 'Public domain',
    href: 'https://commons.wikimedia.org/wiki/Kunstformen_der_Natur',
    art: <Plate plate={PLATES['h-golden-star']} />,
  },
  {
    what: 'Etchings',
    who: 'Gustave Doré, The Doré Bible Gallery, Project Gutenberg eBook 8710.',
    licence: 'Public domain',
    href: 'https://www.gutenberg.org/ebooks/8710',
    art: <Plate plate={PLATES['d-horses']} tint="#e2ae48" />,
  },
  {
    what: 'Illuminated initials',
    who: 'Owen Jones, One Thousand and One Initial Letters (1864), Project Gutenberg eBook 22427, traced to vector.',
    licence: 'Public domain',
    href: 'https://www.gutenberg.org/ebooks/22427',
    art: <span className="credits__initial" style={{ ['--initial' as string]: 'url(initials/e.svg)' } as React.CSSProperties} />,
  },
  {
    what: 'Ornaments, frames and dividers',
    who: 'Public-domain prints of the late 1800s, traced to vector by WelshPixie for the vintageart pack.',
    licence: 'CC0 1.0',
    href: 'https://github.com/WelshPixie/vintageart',
    art: <Orn name="ornament45" ink="gold" />,
  },
  {
    what: 'Emblems and charges',
    who: 'game-icons.net, by Lorc, Delapouite and contributors.',
    licence: 'CC BY 3.0',
    href: 'https://game-icons.net',
    art: <GIcon name="dragon-head" size={64} />,
  },
  {
    what: 'Interface icons',
    who: 'Phosphor Icons, light weight, by Helena Zhang and Tobias Fried.',
    licence: 'MIT',
    href: 'https://phosphoricons.com',
    art: <UIcon name="compass" size={56} />,
  },
  {
    what: 'Marbling, washi, lacquer and gold leaf',
    who: 'Generated for this codex by script (scripts/assets/build_textures.py). The eight Japanese patterns are drawn as vectors when the page loads.',
    licence: 'Made here',
    href: '#colophon',
    art: <span className="credits__marble" />,
  },
];

export function Colophon() {
  const codex = useCodex();
  const read = useReadSet();
  const aspects = entriesOf(codex, 'aspects');
  return (
    <div className="colophon">
      <PageHero page="colophon">
        <p className="eyebrow">The last leaf · how this codex was made</p>
        <h1 className="page-head__title display">Colophon</h1>
        <p className="page-head__lede">
          The Vey Codex is a living document. Every entry is a small text file; every link between entries is checked before the book is bound;
          every sigil, crack and map is drawn by rule from the entry it belongs to, so a new entry arrives already illustrated.
        </p>
      </PageHero>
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
            1312 MC: learned, careful, sometimes wrong. In the margins writes someone who is never wrong and does not always tell. Their notes are in
            pencil, in a hand that is not Mehren&apos;s.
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
            <p className="display" style={{ fontSize: '2.4rem', fontStyle: 'italic' }}>IM Fell English</p>
            <p className="mono muted">Titles and display: the Fell types, cut in the 1670s and given to Oxford by Bishop John Fell, digitised by Igino Marini. The ink spreads unevenly, as it does on a hand press.</p>
            <p className="sc" style={{ fontSize: '1.5rem' }}>IM Fell English SC</p>
            <p className="mono muted">Running heads, labels and the rubric.</p>
            <p style={{ fontSize: '1.25rem' }}>Alegreya, for reading at length</p>
            <p className="mono muted">Body text, set justified with indented paragraphs.</p>
            <p className="hand" style={{ fontSize: '1.3rem' }}>Klee One, for the Witness</p>
            <p className="mono muted">The pencil in the margin.</p>
            <p className="mono">Alegreya Sans · figures, folios and the controls of the instruments</p>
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

      <section className="credits" aria-labelledby="colo-credits">
        <div className="credits__head">
          <Orn name="divider27" ink="gold" width="min(320px, 80%)" />
          <h2 id="colo-credits" className="section-title display">
            The borrowed hands
          </h2>
          <p className="colo-text">
            Every image in this codex is either older than anyone living or was given away freely. The plates were keyed, inked and gilded for Eskar,
            but they were drawn by other hands, and this page names them.
          </p>
        </div>
        <ul className="credits__list">
          {CREDITS.map((c) => (
            <li key={c.what} className="credit">
              <span className="credit__art" aria-hidden="true">
                {c.art}
              </span>
              <span className="credit__text">
                <b>{c.what}</b>
                <span>{c.who}</span>
                <span className="mono">
                  <span className="credit__lic">{c.licence}</span>
                  {c.href.startsWith('http') ? (
                    <a href={c.href} target="_blank" rel="noopener noreferrer">
                      Source <UIcon name="arrow-up-right" size={14} />
                    </a>
                  ) : null}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

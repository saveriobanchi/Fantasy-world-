/**
 * The front matter, in the order a book has it: the cover, the endpaper with
 * its bookplate facing the title page, the frontispiece facing the contents,
 * the proem, and a colour plate of the Ten Veins.
 */
import React from 'react';
import { useCodex, entriesOf, aspectColor, str, strs, num } from '../lib/codex';
import { entryHash } from '../lib/codex-types';
import { Cover } from '../components/Cover';
import { Spread } from '../components/Spread';
import { TippedPlate } from '../components/TippedPlate';
import { Contents } from '../components/Contents';
import { Vessel } from '../art/Vessel';
import { Orn } from '../art/Ornament';
import { Glyph, ASPECT_GLYPHS } from '../art/glyphs';
import { GIcon } from '../art/Icons';
import { entryIcon } from '../lib/worlds';
import { pattern } from '../art/patterns';

export function Home() {
  const codex = useCodex();
  const veins = entriesOf(codex, 'veins');
  const total = Object.keys(codex.entries).length;
  const foreword = codex.entries['the-vey-codex'];

  return (
    <div className="front home">
      <Cover />

      {/* endpaper and title page */}
      <Spread
        seed="title"
        className="spread--title"
        label="The title page"
        versoClass="page--endpaper"
        versoStyle={{ ['--endpaper' as string]: pattern('seigaiha', 'rgba(232, 214, 170, 0.5)') } as React.CSSProperties}
        verso={
          <div className="bookplate">
            <Orn name="frame15" ink="ink" className="bookplate__frame" />
            <p className="bookplate__ex sc">Ex Libris</p>
            <p className="bookplate__house">The Glass Archive</p>
            <p className="bookplate__at">of House Vey, at Tessara</p>
            <p className="bookplate__shelf mono">case xi · shelf 4 · not to leave the reading room</p>
          </div>
        }
        recto={
          <div className="titlepage">
            <p className="titlepage__the sc">The</p>
            <p className="titlepage__codex">Vey Codex</p>
            <span className="titlepage__rule" aria-hidden="true" />
            <p className="titlepage__being">
              being a full account of <em>the Gilded Wound</em>, of its Veins and Aspects, its Houses, Peoples and Beasts, and of the years from
              the First Cut to the present day
            </p>
            <Orn name="ornament41" ink="seal" width={92} className="titlepage__device" />
            <p className="titlepage__by">
              compiled by <span className="sc">Mehren Vey</span>
              <br />
              <em>Archivist of the Glass Archive</em>
            </p>
            <p className="titlepage__notes">with notes in the margin by another hand</p>
            <span className="titlepage__rule titlepage__rule--short" aria-hidden="true" />
            <p className="titlepage__imprint sc">Tessara</p>
            <p className="titlepage__year">in the year {codex.meta.year} of the Mended Count</p>
          </div>
        }
      />

      {/* frontispiece and contents */}
      <Spread
        seed="contents"
        className="spread--contents"
        label="Frontispiece and contents"
        verso={
          <TippedPlate number="i" caption="The Gilded Wound: a negoro bowl, broken and mended, holding ichor." bound="right" className="frontis">
            <Vessel />
          </TippedPlate>
        }
        recto={<Contents />}
      />

      {/* the proem */}
      <section className="proem" aria-labelledby="proem-h">
        <div className="proem__inner">
          <h2 id="proem-h" className="proem__title sc">
            Proem
          </h2>
          <div className="prose proem__text">
            <p>
              <span className="dropcap" style={{ ['--initial' as string]: 'url(initials/t.svg)' } as React.CSSProperties}>
                T
              </span>
              he world is the crust over a wound in heaven. When the First Cut opened it, the gold that ran out was ichor, and the gold that stayed
              under the skin of things is ichor still. Every working of the Gilded Art draws on it; every war of the last thousand years has been fought
              over the places where it comes closest to the surface.
            </p>
            <p>
              This codex gathers what the Glass Archive knows in {total} leaves: the grammar of ichor, the people who wield it, the houses that hoard
              it, the beasts it breeds and the years it has cost. Where two sources disagree I have said so. Where none survive I have said that too.
            </p>
            <p>
              Begin with the foreword if you are new to Eskar, or open any shard of the cover and read where you land. The book is cross-referenced
              throughout; a dotted underline means another leaf will tell you more.
            </p>
          </div>
          <aside className="witness proem__witness" aria-label="Marginalia of the Witness">
            <div className="witness__body">
              <p>I have read every word Mehren has written. When she is wrong in these pages she is wrong in good faith, and I will tell you when.</p>
            </div>
          </aside>
          {foreword ? (
            <p className="catchword catchword--proem">
              <a href={entryHash(foreword.collection, foreword.slug)}>
                <span className="catchword__label sc">turn to</span> <i>{foreword.title}</i>
              </a>
            </p>
          ) : null}
        </div>
      </section>

      {/* colour plate: the Ten Veins */}
      <section className="colorplate cloth" style={{ ['--cloth' as string]: '#2D4573' } as React.CSSProperties} aria-labelledby="veins-plate-h">
        <header className="colorplate__head">
          <p className="colorplate__num sc">Plate ii</p>
          <h2 id="veins-plate-h" className="colorplate__title">
            The Ten Veins, and their twenty poles
          </h2>
          <p className="colorplate__note">
            Every working leans toward one end of one Vein. The tenth runs beneath the other nine and is not taught.
          </p>
        </header>
        <ol className="veinchart">
          {veins.map((v) => {
            const [a, b] = strs(v.data.poles);
            const ea = codex.entries[a];
            const eb = codex.entries[b];
            return (
              <li key={v.slug}>
                <a href={entryHash('veins', v.slug)} className="veinchart__row">
                  <span className="veinchart__num">{str(v.data.numeral)}</span>
                  <span className="veinchart__name">{v.title.replace(/^The Vein of /, '')}</span>
                  <span className="veinchart__pole" style={{ ['--asp' as string]: aspectColor(codex, a) } as React.CSSProperties}>
                    <span className="veinchart__swatch">
                      <Glyph g={ASPECT_GLYPHS[a]} size={22} stroke="rgba(20,12,6,.8)" width={1.6} />
                    </span>
                    {ea?.title ?? a}
                  </span>
                  <span className="veinchart__axis" aria-hidden="true" />
                  <span className="veinchart__pole veinchart__pole--b" style={{ ['--asp' as string]: aspectColor(codex, b) } as React.CSSProperties}>
                    {eb?.title ?? b}
                    <span className="veinchart__swatch">
                      <Glyph g={ASPECT_GLYPHS[b]} size={22} stroke="rgba(20,12,6,.8)" width={1.6} />
                    </span>
                  </span>
                  <span className="veinchart__label">{str(v.data.axis)}</span>
                </a>
              </li>
            );
          })}
        </ol>
        <p className="colorplate__foot">
          <a href="#grimoire">Turn the wheel of Veins in the Grimoire</a>
        </p>
      </section>

      <BannersPlate />
    </div>
  );
}

/** Plate iii: the seven Banners hung from one rod, each as long as the lanterns its deeds won. */
function BannersPlate() {
  const codex = useCodex();
  const banners = entriesOf(codex, 'factions')
    .filter((e) => num(e.data.tally) !== undefined)
    .sort((a, b) => (num(b.data.tally) ?? 0) - (num(a.data.tally) ?? 0));
  if (!banners.length) return null;
  const max = Math.max(...banners.map((e) => num(e.data.tally) ?? 0));
  const edge = codex.entries['orsolya-vantreux'];
  return (
    <section className="colorplate pennants-plate cloth" style={{ ['--cloth' as string]: '#3a1410' } as React.CSSProperties} aria-labelledby="banners-plate-h">
      <header className="colorplate__head">
        <p className="colorplate__num sc">Plate iii</p>
        <h2 id="banners-plate-h" className="colorplate__title">
          The Seven Banners, hung by the Tally of 1311
        </h2>
        <p className="colorplate__note">
          Each Banner hangs as long as the lanterns its deeds won in the Crown&apos;s service. The shortest held a village for three days that nobody
          counted.
        </p>
      </header>
      <div className="pennants">
        <span className="pennants__rod" aria-hidden="true" />
        <ol className="pennants__row">
          {banners.map((e) => {
            const n = num(e.data.tally) ?? 0;
            const cols = strs(e.data.colors);
            return (
              <li key={e.slug}>
                <a
                  href={entryHash('factions', e.slug)}
                  className="pennant"
                  style={{ ['--f' as string]: cols[0] ?? '#7a1f1c', ['--o' as string]: cols[1] ?? '#e3c06a', ['--h' as string]: (0.3 + 0.7 * (n / max)).toFixed(3) } as React.CSSProperties}
                >
                  <span className="pennant__cloth" aria-hidden="true">
                    <GIcon name={entryIcon(e)} size={40} />
                  </span>
                  <span className="pennant__name">{e.title.replace(/^The /, '')}</span>
                  <span className="pennant__n mono">{n} lanterns</span>
                </a>
              </li>
            );
          })}
        </ol>
      </div>
      <p className="colorplate__foot">
        <a href={entryHash('lore', 'the-banners')}>Read On the Seven Banners</a>
        {edge ? (
          <>
            {' '}
            · <a href={entryHash('characters', edge.slug)}>meet the Throne&apos;s Edge, who may never sit down</a>
          </>
        ) : null}
      </p>
    </section>
  );
}

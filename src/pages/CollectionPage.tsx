/**
 * A gathering of the codex: a half-title page printed on the gathering's
 * bookcloth (verso, it stays in view) facing the gathering's own list (recto),
 * set in the form a book would use for that kind of matter.
 */
import React, { useMemo, useState } from 'react';
import { entryHash, GRADE_LABEL, type CollectionId, type Entry, type Grade } from '../lib/codex-types';
import { useCodex, entriesOf, collectionMeta, aspectColor, str, strs, num, formatYear } from '../lib/codex';
import { EntrySigil, isSealed } from '../components/bits';
import { Glyph, ASPECT_GLYPHS } from '../art/glyphs';
import { GIcon } from '../art/Icons';
import { pattern } from '../art/patterns';
import { Plate } from '../components/Plate';
import { Gutter } from '../components/Spread';
import { load, save } from '../lib/store';
import { useReadSet } from '../lib/reading';
import { entryIcon, entryPlate, worldOf, ASPECT_PATTERN, PLATES } from '../lib/worlds';

const LIST_TITLE: Partial<Record<CollectionId, string>> = {
  lore: 'The treatises',
  veins: 'The Veins, in the order of the Sunderings',
  aspects: 'A nomenclature of colours',
  hands: 'The six Hands',
  concords: 'Concords and Paradoxes',
  techniques: 'A ledger of workings',
  characters: 'Dramatis personae',
  regions: 'A list of plates: lands and cities',
  factions: 'An armorial of houses and orders',
  peoples: 'A list of plates: peoples',
  creatures: 'A list of plates: the bestiary',
  artifacts: 'A catalogue of relics and materials',
  deities: 'The Paired, by their Veins',
  events: 'Annals',
};

export function CollectionPage({ id }: { id: CollectionId }) {
  const codex = useCodex();
  const meta = collectionMeta(codex, id);
  const world = worldOf(id);
  const all = entriesOf(codex, id);
  const [q, setQ] = useState('');
  const [aspect, setAspect] = useState<string | null>(() => load<string | null>(`filter:${id}:aspect`, null));
  const [kind, setKind] = useState<string | null>(() => load<string | null>(`filter:${id}:kind`, null));

  const aspects = useMemo(() => {
    const s = new Set<string>();
    all.forEach((e) => e.aspects.forEach((a) => s.add(a)));
    return codex.order.aspects.filter((a) => s.has(a));
  }, [all, codex]);

  const kindOf = (e: Entry) => str(e.data.kind) ?? str(e.data.era) ?? str(e.data.alive);
  const kinds = useMemo(() => {
    const m = new Map<string, number>();
    all.forEach((e) => {
      const k = kindOf(e);
      if (k) m.set(k, (m.get(k) ?? 0) + 1);
    });
    return [...m.entries()];
  }, [all]);

  const shown = all.filter((e) => {
    if (aspect && !e.aspects.includes(aspect)) return false;
    if (kind && kindOf(e) !== kind) return false;
    if (q.trim()) {
      const hay = `${e.title} ${e.epithet ?? ''} ${e.summary} ${e.tags.join(' ')}`.toLowerCase();
      if (!q.toLowerCase().split(/\s+/).every((t) => hay.includes(t))) return false;
    }
    return true;
  });

  const setA = (a: string | null) => {
    setAspect(a);
    save(`filter:${id}:aspect`, a);
  };
  const setK = (k: string | null) => {
    setKind(k);
    save(`filter:${id}:kind`, k);
  };

  const ids = codex.collections.map((c) => c.id);
  const at = ids.indexOf(id);
  const prevC = at > 0 ? collectionMeta(codex, ids[at - 1]) : undefined;
  const nextC = at < ids.length - 1 ? collectionMeta(codex, ids[at + 1]) : undefined;

  const style = { ['--cloth' as string]: world.color, ['--cloth-deep' as string]: world.deep } as React.CSSProperties;

  return (
    <div className={`gathering gathering--${id} collection cloth`} style={style}>
      <aside className="halftitle" aria-labelledby="gathering-title">
        <div className="halftitle__inner">
          <p className="halftitle__kicker sc">Gathering</p>
          <p className="halftitle__num" aria-hidden="true">
            {meta.numeral}
          </p>
          <h1 id="gathering-title" className="halftitle__title">
            {meta.title}
          </h1>
          <p className="halftitle__count">
            {all.length} leaves, folios {meta.numeral}·1–{all.length}
          </p>
          <div className="halftitle__plate">
            <Plate plate={PLATES[world.plate]} tint="#f4ecdd" eager />
          </div>
          <p className="halftitle__blurb">{meta.blurb}</p>
          <nav className="halftitle__nav" aria-label="Neighbouring gatherings">
            {prevC ? (
              <a href={`#${prevC.id}`}>
                <span aria-hidden="true">←</span> {prevC.numeral}. {prevC.title}
              </a>
            ) : (
              <span />
            )}
            {nextC ? (
              <a href={`#${nextC.id}`}>
                {nextC.numeral}. {nextC.title} <span aria-hidden="true">→</span>
              </a>
            ) : null}
          </nav>
        </div>
      </aside>
      <Gutter seed={`gathering-${id}`} />
      <section className="gathering__recto" aria-labelledby="gathering-list">
        <h2 id="gathering-list" className="gathering__head">
          {LIST_TITLE[id] ?? meta.title}
        </h2>

        <div className="finder filters" role="search">
          <label className="finder__search filters__search">
            <span className="visually-hidden">Find in {meta.title}</span>
            <input type="search" id={`filter-${id}`} placeholder={`Find in this gathering…`} value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          {kinds.length > 1 ? (
            <p className="finder__kinds filters__row" aria-label="Show one kind">
              <button type="button" className={`filter-tag ${kind === null ? 'is-on' : ''}`} onClick={() => setK(null)} aria-pressed={kind === null}>
                all
              </button>
              {kinds.map(([k, n]) => (
                <React.Fragment key={k}>
                  <span className="finder__dot" aria-hidden="true">
                    ·
                  </span>
                  <button type="button" className={`filter-tag ${kind === k ? 'is-on' : ''}`} onClick={() => setK(kind === k ? null : k)} aria-pressed={kind === k}>
                    {k.replace(/-/g, ' ')} <sup className="mono">{n}</sup>
                  </button>
                </React.Fragment>
              ))}
            </p>
          ) : null}
          {aspects.length > 1 && id !== 'aspects' ? (
            <div className="finder__aspects" aria-label="Show one aspect">
              {aspects.map((a) => (
                <button
                  key={a}
                  type="button"
                  className={`aspect-dot-btn ${aspect === a ? 'is-on' : ''}`}
                  style={{ ['--asp' as string]: aspectColor(codex, a) } as React.CSSProperties}
                  onClick={() => setA(aspect === a ? null : a)}
                  aria-pressed={aspect === a}
                  title={codex.entries[a]?.title}
                >
                  <Glyph g={ASPECT_GLYPHS[a]} size={16} width={1.7} stroke="rgba(20,12,6,.85)" />
                  <span className="visually-hidden">{codex.entries[a]?.title}</span>
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {shown.length ? (
          <Listing id={id} entries={shown} />
        ) : (
          <div className="empty">
            <p>No leaf in {meta.title} answers to these marks.</p>
            <button
              type="button"
              className="btn btn--sm"
              onClick={() => {
                setQ('');
                setA(null);
                setK(null);
              }}
            >
              Clear the marks
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

function Listing({ id, entries }: { id: CollectionId; entries: Entry[] }) {
  switch (id) {
    case 'characters':
      return <Personae entries={entries} />;
    case 'creatures':
    case 'regions':
    case 'peoples':
      return <PlateList entries={entries} />;
    case 'factions':
      return <Armorial entries={entries} />;
    case 'artifacts':
      return <Catalogue entries={entries} />;
    case 'aspects':
      return <Nomenclature entries={entries} />;
    case 'techniques':
      return <Workings entries={entries} />;
    case 'events':
      return <Annals entries={entries} />;
    default:
      return <TocListing entries={entries} />;
  }
}

/** A line in a gathering's contents: folio, title, leaders, a note on the right. */
function TocListing({ entries }: { entries: Entry[] }) {
  const read = useReadSet();
  return (
    <ol className="toc-list">
      {entries.map((e) => {
        const sealed = isSealed(e, read.size, read);
        const note = str(e.data.rarity) ?? str(e.data.kind) ?? str(e.data.axis) ?? str(e.data.tempoName) ?? '';
        return (
          <li key={e.slug} className={`card ${sealed ? 'card--sealed' : ''} ${read.has(e.slug) ? 'is-read' : ''}`}>
            <a href={entryHash(e.collection, e.slug)} className="toc-line">
              <span className="toc-line__folio mono">{e.folio}</span>
              <span className="toc-line__body">
                <span className="toc-line__head">
                  <span className="toc-line__title">{sealed ? 'A leaf sealed in vermilion' : e.title}</span>
                  {!sealed && e.epithet ? <i className="toc-line__epithet">, {e.epithet}</i> : null}
                  <span className="leader" aria-hidden="true" />
                  <span className="toc-line__note">{sealed ? 'sealed' : note.replace(/-/g, ' ')}</span>
                </span>
                {!sealed ? <span className="toc-line__sum">{e.summary}</span> : null}
              </span>
            </a>
          </li>
        );
      })}
    </ol>
  );
}

/** Dramatis personae, set as a playbill. */
function Personae({ entries }: { entries: Entry[] }) {
  const codex = useCodex();
  return (
    <ol className="personae">
      {entries.map((e) => {
        const faction = strs(e.data.factions)[0];
        const grade = (e.data.grade as Grade) ?? 'none';
        const alive = str(e.data.alive);
        return (
          <li key={e.slug} className="portrait-card">
            <a href={entryHash('characters', e.slug)} className="persona-line">
              <span className="persona-line__sigil">
                <EntrySigil entry={e} size={58} />
              </span>
              <span className="persona-line__text">
                <span className="persona-line__name">
                  {e.title}
                  {e.epithet ? <i>, {e.epithet}</i> : null}
                </span>
                <span className="persona-line__role">
                  {[faction ? `of ${codex.entries[faction]?.title ?? ''}` : '', grade !== 'none' ? GRADE_LABEL[grade] : '', alive && alive !== 'living' ? alive : '']
                    .filter(Boolean)
                    .join('; ')}
                </span>
              </span>
            </a>
          </li>
        );
      })}
    </ol>
  );
}

/** Plates of beasts, places and peoples, each with its plate number. */
function PlateList({ entries }: { entries: Entry[] }) {
  const codex = useCodex();
  return (
    <ol className="platelist">
      {entries.map((e) => {
        const grade = e.data.grade as Grade | undefined;
        const badge = grade && grade !== 'none' ? GRADE_LABEL[grade] : str(e.data.kind);
        return (
          <li key={e.slug} className="beast">
            <a href={entryHash(e.collection, e.slug)} className="platelist__item">
              <span className="platelist__plate">
                <Plate plate={entryPlate(e, (s) => codex.entries[s])} />
              </span>
              <span className="platelist__cap">
                <span className="platelist__num sc">Pl. {e.folio}</span>
                <span className="platelist__title">{e.title}</span>
                {e.epithet ? <i className="platelist__epithet">{e.epithet}</i> : null}
                {badge ? <span className="platelist__badge">{badge.replace(/-/g, ' ')}</span> : null}
              </span>
            </a>
          </li>
        );
      })}
    </ol>
  );
}

/** An armorial: each house's shield in its own tinctures. */
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

/** The Lantern Tally: the Banners ranked by the lanterns their deeds won, printed as a ruled chart. */
function Tally({ entries }: { entries: Entry[] }) {
  const banners = entries.filter((e) => num(e.data.tally) !== undefined).sort((a, b) => (num(b.data.tally) ?? 0) - (num(a.data.tally) ?? 0));
  if (banners.length < 2) return null;
  const max = Math.max(...banners.map((e) => num(e.data.tally) ?? 0));
  return (
    <section className="tally" aria-labelledby="tally-h">
      <header className="tally__head">
        <h3 id="tally-h" className="tally__title">
          The Lantern Tally of 1311
        </h3>
        <p className="tally__note">
          Read from the Glass Archive steps on the Far Night of Ashfall. One lantern for a week&apos;s duty, fifty for a deed the realm will remember. One deed was not
          counted. <a href={entryHash('events', 'the-tally-of-1311')}>Read why</a>.
        </p>
      </header>
      <ol className="tally__rows">
        {banners.map((e, i) => {
          const n = num(e.data.tally) ?? 0;
          const cols = strs(e.data.colors);
          return (
            <li key={e.slug}>
              <a href={entryHash('factions', e.slug)} className="tally__row" style={{ ['--c' as string]: cols[0] ?? '#7a1f1c', ['--w' as string]: `${(n / max) * 100}%` } as React.CSSProperties}>
                <span className="tally__rank">{ROMAN[i]}</span>
                <span className="tally__name">{e.title}</span>
                <span className="tally__bar" aria-hidden="true">
                  <span />
                </span>
                <span className="tally__n mono">{n}</span>
              </a>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Armorial({ entries }: { entries: Entry[] }) {
  return (
    <>
    <Tally entries={entries} />
    <ol className="armorial heraldry">
      {entries.map((e) => {
        const cols = strs(e.data.colors);
        const field = cols[0] ?? '#7a1f1c';
        const ord = cols[1] ?? '#e3c06a';
        const charge = cols[2] && cols[2] !== field ? cols[2] : ord;
        const seed = e.slug.length % 4;
        return (
          <li key={e.slug} className="banner">
            <a href={entryHash('factions', e.slug)} className="arms">
              <svg className="arms__shield" viewBox="0 0 120 140" aria-hidden="true">
                <defs>
                  <clipPath id={`sh-${e.slug}`}>
                    <path d="M6 6h108v54c0 40-26 64-54 76C32 124 6 100 6 60z" />
                  </clipPath>
                </defs>
                <g clipPath={`url(#sh-${e.slug})`}>
                  <rect width="120" height="140" fill={field} />
                  {seed === 0 ? <rect width="120" height="36" fill={ord} /> : null}
                  {seed === 1 ? <path d="M-10 20 L40 -10 L130 120 L80 150Z" fill={ord} /> : null}
                  {seed === 2 ? <rect x="46" width="28" height="140" fill={ord} /> : null}
                  {seed === 3 ? <path d="M0 96 L60 62 L120 96 V140 H0Z" fill={ord} /> : null}
                </g>
                <path d="M6 6h108v54c0 40-26 64-54 76C32 124 6 100 6 60z" fill="none" stroke="currentColor" strokeWidth="2.2" />
              </svg>
              <span className="arms__charge" style={{ color: seed === 0 || seed === 2 ? charge : charge }} aria-hidden="true">
                <GIcon name={entryIcon(e)} size={46} />
              </span>
              <span className="arms__name">{e.title}</span>
              {str(e.data.words) ? <i className="arms__words">“{str(e.data.words)}”</i> : null}
              {str(e.data.kind) ? <span className="arms__kind">{str(e.data.kind)!.replace(/-/g, ' ')}</span> : null}
            </a>
          </li>
        );
      })}
    </ol>
    </>
  );
}

/** A catalogue raisonné of relics: number, object, description. */
function Catalogue({ entries }: { entries: Entry[] }) {
  return (
    <ol className="catalogue cabinet">
      {entries.map((e, i) => (
        <li key={e.slug} className="relic">
          <a href={entryHash('artifacts', e.slug)} className="catalogue__item">
            <span className="catalogue__no">No. {i + 1}</span>
            <span className="catalogue__obj" aria-hidden="true">
              <GIcon name={entryIcon(e)} size={56} />
            </span>
            <span className="catalogue__text">
              <span className="catalogue__title">
                {e.title}
                {e.epithet ? <i>, {e.epithet}</i> : null}
              </span>
              <span className="catalogue__meta">
                {str(e.data.kind)}
                {e.data.lost === true ? <b className="catalogue__lost"> · lost</b> : null}
              </span>
              <span className="catalogue__sum">{e.summary}</span>
            </span>
          </a>
        </li>
      ))}
    </ol>
  );
}

/** After Werner's Nomenclature of Colours: a painted chip beside each name. */
function Nomenclature({ entries }: { entries: Entry[] }) {
  const codex = useCodex();
  return (
    <table className="nomen pigments">
      <thead>
        <tr>
          <th scope="col">No.</th>
          <th scope="col">Chip</th>
          <th scope="col">Name</th>
          <th scope="col">Pigment</th>
          <th scope="col">Opposite</th>
        </tr>
      </thead>
      <tbody>
        {entries.map((e, i) => {
          const c = str(e.data.color) ?? '#e2ae48';
          const opp = codex.entries[str(e.data.opposite) ?? ''];
          return (
            <tr key={e.slug} className="pigment-card">
              <td className="nomen__no mono">{i + 1}</td>
              <td>
                <a
                  href={entryHash('aspects', e.slug)}
                  className="nomen__chip"
                  style={{ ['--asp' as string]: c, ['--pattern' as string]: pattern(ASPECT_PATTERN[e.slug] ?? 'seigaiha', 'rgba(0,0,0,.18)') } as React.CSSProperties}
                  aria-label={e.title}
                >
                  <Glyph g={ASPECT_GLYPHS[e.slug]} size={26} stroke="rgba(10,6,2,.75)" width={1.5} />
                </a>
              </td>
              <td>
                <a href={entryHash('aspects', e.slug)} className="nomen__name">
                  {e.title}
                </a>
                <span className="nomen__ess">{str(e.data.essence)}</span>
              </td>
              <td className="nomen__pig">{str(e.data.pigment)}</td>
              <td className="nomen__opp">{opp ? <a href={entryHash('aspects', opp.slug)}>{opp.title}</a> : '—'}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

const KIND_ORDER = ['sigil', 'gilding', 'twinned', 'hereditary', 'covenant', 'forbidden', 'school', 'martial', 'common', 'stitch'];
const KIND_TITLE: Record<string, string> = {
  sigil: 'Sigils',
  gilding: 'Gildings',
  hereditary: 'Hereditary sigils',
  covenant: 'Covenants',
  forbidden: 'Forbidden rites',
  school: 'School techniques',
  martial: 'Martial forms',
  common: 'Common workings',
  stitch: 'Stitches',
  twinned: 'Twinned workings',
};

/** The ledger of workings, grouped by kind, with each Law quoted. */
function Workings({ entries }: { entries: Entry[] }) {
  return (
    <div className="ledger-book tledger">
      {KIND_ORDER.map((k) => {
        const list = entries.filter((e) => str(e.data.kind) === k);
        if (!list.length) return null;
        return (
          <section key={k} className="ledger-book__group" aria-label={KIND_TITLE[k]}>
            <h3 className="ledger-book__kind">
              {KIND_TITLE[k]} <span className="mono">{list.length}</span>
            </h3>
            <ol>
              {list.map((e) => {
                const law = str(e.data.law) ?? str(e.data.vow);
                return (
                  <li key={e.slug} className="trow">
                    <a href={entryHash('techniques', e.slug)} className="working">
                      <span className="working__name">
                        {e.title}
                        {e.epithet ? <i>{e.epithet}</i> : null}
                      </span>
                      <span className="working__law">
                        <b className="sc">{str(e.data.law) ? 'Law.' : 'Vow.'}</b> {law}
                      </span>
                      <span className="working__grade">{GRADE_LABEL[(e.data.grade as Grade) ?? 'none']}</span>
                    </a>
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
    </div>
  );
}

/** Annals: the year in the margin, the event beside it. */
function Annals({ entries }: { entries: Entry[] }) {
  const sorted = [...entries].sort((a, b) => (num(a.data.year) ?? 0) - (num(b.data.year) ?? 0));
  return (
    <ol className="annals">
      {sorted.map((e) => (
        <li key={e.slug}>
          <a href={entryHash('events', e.slug)} className="annal">
            <span className="annal__year">{formatYear(num(e.data.year))}</span>
            <span className="annal__body">
              <span className="annal__title">{e.title}</span>
              <span className="annal__sum">{e.summary}</span>
            </span>
          </a>
        </li>
      ))}
    </ol>
  );
}

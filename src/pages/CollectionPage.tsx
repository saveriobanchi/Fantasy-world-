import React, { useMemo, useState } from 'react';
import { entryHash, GRADE_LABEL, type CollectionId, type Entry, type Grade } from '../lib/codex-types';
import { useCodex, entriesOf, collectionMeta, aspectColor, str, strs } from '../lib/codex';
import { EntryCard, worldStyle } from '../components/EntryCard';
import { EntrySigil, isSealed } from '../components/bits';
import { Glyph, ASPECT_GLYPHS } from '../art/glyphs';
import { GIcon } from '../art/Icons';
import { Orn } from '../art/Ornament';
import { pattern } from '../art/patterns';
import { Plate } from '../components/Plate';
import { load, save } from '../lib/store';
import { useReadSet } from '../lib/reading';
import { entryColor, entryIcon, entryPlate, worldOf, ASPECT_PATTERN, KIND_ICON, PLATES } from '../lib/worlds';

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

  const headStyle = {
    ...worldStyle(world.color),
    ['--world-deep' as string]: world.deep,
    ['--marble' as string]: `url(textures/${world.marble}.webp)`,
  } as React.CSSProperties;

  return (
    <div className={`collection collection--${id}`} style={headStyle}>
      <header className="chead">
        <div className="chead__ground craze-overlay" aria-hidden="true" />
        <span className="chead__num" aria-hidden="true">
          {meta.numeral}
        </span>
        <div>
          <p className="eyebrow chead__icon">
            <GIcon name={world.icon} size={18} /> Collection {meta.numeral} · {all.length} entries
          </p>
          <h1 className="chead__title">{meta.title}</h1>
          <p className="chead__blurb">{meta.blurb}</p>
        </div>
        <div className="chead__art">
          <Plate plate={PLATES[world.plate]} tint={world.color} eager />
        </div>
      </header>

      <div className="filters" role="search">
        <label className="filters__search">
          <span className="visually-hidden">Filter {meta.title}</span>
          <input type="search" id={`filter-${id}`} placeholder={`Filter ${meta.title.toLowerCase()}…`} value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        {kinds.length > 1 ? (
          <div className="filters__row" aria-label="Filter by kind">
            <button type="button" className={`tag filter-tag ${kind === null ? 'is-on' : ''}`} onClick={() => setK(null)} aria-pressed={kind === null}>
              All
            </button>
            {kinds.map(([k, n]) => (
              <button key={k} type="button" className={`tag filter-tag ${kind === k ? 'is-on' : ''}`} onClick={() => setK(kind === k ? null : k)} aria-pressed={kind === k}>
                {k.replace(/-/g, ' ')} <span className="muted">{n}</span>
              </button>
            ))}
          </div>
        ) : null}
        {aspects.length > 1 && id !== 'aspects' ? (
          <div className="filters__row filters__aspects" aria-label="Filter by aspect">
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
                <Glyph g={ASPECT_GLYPHS[a]} size={18} width={1.7} />
                <span className="visually-hidden">{codex.entries[a]?.title}</span>
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {shown.length ? (
        <Layout id={id} entries={shown} />
      ) : (
        <div className="empty">
          <p>No entry in {meta.title} matches these filters.</p>
          <button
            type="button"
            className="btn btn--sm"
            onClick={() => {
              setQ('');
              setA(null);
              setK(null);
            }}
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}

function Layout({ id, entries }: { id: CollectionId; entries: Entry[] }) {
  switch (id) {
    case 'characters':
      return <Portraits entries={entries} />;
    case 'creatures':
    case 'regions':
    case 'peoples':
      return <Bestiary entries={entries} />;
    case 'factions':
      return <Heraldry entries={entries} />;
    case 'artifacts':
      return <Cabinet entries={entries} />;
    case 'lore':
      return <Shelf entries={entries} />;
    case 'aspects':
      return <Pigments entries={entries} />;
    case 'techniques':
      return <TechniqueLedger entries={entries} />;
    default:
      return (
        <div className={`card-grid card-grid--${id}`}>
          {entries.map((e) => (
            <EntryCard key={e.slug} entry={e} />
          ))}
        </div>
      );
  }
}

function useColor() {
  const codex = useCodex();
  return (e: Entry) => entryColor(e, (a) => aspectColor(codex, a));
}

function Portraits({ entries }: { entries: Entry[] }) {
  const codex = useCodex();
  const color = useColor();
  return (
    <div className="portraits">
      {entries.map((e) => {
        const faction = strs(e.data.factions)[0];
        return (
          <a key={e.slug} className="portrait-card" href={entryHash('characters', e.slug)} style={worldStyle(color(e))}>
            <Orn name="frame10" ink="world" />
            <EntrySigil entry={e} size={132} />
            <span className="portrait-card__name">{e.title}</span>
            {e.epithet ? <span className="portrait-card__epithet">{e.epithet}</span> : null}
            <span className="portrait-card__meta">
              {GRADE_LABEL[(e.data.grade as Grade) ?? 'none']}
              {faction ? ` · ${codex.entries[faction]?.title ?? ''}` : ''}
            </span>
            <span className="portrait-card__sum">{e.summary}</span>
          </a>
        );
      })}
    </div>
  );
}

function Bestiary({ entries }: { entries: Entry[] }) {
  const codex = useCodex();
  const color = useColor();
  return (
    <div className="bestiary">
      {entries.map((e) => {
        const c = color(e);
        const grade = e.data.grade as Grade | undefined;
        return (
          <a key={e.slug} className="beast" href={entryHash(e.collection, e.slug)} style={worldStyle(c)}>
            <span className="beast__art">
              <Plate plate={entryPlate(e, (s) => codex.entries[s])} tint={c} />
              {grade && grade !== 'none' ? <span className="beast__grade">{GRADE_LABEL[grade]}</span> : null}
              {e.collection === 'regions' && str(e.data.kind) ? <span className="beast__grade">{str(e.data.kind)}</span> : null}
            </span>
            <span className="beast__icon medallion" style={{ ['--size' as string]: '54px' } as React.CSSProperties}>
              <GIcon name={entryIcon(e)} />
            </span>
            <span className="beast__body">
              <span className="beast__title">{e.title}</span>
              {e.epithet ? <span className="card__epithet">{e.epithet}</span> : null}
              <span className="beast__sum">{e.summary}</span>
            </span>
          </a>
        );
      })}
    </div>
  );
}

function Heraldry({ entries }: { entries: Entry[] }) {
  return (
    <div className="heraldry">
      {entries.map((e) => {
        const cols = strs(e.data.colors);
        const c1 = cols[0] ?? '#5b1d14';
        const c2 = cols[1] ? `color-mix(in oklab, ${cols[0]} 70%, #000)` : `color-mix(in oklab, ${c1} 60%, #000)`;
        const c3 = cols[1] ?? cols[2] ?? '#f2d48a';
        return (
          <a
            key={e.slug}
            className="banner"
            href={entryHash('factions', e.slug)}
            style={{ ['--c1' as string]: c1, ['--c2' as string]: c2, ['--c3' as string]: c3 } as React.CSSProperties}
          >
            <span className="banner__rod" aria-hidden="true" />
            <span className="banner__cloth">
              <GIcon name={entryIcon(e)} />
            </span>
            <span className="banner__name">{e.title}</span>
            {str(e.data.words) ? <span className="banner__words">“{str(e.data.words)}”</span> : null}
            <span className="banner__kind">{(str(e.data.kind) ?? '').replace('-', ' ')}</span>
          </a>
        );
      })}
    </div>
  );
}

function Cabinet({ entries }: { entries: Entry[] }) {
  return (
    <div className="cabinet">
      {entries.map((e) => (
        <a key={e.slug} className="relic" href={entryHash('artifacts', e.slug)}>
          {e.data.lost ? <span className="tag tag--seal">Lost</span> : null}
          <GIcon name={entryIcon(e)} />
          <span className="relic__name">{e.title}</span>
          {e.epithet ? <span className="card__epithet">{e.epithet}</span> : null}
          <span className="relic__sum">{e.summary}</span>
        </a>
      ))}
    </div>
  );
}

const SHELF_COLORS: [string, string][] = [
  ['#7a2a1a', '#3d130b'],
  ['#1d3a52', '#0d1d2a'],
  ['#3f4a1f', '#1d230d'],
  ['#4a2a4f', '#23122a'],
  ['#5a3d17', '#2a1b09'],
  ['#14423b', '#08201c'],
];

function Shelf({ entries }: { entries: Entry[] }) {
  const read = useReadSet();
  return (
    <>
      <div className="shelf" role="list">
        {entries.map((e, i) => {
          const sealed = isSealed(e, read.size, read);
          const [c1, c2] = SHELF_COLORS[i % SHELF_COLORS.length];
          const h = 280 + ((e.words % 7) * 14);
          return (
            <a
              key={e.slug}
              role="listitem"
              className={`spine-book ${sealed ? 'spine-book--sealed' : ''}`}
              href={entryHash('lore', e.slug)}
              style={{ ['--c1' as string]: c1, ['--c2' as string]: c2, ['--h' as string]: `${h}px` } as React.CSSProperties}
              title={e.summary}
            >
              <span className="spine-book__band" aria-hidden="true" />
              <span className="spine-book__title">{sealed ? 'Sealed' : e.title}</span>
              <GIcon name={entryIcon(e)} />
            </a>
          );
        })}
      </div>
      <div className="card-grid" style={{ marginTop: 32 }}>
        {entries.map((e) => (
          <EntryCard key={e.slug} entry={e} compact />
        ))}
      </div>
    </>
  );
}

function Pigments({ entries }: { entries: Entry[] }) {
  return (
    <div className="pigments">
      {entries.map((e) => {
        const c = str(e.data.color) ?? '#e2ae48';
        return (
          <a
            key={e.slug}
            className="pigment-card"
            href={entryHash('aspects', e.slug)}
            style={{ ['--asp' as string]: c, ['--pattern' as string]: pattern(ASPECT_PATTERN[e.slug] ?? 'seigaiha', 'rgba(0,0,0,.16)') } as React.CSSProperties}
          >
            <span className="pigment-card__swatch">
              <Glyph g={ASPECT_GLYPHS[e.slug]} size={64} stroke="rgba(10,6,2,.72)" width={1.4} />
            </span>
            <span className="pigment-card__name">{e.title}</span>
            <span className="pigment-card__meta">
              {str(e.data.pigment)} · {ASPECT_PATTERN[e.slug]}
            </span>
          </a>
        );
      })}
    </div>
  );
}

const KIND_ORDER = ['sigil', 'gilding', 'hereditary', 'covenant', 'forbidden', 'school', 'martial', 'common', 'stitch'];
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
};

function TechniqueLedger({ entries }: { entries: Entry[] }) {
  const color = useColor();
  return (
    <div className="tledger">
      {KIND_ORDER.map((k) => {
        const list = entries.filter((e) => str(e.data.kind) === k);
        if (!list.length) return null;
        return (
          <section key={k} className="tledger__group" aria-label={KIND_TITLE[k]}>
            <h2>
              <GIcon name={KIND_ICON[k]} /> {KIND_TITLE[k]} <span className="mono muted">{list.length}</span>
            </h2>
            {list.map((e) => {
              const law = str(e.data.law) ?? str(e.data.vow);
              return (
                <a key={e.slug} className="trow" href={entryHash('techniques', e.slug)} style={worldStyle(color(e))}>
                  <EntrySigil entry={e} size={48} />
                  <span className="trow__title">
                    {e.title}
                    {e.epithet ? <small>{e.epithet}</small> : null}
                  </span>
                  <span className="trow__law">
                    <b>{str(e.data.law) ? 'LAW' : 'VOW'}</b>
                    {law}
                  </span>
                  <span className="trow__grade mono">{GRADE_LABEL[(e.data.grade as Grade) ?? 'none']}</span>
                </a>
              );
            })}
          </section>
        );
      })}
    </div>
  );
}

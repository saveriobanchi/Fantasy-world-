import React, { useMemo, useState } from 'react';
import type { CollectionId } from '../lib/codex-types';
import { useCodex, entriesOf, collectionMeta, aspectColor, str } from '../lib/codex';
import { EntryCard } from '../components/EntryCard';
import { Glyph, COLLECTION_GLYPHS, ASPECT_GLYPHS } from '../art/glyphs';
import { CrackRule } from '../art/Crack';
import { load, save } from '../lib/store';

export function CollectionPage({ id }: { id: CollectionId }) {
  const codex = useCodex();
  const meta = collectionMeta(codex, id);
  const all = entriesOf(codex, id);
  const [q, setQ] = useState('');
  const [aspect, setAspect] = useState<string | null>(() => load<string | null>(`filter:${id}:aspect`, null));
  const [kind, setKind] = useState<string | null>(() => load<string | null>(`filter:${id}:kind`, null));

  const aspects = useMemo(() => {
    const s = new Set<string>();
    all.forEach((e) => e.aspects.forEach((a) => s.add(a)));
    return codex.order.aspects.filter((a) => s.has(a));
  }, [all, codex]);

  const kinds = useMemo(() => {
    const s = new Map<string, number>();
    all.forEach((e) => {
      const k = str(e.data.kind) ?? str(e.data.era) ?? str(e.data.alive);
      if (k) s.set(k, (s.get(k) ?? 0) + 1);
    });
    return [...s.entries()];
  }, [all]);

  const shown = all.filter((e) => {
    if (aspect && !e.aspects.includes(aspect)) return false;
    const k = str(e.data.kind) ?? str(e.data.era) ?? str(e.data.alive);
    if (kind && k !== kind) return false;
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

  return (
    <div className="collection">
      <header className="collection__head">
        <span className="collection__numeral display" aria-hidden="true">
          {meta.numeral}
        </span>
        <div>
          <p className="eyebrow">
            <Glyph g={COLLECTION_GLYPHS[id]} size={16} /> Collection {meta.numeral} · {all.length} entries
          </p>
          <h1 className="collection__title display">{meta.title}</h1>
          <p className="collection__blurb">{meta.blurb}</p>
        </div>
      </header>
      <CrackRule seed={`collection-${id}`} animate />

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
        <div className={`card-grid card-grid--${id}`}>
          {shown.map((e) => (
            <EntryCard key={e.slug} entry={e} />
          ))}
        </div>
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

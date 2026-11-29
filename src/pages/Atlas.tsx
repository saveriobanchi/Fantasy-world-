import React, { useState } from 'react';
import { useCodex, entriesOf, str, strs } from '../lib/codex';
import { entryHash } from '../lib/codex-types';
import { WorldMap } from '../components/WorldMap';
import { EntrySigil, RefList } from '../components/bits';
import { load, save } from '../lib/store';
import { PageHero } from '../components/PageHero';

const KIND_ORDER = ['realm', 'frontier', 'wild', 'city', 'ruin', 'sea', 'underworld'];
const KIND_LABEL: Record<string, string> = {
  realm: 'Realms',
  frontier: 'Frontiers',
  wild: 'Wilds',
  city: 'Cities',
  ruin: 'Ruins',
  sea: 'Seas',
  underworld: 'Beneath',
};

export function Atlas() {
  const codex = useCodex();
  const regions = entriesOf(codex, 'regions');
  const [sel, setSel] = useState<string>(() => load('atlas:sel', 'tessara'));
  const choose = (s: string) => {
    setSel(s);
    save('atlas:sel', s);
  };
  const e = codex.entries[sel] ?? regions[0];
  const landmarks = (e?.data.landmarks as { name: string; text: string }[] | undefined) ?? [];
  return (
    <div className="atlas">
      <PageHero page="atlas">
        <p className="eyebrow">
          <b>VIII</b> · The Atlas
        </p>
        <h1 className="page-head__title display">A continent cut in two</h1>
        <p className="page-head__lede">
          Drawn from the Delvers&apos; surveys, the Lanternwatch ledgers and Collegium charts. Choose a name on the map to read about it. The gold
          line is the Gash; the beads across the north are the lanterns.
        </p>
      </PageHero>
      <div className="atlas__grid">
        <div className="atlas__map">
          <WorldMap selected={sel} onSelect={choose} />
        </div>
        {e ? (
          <aside className="atlas__panel" aria-live="polite">
            <div className="atlas__panel-head">
              <EntrySigil entry={e} size={72} />
              <div>
                <p className="eyebrow">{str(e.data.kind)}{str(e.data.parent) ? ` · in ${codex.entries[str(e.data.parent)!]?.title}` : ''}</p>
                <h2 className="display atlas__title">{e.title}</h2>
                {e.epithet ? <p className="epithet">{e.epithet}</p> : null}
              </div>
            </div>
            <p className="atlas__sum">{e.summary}</p>
            <dl className="ledger">
              <div className="ledger__row">
                <dt>Climate</dt>
                <dd>{str(e.data.climate)}</dd>
              </div>
              {strs(e.data.rulers).length ? (
                <div className="ledger__row">
                  <dt>Ruled by</dt>
                  <dd>
                    <RefList slugs={strs(e.data.rulers)} />
                  </dd>
                </div>
              ) : null}
              {strs(e.data.peoples).length ? (
                <div className="ledger__row">
                  <dt>Peoples</dt>
                  <dd>
                    <RefList slugs={strs(e.data.peoples)} />
                  </dd>
                </div>
              ) : null}
            </dl>
            {landmarks.length ? (
              <ul className="atlas__landmarks">
                {landmarks.slice(0, 3).map((l) => (
                  <li key={l.name}>
                    <b>{l.name}</b> {l.text}
                  </li>
                ))}
              </ul>
            ) : null}
            <a className="btn btn--gold btn--sm" href={entryHash('regions', e.slug)}>
              Read the full entry
            </a>
          </aside>
        ) : null}
      </div>
      <section className="gazetteer" aria-labelledby="gaz-h">
        <h2 id="gaz-h" className="section-title">
          <span className="display">Gazetteer</span>
          <span className="mono muted">{regions.length}</span>
        </h2>
        <div className="gazetteer__cols">
          {KIND_ORDER.map((k) => {
            const list = regions.filter((r) => str(r.data.kind) === k);
            if (!list.length) return null;
            return (
              <div key={k} className="gazetteer__group">
                <p className="eyebrow">{KIND_LABEL[k]}</p>
                <ul>
                  {list.map((r) => (
                    <li key={r.slug}>
                      <button type="button" className={sel === r.slug ? 'is-on' : ''} onClick={() => (Array.isArray(r.data.coords) ? choose(r.slug) : (window.location.hash = entryHash('regions', r.slug)))}>
                        <span>{r.title}</span>
                        <span className="muted">{r.epithet}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

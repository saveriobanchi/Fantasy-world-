import React, { useState } from 'react';
import { useCodex, entriesOf, str, num, formatYear } from '../lib/codex';
import { entryHash } from '../lib/codex-types';
import { CrackRule } from '../art/Crack';
import { PageHero } from '../components/PageHero';

const ERAS: { id: string; title: string; span: string; note: string }[] = [
  { id: 'spill', title: 'The Spill', span: 'Before years', note: 'The First Cut, the nine days of the Sunderings, the waking of the Paired.' },
  { id: 'kilns', title: 'The Age of Kilns', span: 'c. 10,000 – 4,200 BM', note: 'The Firstborn shape the world. Clay is fired; mortals are born; names are stolen.' },
  { id: 'vows', title: 'The Age of Vows', span: '4,200 – 1,200 BM', note: 'Mortals learn the Art, write the Crazing, and make the first Covenants.' },
  { id: 'imperium', title: 'The Gilt Imperium', span: '1,200 – 4 BM', note: 'One empire, nine Houses, a crown of nine shards, and an emperor who wanted to end suffering.' },
  { id: 'cracking', title: 'The Cracking', span: '3 BM', note: 'The rite fails. The south turns to glass, the west drowns, the hours stop, the gods fall silent.' },
  { id: 'mended', title: 'The Mended Count', span: '0 – 1312 MC', note: 'Seven Houses, ten thousand lanterns, and thirteen centuries of trying to hold the pieces together.' },
];

export function Chronicle() {
  const codex = useCodex();
  const events = entriesOf(codex, 'events');
  const [era, setEra] = useState<string | null>(null);
  const eras = ERAS.filter((e) => !era || e.id === era);
  return (
    <div className="chronicle">
      <PageHero page="chronicle">
        <p className="eyebrow">
          <b>XIV</b> · The Chronicle
        </p>
        <h1 className="page-head__title display">From the First Cut to the Lantern Count</h1>
        <p className="page-head__lede">
          {events.length} events across six ages. Years before the founding of the Mended Throne are counted backward as BM; years after, as MC.
          The present is {codex.meta.year} MC.
        </p>
      </PageHero>
      <div className="filters__row chronicle__filter" aria-label="Filter by era">
        <button type="button" className={`tag filter-tag ${era === null ? 'is-on' : ''}`} aria-pressed={era === null} onClick={() => setEra(null)}>
          All ages
        </button>
        {ERAS.map((e) => (
          <button key={e.id} type="button" className={`tag filter-tag ${era === e.id ? 'is-on' : ''}`} aria-pressed={era === e.id} onClick={() => setEra(era === e.id ? null : e.id)}>
            {e.title}
          </button>
        ))}
      </div>
      <CrackRule seed="chronicle" animate />
      <div className="timeline">
        {eras.map((er, ei) => {
          const list = events.filter((e) => str(e.data.era) === er.id);
          return (
            <section key={er.id} className={`era era--${er.id}`} aria-labelledby={`era-${er.id}`}>
              <header className="era__head">
                <span className="era__num display" aria-hidden="true">
                  {['I', 'II', 'III', 'IV', 'V', 'VI'][ERAS.indexOf(er)]}
                </span>
                <div>
                  <h2 id={`era-${er.id}`} className="era__title display">
                    {er.title}
                  </h2>
                  <p className="era__span mono">{er.span}</p>
                  <p className="era__note">{er.note}</p>
                </div>
              </header>
              <ol className="era__events">
                {list.map((e) => (
                  <li key={e.slug} className="tl-event">
                    <span className="tl-event__year mono">
                      {num(e.data.year) !== undefined ? formatYear(num(e.data.year)) : '—'}
                      {num(e.data.yearEnd) !== undefined ? <span className="muted"> – {formatYear(num(e.data.yearEnd))}</span> : null}
                    </span>
                    <span className="tl-event__node" aria-hidden="true" />
                    <a className="tl-event__body" href={entryHash('events', e.slug)}>
                      <span className="tl-event__title">{e.title}</span>
                      <span className="tl-event__sum">{e.summary}</span>
                    </a>
                  </li>
                ))}
              </ol>
              {ei === eras.length - 1 && er.id === 'mended' ? (
                <div className="tl-now">
                  <span className="tl-now__year display">{codex.meta.year} MC</span>
                  <span className="tl-now__text">You are here. 3,117 lanterns burn. The king coughs grey. Whatever happens next has not been written.</span>
                </div>
              ) : null}
            </section>
          );
        })}
      </div>
    </div>
  );
}

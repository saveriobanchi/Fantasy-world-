import React, { useEffect, useRef } from 'react';
import { entryHash, type Entry } from '../lib/codex-types';
import { useCodex, collectionMeta, str, strs, num, formatYear } from '../lib/codex';
import { CrackRule } from '../art/Crack';
import { Glyph, ASPECT_GLYPHS, COLLECTION_GLYPHS, Icon } from '../art/glyphs';
import { Ledger } from './Ledger';
import { EntryCard } from './EntryCard';
import { AspectChip, EntrySigil, Ref, STATUS_LABEL, isSealed } from './bits';
import { markRead, useReadSet } from '../lib/reading';

export function EntryPage({ entry }: { entry: Entry }) {
  const codex = useCodex();
  const meta = collectionMeta(codex, entry.collection);
  const read = useReadSet();
  const sealed = isSealed(entry, read.size, read);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sealed) markRead(entry.slug);
  }, [entry.slug, sealed]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [entry.slug]);

  const list = codex.order[entry.collection];
  const idx = list.indexOf(entry.slug);
  const prev = idx > 0 ? codex.entries[list[idx - 1]] : undefined;
  const next = idx < list.length - 1 ? codex.entries[list[idx + 1]] : undefined;

  const related = entry.related.map((s) => codex.entries[s]).filter(Boolean);
  const backlinks = (codex.backlinks[entry.slug] ?? [])
    .filter((s) => !entry.related.includes(s))
    .map((s) => codex.entries[s])
    .filter(Boolean);

  if (sealed) return <SealedEntry entry={entry} remaining={entry.sealed!.after - read.size} />;

  return (
    <article className={`entry entry--${entry.collection}`} key={entry.slug}>
      <header className="entry__head">
        <CrackRule seed={entry.slug} animate className="entry__crack" />
        <div className="entry__head-grid">
          <div className="entry__titles">
            <p className="eyebrow">
              <a href={`#${entry.collection}`} className="eyebrow-link">
                <Glyph g={COLLECTION_GLYPHS[entry.collection]} size={16} /> {meta.numeral} · {meta.title}
              </a>
              <span aria-hidden="true"> — </span>
              <span>Folio {entry.folio}</span>
              {entry.status !== 'canon' ? <span className="tag tag--seal status-tag">{STATUS_LABEL[entry.status]}</span> : null}
            </p>
            <h1 className="entry__title display">{entry.title}</h1>
            {entry.epithet ? <p className="entry__epithet epithet">{entry.epithet}</p> : null}
            {entry.pronunciation ? <p className="entry__pron mono">/{entry.pronunciation}/</p> : null}
            <p className="entry__summary">{entry.summary}</p>
            {entry.aspects.length && entry.collection !== 'aspects' ? (
              <div className="chip-row">
                {entry.aspects.map((a) => (
                  <AspectChip key={a} slug={a} />
                ))}
              </div>
            ) : null}
          </div>
          <div className="entry__sigil">
            <EntrySigil entry={entry} size={220} />
          </div>
        </div>
      </header>

      <Feature entry={entry} />

      <div className="entry__grid">
        <div className="entry__main">
          {entry.collection === 'characters' && str(entry.data.quote) ? (
            <figure className="entry__quote">
              <blockquote>“{str(entry.data.quote)}”</blockquote>
            </figure>
          ) : null}
          <div className="prose" ref={bodyRef} dangerouslySetInnerHTML={{ __html: entry.html }} />
        </div>
        <aside className="entry__aside" aria-label="Ledger">
          {entry.toc.length >= 3 ? (
            <nav className="toc" aria-label="On this page">
              <p className="eyebrow">On this page</p>
              <ol>
                {entry.toc.map((t) => (
                  <li key={t.id}>
                    <button
                      type="button"
                      onClick={() => document.getElementById(t.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                    >
                      {t.text}
                    </button>
                  </li>
                ))}
              </ol>
            </nav>
          ) : null}
          <p className="eyebrow">Ledger</p>
          <Ledger entry={entry} />
        </aside>
      </div>

      {related.length ? (
        <section className="entry__more">
          <h2 className="section-title">
            <span className="display">Related shards</span>
          </h2>
          <div className="card-grid">
            {related.map((e) => (
              <EntryCard key={e.slug} entry={e} />
            ))}
          </div>
        </section>
      ) : null}

      {backlinks.length ? (
        <section className="entry__more">
          <h2 className="section-title">
            <span className="display">Mentioned in</span>
            <span className="mono muted">{backlinks.length}</span>
          </h2>
          <ul className="backlinks">
            {backlinks.map((e) => (
              <li key={e.slug}>
                <a href={entryHash(e.collection, e.slug)}>
                  <Glyph g={COLLECTION_GLYPHS[e.collection]} size={16} />
                  <span>{e.title}</span>
                  <span className="mono muted">{e.folio}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <nav className="pager" aria-label="Neighbouring entries">
        {prev ? (
          <a className="pager__link" href={entryHash(prev.collection, prev.slug)}>
            <Icon name="left" />
            <span>
              <span className="eyebrow">Previous</span>
              <span className="pager__title">{prev.title}</span>
            </span>
          </a>
        ) : (
          <span />
        )}
        {next ? (
          <a className="pager__link pager__link--next" href={entryHash(next.collection, next.slug)}>
            <span>
              <span className="eyebrow">Next</span>
              <span className="pager__title">{next.title}</span>
            </span>
            <Icon name="right" />
          </a>
        ) : null}
      </nav>
    </article>
  );
}

/** Collection-specific feature band between header and body. */
function Feature({ entry }: { entry: Entry }) {
  const codex = useCodex();
  const d = entry.data;
  if (entry.collection === 'techniques') {
    const stitch = str(d.kind) === 'stitch';
    const cells: [string, string | undefined][] = stitch
      ? [
          ['Vow', str(d.vow)],
          ['Boon', str(d.boon)],
          ['Unravelling', str(d.unravelling)],
        ]
      : [
          ['Law', str(d.law)],
          ['Limit', str(d.limit)],
          ['Price', str(d.price)],
        ];
    const has = cells.some(([, v]) => v);
    return (
      <section className="feature">
        {str(d.incantation) ? (
          <p className="feature__incant brush">
            <span className="eyebrow">Incantation</span>
            {str(d.incantation)}
          </p>
        ) : null}
        {has ? (
          <div className="triptych">
            {cells.map(([k, v]) =>
              v ? (
                <div className="triptych__cell" key={k}>
                  <p className="eyebrow">{k}</p>
                  <p>{v}</p>
                </div>
              ) : null,
            )}
          </div>
        ) : null}
      </section>
    );
  }
  if (entry.collection === 'aspects') {
    const color = str(d.color) ?? '#e2ae48';
    return (
      <section className="feature feature--aspect" style={{ ['--asp' as string]: color } as React.CSSProperties}>
        <div className="pigment">
          <div className="pigment__swatch">
            <Glyph g={ASPECT_GLYPHS[entry.slug]} size={88} stroke="rgba(0,0,0,.55)" width={1.3} />
          </div>
          <div className="pigment__meta">
            <p className="eyebrow">Pigment</p>
            <p className="pigment__name">{str(d.pigment)}</p>
            <p className="mono muted">{color.toUpperCase()}</p>
          </div>
        </div>
        <div className="feature__essence">
          <p className="eyebrow">Essence</p>
          <p className="essence">{str(d.essence)}</p>
          <p className="eyebrow">Manifestations</p>
          <ul className="manifest">
            {strs(d.manifestations).map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
          <div className="weakness">
            <p className="eyebrow">Weakness</p>
            <p>{str(d.weakness)}</p>
          </div>
        </div>
      </section>
    );
  }
  if (entry.collection === 'concords') {
    const [a, b] = strs(d.poles);
    return (
      <section className="feature feature--equation" aria-label="Formula">
        <AspectChip slug={a} />
        <span className="equation__op">{str(d.kind) === 'paradox' ? '⟷' : '+'}</span>
        <AspectChip slug={b} />
        <span className="equation__op">=</span>
        <span className="equation__result display">{entry.title}</span>
        <span className={`tag ${str(d.rarity) === 'forbidden' ? 'tag--seal' : 'tag--gold'}`}>{str(d.rarity)}</span>
        {strs(d.manifestations).length ? (
          <ul className="manifest manifest--inline">
            {strs(d.manifestations).map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        ) : null}
      </section>
    );
  }
  if (entry.collection === 'events' && num(d.year) !== undefined) {
    return (
      <section className="feature feature--year">
        <span className="year display">{formatYear(num(d.year))}</span>
        {num(d.yearEnd) !== undefined ? <span className="year year--end display">– {formatYear(num(d.yearEnd))}</span> : null}
        <a className="btn btn--sm" href="#chronicle">
          Open the Chronicle
        </a>
      </section>
    );
  }
  if (entry.collection === 'regions' && Array.isArray(d.landmarks) && (d.landmarks as unknown[]).length) {
    const lm = d.landmarks as { name: string; text: string }[];
    return (
      <section className="feature feature--landmarks">
        <p className="eyebrow">Landmarks</p>
        <ol className="landmarks">
          {lm.map((l, i) => (
            <li key={l.name}>
              <span className="landmarks__n mono">{String(i + 1).padStart(2, '0')}</span>
              <span>
                <b>{l.name}</b>
                <span>{l.text}</span>
              </span>
            </li>
          ))}
        </ol>
        {Array.isArray(d.coords) ? (
          <a className="btn btn--sm" href="#atlas">
            Find it in the Atlas
          </a>
        ) : null}
      </section>
    );
  }
  if (entry.collection === 'characters' && str(d.appearance)) {
    return (
      <section className="feature feature--portrait">
        <p className="eyebrow">As seen</p>
        <p className="portrait">{str(d.appearance)}</p>
        {str(d.sigil) ? (
          <p className="portrait__sigil">
            <span className="eyebrow">Sigil</span> <Ref slug={str(d.sigil)} />
          </p>
        ) : null}
      </section>
    );
  }
  if (entry.collection === 'hands') {
    return (
      <section className="feature feature--tempo">
        <p className="eyebrow">Tempo</p>
        <div className="tempo-bar" role="img" aria-label={`Tempo ${num(d.tempo)} of 5`}>
          {[1, 2, 3, 4, 5].map((n) => (
            <span key={n} className={n <= (num(d.tempo) ?? 0) ? 'on' : ''} />
          ))}
        </div>
        <p className="muted">
          {str(d.tempoName)}. The slower a working, the more it does with less ichor.
        </p>
      </section>
    );
  }
  void codex;
  return null;
}

function SealedEntry({ entry, remaining }: { entry: Entry; remaining: number }) {
  return (
    <article className="entry entry--sealed">
      <div className="sealed">
        <div className="sealed__seal" aria-hidden="true">
          <EntrySigil entry={entry} size={180} sealed />
        </div>
        <p className="eyebrow">Folio {entry.folio}</p>
        <h1 className="display sealed__title">Sealed in vermilion</h1>
        <p className="sealed__text">
          This shard is closed with a seal that will not break for a stranger. Read {remaining} more{' '}
          {remaining === 1 ? 'entry' : 'entries'} of the codex and it will open for you.
        </p>
        <a className="btn btn--gold" href="#codex">
          Keep reading
        </a>
      </div>
    </article>
  );
}

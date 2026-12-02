/**
 * A leaf of the codex, laid open as a spread. The verso holds what a reader
 * looks up (title, plate, the printed table of facts) and stays in view; the
 * recto holds what a reader reads, with the Witness writing in its margin and
 * a catchword at its foot naming the next leaf.
 */
import React, { useEffect } from 'react';
import { entryHash, type Entry } from '../lib/codex-types';
import { useCodex, collectionMeta, str, strs, num, formatYear } from '../lib/codex';
import { Glyph, ASPECT_GLYPHS } from '../art/glyphs';
import { ledgerRows } from './Ledger';
import { Gutter } from './Spread';
import { TippedPlate, plateCredit } from './TippedPlate';
import { entryPlate, worldOf } from '../lib/worlds';
import { AspectChip, EntrySigil, Ref, STATUS_LABEL, isSealed } from './bits';
import { markRead, useReadSet } from '../lib/reading';
import { pushTrail } from '../lib/trail';

export function EntryPage({ entry }: { entry: Entry }) {
  const codex = useCodex();
  const meta = collectionMeta(codex, entry.collection);
  const read = useReadSet();
  const sealed = isSealed(entry, read.size, read);

  useEffect(() => {
    if (!sealed) {
      markRead(entry.slug);
      pushTrail(entry.slug);
    }
  }, [entry.slug, sealed]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [entry.slug]);

  const list = codex.order[entry.collection];
  const idx = list.indexOf(entry.slug);
  const prev = idx > 0 ? codex.entries[list[idx - 1]] : undefined;
  const next = idx < list.length - 1 ? codex.entries[list[idx + 1]] : undefined;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t?.matches?.('input, textarea, select, [contenteditable]') || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'ArrowLeft' && prev) window.location.hash = entryHash(prev.collection, prev.slug);
      if (e.key === 'ArrowRight' && next) window.location.hash = entryHash(next.collection, next.slug);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [prev, next]);

  if (sealed) return <SealedEntry entry={entry} remaining={entry.sealed!.after - read.size} />;

  const related = entry.related.map((s) => codex.entries[s]).filter(Boolean);
  const backlinks = (codex.backlinks[entry.slug] ?? [])
    .filter((s) => !entry.related.includes(s))
    .map((s) => codex.entries[s])
    .filter(Boolean);

  const world = worldOf(entry.collection);
  const plate = entryPlate(entry, (sl) => codex.entries[sl]);
  const facts = ledgerRows(entry).filter(([, v]) => v !== null && v !== undefined && v !== '');
  const style = { ['--cloth' as string]: world.color, ['--cloth-deep' as string]: world.deep } as React.CSSProperties;
  // position in the whole book, for the thickness of the page block on either side
  const allOrder = codex.collections.flatMap((c) => codex.order[c.id]);
  const at = allOrder.indexOf(entry.slug) / Math.max(1, allOrder.length - 1);

  return (
    <article
      className={`leafpage entry entry--${entry.collection} cloth`}
      key={entry.slug}
      style={{ ...style, ['--before' as string]: `${(2 + at * 12).toFixed(1)}px`, ['--after' as string]: `${(2 + (1 - at) * 12).toFixed(1)}px` } as React.CSSProperties}
    >
      <aside className="verso" aria-label="About this leaf">
        <div className="verso__inner">
          <p className="verso__crumb">
            <a href={`#${entry.collection}`}>
              <span className="sc">Gathering {meta.numeral}</span> <i>{meta.title}</i>
            </a>
            {entry.status !== 'canon' ? <span className="tag tag--seal">{STATUS_LABEL[entry.status]}</span> : null}
          </p>
          <h1 className="verso__title ehero__title">{entry.title}</h1>
          {entry.epithet ? <p className="verso__epithet">{entry.epithet}</p> : null}
          {entry.pronunciation ? <p className="verso__pron">said {entry.pronunciation}</p> : null}

          <TippedPlate plate={plate} number={entry.folio} caption={entry.epithet ? `${entry.title}, ${entry.epithet}.` : `${entry.title}.`} credit={plateCredit(plate.file)} bound="right" tint={world.color} eager className="verso__plate" />

          {facts.length ? (
            <dl className="facts" aria-label="Particulars">
              {facts.map(([k, v]) => (
                <div className="fact" key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          ) : null}

          {entry.aspects.length && !['aspects', 'concords', 'veins'].includes(entry.collection) ? (
            <div className="chip-row verso__aspects" aria-label="Aspects">
              {entry.aspects.map((a) => (
                <AspectChip key={a} slug={a} />
              ))}
            </div>
          ) : null}

          <div className="verso__seal" aria-hidden="true">
            <EntrySigil entry={entry} size={96} />
          </div>
        </div>
      </aside>

      <Gutter seed={entry.slug} />

      <div className="recto">
        <p className="argument">
          <span className="argument__label sc">Argument.</span> {entry.summary}
        </p>

        {entry.collection === 'characters' && str(entry.data.quote) ? (
          <blockquote className="epigraph entry__quote">
            <p>{str(entry.data.quote)}</p>
            <cite>— {entry.title}</cite>
          </blockquote>
        ) : null}

        <Feature entry={entry} />

        {entry.toc.length >= 2 ? (
          <nav className="inleaf toc" aria-label="In this leaf">
            <span className="sc">In this leaf:</span>{' '}
            {entry.toc.map((t, i) => (
              <React.Fragment key={t.id}>
                {i ? <span aria-hidden="true"> · </span> : null}
                <button type="button" onClick={() => document.getElementById(t.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
                  {t.text}
                </button>
              </React.Fragment>
            ))}
          </nav>
        ) : null}

        <div className={`prose ${entry.data.kind === 'sealed' ? 'prose--witness' : ''}`} dangerouslySetInnerHTML={{ __html: entry.html }} />

        {entry.tags.length ? (
          <p className="filed">
            <span className="sc">Filed under</span> {entry.tags.map((t) => t.replace(/-/g, ' ')).join(', ')}.
          </p>
        ) : null}

        {related.length ? (
          <section className="seealso entry__more" aria-labelledby="seealso-h">
            <h2 id="seealso-h" className="seealso__head sc">
              See also
            </h2>
            <p className="runon">
              {related.map((e, i) => (
                <React.Fragment key={e.slug}>
                  {i ? '; ' : ''}
                  <a href={entryHash(e.collection, e.slug)}>{e.title}</a>
                  <span className="runon__folio mono">{e.folio}</span>
                </React.Fragment>
              ))}
              .
            </p>
          </section>
        ) : null}

        {backlinks.length ? (
          <section className="seealso backlinks" aria-labelledby="cited-h">
            <h2 id="cited-h" className="seealso__head sc">
              Cited in
            </h2>
            <p className="runon runon--small">
              {backlinks.map((e, i) => (
                <React.Fragment key={e.slug}>
                  {i ? '; ' : ''}
                  <a href={entryHash(e.collection, e.slug)}>{e.title}</a>
                  <span className="runon__folio mono">{e.folio}</span>
                </React.Fragment>
              ))}
              .
            </p>
          </section>
        ) : null}

        <nav className="leaf-foot pager" aria-label="Neighbouring leaves">
          {prev ? (
            <a className="pager__link leaf-foot__prev" href={entryHash(prev.collection, prev.slug)}>
              <span aria-hidden="true">←</span> <i>{prev.title}</i>
            </a>
          ) : (
            <span />
          )}
          <span className="leaf-foot__folio">{entry.folio}</span>
          {next ? (
            <a className="pager__link pager__link--next catchword__link" href={entryHash(next.collection, next.slug)} title="The catchword: the next leaf (→)">
              <i>{next.title}</i> <span aria-hidden="true">→</span>
            </a>
          ) : (
            <a className="pager__link pager__link--next" href={`#${entry.collection}`}>
              <i>end of the gathering</i>
            </a>
          )}
        </nav>
      </div>
    </article>
  );
}

/** Matter particular to one kind of leaf, set between the argument and the text. */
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
    return (
      <section className="feat feat--llp feature" aria-label="The working">
        {str(d.incantation) ? <p className="chant feat__incant">{str(d.incantation)}</p> : null}
        {cells.map(([k, v]) =>
          v ? (
            <p key={k} className="llp triptych__cell">
              <span className="llp__k sc">{k}.</span> {v}
            </p>
          ) : null,
        )}
      </section>
    );
  }
  if (entry.collection === 'aspects') {
    const color = str(d.color) ?? '#e2ae48';
    return (
      <section className="feat feat--pigment feature--aspect" style={{ ['--asp' as string]: color } as React.CSSProperties}>
        <div className="feat__chip" aria-hidden="true">
          <Glyph g={ASPECT_GLYPHS[entry.slug]} size={70} stroke="rgba(10,6,2,.7)" width={1.3} />
        </div>
        <div className="feat__pig">
          <p>
            <span className="sc">Pigment.</span> {str(d.pigment)} <span className="mono muted">{color.toUpperCase()}</span>
          </p>
          <p>
            <span className="sc">Essence.</span> <i>{str(d.essence)}</i>
          </p>
          {strs(d.manifestations).length ? (
            <ul className="manifest">
              {strs(d.manifestations).map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          ) : null}
          {str(d.weakness) ? (
            <p>
              <span className="sc">Weakness.</span> {str(d.weakness)}
            </p>
          ) : null}
        </div>
      </section>
    );
  }
  if (entry.collection === 'concords') {
    const [a, b] = strs(d.poles);
    return (
      <section className="feat feat--equation feature--equation" aria-label="Formula">
        <p className="equation">
          <AspectChip slug={a} />
          <span className="equation__op">{str(d.kind) === 'paradox' ? 'against' : 'with'}</span>
          <AspectChip slug={b} />
          <span className="equation__op">gives</span>
          <span className="equation__result">{entry.title}</span>
        </p>
        {strs(d.manifestations).length ? (
          <ul className="manifest">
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
      <section className="feat feat--year feature--year">
        <p className="feat__year">
          {formatYear(num(d.year))}
          {num(d.yearEnd) !== undefined ? <span> to {formatYear(num(d.yearEnd))}</span> : null}
        </p>
        <a className="btn btn--sm" href="#chronicle">
          Find it in the Chronicle
        </a>
      </section>
    );
  }
  if (entry.collection === 'regions' && Array.isArray(d.landmarks) && (d.landmarks as unknown[]).length) {
    const lm = d.landmarks as { name: string; text: string }[];
    return (
      <section className="feat feat--landmarks feature--landmarks">
        <p className="feat__head sc">Landmarks</p>
        <ol className="landmarks">
          {lm.map((l) => (
            <li key={l.name}>
              <b>{l.name}.</b> {l.text}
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
      <section className="feat feat--seen feature--portrait">
        <p>
          <span className="sc">As seen.</span> {str(d.appearance)}
        </p>
        {str(d.sigil) ? (
          <p className="feat__sigil">
            <span className="sc">Sigil.</span> <Ref slug={str(d.sigil)} />
          </p>
        ) : null}
      </section>
    );
  }
  if (entry.collection === 'hands') {
    const tempo = num(d.tempo) ?? 0;
    return (
      <section className="feat feat--tempo feature--tempo">
        <p>
          <span className="sc">Tempo.</span> {str(d.tempoName)}, {tempo} of five. The slower a working, the more it does with less ichor.
        </p>
        <div className="tempo-scale" role="img" aria-label={`Tempo ${tempo} of 5`}>
          {[1, 2, 3, 4, 5].map((n) => (
            <span key={n} className={n <= tempo ? 'on' : ''}>
              {n}
            </span>
          ))}
        </div>
      </section>
    );
  }
  void codex;
  return null;
}

function SealedEntry({ entry, remaining }: { entry: Entry; remaining: number }) {
  return (
    <article className="entry entry--sealed sealedleaf">
      <div className="sealedleaf__inner">
        <div className="sealedleaf__wax" aria-hidden="true">
          <EntrySigil entry={entry} size={150} sealed />
        </div>
        <p className="sc sealedleaf__folio">Folio {entry.folio}</p>
        <h1 className="sealedleaf__title">This leaf is sealed</h1>
        <p className="sealedleaf__text">
          A vermilion seal closes it, and the seal does not break for a stranger. Read {remaining} more {remaining === 1 ? 'leaf' : 'leaves'} of the codex
          and it will open for you.
        </p>
        <a className="btn btn--gold" href="#codex">
          Return to the contents
        </a>
      </div>
    </article>
  );
}

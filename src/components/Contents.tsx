/** The table of contents: fourteen gatherings and the instruments bound in at the back. */
import React from 'react';
import { useCodex } from '../lib/codex';
import { WORLDS } from '../lib/worlds';
import { useReadSet } from '../lib/reading';
import { INSTRUMENTS } from './Shell';

const INSTRUMENT_LINES: Record<string, string> = {
  atlas: 'a map of the continent, folded once at the Gash',
  grimoire: 'the grammar of the Gilded Art, with a turning wheel',
  forge: 'for working out a technique of your own',
  chronicle: 'annals from the First Cut to the present year',
  web: 'every leaf as a star, every citation as a thread',
  lexicon: 'words of the Old Tongue and the trades',
};

export function Contents({ compact = false }: { compact?: boolean }) {
  const codex = useCodex();
  const read = useReadSet();
  return (
    <nav className={`contents ${compact ? 'contents--compact' : ''}`} aria-labelledby="contents-h">
      <h2 id="contents-h" className="contents__title sc">
        Contents
      </h2>
      <ol className="contents__list index__list">
        {codex.collections.map((c) => {
          const n = codex.order[c.id].length;
          const done = codex.order[c.id].filter((s) => read.has(s)).length;
          return (
            <li key={c.id} className="cloth" style={{ ['--cloth' as string]: WORLDS[c.id].color } as React.CSSProperties}>
              <a href={`#${c.id}`} className="contents__line">
                <span className="contents__num">{c.numeral}.</span>
                <span className="contents__name">
                  {c.title}
                  {!compact ? <span className="contents__blurb">{c.blurb}</span> : null}
                </span>
                <span className="leader" aria-hidden="true" />
                <span className="contents__folio mono">
                  {c.numeral}·1{n > 1 ? `–${n}` : ''}
                </span>
                {done ? (
                  <span className="contents__done mono" title={`${done} of ${n} read`}>
                    {done === n ? 'read' : `${done}/${n}`}
                  </span>
                ) : null}
              </a>
            </li>
          );
        })}
      </ol>
      <h3 className="contents__sub sc">Instruments bound in at the end</h3>
      <ol className="contents__list contents__list--plates">
        {INSTRUMENTS.map((s) => (
          <li key={s.page}>
            <a href={`#${s.page}`} className="contents__line">
              <span className="contents__num">{s.plate}.</span>
              <span className="contents__name">
                The {s.label}
                {!compact ? <span className="contents__blurb">{INSTRUMENT_LINES[s.page]}</span> : null}
              </span>
              <span className="leader" aria-hidden="true" />
              <span className="contents__folio mono">pl. {s.plate}</span>
            </a>
          </li>
        ))}
        <li>
          <a href="#colophon" className="contents__line">
            <span className="contents__num" />
            <span className="contents__name">Colophon</span>
            <span className="leader" aria-hidden="true" />
            <span className="contents__folio mono">end</span>
          </a>
        </li>
      </ol>
    </nav>
  );
}

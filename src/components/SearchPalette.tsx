import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useCodex } from '../lib/codex';
import { buildIndex, search } from '../lib/search';
import { entryHash } from '../lib/codex-types';
import { go } from '../lib/router';

const SUGGESTIONS = ['kaia', 'gilding', 'pale', 'lantern', 'seam', 'grudge', 'kilnborn', 'craze'];

export function SearchPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const codex = useCodex();
  const index = useMemo(() => buildIndex(codex), [codex]);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const hits = useMemo(() => search(index, q, 30), [index, q]);

  useEffect(() => {
    if (open) {
      setSel(0);
      setTimeout(() => input.current?.focus(), 10);
    }
  }, [open]);

  useEffect(() => setSel(0), [q]);

  if (!open) return null;

  const choose = (i: number) => {
    const h = hits[i];
    if (!h) return;
    onClose();
    go(entryHash(h.entry.collection, h.entry.slug));
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
    else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSel((s) => Math.min(s + 1, hits.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSel((s) => Math.max(s - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      choose(sel);
    }
  };

  return (
    <div className="palette" role="dialog" aria-modal="true" aria-label="The index" onKeyDown={onKey}>
      <button className="palette__scrim" aria-label="Close the index" onClick={onClose} tabIndex={-1} />
      <div className="palette__box">
        <p className="palette__head sc">Index</p>
        <div className="palette__field">
          <label htmlFor="palette-q" className="visually-hidden">
            Look up a name, place or word
          </label>
          <input
            id="palette-q"
            ref={input}
            type="search"
            autoComplete="off"
            spellCheck={false}
            placeholder="Look up a name, a place, a working…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        {q.trim() === '' ? (
          <div className="palette__empty">
            <p className="palette__hint">
              {Object.keys(codex.entries).length} leaves are indexed. Some names to begin with:
            </p>
            <p className="palette__seeds">
              {SUGGESTIONS.map((s, i) => (
                <React.Fragment key={s}>
                  {i ? <span aria-hidden="true"> · </span> : null}
                  <button type="button" className="palette__suggest" onClick={() => setQ(s)}>
                    {s}
                  </button>
                </React.Fragment>
              ))}
            </p>
          </div>
        ) : hits.length === 0 ? (
          <div className="palette__empty">
            <p>The index has no heading for “{q}”. Try a shorter word, or a name in the Old Tongue.</p>
          </div>
        ) : (
          <ul className="palette__list" role="listbox" aria-label="Index entries">
            {hits.map((h, i) => (
              <li key={h.entry.slug} role="option" aria-selected={i === sel}>
                <a
                  href={entryHash(h.entry.collection, h.entry.slug)}
                  className={i === sel ? 'is-sel' : ''}
                  onMouseEnter={() => setSel(i)}
                  onClick={(e) => {
                    e.preventDefault();
                    choose(i);
                  }}
                >
                  <span className="palette__line">
                    <span className="palette__title">
                      {h.entry.title}
                      {h.entry.epithet ? <i>, {h.entry.epithet}</i> : null}
                    </span>
                    <span className="leader" aria-hidden="true" />
                    <span className="mono palette__folio">{h.entry.folio}</span>
                  </span>
                  <span className="palette__sum">{h.entry.summary}</span>
                </a>
              </li>
            ))}
          </ul>
        )}
        <p className="palette__foot">
          <kbd>↑</kbd> <kbd>↓</kbd> to move, <kbd>Enter</kbd> to turn to the leaf, <kbd>Esc</kbd> to close
        </p>
      </div>
    </div>
  );
}

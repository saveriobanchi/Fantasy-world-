import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useCodex } from '../lib/codex';
import { buildIndex, search } from '../lib/search';
import { entryHash } from '../lib/codex-types';
import { Glyph, COLLECTION_GLYPHS, Icon } from '../art/glyphs';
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
    <div className="palette" role="dialog" aria-modal="true" aria-label="Search the codex" onKeyDown={onKey}>
      <button className="palette__scrim" aria-label="Close search" onClick={onClose} tabIndex={-1} />
      <div className="palette__box">
        <div className="palette__field">
          <Icon name="search" />
          <label htmlFor="palette-q" className="visually-hidden">
            Search
          </label>
          <input
            id="palette-q"
            ref={input}
            type="search"
            autoComplete="off"
            spellCheck={false}
            placeholder={`Search ${Object.keys(codex.entries).length} entries — names, places, techniques…`}
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <kbd className="mono">Esc</kbd>
        </div>
        {q.trim() === '' ? (
          <div className="palette__empty">
            <p className="eyebrow">Try</p>
            <div className="chip-row">
              {SUGGESTIONS.map((s) => (
                <button key={s} type="button" className="tag palette__suggest" onClick={() => setQ(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : hits.length === 0 ? (
          <div className="palette__empty">
            <p>Nothing in the codex answers to “{q}”. Try a shorter word, or a name from the Old Tongue.</p>
          </div>
        ) : (
          <ul className="palette__list" role="listbox" aria-label="Results">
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
                  <Glyph g={COLLECTION_GLYPHS[h.entry.collection]} size={18} />
                  <span className="palette__t">
                    <span className="palette__title">{h.entry.title}</span>
                    <span className="palette__sum">{h.entry.summary}</span>
                  </span>
                  <span className="mono muted">{h.entry.folio}</span>
                </a>
              </li>
            ))}
          </ul>
        )}
        <p className="palette__foot mono">↑ ↓ to move · Enter to open · Esc to close</p>
      </div>
    </div>
  );
}

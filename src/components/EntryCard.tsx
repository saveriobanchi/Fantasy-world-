/** A reference to another leaf, set as an index line: title, leaders, folio, and the argument beneath. */
import React from 'react';
import { entryHash, type Entry } from '../lib/codex-types';
import { isSealed } from './bits';
import { useReadSet } from '../lib/reading';

export function EntryCard({ entry, compact = false }: { entry: Entry; compact?: boolean }) {
  const read = useReadSet();
  const sealed = isSealed(entry, read.size, read);
  return (
    <a className={`card bookref ${sealed ? 'card--sealed' : ''} ${read.has(entry.slug) ? 'is-read' : ''}`} href={entryHash(entry.collection, entry.slug)}>
      <span className="bookref__line">
        <span className="bookref__title">{sealed ? 'A sealed leaf' : entry.title}</span>
        <span className="leader" aria-hidden="true" />
        <span className="bookref__folio mono">{entry.folio}</span>
      </span>
      {entry.epithet && !sealed ? <i className="bookref__epithet">{entry.epithet}</i> : null}
      {!compact && !sealed ? <span className="bookref__sum">{entry.summary}</span> : null}
    </a>
  );
}

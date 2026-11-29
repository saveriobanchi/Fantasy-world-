import React from 'react';
import { entryHash, type Entry } from '../lib/codex-types';
import { useCodex, aspectColor } from '../lib/codex';
import { EntrySigil, isSealed } from './bits';
import { useReadSet } from '../lib/reading';
import { GIcon } from '../art/Icons';
import { entryColor, entryIcon } from '../lib/worlds';

export function worldStyle(color: string): React.CSSProperties {
  return { ['--world' as string]: color } as React.CSSProperties;
}

export function EntryCard({ entry, compact = false }: { entry: Entry; compact?: boolean }) {
  const codex = useCodex();
  const read = useReadSet();
  const sealed = isSealed(entry, read.size, read);
  const isRead = read.has(entry.slug);
  const color = entryColor(entry, (s) => aspectColor(codex, s));
  return (
    <a
      className={`card ${compact ? 'card--compact' : ''} ${sealed ? 'card--sealed' : ''}`}
      href={entryHash(entry.collection, entry.slug)}
      style={worldStyle(color)}
    >
      <span className="card__crack" aria-hidden="true" />
      <span className="card__top">
        <span className="card__icon">
          <GIcon name={entryIcon(entry)} size={22} />
        </span>
        {isRead ? <span className="card__read" title="You have read this">read</span> : null}
        <span className="card__folio mono">{entry.folio}</span>
      </span>
      <span className="card__body">
        <span className="card__text">
          <span className="card__title">{sealed ? 'Sealed' : entry.title}</span>
          {entry.epithet && !sealed ? <span className="card__epithet">{entry.epithet}</span> : null}
          {!compact ? (
            <span className="card__summary">
              {sealed ? `This shard is sealed with vermilion. Read ${entry.sealed!.after - read.size} more to break the seal.` : entry.summary}
            </span>
          ) : null}
        </span>
        <span className="card__sigil">
          <EntrySigil entry={entry} size={compact ? 52 : 64} sealed={sealed} />
        </span>
      </span>
      {!compact && entry.aspects.length && !sealed ? (
        <span className="card__aspects" aria-label={`Aspects: ${entry.aspects.join(', ')}`}>
          {entry.aspects.slice(0, 4).map((a) => (
            <span key={a} className="dot" style={{ ['--asp' as string]: aspectColor(codex, a) } as React.CSSProperties} title={codex.entries[a]?.title ?? a} />
          ))}
        </span>
      ) : null}
    </a>
  );
}

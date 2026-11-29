/**
 * The head of an instrument bound in at the back of the codex: a plate number
 * in rubric beside the title, ruled off with a double rule.
 */
import React from 'react';

export type PageId = 'codex' | 'web' | 'atlas' | 'grimoire' | 'chronicle' | 'forge' | 'lexicon' | 'colophon';

const PLATE: Record<PageId, string> = {
  codex: '',
  atlas: 'I',
  grimoire: 'II',
  forge: 'III',
  chronicle: 'IV',
  web: 'V',
  lexicon: 'VI',
  colophon: '',
};

export function PageHero({ page, className = '', children }: { page: PageId; className?: string; children: React.ReactNode }) {
  const n = PLATE[page];
  return (
    <header className={`phead phead--${page} ${className}`}>
      <div className="phead__text page-head">{children}</div>
      {n ? (
        <p className="phead__mark" aria-hidden="true">
          <span className="sc">Plate</span>
          <span className="phead__num">{n}</span>
        </p>
      ) : null}
    </header>
  );
}

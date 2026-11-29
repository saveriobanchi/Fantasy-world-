import React from 'react';
import { PLATES } from '../lib/worlds';
import { UIcon } from '../art/Icons';
import { Plate } from './Plate';

/**
 * The illuminated header used by the feature pages. Each page gets its own
 * colour world, marbled ground and plate, so moving between the Grimoire, the
 * Forge or the Atlas feels like turning to a different gathering of the book.
 */
export type PageId = 'codex' | 'web' | 'atlas' | 'grimoire' | 'chronicle' | 'forge' | 'lexicon' | 'colophon';

const PAGE_WORLDS: Record<PageId, { color: string; deep: string; plate: string; marble: string; icon: string }> = {
  codex: { color: '#e2ae48', deep: '#3d2a0b', plate: 'h-crown-medusa', marble: 'marble-gold', icon: 'books' },
  web: { color: '#8f8cf0', deep: '#1b1a4a', plate: 'h-radial-dark', marble: 'marble-indigo', icon: 'graph' },
  atlas: { color: '#44c6aa', deep: '#0d3a31', plate: 'd-storm-land', marble: 'marble-verdigris', icon: 'map-trifold' },
  grimoire: { color: '#e0563c', deep: '#5e160e', plate: 'h-nudibranchs', marble: 'marble-seal', icon: 'sparkle' },
  chronicle: { color: '#f29a46', deep: '#4d2508', plate: 'd-deluge', marble: 'marble-ink', icon: 'hourglass-medium' },
  forge: { color: '#f07a3a', deep: '#4f1a07', plate: 'd-furnace', marble: 'marble-seal', icon: 'hammer' },
  lexicon: { color: '#d8a86a', deep: '#45300f', plate: 'h-ammonites', marble: 'marble-ink', icon: 'book-open-text' },
  colophon: { color: '#e2ae48', deep: '#3d2a0b', plate: 'h-teal-scallops', marble: 'marble-gold', icon: 'feather' },
};

export function PageHero({ page, className = '', children }: { page: PageId; className?: string; children: React.ReactNode }) {
  const w = PAGE_WORLDS[page];
  const style = {
    ['--world' as string]: w.color,
    ['--world-deep' as string]: w.deep,
    ['--marble' as string]: `url(textures/${w.marble}.webp)`,
  } as React.CSSProperties;
  return (
    <header className={`phero phero--${page} ${className}`} style={style}>
      <div className="phero__ground craze-overlay" aria-hidden="true" />
      <div className="phero__text page-head">
        <span className="phero__mark medallion" aria-hidden="true" style={{ ['--size' as string]: '58px' } as React.CSSProperties}>
          <UIcon name={w.icon} size={28} />
        </span>
        {children}
      </div>
      <div className="phero__art" aria-hidden="true">
        <Plate plate={PLATES[w.plate]} tint={w.color} eager />
      </div>
    </header>
  );
}

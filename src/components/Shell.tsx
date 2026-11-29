import React, { useEffect, useState } from 'react';
import { useCodex } from '../lib/codex';
import { entryHash } from '../lib/codex-types';
import { go, type Route } from '../lib/router';
import { Sigil } from '../art/Sigil';
import { GIcon, UIcon } from '../art/Icons';
import { Orn } from '../art/Ornament';
import { SearchPalette } from './SearchPalette';
import { applyTheme, getTheme, type ThemePref } from '../lib/store';
import { useReadSet } from '../lib/reading';
import { useTrail } from '../lib/trail';
import { WORLDS, entryIcon } from '../lib/worlds';

const SHORT: Record<string, string> = {
  concords: 'Concords',
  techniques: 'Techniques',
  characters: 'Persons',
  factions: 'Houses & Orders',
  artifacts: 'Relics',
  veins: 'The Ten Veins',
};

const SECTIONS: { hash: string; label: string; icon: string; page?: string }[] = [
  { hash: '#', label: 'Frontispiece', icon: 'house' },
  { hash: '#codex', label: 'The Codex', icon: 'books', page: 'codex' },
  { hash: '#web', label: 'The Web', icon: 'graph', page: 'web' },
  { hash: '#atlas', label: 'Atlas', icon: 'map-trifold', page: 'atlas' },
  { hash: '#grimoire', label: 'Grimoire', icon: 'sparkle', page: 'grimoire' },
  { hash: '#chronicle', label: 'Chronicle', icon: 'hourglass-medium', page: 'chronicle' },
  { hash: '#forge', label: 'The Forge', icon: 'hammer', page: 'forge' },
  { hash: '#lexicon', label: 'Lexicon', icon: 'book-open-text', page: 'lexicon' },
];

export function Shell({ route, children }: { route: Route; children: React.ReactNode }) {
  const codex = useCodex();
  const read = useReadSet();
  const trail = useTrail();
  const [menu, setMenu] = useState(false);
  const [searching, setSearching] = useState(false);
  const [theme, setTheme] = useState<ThemePref>(getTheme);
  const total = Object.keys(codex.entries).length;

  const drawShard = () => {
    const unread = Object.values(codex.entries).filter((e) => !read.has(e.slug) && !e.sealed);
    const pool = unread.length ? unread : Object.values(codex.entries).filter((e) => !e.sealed);
    const e = pool[Math.floor(Math.random() * pool.length)];
    if (e) go(entryHash(e.collection, e.slug));
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement)?.matches?.('input, textarea, select, [contenteditable]');
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
        e.preventDefault();
        setSearching(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => setMenu(false), [route]);

  const cycleTheme = () => {
    const nextTheme: ThemePref = theme === 'system' ? 'dark' : theme === 'dark' ? 'light' : 'system';
    applyTheme(nextTheme);
    setTheme(nextTheme);
  };

  const activePage = route.name === 'page' ? route.page : route.name === 'home' ? '' : undefined;
  const activeCollection = route.name === 'collection' || route.name === 'entry' ? route.collection : undefined;
  const currentSlug = route.name === 'entry' ? route.slug : undefined;
  const themeLabel = theme === 'system' ? 'Theme: follows your system' : theme === 'dark' ? 'Theme: lacquer (dark)' : 'Theme: washi (light)';
  const trailShown = trail.filter((s) => s !== currentSlug && codex.entries[s]).slice(0, 4);

  return (
    <div className={`app ${menu ? 'menu-open' : ''}`}>
      <a className="skip" href="#main-content" onClick={(e) => { e.preventDefault(); document.getElementById('main-content')?.focus(); }}>
        Skip to content
      </a>
      <aside className="spine" aria-label="Codex navigation">
        <a className="spine__brand" href="#">
          <Sigil seed="eskar" kind="veins" aspects={[{ slug: 'sunder', color: '#F0B43C' }]} size={46} />
          <span>
            <span className="spine__word display gold-leaf">Eskar</span>
            <span className="spine__sub">The Vey Codex</span>
          </span>
        </a>
        <nav className="spine__nav" aria-label="Sections">
          {SECTIONS.map((s) => {
            const active = s.page === undefined ? activePage === '' : activePage === s.page;
            return (
              <a key={s.hash} href={s.hash} className={active ? 'is-active' : ''} aria-current={active ? 'page' : undefined}>
                <UIcon name={s.icon} size={20} />
                <span>{s.label}</span>
              </a>
            );
          })}
        </nav>
        <div className="spine__orn" aria-hidden="true">
          <Orn name="divider40" ink="gold" />
        </div>
        <p className="spine__label eyebrow">Collections</p>
        <nav className="spine__collections" aria-label="Collections">
          {codex.collections.map((c) => (
            <a
              key={c.id}
              href={`#${c.id}`}
              className={activeCollection === c.id ? 'is-active' : ''}
              aria-current={activeCollection === c.id ? 'page' : undefined}
              style={{ ['--world' as string]: WORLDS[c.id].color } as React.CSSProperties}
            >
              <span className="spine__gi">
                <GIcon name={WORLDS[c.id].icon} size={18} />
              </span>
              <span className="spine__ctitle">{SHORT[c.id] ?? c.title}</span>
              <span className="spine__count mono">{codex.order[c.id].length}</span>
            </a>
          ))}
        </nav>
        <div className="spine__foot">
          <div className="progress" aria-label={`You have read ${read.size} of ${total} entries`}>
            <div className="progress__bar">
              <span style={{ width: `${Math.min(100, (read.size / total) * 100)}%` }} />
            </div>
            <span className="mono">
              {read.size} / {total} read
            </span>
          </div>
          <a href="#colophon" className="spine__colophon">
            Colophon &amp; credits
          </a>
        </div>
      </aside>

      <div className="stage">
        <header className="topbar">
          <button className="icon-btn topbar__menu" aria-label={menu ? 'Close navigation' : 'Open navigation'} aria-expanded={menu} onClick={() => setMenu((m) => !m)}>
            <UIcon name={menu ? 'x' : 'list'} size={22} />
          </button>
          <a className="topbar__brand display gold-leaf" href="#">
            Eskar
          </a>
          {trailShown.length ? (
            <nav className="trail" aria-label="Your trail">
              <span className="trail__label mono">
                <UIcon name="footprints" size={16} /> Trail
              </span>
              {trailShown.map((s) => {
                const e = codex.entries[s];
                return (
                  <a key={s} href={entryHash(e.collection, e.slug)} style={{ ['--world' as string]: WORLDS[e.collection].color } as React.CSSProperties}>
                    <GIcon name={entryIcon(e)} size={14} />
                    <span>{e.title}</span>
                  </a>
                );
              })}
            </nav>
          ) : (
            <span className="trail trail--empty mono">Year 1312 of the Mended Count</span>
          )}
          <button className="icon-btn draw-btn" onClick={drawShard} aria-label="Draw a shard: open a random entry you have not read" title="Draw a shard">
            <UIcon name="shuffle" size={20} />
          </button>
          <button className="searchbox" onClick={() => setSearching(true)} aria-label="Search the codex (Ctrl K)">
            <UIcon name="magnifying-glass" size={18} />
            <span>Search the codex</span>
            <kbd className="mono">⌘K</kbd>
          </button>
          <button className="icon-btn" onClick={cycleTheme} aria-label={themeLabel} title={themeLabel}>
            <UIcon name={theme === 'system' ? 'circle-half' : theme === 'dark' ? 'moon' : 'sun'} size={20} />
          </button>
        </header>
        <main id="main-content" tabIndex={-1}>
          {children}
        </main>
        <footer className="foot">
          <div className="foot__orn" aria-hidden="true">
            <Orn name="divider37" ink="gold" />
          </div>
          <div className="foot__row">
            <p className="mono">
              The Vey Codex · {total} entries · {codex.meta.words.toLocaleString()} words · compiled for the year {codex.meta.year} MC
            </p>
            <p className="foot__motto brush">Kai, ora.</p>
          </div>
        </footer>
      </div>
      <button className="scrim" aria-hidden="true" tabIndex={-1} onClick={() => setMenu(false)} />
      <SearchPalette open={searching} onClose={() => setSearching(false)} />
    </div>
  );
}

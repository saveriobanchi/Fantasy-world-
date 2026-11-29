import React, { useEffect, useRef, useState } from 'react';
import { useCodex, collectionMeta } from '../lib/codex';
import { entryHash, type CollectionId } from '../lib/codex-types';
import { go, type Route } from '../lib/router';
import { UIcon } from '../art/Icons';
import { SearchPalette } from './SearchPalette';
import { applyTheme, getTheme, type ThemePref } from '../lib/store';
import { useReadSet } from '../lib/reading';
import { useTrail } from '../lib/trail';
import { WORLDS } from '../lib/worlds';

/** The instruments bound in at the back of the codex. */
export const INSTRUMENTS: { page: string; label: string; plate: string }[] = [
  { page: 'atlas', label: 'Atlas', plate: 'I' },
  { page: 'grimoire', label: 'Grimoire', plate: 'II' },
  { page: 'forge', label: 'Forge', plate: 'III' },
  { page: 'chronicle', label: 'Chronicle', plate: 'IV' },
  { page: 'web', label: 'Web', plate: 'V' },
  { page: 'lexicon', label: 'Lexicon', plate: 'VI' },
];

const PAGE_NAMES: Record<string, string> = {
  codex: 'Contents',
  atlas: 'The Atlas',
  grimoire: 'The Grimoire',
  forge: 'The Forge',
  chronicle: 'The Chronicle',
  web: 'The Web of Citations',
  lexicon: 'The Lexicon',
  colophon: 'Colophon',
};

export function Shell({ route, children }: { route: Route; children: React.ReactNode }) {
  const codex = useCodex();
  const read = useReadSet();
  const trail = useTrail();
  const [sheet, setSheet] = useState(false);
  const [ribbon, setRibbon] = useState(false);
  const [searching, setSearching] = useState(false);
  const [theme, setTheme] = useState<ThemePref>(getTheme);
  const ribbonRef = useRef<HTMLDivElement>(null);
  const total = Object.keys(codex.entries).length;

  const openAtRandom = () => {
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
      if (e.key === 'Escape') {
        setSheet(false);
        setRibbon(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    setSheet(false);
    setRibbon(false);
  }, [route]);

  useEffect(() => {
    if (!ribbon) return;
    const onDown = (e: PointerEvent) => {
      if (!ribbonRef.current?.contains(e.target as Node)) setRibbon(false);
    };
    window.addEventListener('pointerdown', onDown);
    return () => window.removeEventListener('pointerdown', onDown);
  }, [ribbon]);

  const cycleTheme = () => {
    const nextTheme: ThemePref = theme === 'system' ? 'light' : theme === 'light' ? 'dark' : 'system';
    applyTheme(nextTheme);
    setTheme(nextTheme);
  };

  const activeCollection: CollectionId | undefined = route.name === 'collection' || route.name === 'entry' ? route.collection : undefined;
  const activePage = route.name === 'page' ? route.page : undefined;
  const currentSlug = route.name === 'entry' ? route.slug : undefined;
  const themeLabel = theme === 'system' ? 'Paper follows your system' : theme === 'light' ? 'Paper by daylight' : 'Paper by lamplight';

  let where: React.ReactNode = null;
  if (activeCollection) {
    const m = collectionMeta(codex, activeCollection);
    where = (
      <a href={`#${activeCollection}`}>
        <span className="rh__num">{m.numeral}</span> {m.title}
      </a>
    );
  } else if (activePage) {
    where = <span>{PAGE_NAMES[activePage] ?? activePage}</span>;
  }

  const trailShown = trail.filter((s) => s !== currentSlug && codex.entries[s]).slice(0, 7);

  return (
    <div className={`book ${sheet ? 'sheet-open' : ''} ${route.name === 'home' ? 'book--cover' : ''}`}>
      <a className="skip" href="#main-content" onClick={(e) => { e.preventDefault(); document.getElementById('main-content')?.focus(); }}>
        Skip to the text
      </a>

      <header className="rh">
        <div className="rh__left" ref={ribbonRef}>
          <button
            type="button"
            className={`ribbon ${ribbon ? 'is-open' : ''}`}
            aria-expanded={ribbon}
            aria-controls="ribbon-list"
            onClick={() => setRibbon((r) => !r)}
            title="The ribbon: where you left off"
          >
            <span className="visually-hidden">Where you left off</span>
            <svg viewBox="0 0 22 74" aria-hidden="true">
              <path d="M2 0h18v66l-9-8-9 8z" />
            </svg>
          </button>
          {ribbon ? (
            <div className="ribbon__card" id="ribbon-list" role="dialog" aria-label="Where you left off">
              <p className="ribbon__title sc">Where you left off</p>
              {trailShown.length ? (
                <ol>
                  {trailShown.map((s) => {
                    const e = codex.entries[s];
                    return (
                      <li key={s}>
                        <a href={entryHash(e.collection, e.slug)}>
                          <span>{e.title}</span>
                          <span className="leader" aria-hidden="true" />
                          <span className="mono">{e.folio}</span>
                        </a>
                      </li>
                    );
                  })}
                </ol>
              ) : (
                <p className="ribbon__empty">The ribbon lies where you lay it. Open a leaf and it will remember the place.</p>
              )}
              <p className="ribbon__read mono">
                {read.size} of {total} leaves read
              </p>
            </div>
          ) : null}
          <a className="rh__title sc" href="#">
            The Vey Codex
          </a>
        </div>

        <p className="rh__where">{where}</p>

        <nav className="rh__nav" aria-label="Instruments">
          <a href="#codex" className={activePage === 'codex' ? 'is-here' : ''} aria-current={activePage === 'codex' ? 'page' : undefined}>
            Contents
          </a>
          {INSTRUMENTS.map((s) => (
            <a key={s.page} href={`#${s.page}`} className={activePage === s.page ? 'is-here' : ''} aria-current={activePage === s.page ? 'page' : undefined}>
              {s.label}
            </a>
          ))}
        </nav>

        <div className="rh__tools">
          <button className="icon-btn draw-btn" onClick={openAtRandom} aria-label="Open the codex at random, at a leaf you have not read" title="Open at random">
            <UIcon name="dice-five" size={22} />
          </button>
          <button className="searchbox" onClick={() => setSearching(true)} aria-label="Search the index (Ctrl K)">
            <UIcon name="magnifying-glass" size={19} />
            <span>Index</span>
          </button>
          <button className="icon-btn" onClick={cycleTheme} aria-label={themeLabel} title={themeLabel}>
            <UIcon name={theme === 'system' ? 'circle-half' : theme === 'dark' ? 'moon' : 'sun'} size={21} />
          </button>
          <button className="icon-btn rh__menu topbar__menu" aria-label={sheet ? 'Close the contents' : 'Open the contents'} aria-expanded={sheet} onClick={() => setSheet((m) => !m)}>
            <UIcon name={sheet ? 'x' : 'list'} size={24} />
          </button>
        </div>
      </header>

      {/* the thumb index, cut into the fore-edge */}
      <nav className="thumbs spine" aria-label="Gatherings">
        <ol className="spine__collections">
          {codex.collections.map((c) => (
            <li key={c.id}>
              <a
                href={`#${c.id}`}
                className={`thumb cloth ${activeCollection === c.id ? 'is-active' : ''}`}
                aria-current={activeCollection === c.id ? 'page' : undefined}
                style={{ ['--cloth' as string]: WORLDS[c.id].color } as React.CSSProperties}
              >
                <span className="thumb__num">{c.numeral}</span>
                <span className="thumb__label">{c.title}</span>
              </a>
            </li>
          ))}
        </ol>
        <div className="sheet__more">
          <p className="sc sheet__head">Instruments</p>
          <ul>
            <li>
              <a href="#codex">Contents</a>
            </li>
            {INSTRUMENTS.map((s) => (
              <li key={s.page}>
                <a href={`#${s.page}`}>{s.label}</a>
              </li>
            ))}
            <li>
              <a href="#colophon">Colophon</a>
            </li>
          </ul>
        </div>
      </nav>

      <main id="main-content" tabIndex={-1} className="leaf">
        {children}
      </main>

      <footer className="tail">
        <p>
          <span className="sc">The Vey Codex</span>, compiled at Tessara in the year {codex.meta.year} of the Mended Count:{' '}
          {total} leaves in fourteen gatherings, {codex.meta.words.toLocaleString()} words.
        </p>
        <p>
          <a href="#colophon">Colophon &amp; credits</a>
          <span className="tail__read mono">
            {read.size} / {total} read
          </span>
        </p>
      </footer>
      <button className="scrim" aria-hidden="true" tabIndex={-1} onClick={() => setSheet(false)} />
      <SearchPalette open={searching} onClose={() => setSearching(false)} />
    </div>
  );
}

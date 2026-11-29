import React, { useEffect, useState } from 'react';
import type { Codex } from './lib/codex-types';
import { CodexProvider, useCodex } from './lib/codex';
import { useRoute } from './lib/router';
import { Shell } from './components/Shell';
import { Home } from './pages/Home';
import { CodexIndex } from './pages/CodexIndex';
import { CollectionPage } from './pages/CollectionPage';
import { EntryPage } from './components/EntryPage';
import { Atlas } from './pages/Atlas';
import { Grimoire } from './pages/Grimoire';
import { Chronicle } from './pages/Chronicle';
import { Forge } from './pages/Forge';
import { Lexicon } from './pages/Lexicon';
import { Colophon } from './pages/Colophon';
import { Web } from './pages/Web';
import { Sigil } from './art/Sigil';

function Loading({ error }: { error?: string }) {
  return (
    <div className="boot" role="status" aria-live="polite">
      <Sigil seed="eskar" kind="veins" aspects={[{ slug: 'sunder', color: '#F0B43C' }]} size={120} />
      <p className="display boot__word">Eskar</p>
      {error ? (
        <p className="boot__error">
          The codex could not be opened: {error}. Reload the page; if it persists, the file <code>codex.json</code> is missing beside it.
        </p>
      ) : (
        <p className="mono boot__note">Warming the kiln…</p>
      )}
    </div>
  );
}

function Routes() {
  const route = useRoute();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [route.name, route.name === 'page' ? route.page : route.name === 'collection' ? route.collection : '']);

  let view: React.ReactNode;
  let title = 'Eskar Codex';
  switch (route.name) {
    case 'home':
      view = <Home />;
      break;
    case 'page':
      view = {
        codex: <CodexIndex />,
        atlas: <Atlas />,
        grimoire: <Grimoire />,
        forge: <Forge />,
        chronicle: <Chronicle />,
        lexicon: <Lexicon />,
        colophon: <Colophon />,
        web: <Web />,
      }[route.page];
      title = `${route.page.charAt(0).toUpperCase()}${route.page.slice(1)} · Eskar`;
      break;
    case 'collection':
      view = <CollectionPage id={route.collection} />;
      break;
    case 'entry':
      view = <EntryRoute collection={route.collection} slug={route.slug} />;
      break;
    default:
      view = <Missing />;
  }
  useEffect(() => {
    document.title = title;
  }, [title]);
  return (
    <Shell route={route}>
      <div className="view" key={JSON.stringify(route)}>
        {view}
      </div>
    </Shell>
  );
}

function EntryRoute({ slug }: { collection: string; slug: string }) {
  const codex = useCodex();
  const e = codex.entries[slug];
  useEffect(() => {
    if (e) document.title = `${e.title} · Eskar`;
  }, [e]);
  if (!e) return <Missing />;
  return <EntryPage entry={e} />;
}

function Missing() {
  return (
    <div className="missing">
      <p className="eyebrow">Folio not found</p>
      <h1 className="display">This page fell into the Gash</h1>
      <p>The link you followed points at an entry the codex does not hold. Search for it, or return to the frontispiece.</p>
      <a className="btn btn--gold" href="#">
        Return to the frontispiece
      </a>
    </div>
  );
}

export function App() {
  const [codex, setCodex] = useState<Codex | null>(null);
  const [error, setError] = useState<string>();
  useEffect(() => {
    fetch('./codex.json')
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then(setCodex)
      .catch((e) => setError(String(e.message ?? e)));
  }, []);
  if (!codex) return <Loading error={error} />;
  return (
    <CodexProvider codex={codex}>
      <Routes />
    </CodexProvider>
  );
}

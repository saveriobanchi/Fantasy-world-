import React, { useMemo, useState } from 'react';
import { useCodex } from '../lib/codex';
import { entryHash } from '../lib/codex-types';
import { Crazing } from '../art/Crazing';
import { CrackRule } from '../art/Crack';
import { PageHero } from '../components/PageHero';

export function Lexicon() {
  const codex = useCodex();
  const [q, setQ] = useState('');
  const terms = useMemo(() => {
    const t = q.trim().toLowerCase();
    return codex.lexicon.filter((x) => !t || x.term.toLowerCase().includes(t) || x.def.toLowerCase().includes(t));
  }, [codex, q]);
  const groups = useMemo(() => {
    const m = new Map<string, typeof terms>();
    terms.forEach((t) => {
      const L = t.term.replace(/^the /i, '').charAt(0).toUpperCase();
      m.set(L, [...(m.get(L) ?? []), t]);
    });
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [terms]);

  return (
    <div className="lexicon">
      <PageHero page="lexicon">
        <p className="eyebrow">
          <b>Lexicon</b> · {codex.lexicon.length} words of Eskar
        </p>
        <h1 className="page-head__title display">Words of the broken world</h1>
        <p className="page-head__lede">
          The Old Tongue, the slang of Delvers and Watchmen, the terms of the Collegium. Old Tongue words are also written in the Crazing, the script Rhen
          wrote by cracking glaze.
        </p>
        <label className="filters__search">
          <span className="visually-hidden">Filter the lexicon</span>
          <input type="search" id="lexicon-q" placeholder="Find a word…" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
      </PageHero>
      <nav className="lexicon__letters" aria-label="Jump to letter">
        {groups.map(([L]) => (
          <button key={L} type="button" onClick={() => document.getElementById(`lx-${L}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
            {L}
          </button>
        ))}
      </nav>
      <CrackRule seed="lexicon" />
      {groups.length ? (
        <div className="lexicon__groups">
          {groups.map(([L, list]) => (
            <section key={L} id={`lx-${L}`} className="lexicon__group" aria-label={L}>
              <h2 className="lexicon__letter display">{L}</h2>
              <dl>
                {list.map((t) => {
                  const old = t.lang?.toLowerCase().includes('old tongue');
                  const see = t.see ? codex.entries[t.see] : undefined;
                  return (
                    <div key={t.term} className="lx">
                      <dt>
                        <span className="lx__term">{t.term}</span>
                        {t.pron ? <span className="lx__pron mono">/{t.pron}/</span> : null}
                        {t.lang ? <span className="tag lx__lang">{t.lang}</span> : null}
                        {old ? <Crazing text={t.term.replace(/[^a-zë ]/gi, '').replace(/ë/g, 'e')} size={16} gap={0.25} width={1.3} className="lx__craze" /> : null}
                      </dt>
                      <dd>
                        {t.def}
                        {see ? (
                          <>
                            {' '}
                            <a className="xref" href={entryHash(see.collection, see.slug)}>
                              See {see.title}
                            </a>
                          </>
                        ) : null}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </section>
          ))}
        </div>
      ) : (
        <div className="empty">
          <p>No word in the lexicon matches “{q}”.</p>
          <button type="button" className="btn btn--sm" onClick={() => setQ('')}>
            Show every word
          </button>
        </div>
      )}
    </div>
  );
}

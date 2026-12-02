/**
 * The Ledger: structured facts beside an entry, laid out per collection.
 * Adding a collection means adding a case here (or it falls back to tags).
 */
import React from 'react';
import type { Entry } from '../lib/codex-types';
import { useCodex, str, strs, num, formatYear } from '../lib/codex';
import { Ref, RefList, AspectChip, HandChip, GradeBadge } from './bits';

type Row = [string, React.ReactNode];

const KIND_LABEL: Record<string, string> = {
  'fallen-house': 'Fallen house',
  common: 'Common working',
  school: 'School technique',
  martial: 'Martial form',
  sigil: 'Sigil',
  hereditary: 'Hereditary sigil',
  gilding: 'Gilding',
  stitch: 'Stitch',
  twinned: 'Twinned working',
  covenant: 'Covenant',
  forbidden: 'Forbidden rite',
};

const cap = (s: string | undefined) => (s ? (KIND_LABEL[s] ?? s.charAt(0).toUpperCase() + s.slice(1)) : '—');

export function ledgerRows(entry: Entry): Row[] {
  const d = entry.data;
  switch (entry.collection) {
    case 'characters':
      return [
        ['Titles', strs(d.titles).length ? strs(d.titles).join(' · ') : null],
        ['Born', num(d.born) !== undefined ? formatYear(num(d.born)) : null],
        ['Died', num(d.died) !== undefined ? formatYear(num(d.died)) : null],
        ['Age', str(d.age) ?? null],
        ['State', cap(str(d.alive))],
        ['People', <Ref slug={str(d.people)} />],
        ['Home', <Ref slug={str(d.region)} />],
        ['Allegiance', strs(d.factions).length ? <RefList slugs={strs(d.factions)} /> : null],
        ['Grip', str(d.grip) ? <HandChip slug={str(d.grip)!} /> : null],
        ['Grade', <GradeBadge grade={d.grade} />],
        ['Sigil', str(d.sigil) ? <Ref slug={str(d.sigil)} /> : null],
        ['Vesselbook', num(d.book) !== undefined ? <BookCracks n={num(d.book)!} /> : null],
        ['Techniques', strs(d.techniques).length ? <RefList slugs={strs(d.techniques)} /> : null],
      ];
    case 'techniques':
      return [
        ['Kind', cap(str(d.kind))],
        ['Grade', <GradeBadge grade={d.grade} />],
        ['Hand', str(d.hand) ? <HandChip slug={str(d.hand)!} /> : null],
        ['Concord', str(d.concord) ? <Ref slug={str(d.concord)} /> : null],
        ['Wielders', strs(d.wielders).length ? <RefList slugs={strs(d.wielders)} /> : null],
        ['School', str(d.school) ? <Ref slug={str(d.school)} /> : null],
      ];
    case 'aspects':
      return [
        ['Vein', <Ref slug={str(d.vein)} />],
        ['Opposite', str(d.opposite) ? <AspectChip slug={str(d.opposite)!} /> : null],
        ['Pigment', <span>{str(d.pigment)} <span className="mono muted">{str(d.color)}</span></span>],
        ['Temperament', str(d.temperament) ?? null],
      ];
    case 'veins':
      return [
        ['Axis', str(d.axis) ?? null],
        ['Sundering', str(d.sundering) ?? null],
        ['Poles', <span className="chip-row">{strs(d.poles).map((p) => <AspectChip key={p} slug={p} />)}</span>],
        ['Paradox', <Ref slug={str(d.paradox)} />],
      ];
    case 'hands':
      return [
        ['Tempo', <span>{str(d.tempoName)} <span className="mono muted">{num(d.tempo)}/5</span></span>],
        ['Reach', str(d.reach) ?? null],
        ['Grip temperament', str(d.grip) ?? null],
        ['Verbs', strs(d.verbs).join(', ')],
      ];
    case 'concords':
      return [
        ['Kind', cap(str(d.kind))],
        ['Poles', <span className="chip-row">{strs(d.poles).map((p) => <AspectChip key={p} slug={p} />)}</span>],
        ['Rarity', cap(str(d.rarity))],
      ];
    case 'regions':
      return [
        ['Kind', cap(str(d.kind))],
        ['Within', str(d.parent) ? <Ref slug={str(d.parent)} /> : null],
        ['Capital', str(d.capital) ? <Ref slug={str(d.capital)} /> : null],
        ['Climate', str(d.climate) ?? null],
        ['Ruled by', strs(d.rulers).length ? <RefList slugs={strs(d.rulers)} /> : null],
        ['Peoples', strs(d.peoples).length ? <RefList slugs={strs(d.peoples)} /> : null],
        ['Population', str(d.population) ?? null],
      ];
    case 'factions':
      return [
        ['Kind', cap(str(d.kind))],
        ['Words', str(d.words) ? <em className="words">“{str(d.words)}”</em> : null],
        ['Arms', str(d.arms) ?? null],
        ['Seat', str(d.seat) ? <Ref slug={str(d.seat)} /> : null],
        ['Founded', num(d.founded) !== undefined ? formatYear(num(d.founded)) : null],
        ['Leader', str(d.leader) ? <Ref slug={str(d.leader)} /> : null],
        ['Tally of 1311', num(d.tally) !== undefined ? <span>{num(d.tally)} lanterns</span> : null],
        [
          'Colours',
          strs(d.colors).length ? (
            <span className="swatches">
              {strs(d.colors).map((c) => (
                <span key={c} className="swatch" style={{ background: c }} title={c} />
              ))}
            </span>
          ) : null,
        ],
      ];
    case 'peoples':
      return [
        ['Kind', cap(str(d.kind))],
        ['Homeland', strs(d.homeland).length ? <RefList slugs={strs(d.homeland)} /> : null],
        ['Lifespan', str(d.lifespan) ?? null],
        ['Numbers', str(d.population) ?? null],
      ];
    case 'creatures':
      return [
        ['Kind', cap(str(d.kind))],
        ['Grade', <GradeBadge grade={d.grade} />],
        ['Size', str(d.size) ?? null],
        ['Found in', strs(d.habitat).length ? <RefList slugs={strs(d.habitat)} /> : null],
      ];
    case 'artifacts':
      return [
        ['Kind', cap(str(d.kind))],
        ['Maker', str(d.maker) ?? null],
        ['Wielder', str(d.wielder) ? <Ref slug={str(d.wielder)} /> : null],
        ['Where', d.lost ? <span className="tag tag--seal">Lost</span> : str(d.location) ? <Ref slug={str(d.location)} /> : null],
      ];
    case 'deities':
      return [
        ['Vein', <Ref slug={str(d.vein)} />],
        [
          'The pair',
          <span className="pair-list">
            {(d.members as { name: string; pole: string; title: string }[]).map((m) => (
              <span key={m.name}>
                <b>{m.name}</b>, {m.title} <AspectChip slug={m.pole} />
              </span>
            ))}
          </span>,
        ],
        ['State', str(d.state) ?? null],
      ];
    case 'events':
      return [
        ['Era', cap(str(d.era))],
        [
          'When',
          num(d.year) !== undefined
            ? num(d.yearEnd) !== undefined
              ? `${formatYear(num(d.year))} – ${formatYear(num(d.yearEnd))}`
              : formatYear(num(d.year))
            : 'Before years were counted',
        ],
        ['Where', strs(d.regions).length ? <RefList slugs={strs(d.regions)} /> : null],
        ['Who', strs(d.characters).length ? <RefList slugs={strs(d.characters)} /> : null],
        ['Factions', strs(d.factions).length ? <RefList slugs={strs(d.factions)} /> : null],
      ];
    case 'lore':
      return [['Kind', cap(str(d.kind))]];
    default:
      return [];
  }
}

export function Ledger({ entry }: { entry: Entry }) {
  const codex = useCodex();
  const rows = ledgerRows(entry).filter(([, v]) => v !== null && v !== undefined && v !== '');
  const words = entry.words;
  return (
    <dl className="ledger">
      {rows.map(([k, v]) => (
        <div className="ledger__row" key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
      <div className="ledger__row">
        <dt>Folio</dt>
        <dd className="mono">
          {entry.folio} · {words.toLocaleString()} words
        </dd>
      </div>
      {entry.tags.length ? (
        <div className="ledger__row">
          <dt>Tags</dt>
          <dd className="tag-row">
            {entry.tags.map((t) => (
              <span key={t} className="tag">
                {t}
              </span>
            ))}
          </dd>
        </div>
      ) : null}
      {codex.backlinks[entry.slug]?.length ? (
        <div className="ledger__row">
          <dt>Cited by</dt>
          <dd className="mono">{codex.backlinks[entry.slug].length} entries</dd>
        </div>
      ) : null}
    </dl>
  );
}

const CRACK_WORDS = ['uncracked', 'one crack', 'two cracks', 'three cracks', 'four cracks', 'five cracks'];

/** A Vesselbook's cover, drawn with as many cracks as the gilder's book carries. */
export function BookCracks({ n }: { n: number }) {
  const cracks = [
    'M30 4 L27 14 L31 22 L26 34 L29 44',
    'M14 6 L18 15 L13 24 L17 30',
    'M44 8 L40 18 L45 27 L41 36',
    'M22 46 L25 38 L20 31',
    'M38 46 L35 39 L39 33 L36 26',
  ];
  return (
    <span className="bookcracks">
      <svg viewBox="0 0 58 50" width="46" height="40" aria-hidden="true">
        <rect x="3" y="3" width="52" height="44" rx="2" className="bookcracks__board" />
        <rect x="7" y="7" width="44" height="36" rx="1" className="bookcracks__panel" />
        {cracks.slice(0, n).map((d, i) => (
          <path key={i} d={d} className="bookcracks__crack" />
        ))}
      </svg>
      <span>{CRACK_WORDS[n] ?? `${n} cracks`}</span>
    </span>
  );
}

/**
 * Shape of the compiled codex (codex.json). Produced at build time by
 * scripts/codex/build.ts from the Markdown files in content/, consumed by the app.
 * Shared by the build scripts and the browser code, so keep it dependency-free.
 */

export type CollectionId =
  | 'lore'
  | 'veins'
  | 'aspects'
  | 'hands'
  | 'concords'
  | 'techniques'
  | 'characters'
  | 'regions'
  | 'factions'
  | 'peoples'
  | 'creatures'
  | 'artifacts'
  | 'deities'
  | 'events';

export interface CollectionMeta {
  id: CollectionId;
  numeral: string;
  title: string;
  singular: string;
  blurb: string;
}

export type Grade =
  | 'unfired'
  | 'first'
  | 'second'
  | 'third'
  | 'fourth'
  | 'fifth'
  | 'sixth'
  | 'seventh'
  | 'gilded'
  | 'calamity'
  | 'none';

export type Status = 'canon' | 'contested' | 'rumor' | 'apocryphal';

export interface TocItem {
  id: string;
  text: string;
}

export interface Entry {
  slug: string;
  collection: CollectionId;
  title: string;
  epithet?: string;
  summary: string;
  tags: string[];
  aspects: string[];
  related: string[];
  status: Status;
  sealed?: { after: number };
  order?: number;
  pronunciation?: string;
  /** Collection-specific frontmatter fields (validated by the collection schema). */
  data: Record<string, unknown>;
  /** Rendered HTML body. */
  html: string;
  /** Plain-text body for search. */
  text: string;
  toc: TocItem[];
  /** e.g. "VII·12" */
  folio: string;
  words: number;
}

export interface LexiconTerm {
  term: string;
  def: string;
  see?: string;
  lang?: string;
  pron?: string;
}

export interface Codex {
  meta: {
    title: string;
    subtitle: string;
    year: number;
    generated: string;
    counts: Record<string, number>;
    words: number;
  };
  collections: CollectionMeta[];
  entries: Record<string, Entry>;
  order: Record<CollectionId, string[]>;
  backlinks: Record<string, string[]>;
  lexicon: LexiconTerm[];
}

export const GRADE_LABEL: Record<Grade, string> = {
  unfired: 'Unfired',
  first: 'First Fire',
  second: 'Second Fire',
  third: 'Third Fire',
  fourth: 'Fourth Fire',
  fifth: 'Fifth Fire',
  sixth: 'Sixth Fire',
  seventh: 'Seventh Fire',
  gilded: 'Gilded',
  calamity: 'Calamity',
  none: '—',
};

/** Witness-cone temperature for each Firing (°). */
export const GRADE_HEAT: Partial<Record<Grade, number>> = {
  first: 600,
  second: 750,
  third: 900,
  fourth: 1000,
  fifth: 1100,
  sixth: 1200,
  seventh: 1300,
};

export const GRADE_ORDER: Grade[] = [
  'unfired',
  'first',
  'second',
  'third',
  'fourth',
  'fifth',
  'sixth',
  'seventh',
  'gilded',
  'calamity',
];

/** Route hash for an entry. Double hyphen separates collection and slug. */
export function entryHash(collection: string, slug: string): string {
  return `#${collection}--${slug}`;
}

import type { Codex, Entry } from './codex-types';

export interface Hit {
  entry: Entry;
  score: number;
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

interface Doc {
  entry: Entry;
  title: string;
  head: string;
  body: string;
}

export function buildIndex(codex: Codex): Doc[] {
  return Object.values(codex.entries).map((entry) => ({
    entry,
    title: norm(entry.title),
    head: norm([entry.epithet ?? '', entry.summary, entry.tags.join(' '), entry.aspects.join(' '), entry.collection].join(' ')),
    body: norm(entry.text || entry.html.replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ')),
  }));
}

/** Small, predictable ranking: title prefix > title word > header > body. Every term must match somewhere. */
export function search(index: Doc[], query: string, limit = 40): Hit[] {
  const terms = norm(query).split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const hits: Hit[] = [];
  for (const d of index) {
    let score = 0;
    let all = true;
    for (const t of terms) {
      let s = 0;
      if (d.title.startsWith(t)) s = 40;
      else if (d.title.includes(' ' + t) || d.title.includes('-' + t)) s = 28;
      else if (d.title.includes(t)) s = 18;
      else if (d.head.includes(t)) s = 8;
      else if (d.body.includes(t)) s = 2 + Math.min(4, d.body.split(t).length - 1) * 0.5;
      if (!s) {
        all = false;
        break;
      }
      score += s;
    }
    if (all) hits.push({ entry: d.entry, score });
  }
  return hits.sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title)).slice(0, limit);
}

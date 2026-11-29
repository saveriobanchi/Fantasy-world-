/**
 * Compile content/ into a single Codex object, validating everything:
 *   - frontmatter against the collection schema (unknown fields are errors)
 *   - slugs: valid, globally unique, no double hyphens
 *   - every reference field points at an existing entry in the right collection
 *   - every [[wiki link]] in a body resolves
 *   - collection-specific cross-field rules
 *   - symmetric facts (aspect opposites, vein poles)
 */
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import yaml from 'js-yaml';
import { z } from 'zod';
import { COLLECTIONS, REF_RULES, SCHEMAS, SLUG, extraChecks } from './collections';
import { createRenderer } from './markdown';
import type { Codex, CollectionId, Entry, LexiconTerm } from '../../src/lib/codex-types';

export interface BuildResult {
  codex: Codex;
  errors: string[];
  warnings: string[];
  files: string[];
}

interface RawEntry {
  slug: string;
  collection: CollectionId;
  file: string;
  data: Record<string, any>;
  body: string;
}

const LexiconSchema = z.array(
  z
    .object({
      term: z.string(),
      def: z.string(),
      see: z.string().regex(SLUG).optional(),
      lang: z.string().optional(),
      pron: z.string().optional(),
    })
    .strict(),
);

export function buildCodex(root: string): BuildResult {
  const contentDir = path.join(root, 'content');
  const errors: string[] = [];
  const warnings: string[] = [];
  const files: string[] = [];
  const raw: RawEntry[] = [];
  const bySlug = new Map<string, RawEntry>();

  const rel = (f: string) => path.relative(root, f);

  // ── 1. read + schema-validate ────────────────────────────────────────────
  for (const meta of COLLECTIONS) {
    const dir = path.join(contentDir, meta.id);
    if (!fs.existsSync(dir)) {
      warnings.push(`content/${meta.id}/ does not exist`);
      continue;
    }
    for (const name of fs.readdirSync(dir).sort()) {
      if (!name.endsWith('.md') || name.startsWith('_')) continue;
      const file = path.join(dir, name);
      files.push(file);
      const slug = name.replace(/\.md$/, '');
      const where = rel(file);
      if (!SLUG.test(slug)) {
        errors.push(`${where}: filename "${slug}" is not a valid slug`);
        continue;
      }
      if (slug.includes('--')) {
        errors.push(`${where}: slugs may not contain "--"`);
        continue;
      }
      let parsed: matter.GrayMatterFile<string>;
      try {
        parsed = matter(fs.readFileSync(file, 'utf8'));
      } catch (e) {
        errors.push(`${where}: frontmatter is not valid YAML — ${(e as Error).message}`);
        continue;
      }
      const schema = SCHEMAS[meta.id];
      const result = schema.safeParse(parsed.data);
      if (!result.success) {
        for (const issue of result.error.issues) {
          const at = issue.path.length ? issue.path.join('.') : '(root)';
          errors.push(`${where}: ${at} — ${issue.message}`);
        }
        continue;
      }
      const data = result.data as Record<string, any>;
      for (const p of extraChecks(meta.id, data)) errors.push(`${where}: ${p}`);
      if (bySlug.has(slug)) {
        errors.push(`${where}: slug "${slug}" already used by ${rel(bySlug.get(slug)!.file)}`);
        continue;
      }
      if (!parsed.content.trim()) warnings.push(`${where}: body is empty`);
      const entry: RawEntry = { slug, collection: meta.id, file, data, body: parsed.content };
      raw.push(entry);
      bySlug.set(slug, entry);
    }
  }

  // ── 2. reference checks ──────────────────────────────────────────────────
  const checkRef = (where: string, field: string, value: string, allowed: CollectionId[] | '*') => {
    const target = bySlug.get(value);
    if (!target) {
      errors.push(`${where}: ${field} → "${value}" does not exist`);
      return;
    }
    if (allowed !== '*' && !allowed.includes(target.collection)) {
      errors.push(`${where}: ${field} → "${value}" is a ${target.collection} entry; expected ${allowed.join(' or ')}`);
    }
  };

  for (const e of raw) {
    const where = rel(e.file);
    const rules = { aspects: ['aspects'] as CollectionId[], related: '*' as const, ...REF_RULES[e.collection] };
    for (const [field, allowed] of Object.entries(rules)) {
      const v = e.data[field];
      if (v === undefined) continue;
      const list = Array.isArray(v) ? v : [v];
      for (const item of list) checkRef(where, field, item, allowed);
    }
    if (e.data.related?.includes(e.slug)) warnings.push(`${where}: lists itself in related`);
  }

  // symmetric facts
  for (const e of raw) {
    const where = rel(e.file);
    if (e.collection === 'aspects') {
      const opp = bySlug.get(e.data.opposite);
      if (opp && opp.data.opposite !== e.slug) {
        errors.push(`${where}: opposite is "${e.data.opposite}" but that aspect's opposite is "${opp.data.opposite}"`);
      }
      const vein = bySlug.get(e.data.vein);
      if (vein && !vein.data.poles?.includes(e.slug)) {
        errors.push(`${where}: vein "${e.data.vein}" does not list this aspect among its poles`);
      }
    }
    if (e.collection === 'concords') {
      const [a, b] = e.data.poles.map((p: string) => bySlug.get(p));
      if (a && b) {
        const sameVein = a.data.vein === b.data.vein;
        if (e.data.kind === 'paradox' && !sameVein) errors.push(`${where}: a paradox must join the two poles of one vein`);
        if (e.data.kind === 'concord' && sameVein) errors.push(`${where}: a concord must join poles of different veins`);
      }
    }
    if (e.collection === 'characters' && e.data.sigil && !e.data.techniques.includes(e.data.sigil)) {
      warnings.push(`${where}: sigil "${e.data.sigil}" is not also listed in techniques`);
    }
  }

  // ── 3. render bodies ─────────────────────────────────────────────────────
  const render = createRenderer((slug) => {
    const t = bySlug.get(slug);
    return t ? { collection: t.collection, title: t.data.title } : undefined;
  });

  const entries: Record<string, Entry> = {};
  const backlinks: Record<string, Set<string>> = {};
  const addBack = (to: string, from: string) => {
    if (to === from) return;
    (backlinks[to] ??= new Set()).add(from);
  };
  let words = 0;

  for (const meta of COLLECTIONS) {
    const list = raw
      .filter((e) => e.collection === meta.id)
      .sort((a, b) => {
        const oa = a.data.order ?? a.data.index ?? a.data.year ?? 0;
        const ob = b.data.order ?? b.data.index ?? b.data.year ?? 0;
        return oa - ob || String(a.data.title).localeCompare(String(b.data.title));
      });
    list.forEach((e, i) => {
      const r = render(e.body);
      for (const m of r.missing) errors.push(`${rel(e.file)}: wiki link [[${m}]] does not resolve`);
      const {
        title,
        epithet,
        summary,
        tags,
        aspects,
        related,
        status,
        sealed,
        order,
        pronunciation,
        ...data
      } = e.data;
      const w = r.text.split(/\s+/).filter(Boolean).length;
      words += w;
      entries[e.slug] = {
        slug: e.slug,
        collection: e.collection,
        title,
        epithet,
        summary,
        tags,
        aspects,
        related,
        status,
        sealed,
        order,
        pronunciation,
        data,
        html: r.html,
        // plain text is derived in the browser from html (keeps codex.json small)
        text: '',
        toc: r.toc,
        folio: `${meta.numeral}·${i + 1}`,
        words: w,
      };
      for (const l of r.links) addBack(l, e.slug);
      for (const l of related) addBack(l, e.slug);
      // structured references count as backlinks too
      const rules = REF_RULES[e.collection];
      for (const field of Object.keys(rules)) {
        const v = e.data[field];
        if (v === undefined) continue;
        for (const item of Array.isArray(v) ? v : [v]) addBack(item, e.slug);
      }
    });
  }

  // ── 4. lexicon ───────────────────────────────────────────────────────────
  let lexicon: LexiconTerm[] = [];
  const lexFile = path.join(contentDir, 'lexicon.yaml');
  if (fs.existsSync(lexFile)) {
    files.push(lexFile);
    try {
      const parsed = LexiconSchema.safeParse(yaml.load(fs.readFileSync(lexFile, 'utf8')));
      if (!parsed.success) {
        for (const issue of parsed.error.issues) errors.push(`content/lexicon.yaml: ${issue.path.join('.')} — ${issue.message}`);
      } else {
        lexicon = parsed.data.sort((a, b) => a.term.localeCompare(b.term));
        const seen = new Set<string>();
        for (const t of lexicon) {
          const k = t.term.toLowerCase();
          if (seen.has(k)) errors.push(`content/lexicon.yaml: duplicate term "${t.term}"`);
          seen.add(k);
          if (t.see && !bySlug.has(t.see)) errors.push(`content/lexicon.yaml: "${t.term}" see → "${t.see}" does not exist`);
        }
      }
    } catch (e) {
      errors.push(`content/lexicon.yaml: ${(e as Error).message}`);
    }
  }

  const order = Object.fromEntries(
    COLLECTIONS.map((c) => [c.id, Object.values(entries).filter((e) => e.collection === c.id).map((e) => e.slug)]),
  ) as Record<CollectionId, string[]>;

  // keep entry order consistent with folio order
  for (const c of COLLECTIONS) {
    order[c.id].sort((a, b) => {
      const fa = parseInt(entries[a].folio.split('·')[1], 10);
      const fb = parseInt(entries[b].folio.split('·')[1], 10);
      return fa - fb;
    });
  }

  const counts = Object.fromEntries(COLLECTIONS.map((c) => [c.id, order[c.id].length]));
  counts.lexicon = lexicon.length;

  const codex: Codex = {
    meta: {
      title: 'Eskar',
      subtitle: 'The Gilded Wound',
      year: 1312,
      generated: new Date().toISOString(),
      counts,
      words,
    },
    collections: COLLECTIONS,
    entries,
    order,
    backlinks: Object.fromEntries(Object.entries(backlinks).map(([k, v]) => [k, [...v].sort()])),
    lexicon,
  };

  return { codex, errors, warnings, files };
}

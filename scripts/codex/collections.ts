/**
 * Collection registry: metadata, frontmatter schemas, and reference rules.
 *
 * To add a collection:
 *   1. add its id to CollectionId in src/lib/codex-types.ts
 *   2. add a folder in content/
 *   3. register it here (meta + schema + refs)
 * Everything else (routing, browsing, search, backlinks, validation) picks it up.
 */
import { z } from 'zod';
import type { CollectionId, CollectionMeta } from '../../src/lib/codex-types';

export const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const ref = z
  .string()
  .regex(SLUG, 'must be a lowercase slug (letters, digits, single hyphens)');
const refs = z.array(ref).default([]);
const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'must be a #RRGGBB colour');
const grade = z.enum([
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
  'none',
]);
const year = z.number().int().min(-12000).max(1312);

/** Fields every entry may carry. */
const base = z.object({
  title: z.string().min(1),
  epithet: z.string().optional(),
  summary: z.string().min(20).max(360),
  tags: z.array(z.string()).default([]),
  aspects: refs,
  related: refs,
  status: z.enum(['canon', 'contested', 'rumor', 'apocryphal']).default('canon'),
  sealed: z.object({ after: z.number().int().min(1) }).strict().optional(),
  order: z.number().optional(),
  pronunciation: z.string().optional(),
});

const landmark = z.object({ name: z.string(), text: z.string() }).strict();

export const SCHEMAS = {
  lore: base
    .extend({
      kind: z.enum(['frame', 'primer', 'essay', 'sealed']),
    })
    .strict(),

  veins: base
    .extend({
      numeral: z.enum(['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X']),
      index: z.number().int().min(1).max(10),
      poles: z.tuple([ref, ref]),
      axis: z.string(),
      sundering: z.string(),
      paradox: ref,
      hidden: z.boolean().default(false),
    })
    .strict(),

  aspects: base
    .extend({
      vein: ref,
      opposite: ref,
      pigment: z.string(),
      color: hex,
      essence: z.string(),
      temperament: z.string(),
      manifestations: z.array(z.string()).min(3),
      weakness: z.string(),
      hidden: z.boolean().default(false),
    })
    .strict(),

  hands: base
    .extend({
      index: z.number().int().min(1).max(6),
      tempo: z.number().int().min(1).max(5),
      tempoName: z.string(),
      reach: z.string(),
      grip: z.string(),
      verbs: z.array(z.string()).min(3),
    })
    .strict(),

  concords: base
    .extend({
      kind: z.enum(['concord', 'paradox']),
      poles: z.tuple([ref, ref]),
      rarity: z.enum(['common', 'uncommon', 'rare', 'legendary', 'forbidden']),
      manifestations: z.array(z.string()).min(2),
    })
    .strict(),

  techniques: base
    .extend({
      kind: z.enum([
        'common',
        'school',
        'martial',
        'sigil',
        'hereditary',
        'gilding',
        'stitch',
        'covenant',
        'forbidden',
        'twinned',
      ]),
      wielders: refs,
      school: ref.optional(),
      concord: ref.optional(),
      hand: ref.optional(),
      grade: grade.default('none'),
      incantation: z.string().optional(),
      law: z.string().optional(),
      limit: z.string().optional(),
      price: z.string().optional(),
      vow: z.string().optional(),
      boon: z.string().optional(),
      unravelling: z.string().optional(),
    })
    .strict(),

  characters: base
    .extend({
      born: year.optional(),
      died: year.optional(),
      age: z.string().optional(),
      alive: z.enum(['living', 'dead', 'missing', 'unknown', 'frozen']),
      people: ref,
      region: ref,
      factions: refs,
      grip: ref.optional(),
      grade: grade,
      sigil: ref.optional(),
      techniques: refs,
      titles: z.array(z.string()).default([]),
      quote: z.string().optional(),
      appearance: z.string(),
      /** cracks in the cover of the gilder's Vesselbook (0 = an uncracked book) */
      book: z.number().int().min(0).max(5).optional(),
    })
    .strict(),

  regions: base
    .extend({
      kind: z.enum(['realm', 'wild', 'frontier', 'city', 'ruin', 'sea', 'underworld']),
      parent: ref.optional(),
      coords: z.tuple([z.number().min(0).max(1000), z.number().min(0).max(700)]).optional(),
      climate: z.string(),
      capital: ref.optional(),
      rulers: refs,
      peoples: refs,
      population: z.string().optional(),
      landmarks: z.array(landmark).default([]),
    })
    .strict(),

  factions: base
    .extend({
      kind: z.enum([
        'house',
        'fallen-house',
        'order',
        'academy',
        'guild',
        'cult',
        'church',
        'inquisition',
        'republic',
        'council',
        'government',
        'monarchy',
        'banner',
      ]),
      seat: ref.optional(),
      founded: year.optional(),
      leader: ref.optional(),
      words: z.string().optional(),
      arms: z.string().optional(),
      colors: z.array(hex).max(3).default([]),
      /** lanterns won in the Lantern Tally of 1311 MC (the Banners only) */
      tally: z.number().int().min(0).optional(),
    })
    .strict(),

  peoples: base
    .extend({
      kind: z.enum(['people', 'condition']),
      homeland: refs,
      lifespan: z.string(),
      population: z.string().optional(),
      traits: z.array(z.string()).min(3),
    })
    .strict(),

  creatures: base
    .extend({
      kind: z.enum(['beast', 'grudge', 'raw', 'blanched', 'construct', 'sunken']),
      grade: grade,
      habitat: refs,
      size: z.string().optional(),
      signs: z.array(z.string()).default([]),
    })
    .strict(),

  artifacts: base
    .extend({
      kind: z.enum(['relic', 'weapon', 'material', 'text', 'regalia', 'vessel']),
      location: ref.optional(),
      lost: z.boolean().default(false),
      wielder: ref.optional(),
      maker: z.string().optional(),
    })
    .strict(),

  deities: base
    .extend({
      vein: ref,
      members: z
        .array(
          z
            .object({ name: z.string(), pole: ref, title: z.string() })
            .strict(),
        )
        .length(2),
      state: z.string(),
    })
    .strict(),

  events: base
    .extend({
      era: z.enum(['spill', 'kilns', 'vows', 'imperium', 'cracking', 'mended']),
      year: year.optional(),
      yearEnd: year.optional(),
      regions: refs,
      characters: refs,
      factions: refs,
    })
    .strict(),
} satisfies Record<CollectionId, z.ZodTypeAny>;

/**
 * Which collection(s) each reference field must point into.
 * `aspects` and `related` are shared: aspects → aspects, related → anything.
 */
export const REF_RULES: Record<CollectionId, Record<string, CollectionId[] | '*'>> = {
  lore: {},
  veins: { poles: ['aspects'], paradox: ['concords'] },
  aspects: { vein: ['veins'], opposite: ['aspects'] },
  hands: {},
  concords: { poles: ['aspects'] },
  techniques: {
    wielders: ['characters'],
    school: ['factions'],
    concord: ['concords'],
    hand: ['hands'],
  },
  characters: {
    people: ['peoples'],
    region: ['regions'],
    factions: ['factions'],
    grip: ['hands'],
    sigil: ['techniques'],
    techniques: ['techniques'],
  },
  regions: { parent: ['regions'], capital: ['regions'], rulers: ['factions'], peoples: ['peoples'] },
  factions: { seat: ['regions'], leader: ['characters'] },
  peoples: { homeland: ['regions'] },
  creatures: { habitat: ['regions'] },
  artifacts: { location: ['regions'], wielder: ['characters'] },
  deities: { vein: ['veins'] },
  events: { regions: ['regions'], characters: ['characters'], factions: ['factions'] },
};

export const COLLECTIONS: CollectionMeta[] = [
  {
    id: 'lore',
    numeral: 'I',
    title: 'Treatises',
    singular: 'Treatise',
    blurb: 'The frame of the codex and the long essays: cosmology, the grammar of ichor, the reckoning of years.',
  },
  {
    id: 'veins',
    numeral: 'II',
    title: 'The Ten Veins',
    singular: 'Vein',
    blurb: 'Nine pairs of opposites cut into the world on nine days, and the hidden tenth beneath them.',
  },
  {
    id: 'aspects',
    numeral: 'III',
    title: 'Aspects',
    singular: 'Aspect',
    blurb: 'The twenty poles of the Veins: what ichor becomes when it leans one way.',
  },
  {
    id: 'hands',
    numeral: 'IV',
    title: 'The Six Hands',
    singular: 'Hand',
    blurb: 'How ichor is expressed. An aspect is the noun; a Hand is the verb.',
  },
  {
    id: 'concords',
    numeral: 'V',
    title: 'Concords & Paradoxes',
    singular: 'Concord',
    blurb: 'Compound elements born where two aspects meet, and the ten Paradoxes where opposites are held at once.',
  },
  {
    id: 'techniques',
    numeral: 'VI',
    title: 'Techniques & Rites',
    singular: 'Technique',
    blurb: 'Sigils, schools, Gildings, Stitches and forbidden rites, each with its Law, Limit and Price.',
  },
  {
    id: 'characters',
    numeral: 'VII',
    title: 'Dramatis Personae',
    singular: 'Person',
    blurb: 'Kings, foundlings, saints and monsters of the year 1312 MC, and a few of the dead who still matter.',
  },
  {
    id: 'regions',
    numeral: 'VIII',
    title: 'Lands & Cities',
    singular: 'Place',
    blurb: 'From the white silence of the Cicatrix to the glass deserts of the Sunscar.',
  },
  {
    id: 'factions',
    numeral: 'IX',
    title: 'Houses & Orders',
    singular: 'Faction',
    blurb: 'Gilt Houses, churches, guilds, cults and courts, and what each believes about the wound.',
  },
  {
    id: 'peoples',
    numeral: 'X',
    title: 'Peoples',
    singular: 'People',
    blurb: 'Humans, the ceramic Kilnborn, the moth-winged Phalaen, the tidefolk, the sleeping giants, and others.',
  },
  {
    id: 'creatures',
    numeral: 'XI',
    title: 'Bestiary',
    singular: 'Creature',
    blurb: 'Beasts of the Vein, Grudges born of grief, Rawlings, the Blanched, constructs and the Sunken.',
  },
  {
    id: 'artifacts',
    numeral: 'XII',
    title: 'Relics & Materials',
    singular: 'Relic',
    blurb: 'Thrones, shards, blades, lanterns, holy books, and the two substances everyone fights over.',
  },
  {
    id: 'deities',
    numeral: 'XIII',
    title: 'The Paired',
    singular: 'Pair',
    blurb: 'The eighteen Firstborn who woke at the poles of the Veins, and the two principles beneath them.',
  },
  {
    id: 'events',
    numeral: 'XIV',
    title: 'Chronicle',
    singular: 'Event',
    blurb: 'From the First Cut to the Lantern Count of 1312 MC.',
  },
];

/** Extra cross-field rules that zod alone can't express. Return a list of problems. */
export function extraChecks(collection: CollectionId, data: Record<string, any>): string[] {
  const problems: string[] = [];
  if (collection === 'techniques') {
    const needsLLP = ['sigil', 'hereditary', 'gilding', 'covenant', 'forbidden'];
    if (needsLLP.includes(data.kind)) {
      for (const f of ['law', 'limit', 'price']) {
        if (!data[f]) problems.push(`${data.kind} techniques must define "${f}"`);
      }
    }
    if (data.kind === 'stitch') {
      for (const f of ['vow', 'boon', 'unravelling']) {
        if (!data[f]) problems.push(`stitch techniques must define "${f}"`);
      }
    }
    if (!data.aspects?.length && !['stitch', 'martial'].includes(data.kind)) {
      problems.push('techniques must list at least one aspect (except stitches and martial forms)');
    }
  }
  if (collection === 'characters') {
    if (data.alive === 'dead' && data.died === undefined) problems.push('dead characters need "died"');
    if (data.born !== undefined && data.died !== undefined && data.died < data.born) {
      problems.push('"died" is before "born"');
    }
  }
  if (collection === 'events' && data.era !== 'spill' && data.year === undefined && data.order === undefined) {
    problems.push('events outside the Spill need a "year" (or an "order" if the year is unknown)');
  }
  if (collection === 'events' && data.yearEnd !== undefined && data.year !== undefined && data.yearEnd < data.year) {
    problems.push('"yearEnd" is before "year"');
  }
  return problems;
}

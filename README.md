# ESKAR · The Gilded Wound

> *The world is the crust over a wound in heaven. Beneath its skin, the gold still runs.*

**Eskar** is an original fantasy world and the living codex that holds it: an illustrated, cross-linked encyclopedia of **292 entries and about 121,000 words**, plus a small game for building your own techniques with the world's magic system.

The world is written by two voices: **Mehren Vey**, an archivist in the year 1312 MC who is careful and sometimes wrong, and **the Witness**, an omniscient narrator who writes in her margins, corrects her and refuses to tell you some things. One entry is sealed until you have read enough of the others.

---

## What's inside

| Section | What it does |
|---------|--------------|
| **The cover** | A lacquered board broken into fourteen gold-mended shards, one per gathering, then the title page, the contents, the proem and a colour plate of the Ten Veins |
| **The gatherings** | 14 collections, each with a half-title page in its bookcloth and a list set as a book would set it (dramatis personae, armorial, list of plates, catalogue, nomenclature of colours, ledger, annals): treatises, Veins, aspects, Hands, Concords & Paradoxes, techniques, persons, places, houses & orders, peoples, bestiary, relics, the Paired gods, chronicle |
| **The Web** | Every entry as a star and every citation as a thread: a force-drawn constellation map, one colour per collection, with search, pinning, pan and zoom |
| **Atlas** | A procedurally drawn continent: the Gash, the Pale, the lantern line (one bead per hundred lanterns, lit or dark), every region clickable |
| **Grimoire** | The magic system made interactive: the wheel of Veins, a sentence builder, the Tempo Law chart, the Concord matrix, the Firings scale |
| **Chronicle** | 35 events across six ages, from the First Cut to the Lantern Count |
| **The Forge** | The game: choose aspects, a Hand, a target, a duration and Stitches. It returns the technique's Law, Limit and Price, its grade, weight, tempo and chance of unravelling, and keeps the ones you gild. Includes the *Awakening*, a five-question test that finds your aspect and Grip. |
| **Lexicon** | 90 terms, with Old Tongue words drawn in the Crazing script |
| **Search** | `Ctrl/⌘ K` or `/` from anywhere |
| **Browsing** | A thumb index on the fore-edge, a silk ribbon that remembers where you left off, a die that opens the book at a leaf you have not read, catchwords and ← → to turn the page, and a general index of every leaf |

---

## The world in five sentences

1. Eskar is the scab over a cosmic wound; liquid gold — **ichor** — flows beneath it and in every living thing.
2. Ichor is *difference made substance*, so all magic is the shaping of difference.
3. Magic has a grammar: an **aspect** (one of twenty poles of ten opposed Veins — Flame/Frost, Gleam/Gloam, Marrow/Mirror, Seam/Sunder…) spoken through one of six **Hands** (Kindle, Loose, Bend, Forge, Ward, Etch).
4. The world is threatened from two sides: the **Pale**, a white silence where the wound heals and all difference dies, and the **Raw**, where the **Gash** tears wider and gold floods out.
5. In 1312 MC a king coughs grey, a lantern-wall in the north is going dark, a gentle healer wants to close the world's wound for good, and a foundling carries a crack in her palm that has never turned gold.

Read `docs/WORLD-BIBLE.md` for everything.

### The magic system, in one table

| Layer | What it is |
|-------|------------|
| **Vessel** | everyone's ichor, measured by Depth, Flow and Grain |
| **Aspects** | 20 poles of 10 Veins; every gilder has one or two affinities |
| **Hands** | 6 verbs; the **Tempo Law**: the slower the working, the more it does with less |
| **Concords** | two aspects from different Veins → a compound element (Flame + Tempest = Storm) — 31 named |
| **Paradoxes** | both poles of one Vein at once — 10, the last of which broke the world |
| **Sigils** | innate techniques, each with a **Law**, a **Limit** and a **Price** |
| **Stitches** | self-imposed vows that narrow the flow and raise its pressure |
| **The Craze** | the strike that lands in the same sliver of a heartbeat as a flare of ichor |
| **Gilding** | pouring your inner world into a space so your Law becomes absolute |
| **Firings** | grades by kiln heat, measured with witness cones: First Fire (600°) to Gilded (past the cone) |

---

## Running it

```bash
npm install
npm run dev          # http://localhost:5173 — live reload, including content
npm run validate     # check every entry; add -- --stats for short entries and orphans
npm run build        # validate + typecheck + build a self-contained site into dist/
npm run preview      # serve dist/
npm run artifact     # build a hosted-page version (React from cdnjs) into artifact/
npm run new -- characters some-person   # scaffold a new entry from a template
```

Requires Node 20+.

---

## How it's built

```
content/                 the world: one Markdown file per entry, YAML frontmatter
  <collection>/<slug>.md
  lexicon.yaml
  _templates/            starting points for new entries
docs/
  WORLD-BIBLE.md         canon: cosmology, magic, geography, history, factions, present day
  LORE-GUIDE.md          schemas, voice, the master registry of entries
  ART-BIBLE.md           visual identity: palette, type, iconography, generative art
  addenda/               detailed logs of canon invented while writing
scripts/
  codex/collections.ts   collection registry + Zod schemas + reference rules
  codex/build.ts         compile + validate content into codex.json
  codex/markdown.ts      Markdown with [[wiki links]], ::: witness, ::: account, ::: chant
  validate.ts            npm run validate
  icons.ts               npm run icons: bundles only the game-icons and Phosphor icons the codex names
  assets/                plate keying, texture generation and SVG optimisation (see docs/ASSETS.md)
public/
  plates/                52 Haeckel and Doré plates, keyed or prepared for ink blending
  textures/              marbling, washi, lacquer, gold leaf, crazing
  ornaments/ initials/   vector ornaments and illuminated initials
src/
  art/                   generative art (sigils, cracks, the Crazing, the vessel), icons, ornaments, patterns
  components/            shell, entry page, ledger, cards, plates, page heroes, search, world map
  lib/worlds.ts          the illumination registry: colour worlds, plates, icons and patterns per collection and entry
  pages/                 home, codex, collections, web, atlas, grimoire, chronicle, forge, lexicon, colophon
  styles/                tokens (dark lacquer / light washi), base, layout, components, pages
```

**Coherence is enforced by the build.** Every frontmatter field is checked against its collection's schema (unknown fields are errors), every reference and `[[wiki link]]` must point at an existing entry of the right kind, aspect opposites and Vein poles must agree, Concords must join different Veins and Paradoxes the same one, dead characters need a death year, and so on. If the lore contradicts itself in a way the machine can see, the site does not build.

**The art grows with the content.** Each entry's sigil, crack divider and card are generated from its slug, collection, aspects and grade. A region with `coords` appears on the map; an event with a `year` appears in the Chronicle; a character's Firing adds veinlines to their Mark. Adding an entry never requires drawing anything.

### Growing the world

1. `npm run new -- <collection> <slug>` (or copy a file in `content/<collection>/`).
2. Fill in the frontmatter (see `docs/LORE-GUIDE.md`, §2) and write the body in Mehren's voice, with a Witness note if one is earned.
3. Link generously with `[[slug]]`. Add the slug to the registry in the Lore Guide.
4. `npm run validate` until it is clean.

To add a whole new kind of entry, add the collection id to `src/lib/codex-types.ts`, register its schema and reference rules in `scripts/codex/collections.ts`, add a ledger layout in `src/components/Ledger.tsx` and a sigil shape in `src/art/Sigil.tsx`. Routing, search, cards, backlinks and validation pick it up.

---

## Deploying

`.github/workflows/deploy.yml` builds and publishes to GitHub Pages on every push to `main`. Enable it once under **Settings → Pages → Source: GitHub Actions**. The build is static and uses relative paths, so `dist/` also works on any static host.

---

## Credits

- Type: IM Fell English and IM Fell English SC (the Fell types, digitised by Igino Marini), Alegreya and Alegreya Sans (Huerta Tipográfica), Klee One (Fontworks): all via Google Fonts under the SIL Open Font License.
- Built with React, Vite, markdown-it, gray-matter and Zod.
- All world content and generative art are original to this project.
- Plates by Ernst Haeckel (*Kunstformen der Natur*, 1904) and Gustave Doré (*The Doré Bible Gallery*), and initials by Owen Jones (*One Thousand and One Initial Letters*, 1864): public domain. Ornaments traced by WelshPixie ([vintageart](https://github.com/WelshPixie/vintageart)): CC0. Emblems from [game-icons.net](https://game-icons.net) by Lorc, Delapouite and contributors: CC BY 3.0. Interface icons from [Phosphor](https://phosphoricons.com): MIT. The full register, with how each file was processed, is in `docs/ASSETS.md`.
- Touchstones (named here, never in the world): the political weight of *A Song of Ice and Fire*, the mythic depth of Tolkien, the rule-precise techniques of *Jujutsu Kaisen*, the underdog fire and grimoires of *Black Clover*, the vows and restrictions of *Hunter × Hunter*, the philosophy of kintsugi and wabi-sabi, and mythology from everywhere.

*Kai, ora.* — Broken, golden.

# Art Bible — the visual identity of Eskar

## Concept

**The site is the codex itself, bound.** Not an app dressed in book words, but the object: a lacquered board that cracked and was mended in gold, a title page, a contents page, open spreads, a thumb index cut into the fore-edge, plates tipped in under tissue, and a second hand writing in pencil in the margin.

Kintsugi stays the organising image, but it is spent sparingly. The cover is the broken vessel: fourteen shards of red negoro lacquer, one per gathering, around a black title shard, every seam filled with gold. Inside, gold appears only where the book was broken and mended: the gutter of every spread is a gold crack instead of a fold. Everything else is paper and ink.

Swap test: cover the name and the page still says *this book*. A board broken into gatherings, a dramatis personae, an armorial, a nomenclature of colours, a ledger of workings, annals with the year in the margin, a pencil note beside a paragraph.

What was removed, on purpose: the dark-and-gold app shell, the sidebar and top bar, uppercase letterspaced labels, monospace eyebrows, glows, card grids, rows of statistics and slogan headings. Headings are plain names (*The Atlas*, *Dramatis personae*), as a book would print them.

---

## Palette

Tokens live in `src/styles/tokens.css`. Paper is the default; *lamplight* (the same book read at night) follows the system or the toggle in the running head.

| Token | Daylight | Lamplight | Role |
|-------|----------|-----------|------|
| `--paper` | `#efe6d3` | `#1f1913` | the page; washi fibre laid over it at low opacity |
| `--ink` / `--ink-2` / `--ink-3` | `#1d1814` / `#463c31` / `#6b5d4d` | `#efe5d1` / `#cdbfa6` / `#a29379` | text (all ≥ 5:1) |
| `--rubric` | `#b3301a` | `#e46b4c` | what a scribe would mark in red: labels, numerals, the one primary action, initials |
| `--seam` | `#b8913a` | `#d8b055` | gold, only in seams and cracks |
| `--pencil` | `#5e5a55` | `#b9b1a4` | the Witness |
| `--board` | `#a3301c` | — | the lacquered cover |

**Bookcloths.** Each gathering has a cloth (`WORLDS` in `src/lib/worlds.ts`): madder, ochre, mustard, sienna, aubergine, indigo, rose madder, verdigris, oxblood, olive, moss, bronze, night blue, rust. Each passes 5:1 for cream type and for use as text on paper. They are used as flat fields (the half-title page of a gathering, the thumb-index tab) and as the colour of folio numbers inside the gathering, never as gradients.

The old token names (`--ground`, `--gold`, `--gold-ink`) are kept and re-pointed, so `--gold` now means rubric.

### The twenty pigments

Each is a real historical pigment, chosen for what its history says about the aspect (Cinnabar killed the alchemists who ate it; Smalt fades to grey with distance; Caput Mortuum means "dead head").

| Aspect | Pigment | Hex | Aspect | Pigment | Hex |
|

---

## Type

| Role | Face | Use |
|------|------|-----|
| Display | **IM Fell English** | titles, numerals, the cover; italic for half-titles and epithets. The Fell types (1670s), digitised by Igino Marini, keep the uneven ink of a hand press. Mixed case, never letterspaced capitals |
| Structure | **IM Fell English SC** | running heads, labels, the rubric (*Argument.*, *Law.*, *Plate IV*) |
| Reading | **Alegreya** | body text, 19px, justified with hyphenation, paragraphs indented rather than spaced, 34em measure |
| Controls | **Alegreya Sans** | figures, folios, the controls of the instruments, with lining tabular numerals |
| The Witness | **Klee One** | pencil marginalia, in the outer margin of the recto |

---

## Iconography

All glyphs live in `src/art/glyphs.tsx`, drawn on a **24×24 grid with one stroke weight**, round caps and joins. Four families share that grammar:

- **Aspect glyphs** — 20, one per pole, designed so opposites rhyme visually (Echo's arcs open backward, Omen's forward; Root forks up, Rot forks down).
- **Hand glyphs** — 6 (an inner flame, an arrow, a bent arrow, an anvil, a shield, an etched zigzag).
- **Collection glyphs** — 14.
- **UI glyphs** — navigation and controls. No emoji anywhere.

Alongside the hand-drawn glyphs, two icon families carry emblems and interface:

- **Emblems** (game-icons.net, CC BY 3.0): one per collection, one per notable entry, one per technique kind. They are the charges on the shields of the armorial and the objects in the catalogue of relics. Chosen in `src/lib/worlds.ts`; bundled by `npm run icons`.
- **Interface** (Phosphor, light weight): navigation, search, theme, the Web's controls. Thin lines, so they never compete with the type.

---

## Generative systems

Every generator is seeded (`src/lib/rng.ts`), so art is unique per entry and identical on every build.

| System | File | What it draws |
|--------|------|---------------|
| **Cracks** | `art/crack.ts`, `art/Crack.tsx` | jittered polylines with kinks and branches, like crazing in glaze; used as dividers and drawn in on page load |
| **Sigils** | `art/Sigil.tsx` | a vessel-ring with rim ticks, an inner shape per collection (circle, hexagon, octagon, shield, vesica…), aspect glyphs in their pigments, and a gold crack; characters gain one **veinline** per Firing |
| **The Crazing** | `art/Crazing.tsx` | the Old Tongue script: each letter a set of strokes on a 3×3 grid, drawn with a seeded tremor and a crack tail; every vowel carries a bead of gold |
| **The vessel** | `art/Vessel.tsx` | the frontispiece: a vermilion negoro-style lacquer bowl holding a pool of ichor, a shard broken from its rim and floating free, cracks filling with gold |
| **The map** | `components/WorldMap.tsx` | fractal coastline around fixed control points, the Gash as a tapering seeded tear with side cracks, the Pale as a mottled white field, the lantern line as 100 beads (31 lit), terrain glyphs (moon-trees, pines, peaks, steppe grass, glass sand, Aurel as mosaic tesserae) |

---

---

## Composition

- **Cover.** The home page opens on the board: a Voronoi fracture with jagged seams, each seam generated once and shared by its two shards (`components/Cover.tsx`). Labels sit at the point deepest inside each shard and scale to fit. A portrait board is used on phones. Shards lift on hover; the board mends itself once on load.
- **Front matter.** An indigo seigaiha endpaper with the Glass Archive's bookplate faces the title page; the frontispiece faces the contents (dot leaders, folio ranges); then the proem with a pencil note; then Plate ii, the Ten Veins, printed on blue stock.
- **Running head and thumb index.** A running head ruled with a double rule carries the book's title, the current gathering and the instruments. The fore-edge carries fourteen thumb tabs in their cloths. A silk ribbon hangs from the running head and remembers where you left off. On narrow screens the tabs fold into a contents sheet.
- **Gatherings.** A half-title page on the gathering's cloth (numeral, title, the plate mounted on card, the blurb, the neighbouring gatherings) stays in view beside a list set in the form that suits the matter: contents with leaders (treatises, Veins, Hands, Concords, the Paired), a dramatis personae (persons), a list of plates (lands, peoples, beasts), an armorial (houses and orders), a catalogue of relics, a nomenclature of colours after Werner (aspects), a ledger of workings (techniques), annals (the chronicle).
- **Leaves.** Each entry is a spread. The verso (title, epithet, the plate under its tissue, the printed table of particulars, the sigil stamped at the foot) stays in view; the recto opens with the *Argument*, then an epigraph, the matter particular to the kind of leaf, and the text with its rubricated initial. The Witness writes in the outer margin. *See also* and *Cited in* are set as run-on index entries. The foot carries the folio and a catchword naming the next leaf. Thin rules at the outer edges thicken with your position in the book.
- **Instruments** (Atlas, Grimoire, Forge, Chronicle, Web, Lexicon) are bound in at the back, each headed with its plate number in rubric. The Atlas has fold creases; the Forge's result is a ruled catalogue card; the Web is drawn as a chart of the heavens with a graduated border.

## Plates

- **Specimens** (Haeckel, keyed) print straight onto the paper with multiply.
- **Dense paintings** sit in a plate-mark frame.
- **Engravings** (Doré) print in ink: multiply on daylight paper, inverted and screened on lamplight paper.
- On the half-title pages, plates are mounted on cream card, as colour plates were tipped onto coloured stock.
- Every plate on a leaf carries an honest caption naming its source.

## Motion

Rare and physical. The cover mends itself once; a shard lifts when pointed at; the tissue over a plate swings back on its gutter edge; thumb tabs pull out to show their names; the ribbon lengthens when touched. Nothing loops, and everything stops under `prefers-reduced-motion`.

---

## Commissioning or generating illustrations later

If painted art is added (portraits, landscapes), keep it inside the system:

- **Medium**: sumi ink and mineral pigment on washi, with real gold leaf on cracks and edges; lacquer black and vermilion grounds.
- **Palette**: the twenty pigments and the fourteen cloths above, with ink, paper, rubric and gold. No neon, no gradients of purple to blue.
- **Composition**: one figure or one place per image, generous negative space, a visible crack or seam somewhere in every image.
- **Prompt recipe**: *"[subject], ink-and-mineral-pigment painting on aged washi paper, kintsugi gold-leaf cracks across the composition, limited palette of lacquer black, vermilion, [aspect pigment] and gold, flat decorative perspective, quiet, melancholic, highly detailed brushwork"*.
- Place portraits as the plate on the verso of a leaf; keep the procedural sigil as the stamp at its foot.

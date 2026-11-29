# Art Bible — the visual identity of Eskar

## Concept

**A scholar's lacquered codex of a broken world. Every page is a shard; the gold runs in the cracks.**

The organising image is **kintsugi**: a broken vessel mended with gold, so that the break becomes the most beautiful part of the object. In Eskar this is literal. The world is the crust over a wound, ichor is gold, and every crack in the crust glows. The interface is built from the same materials as the world: **urushi lacquer** (the dark theme), **washi paper** (the light theme), **gold leaf** (the single voltage), **vermilion seal-ink** (warnings, the Price, the sealed), and twenty **mineral pigments**, one per aspect.

Swap test: cover the name and the page still says *this world* — a broken bowl, gold cracks, pigment plates, a constructed script, a map with a tear of light across it.

---

## Palette

Tokens live in `src/styles/tokens.css`. The design is dark-first; light is a full second theme, not an inversion.

| Token | Lacquer (dark) | Washi (light) | Role |
|-------|----------------|---------------|------|
| `--ground` | `#0e0b09` | `#f1e9da` | page |
| `--ground-2/3/4` | `#15110d` / `#1d1712` / `#271f18` | `#e9dfcc` / `#e0d4bd` / `#d4c6ab` | raised surfaces |
| `--ink` | `#efe6d4` | `#1b1511` | text |
| `--ink-2` / `--ink-3` | `#c4b8a2` / `#958a78` | `#463b30` / `#66594b` | secondary / tertiary (both ≥ 4.5:1) |
| `--gold` | `#e2ae48` | `#a8781c` | the one accent: cracks, primary buttons, active states |
| `--gold-ink` | `#e9b954` | `#85600f` | gold used as text |
| `--seal` / `--seal-ink` | `#d8452f` / `#f06a52` | `#b4321f` / `#a92c1a` | vermilion: Price, weakness, sealed, contested |
| `--pale` | `#c9d0d2` | `#6c787d` | the Pale |

**Rules.** Gold is spent on cracks, the primary action and the active item — never on body text blocks. Vermilion is rarer still. Aspect pigments appear only where an aspect is meant. In light mode aspect colours are mixed toward ink (`--asp-mix: 58%`) so pale pigments (Lead White, Quicksilver, Ash, Nacre) stay legible.

### The twenty pigments

Each is a real historical pigment, chosen for what its history says about the aspect (Cinnabar killed the alchemists who ate it; Smalt fades to grey with distance; Caput Mortuum means "dead head").

| Aspect | Pigment | Hex | Aspect | Pigment | Hex |
|--------|---------|-----|--------|---------|-----|
| Gleam | Orpiment | `#ECCB5E` | Gloam | Tyrian | `#A774D6` |
| Flame | Cinnabar | `#E8573D` | Frost | Azurite | `#69BCEB` |
| Tempest | Verdigris | `#3FC2A7` | Torpor | Sinopia | `#C0705A` |
| Bone | Raw Sienna | `#D3A266` | Brine | Indigo | `#5D7FE0` |
| Heft | Lodestone | `#93A0B5` | Hollow | Smalt | `#8B86F2` |
| Echo | Celadon | `#A9CC9C` | Omen | Realgar | `#F2943F` |
| Root | Malachite | `#54C474` | Rot | Caput Mortuum | `#A8657E` |
| Marrow | Rose Madder | `#E66F8B` | Mirror | Quicksilver | `#C9D3DE` |
| Verity | Lead White | `#F2EEE4` | Veil | Nacre | `#C8B9EA` |
| Seam | Ash | `#C4CACA` | Sunder | Wound-gold | `#F0B43C` |

---

## Type

| Role | Face | Use |
|------|------|-----|
| Inscription | **Castoro Titling** | titles, numerals, section heads — always letterspaced caps |
| Voice | **Castoro Italic** | epithets, the Witness, pull quotes |
| Reading | **Literata** | body text, 17px, 1.72 line height, 68ch measure |
| Chant | **Yuji Syuku** | incantations and the motto only |
| Ledger | **DM Mono** | eyebrows, folio marks, figures, labels — uppercase, tracked |

The scale jumps hard from body (1.0625rem) to display (up to 11.5rem on the frontispiece). Drop caps open every entry body.

---

## Iconography

All glyphs live in `src/art/glyphs.tsx`, drawn on a **24×24 grid with one stroke weight**, round caps and joins. Four families share that grammar:

- **Aspect glyphs** — 20, one per pole, designed so opposites rhyme visually (Echo's arcs open backward, Omen's forward; Root forks up, Rot forks down).
- **Hand glyphs** — 6 (an inner flame, an arrow, a bent arrow, an anvil, a shield, an etched zigzag).
- **Collection glyphs** — 14.
- **UI glyphs** — navigation and controls. No emoji anywhere.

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

## Composition

- **Frontispiece**: split hero (text left, vessel right), a dispatch strip of oversized figures, the Ten Veins as pigment plates, collections as *shards* (irregular clip-path polygons in a broken-plate grid), a single huge Witness quotation, portrait cards, a map teaser. No two sections share a layout.
- **Entries**: crack rule → eyebrow with folio → huge title → epithet → summary → aspect chips, with a 220px sigil on the right. A collection-specific feature band follows (Law/Limit/Price triptych, pigment plate, Concord equation, giant year, landmarks, portrait). Then a reading column beside a sticky **Ledger**.
- **Tools** (Forge, Grimoire, Atlas): drama in the frame, calm in the working surface; controls beside what they change; one gold primary action.

## Motion

Polish first, play second. One hero entrance (rise + blur, staggered), cracks that draw themselves in, a floating shard, embers from the pool, a hover crack along card tops, a gilding flash when a technique is saved. Nothing loops for attention except the ambient embers, and all of it switches off under `prefers-reduced-motion`.

---

## Commissioning or generating illustrations later

If painted art is added (portraits, landscapes), keep it inside the system:

- **Medium**: sumi ink and mineral pigment on washi, with real gold leaf on cracks and edges; lacquer black and vermilion grounds.
- **Palette**: the twenty pigments above plus lacquer, washi, gold and vermilion only. No neon, no gradients of purple to blue.
- **Composition**: one figure or one place per image, generous negative space, a visible crack or seam somewhere in every image.
- **Prompt recipe**: *"[subject], ink-and-mineral-pigment painting on aged washi paper, kintsugi gold-leaf cracks across the composition, limited palette of lacquer black, vermilion, [aspect pigment] and gold, flat decorative perspective, quiet, melancholic, highly detailed brushwork"*.
- Place portraits in the entry's feature band; keep the procedural sigil as the entry's identity.

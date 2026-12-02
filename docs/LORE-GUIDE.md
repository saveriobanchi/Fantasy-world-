# Lore Guide — how to write for the Eskar codex

Everything in the codex is a Markdown file with YAML frontmatter in `content/<collection>/<slug>.md`.
The build validates every file. If `npm run validate` is not clean, the site will not build.

Read `docs/WORLD-BIBLE.md` first. This guide covers format, voice and the master registry.

---

## 1. Workflow

```bash
npm run new -- characters my-new-person   # scaffold from template (see content/_templates)
npm run validate                          # check everything; fix every error
npm run validate -- --stats               # also list short entries and orphans
npm run dev                               # live preview at http://localhost:5173
```

- **Filename = slug.** Lowercase, digits, single hyphens: `kaia-unmended.md`. Never `--`.
- **Slugs are global.** No two entries anywhere may share a slug.
- **Every reference must resolve.** Reference fields and `[[wiki links]]` are checked.
- Files starting with `_` are ignored (templates, drafts).

---

## 2. Frontmatter

### 2.1 Fields every entry has

| Field | Type | Notes |
|-------|------|-------|
| `title` | string | Display name. |
| `epithet` | string? | Italic subtitle: "the Lampless", "First of the Sunderings". |
| `summary` | string (20–360 chars) | One or two sentences. Shown on cards and in search. Must stand alone. |
| `tags` | string[] | Free tags, lowercase. |
| `aspects` | slug[] | Aspect slugs this entry is tied to (see §5). |
| `related` | slug[] | Any entry slugs. Shown as "Related shards". 3–8 is typical. |
| `status` | `canon` \| `contested` \| `rumor` \| `apocryphal` | Reliability of the in-world text. Default `canon`. |
| `sealed` | `{ after: n }`? | Entry is locked until the reader has opened *n* entries. Use sparingly. |
| `order` | number? | Sort key inside the collection (defaults to index/year/title). |
| `pronunciation` | string? | e.g. `ESS-kar`. |

### 2.2 Collection fields

**lore** — `kind: frame | primer | essay | sealed`

**veins** — `numeral` (I–X), `index` (1–10), `poles: [a, b]`, `axis`, `sundering`, `paradox` (concord slug), `hidden?`

**aspects** — `vein`, `opposite`, `pigment`, `color` (#hex), `essence`, `temperament`, `manifestations` (≥3 strings), `weakness`, `hidden?`

**hands** — `index` (1–6), `tempo` (1–5), `tempoName`, `reach`, `grip`, `verbs` (≥3)

**concords** — `kind: concord | paradox`, `poles: [a, b]`, `rarity: common | uncommon | rare | legendary | forbidden`, `manifestations` (≥2)

**techniques** — `kind: common | school | martial | sigil | hereditary | gilding | stitch | covenant | forbidden`,
`wielders` (character slugs), `school?` (faction), `concord?`, `hand?` (hand slug), `grade` (see grades),
`incantation?`, and:
- sigil / hereditary / gilding / covenant / forbidden **must** have `law`, `limit`, `price`
- stitch **must** have `vow`, `boon`, `unravelling`
- all except stitch / martial **must** list at least one aspect

**characters** — `born?` (year; BM negative), `died?`, `age?` (display string), `alive: living | dead | missing | unknown | frozen`,
`people` (peoples slug), `region` (home), `factions`, `grip?` (hand slug), `grade`, `sigil?` (technique slug, also listed in `techniques`),
`techniques`, `titles`, `quote?`, `appearance`

**regions** — `kind: realm | wild | frontier | city | ruin | sea | underworld`, `parent?`, `coords?: [x, y]` (map 1000×700), `climate`, `capital?` (region slug), `rulers` (factions), `peoples`, `population?`, `landmarks: [{ name, text }]`

**factions** — `kind: house | fallen-house | order | academy | guild | cult | church | inquisition | republic | council | government | monarchy`,
`seat?` (region), `founded?` (year), `leader?` (character), `words?`, `arms?`, `colors` (≤3 #hex)

**peoples** — `kind: people | condition`, `homeland` (regions), `lifespan`, `population?`, `traits` (≥3)

**creatures** — `kind: beast | grudge | raw | blanched | construct | sunken`, `grade`, `habitat` (regions), `size?`, `signs` (strings)

**artifacts** — `kind: relic | weapon | material | text | regalia | vessel`, `location?` (region), `lost` (bool), `wielder?` (character), `maker?`

**deities** — `vein`, `members: [{ name, pole, title }, { … }]`, `state`

**events** — `era: spill | kilns | vows | imperium | cracking | mended`, `year?`, `yearEnd?`, `regions`, `characters`, `factions`

**Grades:** `unfired first second third fourth fifth sixth seventh gilded calamity none`

### 2.3 YAML rules (the validator will catch these, but save yourself the trip)

- **Quote any string that contains `: `** (colon-space) or starts with `[ { & * ! | > ' " % @ #`. Use double quotes.
- Lists of strings: one per line with `- `. Quote list items that contain `: `.
- Hex colours must be quoted: `color: "#ECCB5E"`.
- Years are plain integers. 400 BM is `-400`.
- Unknown fields are errors (typos are caught). If you need a new field, add it to `scripts/codex/collections.ts`.

---

## 3. Body Markdown

- Write in paragraphs. Use `## Headings` for sections (they become the entry's table of contents). `###` for sub-sections.
- `[[slug]]` links to an entry using its title; `[[slug|custom text]]` uses your text. Link generously but only to slugs in the registry (§6).
- In-world quotations:

```markdown
::: account Oru Seven-Seams, in conversation with the author, 1309 MC
Everything solid was once fluid.
:::
```

- Marginalia of the Witness (omniscient narrator):

```markdown
::: witness
Short, italic, devastating.
:::
```

- Incantations (rendered in brush type):

```markdown
::: chant
*Sel kai. Ora ven.* — Whole, broken. Gold, flowing.
:::
```

---

## 4. Voice

### 4.1 The body text: Mehren Vey, Archivist
The body of every entry is written by **Mehren Vey** (71, Verity-aspected, House Vey) in 1312 MC.
- Learned, exact, warm under the formality. Short declarative sentences mixed with longer considered ones.
- Concrete: numbers, dates (MC), places, prices, names of witnesses. Never vague grandeur.
- She cites sources, admits uncertainty, sometimes speaks in first person ("I have handled the Book myself").
- She is Aureline and it shows: she is fair, but she uses Aureline names first, has a soft spot for the Church, and underestimates the Hollowborn and the Kharrani slightly. She is honest and can be wrong.
- She explains magic like a manual *and* like an eyewitness: what it does exactly, what it looks/sounds/feels like, how it fails.
- No modern idiom, no winking, no real-world references (no Earth places, people, religions).
- Avoid filler words: *tapestry, realm (as filler), delve, nestled, testament to, myriad, unleash, epic*.

### 4.2 The Witness
- Appears in `::: witness` blocks. One to three per entry; not every entry needs one.
- Italic in the UI. Short: one to four sentences.
- Omniscient: it adds what in-world sources cannot know, corrects Mehren gently, foreshadows, mourns.
- Fond of mortals. Never cruel. Occasionally wry. Sometimes refuses: "Not yet."
- Speaks to *you*, the reader, or about people by name.
- **Never states outright** that it is the First Cut. It may hint (it was "there," it "looked first," it "remembers before there was remembering"). The full reveal lives only in the sealed lore entry `the-witness`.

### 4.3 Accounts
`::: account` blocks quote in-world texts and people: the Book of Cracks, Kharrani windsongs, Kilnborn sayings, letters, depositions, Collegium registers. Give a precise attribution with a date when possible.

---

## 5. Aspect slugs

`gleam gloam flame frost tempest torpor bone brine heft hollow echo omen root rot marrow mirror verity veil seam sunder`

Hands: `kindle loose bend forge ward etch`

---

## 6. Master registry — every planned entry

Write only these slugs, and link only to these (or to slugs you add to this registry first).

### lore (18)
`the-vey-codex` (frame) · `cosmology` · `ichor` · `the-grammar-of-ichor` (primer) · `awakening` · `sigils-and-laws` · `stitches` · `the-craze` · `gilding` · `grades-and-firings` · `the-pale-and-the-raw` · `reckoning-of-years` · `languages-and-the-crazing` · `the-witness` (sealed, after 12)

Added with the Banners, the books and the Velvet Arts: `vesselbooks on-ardour the-banners on-the-named`

### veins (10) — written
`vein-of-light vein-of-heat vein-of-motion vein-of-matter vein-of-distance vein-of-time vein-of-life vein-of-self vein-of-word the-hidden-vein`

### aspects (20) — written
see §5

### hands (6)
`kindle loose bend forge ward etch`

### concords (41)
Concords: `storm magma sunfire cinder fever pyre stasis maelstrom windsight quickening vacuum bulwark lull thornwood lodestone blood venom tidememory truesight sunsight moonbloom shade abyss wither flesh revenance remembrance augury glamour haunting ironhide`
Paradoxes: `eclipse equinox momentum quicksilver horizon stillpoint seasonturn changeling the-true-lie the-golden-repair`

### techniques (62)
| Slug | Title | Kind | Wielders / school | Aspects · hand |
|------|-------|------|-------------------|----------------|
| `veinsight` | Veinsight | common | — | verity · kindle |
| `gilt-skin` | Gilt Skin | common | — | marrow · kindle |
| `lantern-spark` | Lantern-Spark | common | — | gleam · loose |
| `the-naming` | The Naming | common | — | verity · etch |
| `ashveil` | Ashveil | school (the-lanternwatch, the-collegium-of-veins) | eira cannot; torvik, isavel | torpor · ward |
| `lantern-ward` | The Lantern Ward | school (the-lanternwatch) | torvik-ironlantern, aveline-selenne | gleam · ward |
| `vermilion-sealing` | Vermilion Sealing | school (the-vermilion-seal) | amaori-sayo, kuragane-jinsei | verity · etch |
| `windscript` | Windscript | school (the-moot-of-hooves) | ayrrun-kesh-taran | tempest · etch |
| `stormride` | Stormride | school (the-moot-of-hooves) | ayrrun-kesh-taran | flame+tempest (storm) · kindle |
| `goldmending` | Goldmending | school (the-kiln-conclave) | oru-seven-seams | bone · etch |
| `pearl-memory` | Pearl Memory | school (Nerai) | thalwen | brine+echo (tidememory) · etch |
| `shade-walk` | Shade-Walk | school (house-corvane) | seraphine-corvane | gloam+veil (shade) · kindle |
| `lacquered-contract` | Lacquered Contract | school (the-black-lacquer) | — | verity+veil · etch |
| `nine-cuts-of-ash` | The Nine Cuts of Ash | martial (the-lanternwatch) | eira-halvard | — |
| `severance` | Severance | sigil | kaia-unmended | sunder · loose |
| `mercy` | Mercy | sigil | caelen-ashgrove | seam · etch |
| `still-water` | Still Water | sigil | sister-calla | torpor+mirror (lull) · bend |
| `cornerstone` | Cornerstone | sigil | isavel-castellane | bone+torpor (bulwark) · ward |
| `second-shadow` | Second Shadow | sigil | seraphine-corvane | gloam+veil · bend |
| `pyre-oath` | Pyre Oath | sigil | lucan-ardenne | flame+verity (pyre) · loose |
| `red-ink` | Red Ink | sigil | amaori-sayo | marrow+brine (blood) · etch |
| `the-still-moment` | The Still Moment | sigil | kuragane-jinsei | echo+omen (stillpoint) · ward |
| `kilnfire` | Kilnfire | sigil | oru-seven-seams | flame+bone (magma) · forge |
| `moonwell` | Moonwell | sigil | ilse-lunarre | gleam+root (moonbloom) · ward |
| `counting-wind` | The Counting Wind | sigil | ayrrun-kesh-taran | tempest+omen (windsight) · kindle |
| `the-drowned-archive` | The Drowned Archive | sigil | thalwen | brine+echo · etch |
| `maelstrom-crown` | Maelstrom Crown | sigil | morwen-saltgrave | tempest+brine (maelstrom) · bend |
| `the-burning-glass` | The Burning Glass | sigil | hadrun-vesh | gleam+omen (sunsight) · loose |
| `hearthlight` | Hearthlight | sigil | torvik-ironlantern | gleam+flame (sunfire) · ward |
| `wayless-step` | The Wayless Step | sigil | vesper-quill | hollow (+tempest) · kindle |
| `the-first-line` | The First Line | sigil | aveline-selenne | gleam · ward |
| `mortar-blood` | Mortar Blood | hereditary (house-castellane) | aldemar-castellane, isavel-castellane | bone · forge |
| `unlying-eye` | The Unlying Eye | hereditary (house-vey) | mehren-vey | verity · kindle |
| `the-sea-remembers` | The Sea Remembers | hereditary (house-delmare) | teodric-delmare | brine+echo (tidememory) · bend |
| `ardent-wake` | Ardent Wake | hereditary (house-ardenne) | lucan-ardenne | flame · loose |
| `lantern-blood` | Lantern Blood | hereditary (house-selenne) | aveline-selenne | gleam · kindle |
| `bowl-without-a-seam` | Bowl Without a Seam | gilding | caelen-ashgrove | seam · ward |
| `hall-of-hung-bells` | Hall of Hung Bells | gilding | kuragane-jinsei | echo+omen · ward |
| `night-garden` | The Night Garden | gilding | ilse-lunarre | gleam+root+gloam · ward |
| `sky-without-ground` | Sky Without Ground | gilding | ayrrun-kesh-taran | tempest+omen · ward |
| `ten-thousand-lanterns` | Ten Thousand Lanterns | gilding | torvik-ironlantern | gleam+flame · ward |
| `throne-of-nine-shards` | Throne of Nine Shards | gilding | aurelian-the-last | seam+sunder · ward |
| `lantern-vow` | The Lantern Vow | stitch (the-lanternwatch) | torvik, eira, kaia | — |
| `stitch-of-the-open-palm` | Stitch of the Open Palm | stitch | lucan-ardenne | — |
| `stitch-of-the-lidded-eye` | Stitch of the Lidded Eye | stitch | mehren-vey | — |
| `stitch-of-the-past-tense` | Stitch of the Past Tense | stitch | kuragane-jinsei | — |
| `stitch-of-the-unbroken-vigil` | Stitch of the Unbroken Vigil | stitch | torvik-ironlantern | — |
| `let-the-water-laugh` | Let the Water Laugh | covenant | amaori-sayo (with ul-vathra) | brine+marrow · loose |
| `the-unwritten-name` | The Unwritten Name | covenant | seraphine-corvane | gloam+veil · etch |
| `rite-of-the-golden-repair` | Rite of the Golden Repair | forbidden | aurelian-the-last | seam+sunder · etch |
| `blanching` | Blanching | forbidden | caelen-ashgrove, sister-calla (via relic) | seam · etch |

Added with the Banners, the books and the Velvet Arts: `the-weight-of-elsewhere the-well-beneath-every-floor last-orders the-thin-bowl the-unasked-question clean-light the-weather-between-us stitch-of-two the-shared-cup speaking-the-leaf the-open-seam`

### characters (29)
`kaia-unmended eira-halvard torvik-ironlantern caelen-ashgrove sister-calla aldemar-castellane isavel-castellane seraphine-corvane lucan-ardenne teodric-delmare mehren-vey amaori-sayo kuragane-jinsei oru-seven-seams ilse-lunarre ayrrun-kesh-taran thalwen morwen-saltgrave hadrun-vesh maiset vesper-quill aurelian-the-last aveline-selenne`

Added with the Banners, the books and the Velvet Arts: `orsolya-vantreux brannoch-mourne ysolde-corvane lisandro-selenne rhoswen-delmare iskra-valen`

### regions (18)
`the-cicatrix the-lanternmarch vigil the-mothwood aurel tessara lowmere the-drowned-reach mirevast the-kiln-peaks the-kharran-steppe the-tsugane-isles amarune the-open-vein the-riven-fields the-sunscar orrun the-underflow`
- `lowmere`: city in aurel (x 280, y 410), plague city of 1304 MC, now half-empty, Mender stronghold.
- `amarune`: capital of the Tsugane Isles (x 915, y 350), seat of the Paper Court; Grudge surge.

### factions (31)
`the-lanternwatch house-castellane house-vey house-ardenne house-selenne house-corvane house-delmare house-ashgrove house-orrery the-nameless-house the-collegium-of-veins the-vermilion-seal the-delvers-compact the-order-of-the-still-hand the-church-of-the-golden-wound the-church-of-the-knife the-cauterists the-salt-synod the-moot-of-hooves the-paper-court the-kiln-conclave the-moon-court the-black-lacquer`

Added with the Banners, the books and the Velvet Arts: `the-gilt-lance the-burning-banner the-tide-banner the-green-mantle the-mortar-guard the-violet-hour the-black-kettle the-house-of-unlit-lamps`

### peoples (7)
`humans kilnborn phalaen nerai grael beastsworn hollowborn`

### creatures (25)
`thunderhorn glasswing vael-wyrm echo-crow drowned-choir kiln-salamander veilfox grudge the-unwept the-bride-of-the-well lamplighters-sorrow rawling drift-leviathan the-weeping-host the-blanched husher lacquered-dead kiln-colossus the-sunken ul-vathra the-gilt-leech`

Added with the Banners, the books and the Velvet Arts: `the-masque longings ammathe the-eighth-claimant`

### artifacts (16)
`the-mended-throne crown-of-nine-shards the-hourglass-shard the-wound-shard the-first-lantern ashsteel weepstone the-book-of-cracks the-unbroken-bowl quietus hairline memory-pearls the-paper-edicts`

Added with the Banners, the books and the Velvet Arts: `kaias-vesselbook the-silent-shelf lantern-pins`

### deities (10)
`ilune-and-morvath ashkar-and-nivelle vhorr-and-sethe ummar-and-nerith okhmar-and-ylle hesh-and-auguren verdane-and-corrow issa-and-ane rhen-and-velune the-knife-and-the-thread`

### events (39)
| Slug | Era | Year |
|------|-----|------|
| `the-first-cut` | spill | — (order 1) |
| `the-nine-sunderings` | spill | — (order 2) |
| `the-waking-of-the-paired` | spill | — (order 3) |
| `the-first-firing` | kilns | -9000 |
| `the-quarrel-of-ummar-and-nerith` | kilns | -8200 |
| `the-embrace-of-issa-and-ane` | kilns | -7000 |
| `the-theft-of-names` | kilns | -6100 |
| `the-touch-of-ashkar-and-nivelle` | kilns | -5400 (the touch that raised the Kiln Peaks) |
| `the-first-crazing` | vows | -4200 |
| `the-first-awakening` | vows | -4000 |
| `the-first-covenant` | vows | -3100 |
| `the-founding-of-orrun` | imperium | -1200 |
| `the-nine-colleges` | imperium | -1100 |
| `the-forging-of-the-crown` | imperium | -900 |
| `the-moonwood-conquest` | imperium | -600 |
| `the-weeping-plague` | imperium | -320 |
| `the-ascension-of-aurelian` | imperium | -41 |
| `the-cracking` | cracking | -3 |
| `the-drowning-of-the-west` | cracking | -3 |
| `the-stopping-of-the-hours` | cracking | -3 |
| `the-founding-of-the-mended-throne` | mended | 0 |
| `the-lighting-of-the-lanterns` | mended | 41 |
| `the-founding-of-the-paper-court` | mended | 150 |
| `the-red-kiln-rebellion` | mended | 377 |
| `the-war-of-seven-crowns` | mended | 611–619 |
| `the-founding-of-the-delvers-compact` | mended | 703 |
| `the-night-of-the-well` | mended | 902 |
| `the-steppe-wars` | mended | 1288–1296 |
| `the-foundling-in-the-snow` | mended | 1293 |
| `the-battle-of-the-burning-grass` | mended | 1294 |
| `the-fall-of-greyhallow` | mended | 1301 |
| `the-lowmere-plague` | mended | 1304 |
| `the-first-seam` | mended | 1305 |
| `the-grey-cough` | mended | 1311 |
| `the-lantern-count` | mended | 1312 |

---

Added with the Banners, the books and the Velvet Arts: `the-founding-of-the-banners the-forty-nights-of-mirevast the-well-and-the-bells the-tally-of-1311`

## 7. Length and shape

| Collection | Words | Typical sections |
|------------|-------|------------------|
| lore | 600–1400 | free |
| veins | 250–400 | The two poles · In the world |
| aspects | 300–450 | Nature · In practice · Signs |
| hands | 300–450 | What it does · Tempo and reach · Mastery · Failures |
| concords | 150–300 | What it does · Notable gilders |
| techniques | 250–500 | How it works · What it looks like · Limits · History |
| characters | 450–800 | Appearance · History · Power · Now (1312 MC) |
| regions | 400–700 | Land · People · Power · Places |
| factions | 300–550 | Origins · Beliefs · Power · Now |
| peoples | 400–700 | Body · Life · Culture · Among others |
| creatures | 220–400 | Appearance · Behaviour · Danger · Lore |
| artifacts | 220–400 | Description · History · Now |
| deities | 300–500 | The pair · Myths · Worship · Now |
| events | 150–350 | What happened · Consequences |

Every entry should contain **at least one detail only this world could have** (a unit, a custom, a word, a price, a law) and **at least one link** to another entry.

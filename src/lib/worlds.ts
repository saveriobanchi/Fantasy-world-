/**
 * Visual worlds: the colour, icon and plate each collection and entry wears.
 * Everything here is data; components read it, so restyling an entry never
 * means touching component code. Plates live in public/plates (see docs/ASSETS.md).
 */
import type { CollectionId, Entry } from './codex-types';

export interface PlateDef {
  file: string;
  /** float: keyed specimen on transparency. framed: full scene. etch: alpha mask to be inked. */
  kind: 'float' | 'framed' | 'etch';
}

export const PLATES: Record<string, PlateDef> = {
  'h-golden-star': { file: 'h-golden-star', kind: 'float' },
  'h-white-crack': { file: 'h-white-crack', kind: 'float' },
  'h-pigments': { file: 'h-pigments', kind: 'framed' },
  'h-red-stars': { file: 'h-red-stars', kind: 'float' },
  'h-paired-green': { file: 'h-paired-green', kind: 'float' },
  'h-radiolaria-dark': { file: 'h-radiolaria-dark', kind: 'float' },
  'h-forest': { file: 'h-forest', kind: 'framed' },
  'h-heraldic': { file: 'h-heraldic', kind: 'float' },
  'h-orchids': { file: 'h-orchids', kind: 'framed' },
  'h-lizards': { file: 'h-lizards', kind: 'framed' },
  'h-shells': { file: 'h-shells', kind: 'float' },
  'h-gold-jelly': { file: 'h-gold-jelly', kind: 'framed' },
  'h-frost-crystals': { file: 'h-frost-crystals', kind: 'float' },
  'h-mosaic-green': { file: 'h-mosaic-green', kind: 'float' },
  'h-siphonophores': { file: 'h-siphonophores', kind: 'float' },
  'h-coral-red': { file: 'h-coral-red', kind: 'float' },
  'h-antelopes': { file: 'h-antelopes', kind: 'float' },
  'h-teal-jelly': { file: 'h-teal-jelly', kind: 'framed' },
  'h-star-forms': { file: 'h-star-forms', kind: 'framed' },
  'h-moths': { file: 'h-moths', kind: 'framed' },
  'h-fungi': { file: 'h-fungi', kind: 'float' },
  'h-octopus': { file: 'h-octopus', kind: 'float' },
  'h-red-jelly': { file: 'h-red-jelly', kind: 'float' },
  'h-worms': { file: 'h-worms', kind: 'framed' },
  'h-nudibranchs': { file: 'h-nudibranchs', kind: 'float' },
  'h-bats': { file: 'h-bats', kind: 'float' },
  'h-anemones': { file: 'h-anemones', kind: 'framed' },
  'h-teal-scallops': { file: 'h-teal-scallops', kind: 'framed' },
  'h-hummingbirds': { file: 'h-hummingbirds', kind: 'framed' },
  'h-pitchers': { file: 'h-pitchers', kind: 'framed' },
  'h-turtles': { file: 'h-turtles', kind: 'framed' },
  'h-radial-dark': { file: 'h-radial-dark', kind: 'float' },
  'h-blue-jelly': { file: 'h-blue-jelly', kind: 'float' },
  'h-crown-medusa': { file: 'h-crown-medusa', kind: 'float' },
  'h-ammonites': { file: 'h-ammonites', kind: 'framed' },
  'h-sea-stars': { file: 'h-sea-stars', kind: 'float' },
  'd-deluge': { file: 'd-deluge', kind: 'etch' },
  'd-tower': { file: 'd-tower', kind: 'etch' },
  'd-army': { file: 'd-army', kind: 'etch' },
  'd-horses': { file: 'd-horses', kind: 'etch' },
  'd-lightning': { file: 'd-lightning', kind: 'etch' },
  'd-battle': { file: 'd-battle', kind: 'etch' },
  'd-desert': { file: 'd-desert', kind: 'etch' },
  'd-fire-battle': { file: 'd-fire-battle', kind: 'etch' },
  'd-plague': { file: 'd-plague', kind: 'etch' },
  'd-furnace': { file: 'd-furnace', kind: 'etch' },
  'd-storm-sea': { file: 'd-storm-sea', kind: 'etch' },
  'd-dark-forest': { file: 'd-dark-forest', kind: 'etch' },
  'd-storm-land': { file: 'd-storm-land', kind: 'etch' },
  'd-pale-rider': { file: 'd-pale-rider', kind: 'etch' },
  'd-dunes': { file: 'd-dunes', kind: 'etch' },
  'd-wanderer': { file: 'd-wanderer', kind: 'etch' },
};

export interface World {
  color: string;
  icon: string;
  plate: string;
  /** a second tone for gradients */
  deep: string;
  marble: string;
}

export const WORLDS: Record<CollectionId, World> = {
  lore: { color: '#9E3222', deep: '#5A1A10', icon: 'open-book', plate: 'h-golden-star', marble: 'marble-seal' },
  veins: { color: '#8A5A12', deep: '#4A300A', icon: 'earth-crack', plate: 'h-white-crack', marble: 'marble-gold' },
  aspects: { color: '#7A5F12', deep: '#43340A', icon: 'crystal-shine', plate: 'h-pigments', marble: 'marble-seal' },
  hands: { color: '#8E4A26', deep: '#4C2614', icon: 'magic-palm', plate: 'h-red-stars', marble: 'marble-gold' },
  concords: { color: '#5A3768', deep: '#2F1C37', icon: 'triorb', plate: 'h-paired-green', marble: 'marble-indigo' },
  techniques: { color: '#2D4573', deep: '#17243E', icon: 'book-aura', plate: 'h-radiolaria-dark', marble: 'marble-indigo' },
  characters: { color: '#8F3550', deep: '#4C1B2A', icon: 'hooded-figure', plate: 'd-horses', marble: 'marble-seal' },
  regions: { color: '#2F6B5F', deep: '#173832', icon: 'mountains', plate: 'h-forest', marble: 'marble-verdigris' },
  factions: { color: '#7A1F1C', deep: '#40100E', icon: 'knight-banner', plate: 'h-heraldic', marble: 'marble-seal' },
  peoples: { color: '#5C6328', deep: '#303414', icon: 'village', plate: 'h-orchids', marble: 'marble-ink' },
  creatures: { color: '#36653A', deep: '#1B351E', icon: 'dragon-head', plate: 'h-lizards', marble: 'marble-verdigris' },
  artifacts: { color: '#77561C', deep: '#3F2E0F', icon: 'jeweled-chalice', plate: 'h-shells', marble: 'marble-gold' },
  deities: { color: '#2B2F5E', deep: '#161832', icon: 'nested-eclipses', plate: 'h-gold-jelly', marble: 'marble-indigo' },
  events: { color: '#A0471E', deep: '#55250F', icon: 'hourglass', plate: 'd-army', marble: 'marble-ink' },
};

/** Icon (game-icons name) for specific entries. */
export const ENTRY_ICON: Record<string, string> = {
  // regions
  'the-cicatrix': 'icebergs', 'the-lanternmarch': 'lantern-flame', vigil: 'stone-tower', 'the-mothwood': 'circle-forest',
  aurel: 'castle', tessara: 'byzantin-temple', lowmere: 'graveyard', 'the-drowned-reach': 'big-wave', mirevast: 'rialto-bridge',
  'the-kiln-peaks': 'volcano', 'the-kharran-steppe': 'horse-head', 'the-tsugane-isles': 'pagoda', amarune: 'japanese-bridge',
  'the-open-vein': 'earth-crack', 'the-riven-fields': 'crossed-swords', 'the-sunscar': 'desert', orrun: 'ancient-ruins',
  'the-underflow': 'vortex',
  // factions
  'the-lanternwatch': 'lantern', 'house-castellane': 'guarded-tower', 'house-vey': 'all-seeing-eye', 'house-ardenne': 'heraldic-sun',
  'house-selenne': 'old-lantern', 'house-corvane': 'raven', 'house-delmare': 'wave-crest', 'house-ashgrove': 'oak-leaf',
  'house-orrery': 'empty-hourglass', 'the-nameless-house': 'cracked-mask', 'the-collegium-of-veins': 'classical-knowledge',
  'the-vermilion-seal': 'wax-seal', 'the-delvers-compact': 'rope-bridge', 'the-order-of-the-still-hand': 'open-palm',
  'the-church-of-the-golden-wound': 'chalice-drops', 'the-church-of-the-knife': 'sacrificial-dagger', 'the-cauterists': 'torch',
  'the-salt-synod': 'carnival-mask', 'the-moot-of-hooves': 'horseshoe', 'the-paper-court': 'scroll-quill', 'the-kiln-conclave': 'anvil',
  'the-moon-court': 'moon-orbit', 'the-black-lacquer': 'cloak-dagger',
  // peoples
  humans: 'person', kilnborn: 'porcelain-vase', phalaen: 'butterfly', nerai: 'spiral-shell', grael: 'rock-golem',
  beastsworn: 'fox-head', hollowborn: 'hood',
  // creatures
  thunderhorn: 'stag-head', glasswing: 'butterfly', 'vael-wyrm': 'dragon-spiral', 'echo-crow': 'raven', 'drowned-choir': 'sperm-whale',
  'kiln-salamander': 'salamander', veilfox: 'fox', grudge: 'haunting', 'the-unwept': 'floating-ghost', 'the-bride-of-the-well': 'well',
  'lamplighters-sorrow': 'candle-skull', rawling: 'fish-monster', 'drift-leviathan': 'sea-serpent', 'the-weeping-host': 'moon-bats',
  'the-blanched': 'ghost', husher: 'hooded-figure', 'lacquered-dead': 'skeleton', 'kiln-colossus': 'rock-golem',
  'the-sunken': 'kraken-tentacle', 'ul-vathra': 'octopus', 'the-gilt-leech': 'leeching-worm',
  // artifacts
  'the-mended-throne': 'stone-throne', 'crown-of-nine-shards': 'imperial-crown', 'the-hourglass-shard': 'hourglass',
  'the-wound-shard': 'crystal-growth', 'the-first-lantern': 'lantern-flame', ashsteel: 'anvil-impact', weepstone: 'crystal-cluster',
  'the-book-of-cracks': 'secret-book', 'the-unbroken-bowl': 'bowl-spiral', quietus: 'glaive', hairline: 'katana',
  'memory-pearls': 'oyster-pearl', 'the-paper-edicts': 'scroll-unfurled',
  // deities
  'ilune-and-morvath': 'moon', 'ashkar-and-nivelle': 'flame', 'vhorr-and-sethe': 'tornado', 'ummar-and-nerith': 'porcelain-vase',
  'okhmar-and-ylle': 'galaxy', 'hesh-and-auguren': 'hourglass', 'verdane-and-corrow': 'leaf-skeleton', 'issa-and-ane': 'yin-yang',
  'rhen-and-velune': 'duality-mask', 'the-knife-and-the-thread': 'sewing-needle',
  // treatises
  'the-vey-codex': 'quill-ink', cosmology: 'galaxy', ichor: 'drop', 'the-grammar-of-ichor': 'book-aura', awakening: 'broken-pottery',
  'sigils-and-laws': 'rune-stone', stitches: 'sewing-needle', 'the-craze': 'cracked-glass', gilding: 'magic-portal',
  'grades-and-firings': 'furnace', 'the-pale-and-the-raw': 'eclipse', 'reckoning-of-years': 'sundial',
  'languages-and-the-crazing': 'scroll-unfurled', 'the-witness': 'all-seeing-eye',
  'the-gilt-lance': 'spear-hook',
  'the-burning-banner': 'fire-ring',
  'the-tide-banner': 'big-wave',
  'the-green-mantle': 'oak-leaf',
  'the-mortar-guard': 'stone-tower',
  'the-violet-hour': 'cloak-dagger',
  'the-black-kettle': 'cauldron',
  'the-house-of-unlit-lamps': 'candlebright',
  'orsolya-vantreux': 'broadsword',
  'brannoch-mourne': 'beer-stein',
  'ysolde-corvane': 'lips',
  'lisandro-selenne': 'sunbeams',
  'rhoswen-delmare': 'anchor',
  'iskra-valen': 'whirlwind',
  'the-masque': 'carnival-mask',
  'longings': 'heart-drop',
  'ammathe': 'water-drop',
  'the-eighth-claimant': 'imperial-crown',
  'kaias-vesselbook': 'book-cover',
  'the-silent-shelf': 'spell-book',
  'lantern-pins': 'lantern-flame',
  'vesselbooks': 'spell-book',
  'on-ardour': 'heart-wings',
  'the-banners': 'tower-flag',
  'on-the-named': 'crowned-heart',
  'stitch-of-two': 'linked-rings',
  'the-shared-cup': 'drink-me',
  'speaking-the-leaf': 'quill-ink',
  'the-thin-bowl': 'shield-reflect',
  'the-weight-of-elsewhere': 'scales',
  'the-well-beneath-every-floor': 'vortex',
  'last-orders': 'beer-bottle',
  'the-unasked-question': 'mirror-mirror',
  'clean-light': 'sun',
  'the-weather-between-us': 'wave-crest',
  'the-open-seam': 'heart-drop',
  'the-founding-of-the-banners': 'tower-flag',
  'the-forty-nights-of-mirevast': 'theater-curtains',
  'the-well-and-the-bells': 'eclipse',
  'the-tally-of-1311': 'lantern-flame',
};

export const KIND_ICON: Record<string, string> = {
  common: 'magic-swirl', school: 'book-aura', martial: 'crossed-swords', sigil: 'glowing-hands', hereditary: 'family-tree',
  gilding: 'magic-portal', twinned: 'linked-rings', stitch: 'sewing-needle', covenant: 'tentacle-heart', forbidden: 'cursed-star',
  spill: 'galaxy', kilns: 'furnace', vows: 'rune-stone', imperium: 'imperial-crown', cracking: 'earth-crack', mended: 'stone-throne',
};

export const ENTRY_PLATE: Record<string, string> = {
  'the-cicatrix': 'h-frost-crystals', 'the-lanternmarch': 'd-dark-forest', vigil: 'h-star-forms', 'the-mothwood': 'h-moths',
  aurel: 'h-mosaic-green', tessara: 'h-pigments', lowmere: 'd-plague', 'the-drowned-reach': 'd-deluge', mirevast: 'd-storm-sea',
  'the-kiln-peaks': 'd-furnace', 'the-kharran-steppe': 'h-antelopes', 'the-tsugane-isles': 'h-coral-red', amarune: 'h-siphonophores',
  'the-open-vein': 'h-gold-jelly', 'the-riven-fields': 'd-battle', 'the-sunscar': 'd-desert', orrun: 'd-tower', 'the-underflow': 'h-teal-jelly',
  thunderhorn: 'h-antelopes', glasswing: 'h-moths', 'vael-wyrm': 'h-crown-medusa', 'echo-crow': 'h-bats', 'drowned-choir': 'h-teal-scallops',
  'kiln-salamander': 'h-lizards', grudge: 'h-radial-dark', 'the-unwept': 'd-wanderer', 'the-bride-of-the-well': 'h-blue-jelly',
  'lamplighters-sorrow': 'd-dark-forest', rawling: 'h-nudibranchs', 'drift-leviathan': 'h-ammonites', 'the-weeping-host': 'h-worms',
  'the-blanched': 'h-frost-crystals', husher: 'd-pale-rider', 'lacquered-dead': 'd-plague', 'kiln-colossus': 'd-furnace',
  'the-sunken': 'h-octopus', 'ul-vathra': 'h-red-jelly', 'the-gilt-leech': 'h-worms',
  humans: 'd-army', kilnborn: 'h-shells', phalaen: 'h-moths', nerai: 'h-teal-scallops', grael: 'h-ammonites', beastsworn: 'h-antelopes',
  hollowborn: 'd-pale-rider',
  'ilune-and-morvath': 'h-star-forms', 'ashkar-and-nivelle': 'h-golden-star', 'vhorr-and-sethe': 'd-storm-land', 'ummar-and-nerith': 'h-shells',
  'okhmar-and-ylle': 'h-radial-dark', 'hesh-and-auguren': 'h-ammonites', 'verdane-and-corrow': 'h-fungi', 'issa-and-ane': 'h-paired-green',
  'rhen-and-velune': 'h-nudibranchs', 'the-knife-and-the-thread': 'h-white-crack',
  'the-drowning-of-the-west': 'd-deluge', 'the-steppe-wars': 'd-horses', 'the-battle-of-the-burning-grass': 'd-fire-battle',
  'the-lowmere-plague': 'd-plague', 'the-war-of-seven-crowns': 'd-battle', 'the-fall-of-greyhallow': 'd-pale-rider',
  'the-night-of-the-well': 'h-blue-jelly', 'the-moonwood-conquest': 'h-moths', 'the-weeping-plague': 'd-plague', 'the-cracking': 'd-fire-battle',
  'the-founding-of-orrun': 'd-tower', 'the-stopping-of-the-hours': 'd-dunes',
  weepstone: 'h-golden-star', 'memory-pearls': 'h-teal-scallops', 'the-book-of-cracks': 'h-white-crack', 'the-unbroken-bowl': 'h-frost-crystals',
  'the-vey-codex': 'h-heraldic', cosmology: 'h-golden-star', 'the-witness': 'h-radial-dark', 'the-pale-and-the-raw': 'h-frost-crystals',
  'the-masque': 'h-blue-jelly',
  'the-eighth-claimant': 'd-army',
  'ammathe': 'h-octopus',
  'longings': 'h-moths',
  'orsolya-vantreux': 'd-wanderer',
  'brannoch-mourne': 'd-furnace',
  'ysolde-corvane': 'h-orchids',
  'lisandro-selenne': 'h-sea-stars',
  'rhoswen-delmare': 'd-storm-sea',
  'iskra-valen': 'd-lightning',
  'the-weather-between-us': 'd-storm-sea',
  'the-well-beneath-every-floor': 'h-radial-dark',
  'the-weight-of-elsewhere': 'h-star-forms',
  'the-unasked-question': 'h-orchids',
  'clean-light': 'h-golden-star',
  'last-orders': 'd-furnace',
  'the-thin-bowl': 'h-shells',
  'stitch-of-two': 'h-paired-green',
  'the-shared-cup': 'h-red-jelly',
  'speaking-the-leaf': 'h-pigments',
  'the-open-seam': 'h-white-crack',
  'the-founding-of-the-banners': 'd-battle',
  'the-forty-nights-of-mirevast': 'd-deluge',
  'the-well-and-the-bells': 'h-crown-medusa',
  'the-tally-of-1311': 'd-fire-battle',
  'kaias-vesselbook': 'h-white-crack',
  'the-silent-shelf': 'h-ammonites',
  'lantern-pins': 'h-gold-jelly',
  'vesselbooks': 'h-pigments',
  'on-ardour': 'h-orchids',
  'the-banners': 'd-army',
  'on-the-named': 'h-blue-jelly',
  'the-gilt-lance': 'h-golden-star',
  'the-burning-banner': 'd-fire-battle',
  'the-tide-banner': 'd-storm-sea',
  'the-green-mantle': 'h-forest',
  'the-mortar-guard': 'd-tower',
  'the-violet-hour': 'h-moths',
  'the-black-kettle': 'd-furnace',
  'the-house-of-unlit-lamps': 'h-orchids',
};

export const ASPECT_PLATE: Record<string, string> = {
  gleam: 'h-golden-star', gloam: 'h-bats', flame: 'h-red-stars', frost: 'h-frost-crystals', tempest: 'd-storm-land', torpor: 'h-ammonites',
  bone: 'h-shells', brine: 'h-teal-jelly', heft: 'h-sea-stars', hollow: 'h-radial-dark', echo: 'h-ammonites', omen: 'h-siphonophores',
  root: 'h-orchids', rot: 'h-fungi', marrow: 'h-red-jelly', mirror: 'h-paired-green', verity: 'h-white-crack', veil: 'h-nudibranchs',
  seam: 'h-frost-crystals', sunder: 'h-gold-jelly',
};

const ERA_PLATE: Record<string, string> = {
  spill: 'h-golden-star', kilns: 'h-shells', vows: 'h-radiolaria-dark', imperium: 'd-tower', cracking: 'd-fire-battle', mended: 'd-army',
};

/** Traditional pattern worn by each aspect (see art/Patterns). */
export const ASPECT_PATTERN: Record<string, string> = {
  gleam: 'asanoha', gloam: 'same', flame: 'uroko', frost: 'asanoha', tempest: 'yagasuri', torpor: 'ichimatsu', bone: 'kikko',
  brine: 'seigaiha', heft: 'uroko', hollow: 'shippo', echo: 'seigaiha', omen: 'yagasuri', root: 'asanoha', rot: 'same',
  marrow: 'kikko', mirror: 'shippo', verity: 'kikko', veil: 'same', seam: 'ichimatsu', sunder: 'uroko',
};

export function worldOf(c: CollectionId): World {
  return WORLDS[c];
}

/** The colour an entry wears: its first aspect's pigment, else its collection's. */
export function entryColor(e: Entry, aspectColor: (s: string) => string): string {
  if (e.collection === 'aspects') return (e.data.color as string) ?? WORLDS.aspects.color;
  if (e.aspects.length && ['techniques', 'concords', 'characters', 'veins'].includes(e.collection)) return aspectColor(e.aspects[0]);
  return WORLDS[e.collection].color;
}

export function entryIcon(e: Entry): string {
  if (ENTRY_ICON[e.slug]) return ENTRY_ICON[e.slug];
  const k = (e.data.kind as string) ?? (e.data.era as string);
  if (k && KIND_ICON[k]) return KIND_ICON[k];
  return WORLDS[e.collection].icon;
}

export function entryPlate(e: Entry, lookup: (slug: string) => Entry | undefined): PlateDef {
  let key = ENTRY_PLATE[e.slug];
  if (!key && e.collection === 'characters') {
    const home = lookup(e.data.region as string);
    if (home) key = ENTRY_PLATE[home.slug] ?? (home.data.parent ? ENTRY_PLATE[home.data.parent as string] : undefined);
  }
  if (!key && e.collection === 'events') key = ERA_PLATE[e.data.era as string];
  if (!key && e.collection === 'aspects') key = ASPECT_PLATE[e.slug];
  if (!key && e.aspects.length) key = ASPECT_PLATE[e.aspects[0]];
  if (!key) key = WORLDS[e.collection].plate;
  return PLATES[key] ?? PLATES[WORLDS[e.collection].plate];
}

export function plateUrl(p: PlateDef): string {
  return `plates/${p.file}.webp`;
}

/** Letters that have an illuminated initial in public/initials. */
export const INITIALS = new Set('abcdefghiklmnopqrstvwyz'.split(''));

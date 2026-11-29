/**
 * The grammar table: what every aspect does through every Hand.
 * Used by the Grimoire's sentence builder and by the Forge.
 * Each phrase is a precise, minimal working — the "simple sentence".
 */

export const HAND_ORDER = ['kindle', 'loose', 'bend', 'forge', 'ward', 'etch'] as const;
export type HandId = (typeof HAND_ORDER)[number];

export const ASPECT_ORDER = [
  'gleam', 'gloam', 'flame', 'frost', 'tempest', 'torpor', 'bone', 'brine', 'heft', 'hollow',
  'echo', 'omen', 'root', 'rot', 'marrow', 'mirror', 'verity', 'veil', 'seam', 'sunder',
] as const;
export type AspectId = (typeof ASPECT_ORDER)[number];

export const WORKINGS: Record<AspectId, Record<HandId, string>> = {
  gleam: {
    kindle: 'Your eyes and skin take the light in: you see in the dark and shine like a lamp.',
    loose: 'A bead or beam of light thrown from the hand, bright enough to blind or to sear.',
    bend: 'Existing light gathered, aimed and turned, so a candle lights a hall or a room goes dim.',
    forge: 'A lantern of pure Gleam that hangs where it is set and burns without fuel for hours.',
    ward: 'A circle of light that shadow, illusion and the Pale cannot easily cross.',
    etch: 'A light written into a door or stone that wakes when someone hidden passes.',
  },
  gloam: {
    kindle: 'Night held in the body: you see by darkness and your outline blurs into it.',
    loose: 'A cast of shadow that smothers a lamp, a gaze or a voice where it lands.',
    bend: 'Shadows already present lift, lengthen and grip like hands.',
    forge: 'A shadow given edge and weight: a blade, a tether, a closed door.',
    ward: 'A room of true night inside which nothing can be seen from outside.',
    etch: 'A mark that keeps a thing overlooked: a letter no one reads, a chest no one opens.',
  },
  flame: {
    kindle: 'Heat in the blood and the blade: faster strikes, a sword that glows and scorches.',
    loose: 'A bolt or gout of fire, the oldest weapon in the Art.',
    bend: 'An existing fire grows, splits, leaps a gap or bows its head on command.',
    forge: 'A shape of standing fire — a wall, a hound, a ring — that burns until let go.',
    ward: 'A ring of heat no cold can cross; warmth held over a camp through a blizzard.',
    etch: 'A brand that bursts into flame when its condition is met: when touched, when opened, at dawn.',
  },
  frost: {
    kindle: 'Cold in the body: slowed bleeding, steady hands, breath that fogs and does not shake.',
    loose: 'A lance of ice or a breath of killing cold that rimes whatever it strikes.',
    bend: 'Water and moisture already present freeze, crack or shape themselves to ice.',
    forge: 'Lasting ice: a bridge, a blade, a shield that does not melt while held.',
    ward: 'A space that keeps: food, bodies and wounds held unchanged within it.',
    etch: 'A rime-mark that freezes the hand that breaks a seal.',
  },
  tempest: {
    kindle: 'Motion in the limbs: your steps lengthen, your strikes arrive before they are seen.',
    loose: 'A blast of wind or a shove of raw force from a distance.',
    bend: 'Moving things change course: an arrow curves, a gust turns, a falling man drifts.',
    forge: 'A standing whirlwind or a shield of moving air that holds its place.',
    ward: 'A wall of wind around a space that turns missiles and carries off smoke and gas.',
    etch: 'Windscript: words written on air that travel to their reader and speak once.',
  },
  torpor: {
    kindle: 'Stillness in the body: you cannot be moved, knocked down or shaken.',
    loose: 'A thrown stillness that stops a target mid-stride for a heartbeat.',
    bend: 'Moving things halt where they are: arrows hang, a boulder stops falling.',
    forge: 'A fixed point in the air that will hold a weight, a step, a rope.',
    ward: 'A space where everything slows; the setting of a wall before a siege.',
    etch: 'A binding mark on a lock or a limb that holds it fixed until released.',
  },
  bone: {
    kindle: 'Stone in the bones and steel in the blade: harder skin, a sword that will not break.',
    loose: 'A hurled shard of stone or metal, torn from the ground or a wall.',
    bend: 'Earth, stone and metal already present flow, open and reshape.',
    forge: 'A lasting shape of matter raised from nothing: a pillar, a bridge, a spear.',
    ward: 'Walls that rise around you and stand until the working ends.',
    etch: 'A rune in stone that makes it bear any load, or crumble on a word.',
  },
  brine: {
    kindle: 'Fluid in the body governed: bleeding stopped, poison slowed, breath held for an hour.',
    loose: 'A jet of water fine enough to cut stone or broad enough to knock down a door.',
    bend: 'Water, blood or oil already present rises, flows and takes any shape.',
    forge: 'A standing form of water — a serpent, a whip, a bubble of air underwater.',
    ward: 'A dome of water that turns blades and fire and breaks a fall.',
    etch: 'A mark on a cup or a wound that draws out whatever should not be in it.',
  },
  heft: {
    kindle: 'Weight in the body: you are as hard to lift as an anvil and strike like one.',
    loose: 'A thrown weight that pins a target under many times its own mass.',
    bend: 'Things already moving are pulled toward a point; arrows bend, swords are wrenched away.',
    forge: 'A heavy point fixed in space that drags everything nearby toward it.',
    ward: 'A field where everything weighs more; climbers fall, chargers stumble.',
    etch: 'A mark that makes an object impossibly heavy for anyone but its owner.',
  },
  hollow: {
    kindle: 'Distance in the body: blows slide off you as if you were farther away than you look.',
    loose: 'A push of void that shoves everything in its path away.',
    bend: 'Gaps already present widen; a door-crack becomes a passage, a crowd parts.',
    forge: 'A pocket of space larger inside than out, or a void that swallows what falls in.',
    ward: 'A boundary of distance: approach it and it recedes before you.',
    etch: 'A mark on two doors that joins them, however far apart, for those who know the word.',
  },
  echo: {
    kindle: 'The past in the body: your last movement repeats itself an instant after you make it.',
    loose: 'A strike thrown so that it lands again, and again, where it first fell.',
    bend: 'A recent moment pulled back into the present: footprints reappear, a voice replays.',
    forge: 'A lasting image of what happened in a place, walking through it as it did.',
    ward: 'A space that remembers everything said within it until the ward is broken.',
    etch: 'A mark that restores a thing to how it was when the mark was made.',
  },
  omen: {
    kindle: 'A heartbeat of the future: you flinch from the blow before it is thrown.',
    loose: 'A cast that ages what it strikes: iron rusts, fruit rots, bowstrings fray.',
    bend: 'Time hastened for a thing already changing: a wound closes, a candle burns down.',
    forge: 'A vision given form: what is most likely to happen here, shown as light.',
    ward: 'A space where those inside sense danger a breath before it arrives.',
    etch: 'A mark that wakes when the future it describes begins to happen.',
  },
  root: {
    kindle: 'Life in the body: wounds knit as you fight, fatigue falls away.',
    loose: 'A seed of growth thrown into a wound to close it, or into stone to split it.',
    bend: 'Plants already growing reach, twist, bind and climb at your direction.',
    forge: 'A living thing grown at speed: a hedge, a bridge of roots, a healing poultice.',
    ward: 'A grove of vigour where the sick mend and the dying linger.',
    etch: 'A green mark that keeps a field fertile or a body from ageing for a season.',
  },
  rot: {
    kindle: 'Decay governed within: poison burned off, dead flesh shed, disease starved.',
    loose: 'A cast of ruin: rust on a blade, blight on a crop, sickness in a foe.',
    bend: 'Decay already present spreads or halts: a rotten beam gives way, a gangrene stops.',
    forge: 'A lasting shape of decay — a mould that eats metal, a miasma that hangs in a hall.',
    ward: 'A space where nothing lasts: ropes fray, bridges sag, armour flakes.',
    etch: 'A mark that rots its bearer slowly unless a condition is kept: a curse with terms.',
  },
  marrow: {
    kindle: 'The self kindled: strength, speed and endurance past any human measure.',
    loose: 'Your own will thrown as force: a shout that staggers, a stare that halts.',
    bend: 'Your own body reshaped: harder skin, longer reach, sharper eyes, for a time.',
    forge: 'Your blood shaped and hardened outside you into a blade or a binding.',
    ward: 'A boundary of self: inside it, your will cannot be overridden by another.',
    etch: 'A mark in your own flesh that keeps a promise to yourself, and punishes you for breaking it.',
  },
  mirror: {
    kindle: "Another's feeling taken in: you know their fear, their lie, their next move.",
    loose: 'A thrown feeling: calm, dread or longing landed in another like a stone in a pond.',
    bend: 'A working turned back on its caster; a crowd turned toward you.',
    forge: 'A lasting bond between two people that shares their strength or their pain.',
    ward: 'A space where everyone inside feels what everyone else feels.',
    etch: 'A mark that makes its bearer trust whoever drew it. A hanging offence in Aurel.',
  },
  verity: {
    kindle: 'Truth in the eyes: lies show as hairline cracks; illusions thin.',
    loose: 'A spoken truth thrown at a working of Veil to break it.',
    bend: 'A truth drawn out of someone who would rather keep it.',
    forge: 'A sworn word made solid — a promise that can be seen and handled.',
    ward: 'A space where no one can speak a falsehood aloud.',
    etch: 'A contract or curse that wakes at the first lie told under it.',
  },
  veil: {
    kindle: 'Seeming worn: another face, another voice, another height.',
    loose: 'A thrown illusion: a false blow, a sound from the wrong side, a figure that is not there.',
    bend: 'Existing perception steered: a guard looks left, a crowd fails to notice.',
    forge: 'A lasting illusion with weight, warmth and smell.',
    ward: 'A space that appears to be something else, or nothing at all.',
    etch: 'A mark that makes a thing seem other than it is to everyone but the one who knows.',
  },
  seam: {
    kindle: 'Sameness taken in: workings slide off you as if you were not there.',
    loose: 'A thrown closing: a fireball meets it and stops being different from the air.',
    bend: 'Differences already present drawn shut: a wound closes without a scar.',
    forge: 'A lasting patch of the Pale: grey, silent, nameless ground.',
    ward: 'A space where no working can be made and colour slowly drains.',
    etch: 'A mark that, over days, closes a person into calm. The Menders call it mercy.',
  },
  sunder: {
    kindle: 'Separation within: you can be cut and not come apart.',
    loose: 'A thrown cut through what cannot be cut — fire, distance, a Law — that stays cut.',
    bend: 'An existing seam widened; one thing becomes two and stays two.',
    forge: 'A lasting rift in the crust from which raw gold begins to seep.',
    ward: 'A boundary that divides a place into two that cannot reach one another.',
    etch: 'A mark that will, one day, open. No one alive knows how to write it safely.',
  },
};

/** Old Tongue roots for naming workings in the Forge. */
export const ASPECT_ROOT: Record<AspectId, string> = {
  gleam: 'ilun', gloam: 'morv', flame: 'rhu', frost: 'niv', tempest: 'vhor', torpor: 'seth',
  bone: 'umm', brine: 'nym', heft: 'okh', hollow: 'yll', echo: 'hesh', omen: 'aug',
  root: 'verd', rot: 'corr', marrow: 'iss', mirror: 'anë', verity: 'rhen', veil: 'velu',
  seam: 'sel', sunder: 'kai',
};

export const HAND_PARTICLE: Record<HandId, string> = {
  kindle: 'en', loose: 'ka', bend: 'tor', forge: 'mir', ward: 'sela', etch: 'rhe',
};

export const HAND_GLOSS: Record<HandId, string> = {
  kindle: 'within', loose: 'strike', bend: 'turn', forge: 'shape', ward: 'enclose', etch: 'write',
};

/** Nouns for generated technique names. */
export const ASPECT_NOUNS: Record<AspectId, string[]> = {
  gleam: ['Lantern', 'Dawn', 'Halo', 'Beacon', 'Glare'],
  gloam: ['Dusk', 'Shroud', 'Night', 'Umbra', 'Eclipse-Veil'],
  flame: ['Pyre', 'Ember', 'Cinder', 'Hearth', 'Blaze'],
  frost: ['Rime', 'Winter', 'Icefall', 'Hoar', 'White'],
  tempest: ['Gale', 'Squall', 'Horn', 'Whirl', 'Updraft'],
  torpor: ['Keel', 'Anchor', 'Stillstone', 'Lull', 'Stay'],
  bone: ['Mortar', 'Spire', 'Ironroot', 'Cairn', 'Lattice'],
  brine: ['Tide', 'Undertow', 'Saltwater', 'Wellspring', 'Riptide'],
  heft: ['Lodestar', 'Plummet', 'Weight', 'Gravewell', 'Millstone'],
  hollow: ['Gulf', 'Void', 'Farstep', 'Chasm', 'Wide'],
  echo: ['Refrain', 'Afterword', 'Return', 'Recall', 'Second Toll'],
  omen: ['Foretoll', 'Harbinger', 'Morrow', 'Augur', 'Forewind'],
  root: ['Greenwood', 'Bloom', 'Sap', 'Seedfall', 'Bough'],
  rot: ['Mould', 'Rust', 'Blight', 'Fallow', 'Mortsong'],
  marrow: ['Spine', 'Heartblood', 'Sinew', 'Will', 'Ironheart'],
  mirror: ['Reflection', 'Kinship', 'Empathy', 'Double', 'Quicksilver'],
  verity: ['Oath', 'True Name', 'Witness', 'Plainsight', 'Writ'],
  veil: ['Mask', 'Glamour', 'Mirage', 'Foxfire', 'Seeming'],
  seam: ['Suture', 'Stillness', 'Thread', 'Closing', 'Ashen Hem'],
  sunder: ['Cleft', 'Severance', 'Rift', 'Hairline', 'First Cut'],
};

export const HAND_FORMS: Record<HandId, string[]> = {
  kindle: ['Kindled {N}', '{N} Within', 'Heart of {N}', '{N} Mantle'],
  loose: ['{N} Bolt', '{N} Lance', 'Thrown {N}', '{N} Volley'],
  bend: ['{N} Reins', 'Turning {N}', 'The {N} Hand', 'Bent {N}'],
  forge: ['{N} Blade', 'Wrought {N}', '{N} Sentinel', '{N} Pillar'],
  ward: ['{N} Circle', 'Ward of {N}', '{N} Gate', 'House of {N}'],
  etch: ['{N} Sigil', 'Writ of {N}', '{N} Brand', 'Seal of {N}'],
};

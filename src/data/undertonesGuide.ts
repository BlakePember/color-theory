import { OutfitState } from './colors';

export interface NeutralPairComparison {
  id: string;
  role: string;
  warmColorId: string;
  warmNote: string;
  coolColorId: string;
  coolNote: string;
}

export interface UndertoneMatchingPrinciple {
  id: string;
  number: string;
  title: string;
  tag: string;
  verdict: 'do' | 'caution';
  summary: string;
  swatchGroups: {
    label: string;
    colorIds: string[];
    tone: 'warm' | 'cool' | 'mixed' | 'clash';
  }[];
  takeaway: string;
}

export interface SkinUndertoneProfileGuide {
  id: 'warm' | 'cool' | 'neutral';
  title: string;
  hardware: string;
  summary: string;
  bestColorIds: string[];
  avoidNote: string;
}

export interface SelfCheckTest {
  id: string;
  title: string;
  warmCue: string;
  coolCue: string;
  neutralCue: string;
}

export interface UndertonePreset {
  id: string;
  label: string;
  badge: string;
  temperature: 'All-Warm' | 'All-Cool' | 'Warm + Cool';
  caption: string;
  whyItWorks: string;
  outfit: OutfitState;
}

export const NEUTRAL_TEMPERATURE_PAIRS: NeutralPairComparison[] = [
  {
    id: 'light-neutrals',
    role: 'Light Neutrals',
    warmColorId: 'cream',
    warmNote: 'Yellow/gold creaminess softens skin and blends with earth tones',
    coolColorId: 'white',
    coolNote: 'Crisp blue-neutral optic white creates maximum contrast with navy & black',
  },
  {
    id: 'ivory-vs-pearl',
    role: 'Off-Whites & Pale Greys',
    warmColorId: 'ivory',
    warmNote: 'Soft golden-warm ivory feels organic beside camel, tan & olive',
    coolColorId: 'dove-grey',
    coolNote: 'Cool mineral dove grey stays crisp next to charcoal & steel blue',
  },
  {
    id: 'mid-neutrals',
    role: 'Mid Neutrals',
    warmColorId: 'warm-taupe',
    warmNote: 'Brown-tinted taupe bridges khaki, olive, and cognac leathers seamlessly',
    coolColorId: 'slate',
    coolNote: 'Blue-tinted slate anchors cool blues, burgundy, and silver hardware',
  },
  {
    id: 'dark-neutrals',
    role: 'Dark Anchors',
    warmColorId: 'espresso',
    warmNote: 'Rich roasted-brown depth warms up cream, camel, and raw denim',
    coolColorId: 'black',
    coolNote: 'Stark pitch black delivers razor-sharp monochrome & evening contrast',
  },
];

export const UNDERTONE_MATCHING_PRINCIPLES: UndertoneMatchingPrinciple[] = [
  {
    id: 'same-undertone',
    number: '01',
    title: 'Same-Undertone Harmony',
    tag: 'Effortless Cohesion',
    verdict: 'do',
    summary:
      'Pairing warm shades with warm shades—or cool shades with cool shades—locks an outfit together instantly because every garment shares the same underlying pigment bias.',
    swatchGroups: [
      {
        label: 'All-Warm Flow',
        colorIds: ['camel', 'olive', 'cream', 'cognac'],
        tone: 'warm',
      },
      {
        label: 'All-Cool Flow',
        colorIds: ['navy', 'charcoal', 'white', 'slate-blue'],
        tone: 'cool',
      },
    ],
    takeaway:
      'When in doubt, match your shoe leather and watch hardware to the outfit’s temperature: cognac/espresso + gold for warm; black + silver for cool.',
  },
  {
    id: 'intentional-contrast',
    number: '02',
    title: 'Intentional Warm + Cool Contrast',
    tag: 'Dimension & Depth',
    verdict: 'do',
    summary:
      'Mixing temperatures works brilliantly when one side acts as a deep wardrobe anchor (like Raw Indigo denim or Navy) and the opposite temperature delivers a focused focal accent (like Rust, Olive, or Cognac leather).',
    swatchGroups: [
      {
        label: 'Cool Anchor + Warm Pop',
        colorIds: ['indigo-denim', 'alabaster', 'rust', 'cognac'],
        tone: 'mixed',
      },
      {
        label: 'Navy + Warm Earth',
        colorIds: ['navy', 'cream', 'olive', 'espresso'],
        tone: 'mixed',
      },
    ],
    takeaway:
      'Keep the contrast deliberate: a deep cool blue base makes warm rust, terracotta, and tan leather look richer instead of fighting them.',
  },
  {
    id: 'almost-matching-clashes',
    number: '03',
    title: 'Avoiding “Almost-Matching” Clashes',
    tag: 'Subtle Undertone Friction',
    verdict: 'caution',
    summary:
      'The sneakiest color clashes happen when two neutrals sit close in lightness or role yet pull in opposite temperature directions—making one piece look accidentally stained or muddy.',
    swatchGroups: [
      {
        label: 'Stark White next to Yellowish Cream',
        colorIds: ['white', 'cream'],
        tone: 'clash',
      },
      {
        label: 'Cool Slate / Black next to Warm Brown',
        colorIds: ['black', 'chocolate'],
        tone: 'clash',
      },
    ],
    takeaway:
      'Never place Stark White directly against warm Cream without a dark buffer layer—and pair warm browns with Navy, Olive, Stone, or Charcoal rather than stark Pitch Black.',
  },
];

export const SKIN_UNDERTONE_GUIDES: SkinUndertoneProfileGuide[] = [
  {
    id: 'warm',
    title: 'Warm Undertone',
    hardware: 'Gold / Brass Hardware',
    summary:
      'Golden, peachy, or olive undertones come alive in earthy, sun-warmed shades and creamy off-whites rather than stark icy tones.',
    bestColorIds: ['cream', 'ecru', 'camel', 'olive', 'rust', 'french-navy'],
    avoidNote:
      'Stark optic white or icy pastel blues near your face can look harsh—swap white for Cream or Alabaster.',
  },
  {
    id: 'cool',
    title: 'Cool Undertone',
    hardware: 'Silver / Steel Hardware',
    summary:
      'Pink, rosy, or blue-based undertones look sharpest framed by crisp optic white, cool mineral greys, jewel tones, and deep navy or black.',
    bestColorIds: ['white', 'charcoal', 'slate-blue', 'emerald', 'burgundy', 'black'],
    avoidNote:
      'Heavy mustard, yellow-tan, or overly orange browns near the collar can wash out cool skin—anchor near your face with Navy, White, or Charcoal.',
  },
  {
    id: 'neutral',
    title: 'Neutral Undertone',
    hardware: 'Silver or Gold Hardware',
    summary:
      'Balanced warm and cool pigments let you wear almost every shade cleanly—your biggest lever is matching your hair-to-skin contrast level.',
    bestColorIds: ['alabaster', 'warm-taupe', 'sage', 'navy', 'bordeaux', 'charcoal'],
    avoidNote:
      'Focus on value separation: High contrast (dark hair + light skin) shines in Navy + White; Low contrast shines in tonal Sage, Oatmeal, and Taupe.',
  },
];

export const SELF_CHECK_TESTS: SelfCheckTest[] = [
  {
    id: 'vein-test',
    title: '1. Wrist Vein Test',
    warmCue: 'Greenish or olive-tinted veins in daylight',
    coolCue: 'Blue or purple-tinted veins in daylight',
    neutralCue: 'A blue-green mix that is hard to call either way',
  },
  {
    id: 'metal-test',
    title: '2. Silver vs. Gold Test',
    warmCue: 'Gold or brass watches brighten your skin',
    coolCue: 'Silver, steel, or platinum looks sharper & cleaner',
    neutralCue: 'Both brushed steel and gold sit naturally on you',
  },
  {
    id: 'white-cream-test',
    title: '3. Stark White vs. Cream Test',
    warmCue: 'Cream, ivory, or ecru flatters near your jawline',
    coolCue: 'Pure crisp stark white makes your eyes & skin pop',
    neutralCue: 'Both pure white and warm cream look balanced',
  },
];

export const UNDERTONE_PRESETS: UndertonePreset[] = [
  {
    id: 'all-warm-earth',
    label: 'All-Warm Earth Fit',
    badge: 'Warm Harmony',
    temperature: 'All-Warm',
    caption:
      'Camel overshirt over a soft Cream heavyweight tee, Olive chinos, Cognac leather loafers & matching belt, finished with Gold hardware.',
    whyItWorks:
      'Every single piece—from golden Camel and creamy off-white to warm Olive and Cognac leather—shares a unified warm undertone with zero temperature friction.',
    outfit: {
      hasJacket: true,
      jacket: 'camel',
      outerType: 'overshirt',
      hasMidLayer: false,
      midType: 'none',
      top: 'cream',
      baseType: 'tshirt',
      hasBelt: true,
      belt: 'cognac',
      bottoms: 'olive',
      bottomsType: 'chinos',
      shoes: 'cognac',
      shoesType: 'loafers',
      accessories: {
        beltStyle: 'casual-leather',
        beltMetal: 'gold',
        hardwareFinish: 'gold',
        watch: { type: 'leather-strap', strapColor: 'cognac', metal: 'gold' },
      },
    },
  },
  {
    id: 'all-cool-crisp',
    label: 'All-Cool Crisp Fit',
    badge: 'Cool Precision',
    temperature: 'All-Cool',
    caption:
      'Charcoal blazer over a crisp Stark White Oxford shirt, deep Navy tailored trousers, Pitch Black dress shoes & belt, and a Silver steel watch.',
    whyItWorks:
      'Cool Charcoal, blue-based Navy, optic Stark White, Pitch Black leather, and Silver hardware align on the cool side for razor-sharp modern clarity.',
    outfit: {
      hasJacket: true,
      jacket: 'charcoal',
      outerType: 'blazer',
      hasMidLayer: false,
      midType: 'none',
      top: 'white',
      baseType: 'oxford',
      hasBelt: true,
      belt: 'black',
      bottoms: 'navy',
      bottomsType: 'wool-trousers',
      shoes: 'black',
      shoesType: 'dress-shoes',
      accessories: {
        beltStyle: 'dress-leather',
        beltMetal: 'silver',
        hardwareFinish: 'silver',
        watch: { type: 'metal-bracelet', strapColor: 'charcoal', metal: 'silver' },
        pocketSquare: {
          enabled: true,
          color: 'white',
          pattern: 'bordered',
          patternColor: 'navy',
        },
      },
    },
  },
  {
    id: 'balanced-warm-cool',
    label: 'Balanced Warm + Cool Contrast',
    badge: 'Warm–Cool Balance',
    temperature: 'Warm + Cool',
    caption:
      'Warm Rust overshirt layered over an Alabaster tee, anchored by cool Raw Indigo selvedge jeans and Espresso Chelsea boots.',
    whyItWorks:
      'Cool Raw Indigo denim acts as a steady dark foundation that lets warm Rust and Alabaster glow—creating intentional blue-vs-rust complementary depth.',
    outfit: {
      hasJacket: true,
      jacket: 'rust',
      outerType: 'overshirt',
      hasMidLayer: false,
      midType: 'none',
      top: 'alabaster',
      baseType: 'tshirt',
      hasBelt: true,
      belt: 'espresso',
      bottoms: 'indigo-denim',
      bottomsType: 'jeans',
      shoes: 'espresso',
      shoesType: 'chelsea-boots',
      accessories: {
        beltStyle: 'casual-leather',
        beltMetal: 'gold',
        hardwareFinish: 'gold',
        watch: { type: 'leather-strap', strapColor: 'espresso', metal: 'gold' },
      },
    },
  },
];

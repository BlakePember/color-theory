import { OutfitState } from './colors';

export type WatchesFilterId = 'all' | 'styles' | 'sizing' | 'straps-metals';

export const WATCHES_FILTERS: { id: WatchesFilterId; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'styles', label: 'Watch Styles' },
  { id: 'sizing', label: 'Sizing & Proportions' },
  { id: 'straps-metals', label: 'Strap & Metal Pairing' },
];

export type WatchArchetypeId =
  | 'dress'
  | 'dive'
  | 'field'
  | 'chronograph'
  | 'smartwatch';

export interface WatchStyleCard {
  id: WatchArchetypeId;
  name: string;
  formalityBadge: string;
  caseProfile: string;
  signatureTraits: string;
  bestPairings: string;
  strapPairing: string;
  watchOut: string;
}

export const WATCH_STYLE_CARDS: WatchStyleCard[] = [
  {
    id: 'dress',
    name: 'Dress Watch',
    formalityBadge: 'Formal · Tailored',
    caseProfile: 'Slim (7–9mm) · Clean minimalist dial',
    signatureTraits:
      'Thin baton indices or Roman numerals, two or three hands, zero bulky bezel so it glides smoothly beneath a shirt cuff.',
    bestPairings: 'Suits, Business Formal, Cocktail, and Black Tie Optional',
    strapPairing: 'Smooth black or dark brown calfskin / alligator leather',
    watchOut:
      'Skip thick bezels or bright NATO straps—a true dress watch wins through quiet restraint.',
  },
  {
    id: 'dive',
    name: 'Dive Watch',
    formalityBadge: 'Smart Casual · Everyday',
    caseProfile: 'Medium (11–13mm) · Rotating timing bezel',
    signatureTraits:
      'High-contrast dial, luminous markers, screw-down crown, and brushed stainless bracelet for effortless day-to-night versatility.',
    bestPairings:
      'Blazers & chinos, OCBDs, knitwear, dark denim, and modern Business Casual',
    strapPairing: 'Brushed steel bracelet year-round; rubber or NATO for summer/water',
    watchOut:
      'Great with relaxed tailoring, but leave chunky divers at home for strict Black Tie or White Tie.',
  },
  {
    id: 'field',
    name: 'Field Watch',
    formalityBadge: 'Casual · Heritage',
    caseProfile: 'Compact (36–39mm) · Matte brushed case',
    signatureTraits:
      'High-legibility Arabic numerals (often 12/24hr track) and matte anti-glare dial inspired by military utility watches.',
    bestPairings:
      'Overshirts, denim jackets, flannels, chinos, raw denim, and Chelsea/work boots',
    strapPairing: 'Olive/khaki canvas, NATO nylon, or matte saddle/suede leather',
    watchOut:
      'Too utilitarian for formal suiting—keep it anchored to casual, heritage, and weekend layers.',
  },
  {
    id: 'chronograph',
    name: 'Chronograph',
    formalityBadge: 'Smart Casual · Sporty',
    caseProfile: 'Medium (39–42mm) · Dual/tri sub-dials',
    signatureTraits:
      'Stopwatch pushers flanking the crown and balanced sub-dials—a versatile style chameleon across dress codes.',
    bestPairings:
      'Unstructured blazers, suede jackets, polos, chinos, and clean dark denim',
    strapPairing:
      'Dresses up sharply on smooth/perforated rally leather; dresses down on steel',
    watchOut:
      'Watch case thickness (14mm+ automatic chronographs can catch on tight dress shirt cuffs).',
  },
  {
    id: 'smartwatch',
    name: 'Smartwatch',
    formalityBadge: 'Casual · Adaptable',
    caseProfile: 'Modern tech case · Swappable lugs',
    signatureTraits:
      'Everyday health and notification utility—looks exponentially sharper when you swap the default sport band to match your outfit.',
    bestPairings:
      'Everyday casual, travel, modern office & Smart Casual (when paired with leather/metal straps)',
    strapPairing:
      'Swap silicone gym bands for cognac/black leather or brushed stainless steel link straps',
    watchOut:
      'Avoid neon silicone bands with blazers or dress shirts—and keep smartwatches off during Black Tie events.',
  },
];

export interface WristSizeRow {
  id: string;
  wristLabel: string;
  circumference: string;
  idealCase: string;
  maxLugToLug: string;
  visualWidthPct: number;
  note: string;
}

export const WRIST_SIZE_CHART: WristSizeRow[] = [
  {
    id: 'small',
    wristLabel: 'Small Wrist',
    circumference: 'Under 6.5"',
    idealCase: '36 – 38mm',
    maxLugToLug: '≤ 45mm lug-to-lug',
    visualWidthPct: 68,
    note: 'Classic vintage dress sizing and 36–38mm field/dive watches sit flush with refined balance.',
  },
  {
    id: 'average',
    wristLabel: 'Average Wrist',
    circumference: '6.5" – 7.25"',
    idealCase: '38 – 40mm',
    maxLugToLug: '45 – 48mm lug-to-lug',
    visualWidthPct: 82,
    note: 'The golden sweet spot—virtually every classic dress watch, field watch, and mid-size diver works cleanly.',
  },
  {
    id: 'larger',
    wristLabel: 'Larger Wrist',
    circumference: '7.25"+',
    idealCase: '40 – 42mm+',
    maxLugToLug: '48 – 51mm lug-to-lug',
    visualWidthPct: 96,
    note: 'Broader wrists carry 41–42mm dive watches and sporty chronographs effortlessly without looking crowded.',
  },
];

export interface StrapHardwareRule {
  id: string;
  title: string;
  tag: string;
  summary: string;
  examples: string[];
}

export const STRAP_HARDWARE_RULES: StrapHardwareRule[] = [
  {
    id: 'match-leathers',
    title: 'Match Leather Straps to Belt & Shoes',
    tag: 'The Leather Rule',
    summary:
      'Treat a leather watch strap like your belt—keep it in the same color family and formality register as your leather footwear.',
    examples: [
      'Black dress shoes + Black leather belt → Black smooth leather strap',
      'Espresso / Cognac loafers or boots + Brown belt → Dark Brown or Cognac leather strap',
      'Sneakers or canvas footwear → Relax the rule freely with steel bracelets, canvas, or NATO',
    ],
  },
  {
    id: 'match-metals',
    title: 'Align Case & Bracelet Metals',
    tag: 'The Metal Rule',
    summary:
      'Matching your watch case/bracelet finish (Silver/Steel vs. Gold/Brass) to your belt buckle, cufflinks, and eyewear wire pulls the whole outfit together subtly.',
    examples: [
      'Silver / Brushed Steel watch → Silver belt buckle & silver/gunmetal eyewear accents',
      'Warm Gold / Brass watch → Gold/brass buckle & tortoiseshell/gold eyewear frames',
      'Wedding bands are exempt—you never have to match your wedding ring to your watch',
    ],
  },
  {
    id: 'seasonal-straps',
    title: 'Swap Straps by Season & Texture',
    tag: 'Seasonal Rotation',
    summary:
      'Changing a $25 quick-release strap transforms one watch across all four seasons while protecting fine leather from heat and moisture.',
    examples: [
      'Summer heat & humidity: Stainless steel bracelet, olive/navy canvas, or breathable nylon NATO',
      'Fall & winter texture: Matte suede, rich pebble-grain brown leather, or brushed steel',
      'Tailoring & evening: Sleek smooth calfskin or subtle embossed alligator leather',
    ],
  },
];

export interface WatchOutfitPreset {
  id: string;
  title: string;
  watchSummary: string;
  vibeBadge: string;
  rationale: string;
  outfit: OutfitState;
}

export const WATCH_OUTFIT_PRESETS: WatchOutfitPreset[] = [
  {
    id: 'dress-watch-tailoring',
    title: 'Dress Watch & Tailoring',
    watchSummary: 'Black Leather-Strap Dress Watch · Silver Case',
    vibeBadge: 'Business Formal',
    rationale:
      'A slim black smooth-leather dress watch matches the black oxfords and dress belt, while its silver case aligns with the silver buckle inside a tailored navy suit.',
    outfit: {
      hasJacket: true,
      jacket: 'navy',
      outerType: 'suit-jacket',
      hasMidLayer: false,
      midLayer: 'charcoal',
      midType: 'none',
      top: 'white',
      baseType: 'dress-shirt',
      hasBelt: true,
      belt: 'black',
      bottoms: 'navy',
      bottomsType: 'suit-trousers',
      shoes: 'black',
      shoesType: 'dress-shoes',
      fits: { top: 'regular', bottoms: 'regular' },
      trouserBreak: 'quarter',
      fabrics: {
        jacket: 'wool-tweed',
        top: 'cotton',
        bottoms: 'wool-tweed',
        shoes: 'smooth-leather',
      },
      accessories: {
        neckwear: {
          type: 'necktie',
          color: 'burgundy',
          pattern: 'solid',
          patternColor: 'white',
          knot: 'half-windsor',
        },
        beltStyle: 'dress-leather',
        beltMetal: 'silver',
        watch: {
          type: 'leather-strap',
          strapColor: 'black',
          metal: 'silver',
        },
        hardwareFinish: 'silver',
        pocketSquare: {
          enabled: true,
          color: 'white',
          pattern: 'solid',
          patternColor: 'navy',
        },
      },
    },
  },
  {
    id: 'dive-watch-smart-casual',
    title: 'Dive Watch & Smart Casual',
    watchSummary: 'Brushed Steel Bracelet Dive Watch · Silver Hardware',
    vibeBadge: 'Smart Casual',
    rationale:
      'A brushed steel bracelet bridges a structured navy blazer, white OCBD, and stone chinos effortlessly—no leather-strap matching constraint needed with brown suede loafers.',
    outfit: {
      hasJacket: true,
      jacket: 'navy',
      outerType: 'blazer',
      hasMidLayer: false,
      midLayer: 'oatmeal',
      midType: 'none',
      top: 'white',
      baseType: 'oxford',
      hasBelt: true,
      belt: 'chocolate',
      bottoms: 'stone',
      bottomsType: 'chinos',
      shoes: 'chocolate',
      shoesType: 'loafers',
      fits: { top: 'regular', bottoms: 'regular' },
      trouserBreak: 'no-break',
      fabrics: {
        jacket: 'wool-tweed',
        top: 'cotton',
        bottoms: 'cotton',
        shoes: 'suede',
      },
      accessories: {
        beltStyle: 'casual-leather',
        beltMetal: 'silver',
        watch: {
          type: 'metal-bracelet',
          strapColor: 'chocolate',
          metal: 'silver',
        },
        hardwareFinish: 'silver',
      },
    },
  },
  {
    id: 'field-watch-weekend',
    title: 'Field Watch & Weekend Layers',
    watchSummary: 'Olive Canvas Field Watch · Steel Case',
    vibeBadge: 'Casual / Heritage',
    rationale:
      'An olive field canvas strap echoes the olive twill overshirt over a cream tee, raw indigo denim, and dark brown Chelsea boots for grounded weekend cohesion.',
    outfit: {
      hasJacket: true,
      jacket: 'olive',
      outerType: 'overshirt',
      hasMidLayer: false,
      midLayer: 'oatmeal',
      midType: 'none',
      top: 'cream',
      baseType: 'tshirt',
      hasBelt: true,
      belt: 'chocolate',
      bottoms: 'indigo-denim',
      bottomsType: 'jeans',
      shoes: 'chocolate',
      shoesType: 'chelsea-boots',
      fits: { top: 'regular', bottoms: 'regular' },
      trouserBreak: 'quarter',
      fabrics: {
        jacket: 'cotton',
        top: 'cotton',
        bottoms: 'denim',
        shoes: 'smooth-leather',
      },
      accessories: {
        beltStyle: 'casual-leather',
        beltMetal: 'silver',
        watch: {
          type: 'field-canvas',
          strapColor: 'olive',
          metal: 'silver',
        },
        hardwareFinish: 'silver',
      },
    },
  },
];

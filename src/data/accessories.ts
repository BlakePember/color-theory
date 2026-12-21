import { OutfitState, getColor, getColorHsl, getDefaultBeltColor } from './colors';
import { isTailoredTrouser } from './garments';

export type NeckwearType = 'none' | 'necktie' | 'knit-tie' | 'bow-tie' | 'scarf';
export type NeckwearPatternType = 'solid' | 'repp-stripes' | 'micro-dot' | 'plaid';
export type TieKnotType =
  | 'four-in-hand'
  | 'half-windsor'
  | 'full-windsor'
  | 'pratt'
  | 'eldredge';

export type BeltStyleType = 'none' | 'dress-leather' | 'casual-leather' | 'braided';

export type WatchType = 'none' | 'leather-strap' | 'metal-bracelet' | 'field-canvas';

export type MetalFinish = 'silver' | 'gold';

export type PocketSquarePatternType = 'solid' | 'bordered' | 'micro-dot' | 'plaid';

export type HatType =
  | 'none'
  | 'baseball-cap'
  | 'beanie'
  | 'flat-cap'
  | 'fedora'
  | 'panama-hat'
  | 'bucket-hat';

export type EyewearStyle =
  | 'none'
  | 'wayfarer'
  | 'aviator'
  | 'clubmaster'
  | 'round'
  | 'rectangular';

export type EyewearLensMode = 'optical' | 'sunglasses';

export type EyewearLensTint =
  | 'smoke'
  | 'g15-green'
  | 'warm-brown'
  | 'blue-mirror'
  | 'gold-mirror';

export type EyewearFrameFinish =
  | 'matte-black'
  | 'tortoiseshell'
  | 'gold-wire'
  | 'silver-wire'
  | 'gunmetal'
  | 'crystal';

export type SockStyle = 'no-show' | 'ankle' | 'crew' | 'over-the-calf';

export type SockPatternType =
  | 'solid'
  | 'ribbed'
  | 'striped'
  | 'argyle'
  | 'micro-dot';

export type AccessoryFocus =
  | 'neckwear'
  | 'belt'
  | 'watch'
  | 'pocketSquare'
  | 'headwear'
  | 'eyewear'
  | 'socks';

export interface OutfitAccessories {
  neckwear?: {
    type: NeckwearType;
    color: string;
    pattern: NeckwearPatternType;
    patternColor: string;
    knot?: TieKnotType;
  };
  beltStyle?: BeltStyleType;
  beltMetal?: MetalFinish;
  watch?: {
    type: WatchType;
    strapColor: string;
    metal: MetalFinish;
  };
  hardwareFinish?: MetalFinish;
  pocketSquare?: {
    enabled: boolean;
    color: string;
    pattern: PocketSquarePatternType;
    patternColor: string;
  };
  headwear?: {
    type: HatType;
    color: string;
  };
  eyewear?: {
    style: EyewearStyle;
    lensMode: EyewearLensMode;
    frameFinish: EyewearFrameFinish;
    polarized?: boolean;
    lensTint?: EyewearLensTint;
  };
  socks?: {
    style: SockStyle;
    color: string;
    pattern: SockPatternType;
    patternColor: string;
  };
}

export interface ResolvedAccessories {
  neckwear: {
    type: NeckwearType;
    color: string;
    pattern: NeckwearPatternType;
    patternColor: string;
    knot: TieKnotType;
  };
  beltStyle: BeltStyleType;
  beltMetal: MetalFinish;
  watch: {
    type: WatchType;
    strapColor: string;
    metal: MetalFinish;
  };
  hardwareFinish: MetalFinish;
  pocketSquare: {
    enabled: boolean;
    color: string;
    pattern: PocketSquarePatternType;
    patternColor: string;
  };
  headwear: {
    type: HatType;
    color: string;
  };
  eyewear: {
    style: EyewearStyle;
    lensMode: EyewearLensMode;
    frameFinish: EyewearFrameFinish;
    polarized: boolean;
    lensTint: EyewearLensTint;
  };
  socks: {
    style: SockStyle;
    color: string;
    pattern: SockPatternType;
    patternColor: string;
    explicit: boolean;
  };
}

export const NECKWEAR_TYPES: {
  id: NeckwearType;
  label: string;
  shortLabel: string;
  formality: number;
  note: string;
}[] = [
  { id: 'none', label: 'None', shortLabel: 'None', formality: 0, note: 'Open collar' },
  {
    id: 'necktie',
    label: 'Necktie',
    shortLabel: 'Necktie',
    formality: 4.5,
    note: 'Classic silk blade; tailored & business ready',
  },
  {
    id: 'knit-tie',
    label: 'Knit Tie',
    shortLabel: 'Knit Tie',
    formality: 3.4,
    note: 'Square-bottom textured knit; smart-casual hero',
  },
  {
    id: 'bow-tie',
    label: 'Bow Tie',
    shortLabel: 'Bow Tie',
    formality: 4.4,
    note: 'Structured winged knot; sharp evening or ivy flair',
  },
  {
    id: 'scarf',
    label: 'Scarf',
    shortLabel: 'Scarf',
    formality: 2.8,
    note: 'Draped wool/cashmere neck layer; easy 10% accent',
  },
];

export const NECKWEAR_PATTERNS: {
  id: NeckwearPatternType;
  label: string;
  shortLabel: string;
  scale: 'none' | 'micro' | 'medium' | 'bold';
}[] = [
  { id: 'solid', label: 'Solid', shortLabel: 'Solid', scale: 'none' },
  { id: 'repp-stripes', label: 'Repp / Diagonal Stripes', shortLabel: 'Repp Stripe', scale: 'medium' },
  { id: 'micro-dot', label: 'Micro-Dot', shortLabel: 'Micro-Dot', scale: 'micro' },
  { id: 'plaid', label: 'Plaid', shortLabel: 'Plaid', scale: 'bold' },
];

export interface TieKnotMeta {
  id: TieKnotType;
  label: string;
  shortLabel: string;
  sizeTag: string;
  symmetry: 'asymmetric' | 'symmetrical' | 'decorative';
  formality: number;
  note: string;
  bestFor: string;
}

export const TIE_KNOTS: TieKnotMeta[] = [
  {
    id: 'four-in-hand',
    label: 'Four-in-Hand',
    shortLabel: 'Four-in-Hand',
    sizeTag: 'Slim · Asymmetric',
    symmetry: 'asymmetric',
    formality: 3.3,
    note: 'Slim, slightly asymmetrical — versatile everyday staple & ideal for button-downs or knit ties',
    bestFor: 'Oxford button-downs, narrow collars, knit ties & blazers',
  },
  {
    id: 'half-windsor',
    label: 'Half-Windsor',
    shortLabel: 'Half-Windsor',
    sizeTag: 'Medium · Symmetrical',
    symmetry: 'symmetrical',
    formality: 4.2,
    note: 'Medium, symmetrical triangle — balanced workhorse for business & smart-casual tailoring',
    bestFor: 'Standard or semi-spread dress collars, suits & interviews',
  },
  {
    id: 'full-windsor',
    label: 'Full Windsor',
    shortLabel: 'Full Windsor',
    sizeTag: 'Wide · Symmetrical',
    symmetry: 'symmetrical',
    formality: 4.8,
    note: 'Wide, bold, symmetrical triangle — authoritative finish for formal & wide-spread collars',
    bestFor: 'Wide-spread / cutaway dress collars, Black Tie Optional & power suits',
  },
  {
    id: 'pratt',
    label: 'Pratt / Shelby',
    shortLabel: 'Pratt / Shelby',
    sizeTag: 'Medium-Neat · Symmetrical',
    symmetry: 'symmetrical',
    formality: 4.0,
    note: 'Medium-neat, self-releasing — crisp, tidy symmetrical business alternative',
    bestFor: 'Point or semi-spread collars & daily business suiting',
  },
  {
    id: 'eldredge',
    label: 'Eldredge / Trinity',
    shortLabel: 'Eldredge / Trinity',
    sizeTag: 'Decorative · Statement',
    symmetry: 'decorative',
    formality: 2.3,
    note: 'Sculpted multi-layered novelty weave — creative / casual-formal statement only',
    bestFor: 'Creative events & festive smart-casual with solid shirts (avoid conservative business)',
  },
];

export function getTieKnotMeta(knot?: TieKnotType): TieKnotMeta {
  return TIE_KNOTS.find((k) => k.id === knot) ?? TIE_KNOTS[0];
}

export function isValidTieKnot(val: unknown): val is TieKnotType {
  return (
    val === 'four-in-hand' ||
    val === 'half-windsor' ||
    val === 'full-windsor' ||
    val === 'pratt' ||
    val === 'eldredge'
  );
}

export const BELT_STYLES: {
  id: BeltStyleType;
  label: string;
  shortLabel: string;
  formality: number;
  isLeather: boolean;
  note: string;
}[] = [
  { id: 'none', label: 'None', shortLabel: 'None', formality: 0, isLeather: false, note: 'No belt' },
  {
    id: 'dress-leather',
    label: 'Leather Dress Belt',
    shortLabel: 'Dress Belt',
    formality: 4.5,
    isLeather: true,
    note: 'Slim smooth leather & sleek frame buckle',
  },
  {
    id: 'casual-leather',
    label: 'Casual Leather Belt',
    shortLabel: 'Casual Leather',
    formality: 2.8,
    isLeather: true,
    note: 'Full-grain stitched strap for jeans & chinos',
  },
  {
    id: 'braided',
    label: 'Braided Belt',
    shortLabel: 'Braided',
    formality: 2.2,
    isLeather: false,
    note: 'Textured woven strap; relaxes leather rules',
  },
];

export const WATCH_TYPES: {
  id: WatchType;
  label: string;
  shortLabel: string;
  formality: number;
  note: string;
}[] = [
  { id: 'none', label: 'None', shortLabel: 'None', formality: 0, note: 'Bare wrist' },
  {
    id: 'leather-strap',
    label: 'Leather-Strap Watch',
    shortLabel: 'Leather Watch',
    formality: 4.0,
    note: 'Classic dress or everyday leather strap (align with belt & shoes)',
  },
  {
    id: 'metal-bracelet',
    label: 'Metal Bracelet Watch',
    shortLabel: 'Metal Watch',
    formality: 3.7,
    note: 'Versatile steel or gold link bracelet (align metal with buckle)',
  },
  {
    id: 'field-canvas',
    label: 'Field / Canvas Watch',
    shortLabel: 'Field Watch',
    formality: 2.0,
    note: 'Rugged woven NATO/canvas strap for casual looks',
  },
];

export const POCKET_SQUARE_PATTERNS: {
  id: PocketSquarePatternType;
  label: string;
  shortLabel: string;
}[] = [
  { id: 'solid', label: 'Solid', shortLabel: 'Solid' },
  { id: 'bordered', label: 'Contrast Border', shortLabel: 'Bordered' },
  { id: 'micro-dot', label: 'Micro-Dot', shortLabel: 'Micro-Dot' },
  { id: 'plaid', label: 'Plaid', shortLabel: 'Plaid' },
];

export const HAT_TYPES: {
  id: HatType;
  label: string;
  shortLabel: string;
  formality: number;
  season: 'all' | 'warm' | 'cool';
  note: string;
}[] = [
  { id: 'none', label: 'None', shortLabel: 'None', formality: 0, season: 'all', note: 'No headwear' },
  {
    id: 'baseball-cap',
    label: 'Baseball Cap / Dad Hat',
    shortLabel: 'Baseball Cap',
    formality: 1.3,
    season: 'all',
    note: 'Curved-brim cotton twill cap; off-duty casual & athleisure',
  },
  {
    id: 'beanie',
    label: 'Beanie / Knit Watch Cap',
    shortLabel: 'Beanie',
    formality: 1.5,
    season: 'cool',
    note: 'Ribbed folded wool watch cap; cold-weather sweaters & overcoats',
  },
  {
    id: 'flat-cap',
    label: 'Flat Cap / Newsboy',
    shortLabel: 'Flat Cap',
    formality: 2.9,
    season: 'cool',
    note: 'Structured tweed/wool ivy cap; smart-casual & heritage coats',
  },
  {
    id: 'fedora',
    label: 'Fedora / Wide-Brim Felt',
    shortLabel: 'Fedora',
    formality: 3.9,
    season: 'cool',
    note: 'Pinched felt crown & grosgrain ribbon; elevated tailoring & coats',
  },
  {
    id: 'panama-hat',
    label: 'Panama / Straw Hat',
    shortLabel: 'Panama Hat',
    formality: 2.7,
    season: 'warm',
    note: 'Woven straw brim & contrast hatband; summer linen & resort looks',
  },
  {
    id: 'bucket-hat',
    label: 'Bucket Hat',
    shortLabel: 'Bucket Hat',
    formality: 1.4,
    season: 'warm',
    note: 'Sloped downward brim canvas; relaxed streetwear & summer casual',
  },
];

export const HAT_COLOR_PRESETS: string[] = [
  'navy',
  'black',
  'charcoal',
  'heather-gray',
  'cream',
  'oatmeal',
  'stone',
  'warm-taupe',
  'khaki',
  'camel',
  'walnut',
  'chocolate',
  'olive',
  'forest-green',
  'sage',
  'burgundy',
  'rust',
  'slate-blue',
];

export function getHatMeta(type: HatType) {
  return HAT_TYPES.find((h) => h.id === type) ?? HAT_TYPES[0];
}

export function getDefaultHatColor(type: HatType): string {
  switch (type) {
    case 'panama-hat':
      return 'cream';
    case 'fedora':
      return 'charcoal';
    case 'flat-cap':
      return 'warm-taupe';
    case 'beanie':
      return 'charcoal';
    case 'bucket-hat':
      return 'olive';
    case 'baseball-cap':
      return 'navy';
    default:
      return 'navy';
  }
}

export interface EyewearStyleMeta {
  id: EyewearStyle;
  label: string;
  shortLabel: string;
  formality: number;
  faceShapeHint: string;
  note: string;
}

export const EYEWEAR_STYLES: EyewearStyleMeta[] = [
  {
    id: 'none',
    label: 'None',
    shortLabel: 'None',
    formality: 0,
    faceShapeHint: 'Bare face',
    note: 'No eyewear',
  },
  {
    id: 'wayfarer',
    label: 'Wayfarer / Classic Square',
    shortLabel: 'Wayfarer',
    formality: 2.8,
    faceShapeHint: 'Adds structure to round & oval faces',
    note: 'Iconic balanced trapezoid silhouette; universal everyday classic',
  },
  {
    id: 'aviator',
    label: 'Aviator',
    shortLabel: 'Aviator',
    formality: 2.3,
    faceShapeHint: 'Softens square & angular jaws',
    note: 'Slim double-bridge metal teardrop; casual & warm-weather staple',
  },
  {
    id: 'clubmaster',
    label: 'Clubmaster / Browline',
    shortLabel: 'Clubmaster',
    formality: 3.4,
    faceShapeHint: 'Balances oval, round & diamond faces',
    note: 'Sculpted brow cap over slim metal lower rim; vintage smart-casual',
  },
  {
    id: 'round',
    label: 'Round / Panto',
    shortLabel: 'Round / Panto',
    formality: 3.3,
    faceShapeHint: 'Softens strong square & rectangular jaws',
    note: 'Keyhole-bridge rounded rims; editorial intellectual & tailored charm',
  },
  {
    id: 'rectangular',
    label: 'Rectangular Optical',
    shortLabel: 'Rectangular',
    formality: 3.8,
    faceShapeHint: 'Sharpens round & softer features',
    note: 'Low-profile clean angles; crisp business & boardroom optical frame',
  },
];

export const EYEWEAR_LENS_MODES: {
  id: EyewearLensMode;
  label: string;
  shortLabel: string;
  note: string;
}[] = [
  {
    id: 'optical',
    label: 'Clear Optical',
    shortLabel: 'Optical',
    note: 'Transparent lenses — reveals eye color cleanly indoors & in formalwear',
  },
  {
    id: 'sunglasses',
    label: 'Sunglasses (Tinted)',
    shortLabel: 'Sunglasses',
    note: 'Smoked UV tint — sharp daytime polish (remove for indoor Black/White Tie)',
  },
];

export interface EyewearLensTintMeta {
  id: EyewearLensTint;
  label: string;
  shortLabel: string;
  baseHex: string;
  midHex: string;
  highlightHex: string;
  isMirror: boolean;
  note: string;
}

export const EYEWEAR_LENS_TINTS: EyewearLensTintMeta[] = [
  {
    id: 'smoke',
    label: 'Classic Smoke / Dark Gray',
    shortLabel: 'Smoke Gray',
    baseHex: '#1D2126',
    midHex: '#353C44',
    highlightHex: '#7A8694',
    isMirror: false,
    note: 'Neutral true-color tint — sharpest match for tailoring, black & cool palettes',
  },
  {
    id: 'g15-green',
    label: 'G-15 Green',
    shortLabel: 'G-15 Green',
    baseHex: '#1E3027',
    midHex: '#314D3E',
    highlightHex: '#749883',
    isMirror: false,
    note: 'Heritage military aviation tint — timeless with blazers, olive, khaki & gold wire',
  },
  {
    id: 'warm-brown',
    label: 'Warm Brown / Amber',
    shortLabel: 'Warm Brown',
    baseHex: '#3D2716',
    midHex: '#694426',
    highlightHex: '#B6814E',
    isMirror: false,
    note: 'Contrast-boosting warm tint — flatters tortoiseshell frames & earth-tone looks',
  },
  {
    id: 'blue-mirror',
    label: 'Blue Mirror (Polarized)',
    shortLabel: 'Blue Mirror',
    baseHex: '#153F66',
    midHex: '#2C7DB8',
    highlightHex: '#84D2F6',
    isMirror: true,
    note: 'High-flash reflective polarized mirror — built for beach, water & casual summer fits',
  },
  {
    id: 'gold-mirror',
    label: 'Gold / Bronze Mirror (Polarized)',
    shortLabel: 'Gold Mirror',
    baseHex: '#613B12',
    midHex: '#B9822F',
    highlightHex: '#F3D27D',
    isMirror: true,
    note: 'Warm reflective polarized mirror — bold outdoor & resort statement (avoid formal suits)',
  },
];

export function isValidEyewearLensTint(val: unknown): val is EyewearLensTint {
  return (
    val === 'smoke' ||
    val === 'g15-green' ||
    val === 'warm-brown' ||
    val === 'blue-mirror' ||
    val === 'gold-mirror'
  );
}

export function getEyewearLensTintMeta(tint?: EyewearLensTint): EyewearLensTintMeta {
  return EYEWEAR_LENS_TINTS.find((t) => t.id === tint) ?? EYEWEAR_LENS_TINTS[0];
}

export interface SockStyleMeta {
  id: SockStyle;
  label: string;
  shortLabel: string;
  formality: number;
  note: string;
}

export const SOCK_STYLES: SockStyleMeta[] = [
  {
    id: 'no-show',
    label: 'No-Show / Invisible',
    shortLabel: 'No-Show',
    formality: 2.0,
    note: 'Hidden below shoe collar — clean bare-ankle finish for loafers, boat shoes & shorts',
  },
  {
    id: 'ankle',
    label: 'Ankle',
    shortLabel: 'Ankle',
    formality: 1.6,
    note: 'Low athletic/casual cut peeking cleanly at the ankle bone for sneakers & shorts',
  },
  {
    id: 'crew',
    label: 'Crew / Mid-Calf',
    shortLabel: 'Crew',
    formality: 2.8,
    note: 'Versatile everyday mid-calf length bridging trousers, chinos & casual sneakers',
  },
  {
    id: 'over-the-calf',
    label: 'Over-the-Calf Dress Socks',
    shortLabel: 'Over-the-Calf',
    formality: 4.6,
    note: 'Tailoring gold standard — stays up cleanly under dress trousers so skin never shows',
  },
];

export const SOCK_PATTERNS: {
  id: SockPatternType;
  label: string;
  shortLabel: string;
}[] = [
  { id: 'solid', label: 'Solid', shortLabel: 'Solid' },
  { id: 'ribbed', label: 'Ribbed', shortLabel: 'Ribbed' },
  { id: 'striped', label: 'Striped', shortLabel: 'Striped' },
  { id: 'argyle', label: 'Argyle', shortLabel: 'Argyle' },
  { id: 'micro-dot', label: 'Micro-Dot', shortLabel: 'Micro-Dot' },
];

export const SOCK_COLOR_PRESETS: string[] = [
  'navy',
  'charcoal',
  'black',
  'heather-gray',
  'white',
  'cream',
  'oatmeal',
  'stone',
  'khaki',
  'chocolate',
  'espresso',
  'olive',
  'forest-green',
  'burgundy',
  'rust',
  'mustard',
  'slate-blue',
  'teal',
  'plum',
];

export function isValidSockStyle(val: unknown): val is SockStyle {
  return (
    val === 'no-show' ||
    val === 'ankle' ||
    val === 'crew' ||
    val === 'over-the-calf'
  );
}

export function isValidSockPattern(val: unknown): val is SockPatternType {
  return (
    val === 'solid' ||
    val === 'ribbed' ||
    val === 'striped' ||
    val === 'argyle' ||
    val === 'micro-dot'
  );
}

export function getSockStyleMeta(style?: SockStyle): SockStyleMeta {
  return SOCK_STYLES.find((s) => s.id === style) ?? SOCK_STYLES[0];
}

export function getSockPatternMeta(pattern?: SockPatternType) {
  return SOCK_PATTERNS.find((p) => p.id === pattern) ?? SOCK_PATTERNS[0];
}

export function getDefaultSockPatternColor(primaryId: string): string {
  const c = getColor(primaryId);
  if (primaryId === 'white' || primaryId === 'cream') return 'navy';
  if (primaryId === 'navy') return 'burgundy';
  if (primaryId === 'charcoal' || primaryId === 'black') return 'heather-gray';
  if (c.value <= 42) return 'cream';
  return 'navy';
}

export interface EyewearFrameFinishMeta {
  id: EyewearFrameFinish;
  label: string;
  shortLabel: string;
  hex: string;
  accentHex?: string;
  strokeHex: string;
  undertone: 'warm' | 'cool' | 'neutral';
  metalFinish: MetalFinish | null;
  note: string;
}

export const EYEWEAR_FRAME_FINISHES: EyewearFrameFinishMeta[] = [
  {
    id: 'matte-black',
    label: 'Matte Black',
    shortLabel: 'Matte Black',
    hex: '#1E1E20',
    strokeHex: '#0D0D0F',
    undertone: 'cool',
    metalFinish: null,
    note: 'Crisp high-contrast graphic anchor; ideal for cool & high-contrast looks',
  },
  {
    id: 'tortoiseshell',
    label: 'Tortoiseshell',
    shortLabel: 'Tortoiseshell',
    hex: '#6B3D1F',
    accentHex: '#C27D38',
    strokeHex: '#3B200E',
    undertone: 'warm',
    metalFinish: null,
    note: 'Warm amber-brown mottling; flatters warm skin & earth-tone palettes',
  },
  {
    id: 'gold-wire',
    label: 'Gold Wire',
    shortLabel: 'Gold Wire',
    hex: '#CCA656',
    strokeHex: '#84672A',
    undertone: 'warm',
    metalFinish: 'gold',
    note: 'Refined warm metallic wire; pair with Gold / Brass watch & belt hardware',
  },
  {
    id: 'silver-wire',
    label: 'Silver Wire',
    shortLabel: 'Silver Wire',
    hex: '#C4C8CE',
    strokeHex: '#6F757D',
    undertone: 'cool',
    metalFinish: 'silver',
    note: 'Cool architectural steel finish; pair with Silver / Steel hardware',
  },
  {
    id: 'gunmetal',
    label: 'Gunmetal',
    shortLabel: 'Gunmetal',
    hex: '#555A62',
    strokeHex: '#2F3238',
    undertone: 'cool',
    metalFinish: 'silver',
    note: 'Understated dark brushed metal; harmonizes smoothly with Silver / Steel',
  },
  {
    id: 'crystal',
    label: 'Clear / Crystal Acetate',
    shortLabel: 'Crystal',
    hex: '#E9ECEF',
    accentHex: '#FFFFFF',
    strokeHex: '#9FA6AE',
    undertone: 'neutral',
    metalFinish: null,
    note: 'Translucent modern acetate; keeps focus on your eyes & wardrobe colors',
  },
];

export function isValidEyewearStyle(val: unknown): val is EyewearStyle {
  return (
    val === 'none' ||
    val === 'wayfarer' ||
    val === 'aviator' ||
    val === 'clubmaster' ||
    val === 'round' ||
    val === 'rectangular'
  );
}

export function isValidEyewearLensMode(val: unknown): val is EyewearLensMode {
  return val === 'optical' || val === 'sunglasses';
}

export function isValidEyewearFrameFinish(val: unknown): val is EyewearFrameFinish {
  return (
    val === 'matte-black' ||
    val === 'tortoiseshell' ||
    val === 'gold-wire' ||
    val === 'silver-wire' ||
    val === 'gunmetal' ||
    val === 'crystal'
  );
}

export function getEyewearStyleMeta(style: EyewearStyle): EyewearStyleMeta {
  return EYEWEAR_STYLES.find((s) => s.id === style) ?? EYEWEAR_STYLES[0];
}

export function getEyewearFrameMeta(finish: EyewearFrameFinish): EyewearFrameFinishMeta {
  return (
    EYEWEAR_FRAME_FINISHES.find((f) => f.id === finish) ?? EYEWEAR_FRAME_FINISHES[0]
  );
}

export function getDefaultEyewearFrame(
  style: EyewearStyle,
  hardwareFinish: MetalFinish = 'silver'
): EyewearFrameFinish {
  switch (style) {
    case 'aviator':
      return hardwareFinish === 'gold' ? 'gold-wire' : 'silver-wire';
    case 'clubmaster':
    case 'round':
      return 'tortoiseshell';
    case 'rectangular':
      return 'matte-black';
    case 'wayfarer':
    default:
      return 'matte-black';
  }
}

export function getDefaultEyewearLens(style: EyewearStyle): EyewearLensMode {
  switch (style) {
    case 'aviator':
    case 'wayfarer':
      return 'sunglasses';
    case 'rectangular':
    case 'round':
    case 'clubmaster':
    default:
      return 'optical';
  }
}

/**
 * Returns the effective metal tone introduced by eyewear (wire frames or
 * Clubmaster lower metal rim/bridge), or null if purely non-metallic acetate.
 */
export function getEffectiveEyewearMetal(
  style: EyewearStyle,
  frameFinish: EyewearFrameFinish
): MetalFinish | null {
  if (style === 'none') return null;
  const meta = getEyewearFrameMeta(frameFinish);
  if (meta.metalFinish) return meta.metalFinish;
  if (style === 'clubmaster') {
    return frameFinish === 'tortoiseshell' ? 'gold' : 'silver';
  }
  return null;
}

export const METAL_FINISHES: {
  id: MetalFinish;
  label: string;
  shortLabel: string;
  hex: string;
  strokeHex: string;
}[] = [
  {
    id: 'silver',
    label: 'Silver / Steel',
    shortLabel: 'Silver',
    hex: '#C4C8CE',
    strokeHex: '#6F757D',
  },
  {
    id: 'gold',
    label: 'Gold / Brass',
    shortLabel: 'Gold',
    hex: '#CCA656',
    strokeHex: '#84672A',
  },
];

/** Curated leather & webbing tones surfaced for Belt & Leather Watch Strap */
export const BELT_TONE_PRESETS: { id: string; label: string }[] = [
  { id: 'black', label: 'Black' },
  { id: 'chocolate', label: 'Dark Brown' },
  { id: 'walnut', label: 'Walnut Suede' },
  { id: 'cognac', label: 'Cognac / Tan' },
  { id: 'camel', label: 'Suede Tan' },
  { id: 'burgundy', label: 'Oxblood' },
  { id: 'navy', label: 'Navy' },
  { id: 'olive', label: 'Olive' },
  { id: 'stone', label: 'Stone' },
  { id: 'warm-taupe', label: 'Warm Taupe' },
];

export const WATCH_STRAP_LEATHER_PRESETS: { id: string; label: string }[] = [
  { id: 'black', label: 'Black' },
  { id: 'chocolate', label: 'Dark Brown' },
  { id: 'walnut', label: 'Walnut' },
  { id: 'cognac', label: 'Cognac / Tan' },
  { id: 'burgundy', label: 'Oxblood' },
  { id: 'navy', label: 'Navy' },
];

export const WATCH_STRAP_FIELD_PRESETS: { id: string; label: string }[] = [
  { id: 'olive', label: 'Olive' },
  { id: 'navy', label: 'Navy' },
  { id: 'khaki', label: 'Khaki' },
  { id: 'charcoal', label: 'Charcoal' },
  { id: 'black', label: 'Black' },
  { id: 'burgundy', label: 'Burgundy' },
];

export const NECKWEAR_COLOR_PRESETS: string[] = [
  'burgundy',
  'navy',
  'forest-green',
  'teal',
  'charcoal',
  'black',
  'rust',
  'terracotta',
  'camel',
  'chocolate',
  'plum',
  'mauve',
  'olive',
  'slate-blue',
  'french-blue',
  'mustard',
  'cream',
  'heather-gray',
  'dusty-rose',
];

export const POCKET_SQUARE_COLOR_PRESETS: string[] = [
  'white',
  'cream',
  'sky-blue',
  'burgundy',
  'navy',
  'teal',
  'rust',
  'terracotta',
  'faded-coral',
  'camel',
  'forest-green',
  'sage',
  'mustard',
  'dusty-rose',
  'mauve',
  'plum',
  'charcoal',
];

export function getMetalMeta(finish: MetalFinish) {
  return METAL_FINISHES.find((m) => m.id === finish) ?? METAL_FINISHES[0];
}

export function getNeckwearMeta(type: NeckwearType) {
  return NECKWEAR_TYPES.find((n) => n.id === type) ?? NECKWEAR_TYPES[0];
}

export function getNeckwearPatternMeta(pattern: NeckwearPatternType) {
  return NECKWEAR_PATTERNS.find((p) => p.id === pattern) ?? NECKWEAR_PATTERNS[0];
}

export function getBeltStyleMeta(style: BeltStyleType) {
  return BELT_STYLES.find((b) => b.id === style) ?? BELT_STYLES[0];
}

export function getWatchMeta(type: WatchType) {
  return WATCH_TYPES.find((w) => w.id === type) ?? WATCH_TYPES[0];
}

export function getDefaultNeckwearPatternColor(primaryId: string): string {
  const c = getColor(primaryId);
  if (primaryId === 'navy' || primaryId === 'forest-green') return 'burgundy';
  if (primaryId === 'burgundy') return 'navy';
  if (primaryId === 'charcoal' || primaryId === 'black') return 'white';
  if (c.value <= 45) return c.undertone === 'warm' ? 'cream' : 'white';
  return 'navy';
}

export function getDefaultPocketSquarePatternColor(primaryId: string): string {
  if (primaryId === 'white' || primaryId === 'cream') return 'navy';
  return 'white';
}

export type LeatherFamily = 'black' | 'dark-brown' | 'tan-cognac' | 'oxblood' | 'non-leather';

export function getLeatherFamily(colorId: string): LeatherFamily {
  if (
    colorId === 'black' ||
    colorId === 'ebony' ||
    colorId === 'raven' ||
    colorId === 'charcoal' ||
    colorId === 'pitch-black-denim'
  ) {
    return 'black';
  }
  if (
    colorId === 'chocolate' ||
    colorId === 'espresso' ||
    colorId === 'cigar-brown' ||
    colorId === 'coffee' ||
    colorId === 'umber' ||
    colorId === 'walnut' ||
    colorId === 'chestnut' ||
    colorId === 'tobacco' ||
    colorId === 'espresso-denim'
  ) {
    return 'dark-brown';
  }
  if (
    colorId === 'cognac' ||
    colorId === 'camel' ||
    colorId === 'tan' ||
    colorId === 'caramel' ||
    colorId === 'fawn' ||
    colorId === 'cinnamon' ||
    colorId === 'copper' ||
    colorId === 'nutmeg' ||
    colorId === 'bronze' ||
    colorId === 'rust' ||
    colorId === 'burnt-sienna'
  ) {
    return 'tan-cognac';
  }
  if (
    colorId === 'burgundy' ||
    colorId === 'oxblood' ||
    colorId === 'bordeaux' ||
    colorId === 'claret' ||
    colorId === 'maroon' ||
    colorId === 'wine' ||
    colorId === 'mahogany' ||
    colorId === 'auburn'
  ) {
    return 'oxblood';
  }
  // Dynamically infer leather family for custom hex shades
  if (colorId.startsWith('#')) {
    const c = getColor(colorId);
    const hsl = getColorHsl(c);
    if (hsl.s <= 14 && hsl.l <= 26) return 'black';
    if (c.hueFamily === 'brown-tan' || c.hueFamily === 'orange-rust') {
      if (hsl.l <= 35) return 'dark-brown';
      if (hsl.l <= 62 && hsl.s <= 60) return 'tan-cognac';
    }
    if (c.hueFamily === 'red-burgundy' && hsl.l <= 34) return 'oxblood';
  }
  return 'non-leather';
}

export function resolveAccessories(outfit: OutfitState): ResolvedAccessories {
  const raw = outfit.accessories;
  const beltColorId = outfit.belt ?? getDefaultBeltColor(outfit);
  const beltColor = getColor(beltColorId);

  const inferredHardware: MetalFinish =
    raw?.hardwareFinish ??
    (beltColor.undertone === 'warm' ? 'gold' : 'silver');

  const beltStyle: BeltStyleType = outfit.hasBelt
    ? raw?.beltStyle && raw.beltStyle !== 'none'
      ? raw.beltStyle
      : (outfit.bottomsType && isTailoredTrouser(outfit.bottomsType)) ||
        outfit.shoesType === 'dress-shoes'
      ? 'dress-leather'
      : 'casual-leather'
    : 'none';

  const beltMetal: MetalFinish = raw?.beltMetal ?? inferredHardware;

  const neckRaw = raw?.neckwear;
  const neckType: NeckwearType = neckRaw?.type ?? 'none';
  const neckColor = neckRaw?.color ?? 'burgundy';
  const neckPattern = neckRaw?.pattern ?? 'solid';
  const neckPatternColor =
    neckRaw?.patternColor && neckRaw.patternColor !== neckColor
      ? neckRaw.patternColor
      : getDefaultNeckwearPatternColor(neckColor);
  const inferredDefaultKnot: TieKnotType =
    neckType === 'knit-tie'
      ? 'four-in-hand'
      : outfit.outerType === 'suit-jacket' || outfit.outerType === 'double-breasted'
      ? 'half-windsor'
      : 'four-in-hand';
  const neckKnot: TieKnotType = isValidTieKnot(neckRaw?.knot)
    ? neckRaw.knot
    : inferredDefaultKnot;

  const watchRaw = raw?.watch;
  const watchType: WatchType = watchRaw?.type ?? 'none';
  const watchStrapColor =
    watchRaw?.strapColor ??
    (watchType === 'field-canvas' ? 'olive' : beltColorId);
  const watchMetal: MetalFinish = watchRaw?.metal ?? inferredHardware;

  const psRaw = raw?.pocketSquare;
  const psColor = psRaw?.color ?? 'white';
  const psPattern = psRaw?.pattern ?? 'bordered';
  const psPatternColor =
    psRaw?.patternColor && psRaw.patternColor !== psColor
      ? psRaw.patternColor
      : getDefaultPocketSquarePatternColor(psColor);

  const hatRaw = raw?.headwear;
  const hatType: HatType = hatRaw?.type ?? 'none';
  const hatColor = hatRaw?.color ?? getDefaultHatColor(hatType);

  const ewRaw = raw?.eyewear;
  const ewStyle: EyewearStyle = isValidEyewearStyle(ewRaw?.style)
    ? ewRaw.style
    : 'none';
  const ewLens: EyewearLensMode = isValidEyewearLensMode(ewRaw?.lensMode)
    ? ewRaw.lensMode
    : getDefaultEyewearLens(ewStyle);
  const ewFrame: EyewearFrameFinish = isValidEyewearFrameFinish(ewRaw?.frameFinish)
    ? ewRaw.frameFinish
    : getDefaultEyewearFrame(ewStyle, inferredHardware);
  const ewDefaultTint: EyewearLensTint =
    ewFrame === 'tortoiseshell' || ewFrame === 'gold-wire' ? 'warm-brown' : 'smoke';
  const ewTint: EyewearLensTint = isValidEyewearLensTint(ewRaw?.lensTint)
    ? ewRaw.lensTint
    : ewDefaultTint;
  const ewPolarized =
    ewTint === 'blue-mirror' || ewTint === 'gold-mirror'
      ? true
      : Boolean(ewRaw?.polarized);

  const socksRaw = raw?.socks;
  const socksExplicit = Boolean(socksRaw && isValidSockStyle(socksRaw.style));
  const sockStyle: SockStyle =
    socksRaw && isValidSockStyle(socksRaw.style) ? socksRaw.style : 'no-show';
  const sockColor = socksRaw?.color ?? outfit.bottoms ?? 'navy';
  const sockPattern: SockPatternType = isValidSockPattern(socksRaw?.pattern)
    ? socksRaw.pattern
    : sockStyle === 'over-the-calf'
    ? 'ribbed'
    : 'solid';
  const sockPatternColor =
    socksRaw?.patternColor && socksRaw.patternColor !== sockColor
      ? socksRaw.patternColor
      : getDefaultSockPatternColor(sockColor);

  return {
    neckwear: {
      type: neckType,
      color: neckColor,
      pattern: neckPattern,
      patternColor: neckPatternColor,
      knot: neckKnot,
    },
    beltStyle,
    beltMetal,
    watch: {
      type: watchType,
      strapColor: watchStrapColor,
      metal: watchMetal,
    },
    hardwareFinish: inferredHardware,
    pocketSquare: {
      enabled: Boolean(psRaw?.enabled),
      color: psColor,
      pattern: psPattern,
      patternColor: psPatternColor,
    },
    headwear: {
      type: hatType,
      color: hatColor,
    },
    eyewear: {
      style: ewStyle,
      lensMode: ewLens,
      frameFinish: ewFrame,
      polarized: ewPolarized,
      lensTint: ewTint,
    },
    socks: {
      style: sockStyle,
      color: sockColor,
      pattern: sockPattern,
      patternColor: sockPatternColor,
      explicit: socksExplicit,
    },
  };
}

export function countActiveAccessories(outfit: OutfitState): number {
  const acc = resolveAccessories(outfit);
  let count = 0;
  if (acc.neckwear.type !== 'none') count++;
  if (acc.beltStyle !== 'none') count++;
  if (acc.watch.type !== 'none') count++;
  if (acc.pocketSquare.enabled) count++;
  if (acc.headwear.type !== 'none') count++;
  if (acc.eyewear.style !== 'none') count++;
  if (acc.socks.style !== 'no-show') count++;
  return count;
}

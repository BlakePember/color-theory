import { getColor } from './colors';

export type PatternSlot = 'jacket' | 'midLayer' | 'top' | 'bottoms';

export type GarmentPatternType =
  | 'solid'
  | 'vertical-stripes'
  | 'horizontal-stripes'
  | 'plaid'
  | 'gingham'
  | 'herringbone'
  | 'micro-dot'
  | 'tropical-floral';

export type PatternScale = 'none' | 'micro' | 'medium' | 'bold';

export interface SlotPattern {
  type: GarmentPatternType;
  color: string; // secondary pattern color ID
}

export interface PatternMeta {
  id: GarmentPatternType;
  label: string;
  shortLabel: string;
  scale: PatternScale;
  /** Formality scale 1 (casual) to 5 (formal tailored) */
  formality: number;
  formalityLabel: string;
  note: string;
}

export const PATTERN_SLOTS: PatternSlot[] = [
  'jacket',
  'midLayer',
  'top',
  'bottoms',
];

export const GARMENT_PATTERNS: PatternMeta[] = [
  {
    id: 'solid',
    label: 'Solid',
    shortLabel: 'Solid',
    scale: 'none',
    formality: 3.0,
    formalityLabel: 'Versatile',
    note: 'Clean uninterrupted base; anchors patterned pieces effortlessly',
  },
  {
    id: 'vertical-stripes',
    label: 'Vertical Stripes',
    shortLabel: 'Vert. Stripe',
    scale: 'medium',
    formality: 3.8,
    formalityLabel: 'Smart Casual – Formal',
    note: 'Classic oxford university stripes & chalk-stripe tailoring; elongates silhouette',
  },
  {
    id: 'horizontal-stripes',
    label: 'Horizontal Stripes',
    shortLabel: 'Horiz. Stripe',
    scale: 'bold',
    formality: 2.0,
    formalityLabel: 'Casual',
    note: 'Breton tees & rugby knits; relaxed nautical and weekend rhythm',
  },
  {
    id: 'plaid',
    label: 'Plaid / Flannel',
    shortLabel: 'Plaid',
    scale: 'bold',
    formality: 1.8,
    formalityLabel: 'Casual Heritage',
    note: 'Bold woven tartan & flannel check; strong visual focal point',
  },
  {
    id: 'gingham',
    label: 'Gingham / Check',
    shortLabel: 'Gingham',
    scale: 'medium',
    formality: 2.9,
    formalityLabel: 'Smart Casual',
    note: 'Crisp gingham or windowpane grid; shines under solid blazers or knits',
  },
  {
    id: 'herringbone',
    label: 'Herringbone',
    shortLabel: 'Herringbone',
    scale: 'micro',
    formality: 4.2,
    formalityLabel: 'Smart Casual – Tailored',
    note: 'Subtle chevron wool weave; adds rich texture that behaves like a refined neutral',
  },
  {
    id: 'micro-dot',
    label: 'Micro-Dot',
    shortLabel: 'Micro-Dot',
    scale: 'micro',
    formality: 3.3,
    formalityLabel: 'Smart Casual',
    note: 'Fine pin-dot print; pairs cleanly alongside larger checks, stripes, or herringbone',
  },
  {
    id: 'tropical-floral',
    label: 'Tropical / Floral',
    shortLabel: 'Tropical',
    scale: 'bold',
    formality: 1.5,
    formalityLabel: 'Resort / Warm-Weather',
    note: 'Botanical palm fronds & hibiscus print; bold warm-weather statement best anchored by solids',
  },
];

export function getPatternMeta(id: GarmentPatternType): PatternMeta {
  return GARMENT_PATTERNS.find((p) => p.id === id) ?? GARMENT_PATTERNS[0];
}

export function isPatternSlot(slot: string): slot is PatternSlot {
  return (
    slot === 'jacket' ||
    slot === 'midLayer' ||
    slot === 'top' ||
    slot === 'bottoms'
  );
}

/**
 * Picks a crisp, wearable default secondary pattern color that contrasts cleanly
 * with the garment's primary color and matches real-world menswear fabrics.
 */
export function getDefaultPatternColor(
  primaryColorId: string,
  patternType: GarmentPatternType
): string {
  const primary = getColor(primaryColorId);

  if (patternType === 'tropical-floral') {
    // Classic resort & camp-collar botanical print pairings
    const map: Record<string, string> = {
      navy: 'cream',
      teal: 'cream',
      'forest-green': 'cream',
      black: 'cream',
      charcoal: 'sage',
      burgundy: 'cream',
      terracotta: 'cream',
      rust: 'cream',
      'faded-coral': 'cream',
      'french-blue': 'white',
      'slate-blue': 'cream',
      olive: 'cream',
      moss: 'cream',
      sage: 'cream',
      white: 'teal',
      cream: 'forest-green',
      oatmeal: 'teal',
      stone: 'forest-green',
      khaki: 'navy',
      seafoam: 'white',
      'sky-blue': 'white',
      'dusty-rose': 'cream',
      mauve: 'cream',
    };
    const picked = map[primaryColorId];
    if (picked && picked !== primaryColorId) return picked;
    return primary.value <= 55 ? 'cream' : 'teal';
  }

  if (patternType === 'herringbone') {
    const map: Record<string, string> = {
      charcoal: 'heather-gray',
      black: 'charcoal',
      navy: 'slate-blue',
      'heather-gray': 'charcoal',
      stone: 'chocolate',
      'warm-taupe': 'chocolate',
      camel: 'chocolate',
      khaki: 'chocolate',
      oatmeal: 'stone',
      chocolate: 'stone',
      walnut: 'stone',
      olive: 'stone',
      moss: 'stone',
      'forest-green': 'heather-gray',
      cream: 'stone',
      white: 'heather-gray',
    };
    const picked = map[primaryColorId];
    if (picked && picked !== primaryColorId) return picked;
    return primary.value <= 42 ? 'heather-gray' : 'charcoal';
  }

  if (patternType === 'plaid') {
    const map: Record<string, string> = {
      navy: 'burgundy',
      burgundy: 'navy',
      olive: 'navy',
      moss: 'navy',
      'forest-green': 'navy',
      charcoal: 'burgundy',
      'heather-gray': 'navy',
      cream: 'navy',
      white: 'navy',
      oatmeal: 'chocolate',
      camel: 'chocolate',
      khaki: 'navy',
      stone: 'navy',
      'warm-taupe': 'chocolate',
      terracotta: 'navy',
      rust: 'navy',
      black: 'heather-gray',
      chocolate: 'cream',
      walnut: 'cream',
    };
    const picked = map[primaryColorId];
    if (picked && picked !== primaryColorId) return picked;
    return primary.value <= 45 ? 'cream' : 'navy';
  }

  // Vertical Stripes, Horizontal Stripes, Gingham, Micro-Dot
  if (primaryColorId === 'white' || primaryColorId === 'cream' || primaryColorId === 'oatmeal') {
    return 'navy';
  }
  if (
    primaryColorId === 'sky-blue' ||
    primaryColorId === 'slate-blue' ||
    primaryColorId === 'light-denim' ||
    primaryColorId === 'french-blue'
  ) {
    return 'white';
  }
  if (primary.value <= 48) {
    return primary.undertone === 'warm' ? 'cream' : 'white';
  }
  return primary.undertone === 'warm' ? 'chocolate' : 'navy';
}

/** Curated quick-pick secondary colors surfaced nicely for patterns */
export const PATTERN_COLOR_PRESETS: string[] = [
  'white',
  'cream',
  'navy',
  'charcoal',
  'heather-gray',
  'black',
  'chocolate',
  'burgundy',
  'olive',
  'sage',
  'teal',
  'sky-blue',
  'slate-blue',
  'camel',
  'stone',
  'forest-green',
  'terracotta',
  'faded-coral',
];

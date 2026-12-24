import {
  BaseGarmentType,
  BottomsGarmentType,
  GarmentSlot,
  MidGarmentType,
  OuterGarmentType,
  ShoesGarmentType,
  isShortsType,
  isSuitingJacket,
  isTailoredTrouser,
} from './garments';

export type GarmentFitType = 'slim' | 'regular' | 'relaxed';

export type TrouserBreakType = 'no-break' | 'quarter' | 'half' | 'full';

export interface TrouserBreakMeta {
  id: TrouserBreakType;
  label: string;
  shortLabel: string;
  drapeNote: string;
  bestWith: string;
}

export const TROUSER_BREAKS: TrouserBreakMeta[] = [
  {
    id: 'no-break',
    label: 'No Break',
    shortLabel: 'No Break',
    drapeNote: 'Hem grazes the top of the shoe with zero crease — crisp, modern line',
    bestWith: 'Loafers, minimal sneakers & slim-to-straight tailored cuts',
  },
  {
    id: 'quarter',
    label: 'Quarter Break',
    shortLabel: 'Quarter',
    drapeNote: 'Slight single dimple at the front — the most versatile everyday standard',
    bestWith: 'Dress shoes, derbies, chinos & slim-to-regular trousers',
  },
  {
    id: 'half',
    label: 'Half Break',
    shortLabel: 'Half Break',
    drapeNote: 'Moderate drape resting cleanly over the laces — classic traditional tailoring',
    bestWith: 'Oxfords, derbies, Chelsea boots & straight/pleated wool trousers',
  },
  {
    id: 'full',
    label: 'Full Break',
    shortLabel: 'Full Break',
    drapeNote: 'Deeper pooling fold at the ankle — relaxed vintage drape',
    bestWith: 'Straight or relaxed-fit trousers, boots & traditional wide tailoring',
  },
];

const TROUSER_BREAK_BY_ID = new Map<TrouserBreakType, TrouserBreakMeta>(
  TROUSER_BREAKS.map((b) => [b.id, b])
);

export function isValidTrouserBreak(val: unknown): val is TrouserBreakType {
  return typeof val === 'string' && TROUSER_BREAK_BY_ID.has(val as TrouserBreakType);
}

export function getTrouserBreakMeta(id?: TrouserBreakType | null): TrouserBreakMeta {
  return (id && TROUSER_BREAK_BY_ID.get(id)) || TROUSER_BREAKS[1]; // Quarter Break default
}

export interface OutfitFits {
  top: GarmentFitType;
  bottoms: GarmentFitType;
}

export type FabricType =
  | 'cotton'
  | 'wool-tweed'
  | 'linen'
  | 'denim'
  | 'corduroy'
  | 'suede'
  | 'smooth-leather'
  | 'knit';

export interface FitMeta {
  id: GarmentFitType;
  label: string;
  shortLabel: string;
  topNote: string;
  bottomsNote: string;
}

export const GARMENT_FITS: FitMeta[] = [
  {
    id: 'slim',
    label: 'Slim',
    shortLabel: 'Slim',
    topNote: 'Close-cut shoulder & tapered waist; crisp under tailoring or with wider trousers',
    bottomsNote: 'Trim thigh & tapered ankle opening; sleek modern line',
  },
  {
    id: 'regular',
    label: 'Straight / Regular',
    shortLabel: 'Straight',
    topNote: 'Classic tailored ease with clean shoulder line; universally balanced',
    bottomsNote: 'Timeless straight leg drape from hip to hem; most versatile cut',
  },
  {
    id: 'relaxed',
    label: 'Relaxed',
    shortLabel: 'Relaxed',
    topNote: 'Boxy drape & slightly dropped shoulder; effortless contemporary room',
    bottomsNote: 'Fuller thigh & wider leg opening; pairs sharpest with a fitted or tucked top',
  },
];

export interface FabricMeta {
  id: FabricType;
  label: string;
  shortLabel: string;
  season: 'all' | 'warm' | 'cool';
  weight: 'light' | 'mid' | 'heavy';
  formality: number;
  note: string;
}

export const GARMENT_FABRICS: FabricMeta[] = [
  {
    id: 'cotton',
    label: 'Cotton',
    shortLabel: 'Cotton',
    season: 'all',
    weight: 'mid',
    formality: 3.0,
    note: 'Crisp breathable twill, poplin, or jersey; year-round staple',
  },
  {
    id: 'wool-tweed',
    label: 'Wool / Tweed',
    shortLabel: 'Wool / Tweed',
    season: 'cool',
    weight: 'heavy',
    formality: 4.3,
    note: 'Structured worsted drape or flecked tweed; cool-weather tailoring',
  },
  {
    id: 'linen',
    label: 'Linen',
    shortLabel: 'Linen',
    season: 'warm',
    weight: 'light',
    formality: 2.5,
    note: 'Airy slub weave; effortless warm-weather & coastal resort staple',
  },
  {
    id: 'denim',
    label: 'Denim',
    shortLabel: 'Denim',
    season: 'all',
    weight: 'mid',
    formality: 2.1,
    note: 'Diagonal indigo twill; rugged heritage anchor that loves knitwear & suede',
  },
  {
    id: 'corduroy',
    label: 'Corduroy',
    shortLabel: 'Corduroy',
    season: 'cool',
    weight: 'heavy',
    formality: 2.6,
    note: 'Rich ribbed vertical wales; warm autumn/winter texture',
  },
  {
    id: 'suede',
    label: 'Suede',
    shortLabel: 'Suede',
    season: 'all',
    weight: 'mid',
    formality: 3.2,
    note: 'Velvety napped leather; bridges casual denim/chinos and tailored separates',
  },
  {
    id: 'smooth-leather',
    label: 'Smooth Leather',
    shortLabel: 'Leather',
    season: 'all',
    weight: 'mid',
    formality: 4.2,
    note: 'Sleek full-grain calfskin or patent; crisp polish for shoes, belts & jackets',
  },
  {
    id: 'knit',
    label: 'Knit',
    shortLabel: 'Knit',
    season: 'cool',
    weight: 'mid',
    formality: 3.1,
    note: 'Textured merino, cashmere, or cable knit; softens structured outerwear & denim',
  },
];

export function getFitMeta(id: GarmentFitType): FitMeta {
  return GARMENT_FITS.find((f) => f.id === id) ?? GARMENT_FITS[1];
}

export function getFabricMeta(id: FabricType): FabricMeta {
  return GARMENT_FABRICS.find((f) => f.id === id) ?? GARMENT_FABRICS[0];
}

export function inferDefaultFabric(
  slot: GarmentSlot,
  types: {
    outerType: OuterGarmentType;
    midType: MidGarmentType;
    baseType: BaseGarmentType;
    bottomsType: BottomsGarmentType;
    shoesType: ShoesGarmentType;
  }
): FabricType {
  if (slot === 'jacket') {
    if (types.outerType === 'denim-jacket') return 'denim';
    if (
      types.outerType === 'overcoat' ||
      types.outerType === 'blazer' ||
      isSuitingJacket(types.outerType)
    ) {
      return 'wool-tweed';
    }
    return 'cotton';
  }
  if (slot === 'midLayer') {
    if (types.midType === 'waistcoat' || types.midType === 'cummerbund') {
      return 'wool-tweed';
    }
    if (types.midType === 'hoodie') return 'cotton';
    return 'knit';
  }
  if (slot === 'top') {
    if (types.baseType === 'hawaiian') return 'linen';
    return 'cotton';
  }
  if (slot === 'bottoms') {
    if (types.bottomsType === 'jeans' || types.bottomsType === 'denim-shorts') {
      return 'denim';
    }
    if (types.bottomsType === 'linen-shorts') return 'linen';
    if (isTailoredTrouser(types.bottomsType)) return 'wool-tweed';
    return 'cotton';
  }
  if (slot === 'shoes') {
    if (types.shoesType === 'chukka-boots' || types.shoesType === 'driving-mocs') {
      return 'suede';
    }
    if (types.shoesType === 'sneakers' || types.shoesType === 'chunky-sneakers') {
      return 'smooth-leather';
    }
    return 'smooth-leather';
  }
  // Belt
  return 'smooth-leather';
}

export function getRecommendedFabricsForSlot(
  slot: GarmentSlot,
  bottomsType?: BottomsGarmentType
): FabricType[] {
  if (slot === 'shoes') {
    return ['smooth-leather', 'suede', 'cotton', 'linen'];
  }
  if (slot === 'belt') {
    return ['smooth-leather', 'suede', 'cotton'];
  }
  if (slot === 'bottoms') {
    if (bottomsType && isShortsType(bottomsType)) {
      return ['cotton', 'linen', 'denim', 'corduroy', 'wool-tweed'];
    }
    return ['cotton', 'denim', 'wool-tweed', 'linen', 'corduroy'];
  }
  if (slot === 'midLayer') {
    return ['knit', 'cotton', 'wool-tweed', 'linen', 'corduroy'];
  }
  if (slot === 'top') {
    return ['cotton', 'linen', 'knit', 'denim', 'corduroy', 'wool-tweed'];
  }
  // Outer layer
  return ['wool-tweed', 'cotton', 'denim', 'corduroy', 'linen', 'suede', 'smooth-leather'];
}

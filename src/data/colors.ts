import {
  BaseGarmentType,
  BottomsGarmentType,
  GarmentSlot,
  MidGarmentType,
  OuterGarmentType,
  ShoesGarmentType,
} from './garments';
import {
  GarmentPatternType,
  PatternSlot,
  SlotPattern,
  getDefaultPatternColor,
} from './patterns';
import { OutfitAccessories } from './accessories';
import {
  FabricType,
  GarmentFitType,
  OutfitFits,
  TrouserBreakType,
  inferDefaultFabric,
  isValidTrouserBreak,
} from './fitsAndFabrics';
import {
  ColorStyleTag,
  FASHION_COLOR_FAMILIES,
  FASHION_SHADE_SEEDS,
  FashionColorFamily,
  FashionShadeSeed,
  LEGACY_COLOR_ALIASES,
  getFashionFamilyMeta,
} from './fashionPalette';
import {
  HslColor,
  classifySaturation,
  colorLabDistance,
  colorPerceptualDistance,
  describeCustomColorName,
  getChroma,
  getPerceivedLightness,
  hexToHsl,
  inferUndertoneFromHsl,
  isCustomHexId,
  normalizeHex,
  rybHueDistance,
} from './colorMath';

export { FASHION_COLOR_FAMILIES, getFashionFamilyMeta };

export type {
  BaseGarmentType,
  BottomsGarmentType,
  ColorStyleTag,
  FabricType,
  FashionColorFamily,
  GarmentFitType,
  GarmentPatternType,
  GarmentSlot,
  HslColor,
  MidGarmentType,
  OuterGarmentType,
  OutfitAccessories,
  OutfitFits,
  PatternSlot,
  ShoesGarmentType,
  SlotPattern,
  TrouserBreakType,
};

export type SwatchGroup = 'neutrals' | 'earth' | 'blues-greens' | 'accents';

export const SWATCH_GROUPS: { id: SwatchGroup; label: string }[] = [
  { id: 'neutrals', label: 'Neutrals' },
  { id: 'earth', label: 'Earth Tones' },
  { id: 'blues-greens', label: 'Blues & Greens' },
  { id: 'accents', label: 'Accents' },
];

export type Undertone = 'warm' | 'cool' | 'neutral';

export type NeutralTier = 'true' | 'wardrobe' | 'accent';

export type ColorCategory =
  | 'core-neutral'
  | 'warm-neutral'
  | 'denim'
  | 'earth-accent'
  | 'cool-accent';

export type HueFamily =
  | 'achromatic'
  | 'blue'
  | 'teal'
  | 'brown-tan'
  | 'green'
  | 'red-burgundy'
  | 'orange-rust'
  | 'yellow-ochre'
  | 'purple'
  | 'pink';

export type ValueBand = 'very-light' | 'light' | 'mid' | 'dark' | 'very-dark';

export interface GarmentColor {
  id: string;
  name: string;
  shortName: string;
  hex: string;
  category: ColorCategory;
  swatchGroup: SwatchGroup;
  fashionFamily: FashionColorFamily;
  styleTags: ColorStyleTag[];
  denimGroup?: 'indigo-blue' | 'neutral-colored';
  isDenim?: boolean;
  neutralTier: NeutralTier;
  undertone: Undertone;
  /** Perceived lightness from 0 (pure black) to 100 (pure white) */
  value: number;
  valueBand: ValueBand;
  hueFamily: HueFamily;
  /** Approximate hue wheel angle (0-360), null for pure achromatic colors */
  hueAngle: number | null;
  commonSlots: GarmentSlot[];
  fabricExample: string;
  /** True when dynamically synthesized from a full-spectrum custom hex */
  isCustom?: boolean;
}

export interface OutfitState {
  hasJacket: boolean;
  jacket: string;
  outerType?: OuterGarmentType;
  hasMidLayer?: boolean;
  midLayer?: string;
  midType?: MidGarmentType;
  top: string;
  baseType?: BaseGarmentType;
  hasBelt?: boolean;
  belt?: string;
  bottoms: string;
  bottomsType?: BottomsGarmentType;
  shoes: string;
  shoesType?: ShoesGarmentType;
  patterns?: Partial<Record<PatternSlot, SlotPattern>>;
  accessories?: OutfitAccessories;
  fits?: Partial<OutfitFits>;
  fabrics?: Partial<Record<GarmentSlot, FabricType>>;
  trouserBreak?: TrouserBreakType;
}

function inferValueBand(value: number): ValueBand {
  if (value >= 86) return 'very-light';
  if (value >= 63) return 'light';
  if (value >= 35) return 'mid';
  if (value >= 16) return 'dark';
  return 'very-dark';
}

function inferHueFamilyFromHsl(hsl: HslColor): HueFamily {
  const { h, s, l } = hsl;
  if (s <= 11 || getChroma(hsl) <= 9) return 'achromatic';
  if (h >= 18 && h <= 46 && (s <= 45 || l <= 34)) return 'brown-tan';
  if (h >= 342 || h < 8) {
    return l >= 54 && s <= 65 ? 'pink' : 'red-burgundy';
  }
  if (h < 36) return 'orange-rust';
  if (h < 68) return 'yellow-ochre';
  if (h < 162) return 'green';
  if (h < 198) return 'teal';
  if (h < 252) return 'blue';
  if (h < 318) return 'purple';
  return l >= 52 ? 'pink' : 'red-burgundy';
}

function inferFashionFamilyFromHue(
  hueFamily: HueFamily,
  hsl: HslColor
): FashionColorFamily {
  if (hueFamily === 'achromatic') {
    return hsl.l >= 86 ? 'whites' : 'greys-blacks';
  }
  if (hueFamily === 'brown-tan') {
    if (hsl.l >= 88) return 'whites';
    return hsl.l >= 56 ? 'beiges-tans' : 'browns';
  }
  if (hueFamily === 'blue') return 'blues';
  if (hueFamily === 'green') return 'greens';
  if (hueFamily === 'teal') return 'blue-greens';
  if (hueFamily === 'red-burgundy') return 'reds';
  if (hueFamily === 'orange-rust' || hueFamily === 'yellow-ochre') {
    return 'oranges-yellows';
  }
  return 'purples-pinks';
}

function hydrateFashionShade(seed: FashionShadeSeed): GarmentColor {
  const hex = normalizeHex(seed.hex) ?? '#808080';
  const hsl = hexToHsl(hex);
  const value = getPerceivedLightness(hex);
  const valueBand = inferValueBand(value);

  let hueFamily: HueFamily;
  if (seed.family === 'greys-blacks') {
    hueFamily = hsl.s <= 14 ? 'achromatic' : 'blue';
  } else if (seed.family === 'whites') {
    hueFamily = seed.undertone === 'warm' && hsl.s > 8 ? 'brown-tan' : 'achromatic';
  } else if (seed.family === 'beiges-tans' || seed.family === 'browns') {
    hueFamily = seed.id === 'cognac' || seed.id === 'burnt-sienna' || seed.id === 'copper' ? 'orange-rust' : 'brown-tan';
  } else if (seed.family === 'blues') {
    hueFamily = 'blue';
  } else if (seed.family === 'greens') {
    hueFamily = 'green';
  } else if (seed.family === 'blue-greens') {
    hueFamily = 'teal';
  } else if (seed.family === 'reds') {
    hueFamily = seed.id === 'rust' || seed.id === 'terracotta' ? 'orange-rust' : 'red-burgundy';
  } else if (seed.family === 'oranges-yellows') {
    hueFamily = hsl.h >= 37 ? 'yellow-ochre' : 'orange-rust';
  } else if (seed.family === 'purples-pinks') {
    hueFamily =
      seed.id === 'blush' ||
      seed.id === 'rose-quartz' ||
      seed.id === 'tea-rose' ||
      seed.id === 'dusty-rose' ||
      seed.id === 'old-rose'
        ? 'pink'
        : 'purple';
  } else {
    // Denim washes
    hueFamily = inferHueFamilyFromHsl(hsl);
  }

  let category: ColorCategory;
  if (seed.family === 'denim') {
    category = 'denim';
  } else if (seed.family === 'whites' || seed.family === 'greys-blacks') {
    category = 'core-neutral';
  } else if (seed.family === 'beiges-tans' || seed.family === 'browns') {
    category = seed.neutralTier === 'accent' ? 'earth-accent' : 'warm-neutral';
  } else if (seed.neutralTier === 'wardrobe' && seed.family === 'blues') {
    category = 'core-neutral';
  } else if (seed.neutralTier === 'wardrobe' && seed.family === 'greens') {
    category = 'warm-neutral';
  } else {
    category = seed.undertone === 'warm' ? 'earth-accent' : 'cool-accent';
  }

  let swatchGroup: SwatchGroup;
  if (seed.family === 'whites' || seed.family === 'greys-blacks') {
    swatchGroup = 'neutrals';
  } else if (seed.family === 'beiges-tans' || seed.family === 'browns') {
    swatchGroup = 'earth';
  } else if (
    seed.family === 'blues' ||
    seed.family === 'greens' ||
    seed.family === 'blue-greens' ||
    seed.family === 'denim'
  ) {
    swatchGroup = 'blues-greens';
  } else {
    swatchGroup = 'accents';
  }

  return {
    id: seed.id,
    name: seed.name,
    shortName: seed.shortName ?? seed.name,
    hex,
    category,
    swatchGroup,
    fashionFamily: seed.family,
    styleTags: seed.styleTags,
    denimGroup: seed.denimGroup,
    isDenim: seed.family === 'denim',
    neutralTier: seed.neutralTier,
    undertone: seed.undertone,
    value,
    valueBand,
    hueFamily,
    hueAngle: hueFamily === 'achromatic' ? null : hsl.h,
    commonSlots: seed.commonSlots ?? ['jacket', 'midLayer', 'top', 'bottoms'],
    fabricExample: seed.fabricExample,
  };
}

export const GARMENT_COLORS: GarmentColor[] =
  FASHION_SHADE_SEEDS.map(hydrateFashionShade);

const BASE_COLOR_MAP: Record<string, GarmentColor> = Object.fromEntries(
  GARMENT_COLORS.map((c) => [c.id, c])
);

export const COLOR_MAP: Record<string, GarmentColor> = {
  ...BASE_COLOR_MAP,
  ...Object.fromEntries(
    Object.entries(LEGACY_COLOR_ALIASES)
      .filter(([, targetId]) => Boolean(BASE_COLOR_MAP[targetId]))
      .map(([legacyId, targetId]) => [legacyId, BASE_COLOR_MAP[targetId]])
  ),
};

const CUSTOM_COLOR_CACHE = new Map<string, GarmentColor>();

/**
 * Live Fabric Shade Identifier:
 * Finds the closest named fashion shade in the 160+ color library using
 * CIE L*a*b* perceptual ΔE distance.
 */
export function findNearestFashionShade(rawHex: string): {
  shade: GarmentColor;
  distance: number;
  familyLabel: string;
} {
  const hex = normalizeHex(rawHex) ?? '#666666';
  let best = GARMENT_COLORS[0];
  let bestScore = Infinity;
  let bestRawDist = Infinity;

  for (const c of GARMENT_COLORS) {
    const d = colorLabDistance(hex, c.hex);
    // Slightly prefer non-denim pure fashion shade names unless denim is practically identical
    const adjusted = c.isDenim ? d + 1.8 : d;
    if (adjusted < bestScore) {
      bestScore = adjusted;
      bestRawDist = d;
      best = c;
    }
  }

  return {
    shade: best,
    distance: Math.round(bestRawDist * 10) / 10,
    familyLabel: getFashionFamilyMeta(best.fashionFamily).singularLabel,
  };
}

export function buildCustomGarmentColor(rawHex: string): GarmentColor {
  const hex = normalizeHex(rawHex) ?? '#666666';
  const cached = CUSTOM_COLOR_CACHE.get(hex);
  if (cached) return cached;

  const hsl = hexToHsl(hex);
  const value = getPerceivedLightness(hex);
  const valueBand = inferValueBand(value);
  const undertone = inferUndertoneFromHsl(hsl);
  const hueFamily = inferHueFamilyFromHsl(hsl);
  const satLevel = classifySaturation(hsl);
  const nearest = findNearestFashionShade(hex);
  const fallbackDesc = describeCustomColorName(hsl);

  const name =
    nearest.distance <= 14 ? nearest.shade.name : fallbackDesc.name;
  const shortName =
    nearest.distance <= 14 ? nearest.shade.shortName : fallbackDesc.shortName;

  let neutralTier: NeutralTier = 'accent';
  let category: ColorCategory = undertone === 'warm' ? 'earth-accent' : 'cool-accent';

  if (satLevel === 'neutral' || (hsl.s <= 18 && (hsl.l >= 84 || hsl.l <= 18))) {
    neutralTier = 'true';
    category = undertone === 'warm' && hsl.s > 6 ? 'warm-neutral' : 'core-neutral';
  } else if (
    (hueFamily === 'blue' && hsl.s <= 44 && hsl.l <= 38) ||
    (hueFamily === 'brown-tan' && hsl.s <= 42) ||
    (hueFamily === 'green' && hsl.h >= 65 && hsl.h <= 96 && hsl.s <= 35 && hsl.l <= 48)
  ) {
    neutralTier = 'wardrobe';
    category = hueFamily === 'blue' ? 'core-neutral' : 'warm-neutral';
  }

  const satLabel =
    satLevel === 'neon'
      ? 'high-chroma neon pigment'
      : satLevel === 'high-sat'
      ? 'vivid high-saturation pigment'
      : satLevel === 'vibrant'
      ? 'vibrant accent shade'
      : satLevel === 'muted'
      ? 'wearable muted menswear shade'
      : 'neutral-tinted custom shade';

  const swatchGroup: SwatchGroup =
    hueFamily === 'achromatic'
      ? 'neutrals'
      : hueFamily === 'brown-tan'
      ? 'earth'
      : hueFamily === 'blue' || hueFamily === 'green' || hueFamily === 'teal'
      ? 'blues-greens'
      : 'accents';

  const fashionFamily = inferFashionFamilyFromHue(hueFamily, hsl);
  const styleTags: ColorStyleTag[] = [];
  if (neutralTier === 'true') styleTags.push('neutral');
  if (hueFamily === 'brown-tan') styleTags.push('earth');
  if (neutralTier === 'accent') styleTags.push('accent');
  if (hsl.l >= 68 && hsl.s >= 18 && hsl.s <= 55) styleTags.push('pastel');

  const color: GarmentColor = {
    id: hex,
    name,
    shortName,
    hex,
    category,
    swatchGroup,
    fashionFamily,
    styleTags,
    neutralTier,
    undertone,
    value,
    valueBand,
    hueFamily,
    hueAngle: hueFamily === 'achromatic' ? null : hsl.h,
    commonSlots: ['jacket', 'midLayer', 'top', 'belt', 'bottoms', 'shoes'],
    fabricExample: `${hex} · Nearest: ${nearest.shade.name} (${satLabel})`,
    isCustom: true,
  };

  CUSTOM_COLOR_CACHE.set(hex, color);
  return color;
}

export function getColor(id: string): GarmentColor {
  if (COLOR_MAP[id]) return COLOR_MAP[id];
  if (isCustomHexId(id)) return buildCustomGarmentColor(id);
  const normalized = normalizeHex(id);
  if (normalized) return buildCustomGarmentColor(normalized);
  return GARMENT_COLORS[0];
}

export function getColorHsl(colorOrId: string | GarmentColor): HslColor {
  const hex = typeof colorOrId === 'string' ? getColor(colorOrId).hex : colorOrId.hex;
  return hexToHsl(hex);
}

/**
 * Recommends the closest refined, muted menswear swatches to a custom/high-saturation color,
 * preserving hue direction while dialing chroma down into wearable territory.
 */
export function findMutedMenswearAlternatives(
  colorOrHex: string | GarmentColor,
  slot?: GarmentSlot,
  limit = 3
): GarmentColor[] {
  const target = typeof colorOrHex === 'string' ? getColor(colorOrHex) : colorOrHex;
  const targetHsl = hexToHsl(target.hex);
  const targetChromatic = targetHsl.s > 12;

  const scored = GARMENT_COLORS.filter((c) => {
    if (c.id === target.id || c.isDenim) return false;
    const cSat = classifySaturation(hexToHsl(c.hex));
    return cSat !== 'neon' && cSat !== 'high-sat';
  })
    .map((c) => {
      const cHsl = hexToHsl(c.hex);
      const perceptual = colorPerceptualDistance(target.hex, c.hex);
      const slotBonus = slot && c.commonSlots.includes(slot) ? -10 : 0;
      if (!targetChromatic) {
        return { color: c, dist: perceptual + cHsl.s * 3 + slotBonus };
      }
      const hueDiff =
        cHsl.s <= 10 ? 95 : rybHueDistance(targetHsl.h, cHsl.h);
      const lightDiff = Math.abs(targetHsl.l - cHsl.l);
      const score = hueDiff * 2.4 + lightDiff * 1.1 + perceptual * 0.22 + slotBonus;
      return { color: c, dist: score };
    })
    .sort((a, b) => a.dist - b.dist);

  return scored.slice(0, limit).map((item) => item.color);
}

export const CATEGORY_LABELS: Record<ColorCategory, string> = {
  'core-neutral': 'Core Neutrals',
  'warm-neutral': 'Warm & Earth Neutrals',
  denim: 'Denim',
  'earth-accent': 'Warm Accents',
  'cool-accent': 'Cool & Rich Accents',
};

export const SLOT_LABELS: Record<GarmentSlot, string> = {
  jacket: 'Outer Layer',
  midLayer: 'Mid Layer',
  top: 'Base Top',
  belt: 'Belt',
  bottoms: 'Bottoms',
  shoes: 'Shoes',
};

export interface ResolvedGarmentTypes {
  outerType: OuterGarmentType;
  midType: MidGarmentType;
  baseType: BaseGarmentType;
  bottomsType: BottomsGarmentType;
  shoesType: ShoesGarmentType;
}

/** Resolves garment types cleanly with smart defaults for palettes/quiz outfits */
export function resolveGarmentTypes(outfit: OutfitState): ResolvedGarmentTypes {
  const jacketColor = getColor(outfit.jacket);
  const bottomsColor = getColor(outfit.bottoms);

  const outerType: OuterGarmentType = outfit.hasJacket
    ? outfit.outerType && outfit.outerType !== 'none'
      ? outfit.outerType
      : jacketColor.isDenim
      ? 'denim-jacket'
      : 'overshirt'
    : 'none';

  const midType: MidGarmentType = outfit.hasMidLayer
    ? outfit.midType && outfit.midType !== 'none'
      ? outfit.midType
      : 'crewneck'
    : 'none';

  const baseType: BaseGarmentType = outfit.baseType ?? 'tshirt';

  const rawBottoms = outfit.bottomsType as string | undefined;
  const bottomsType: BottomsGarmentType =
    rawBottoms === 'shorts'
      ? 'chino-shorts'
      : outfit.bottomsType ?? (bottomsColor.isDenim ? 'jeans' : 'chinos');

  const shoesType: ShoesGarmentType =
    outfit.shoesType ??
    (outfit.shoes === 'white' || outfit.shoes === 'cream'
      ? 'sneakers'
      : outfit.shoes === 'cognac' || outfit.shoes === 'burgundy'
      ? 'loafers'
      : 'sneakers');

  return { outerType, midType, baseType, bottomsType, shoesType };
}

/** Pick a classic wearable default belt color matching the outfit's shoes/bottoms */
export function getDefaultBeltColor(outfit: OutfitState): string {
  const shoe = outfit.shoes;
  if (
    [
      'black',
      'chocolate',
      'espresso',
      'walnut',
      'cognac',
      'camel',
      'chestnut',
      'burgundy',
      'oxblood',
      'navy',
      'olive',
    ].includes(shoe)
  ) {
    return shoe;
  }
  const bottoms = getColor(outfit.bottoms);
  if (bottoms.id === 'black' || bottoms.id === 'charcoal' || bottoms.id === 'pitch-black-denim') {
    return 'black';
  }
  if (bottoms.undertone === 'warm') {
    return 'chocolate';
  }
  return 'chocolate';
}

export function getDefaultMidColor(outfit: OutfitState): string {
  const top = getColor(outfit.top);
  if (top.value >= 75) return 'charcoal';
  return 'oatmeal';
}

export function getSlotColorId(outfit: OutfitState, slot: GarmentSlot): string {
  if (slot === 'belt') return outfit.belt ?? getDefaultBeltColor(outfit);
  if (slot === 'midLayer') return outfit.midLayer ?? getDefaultMidColor(outfit);
  return outfit[slot];
}

export function resolveOutfitFits(outfit: OutfitState): OutfitFits {
  return {
    top: outfit.fits?.top ?? 'regular',
    bottoms: outfit.fits?.bottoms ?? 'regular',
  };
}

export function resolveTrouserBreak(outfit: OutfitState): TrouserBreakType {
  return isValidTrouserBreak(outfit.trouserBreak) ? outfit.trouserBreak : 'quarter';
}

export function getSlotFabric(outfit: OutfitState, slot: GarmentSlot): FabricType {
  const explicit = outfit.fabrics?.[slot];
  if (explicit) return explicit;
  // Selecting any Denim Wash shade automatically activates Denim twill texture cue
  const slotCol = getColor(getSlotColorId(outfit, slot));
  if (slotCol.isDenim && slot !== 'shoes' && slot !== 'belt') {
    return 'denim';
  }
  return inferDefaultFabric(slot, resolveGarmentTypes(outfit));
}

export function getSlotPattern(
  outfit: OutfitState,
  slot: PatternSlot
): SlotPattern {
  const raw = outfit.patterns?.[slot];
  const primaryId = getSlotColorId(outfit, slot);
  if (!raw || raw.type === 'solid') {
    return {
      type: 'solid',
      color: getDefaultPatternColor(primaryId, 'vertical-stripes'),
    };
  }
  const safeSecondary =
    raw.color === primaryId
      ? getDefaultPatternColor(primaryId, raw.type)
      : raw.color;
  return {
    type: raw.type,
    color: safeSecondary,
  };
}

/** Helper to derive readable stroke & shading colors for SVG garments */
export function getGarmentShading(hex: string, value: number) {
  const norm = normalizeHex(hex) ?? '#808080';
  const num = parseInt(norm.replace('#', ''), 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;

  const adjust = (delta: number) => {
    const nr = Math.max(0, Math.min(255, Math.round(r + delta)));
    const ng = Math.max(0, Math.min(255, Math.round(g + delta)));
    const nb = Math.max(0, Math.min(255, Math.round(b + delta)));
    return `rgb(${nr}, ${ng}, ${nb})`;
  };

  if (value <= 20) {
    return {
      stroke: 'rgba(255, 255, 255, 0.22)',
      detail: 'rgba(255, 255, 255, 0.16)',
      shadow: adjust(-10),
      highlight: adjust(18),
      sole: '#2D2D30',
    };
  }
  if (value <= 40) {
    return {
      stroke: 'rgba(255, 255, 255, 0.24)',
      detail: 'rgba(255, 255, 255, 0.18)',
      shadow: adjust(-18),
      highlight: adjust(16),
      sole: adjust(-14),
    };
  }
  if (value >= 84) {
    return {
      stroke: 'rgba(26, 26, 25, 0.24)',
      detail: 'rgba(26, 26, 25, 0.14)',
      shadow: adjust(-15),
      highlight: adjust(6),
      sole: '#D8D4CA',
    };
  }
  return {
    stroke: 'rgba(26, 26, 25, 0.22)',
    detail: 'rgba(26, 26, 25, 0.16)',
    shadow: adjust(-20),
    highlight: adjust(14),
    sole: adjust(-24),
  };
}

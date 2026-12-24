import {
  GARMENT_COLORS,
  GarmentColor,
  GarmentPatternType,
  GarmentSlot,
  OutfitState,
  PatternSlot,
  SLOT_LABELS,
  TrouserBreakType,
  findMutedMenswearAlternatives,
  getColor,
  getColorHsl,
  getDefaultBeltColor,
  getDefaultMidColor,
  getSlotColorId,
  getSlotFabric,
  getSlotPattern,
  resolveGarmentTypes,
  resolveOutfitFits,
  resolveTrouserBreak,
} from '../data/colors';
import { getFabricMeta, getTrouserBreakMeta } from '../data/fitsAndFabrics';
import {
  BodyShapeId,
  EyeColorId,
  PersonalStyleProfile,
  getBodyShapeMeta,
  getEyeColorMeta,
} from '../data/personalProfile';
import {
  classifySaturation,
  colorPerceptualDistance,
  getWheelRelationship,
  rybHueDistance,
} from '../data/colorMath';
import {
  getBaseMeta,
  getBottomsMeta,
  getMidMeta,
  getOuterMeta,
  getShoesMeta,
  isBootType,
  isDrawstringShorts,
  isDressBaseShirt,
  isFormalMidLayer,
  isLeatherShoeType,
  isShortsType,
  isSuitingJacket,
  isTailoredJacket,
  isTailoredTrouser,
  isWarmWeatherShoe,
} from '../data/garments';
import { PatternMeta, getPatternMeta, isPatternSlot } from '../data/patterns';
import {
  EyewearFrameFinish,
  EyewearLensTint,
  TieKnotType,
  getBeltStyleMeta,
  getDefaultSockPatternColor,
  getEffectiveEyewearMetal,
  getEyewearFrameMeta,
  getEyewearLensTintMeta,
  getEyewearStyleMeta,
  getHatMeta,
  getLeatherFamily,
  getMetalMeta,
  getNeckwearMeta,
  getNeckwearPatternMeta,
  getSockPatternMeta,
  getSockStyleMeta,
  getTieKnotMeta,
  resolveAccessories,
} from '../data/accessories';

export type VerdictTone = 'great' | 'good' | 'caution' | 'clash';

export type RuleStatus = 'pass' | 'info' | 'warn' | 'fail';

export interface RuleInsight {
  id: string;
  label: string;
  status: RuleStatus;
  detail: string;
}

export interface QuickSwap {
  slot: GarmentSlot;
  swapKind?: 'color' | 'pattern' | 'accessory';
  accessoryAction?:
    | 'sync-metals'
    | 'watch-strap-match'
    | 'pocket-square-white'
    | 'tie-darker'
    | 'tie-knot-fix'
    | 'sync-eyewear-metal'
    | 'eyewear-to-optical'
    | 'eyewear-classic-lens'
    | 'socks-match-trousers'
    | 'socks-no-show'
    | 'trouser-break-fix';
  accessoryLabel?: string;
  toKnot?: TieKnotType;
  toFrameFinish?: EyewearFrameFinish;
  toLensTint?: EyewearLensTint;
  toBreak?: TrouserBreakType;
  fromColorId: string;
  toColorId: string;
  fromPattern?: GarmentPatternType;
  toPattern?: GarmentPatternType;
  reason: string;
  projectedScore: number;
}

export interface ProportionSegment {
  slot: GarmentSlot;
  color: GarmentColor;
  percent: number;
}

export interface PersonalFitInsight {
  status: 'great' | 'good' | 'tip';
  headline: string;
  contrastNote: string;
  undertoneNote: string;
  eyeColorStatus: 'pop' | 'echo' | 'neutral';
  eyeColorNote: string;
  eyeColorLabel: string;
  eyeColorHex: string;
  bodyShapeId: BodyShapeId;
  bodyShapeLabel: string;
  bodyShapeStatus: 'great' | 'good' | 'tip';
  bodyShapeNote: string;
  outfitContrastLevel: 'High' | 'Medium' | 'Low';
}

export interface MatchAnalysis {
  score: number;
  verdict: string;
  verdictTone: VerdictTone;
  harmonyType: string;
  summary: string;
  insights: RuleInsight[];
  swaps: QuickSwap[];
  proportions: ProportionSegment[];
  dominantShare: number;
  personalFit?: PersonalFitInsight;
}

interface ActivePiece {
  slot: GarmentSlot;
  color: GarmentColor;
  weight: number;
}

const QUICK_SWAP_CANDIDATE_IDS = new Set<string>([
  'white',
  'alabaster',
  'cream',
  'ecru',
  'heather-gray',
  'pearl-grey',
  'oxford-grey',
  'charcoal',
  'black',
  'stone',
  'sand',
  'khaki',
  'oatmeal',
  'camel',
  'tan',
  'warm-taupe',
  'cognac',
  'walnut',
  'chocolate',
  'espresso',
  'sky-blue',
  'slate-blue',
  'navy',
  'midnight-navy',
  'indigo-denim',
  'mid-denim',
  'light-denim',
  'pitch-black-denim',
  'ecru-denim',
  'sage',
  'olive',
  'forest-green',
  'teal',
  'burgundy',
  'bordeaux',
  'terracotta',
  'rust',
  'burnt-sienna',
]);

function formatShadeLabel(color: GarmentColor): string {
  if (color.isDenim && !color.name.toLowerCase().includes('denim')) {
    return `${color.name} denim`;
  }
  return color.name;
}

function joinShadeList(names: string[]): string {
  const unique = Array.from(new Set(names));
  if (unique.length === 0) return '';
  if (unique.length === 1) return unique[0];
  if (unique.length === 2) return `${unique[0]} and ${unique[1]}`;
  return `${unique.slice(0, -1).join(', ')}, and ${unique[unique.length - 1]}`;
}

function getActivePieces(outfit: OutfitState): ActivePiece[] {
  const hasJacket = Boolean(outfit.hasJacket);
  const hasMid = Boolean(outfit.hasMidLayer);
  const hasBelt = Boolean(outfit.hasBelt);
  const beltColor = getColor(outfit.belt ?? getDefaultBeltColor(outfit));
  const midColor = getColor(outfit.midLayer ?? getDefaultMidColor(outfit));

  if (hasJacket && hasMid && hasBelt) {
    return [
      { slot: 'jacket', color: getColor(outfit.jacket), weight: 28 },
      { slot: 'midLayer', color: midColor, weight: 18 },
      { slot: 'top', color: getColor(outfit.top), weight: 8 },
      { slot: 'belt', color: beltColor, weight: 4 },
      { slot: 'bottoms', color: getColor(outfit.bottoms), weight: 32 },
      { slot: 'shoes', color: getColor(outfit.shoes), weight: 10 },
    ];
  }
  if (hasJacket && hasMid) {
    return [
      { slot: 'jacket', color: getColor(outfit.jacket), weight: 29 },
      { slot: 'midLayer', color: midColor, weight: 19 },
      { slot: 'top', color: getColor(outfit.top), weight: 8 },
      { slot: 'bottoms', color: getColor(outfit.bottoms), weight: 33 },
      { slot: 'shoes', color: getColor(outfit.shoes), weight: 11 },
    ];
  }
  if (hasJacket && hasBelt) {
    return [
      { slot: 'jacket', color: getColor(outfit.jacket), weight: 33 },
      { slot: 'top', color: getColor(outfit.top), weight: 17 },
      { slot: 'belt', color: beltColor, weight: 5 },
      { slot: 'bottoms', color: getColor(outfit.bottoms), weight: 34 },
      { slot: 'shoes', color: getColor(outfit.shoes), weight: 11 },
    ];
  }
  if (hasJacket) {
    return [
      { slot: 'jacket', color: getColor(outfit.jacket), weight: 34 },
      { slot: 'top', color: getColor(outfit.top), weight: 18 },
      { slot: 'bottoms', color: getColor(outfit.bottoms), weight: 36 },
      { slot: 'shoes', color: getColor(outfit.shoes), weight: 12 },
    ];
  }
  if (hasMid && hasBelt) {
    return [
      { slot: 'midLayer', color: midColor, weight: 28 },
      { slot: 'top', color: getColor(outfit.top), weight: 11 },
      { slot: 'belt', color: beltColor, weight: 5 },
      { slot: 'bottoms', color: getColor(outfit.bottoms), weight: 44 },
      { slot: 'shoes', color: getColor(outfit.shoes), weight: 12 },
    ];
  }
  if (hasMid) {
    return [
      { slot: 'midLayer', color: midColor, weight: 30 },
      { slot: 'top', color: getColor(outfit.top), weight: 11 },
      { slot: 'bottoms', color: getColor(outfit.bottoms), weight: 46 },
      { slot: 'shoes', color: getColor(outfit.shoes), weight: 13 },
    ];
  }
  if (hasBelt) {
    return [
      { slot: 'top', color: getColor(outfit.top), weight: 36 },
      { slot: 'belt', color: beltColor, weight: 6 },
      { slot: 'bottoms', color: getColor(outfit.bottoms), weight: 45 },
      { slot: 'shoes', color: getColor(outfit.shoes), weight: 13 },
    ];
  }
  return [
    { slot: 'top', color: getColor(outfit.top), weight: 38 },
    { slot: 'bottoms', color: getColor(outfit.bottoms), weight: 48 },
    { slot: 'shoes', color: getColor(outfit.shoes), weight: 14 },
  ];
}

function isRybComplement(a: GarmentColor, b: GarmentColor): boolean {
  const f1 = a.hueFamily;
  const f2 = b.hueFamily;
  const pair = [f1, f2].sort().join('+');
  if (pair === 'green+red-burgundy') return true;
  if (pair === 'blue+orange-rust') return true;
  if (pair === 'orange-rust+teal') return true;
  if (pair === 'pink+teal') return true;
  if (pair === 'purple+yellow-ochre') return true;
  // Classic menswear warm camel / mustard against cool blue/indigo/teal
  if (
    ((f1 === 'blue' || f1 === 'teal') && (b.id === 'camel' || f2 === 'yellow-ochre')) ||
    ((f2 === 'blue' || f2 === 'teal') && (a.id === 'camel' || f1 === 'yellow-ochre'))
  ) {
    return true;
  }
  // Dynamic HSL->RYB wheel check for custom or newly added colors
  if (a.isCustom || b.isCustom) {
    const rel = getWheelRelationship(getColorHsl(a), getColorHsl(b));
    if (rel.relationship === 'complementary') return true;
    if (
      rel.relationship === 'split-complementary' &&
      (a.neutralTier !== 'accent' || b.neutralTier !== 'accent')
    ) {
      return true;
    }
  }
  return false;
}

function isAnalogousPair(a: GarmentColor, b: GarmentColor): boolean {
  if (a.id === b.id) return false;
  if (a.hueFamily === 'achromatic' || b.hueFamily === 'achromatic') return false;
  if (a.hueFamily === b.hueFamily && !a.isCustom && !b.isCustom) return false;
  const pair = [a.hueFamily, b.hueFamily].sort().join('+');
  const analogousPairs = new Set([
    'blue+green', // Navy + Forest Green / Olive
    'blue+teal', // Navy / Slate + Deep Teal / Seafoam
    'green+teal', // Forest / Sage / Olive + Deep Teal / Seafoam
    'brown-tan+teal', // Camel / Stone / Espresso + Deep Teal
    'brown-tan+orange-rust', // Camel/Espresso + Terracotta/Rust/Cognac
    'brown-tan+yellow-ochre', // Camel/Khaki + Mustard
    'orange-rust+yellow-ochre', // Terracotta/Rust + Mustard
    'brown-tan+green', // Olive/Forest/Moss + Khaki/Camel/Espresso
    'purple+red-burgundy', // Plum/Mauve + Burgundy
    'pink+red-burgundy', // Dusty Rose + Burgundy
    'pink+purple', // Dusty Rose + Mauve / Plum
    'blue+purple', // Navy/Slate + Plum/Mauve
  ]);
  if (analogousPairs.has(pair)) return true;

  // Heritage earth classic: Forest Green / Olive / Moss paired with Cognac leather
  if (
    (a.id === 'cognac' && (b.id === 'forest-green' || b.id === 'olive' || b.id === 'moss')) ||
    (b.id === 'cognac' && (a.id === 'forest-green' || a.id === 'olive' || a.id === 'moss'))
  ) {
    return true;
  }

  // Dynamic HSL->RYB wheel check for custom colors (require compatible undertone or neutral bridge)
  if (a.isCustom || b.isCustom) {
    const rel = getWheelRelationship(getColorHsl(a), getColorHsl(b));
    if (
      rel.relationship === 'analogous' &&
      (a.undertone === b.undertone || a.neutralTier !== 'accent' || b.neutralTier !== 'accent')
    ) {
      return true;
    }
  }

  return false;
}

function isSameHueGroup(a: GarmentColor, b: GarmentColor): boolean {
  if (a.hueFamily === 'achromatic' || b.hueFamily === 'achromatic') return false;
  if (a.hueFamily === b.hueFamily) return true;
  if (a.isCustom || b.isCustom) {
    const hslA = getColorHsl(a);
    const hslB = getColorHsl(b);
    if (hslA.s > 12 && hslB.s > 12 && rybHueDistance(hslA.h, hslB.h) <= 20) {
      return true;
    }
  }
  return false;
}

interface CoreEvalResult {
  score: number;
  verdict: string;
  verdictTone: VerdictTone;
  harmonyType: string;
  summary: string;
  insights: RuleInsight[];
  proportions: ProportionSegment[];
  dominantShare: number;
  flaggedSlots: Set<GarmentSlot>;
  flaggedPatternSlots: Set<PatternSlot>;
}

function evaluateCore(outfit: OutfitState): CoreEvalResult {
  const pieces = getActivePieces(outfit);
  const colors = pieces.map((p) => p.color);
  const flaggedSlots = new Set<GarmentSlot>();
  const flaggedPatternSlots = new Set<PatternSlot>();
  const insights: RuleInsight[] = [];

  let score = 92;

  // Deduplicated accent colors
  const accentPieces = pieces.filter((p) => p.color.neutralTier === 'accent');
  const uniqueAccentColors = Array.from(
    new Map(accentPieces.map((p) => [p.color.id, p.color])).values()
  );

  // Check color families (including dynamic HSL proximity for custom colors)
  const chromaticColors = colors.filter((c) => c.hueFamily !== 'achromatic');
  const chromaticFamilies = new Set(chromaticColors.map((c) => c.hueFamily));
  const isAllAchromatic = chromaticColors.length === 0;
  const isAllBlack = colors.every((c) => c.id === 'black');
  const isTonalChromatic =
    chromaticColors.length >= 2 &&
    (chromaticFamilies.size === 1 ||
      chromaticColors.every((c) => isSameHueGroup(c, chromaticColors[0]))) &&
    colors.every(
      (c) =>
        isSameHueGroup(c, chromaticColors[0]) ||
        c.hueFamily === 'achromatic'
    );

  // Value spread
  const values = colors.map((c) => c.value);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const valueRange = maxVal - minVal;

  // -------------------------------------------------------
  // 1. NEUTRAL ANCHORING & FOCAL POINTS
  // -------------------------------------------------------
  let hasComplementaryAccent = false;
  let hasAnalogousAccent = false;
  let accentHarmonyBroken = false;

  // Also check wardrobe-neutral vs accent complementary (e.g. Indigo + Terracotta, Olive + Burgundy)
  for (let i = 0; i < colors.length; i++) {
    for (let j = i + 1; j < colors.length; j++) {
      if (isRybComplement(colors[i], colors[j])) {
        hasComplementaryAccent = true;
      } else if (isAnalogousPair(colors[i], colors[j])) {
        hasAnalogousAccent = true;
      }
    }
  }

  const uniquePieceShades = Array.from(
    new Map(pieces.map((p) => [p.color.id, p.color])).values()
  );
  const neutralPieceShades = uniquePieceShades.filter(
    (c) => c.neutralTier !== 'accent'
  );

  if (uniqueAccentColors.length === 0) {
    const shadeList = joinShadeList(
      uniquePieceShades.slice(0, 3).map(formatShadeLabel)
    );
    insights.push({
      id: 'neutral-anchor',
      label: 'Neutral Foundation',
      status: 'pass',
      detail: `${shadeList} form a foundation of true and wardrobe neutrals—timeless, adaptable, and effortless to wear.`,
    });
  } else if (uniqueAccentColors.length === 1) {
    score += 3;
    const accent = uniqueAccentColors[0];
    const anchorStr =
      neutralPieceShades.length > 0
        ? joinShadeList(neutralPieceShades.slice(0, 2).map(formatShadeLabel))
        : 'neutral pieces';
    insights.push({
      id: 'neutral-anchor',
      label: 'Neutral Anchoring',
      status: 'pass',
      detail: `${formatShadeLabel(accent)} (${accent.undertone} undertone) acts as a single, clear focal point while ${anchorStr} keep the silhouette grounded.`,
    });
  } else if (uniqueAccentColors.length === 2) {
    const [a, b] = uniqueAccentColors;
    const sameFamily = isSameHueGroup(a, b);
    const comp = isRybComplement(a, b);
    const analog = isAnalogousPair(a, b);

    if (sameFamily) {
      insights.push({
        id: 'neutral-anchor',
        label: 'Tonal Accent Pair',
        status: 'pass',
        detail: `${formatShadeLabel(a)} and ${formatShadeLabel(b)} share one hue family, keeping two colored pieces cohesive.`,
      });
    } else if (comp) {
      const pairIsNeon =
        classifySaturation(getColorHsl(a)) === 'neon' ||
        classifySaturation(getColorHsl(b)) === 'neon';
      score -= pairIsNeon ? 8 : 4;
      insights.push({
        id: 'neutral-anchor',
        label: pairIsNeon ? 'High-Chroma Complementary' : 'Muted Complementary Tension',
        status: pairIsNeon ? 'warn' : 'pass',
        detail: pairIsNeon
          ? `${formatShadeLabel(a)} and ${formatShadeLabel(b)} sit opposite on the color wheel, but their extreme saturation turns contrast harsh—mute both tones to make the pairing wearable.`
          : `${formatShadeLabel(a)} (${a.undertone}) and ${formatShadeLabel(b)} (${b.undertone}) sit opposite on the style color wheel for intentional, confident contrast.`,
      });
    } else if (analog) {
      score -= 4;
      insights.push({
        id: 'neutral-anchor',
        label: 'Analogous Pairing',
        status: 'pass',
        detail: `${formatShadeLabel(a)} and ${formatShadeLabel(b)} sit side-by-side on the wheel, blending smoothly when grounded by neutrals.`,
      });
    } else {
      score -= 26;
      accentHarmonyBroken = true;
      accentPieces.forEach((p) => flaggedSlots.add(p.slot));
      insights.push({
        id: 'neutral-anchor',
        label: 'Competing Focal Points',
        status: 'fail',
        detail: `${formatShadeLabel(a)} and ${formatShadeLabel(b)} pull attention in unrelated directions without a clear color-wheel link.`,
      });
    }
  } else {
    // 3+ distinct accent colors
    score -= uniqueAccentColors.length >= 4 ? 48 : 36;
    accentHarmonyBroken = true;
    accentPieces.forEach((p) => flaggedSlots.add(p.slot));
    const accentNames = joinShadeList(
      uniqueAccentColors.slice(0, 3).map(formatShadeLabel)
    );
    insights.push({
      id: 'neutral-anchor',
      label: 'Too Many Focal Points',
      status: 'fail',
      detail: `${uniqueAccentColors.length} separate statement shades (${accentNames}) compete at once—anchor at least 2 slots with neutrals.`,
    });
  }

  // -------------------------------------------------------
  // 1B. DYNAMIC HSL SATURATION & NEON CHROMA CHECK
  // -------------------------------------------------------
  let hasNeonIssue = false;
  const neonPieces = pieces.filter(
    (p) => classifySaturation(getColorHsl(p.color)) === 'neon'
  );
  const highSatPieces = pieces.filter(
    (p) => classifySaturation(getColorHsl(p.color)) === 'high-sat'
  );
  const customPieces = pieces.filter((p) => p.color.isCustom);

  if (
    neonPieces.length >= 2 ||
    (neonPieces.length >= 1 && highSatPieces.length >= 1)
  ) {
    const loudAll = [...neonPieces, ...highSatPieces];
    score -= neonPieces.length >= 2 ? 32 : 26;
    hasNeonIssue = true;
    loudAll.forEach((p) => flaggedSlots.add(p.slot));
    const lead = neonPieces[0];
    const alts = findMutedMenswearAlternatives(lead.color, lead.slot, 3);
    const loudNames = Array.from(
      new Set(loudAll.map((p) => `${p.color.shortName} (${getColorHsl(p.color).s}% sat)`))
    ).join(' and ');
    insights.push({
      id: 'saturation-neon',
      label: 'Neon / Saturation Overload',
      status: 'fail',
      detail: `Stacking overly neon or high-saturation pigments (${loudNames}) overwhelms menswear proportions—dial chroma down with muted shades like ${alts.map((a) => a.shortName).join(', ')}.`,
    });
  } else if (neonPieces.length === 1) {
    const np = neonPieces[0];
    const npHsl = getColorHsl(np.color);
    const alts = findMutedMenswearAlternatives(np.color, np.slot, 3);
    const hasOtherAccent = uniqueAccentColors.length >= 2;
    score -= hasOtherAccent ? 24 : 16;
    hasNeonIssue = true;
    flaggedSlots.add(np.slot);
    insights.push({
      id: 'saturation-neon',
      label: 'Overly Neon / Fluorescent Tone',
      status: hasOtherAccent ? 'fail' : 'warn',
      detail: `Your ${np.color.shortName} (${npHsl.s}% sat, ${npHsl.l}% light) reads overly bright/neon on fabric—try muted menswear alternatives like ${alts.map((a) => a.shortName).join(', ')} to keep the same hue effortless.`,
    });
  } else if (highSatPieces.length >= 2) {
    score -= 18;
    hasNeonIssue = true;
    highSatPieces.forEach((p) => flaggedSlots.add(p.slot));
    const lead = highSatPieces[0];
    const alts = findMutedMenswearAlternatives(lead.color, lead.slot, 3);
    insights.push({
      id: 'saturation-neon',
      label: 'High-Saturation Competition',
      status: 'warn',
      detail: `Two vivid high-saturation garments compete for dominance—soften one into a refined muted shade like ${alts.map((a) => a.shortName).join(', ')}.`,
    });
  } else if (highSatPieces.length === 1) {
    const hp = highSatPieces[0];
    const hpHsl = getColorHsl(hp.color);
    const alts = findMutedMenswearAlternatives(hp.color, hp.slot, 2);
    const hasOtherAccent = uniqueAccentColors.length >= 2;
    score -= hasOtherAccent ? 12 : 6;
    if (hasOtherAccent) flaggedSlots.add(hp.slot);
    insights.push({
      id: 'saturation-neon',
      label: 'High-Saturation Accent',
      status: hasOtherAccent ? 'warn' : 'info',
      detail: `${hp.color.shortName} (${hpHsl.s}% sat) is noticeably vivid—keep every other layer strictly neutral, or refine it to ${alts.map((a) => a.shortName).join(' or ')}.`,
    });
  } else if (customPieces.length > 0) {
    const cp = customPieces[0];
    const cpHsl = getColorHsl(cp.color);
    const satWord = cpHsl.s <= 14 ? 'neutral' : cpHsl.s <= 40 ? 'muted' : 'balanced';
    insights.push({
      id: 'custom-hsl',
      label: 'Custom HSL Analysis',
      status: 'pass',
      detail: `${cp.color.shortName} (${cp.color.hex} · H ${cpHsl.h}° S ${cpHsl.s}% L ${cpHsl.l}%) reads as a ${cp.color.undertone}-undertone ${satWord} tone in the wearable menswear chroma zone.`,
    });
  }

  // -------------------------------------------------------
  // 2. CLASSIC REAL-WORLD GARMENT CLASH CHECKS
  // -------------------------------------------------------
  const topColor = getColor(outfit.top);
  const bottomsColor = getColor(outfit.bottoms);
  const shoesColor = getColor(outfit.shoes);
  const jacketColor = outfit.hasJacket ? getColor(outfit.jacket) : null;
  const midColor = outfit.hasMidLayer
    ? getColor(outfit.midLayer ?? getDefaultMidColor(outfit))
    : null;
  const beltColor = outfit.hasBelt
    ? getColor(outfit.belt ?? getDefaultBeltColor(outfit))
    : null;

  const garmentTypes = resolveGarmentTypes(outfit);
  const accessories = resolveAccessories(outfit);

  const majorPieces: { slot: GarmentSlot; color: GarmentColor }[] = [
    ...(jacketColor ? [{ slot: 'jacket' as GarmentSlot, color: jacketColor }] : []),
    ...(midColor ? [{ slot: 'midLayer' as GarmentSlot, color: midColor }] : []),
    { slot: 'top' as GarmentSlot, color: topColor },
    { slot: 'bottoms' as GarmentSlot, color: bottomsColor },
  ];

  let hasSpecificClash = false;

  // Rule A: Pure White directly adjacent to Warm Cream
  const whiteCreamAdjacent =
    (jacketColor &&
      ((jacketColor.id === 'white' && topColor.id === 'cream') ||
        (jacketColor.id === 'cream' && topColor.id === 'white'))) ||
    (topColor.id === 'white' && bottomsColor.id === 'cream') ||
    (topColor.id === 'cream' && bottomsColor.id === 'white');

  if (whiteCreamAdjacent) {
    score -= 24;
    hasSpecificClash = true;
    if (jacketColor?.id === 'white' || jacketColor?.id === 'cream') {
      flaggedSlots.add('jacket');
    }
    flaggedSlots.add('top');
    insights.push({
      id: 'white-cream',
      label: 'White vs. Cream Tension',
      status: 'warn',
      detail:
        'Pure White sitting right beside warm Cream makes Cream read slightly yellowed—commit to one or add a darker layer between them.',
    });
  }

  // Rule B: Navy + Jet Black direct low-contrast major garment collision
  // Exempt classic Midnight Navy Tuxedo + Black satin cummerbund/waistcoat!
  const isMidnightTuxedoCummerbund =
    garmentTypes.outerType === 'tuxedo-jacket' &&
    jacketColor?.id === 'navy' &&
    bottomsColor.id === 'navy' &&
    (garmentTypes.midType === 'cummerbund' || garmentTypes.midType === 'waistcoat') &&
    midColor?.id === 'black';
  const majorIds = majorPieces.map((p) => p.color.id);
  const hasMajorNavyBlack =
    !isMidnightTuxedoCummerbund &&
    majorIds.includes('navy') &&
    majorIds.includes('black');
  if (hasMajorNavyBlack) {
    score -= 18;
    hasSpecificClash = true;
    majorPieces
      .filter((p) => p.color.id === 'navy' || p.color.id === 'black')
      .forEach((p) => flaggedSlots.add(p.slot));
    insights.push({
      id: 'navy-black',
      label: 'Close-Value Dark Collision',
      status: 'warn',
      detail:
        'Navy and Jet Black sit so close in darkness that pairing them on major pieces can look like an accidental near-match.',
    });
  }

  // Rule C: Jet Black + Espresso Brown / Warm Cognac clash
  const hasBlackChocolate =
    (majorIds.includes('black') && majorIds.includes('chocolate')) ||
    (bottomsColor.id === 'black' && shoesColor.id === 'chocolate') ||
    (bottomsColor.id === 'chocolate' && shoesColor.id === 'black');
  const hasBlackPantsCognacShoes =
    bottomsColor.id === 'black' &&
    (shoesColor.id === 'cognac' ||
      shoesColor.id === 'terracotta' ||
      shoesColor.id === 'rust' ||
      shoesColor.id === 'walnut');

  if (hasBlackChocolate) {
    score -= 20;
    hasSpecificClash = true;
    pieces
      .filter((p) => p.color.id === 'black' || p.color.id === 'chocolate')
      .forEach((p) => flaggedSlots.add(p.slot));
    insights.push({
      id: 'black-brown',
      label: 'Black & Espresso Muddle',
      status: 'fail',
      detail:
        'Warm Espresso Brown clashes awkwardly against stark Jet Black—pair brown with Charcoal, Navy, Olive, or Stone instead.',
    });
  } else if (hasBlackPantsCognacShoes) {
    score -= 18;
    hasSpecificClash = true;
    flaggedSlots.add('shoes');
    flaggedSlots.add('bottoms');
    insights.push({
      id: 'black-cognac',
      label: 'Warm Tan Shoes on Black Bottoms',
      status: 'warn',
      detail:
        'Warm Cognac, Rust, or Walnut shoes create a harsh warm-vs-stark break below Jet Black trousers; try Black, White, or Charcoal footwear.',
    });
  }

  // Rule D: Double Denim (all 18 denim washes supported)
  const isDenimShade = (c: GarmentColor) =>
    Boolean(c.isDenim || c.category === 'denim');
  const isDenimOuter =
    jacketColor &&
    (garmentTypes.outerType === 'denim-jacket' || isDenimShade(jacketColor));
  const isDenimBottoms =
    garmentTypes.bottomsType === 'jeans' ||
    garmentTypes.bottomsType === 'denim-shorts' ||
    isDenimShade(bottomsColor);

  if (
    isDenimOuter &&
    isDenimBottoms &&
    jacketColor &&
    isDenimShade(jacketColor) &&
    isDenimShade(bottomsColor)
  ) {
    const sameWash = jacketColor.id === bottomsColor.id;
    const sameIndigoTooClose =
      jacketColor.denimGroup === 'indigo-blue' &&
      bottomsColor.denimGroup === 'indigo-blue' &&
      Math.abs(jacketColor.value - bottomsColor.value) <= 10;

    if (sameWash || sameIndigoTooClose) {
      score -= 16;
      hasSpecificClash = true;
      flaggedSlots.add('jacket');
      flaggedSlots.add('bottoms');
      insights.push({
        id: 'double-denim',
        label: sameWash ? 'Identical Denim Wash' : 'Too-Close Indigo Washes',
        status: 'warn',
        detail: sameWash
          ? `Matching ${formatShadeLabel(jacketColor)} on both jacket and bottoms looks uniform-like—create wash contrast by pairing it with Light Wash, Pitch Black Denim, or Ecru Denim.`
          : `${formatShadeLabel(jacketColor)} and ${formatShadeLabel(bottomsColor)} sit too close in indigo depth—separate the two washes by at least two tones for clean double denim.`,
      });
    } else if (Math.abs(jacketColor.value - bottomsColor.value) >= 22) {
      insights.push({
        id: 'double-denim',
        label: 'Contrasted Double Denim',
        status: 'pass',
        detail: `Pairing ${formatShadeLabel(jacketColor)} with ${formatShadeLabel(bottomsColor)} gives clean wash separation so double denim looks intentional.`,
      });
    }
  }

  // Rule E: Identical non-black/non-navy Top + Bottoms (accidental jumpsuit)
  // Exempt matched 3-piece suits & tuxedos (Waistcoat/Cummerbund intentionally matches Suit/Tuxedo Trousers!)
  const isMatchedThreePieceSuit =
    isSuitingJacket(garmentTypes.outerType) &&
    isFormalMidLayer(garmentTypes.midType) &&
    midColor !== null &&
    jacketColor !== null &&
    (midColor.id === bottomsColor.id || midColor.id === jacketColor.id);
  const visibleUpperColor = midColor ?? topColor;
  const visibleUpperSlot: GarmentSlot = midColor ? 'midLayer' : 'top';
  const upperBottomsNearIdentical =
    visibleUpperColor.id === bottomsColor.id ||
    ((visibleUpperColor.isCustom || bottomsColor.isCustom) &&
      colorPerceptualDistance(visibleUpperColor.hex, bottomsColor.hex) <= 22);
  if (
    !isMatchedThreePieceSuit &&
    upperBottomsNearIdentical &&
    visibleUpperColor.id !== 'black' &&
    visibleUpperColor.id !== 'navy' &&
    visibleUpperColor.id !== 'white' &&
    visibleUpperColor.id !== 'cream' &&
    !(visibleUpperColor.value <= 15 && visibleUpperColor.hueFamily === 'achromatic')
  ) {
    score -= 24;
    hasSpecificClash = true;
    flaggedSlots.add(visibleUpperSlot);
    flaggedSlots.add('bottoms');
    insights.push({
      id: 'uniform-match',
      label: 'Flat Identical Match',
      status: 'warn',
      detail: `Wearing identical ${visibleUpperColor.shortName} on both upper layer and bottoms looks like a uniform—shift one piece lighter or darker for tonal depth.`,
    });
  }

  // Rule E2: Adjacent identical upper layers (e.g. same color Base + Mid, or Mid + Outer)
  // Exempt White Tie: crisp White Piqué Waistcoat over White Tuxedo Shirt under Black Evening Jacket!
  const isWhiteTieWaistcoat =
    garmentTypes.outerType === 'tuxedo-jacket' &&
    garmentTypes.midType === 'waistcoat' &&
    topColor.id === 'white' &&
    midColor?.id === 'white';
  if (midColor && topColor.id === midColor.id && topColor.id !== 'black' && !isWhiteTieWaistcoat) {
    score -= 12;
    flaggedSlots.add('top');
    flaggedSlots.add('midLayer');
    insights.push({
      id: 'layer-separation',
      label: 'Flat Layer Separation',
      status: 'warn',
      detail: `Your Base Top and Mid Layer are both ${topColor.shortName}—shift the base lighter (like White or Cream) so the neckline adds crisp depth.`,
    });
  } else if (
    !isMatchedThreePieceSuit &&
    midColor &&
    jacketColor &&
    midColor.id === jacketColor.id &&
    midColor.id !== 'black'
  ) {
    score -= 10;
    flaggedSlots.add('midLayer');
    insights.push({
      id: 'layer-separation',
      label: 'Blended Mid & Outer Layers',
      status: 'warn',
      detail: `Matching ${midColor.shortName} on both Mid and Outer layers hides the layering texture—step one shade lighter or darker.`,
    });
  }

  // Rule F: Unanchored bright/unusual shoes with a busy or warm/cool clashing base
  const shoesSatLevel = classifySaturation(getColorHsl(shoesColor));
  const isClassicEarthyCustomShoe =
    Boolean(shoesColor.isCustom) &&
    (shoesColor.hueFamily === 'brown-tan' ||
      shoesColor.hueFamily === 'orange-rust' ||
      shoesColor.hueFamily === 'red-burgundy' ||
      shoesColor.hueFamily === 'green') &&
    shoesColor.value <= 48 &&
    shoesSatLevel !== 'neon' &&
    shoesSatLevel !== 'high-sat';
  if (
    shoesColor.neutralTier === 'accent' &&
    shoesColor.id !== 'cognac' &&
    shoesColor.id !== 'burgundy' &&
    shoesColor.id !== 'forest-green' &&
    shoesColor.id !== 'rust' &&
    !isClassicEarthyCustomShoe
  ) {
    if (uniqueAccentColors.length >= 2 || bottomsColor.undertone !== shoesColor.undertone) {
      score -= 10;
      flaggedSlots.add('shoes');
    }
  }

  // Rule G: The Leather Rule (Shoes + Leather Belt + Leather Watch Strap)
  const isLeatherShoe =
    isLeatherShoeType(garmentTypes.shoesType) &&
    getLeatherFamily(shoesColor.id) !== 'non-leather';
  const isLeatherBelt =
    beltColor !== null &&
    getBeltStyleMeta(accessories.beltStyle).isLeather &&
    getLeatherFamily(beltColor.id) !== 'non-leather';
  const isLeatherWatch =
    accessories.watch.type === 'leather-strap' &&
    getLeatherFamily(accessories.watch.strapColor) !== 'non-leather';

  const leatherItems: { label: string; color: GarmentColor; family: ReturnType<typeof getLeatherFamily> }[] = [];
  if (isLeatherShoe) {
    leatherItems.push({
      label: getShoesMeta(garmentTypes.shoesType).shortLabel.toLowerCase(),
      color: shoesColor,
      family: getLeatherFamily(shoesColor.id),
    });
  }
  if (isLeatherBelt && beltColor) {
    leatherItems.push({
      label: 'belt',
      color: beltColor,
      family: getLeatherFamily(beltColor.id),
    });
  }
  if (isLeatherWatch) {
    const strapCol = getColor(accessories.watch.strapColor);
    leatherItems.push({
      label: 'watch strap',
      color: strapCol,
      family: getLeatherFamily(strapCol.id),
    });
  }

  const hasBlackLeather = leatherItems.some((l) => l.family === 'black');
  const hasWarmBrownLeather = leatherItems.some(
    (l) => l.family === 'dark-brown' || l.family === 'tan-cognac'
  );

  // Also check explicit belt-on-black-pants warm clash
  const warmBeltOnBlackBottoms =
    beltColor &&
    bottomsColor.id === 'black' &&
    (beltColor.id === 'cognac' ||
      beltColor.id === 'chocolate' ||
      beltColor.id === 'terracotta');

  if (hasBlackLeather && hasWarmBrownLeather) {
    const blackOne = leatherItems.find((l) => l.family === 'black')!;
    const brownOne = leatherItems.find(
      (l) => l.family === 'dark-brown' || l.family === 'tan-cognac'
    )!;
    const isBeltShoeClash =
      (blackOne.label === 'belt' || brownOne.label === 'belt') &&
      (blackOne.label !== 'watch strap' && brownOne.label !== 'watch strap');

    score -= isBeltShoeClash ? 20 : 12;
    hasSpecificClash = true;
    if (isLeatherBelt) flaggedSlots.add('belt');
    if (isLeatherShoe) flaggedSlots.add('shoes');
    insights.push({
      id: 'belt-shoe',
      label: 'The Leather Rule: Clash',
      status: isBeltShoeClash ? 'fail' : 'warn',
      detail: `Your ${blackOne.color.shortName} ${blackOne.label} clashes with your ${brownOne.color.shortName} ${brownOne.label}—keep leather shoes, belts, and watch straps in the same color family.`,
    });
  } else if (warmBeltOnBlackBottoms && beltColor) {
    score -= 16;
    hasSpecificClash = true;
    flaggedSlots.add('belt');
    insights.push({
      id: 'belt-bottoms',
      label: 'Warm Belt on Jet Black Bottoms',
      status: 'warn',
      detail: `A warm ${beltColor.shortName} belt creates an abrupt break across Jet Black trousers—switch to Jet Black or Charcoal for a seamless waist line.`,
    });
  } else if (leatherItems.length >= 2) {
    const exactAllMatch = leatherItems.every(
      (l) => l.family === leatherItems[0].family
    );
    const allWarmBrowns = leatherItems.every(
      (l) => l.family === 'dark-brown' || l.family === 'tan-cognac'
    );
    if (exactAllMatch || allWarmBrowns) {
      if (leatherItems.length >= 3) score += 2;
      const listNames = leatherItems.map((l) => l.label).join(', ');
      insights.push({
        id: 'belt-shoe',
        label:
          leatherItems.length >= 3
            ? 'The Leather Rule: Full Alignment'
            : 'Leather Coordination',
        status: 'pass',
        detail: `Your ${leatherItems[0].color.shortName} leather tones align cleanly across ${listNames}, anchoring the entire look.`,
      });
    }
  } else if (
    beltColor &&
    (accessories.beltStyle === 'braided' ||
      garmentTypes.shoesType === 'sneakers' ||
      garmentTypes.shoesType === 'chunky-sneakers')
  ) {
    // Relaxed casual exception: sneakers or braided belt
    const beltShoePlainClash =
      beltColor.id === 'black' &&
      (shoesColor.id === 'chocolate' || shoesColor.id === 'cognac');
    if (!beltShoePlainClash && (outfit.accessories?.beltStyle === 'braided')) {
      insights.push({
        id: 'belt-shoe',
        label: 'Relaxed Casual Belt Pairing',
        status: 'info',
        detail:
          'A braided belt naturally relaxes the strict leather-matching rule, making casual chinos, denim, and sneakers easy to pair.',
      });
    }
  }

  // -------------------------------------------------------
  // 3. UNDERTONE HARMONY (WARM VS. COOL)
  // -------------------------------------------------------
  const warmPieces = pieces.filter((p) => p.color.undertone === 'warm');
  const coolPieces = pieces.filter((p) => p.color.undertone === 'cool');

  // Strict accent pieces (non-neutral) drive real warm-vs-cool clashes;
  // wardrobe earth & blue bridges (Navy, Indigo, Olive, Espresso, Camel, Khaki, Cognac leather)
  // harmonize smoothly across temperatures except for explicit clashes checked above.
  const warmStrictAccents = warmPieces.filter(
    (p) => p.color.neutralTier === 'accent' && p.color.id !== 'cognac'
  );
  const coolStrictAccents = coolPieces.filter(
    (p) => p.color.neutralTier === 'accent'
  );

  let harshUndertoneClash = false;
  if (warmStrictAccents.length > 0 && coolStrictAccents.length > 0) {
    const allHarmonious = warmStrictAccents.every((w) =>
      coolStrictAccents.every(
        (c) => isRybComplement(w.color, c.color) || isAnalogousPair(w.color, c.color)
      )
    );
    if (!allHarmonious) {
      harshUndertoneClash = true;
    }
  }

  // Specific muddy mixes: Cool pastel/jewel (Dusty Rose, Mauve, Plum) directly against warm Mustard, Terracotta, Rust, or Khaki
  const hasMuddyPastelEarth =
    pieces.some(
      (p) =>
        p.color.id === 'dusty-rose' ||
        p.color.id === 'mauve' ||
        p.color.id === 'plum'
    ) &&
    pieces.some(
      (p) =>
        p.color.id === 'mustard' ||
        p.color.id === 'terracotta' ||
        p.color.id === 'rust' ||
        p.color.id === 'khaki' ||
        p.color.id === 'cognac'
    );

  // Stark Jet Black shoes paired with warm earth major combos (e.g., Terracotta + Khaki + Black shoes)
  const hasStarkBlackOnWarmEarth =
    shoesColor.id === 'black' &&
    warmPieces.length >= 2 &&
    pieces.some(
      (p) =>
        p.slot !== 'shoes' &&
        (p.color.id === 'khaki' ||
          p.color.id === 'camel' ||
          p.color.id === 'terracotta' ||
          p.color.id === 'rust' ||
          p.color.id === 'mustard')
    );

  const warmNames = joinShadeList(
    warmPieces.slice(0, 3).map((p) => formatShadeLabel(p.color))
  );
  const coolNames = joinShadeList(
    coolPieces.slice(0, 3).map((p) => formatShadeLabel(p.color))
  );
  const neutralTempNames = joinShadeList(
    pieces
      .filter((p) => p.color.undertone === 'neutral')
      .slice(0, 3)
      .map((p) => formatShadeLabel(p.color))
  );

  if (harshUndertoneClash || hasMuddyPastelEarth) {
    score -= 18;
    warmStrictAccents.forEach((p) => flaggedSlots.add(p.slot));
    coolStrictAccents.forEach((p) => flaggedSlots.add(p.slot));
    const warmConflict = joinShadeList(
      (warmStrictAccents.length > 0 ? warmStrictAccents : warmPieces)
        .slice(0, 2)
        .map((p) => formatShadeLabel(p.color))
    );
    const coolConflict = joinShadeList(
      (coolStrictAccents.length > 0 ? coolStrictAccents : coolPieces)
        .slice(0, 2)
        .map((p) => formatShadeLabel(p.color))
    );
    insights.push({
      id: 'undertones',
      label: 'Warm vs. Cool Friction',
      status: 'fail',
      detail: `Warm ${warmConflict} clashes with cool ${coolConflict}, creating undertone friction—align temperature or swap one piece to a true neutral.`,
    });
  } else if (hasStarkBlackOnWarmEarth) {
    score -= 24;
    flaggedSlots.add('shoes');
    insights.push({
      id: 'undertones',
      label: 'Stark Black on Warm Earth',
      status: 'warn',
      detail: `${shoesColor.name} footwear feels stark beneath warm ${warmNames}—Espresso, Chocolate, or Cream harmonizes far better.`,
    });
  } else if (warmPieces.length > 0 && coolPieces.length === 0) {
    insights.push({
      id: 'undertones',
      label: 'Warm Undertone Alignment',
      status: 'pass',
      detail: `Consistent warm undertones across ${warmNames} let every garment transition naturally without visual friction.`,
    });
  } else if (coolPieces.length > 0 && warmPieces.length === 0) {
    insights.push({
      id: 'undertones',
      label: 'Cool Undertone Alignment',
      status: 'pass',
      detail: `Crisp cool undertones across ${coolNames} keep the entire look sharp, modern, and color-accurate.`,
    });
  } else if (warmPieces.length > 0 && coolPieces.length > 0) {
    if (hasComplementaryAccent) {
      insights.push({
        id: 'undertones',
        label: 'Balanced Warm–Cool Contrast',
        status: 'pass',
        detail: `${coolNames} (cool) paired with ${warmNames} (warm) creates a balanced warm–cool contrast instead of clashing.`,
      });
    } else {
      insights.push({
        id: 'undertones',
        label: 'Mixed Undertones (Bridged)',
        status: 'info',
        detail: `${coolNames} (cool) and ${warmNames} (warm) balance comfortably thanks to neutral tones bridging the temperature shift.`,
      });
    }
  } else {
    insights.push({
      id: 'undertones',
      label: 'Pure Neutral Temperature',
      status: 'pass',
      detail: `${neutralTempNames || 'Achromatic tones'} stay completely temperature-neutral—relying purely on silhouette and light-to-dark contrast.`,
    });
  }

  // -------------------------------------------------------
  // 4. VALUE & CONTRAST BALANCE
  // -------------------------------------------------------
  const allDark = maxVal <= 30 && !isAllBlack;
  const allMidFlat = minVal >= 36 && maxVal <= 68 && valueRange < 22;

  // Soften all-dark check when it's a refined moody neutral pairing (e.g. Plum + Charcoal + Black)
  const isMoodyEvening =
    allDark &&
    !hasMajorNavyBlack &&
    !hasBlackChocolate &&
    uniqueAccentColors.length <= 1 &&
    pieces.filter((p) => p.color.neutralTier === 'true').length >= 2;

  if (isAllBlack) {
    score -= 4;
    insights.push({
      id: 'value-contrast',
      label: 'Monochrome Noir',
      status: 'pass',
      detail:
        'All-black works cleanly as an editorial silhouette—lean on fabric texture (wool, leather, knit) for dimension.',
    });
  } else if (isMoodyEvening) {
    score -= 4;
    insights.push({
      id: 'value-contrast',
      label: 'Moody Low-Key Contrast',
      status: 'pass',
      detail:
        'Deep jewel tones anchored by Charcoal and Black read sleek for evening wear—varying fabric sheen keeps it sharp.',
    });
  } else if (allDark) {
    score -= 14;
    flaggedSlots.add('top');
    flaggedSlots.add('shoes');
    insights.push({
      id: 'value-contrast',
      label: 'Heavy / Low Contrast',
      status: 'warn',
      detail:
        'Every garment sits in a dark value range—mixing different darks without a lighter break feels heavy and muddled.',
    });
  } else if (allMidFlat) {
    score -= 10;
    flaggedSlots.add('bottoms');
    flaggedSlots.add('shoes');
    insights.push({
      id: 'value-contrast',
      label: 'Flat Mid-Tone Range',
      status: 'warn',
      detail:
        'All pieces share similar medium lightness; darken the bottoms/shoes or brighten the top to establish depth.',
    });
  } else if (isTonalChromatic && valueRange >= 28) {
    score += 3;
    insights.push({
      id: 'value-contrast',
      label: 'Tonal Value Ladder',
      status: 'pass',
      detail:
        'Stepping smoothly from light to dark within one hue family creates refined, editorial depth.',
    });
  } else if (valueRange >= 48) {
    insights.push({
      id: 'value-contrast',
      label: 'Crisp Value Contrast',
      status: 'pass',
      detail:
        'Strong separation between light and dark garments keeps each piece distinct and well-framed.',
    });
  } else {
    insights.push({
      id: 'value-contrast',
      label: 'Soft Low-Contrast Balance',
      status: 'info',
      detail:
        'Gentle value transitions give this outfit a calm, understated mood.',
    });
  }

  // -------------------------------------------------------
  // 5. 60-30-10 PROPORTION RULE
  // -------------------------------------------------------
  // Group share by color family (or exact color for achromatic)
  const groupShares = new Map<string, number>();
  for (const p of pieces) {
    const key =
      p.color.hueFamily === 'achromatic' || p.color.neutralTier === 'true'
        ? p.color.valueBand === 'very-light' || p.color.valueBand === 'light'
          ? 'light-neutral'
          : p.color.valueBand === 'very-dark' || p.color.valueBand === 'dark'
          ? 'dark-neutral'
          : 'mid-neutral'
        : p.color.hueFamily;
    groupShares.set(key, (groupShares.get(key) ?? 0) + p.weight);
  }

  const sortedShares = Array.from(groupShares.values()).sort((a, b) => b - a);
  const dominantShare = sortedShares[0] ?? 100;
  const distinctGroups = sortedShares.length;

  const nonNeutralGroups = new Set(
    pieces
      .filter((p) => p.color.neutralTier !== 'true')
      .map((p) => p.color.hueFamily)
  ).size;

  if (distinctGroups >= 4 && nonNeutralGroups >= 3 && uniqueAccentColors.length >= 2 && !hasAnalogousAccent) {
    score -= 10;
    insights.push({
      id: 'proportions',
      label: '60–30–10 Proportion',
      status: 'warn',
      detail:
        'Four separate color zones split visual weight too evenly—repeat one neutral (like matching jacket & shoes) to unify the look.',
    });
  } else if (dominantShare >= 46 && dominantShare <= 76 && distinctGroups >= 2) {
    insights.push({
      id: 'proportions',
      label: '60–30–10 Proportion',
      status: 'pass',
      detail: `Strong visual hierarchy: your dominant color family anchors ~${dominantShare}% while secondary and accent slots stay well-proportioned.`,
    });
  } else if (distinctGroups === 1) {
    insights.push({
      id: 'proportions',
      label: 'Monochrome Proportion',
      status: 'info',
      detail:
        '100% single-family palette—proportion comes from silhouette and light-to-dark value shifts instead of hue blocks.',
    });
  } else {
    insights.push({
      id: 'proportions',
      label: 'Balanced Proportions',
      status: 'pass',
      detail: `Clean visual split (${sortedShares.slice(0, 3).join('% / ')}%) with no garment overpowering the rest.`,
    });
  }

  // -------------------------------------------------------
  // 6. FORMALITY, SEASONALITY & LAYERING COHERENCE
  // -------------------------------------------------------
  const { outerType, midType, baseType, bottomsType, shoesType } = garmentTypes;
  const neckType = accessories.neckwear.type;
  const isTieOrBow =
    neckType === 'necktie' || neckType === 'knit-tie' || neckType === 'bow-tie';
  const hasShorts = isShortsType(bottomsType);
  const hasBoots = isBootType(shoesType);
  const hasWarmShoe = isWarmWeatherShoe(shoesType);
  const hasExplicitGarments = Boolean(
    outfit.outerType ||
      outfit.midType ||
      outfit.baseType ||
      outfit.bottomsType ||
      outfit.shoesType ||
      outfit.hasMidLayer
  );

  if (hasExplicitGarments) {
    let hasFormalityIssue = false;
    const isTuxedoContext =
      outerType === 'tuxedo-jacket' || bottomsType === 'tuxedo-trousers';
    const isSuitContext =
      outerType === 'suit-jacket' || outerType === 'double-breasted';
    const hasTailoredOuter = isTailoredJacket(outerType);
    const hasDressTrousers = isTailoredTrouser(bottomsType);

    // 6A-0. Tuxedo & Black-Tie Protocol Enforcement
    if (isTuxedoContext) {
      let tuxPenaltyCount = 0;

      // 1) Matched tuxedo jacket & tuxedo trousers (allowing Ivory/Cream/White dinner jacket over Black tuxedo trousers)
      const isDinnerJacketCombo =
        outerType === 'tuxedo-jacket' &&
        (jacketColor?.id === 'white' || jacketColor?.id === 'cream') &&
        bottomsType === 'tuxedo-trousers' &&
        bottomsColor.id === 'black';
      const hasMatchedTuxTrousers =
        outerType === 'tuxedo-jacket' &&
        (bottomsType === 'tuxedo-trousers' || bottomsType === 'suit-trousers') &&
        jacketColor !== null &&
        jacketColor.id === bottomsColor.id;

      if (!isDinnerJacketCombo && !hasMatchedTuxTrousers) {
        score -= 22;
        hasFormalityIssue = true;
        tuxPenaltyCount++;
        insights.push({
          id: 'tuxedo-matching',
          label: 'Tuxedo Matching Required',
          status: 'fail',
          detail:
            outerType !== 'tuxedo-jacket'
              ? 'Tuxedo Trousers (with satin side stripes) should only be worn with a matching Tuxedo Jacket—swap to Suit Trousers or Flat-Front Dress Pants for blazers and jackets.'
              : `A Tuxedo Jacket requires matching ${jacketColor?.shortName ?? 'Black'} Tuxedo Trousers (or Black Tuxedo Trousers beneath an Ivory dinner jacket)—use "Match Suit / Tuxedo" to sync them.`,
        });
      }

      // 2) Crisp White Tuxedo / Dress Shirt
      const validTuxShirt =
        (baseType === 'tuxedo-shirt' || baseType === 'dress-shirt') &&
        (topColor.id === 'white' || topColor.id === 'cream');
      if (!validTuxShirt) {
        score -= 18;
        hasFormalityIssue = true;
        tuxPenaltyCount++;
        insights.push({
          id: 'tuxedo-shirt',
          label: 'Tuxedo Shirt Protocol',
          status: 'fail',
          detail:
            'Black tie calls for a crisp Pure White Tuxedo Shirt (wing/pleated) or Spread-Collar Dress Shirt—casual tops or colored shirts break formal evening code.',
        });
      }

      // 3) Bow Tie Dress Code standard (Black Bow Tie for Black Tie; White Bow Tie + White Waistcoat for White Tie)
      const isWhiteTieCombo =
        outerType === 'tuxedo-jacket' &&
        jacketColor?.id === 'black' &&
        bottomsColor.id === 'black' &&
        midType === 'waistcoat' &&
        midColor?.id === 'white' &&
        topColor.id === 'white' &&
        neckType === 'bow-tie' &&
        accessories.neckwear.color === 'white';
      const isBlackTieBow =
        neckType === 'bow-tie' &&
        accessories.neckwear.pattern === 'solid' &&
        (accessories.neckwear.color === 'black' ||
          accessories.neckwear.color === 'navy');
      const isWhiteBowWithBlackWaist =
        neckType === 'bow-tie' &&
        accessories.neckwear.color === 'white' &&
        !isWhiteTieCombo;

      if (isWhiteTieCombo) {
        score += 2;
        insights.push({
          id: 'bowtie-dress-code',
          label: 'White Tie Bow Tie Standard',
          status: 'pass',
          detail:
            'Crisp White piqué Bow Tie paired with a White Waistcoat and White Wing-Collar Shirt honors ultra-formal White Tie protocol (traditionally worn with a black tailcoat).',
        });
      } else if (isWhiteBowWithBlackWaist) {
        score -= 10;
        hasFormalityIssue = true;
        tuxPenaltyCount++;
        insights.push({
          id: 'bowtie-dress-code',
          label: 'White Bow Tie Needs White Tie Waistcoat',
          status: 'warn',
          detail:
            'A White Bow Tie is strictly reserved for White Tie (paired with a White Waistcoat and tailcoat)—for Black Tie with a tuxedo, switch to a solid Black silk Bow Tie.',
        });
      } else if (!isBlackTieBow) {
        score -= 14;
        hasFormalityIssue = true;
        tuxPenaltyCount++;
        insights.push({
          id: 'tuxedo-neckwear',
          label: 'Black Bow Tie Recommended',
          status: 'warn',
          detail:
            neckType === 'necktie' || neckType === 'knit-tie'
              ? 'Standard neckties clash with satin tuxedo lapels—pair a Tuxedo Jacket with a solid Black silk Bow Tie.'
              : neckType === 'bow-tie'
              ? 'Classic Black Tie calls for a solid Black silk Bow Tie (and White Tie requires a White Bow Tie + White Waistcoat)—skip colored or patterned bow ties for strict formal events.'
              : 'Finish your Tuxedo with a crisp solid Black Bow Tie under the wing or spread collar to complete Black Tie.',
        });
      }

      // 4) Polished Black Dress Shoes (flag brown leather or casual shoes)
      if (shoesType !== 'dress-shoes' || shoesColor.id !== 'black') {
        score -= 20;
        hasFormalityIssue = true;
        tuxPenaltyCount++;
        flaggedSlots.add('shoes');
        insights.push({
          id: 'tuxedo-shoes',
          label: 'Tuxedo Footwear Clash',
          status: 'fail',
          detail:
            shoesType !== 'dress-shoes'
              ? `Casual ${getShoesMeta(shoesType).label} clash sharply with a Tuxedo—wear polished Black patent or wholecut Dress Shoes.`
              : `Brown or colored ${shoesColor.shortName} dress shoes break Black Tie—switch to polished Jet Black Dress Shoes.`,
        });
      }

      // 5) No Belt on a Tuxedo
      if (accessories.beltStyle !== 'none') {
        score -= 12;
        hasFormalityIssue = true;
        tuxPenaltyCount++;
        insights.push({
          id: 'tuxedo-belt',
          label: 'No Belt with a Tuxedo',
          status: 'warn',
          detail:
            'Never wear a belt with Tuxedo Trousers—black tie relies on clean side tabs, hidden suspenders, and an optional Cummerbund or Waistcoat.',
        });
      }

      if (tuxPenaltyCount === 0) {
        score += 3;
        insights.push({
          id: 'tuxedo-protocol',
          label: isWhiteTieCombo
            ? 'Ultra-Formal White-Tie Execution'
            : 'Classic Black-Tie Execution',
          status: 'pass',
          detail: isWhiteTieCombo
            ? 'Textbook White Tie hierarchy: black evening tailoring, crisp white piqué waistcoat & wing-collar shirt, white bow tie, and polished black dress shoes—beltless.'
            : 'Textbook Black Tie: satin lapels, matching tuxedo trousers, crisp white formal shirt, solid black silk bow tie, and polished black dress shoes.',
        });
      }
    } else if (isSuitContext) {
      // Matched Suit Jacket / Double-Breasted Jacket coherence
      if (
        hasShorts ||
        bottomsType === 'jeans' ||
        baseType === 'hawaiian' ||
        baseType === 'henley' ||
        shoesType === 'sandals' ||
        shoesType === 'work-boots' ||
        shoesType === 'chunky-sneakers'
      ) {
        score -= 20;
        hasFormalityIssue = true;
        insights.push({
          id: 'formality',
          label: 'Suit Formality Clash',
          status: 'fail',
          detail: `A structured ${getOuterMeta(outerType).label} belongs with matched Suit Trousers (or tailored dress pants), a Dress Shirt or knit, and Dress Shoes or Loafers—not casual ${
            hasShorts
              ? getBottomsMeta(bottomsType).label
              : bottomsType === 'jeans'
              ? 'Jeans'
              : baseType === 'hawaiian' || baseType === 'henley'
              ? getBaseMeta(baseType).label
              : getShoesMeta(shoesType).label
          }.`,
        });
      } else if (
        outerType === 'suit-jacket' &&
        hasDressTrousers &&
        jacketColor &&
        jacketColor.id !== bottomsColor.id
      ) {
        score -= 12;
        hasFormalityIssue = true;
        insights.push({
          id: 'suit-matching',
          label: 'Unmatched Suit Jacket & Trousers',
          status: 'warn',
          detail: `Your ${jacketColor.shortName} Suit Jacket and ${bottomsColor.shortName} trousers don’t match—toggle "Match Suit / Tuxedo" to sync them, or switch to a Blazer for intentional separates.`,
        });
      } else if (
        hasDressTrousers &&
        jacketColor &&
        jacketColor.id === bottomsColor.id
      ) {
        score += 2;
        insights.push({
          id: 'suit-matching',
          label:
            midType === 'waistcoat' && midColor?.id === jacketColor.id
              ? '3-Piece Tailored Suit'
              : 'Matched Tailored Suit',
          status: 'pass',
          detail:
            midType === 'waistcoat' && midColor?.id === jacketColor.id
              ? `Matched ${jacketColor.shortName} jacket, waistcoat, and trousers create a commanding 3-piece formal silhouette.`
              : `Matched ${jacketColor.shortName} suiting across jacket and trousers creates a sharp, elongated tailored column.`,
        });
      }
    }

    // Formal mid-layers & tuxedo shirt used out of context
    if (midType === 'cummerbund' && outerType !== 'tuxedo-jacket') {
      score -= 18;
      hasFormalityIssue = true;
      insights.push({
        id: 'cummerbund-rule',
        label: 'Cummerbund Is Strictly Black Tie',
        status: 'fail',
        detail:
          'A pleated satin Cummerbund is worn exclusively with a Tuxedo Jacket and Bow Tie—swap to a Waistcoat or remove it for suits and casual looks.',
      });
    } else if (
      midType === 'waistcoat' &&
      (hasShorts ||
        baseType === 'hawaiian' ||
        shoesType === 'sandals' ||
        shoesType === 'chunky-sneakers' ||
        outerType === 'bomber' ||
        outerType === 'denim-jacket')
    ) {
      score -= 16;
      hasFormalityIssue = true;
      insights.push({
        id: 'waistcoat-rule',
        label: 'Waistcoat Formality Mismatch',
        status: 'warn',
        detail:
          'A formal tailored Waistcoat belongs with a Suit Jacket, Tuxedo, or tailored Dress Trousers and Dress Shirt—not shorts, streetwear, or sandals.',
      });
    } else if (
      baseType === 'tuxedo-shirt' &&
      !isTuxedoContext &&
      (hasShorts ||
        bottomsType === 'jeans' ||
        bottomsType === 'chinos' ||
        !hasTailoredOuter)
    ) {
      score -= 16;
      hasFormalityIssue = true;
      insights.push({
        id: 'tux-shirt-rule',
        label: 'Tuxedo Shirt Outside Black Tie',
        status: 'warn',
        detail:
          'A pleated wing-collar Tuxedo Shirt is built specifically for a Tuxedo Jacket and Bow Tie—use a Spread-Collar Dress Shirt or Oxford for suits and smart casual.',
      });
    }

    // 6A. Seasonality & Shorts Formality Checks
    if (
      !isTuxedoContext &&
      !hasFormalityIssue &&
      hasShorts &&
      (outerType === 'overcoat' ||
        hasBoots ||
        shoesType === 'dress-shoes' ||
        midType === 'turtleneck' ||
        midType === 'mock-neck' ||
        neckType === 'scarf' ||
        (outerType !== 'none' && midType !== 'none'))
    ) {
      score -= 22;
      hasFormalityIssue = true;
      const offending: string[] = [];
      if (outerType === 'overcoat') offending.push('Overcoat');
      if (hasBoots) offending.push(getShoesMeta(shoesType).label);
      if (shoesType === 'dress-shoes') offending.push('Dress Shoes');
      if (midType === 'turtleneck' || midType === 'mock-neck') {
        offending.push(getMidMeta(midType).label);
      }
      if (neckType === 'scarf') offending.push('Scarf');
      if (outerType !== 'none' && midType !== 'none' && offending.length === 0) {
        offending.push('heavy 3-layer stack');
      }
      insights.push({
        id: 'formality',
        label: 'Season & Formality Clash',
        status: 'fail',
        detail: `${getBottomsMeta(bottomsType).label} clash sharply with ${offending.join(', ')}—swap to Chinos or Jeans for cool weather, or simplify to a light top and Boat Shoes, Sneakers, Loafers, or Sandals.`,
      });
    } else if (
      bottomsType === 'swim-trunks' &&
      (outerType === 'blazer' ||
        baseType === 'oxford' ||
        midType === 'cardigan' ||
        midType === 'sweater-vest' ||
        midType === 'collared-knit' ||
        shoesType === 'loafers' ||
        shoesType === 'driving-mocs' ||
        shoesType === 'dress-shoes' ||
        hasBoots)
    ) {
      score -= 20;
      hasFormalityIssue = true;
      insights.push({
        id: 'formality',
        label: 'Swim Trunks Formality Clash',
        status: 'fail',
        detail:
          'Swim Trunks are strictly beach/resort casual and clash with tailored shirts, knits, or leather dress shoes—pair them with a Camp Collar Shirt or T-Shirt and Leather Sandals, Boat Shoes/Espadrilles, or Minimalist Sneakers.',
      });
    } else if (
      bottomsType === 'athletic-shorts' &&
      (outerType === 'blazer' ||
        baseType === 'oxford' ||
        midType === 'cardigan' ||
        midType === 'sweater-vest' ||
        midType === 'collared-knit' ||
        shoesType === 'loafers' ||
        shoesType === 'driving-mocs' ||
        shoesType === 'dress-shoes' ||
        hasBoots)
    ) {
      score -= 18;
      hasFormalityIssue = true;
      insights.push({
        id: 'formality',
        label: 'Athleisure Formality Clash',
        status: 'fail',
        detail:
          'Athletic / Sweat Shorts clash with tailored pieces—keep the register consistent with a T-Shirt, Hoodie, or Crewneck and Retro/Minimalist Sneakers or Slides.',
      });
    } else if (
      baseType === 'hawaiian' &&
      (outerType === 'blazer' ||
        outerType === 'overcoat' ||
        bottomsType === 'wool-trousers' ||
        shoesType === 'dress-shoes' ||
        isTieOrBow)
    ) {
      score -= 22;
      hasFormalityIssue = true;
      insights.push({
        id: 'formality',
        label: 'Hawaiian Shirt vs. Formal Tailoring',
        status: 'fail',
        detail:
          'A Hawaiian / Camp Collar shirt is a relaxed warm-weather statement piece—pairing it with structured suiting, wool trousers, dress shoes, or a tie creates a harsh formality clash. Pair it solo with solid neutral shorts or chinos and casual summer footwear.',
      });
    } else if (
      baseType === 'hawaiian' &&
      (hasBoots ||
        midType === 'turtleneck' ||
        midType === 'mock-neck' ||
        midType === 'hoodie' ||
        midType === 'sweater-vest' ||
        neckType === 'scarf')
    ) {
      score -= 16;
      hasFormalityIssue = true;
      insights.push({
        id: 'formality',
        label: 'Warm-Weather Shirt vs. Cold Gear',
        status: 'warn',
        detail:
          'A breezy Hawaiian / Camp Collar shirt feels seasonally mismatched against heavy winter knits or boots—wear it solo (or under a light open overshirt) with Boat Shoes, Sandals, Loafers, or Sneakers.',
      });
    } else if (
      shoesType === 'sandals' &&
      (outerType === 'blazer' ||
        outerType === 'overcoat' ||
        bottomsType === 'wool-trousers' ||
        midType === 'turtleneck' ||
        midType === 'mock-neck' ||
        midType === 'sweater-vest' ||
        isTieOrBow ||
        neckType === 'scarf')
    ) {
      score -= 20;
      hasFormalityIssue = true;
      insights.push({
        id: 'formality',
        label: 'Sandals Season & Formality Clash',
        status: 'fail',
        detail:
          'Leather Sandals / Slides are strictly warm-weather relaxed footwear and clash with wool tailoring, winter coats, or formal layers—pair them with Linen/Chino Shorts, Swim Trunks, or relaxed summer chinos.',
      });
    } else if (
      hasWarmShoe &&
      (outerType === 'overcoat' ||
        midType === 'turtleneck' ||
        midType === 'mock-neck' ||
        neckType === 'scarf')
    ) {
      score -= 14;
      hasFormalityIssue = true;
      insights.push({
        id: 'formality',
        label: 'Summer Footwear in Cold Layers',
        status: 'warn',
        detail: `${getShoesMeta(shoesType).label} are warm-weather shoes and feel out of season beneath heavy winter layers—swap to Chelsea Boots, Chukka Boots, or Work Boots.`,
      });
    } else if (
      outerType === 'blazer' &&
      (baseType === 'henley' ||
        bottomsType === 'chino-shorts' ||
        bottomsType === 'linen-shorts' ||
        bottomsType === 'denim-shorts')
    ) {
      score -= 15;
      hasFormalityIssue = true;
      insights.push({
        id: 'formality',
        label: 'Blazer Formality Mismatch',
        status: 'warn',
        detail:
          hasShorts
            ? `A structured Blazer feels mismatched above casual ${getBottomsMeta(bottomsType).label}—swap to Chinos, Wool Trousers, or Tailored Shorts, or replace the blazer with a casual Overshirt.`
            : 'A structured Blazer feels discordant paired with a rugged Henley—use an Oxford, Polo, Turtleneck, Collared Knit, or clean T-Shirt for effortless smart casual.',
      });
    } else if (
      shoesType === 'dress-shoes' &&
      (outerType === 'bomber' ||
        outerType === 'denim-jacket' ||
        midType === 'hoodie' ||
        baseType === 'henley' ||
        (baseType === 'tshirt' && outerType === 'none' && midType === 'none'))
    ) {
      score -= 18;
      hasFormalityIssue = true;
      insights.push({
        id: 'formality',
        label: 'Dress Shoe Formality Clash',
        status: 'fail',
        detail:
          'Formal Dress Shoes feel overly sharp next to casual pieces like a Hoodie, Bomber, Denim Jacket, or solo T-Shirt—swap to Sneakers, Loafers, Chukkas, or Chelsea Boots.',
      });
    } else if (
      shoesType === 'work-boots' &&
      (outerType === 'blazer' || bottomsType === 'wool-trousers' || isTieOrBow)
    ) {
      score -= 16;
      hasFormalityIssue = true;
      insights.push({
        id: 'formality',
        label: 'Work Boots on Tailored Suiting',
        status: 'fail',
        detail:
          'Rugged Lace-Up Work Boots are too heavy for tailored suiting—pair them with Jeans, Chinos, Overshirts, and Denim Jackets, or swap to Chelsea Boots / Loafers for tailoring.',
      });
    } else if (
      shoesType === 'chunky-sneakers' &&
      ((hasTailoredOuter && hasDressTrousers) || isTieOrBow)
    ) {
      score -= 14;
      hasFormalityIssue = true;
      insights.push({
        id: 'formality',
        label: 'Chunky Sneakers on Formal Tailoring',
        status: 'warn',
        detail:
          'Bulky Retro / Chunky Sneakers fight sharp formal tailoring—swap to Minimalist Sneakers, Loafers, or Dress Shoes.',
      });
    } else if (
      midType === 'hoodie' &&
      hasTailoredOuter &&
      hasDressTrousers
    ) {
      score -= 12;
      hasFormalityIssue = true;
      insights.push({
        id: 'formality',
        label: 'Hoodie & Suiting Tension',
        status: 'warn',
        detail:
          'A fleece Hoodie under tailored suiting and dress trousers pulls in opposite directions—swap to Jeans/Chinos and Sneakers, or pick a Turtleneck or Mock Neck for tailored warmth.',
      });
    } else if (
      hasDressTrousers &&
      (outerType === 'denim-jacket' || baseType === 'henley')
    ) {
      score -= 10;
      hasFormalityIssue = true;
      insights.push({
        id: 'formality',
        label: 'Formality Stretch',
        status: 'warn',
        detail: `${getBottomsMeta(bottomsType).label} lean dressy next to rugged workwear like a Denim Jacket or Henley—Chinos or Jeans keep the vibe more cohesive.`,
      });
    }

    // 6B. Collar & Neckline Layering Checks (Turtleneck, Mock Neck, Collared Knit, Vest, Hoodie, 1/4-Zip)
    const hasCollaredBase =
      isDressBaseShirt(baseType) || baseType === 'polo' || baseType === 'hawaiian';
    if (
      (midType === 'turtleneck' || midType === 'mock-neck') &&
      hasCollaredBase
    ) {
      score -= 22;
      hasFormalityIssue = true;
      insights.push({
        id: 'neckline',
        label: `Collared Shirt Under ${getMidMeta(midType).shortLabel}`,
        status: 'fail',
        detail: `Layering a collared ${getBaseMeta(baseType).label} underneath a fitted ${getMidMeta(midType).label} creates awkward bulk inside the neck—wear a smooth T-Shirt underneath so the collar sits cleanly.`,
      });
    } else if (midType === 'collared-knit' && hasCollaredBase) {
      score -= 12;
      hasFormalityIssue = true;
      insights.push({
        id: 'neckline',
        label: 'Double Collar Stack',
        status: 'warn',
        detail: `Stacking a ${getBaseMeta(baseType).shortLabel} collar inside a Collared Knit creates competing collars—pair a Collared Knit over a clean crewneck T-Shirt instead.`,
      });
    } else if (midType === 'hoodie' && hasCollaredBase) {
      score -= 10;
      hasFormalityIssue = true;
      insights.push({
        id: 'neckline',
        label: 'Collared Shirt Under Hoodie',
        status: 'warn',
        detail: `A structured ${getBaseMeta(baseType).shortLabel} collar clashes beneath a casual Hoodie—keep the base effortless with a clean crewneck T-Shirt.`,
      });
    } else if (midType === 'sweater-vest' && baseType === 'hawaiian') {
      score -= 14;
      hasFormalityIssue = true;
      insights.push({
        id: 'neckline',
        label: 'Sweater Vest & Camp Collar Clash',
        status: 'warn',
        detail:
          'A preppy Knit Vest clashes with the breezy resort cut of a Hawaiian / Camp Collar shirt—pair a Sweater Vest with an Oxford, Polo, or crisp T-Shirt.',
      });
    } else if (
      midType === 'quarter-zip' &&
      (baseType === 'polo' || baseType === 'henley' || baseType === 'hawaiian')
    ) {
      score -= 10;
      hasFormalityIssue = true;
      insights.push({
        id: 'neckline',
        label: 'Competing Necklines',
        status: 'warn',
        detail: `Stacking a ${getBaseMeta(baseType).shortLabel} placket beneath a Quarter-Zip creates bulk at the collar—pair a Quarter-Zip with a clean T-Shirt or crisp Oxford instead.`,
      });
    } else if (
      midType === 'turtleneck' &&
      (outerType === 'blazer' || outerType === 'overcoat') &&
      !hasShorts &&
      !isTieOrBow
    ) {
      score += 2;
      insights.push({
        id: 'neckline',
        label: 'Tailored Turtleneck Framing',
        status: 'pass',
        detail: `A folded Turtleneck beneath a ${getOuterMeta(outerType).label} creates an elongated, effortless editorial neckline—sharp and refined without needing a tie.`,
      });
    } else if (
      midType === 'mock-neck' &&
      (outerType === 'blazer' || outerType === 'overcoat' || outerType === 'overshirt' || outerType === 'bomber') &&
      !hasShorts
    ) {
      insights.push({
        id: 'neckline',
        label: 'Sleek Mock-Neck Layering',
        status: 'pass',
        detail: `A shorter standing Mock Neck frames your ${getOuterMeta(outerType).shortLabel} with modern minimal height and zero collar bulk.`,
      });
    } else if (
      midType === 'collared-knit' &&
      baseType === 'tshirt' &&
      bottomsType !== 'athletic-shorts' &&
      bottomsType !== 'swim-trunks'
    ) {
      score += 1;
      insights.push({
        id: 'neckline',
        label: 'Collared Knit Smart-Casual Bridge',
        status: 'pass',
        detail:
          'A Collared Knit / Sweater Polo bridges relaxed knitwear and tailored polish—giving you clean collar structure without the stiffness of a dress shirt.',
      });
    } else if (
      midType === 'sweater-vest' &&
      (baseType === 'oxford' || baseType === 'polo') &&
      !hasShorts
    ) {
      insights.push({
        id: 'neckline',
        label: 'Sweater Vest Collar Framing',
        status: 'pass',
        detail: `A sleeveless Sweater Vest showcases your ${getBaseMeta(baseType).shortLabel} sleeves and collar cleanly while adding classic preppy depth.`,
      });
    } else if (
      midType === 'hoodie' &&
      (outerType === 'bomber' || outerType === 'denim-jacket' || outerType === 'overshirt' || outerType === 'overcoat') &&
      (shoesType === 'sneakers' || shoesType === 'chunky-sneakers' || shoesType === 'work-boots') &&
      !hasShorts
    ) {
      insights.push({
        id: 'neckline',
        label: 'Off-Duty Hoodie Layering',
        status: 'pass',
        detail: `Layering a relaxed Hoodie inside a ${getOuterMeta(outerType).label} creates effortless street-smart dimension.`,
      });
    } else if (
      midType === 'crewneck' &&
      baseType === 'oxford' &&
      topColor.value > (midColor?.value ?? 50) + 12
    ) {
      insights.push({
        id: 'neckline',
        label: 'Collar & Value Framing',
        status: 'pass',
        detail:
          'A lighter Oxford collar peeking above a darker Crewneck Sweater frames the face cleanly and adds tailored depth.',
      });
    } else if (
      midColor &&
      jacketColor &&
      (topColor.value >= midColor.value + 15 ||
        (jacketColor.value >= midColor.value + 22 && midColor.value >= topColor.value))
    ) {
      insights.push({
        id: 'layer-depth',
        label: '3-Layer Value Contrast',
        status: 'pass',
        detail:
          'Clear light-to-dark separation across Base, Mid, and Outer layers keeps each garment distinct instead of blending together.',
      });
    }

    // 6C. Positive Seasonal & Lifestyle Pairing Highlights
    const bottomsPat = getSlotPattern(outfit, 'bottoms');
    if (
      !hasFormalityIssue &&
      baseType === 'hawaiian' &&
      (hasShorts || bottomsType === 'chinos' || bottomsType === 'jeans') &&
      (hasWarmShoe || shoesType === 'loafers' || shoesType === 'sneakers')
    ) {
      const solidNeutralBottoms =
        bottomsPat.type === 'solid' && bottomsColor.neutralTier !== 'accent';
      if (solidNeutralBottoms) score += 2;
      insights.push({
        id: 'resort-statement',
        label: 'Warm-Weather Statement Balance',
        status: 'pass',
        detail: solidNeutralBottoms
          ? `Pairing your Hawaiian / Camp Collar shirt with solid neutral ${getBottomsMeta(bottomsType).label} and ${getShoesMeta(shoesType).label} nails relaxed summer proportion.`
          : `Relaxed ${getBottomsMeta(bottomsType).label} and ${getShoesMeta(shoesType).label} match your Camp Collar shirt’s effortless warm-weather mood.`,
      });
    } else if (
      !hasFormalityIssue &&
      hasShorts &&
      (bottomsType === 'linen-shorts' || bottomsType === 'chino-shorts' || bottomsType === 'tailored-shorts') &&
      (hasWarmShoe || shoesType === 'loafers' || shoesType === 'sneakers')
    ) {
      insights.push({
        id: 'summer-harmony',
        label:
          bottomsType === 'tailored-shorts'
            ? 'Elevated Warm-Weather Polish'
            : 'Summer Silhouette Harmony',
        status: 'pass',
        detail: `${getBottomsMeta(bottomsType).label} with ${getShoesMeta(shoesType).label} strike an effortless warm-weather balance.`,
      });
    } else if (
      !hasFormalityIssue &&
      bottomsType === 'athletic-shorts' &&
      (shoesType === 'chunky-sneakers' || shoesType === 'sneakers' || shoesType === 'sandals')
    ) {
      insights.push({
        id: 'summer-harmony',
        label: 'Relaxed Athleisure Coherence',
        status: 'pass',
        detail: `Athletic Shorts paired with ${getShoesMeta(shoesType).label} keep the off-duty sporty aesthetic sharp and cohesive.`,
      });
    } else if (
      !hasFormalityIssue &&
      shoesType === 'work-boots' &&
      (bottomsType === 'jeans' || bottomsType === 'chinos') &&
      (outerType === 'overshirt' || outerType === 'denim-jacket' || baseType === 'henley')
    ) {
      insights.push({
        id: 'heritage-harmony',
        label: 'Heritage Workwear Alignment',
        status: 'pass',
        detail: `Lace-Up Work Boots ground your ${getBottomsMeta(bottomsType).label} with authentic rugged proportions.`,
      });
    }

    if (!hasFormalityIssue) {
      const activeFormalities = [
        ...(outerType !== 'none' ? [getOuterMeta(outerType).formality] : []),
        ...(midType !== 'none' ? [getMidMeta(midType).formality] : []),
        getBaseMeta(baseType).formality,
        getBottomsMeta(bottomsType).formality,
        getShoesMeta(shoesType).formality,
      ];
      const avgFormality =
        activeFormalities.reduce((sum, n) => sum + n, 0) / activeFormalities.length;

      if (avgFormality >= 3.6) {
        insights.push({
          id: 'formality',
          label: 'Tailored Coherence',
          status: 'pass',
          detail:
            'Your garment silhouettes align cleanly in a sharp, tailored dress code from top to shoe.',
        });
      } else if (avgFormality >= 2.55) {
        insights.push({
          id: 'formality',
          label: 'Clean Smart-Casual Coherence',
          status: 'pass',
          detail:
            'Structured and relaxed silhouettes sit naturally in the same smart-casual register.',
        });
      } else {
        insights.push({
          id: 'formality',
          label: 'Relaxed Casual Coherence',
          status: 'pass',
          detail:
            'Casual silhouettes flow together effortlessly without any jarring formality jumps.',
        });
      }
    }
  }

  // -------------------------------------------------------
  // 7. PATTERN HARMONY, SCALE RULE & COLOR BRIDGING
  // -------------------------------------------------------
  interface ActivePatternPiece {
    slot: PatternSlot;
    primary: GarmentColor;
    secondary: GarmentColor;
    type: GarmentPatternType;
    meta: PatternMeta;
  }

  const patternedPieces: ActivePatternPiece[] = [];
  for (const piece of pieces) {
    if (!isPatternSlot(piece.slot)) continue;
    const pat = getSlotPattern(outfit, piece.slot);
    if (pat.type !== 'solid') {
      patternedPieces.push({
        slot: piece.slot,
        primary: piece.color,
        secondary: getColor(pat.color),
        type: pat.type,
        meta: getPatternMeta(pat.type),
      });
    }
  }

  let hasPatternClash = false;

  if (patternedPieces.length === 1) {
    const p = patternedPieces[0];
    // Check Color Bridging: does any other active solid garment repeat the secondary pattern color?
    const bridgedPiece = pieces.find(
      (other) =>
        other.slot !== p.slot &&
        (other.color.id === p.secondary.id ||
          (p.secondary.hueFamily !== 'achromatic' &&
            other.color.hueFamily === p.secondary.hueFamily &&
            Math.abs(other.color.value - p.secondary.value) <= 22))
    );

    if (bridgedPiece) {
      score += 2;
      insights.push({
        id: 'pattern-harmony',
        label: 'Single Pattern + Color Bridge',
        status: 'pass',
        detail: `Your ${p.meta.label} (${SLOT_LABELS[p.slot]}) works as a crisp focal point, while your ${bridgedPiece.color.shortName} ${SLOT_LABELS[bridgedPiece.slot].toLowerCase()} pulls directly from its ${p.secondary.shortName} pattern detail.`,
      });
    } else {
      insights.push({
        id: 'pattern-harmony',
        label: 'Single Pattern Anchor',
        status: 'pass',
        detail: `Anchoring one ${p.meta.label.toLowerCase()} piece (${SLOT_LABELS[p.slot]}) with solid garments keeps the outfit balanced and effortless.`,
      });
    }
  } else if (patternedPieces.length === 2) {
    const [p1, p2] = patternedPieces;
    const s1 = p1.meta.scale;
    const s2 = p2.meta.scale;

    const p1Colors = [p1.primary, p1.secondary];
    const p2Colors = [p2.primary, p2.secondary];
    const sharesColor = p1Colors.some((c1) =>
      p2Colors.some(
        (c2) =>
          c1.id === c2.id ||
          (c1.hueFamily !== 'achromatic' && c1.hueFamily === c2.hueFamily)
      )
    );
    const mostlyNeutralPrints =
      p1Colors.every((c) => c.neutralTier !== 'accent') ||
      p2Colors.every((c) => c.neutralTier !== 'accent');
    const cohesivePalette = sharesColor || mostlyNeutralPrints;

    if (s1 === 'bold' && s2 === 'bold') {
      score -= 24;
      hasPatternClash = true;
      flaggedPatternSlots.add(p1.slot);
      flaggedPatternSlots.add(p2.slot);
      insights.push({
        id: 'pattern-harmony',
        label: 'Competing Bold Patterns',
        status: 'fail',
        detail: `Pairing two bold, similar-scale patterns (${p1.meta.shortLabel} and ${p2.meta.shortLabel}) creates visual noise—swap one to a solid neutral or a subtle micro texture like Herringbone or Micro-Dot.`,
      });
    } else if (
      (p1.type === 'tropical-floral' || p2.type === 'tropical-floral') &&
      s1 !== 'micro' &&
      s2 !== 'micro'
    ) {
      const other = p1.type === 'tropical-floral' ? p2 : p1;
      score -= 20;
      hasPatternClash = true;
      flaggedPatternSlots.add(other.slot);
      insights.push({
        id: 'pattern-harmony',
        label: 'Tropical Print + Competing Pattern',
        status: 'fail',
        detail: `Tropical / Floral prints carry organic movement and clash beside ${other.meta.label}—keep every other piece solid so the botanical print stays clean and intentional.`,
      });
    } else if (s1 === 'medium' && s2 === 'medium' && p1.type === p2.type) {
      score -= 18;
      hasPatternClash = true;
      flaggedPatternSlots.add(p1.slot);
      flaggedPatternSlots.add(p2.slot);
      insights.push({
        id: 'pattern-harmony',
        label: 'Same-Scale Pattern Clash',
        status: 'warn',
        detail: `Stacking two matching-scale ${p1.meta.label.toLowerCase()} pieces fights for rhythm—vary the pattern scale (big + small) or make one piece solid.`,
      });
    } else if (s1 === 'micro' || s2 === 'micro' || s1 !== s2) {
      // Scale Rule satisfied! (micro+bold, micro+medium, micro+micro subtle, or medium+bold)
      if (cohesivePalette) {
        if (s1 === 'micro' || s2 === 'micro') score += 2;
        insights.push({
          id: 'pattern-harmony',
          label: 'Pattern Mixing (Scale Rule)',
          status: 'pass',
          detail: `Varying scale (${p1.meta.shortLabel} + ${p2.meta.shortLabel}) within a cohesive palette lets both prints breathe instead of clashing.`,
        });
      } else {
        score -= 10;
        flaggedPatternSlots.add(p2.slot);
        insights.push({
          id: 'pattern-harmony',
          label: 'Pattern Color Disconnect',
          status: 'warn',
          detail: `Your pattern scales contrast well (${p1.meta.shortLabel} + ${p2.meta.shortLabel}), but the colors inside both prints pull apart—tie them together with a shared neutral or bridge color.`,
        });
      }
    } else {
      // medium + medium of different types (e.g. Vertical Stripes + Gingham)
      if (cohesivePalette) {
        score -= 5;
        insights.push({
          id: 'pattern-harmony',
          label: 'Tight Two-Pattern Mix',
          status: 'info',
          detail: `Combining ${p1.meta.shortLabel} and ${p2.meta.shortLabel} works best because they share colors—keep all remaining layers strictly solid.`,
        });
      } else {
        score -= 16;
        hasPatternClash = true;
        flaggedPatternSlots.add(p1.slot);
        flaggedPatternSlots.add(p2.slot);
        insights.push({
          id: 'pattern-harmony',
          label: 'Competing Pattern Scales',
          status: 'warn',
          detail: `Two medium-scale patterns without a shared color compete visually—swap one piece to solid or a subtle Herringbone / Micro-Dot texture.`,
        });
      }
    }
  } else if (patternedPieces.length >= 3) {
    score -= 34;
    hasPatternClash = true;
    patternedPieces.forEach((p) => flaggedPatternSlots.add(p.slot));
    insights.push({
      id: 'pattern-harmony',
      label: `Too Many Patterns (${patternedPieces.length})`,
      status: 'fail',
      detail: `Stacking ${patternedPieces.length} separate patterns overwhelms the eye—switch at least one garment back to a solid neutral anchor.`,
    });
  }

  // Pattern Formality Coherence Check
  if (patternedPieces.length > 0) {
    const casualPattern = patternedPieces.find(
      (p) =>
        p.type === 'plaid' ||
        p.type === 'horizontal-stripes' ||
        p.type === 'tropical-floral'
    );
    const formalPattern = patternedPieces.find(
      (p) => p.type === 'herringbone' || p.type === 'vertical-stripes'
    );

    const isFormalContext =
      shoesType === 'dress-shoes' ||
      isSuitingJacket(outerType) ||
      (outerType === 'blazer' && isTailoredTrouser(bottomsType)) ||
      isTieOrBow;

    if (casualPattern && isFormalContext) {
      score -= casualPattern.type === 'tropical-floral' ? 24 : 20;
      hasPatternClash = true;
      flaggedPatternSlots.add(casualPattern.slot);
      insights.push({
        id: 'pattern-formality',
        label: 'Pattern Formality Clash',
        status: casualPattern.type === 'tropical-floral' ? 'fail' : 'warn',
        detail: `${casualPattern.meta.label} leans distinctly casual next to formal tailoring, ties, or Dress Shoes—switch to fine Vertical Stripes, Herringbone, or Solid, or relax the outfit into casual summer/weekend pieces.`,
      });
    } else if (formalPattern && hasShorts && bottomsType !== 'tailored-shorts') {
      score -= 10;
      flaggedPatternSlots.add(formalPattern.slot);
      insights.push({
        id: 'pattern-formality',
        label: 'Tailored Pattern on Casual Shorts',
        status: 'warn',
        detail: `${formalPattern.meta.label} reads dressy beside ${getBottomsMeta(bottomsType).label}—keep patterns relaxed (like Tropical, Breton stripes, or solid twill) for casual shorts.`,
      });
    }
  }

  // -------------------------------------------------------
  // 8. MENSWEAR ACCESSORIES (METALS, TIES, POCKET SQUARE & 10% ACCENT)
  // -------------------------------------------------------
  let hasAccessoryIssue = false;

  // 8A. The Metal Rule (Belt Buckle vs. Watch Hardware)
  if (accessories.beltStyle !== 'none' && accessories.watch.type !== 'none') {
    const bMetal = getMetalMeta(accessories.beltMetal);
    const wMetal = getMetalMeta(accessories.watch.metal);
    if (accessories.beltMetal === accessories.watch.metal) {
      insights.push({
        id: 'metal-rule',
        label: 'The Metal Rule: Matched',
        status: 'pass',
        detail: `Consistent ${wMetal.label} hardware across your watch and belt buckle gives the outfit a refined, cohesive finish.`,
      });
    } else {
      score -= 6;
      insights.push({
        id: 'metal-rule',
        label: 'Mixed Metal Finishes',
        status: 'info',
        detail: `Your watch is ${wMetal.label} while your belt buckle is ${bMetal.label}—matching metals subtly elevates tailored outfits.`,
      });
    }
  }

  // 8B. Belt & Watch Formality Polish
  if (accessories.beltStyle !== 'none' && isDrawstringShorts(bottomsType)) {
    score -= 12;
    hasAccessoryIssue = true;
    insights.push({
      id: 'belt-formality',
      label: 'Belt on Drawstring Shorts',
      status: 'warn',
      detail: `${getBottomsMeta(bottomsType).label} feature an elastic drawstring waist without belt loops—turn Belt off for a natural summer drape.`,
    });
  } else if (
    accessories.beltStyle === 'dress-leather' &&
    hasShorts &&
    bottomsType !== 'tailored-shorts'
  ) {
    score -= 10;
    hasAccessoryIssue = true;
    insights.push({
      id: 'belt-formality',
      label: 'Dress Belt on Casual Shorts',
      status: 'warn',
      detail: `A slim dress leather belt feels overly formal on ${getBottomsMeta(bottomsType).label}—switch to a Braided or Casual Leather belt.`,
    });
  } else if (
    accessories.beltStyle === 'braided' &&
    shoesType === 'dress-shoes' &&
    isTailoredJacket(outerType)
  ) {
    score -= 8;
    insights.push({
      id: 'belt-formality',
      label: 'Casual Belt with Formal Suiting',
      status: 'warn',
      detail:
        'A braided belt reads relaxed against Dress Shoes and tailored suiting—upgrade to a Leather Dress Belt.',
    });
  } else if (
    accessories.watch.type === 'field-canvas' &&
    shoesType === 'dress-shoes' &&
    isTailoredJacket(outerType)
  ) {
    score -= 6;
    insights.push({
      id: 'watch-formality',
      label: 'Casual Watch on Formal Suiting',
      status: 'info',
      detail:
        'A rugged canvas Field Watch pulls casual against Dress Shoes—a Leather-Strap or Metal Bracelet Watch matches tailoring seamlessly.',
    });
  }

  // 8C. Tie & Shirt Pairing Rules
  const neckColor = getColor(accessories.neckwear.color);
  const neckMeta = getNeckwearMeta(neckType);
  const neckPatMeta = getNeckwearPatternMeta(accessories.neckwear.pattern);

  if (isTieOrBow) {
    const incompatibleMidForTie =
      midType === 'turtleneck' ||
      midType === 'mock-neck' ||
      midType === 'collared-knit' ||
      midType === 'hoodie';

    // Formality Check: Tie requires collared dress/oxford/tuxedo shirt & real trousers/chinos/jeans
    if (!isDressBaseShirt(baseType) || hasShorts) {
      score -= 22;
      hasAccessoryIssue = true;
      insights.push({
        id: 'tie-formality',
        label: 'Tie Formality Clash',
        status: 'fail',
        detail: `A ${neckMeta.label} needs a collared button-down (Oxford, Dress Shirt, or Tuxedo Shirt) and trousers—pairing one with ${
          hasShorts ? getBottomsMeta(bottomsType).label : `a ${getBaseMeta(baseType).label}`
        } breaks menswear structure.`,
      });
    } else if (incompatibleMidForTie) {
      score -= 18;
      hasAccessoryIssue = true;
      insights.push({
        id: 'tie-formality',
        label: 'Tie & Mid-Layer Clash',
        status: 'fail',
        detail: `A ${neckMeta.label} cannot sit cleanly under a ${getMidMeta(midType).label}—switch to a Waistcoat, Cardigan, Sweater Vest, Crewneck, or remove the tie.`,
      });
    } else if (
      (neckType === 'necktie' || neckType === 'bow-tie') &&
      (outerType === 'bomber' || outerType === 'denim-jacket') &&
      (shoesType === 'sneakers' || shoesType === 'chunky-sneakers')
    ) {
      score -= 10;
      hasAccessoryIssue = true;
      insights.push({
        id: 'tie-formality',
        label: 'Silk Tie with Streetwear',
        status: 'warn',
        detail: `A formal ${neckMeta.label} sits uneasily with a ${getOuterMeta(outerType).shortLabel} and Sneakers—try a textured Knit Tie or switch to a Blazer/Suit and Loafers.`,
      });
    }

    // Darker-Than-Shirt Check (exempt White Tie white bow tie over white formal shirt)
    const isWhiteTieWhiteBow =
      neckType === 'bow-tie' &&
      neckColor.id === 'white' &&
      topColor.id === 'white' &&
      outerType === 'tuxedo-jacket';

    if (!isWhiteTieWhiteBow && neckColor.value > topColor.value + 10) {
      score -= 12;
      hasAccessoryIssue = true;
      insights.push({
        id: 'tie-contrast',
        label: 'Tie Lighter Than Shirt',
        status: 'warn',
        detail: `Your ${neckColor.shortName} ${neckMeta.shortLabel.toLowerCase()} is lighter than your ${topColor.shortName} shirt—classic style pairs a darker tie over a lighter shirt so the knot anchors cleanly.`,
      });
    } else if (
      neckColor.value <= topColor.value - 14 &&
      isDressBaseShirt(baseType) &&
      !hasShorts &&
      !incompatibleMidForTie
    ) {
      insights.push({
        id: 'tie-contrast',
        label: 'Tie Value & Collar Framing',
        status: 'pass',
        detail: `Your darker ${neckColor.shortName} ${neckMeta.shortLabel.toLowerCase()} grounds cleanly against your lighter ${topColor.shortName} ${getBaseMeta(baseType).shortLabel}.`,
      });
    }

    // 8C-2. Tie Knot Evaluation (Collar-to-Knot Proportion & Formality Alignment)
    if (
      (neckType === 'necktie' || neckType === 'knit-tie') &&
      isDressBaseShirt(baseType) &&
      !hasShorts &&
      !incompatibleMidForTie
    ) {
      const knot = accessories.neckwear.knot;
      const knotMeta = getTieKnotMeta(knot);
      const isBusinessSuit =
        outerType === 'suit-jacket' || outerType === 'double-breasted';
      const isFormalRoom =
        outerType === 'tuxedo-jacket' ||
        isBusinessSuit ||
        (isTailoredTrouser(bottomsType) && shoesType === 'dress-shoes');
      const isSmartCasualLayer =
        outerType === 'blazer' ||
        outerType === 'overshirt' ||
        outerType === 'overcoat' ||
        midType === 'cardigan' ||
        midType === 'crewneck' ||
        midType === 'sweater-vest';
      const isSpreadDressCollar =
        baseType === 'dress-shirt' || baseType === 'tuxedo-shirt';
      const isNarrowButtonDown = baseType === 'oxford';

      // Collar-to-Knot & Fabric Proportion Check
      if (neckType === 'knit-tie' && knot === 'full-windsor') {
        score -= 12;
        hasAccessoryIssue = true;
        insights.push({
          id: 'tie-knot-proportion',
          label: 'Bulky Knot on Knit Tie',
          status: 'warn',
          detail:
            'A wide Full Windsor on a textured Knit Tie creates an oversized, bulky lump at the collar—switch to a slim Four-in-Hand for clean knit drape.',
        });
      } else if (neckType === 'knit-tie' && knot === 'eldredge') {
        score -= 12;
        hasAccessoryIssue = true;
        insights.push({
          id: 'tie-knot-proportion',
          label: 'Decorative Knot Too Thick for Knit Tie',
          status: 'warn',
          detail:
            'Thick knit fabric does not fold cleanly into a multi-pass Eldredge / Trinity knot—use a sleek Four-in-Hand.',
        });
      } else if (knot === 'full-windsor' && isNarrowButtonDown) {
        score -= 10;
        hasAccessoryIssue = true;
        insights.push({
          id: 'tie-knot-proportion',
          label: 'Full Windsor Crowds Button-Down Collar',
          status: 'warn',
          detail:
            'A wide Full Windsor is too bulky for a narrow Oxford button-down collar—switch to a Four-in-Hand or Pratt knot, or wear a spread-collar Dress Shirt.',
        });
      } else if (knot === 'full-windsor' && isSpreadDressCollar && neckType === 'necktie') {
        score += 2;
        insights.push({
          id: 'tie-knot-proportion',
          label: 'Collar-to-Knot Balance',
          status: 'pass',
          detail:
            'A bold, symmetrical Full Windsor fills a spread Dress Shirt collar with crisp, commanding proportion.',
        });
      } else if (knot === 'four-in-hand' && (neckType === 'knit-tie' || isNarrowButtonDown)) {
        score += 2;
        insights.push({
          id: 'tie-knot-proportion',
          label: 'Collar-to-Knot Balance',
          status: 'pass',
          detail:
            neckType === 'knit-tie'
              ? 'A slim Four-in-Hand is the ideal knot for a textured Knit Tie, keeping collar bulk lean and effortless.'
              : 'A slim, subtly asymmetrical Four-in-Hand nests naturally inside a narrow Oxford button-down collar.',
        });
      } else if (knot === 'pratt') {
        score += 1;
        insights.push({
          id: 'tie-knot-proportion',
          label: 'Neat Pratt / Shelby Proportion',
          status: 'pass',
          detail:
            'The compact, symmetrical Pratt (Shelby) knot sits tidily between collar points without unnecessary bulk.',
        });
      }

      // Knot Formality Alignment Check
      if (knot === 'eldredge' && isFormalRoom) {
        score -= 12;
        hasAccessoryIssue = true;
        insights.push({
          id: 'tie-knot-formality',
          label: 'Novelty Knot in Formal / Business Attire',
          status: 'warn',
          detail:
            'An Eldredge / Trinity decorative knot distracts in strict formal or conservative business suiting—switch to a Half-Windsor, Full Windsor, or Pratt knot.',
        });
      } else if (knot === 'eldredge') {
        insights.push({
          id: 'tie-knot-formality',
          label: 'Creative Statement Knot',
          status: 'info',
          detail:
            'An Eldredge / Trinity knot acts as a bold decorative focal point—keep your shirt and jacket solid so the sculptural knot stands out cleanly.',
        });
      } else if (
        (knot === 'half-windsor' || knot === 'full-windsor') &&
        isBusinessSuit &&
        neckType === 'necktie' &&
        !isNarrowButtonDown
      ) {
        score += 2;
        insights.push({
          id: 'tie-knot-formality',
          label: 'Formal Knot Alignment',
          status: 'pass',
          detail: `A symmetrical ${knotMeta.label} matches the crisp authority of a tailored ${getOuterMeta(outerType).label}.`,
        });
      } else if (knot === 'four-in-hand' && isSmartCasualLayer && !isBusinessSuit) {
        score += 1;
        insights.push({
          id: 'tie-knot-formality',
          label: 'Smart-Casual Knot Alignment',
          status: 'pass',
          detail:
            'A relaxed Four-in-Hand reinforces effortless smart-casual balance with blazers, cardigans, and textured knits.',
        });
      }
    }

    // Tie vs. Shirt Pattern Scale Rule
    const topPat = getSlotPattern(outfit, 'top');
    if (topPat.type !== 'solid' && accessories.neckwear.pattern !== 'solid') {
      const topMeta = getPatternMeta(topPat.type);
      const tScale = neckPatMeta.scale;
      const sameStripeClash =
        topPat.type === 'vertical-stripes' &&
        accessories.neckwear.pattern === 'repp-stripes';
      const boldClash = topMeta.scale === 'bold' && tScale === 'bold';

      if (boldClash || (sameStripeClash && neckColor.id !== topPat.color)) {
        score -= 14;
        hasAccessoryIssue = true;
        insights.push({
          id: 'tie-pattern',
          label: 'Tie & Shirt Pattern Clash',
          status: 'warn',
          detail: `Pairing a ${neckPatMeta.shortLabel} tie with a ${topMeta.shortLabel} shirt creates competing neck clutter—vary scale (e.g., Micro-Dot tie on Stripes) or keep one solid.`,
        });
      } else if (tScale === 'micro' || topMeta.scale === 'micro' || tScale !== topMeta.scale) {
        insights.push({
          id: 'tie-pattern',
          label: 'Tie & Shirt Pattern Scale',
          status: 'pass',
          detail: `Varying scale between your ${topMeta.shortLabel} shirt and ${neckPatMeta.shortLabel} tie keeps the collar zone crisp and legible.`,
        });
      }
    }
  }

  // 8D. The Pocket Square Rule
  if (accessories.pocketSquare.enabled) {
    const psColor = getColor(accessories.pocketSquare.color);
    const psPat = accessories.pocketSquare.pattern;
    const psPatColor = getColor(accessories.pocketSquare.patternColor);

    if (!isTailoredJacket(outerType)) {
      score -= 6;
      insights.push({
        id: 'pocket-square',
        label: 'Pocket Square Needs a Tailored Jacket',
        status: 'info',
        detail:
          'Pocket squares sit inside a tailored breast welt pocket—select a Blazer, Suit Jacket, Tuxedo Jacket, or Double-Breasted Jacket to display it.',
      });
    } else if (
      isTieOrBow &&
      !(
        neckType === 'bow-tie' &&
        neckColor.id === 'white' &&
        psColor.id === 'white' &&
        outerType === 'tuxedo-jacket'
      ) &&
      psColor.id === neckColor.id &&
      (psPat === accessories.neckwear.pattern ||
        (psPat === 'solid' && accessories.neckwear.pattern === 'solid'))
    ) {
      score -= 20;
      hasAccessoryIssue = true;
      insights.push({
        id: 'pocket-square',
        label: 'Matchy-Matchy Pocket Square',
        status: 'warn',
        detail: `Your pocket square duplicates your ${neckColor.shortName} tie identically—complement instead of copying by pulling a secondary accent color or crisp White linen.`,
      });
    } else {
      // Check if it pulls secondary tie/shirt color or uses timeless crisp White/Cream
      const pullsTieSecondary =
        isTieOrBow &&
        accessories.neckwear.pattern !== 'solid' &&
        (psColor.id === accessories.neckwear.patternColor ||
          (psPat !== 'solid' && psPatColor.id === accessories.neckwear.patternColor));
      const pullsTiePrimaryAsAccent =
        isTieOrBow &&
        psColor.id !== neckColor.id &&
        psPat !== 'solid' &&
        psPatColor.id === neckColor.id;
      const isTimelessWhite =
        (psColor.id === 'white' || psColor.id === 'cream') &&
        (!isTieOrBow || neckColor.id !== psColor.id);

      if (pullsTieSecondary || pullsTiePrimaryAsAccent) {
        score += 2;
        insights.push({
          id: 'pocket-square',
          label: 'Pocket Square Complement',
          status: 'pass',
          detail: `Your ${psColor.shortName} pocket square subtly echoes your tie’s secondary detail without looking matchy-matchy.`,
        });
      } else if (isTimelessWhite) {
        insights.push({
          id: 'pocket-square',
          label: 'Classic Pocket Square Fold',
          status: 'pass',
          detail: `Crisp ${psColor.shortName} linen frames the blazer pocket cleanly and works with every shirt and tie.`,
        });
      } else {
        insights.push({
          id: 'pocket-square',
          label: 'Pocket Square Contrast',
          status: 'pass',
          detail: `Your ${psColor.shortName} pocket square complements the upper half with independent color interest.`,
        });
      }
    }
  }

  // 8E. The 10% Accent Rule (Accessory Accent over Neutral Foundation)
  const garmentsAllNeutral = uniqueAccentColors.length === 0;
  const accentNeckwear =
    neckType !== 'none' && neckColor.neutralTier === 'accent';
  const accentPocketSquare =
    accessories.pocketSquare.enabled &&
    isTailoredJacket(outerType) &&
    getColor(accessories.pocketSquare.color).neutralTier === 'accent';

  if (garmentsAllNeutral && (accentNeckwear || accentPocketSquare) && !hasAccessoryIssue) {
    score += 3;
    const popLabel = accentNeckwear
      ? `${neckColor.shortName} ${neckMeta.shortLabel}`
      : `${getColor(accessories.pocketSquare.color).shortName} Pocket Square`;
    insights.push({
      id: 'ten-percent-accent',
      label: 'The 10% Accent Rule',
      status: 'pass',
      detail: `Textbook 60–30–10 styling: your neutral garment canvas lets your ${popLabel} deliver a focused 10% pop of color.`,
    });
  }

  // 8F. Headwear / Hats Formality, Seasonality & Color Balance
  const hatType = accessories.headwear.type;
  if (hatType !== 'none') {
    const hatMeta = getHatMeta(hatType);
    const hatColor = getColor(accessories.headwear.color);
    const hatSat = classifySaturation(getColorHsl(hatColor));
    const isTux = outerType === 'tuxedo-jacket' || bottomsType === 'tuxedo-trousers';
    const isSuit = outerType === 'suit-jacket' || outerType === 'double-breasted';
    const isLightSummerSuit =
      isSuit &&
      (jacketColor?.id === 'khaki' ||
        jacketColor?.id === 'stone' ||
        jacketColor?.id === 'cream' ||
        jacketColor?.id === 'oatmeal' ||
        jacketColor?.id === 'warm-taupe');

    let hatIssue = false;

    if (isTux) {
      score -= hatType === 'fedora' ? 12 : 24;
      hasAccessoryIssue = true;
      hatIssue = true;
      insights.push({
        id: 'headwear',
        label: 'Hat & Black-Tie Clash',
        status: hatType === 'fedora' ? 'warn' : 'fail',
        detail:
          hatType === 'fedora'
            ? 'Modern Black Tie is worn bare-headed indoors—remove the Fedora to keep a Tuxedo razor-clean.'
            : `A casual ${hatMeta.label} sharply breaks Black Tie with a Tuxedo—remove headwear for formal evening wear.`,
      });
    } else if (
      isSuit &&
      (hatType === 'baseball-cap' || hatType === 'beanie' || hatType === 'bucket-hat')
    ) {
      score -= 20;
      hasAccessoryIssue = true;
      hatIssue = true;
      insights.push({
        id: 'headwear',
        label: 'Casual Hat on Formal Suit',
        status: 'fail',
        detail: `A ${hatMeta.label} clashes sharply with a structured ${getOuterMeta(outerType).label}—remove headwear, or choose a Fedora (cool weather) or Panama Hat (summer linen suit).`,
      });
    } else if (
      (hatType === 'baseball-cap' || hatType === 'bucket-hat') &&
      (shoesType === 'dress-shoes' || isTieOrBow)
    ) {
      score -= 18;
      hasAccessoryIssue = true;
      hatIssue = true;
      insights.push({
        id: 'headwear',
        label: 'Hat Formality Clash',
        status: 'fail',
        detail: `A ${hatMeta.label} feels discordant with formal ${
          isTieOrBow ? 'neckwear' : 'Dress Shoes'
        }—reserve caps and bucket hats for relaxed casual or streetwear silhouettes.`,
      });
    } else if (hatType === 'beanie' && (hasShorts || baseType === 'hawaiian' || hasWarmShoe)) {
      score -= 18;
      hasAccessoryIssue = true;
      hatIssue = true;
      insights.push({
        id: 'headwear',
        label: 'Beanie Seasonality Clash',
        status: 'fail',
        detail:
          'A knit winter Beanie conflicts with warm-weather shorts, camp-collar shirts, or summer shoes—swap to a Panama Hat, Baseball Cap, or Bucket Hat.',
      });
    } else if (
      hatType === 'panama-hat' &&
      (outerType === 'overcoat' ||
        midType === 'turtleneck' ||
        midType === 'mock-neck' ||
        neckType === 'scarf' ||
        hasBoots)
    ) {
      score -= 16;
      hasAccessoryIssue = true;
      hatIssue = true;
      insights.push({
        id: 'headwear',
        label: 'Panama Hat Seasonality Clash',
        status: 'warn',
        detail:
          'A woven straw Panama Hat is strictly warm-weather/resort headwear and clashes with winter coats, heavy knits, or boots—switch to a felt Fedora, Flat Cap, or Beanie.',
      });
    } else if (
      hatType === 'fedora' &&
      (bottomsType === 'athletic-shorts' ||
        bottomsType === 'swim-trunks' ||
        midType === 'hoodie' ||
        shoesType === 'sandals' ||
        shoesType === 'chunky-sneakers')
    ) {
      score -= 18;
      hasAccessoryIssue = true;
      hatIssue = true;
      insights.push({
        id: 'headwear',
        label: 'Fedora Formality Clash',
        status: 'fail',
        detail:
          'A tailored felt Fedora looks out of place with athleisure, hoodies, swim trunks, or slides—pair it with an Overcoat, Blazer, or tailored Suit.',
      });
    } else if (
      hatType === 'flat-cap' &&
      (bottomsType === 'athletic-shorts' ||
        bottomsType === 'swim-trunks' ||
        shoesType === 'sandals' ||
        baseType === 'hawaiian')
    ) {
      score -= 16;
      hasAccessoryIssue = true;
      hatIssue = true;
      insights.push({
        id: 'headwear',
        label: 'Flat Cap Season & Formality Clash',
        status: 'warn',
        detail:
          'A heritage wool Flat Cap clashes with beachwear or athleisure—pair it with Overshirts, Overcoats, Sweaters, Chinos, or Jeans.',
      });
    }

    // Hat Color Harmony Check (neon or unrelated competing accent)
    if (hatSat === 'neon') {
      score -= 12;
      hasNeonIssue = true;
      hatIssue = true;
      insights.push({
        id: 'headwear-color',
        label: 'Overly Neon Headwear',
        status: 'warn',
        detail: `A fluorescent ${hatColor.shortName} ${hatMeta.shortLabel} pulls harsh attention to the top of the frame—choose a quiet neutral or muted earth/navy shade.`,
      });
    } else if (
      !hatIssue &&
      hatColor.neutralTier === 'accent' &&
      uniqueAccentColors.length >= 2 &&
      !pieces.some((p) => isSameHueGroup(p.color, hatColor))
    ) {
      score -= 8;
      hatIssue = true;
      insights.push({
        id: 'headwear-color',
        label: 'Competing Hat Accent Color',
        status: 'warn',
        detail: `Your ${hatColor.shortName} ${hatMeta.shortLabel} adds an extra competing accent—echo your outerwear/shoe color or anchor it in a neutral tone.`,
      });
    }

    // Cohesive Hat Praises
    if (!hatIssue) {
      if (
        hatType === 'panama-hat' &&
        (bottomsType === 'linen-shorts' ||
          bottomsType === 'chino-shorts' ||
          bottomsType === 'tailored-shorts' ||
          baseType === 'hawaiian' ||
          isLightSummerSuit)
      ) {
        score += 2;
        insights.push({
          id: 'headwear',
          label: 'Warm-Weather Panama Hat Pairing',
          status: 'pass',
          detail: `Your ${hatColor.shortName} Panama Hat elevates this warm-weather look with effortless Riviera resort balance.`,
        });
      } else if (
        hatType === 'beanie' &&
        (outerType === 'overcoat' ||
          outerType === 'bomber' ||
          outerType === 'denim-jacket' ||
          outerType === 'overshirt' ||
          midType === 'crewneck' ||
          midType === 'hoodie' ||
          midType === 'turtleneck' ||
          midType === 'cardigan')
      ) {
        score += 1;
        insights.push({
          id: 'headwear',
          label: 'Cold-Weather Watch Cap',
          status: 'pass',
          detail: `A ${hatColor.shortName} knit Beanie pairs naturally with your cool-weather layers and adds cozy vertical texture.`,
        });
      } else if (
        hatType === 'baseball-cap' &&
        (baseType === 'tshirt' || baseType === 'henley' || midType === 'hoodie' || midType === 'crewneck') &&
        (shoesType === 'sneakers' || shoesType === 'chunky-sneakers' || shoesType === 'work-boots')
      ) {
        score += 1;
        insights.push({
          id: 'headwear',
          label: 'Cohesive Casual Cap Finish',
          status: 'pass',
          detail: `Your ${hatColor.shortName} Baseball Cap completes this off-duty casual look cleanly without competing for attention.`,
        });
      } else if (
        hatType === 'flat-cap' &&
        (outerType === 'overcoat' ||
          outerType === 'overshirt' ||
          outerType === 'blazer' ||
          midType === 'cardigan' ||
          midType === 'crewneck' ||
          midType === 'sweater-vest' ||
          midType === 'turtleneck')
      ) {
        score += 1;
        insights.push({
          id: 'headwear',
          label: 'Heritage Flat Cap Pairing',
          status: 'pass',
          detail: `A ${hatColor.shortName} Flat Cap bridges smart-casual tailoring and heritage knitwear effortlessly.`,
        });
      } else if (
        hatType === 'fedora' &&
        (outerType === 'overcoat' || isTailoredJacket(outerType) || midType === 'turtleneck')
      ) {
        score += 1;
        insights.push({
          id: 'headwear',
          label: 'Elevated Felt Fedora Finish',
          status: 'pass',
          detail: `Your ${hatColor.shortName} Fedora complements your structured outerwear with classic sartorial authority.`,
        });
      } else if (hatType === 'bucket-hat') {
        insights.push({
          id: 'headwear',
          label: 'Relaxed Bucket Hat Styling',
          status: 'pass',
          detail: `A ${hatColor.shortName} Bucket Hat fits smoothly into this laid-back warm-weather / streetwear silhouette.`,
        });
      } else {
        insights.push({
          id: 'headwear',
          label: `${hatMeta.shortLabel} Accent`,
          status: 'pass',
          detail: `Your ${hatColor.shortName} ${hatMeta.shortLabel} aligns cleanly with the outfit’s formality and color palette.`,
        });
      }
    }
  }

  // 8G. Eyewear Hardware Cohesion, Polarized / Lens Tint & Dress Code Etiquette
  const ew = accessories.eyewear;
  if (ew.style !== 'none') {
    const ewStyleMeta = getEyewearStyleMeta(ew.style);
    const ewFrameMeta = getEyewearFrameMeta(ew.frameFinish);
    const ewTintMeta = getEyewearLensTintMeta(ew.lensTint);
    const ewMetal = getEffectiveEyewearMetal(ew.style, ew.frameFinish);
    const isStrictEvening =
      outerType === 'tuxedo-jacket' ||
      bottomsType === 'tuxedo-trousers' ||
      baseType === 'tuxedo-shirt';
    const isFormalSuiting =
      isSuitingJacket(outerType) ||
      isTailoredTrouser(bottomsType) ||
      shoesType === 'dress-shoes' ||
      accessories.neckwear.type === 'necktie' ||
      accessories.neckwear.type === 'bow-tie';
    const isTailoredOrSmartCasual =
      isFormalSuiting ||
      isTailoredJacket(outerType) ||
      outerType === 'overcoat' ||
      outerType === 'overshirt' ||
      baseType === 'oxford' ||
      baseType === 'polo' ||
      bottomsType === 'chinos' ||
      shoesType === 'loafers' ||
      shoesType === 'chelsea-boots' ||
      shoesType === 'chukka-boots' ||
      shoesType === 'driving-mocs';
    const isCasualOutdoor =
      isShortsType(bottomsType) ||
      baseType === 'tshirt' ||
      baseType === 'hawaiian' ||
      baseType === 'polo' ||
      shoesType === 'sneakers' ||
      shoesType === 'chunky-sneakers' ||
      shoesType === 'boat-shoes' ||
      shoesType === 'sandals' ||
      accessories.headwear.type === 'baseball-cap' ||
      accessories.headwear.type === 'panama-hat' ||
      accessories.headwear.type === 'bucket-hat';

    let ewIssue = false;
    let addedLensInsight = false;

    // Flag tinted sunglasses in strict indoor Black Tie / White Tie evening attire
    if (ew.lensMode === 'sunglasses' && isStrictEvening) {
      score -= 14;
      hasAccessoryIssue = true;
      ewIssue = true;
      insights.push({
        id: 'eyewear-evening',
        label: 'Sunglasses with Formal Evening Wear',
        status: 'warn',
        detail: `Tinted ${ewStyleMeta.shortLabel} sunglasses clash with indoor Black Tie / White Tie evening dress codes—switch to Clear Optical frames or remove eyewear.`,
      });
    } else if (ew.lensMode === 'sunglasses') {
      // Polarized mirror vs. classic lens tint formality evaluation
      if (ewTintMeta.isMirror) {
        if (isFormalSuiting) {
          score -= 10;
          hasAccessoryIssue = true;
          ewIssue = true;
          addedLensInsight = true;
          insights.push({
            id: 'eyewear-lens',
            label: 'Reflective Mirror Lenses with Formal Suiting',
            status: 'warn',
            detail: `${ewTintMeta.label} lenses read overly sporty and flashy against tailored suiting—save bright reflective polarized mirrors for casual, outdoor, or summer fits and switch to Classic Smoke, G-15 Green, or Warm Brown here.`,
          });
        } else if (isCasualOutdoor) {
          score += 1;
          addedLensInsight = true;
          insights.push({
            id: 'eyewear-lens',
            label: 'Polarized Mirror Outdoor Match',
            status: 'pass',
            detail: `${ewTintMeta.label} lenses deliver crisp glare-cutting polarized clarity that pairs naturally with relaxed casual, outdoor, and summer outfits.`,
          });
        }
      } else if (isTailoredOrSmartCasual) {
        score += 1;
        addedLensInsight = true;
        insights.push({
          id: 'eyewear-lens',
          label: ew.polarized
            ? `Classic Polarized ${ewTintMeta.shortLabel} Lenses`
            : `Classic ${ewTintMeta.shortLabel} Lenses`,
          status: 'pass',
          detail: `${ewTintMeta.label}${
            ew.polarized ? ' (Polarized)' : ''
          } lenses cut glare cleanly without loud mirror flash—an understated, timeless pairing for tailored and smart-casual silhouettes.`,
        });
      }
    }

    // Check metallic eyewear frames/accents against active Watch and/or Belt hardware
    const activeWatchMetal =
      accessories.watch.type !== 'none' ? accessories.watch.metal : null;
    const activeBeltMetal =
      accessories.beltStyle !== 'none' ? accessories.beltMetal : null;

    if (ewMetal && (activeWatchMetal || activeBeltMetal)) {
      const hardwarePieces: { label: string; metal: 'silver' | 'gold' }[] = [];
      if (activeWatchMetal) {
        hardwarePieces.push({ label: 'watch', metal: activeWatchMetal });
      }
      if (activeBeltMetal) {
        hardwarePieces.push({ label: 'belt buckle', metal: activeBeltMetal });
      }
      const mismatched = hardwarePieces.filter((h) => h.metal !== ewMetal);
      if (mismatched.length === 0) {
        score += 2;
        insights.push({
          id: 'eyewear-metal',
          label: 'Eyewear & Hardware Cohesion',
          status: 'pass',
          detail: `Your ${ewFrameMeta.label} ${ewStyleMeta.shortLabel} frames align cleanly with your ${
            getMetalMeta(ewMetal).label
          } ${hardwarePieces.map((h) => h.label).join(' and ')} hardware.`,
        });
      } else {
        score -= 5;
        insights.push({
          id: 'eyewear-metal',
          label: 'Mixed Eyewear & Hardware Metals',
          status: 'info',
          detail: `Your ${ewFrameMeta.label} ${ewStyleMeta.shortLabel} frames carry ${
            getMetalMeta(ewMetal).shortLabel
          } metal while your ${mismatched[0].label} is ${
            getMetalMeta(mismatched[0].metal).label
          }—matching frame metal gives a tighter finish.`,
        });
      }
    } else if (!ewIssue && !addedLensInsight) {
      insights.push({
        id: 'eyewear-style',
        label: `${ewStyleMeta.shortLabel} ${
          ew.lensMode === 'sunglasses' ? 'Sunglasses' : 'Optical'
        } Polish`,
        status: 'pass',
        detail: `${ewFrameMeta.label} ${ewStyleMeta.shortLabel} ${
          ew.lensMode === 'sunglasses'
            ? `${ewTintMeta.shortLabel.toLowerCase()}${ew.polarized ? ' polarized' : ''} sunglasses`
            : 'optical frames'
        } frame the face cleanly and reinforce the outfit’s ${
          ewFrameMeta.undertone === 'warm'
            ? 'warm'
            : ewFrameMeta.undertone === 'cool'
            ? 'cool'
            : 'clean neutral'
        } palette.`,
      });
    }
  }

  // 8H. Socks Length, Color & Formality Rules
  const sk = accessories.socks;
  if (sk.style !== 'no-show' || sk.explicit) {
    const sockColor = getColor(sk.color);
    const sockStyleMeta = getSockStyleMeta(sk.style);
    const sockPatMeta = getSockPatternMeta(sk.pattern);
    const isWhiteSock =
      sockColor.id === 'white' ||
      sockColor.id === 'stark-white' ||
      sockColor.id === 'chalk-white' ||
      (sockColor.hueFamily === 'achromatic' && sockColor.value >= 90);
    const isLightBottoms = bottomsColor.value >= 78;
    const isFormalTailoring =
      shoesType === 'dress-shoes' ||
      isSuitingJacket(outerType) ||
      isTailoredTrouser(bottomsType);
    const hasShorts = isShortsType(bottomsType);
    const isDarkDressSock =
      sk.style === 'over-the-calf' ||
      (sk.style === 'crew' &&
        (sockColor.value <= 30 ||
          sk.pattern === 'argyle' ||
          sk.pattern === 'ribbed' ||
          sk.pattern === 'micro-dot') &&
        (sockColor.value <= 34 ||
          shoesType === 'loafers' ||
          shoesType === 'boat-shoes' ||
          shoesType === 'driving-mocs' ||
          shoesType === 'dress-shoes'));
    const isBareAnkleCasualShoe =
      shoesType === 'loafers' ||
      shoesType === 'boat-shoes' ||
      shoesType === 'driving-mocs';
    const isSneakerShoe =
      shoesType === 'sneakers' || shoesType === 'chunky-sneakers';

    if (shoesType === 'sandals' && sk.style !== 'no-show') {
      score -= 14;
      hasAccessoryIssue = true;
      insights.push({
        id: 'socks-rule',
        label: 'Visible Socks with Sandals',
        status: 'warn',
        detail: `${formatShadeLabel(sockColor)} ${sockStyleMeta.shortLabel.toLowerCase()} socks break the clean open-air line of sandals—switch to No-Show / barefoot styling.`,
      });
    } else if (
      isFormalTailoring &&
      sk.style !== 'no-show' &&
      isWhiteSock &&
      !isLightBottoms
    ) {
      score -= 16;
      hasAccessoryIssue = true;
      insights.push({
        id: 'socks-rule',
        label: 'White Athletic Socks with Dress Tailoring',
        status: 'fail',
        detail: `White ${sockStyleMeta.shortLabel.toLowerCase()} socks create an abrupt athletic break with ${formatShadeLabel(bottomsColor)} tailoring and ${getShoesMeta(shoesType).label}—match Over-the-Calf socks to your trousers or pick a dark subtle dress accent.`,
      });
    } else if (
      isFormalTailoring &&
      sk.style === 'no-show' &&
      (isSuitingJacket(outerType) || shoesType === 'dress-shoes')
    ) {
      score -= 8;
      hasAccessoryIssue = true;
      insights.push({
        id: 'socks-rule',
        label: 'No-Show Socks with Formal Tailoring',
        status: 'warn',
        detail: `Bare ankles undercut formal suiting and ${getShoesMeta(shoesType).label}—pair tailored trousers with Over-the-Calf dress socks matched to your ${formatShadeLabel(bottomsColor)} trousers.`,
      });
    } else if (hasShorts && isDarkDressSock) {
      score -= 14;
      hasAccessoryIssue = true;
      insights.push({
        id: 'socks-rule',
        label: 'Dark Dress Socks with Shorts',
        status: 'warn',
        detail: `Dark ${sockStyleMeta.shortLabel.toLowerCase()} dress socks (${formatShadeLabel(sockColor)}) look overly formal and heavy with shorts—switch to No-Show socks (or crisp light/neutral crew socks with sneakers).`,
      });
    } else if (
      isFormalTailoring &&
      (sk.style === 'over-the-calf' || sk.style === 'crew')
    ) {
      const matchesTrousers =
        sockColor.id === bottomsColor.id ||
        isSameHueGroup(sockColor, bottomsColor) ||
        (sockColor.hueFamily === 'achromatic' &&
          bottomsColor.hueFamily === 'achromatic' &&
          Math.abs(sockColor.value - bottomsColor.value) <= 18);
      if (matchesTrousers) {
        score += 2;
        insights.push({
          id: 'socks-rule',
          label: 'Unbroken Leg Line (Matched Socks)',
          status: 'pass',
          detail: `${formatShadeLabel(sockColor)}${
            sk.pattern !== 'solid' ? ` ${sockPatMeta.shortLabel.toLowerCase()}` : ''
          } ${sockStyleMeta.shortLabel.toLowerCase()} socks match your ${formatShadeLabel(bottomsColor)} trousers cleanly to create a seamless, elongated leg line.`,
        });
      } else if (
        sockColor.value <= 48 ||
        sockColor.id === outfit.top ||
        (accessories.neckwear.type !== 'none' &&
          sockColor.id === accessories.neckwear.color)
      ) {
        score += 1;
        insights.push({
          id: 'socks-rule',
          label: 'Tasteful Accent Dress Socks',
          status: 'pass',
          detail: `${formatShadeLabel(sockColor)}${
            sk.pattern !== 'solid' ? ` ${sockPatMeta.shortLabel.toLowerCase()}` : ''
          } ${sockStyleMeta.shortLabel.toLowerCase()} socks add restrained personality below your trousers without disrupting formal polish.`,
        });
      }
    } else if (
      sk.style === 'no-show' &&
      (hasShorts || isBareAnkleCasualShoe || isSneakerShoe)
    ) {
      score += 1;
      insights.push({
        id: 'socks-rule',
        label: 'Clean No-Show Sock Pairing',
        status: 'pass',
        detail: `No-Show socks keep the ankle line crisp and relaxed with ${getShoesMeta(shoesType).label}${
          hasShorts ? ' and shorts' : ''
        }.`,
      });
    } else if (
      isSneakerShoe &&
      (sk.style === 'crew' || sk.style === 'ankle') &&
      !isDarkDressSock
    ) {
      score += 1;
      insights.push({
        id: 'socks-rule',
        label: 'Clean Casual Sneaker Socks',
        status: 'pass',
        detail: `${formatShadeLabel(sockColor)} ${sockStyleMeta.shortLabel.toLowerCase()} socks complement ${getShoesMeta(shoesType).label} with natural everyday proportion.`,
      });
    }
  }

  // =========================================================================
  // 9. SILHOUETTE BALANCE (FITS) & FABRIC / TEXTURE SEASONALITY HARMONY
  // =========================================================================
  const outfitFits = resolveOutfitFits(outfit);
  if (outfitFits.top === 'relaxed' && outfitFits.bottoms === 'slim') {
    score -= 6;
    insights.push({
      id: 'fit-balance',
      label: 'Top-Heavy Silhouette',
      status: 'warn',
      detail:
        'A boxy Relaxed upper half over Slim tapered bottoms can look top-heavy. Balance proportions with Straight/Relaxed bottoms or a trimmer top fit.',
    });
  } else if (outfitFits.top === 'relaxed' && outfitFits.bottoms === 'relaxed') {
    score -= 5;
    insights.push({
      id: 'fit-balance',
      label: 'Baggy-on-Baggy Volume',
      status: 'warn',
      detail:
        'Pairing a Relaxed top with Relaxed bottoms can swallow your frame unless deliberately styled—switching to a Slim or Straight top adds sharp structure.',
    });
  } else if (
    outfitFits.top === 'slim' &&
    (outfitFits.bottoms === 'regular' || outfitFits.bottoms === 'relaxed')
  ) {
    score += 2;
    insights.push({
      id: 'fit-balance',
      label: 'Balanced Silhouette Contrast',
      status: 'pass',
      detail: `A Slim upper fit paired with ${
        outfitFits.bottoms === 'relaxed' ? 'Relaxed' : 'Straight'
      } bottoms frames your shoulders cleanly while keeping the lower half grounded and modern.`,
    });
  } else if (outfitFits.top === 'regular' && outfitFits.bottoms === 'relaxed') {
    score += 1;
    insights.push({
      id: 'fit-balance',
      label: 'Contemporary Relaxed Drape',
      status: 'pass',
      detail:
        'A Straight/Regular top over Relaxed bottoms creates effortless, well-proportioned drape without looking oversized.',
    });
  } else if (outfitFits.top === 'slim' && outfitFits.bottoms === 'slim') {
    insights.push({
      id: 'fit-balance',
      label: 'Trim Tailored Proportions',
      status: 'pass',
      detail:
        'Slim top and Slim bottoms create a clean, streamlined vertical silhouette—keep trouser hems at No Break for maximum polish.',
    });
  }

  // Fabric & Texture Seasonality Check
  const activeFabricSlots: GarmentSlot[] = [
    ...(outerType !== 'none' ? (['jacket'] as GarmentSlot[]) : []),
    ...(midType !== 'none' ? (['midLayer'] as GarmentSlot[]) : []),
    'top',
    'bottoms',
    'shoes',
  ];
  const slotFabrics = activeFabricSlots.map((s) => ({
    slot: s,
    fabric: getSlotFabric(outfit, s),
  }));
  const winterTextureSlots = slotFabrics.filter(
    (f) => f.fabric === 'wool-tweed' || f.fabric === 'corduroy'
  );
  const linenSlots = slotFabrics.filter((f) => f.fabric === 'linen');
  const denimSlots = slotFabrics.filter((f) => f.fabric === 'denim');
  const knitSlots = slotFabrics.filter((f) => f.fabric === 'knit');
  const suedeShoe = getSlotFabric(outfit, 'shoes') === 'suede';
  const bottomsFabric = getSlotFabric(outfit, 'bottoms');
  const hasExplicitFabrics = Boolean(
    outfit.fabrics && Object.keys(outfit.fabrics).length > 0
  );

  const hasWinterSummerTextureClash =
    winterTextureSlots.length > 0 &&
    (linenSlots.length > 0 ||
      isShortsType(bottomsType) ||
      shoesType === 'sandals');

  if (hasWinterSummerTextureClash) {
    score -= 9;
    const winterLabel = getFabricMeta(winterTextureSlots[0].fabric).label;
    const summerCue =
      linenSlots.length > 0
        ? 'airy Linen'
        : isShortsType(bottomsType)
        ? 'summer shorts'
        : 'open sandals';
    insights.push({
      id: 'texture-season',
      label: 'Texture & Seasonality Clash',
      status: 'warn',
      detail: `Heavy cool-weather ${winterLabel} clashes seasonally with ${summerCue}. Keep textures aligned to the same climate.`,
    });
  } else if (hasExplicitFabrics || suedeShoe || (denimSlots.length > 0 && knitSlots.length > 0)) {
    if (suedeShoe && (bottomsFabric === 'cotton' || bottomsFabric === 'denim')) {
      insights.push({
        id: 'texture-harmony',
        label: 'Tactile Suede Pairing',
        status: 'pass',
        detail: `Suede footwear brings rich matte contrast against ${getFabricMeta(bottomsFabric).label} bottoms for effortless smart-casual texture.`,
      });
    } else if (denimSlots.length > 0 && (knitSlots.length > 0 || winterTextureSlots.some((w) => w.fabric === 'corduroy'))) {
      insights.push({
        id: 'texture-harmony',
        label: 'Heritage Texture Contrast',
        status: 'pass',
        detail:
          'Pairing structured Denim with soft Knitwear or Corduroy adds tactile depth even inside a simple neutral palette.',
      });
    } else if (linenSlots.length > 0 && winterTextureSlots.length === 0) {
      insights.push({
        id: 'texture-harmony',
        label: 'Warm-Weather Texture Cohesion',
        status: 'pass',
        detail:
          'Breathable Linen pairs naturally with crisp Cotton or supple Suede for clean warm-weather polish.',
      });
    }
  }

  // 9B. Trouser Break Pairing (Footwear & Fit Alignment — Pants/Trousers Only)
  if (!isShortsType(bottomsType)) {
    const trouserBreak = resolveTrouserBreak(outfit);
    const hasExplicitBreak = Boolean(outfit.trouserBreak);
    const isLowProfileShoe =
      shoesType === 'loafers' ||
      shoesType === 'boat-shoes' ||
      shoesType === 'driving-mocs' ||
      shoesType === 'sneakers';
    const isTailoredFootwear =
      shoesType === 'dress-shoes' ||
      shoesType === 'chelsea-boots' ||
      shoesType === 'chukka-boots';

    if (trouserBreak === 'full' && outfitFits.bottoms === 'slim') {
      score -= 8;
      insights.push({
        id: 'trouser-break',
        label: 'Full Break Pooling on Slim Taper',
        status: 'warn',
        detail:
          'Slim, narrow leg openings cannot drape cleanly in a Full Break and instead bunch awkwardly at the ankle—switch to No Break or Quarter Break.',
      });
    } else if (trouserBreak === 'full' && isLowProfileShoe) {
      score -= 7;
      insights.push({
        id: 'trouser-break',
        label: 'Full Break Over Low-Profile Footwear',
        status: 'warn',
        detail: `Heavy Full Break fabric pooling overwhelms sleek ${getShoesMeta(
          shoesType
        ).label}—opt for No Break or Quarter Break for a clean, modern hem line.`,
      });
    } else if (
      trouserBreak === 'no-break' &&
      (outfitFits.bottoms === 'relaxed' || shoesType === 'work-boots')
    ) {
      score -= 5;
      insights.push({
        id: 'trouser-break',
        label: 'Cropped Break on Heavy Silhouette',
        status: 'warn',
        detail:
          shoesType === 'work-boots'
            ? 'A high No Break hem looks abruptly short above rugged Work Boots—choose Quarter or Half Break so the hem meets the boot shaft cleanly.'
            : 'Wide Relaxed trousers lose their effortless drape when cropped to No Break—switch to Quarter or Half Break.',
      });
    } else if (
      (trouserBreak === 'no-break' || (hasExplicitBreak && trouserBreak === 'quarter')) &&
      (isLowProfileShoe || outfitFits.bottoms === 'slim')
    ) {
      score += 1;
      insights.push({
        id: 'trouser-break',
        label: 'Clean Hem & Footwear Break',
        status: 'pass',
        detail: `${getTrouserBreakMeta(trouserBreak).label} frames your ${getShoesMeta(
          shoesType
        ).label} with a crisp, zero-bunch silhouette.`,
      });
    } else if (
      (trouserBreak === 'half' || (hasExplicitBreak && trouserBreak === 'quarter')) &&
      (isTailoredFootwear || isTailoredTrouser(bottomsType))
    ) {
      score += 1;
      insights.push({
        id: 'trouser-break',
        label: 'Classic Tailored Trouser Break',
        status: 'pass',
        detail: `${getTrouserBreakMeta(
          trouserBreak
        ).label} creates traditional tailored drape cleanly over ${getShoesMeta(
          shoesType
        ).label}.`,
      });
    } else if (
      trouserBreak === 'full' &&
      (outfitFits.bottoms === 'relaxed' || isBootType(shoesType) || shoesType === 'chunky-sneakers')
    ) {
      insights.push({
        id: 'trouser-break',
        label: 'Intentional Relaxed Full Break',
        status: 'pass',
        detail: `Full Break pooling pairs naturally with wider ${getBottomsMeta(
          bottomsType
        ).label} and ${getShoesMeta(shoesType).label} for relaxed vintage drape.`,
      });
    }
  }

  // Clamp score
  score = Math.max(15, Math.min(98, Math.round(score)));

  // Determine harmony label & verdict
  let harmonyType = 'Neutral Foundation';
  if (hasNeonIssue) {
    harmonyType = 'Over-Saturated / Neon';
  } else if (isAllBlack) {
    harmonyType = 'All-Black Monochrome';
  } else if (isAllAchromatic) {
    harmonyType = 'Achromatic Minimalist';
  } else if (isTonalChromatic) {
    harmonyType = 'Tonal / Monochrome';
  } else if (accentHarmonyBroken || harshUndertoneClash) {
    harmonyType = 'Competing Palette';
  } else if (hasComplementaryAccent) {
    harmonyType = 'Muted Complementary';
  } else if (hasAnalogousAccent) {
    harmonyType = 'Analogous Earth / Cool';
  } else if (uniqueAccentColors.length === 1) {
    harmonyType = 'Neutral + Single Accent';
  }

  let verdict: string;
  let verdictTone: VerdictTone;
  let summary: string;

  const majorFirstShades = Array.from(
    new Map(
      [...pieces.filter((p) => p.slot !== 'belt'), ...pieces.filter((p) => p.slot === 'belt')].map(
        (p) => [p.color.id, p.color]
      )
    ).values()
  );
  const headlineShades = joinShadeList(
    majorFirstShades.slice(0, 3).map(formatShadeLabel)
  );

  if (score >= 85) {
    verdictTone = 'great';
    if (isTonalChromatic || isAllAchromatic) {
      verdict = 'Tonal & Refined';
      summary = `${headlineShades} build cohesive value steps and calm neutrality for an intentional, editorial finish.`;
    } else if (hasComplementaryAccent) {
      verdict = 'Bold Contrast';
      summary = `${headlineShades} create a balanced warm–cool contrast while neutral grounding keeps everything wearable.`;
    } else {
      verdict = 'Clean & Balanced';
      summary = `${headlineShades} combine strong neutral grounding, clean proportions, and compatible undertones effortlessly.`;
    }
  } else if (score >= 74) {
    verdictTone = 'good';
    verdict = hasComplementaryAccent ? 'Confident Contrast' : 'Solid Everyday Match';
    summary =
      hasNeonIssue
        ? 'The overall palette works, though softening high-chroma saturation will make it read much more refined.'
        : hasSpecificClash || hasPatternClash || hasAccessoryIssue
        ? 'Mostly cohesive, though one subtle pairing tension could be polished with a quick swap.'
        : 'Wearable and well-grounded with room to sharpen contrast or unify undertones even further.';
  } else if (score >= 52) {
    verdictTone = 'caution';
    verdict = hasNeonIssue ? 'Too Bright / Needs Muting' : 'Needs Balance';
    summary =
      hasNeonIssue
        ? 'High-saturation or neon pigments overwhelm menswear balance—swap to a muted menswear alternative in the same hue family.'
        : hasAccessoryIssue
        ? 'An accessory clash (leather, tie formality, or pocket square duplication) pulls the look off balance—one quick tweak fixes it.'
        : hasPatternClash
        ? 'Competing pattern scales or pattern overload soften the look—grounding one slot in a solid will lock it in.'
        : 'A few competing values or undertone mismatches soften the look—one targeted swap will lock it in.';
  } else {
    verdictTone = 'clash';
    verdict = hasNeonIssue ? 'Neon Clash / Over-Saturated' : 'Clashing / Too Busy';
    summary =
      hasNeonIssue
        ? 'Overly neon or high-saturation tones fight for visual dominance—dial chroma back into refined muted shades and anchor with neutrals.'
        : hasPatternClash
        ? 'Too many bold patterns or clashing tones compete at once. Anchor at least two layers in solid neutrals.'
        : 'Too many competing focal points or clashing undertones fight for attention. Anchor 2+ pieces with neutrals.';
  }

  const proportions: ProportionSegment[] = pieces.map((p) => ({
    slot: p.slot,
    color: p.color,
    percent: p.weight,
  }));

  return {
    score,
    verdict,
    verdictTone,
    harmonyType,
    summary,
    insights,
    proportions,
    dominantShare,
    flaggedSlots,
    flaggedPatternSlots,
  };
}

function describeSwapReason(
  slot: GarmentSlot,
  fromColor: GarmentColor,
  toColor: GarmentColor,
  before: CoreEvalResult,
  after: CoreEvalResult
): string {
  const beforeIds = new Set(before.insights.filter((i) => i.status === 'fail' || i.status === 'warn').map((i) => i.id));
  const afterIds = new Set(after.insights.filter((i) => i.status === 'fail' || i.status === 'warn').map((i) => i.id));

  if (beforeIds.has('saturation-neon') && !afterIds.has('saturation-neon')) {
    return `Softens overly bright ${fromColor.shortName} into refined, muted ${toColor.shortName} for effortless menswear wearability.`;
  }
  if (beforeIds.has('neutral-anchor') && !afterIds.has('neutral-anchor')) {
    return `Replaces competing ${fromColor.shortName} with neutral ${toColor.shortName} so the remaining accent stands out cleanly.`;
  }
  if (beforeIds.has('undertones') && !afterIds.has('undertones')) {
    return `Resolves warm/cool friction by bringing the ${SLOT_LABELS[slot].toLowerCase()} into a compatible ${toColor.undertone} tone.`;
  }
  if (beforeIds.has('navy-black') && !afterIds.has('navy-black')) {
    return `Eliminates the Navy + Black dark collision and introduces crisp contrast.`;
  }
  if ((beforeIds.has('black-brown') || beforeIds.has('black-cognac')) && !afterIds.has('black-brown') && !afterIds.has('black-cognac')) {
    return `Removes the stark Jet Black vs. warm brown clash for a cleaner finish.`;
  }
  if (beforeIds.has('white-cream') && !afterIds.has('white-cream')) {
    return `Fixes the adjacent Pure White vs. warm Cream tension.`;
  }
  if (beforeIds.has('double-denim') && !afterIds.has('double-denim')) {
    return `Breaks up matching denim washes with natural fabric and color contrast.`;
  }
  if (beforeIds.has('value-contrast') && !afterIds.has('value-contrast')) {
    return `Adds needed light/dark separation so the silhouette reads clearly.`;
  }
  if (beforeIds.has('belt-shoe') && !afterIds.has('belt-shoe')) {
    return `Matches leather temperatures cleanly between your belt and footwear.`;
  }
  if (beforeIds.has('belt-bottoms') && !afterIds.has('belt-bottoms')) {
    return `Removes the abrupt warm-brown belt clash across Jet Black bottoms.`;
  }
  if (beforeIds.has('layer-separation') && !afterIds.has('layer-separation')) {
    return `Separates your stacked layers cleanly so the neckline and texture stand out.`;
  }
  if (beforeIds.has('uniform-match') && !afterIds.has('uniform-match')) {
    return `Breaks up the identical top-and-bottom block with effortless tonal contrast.`;
  }
  return `Swapping to ${toColor.shortName} improves overall harmony and proportion balance (+${after.score - before.score} pts).`;
}

interface FaceGarmentColor {
  role: string;
  color: GarmentColor;
}

const BLUE_EYE_POP_IDS = new Set([
  'terracotta',
  'rust',
  'camel',
  'cognac',
  'burnt-orange',
  'burnt-sienna',
  'warm-taupe',
  'walnut',
  'caramel',
  'copper',
  'cinnamon',
  'nutmeg',
  'auburn',
  'bronze',
  'chestnut',
  'tobacco',
  'coffee',
  'chocolate',
  'cigar-brown',
  'espresso',
  'umber',
  'tan',
  'fawn',
  'ochre',
  'mustard',
  'amber',
  'saffron',
  'old-gold',
  'peach',
  'apricot',
  'coral',
  'faded-coral',
  'tangerine',
]);

const BLUE_EYE_ECHO_IDS = new Set([
  'navy',
  'midnight-navy',
  'midnight-blue',
  'french-navy',
  'oxford-blue',
  'yale-blue',
  'sky-blue',
  'baby-blue',
  'powder-blue',
  'icy-blue',
  'slate-blue',
  'steel-blue',
  'cadet-blue',
  'chambray',
  'cornflower-blue',
  'periwinkle',
  'cerulean',
  'azure',
  'cobalt',
  'royal-blue',
  'sapphire',
  'indigo-denim',
  'raw-indigo',
  'selvedge-indigo',
  'mid-denim',
  'light-denim',
  'stonewash-denim',
  'teal',
  'peacock-blue',
]);

const GREEN_EYE_POP_IDS = new Set([
  'burgundy',
  'wine',
  'bordeaux',
  'claret',
  'garnet',
  'maroon',
  'oxblood',
  'plum',
  'aubergine',
  'mulberry',
  'marsala',
  'raisin',
  'puce',
  'mauve',
  'dusty-rose',
  'old-rose',
  'tea-rose',
  'amethyst',
  'orchid',
  'lavender',
  'lilac',
  'wisteria',
  'rust',
  'terracotta',
  'brick',
  'crimson',
  'cardinal',
  'raspberry',
  'mahogany',
]);

const GREEN_EYE_ECHO_IDS = new Set([
  'olive',
  'forest-green',
  'hunter-green',
  'bottle-green',
  'pine',
  'myrtle-green',
  'lincoln-green',
  'moss',
  'sage',
  'lichen',
  'emerald',
  'jade',
  'sea-green',
  'olive-denim',
]);

const HAZEL_EYE_POP_IDS = new Set([
  'olive',
  'forest-green',
  'hunter-green',
  'pine',
  'moss',
  'sage',
  'emerald',
  'olive-denim',
  'mustard',
  'ochre',
  'old-gold',
  'amber',
  'saffron',
  'burgundy',
  'wine',
  'bordeaux',
  'plum',
  'aubergine',
  'espresso',
  'chocolate',
  'chestnut',
  'walnut',
  'tobacco',
  'camel',
  'cognac',
  'cinnamon',
  'copper',
  'rust',
  'terracotta',
  'burnt-sienna',
]);

const BROWN_EYE_POP_IDS = new Set([
  'cobalt',
  'royal-blue',
  'sapphire',
  'cerulean',
  'azure',
  'navy',
  'french-navy',
  'emerald',
  'forest-green',
  'hunter-green',
  'bottle-green',
  'teal',
  'peacock-blue',
  'burgundy',
  'wine',
  'bordeaux',
  'plum',
  'cream',
  'ivory',
  'ecru',
  'alabaster',
  'oatmeal',
  'camel',
  'olive',
  'terracotta',
  'rust',
  'cognac',
  'chestnut',
  'espresso',
  'burnt-sienna',
]);

const GRAY_EYE_RESONANCE_IDS = new Set([
  'slate',
  'charcoal',
  'gunmetal',
  'paynes-grey',
  'iron-grey',
  'steel-grey',
  'oxford-grey',
  'battleship-grey',
  'dove-grey',
  'french-grey',
  'pearl-grey',
  'heather-gray',
  'ash',
  'icy-blue',
  'baby-blue',
  'powder-blue',
  'sky-blue',
  'steel-blue',
  'slate-blue',
  'cadet-blue',
  'periwinkle',
  'navy',
  'midnight-navy',
  'midnight-blue',
  'french-navy',
  'smoke-grey-denim',
  'washed-black-denim',
]);

const AMBER_EYE_POP_IDS = new Set([
  'navy',
  'midnight-navy',
  'midnight-blue',
  'french-navy',
  'oxford-blue',
  'sapphire',
  'teal',
  'peacock-blue',
  'verdigris',
  'forest-green',
  'hunter-green',
  'bottle-green',
  'pine',
  'emerald',
  'raw-indigo',
  'selvedge-indigo',
  'indigo-denim',
]);

const AMBER_EYE_ECHO_IDS = new Set([
  'espresso',
  'chocolate',
  'coffee',
  'cigar-brown',
  'copper',
  'chestnut',
  'cinnamon',
  'cognac',
  'auburn',
  'bronze',
  'burnt-sienna',
  'rust',
  'tobacco',
  'walnut',
  'caramel',
]);

function evaluateEyeColorHarmony(
  faceColors: FaceGarmentColor[],
  eyeColor: EyeColorId
): { status: 'pop' | 'echo' | 'neutral'; note: string } {
  const eyeMeta = getEyeColorMeta(eyeColor);
  const popHits: string[] = [];
  const echoHits: string[] = [];

  for (const { color } of faceColors) {
    const label = formatShadeLabel(color);
    const f = color.hueFamily;
    if (eyeColor === 'blue') {
      if (
        BLUE_EYE_POP_IDS.has(color.id) ||
        f === 'orange-rust' ||
        f === 'yellow-ochre' ||
        (f === 'brown-tan' && color.undertone === 'warm' && color.value <= 72)
      ) {
        popHits.push(label);
      } else if (BLUE_EYE_ECHO_IDS.has(color.id) || f === 'blue' || f === 'teal') {
        echoHits.push(label);
      }
    } else if (eyeColor === 'green') {
      if (
        GREEN_EYE_POP_IDS.has(color.id) ||
        f === 'red-burgundy' ||
        f === 'purple' ||
        f === 'pink' ||
        (f === 'orange-rust' && color.value <= 58)
      ) {
        popHits.push(label);
      } else if (GREEN_EYE_ECHO_IDS.has(color.id) || f === 'green') {
        echoHits.push(label);
      }
    } else if (eyeColor === 'hazel') {
      if (
        HAZEL_EYE_POP_IDS.has(color.id) ||
        f === 'green' ||
        f === 'yellow-ochre' ||
        f === 'red-burgundy' ||
        f === 'purple' ||
        (f === 'brown-tan' && color.undertone === 'warm' && color.value <= 66)
      ) {
        popHits.push(label);
      }
    } else if (eyeColor === 'brown') {
      if (
        BROWN_EYE_POP_IDS.has(color.id) ||
        f === 'blue' ||
        f === 'green' ||
        f === 'teal' ||
        f === 'red-burgundy' ||
        f === 'orange-rust' ||
        (f === 'brown-tan' && color.undertone === 'warm')
      ) {
        popHits.push(label);
      }
    } else if (eyeColor === 'gray') {
      if (
        GRAY_EYE_RESONANCE_IDS.has(color.id) ||
        f === 'blue' ||
        (f === 'achromatic' && color.undertone === 'cool' && color.value >= 18 && color.value <= 82)
      ) {
        echoHits.push(label);
      }
    } else if (eyeColor === 'amber') {
      if (
        AMBER_EYE_POP_IDS.has(color.id) ||
        f === 'teal' ||
        (f === 'blue' && color.value <= 42) ||
        (f === 'green' && color.value <= 45)
      ) {
        popHits.push(label);
      } else if (
        AMBER_EYE_ECHO_IDS.has(color.id) ||
        f === 'orange-rust' ||
        (f === 'brown-tan' && color.undertone === 'warm' && color.value <= 58)
      ) {
        echoHits.push(label);
      }
    }
  }

  const popText = joinShadeList(popHits.slice(0, 2));
  const echoText = joinShadeList(echoHits.slice(0, 2));

  if (eyeColor === 'blue') {
    if (popHits.length > 0) {
      return {
        status: 'pop',
        note: `Blue Eyes Pop: ${popText} near your face sits opposite blue on the color wheel, making Blue eyes look noticeably brighter${
          echoHits.length > 0 ? ` while ${echoText} anchors the palette.` : '.'
        }`,
      };
    }
    if (echoHits.length > 0) {
      return {
        status: 'echo',
        note: `Blue Eyes Tonal Echo: ${echoText} near your neckline cleanly echoes Blue eyes; add a warm Terracotta, Camel, or Rust piece for higher complementary pop.`,
      };
    }
    return {
      status: 'neutral',
      note: 'Blue Eyes Tip: Your neckline is neutral—introduce Terracotta, Rust, Camel, Cognac, or crisp Navy/Sky Blue near your face to make Blue eyes stand out.',
    };
  }

  if (eyeColor === 'green') {
    if (popHits.length > 0) {
      return {
        status: 'pop',
        note: `Green Eyes Pop: ${popText} near your face provides rich red/purple complementary contrast that brings out vivid emerald warmth in Green eyes.`,
      };
    }
    if (echoHits.length > 0) {
      return {
        status: 'echo',
        note: `Green Eyes Earthy Echo: ${echoText} near your neckline naturally reinforces Green eyes—pair with Burgundy, Plum, Mauve, or Rust for maximum pop.`,
      };
    }
    return {
      status: 'neutral',
      note: 'Green Eyes Tip: Add Burgundy, Wine, Plum, Mauve, Rust, or deep Forest/Olive near your collar or via a scarf/tie to make Green eyes pop.',
    };
  }

  if (eyeColor === 'hazel') {
    if (popHits.length > 0) {
      return {
        status: 'pop',
        note: `Hazel Eyes Pop: ${popText} near your face pulls out the green and warm golden flecks inside Hazel eyes effortlessly.`,
      };
    }
    return {
      status: 'neutral',
      note: 'Hazel Eyes Tip: Wear Olive, Forest Green, Mustard/Gold, Burgundy, or rich Warm Browns near your neckline to activate Hazel’s green and gold flecks.',
    };
  }

  if (eyeColor === 'brown') {
    if (popHits.length > 0) {
      return {
        status: 'pop',
        note: `Brown Eyes Depth: ${popText} near your face creates lively warmth and crisp contrast that keeps Brown eyes looking rich and vibrant.`,
      };
    }
    return {
      status: 'neutral',
      note: 'Brown Eyes Tip: Almost every palette works, and Cobalt Blue, Emerald, Burgundy, Cream, or rich Earth Tones near your face add unmistakable depth.',
    };
  }

  if (eyeColor === 'gray') {
    if (echoHits.length > 0) {
      return {
        status: 'echo',
        note: `Gray Eyes Clarity: ${echoText} near your neckline mirrors the cool metallic clarity of Gray / Blue-Gray eyes without overwhelming them.`,
      };
    }
    return {
      status: 'neutral',
      note: 'Gray Eyes Tip: Frame your face with Slate, Charcoal, Icy Blue, Deep Navy, or muted cool neutrals to bring out sharp silvery-blue tones.',
    };
  }

  // Amber eyes
  if (popHits.length > 0) {
    return {
      status: 'pop',
      note: `Amber Eyes Pop: Deep cool ${popText} near your face creates luminous complementary contrast against warm golden-honey ${eyeMeta.shortLabel} eyes.`,
    };
  }
  if (echoHits.length > 0) {
    return {
      status: 'echo',
      note: `Amber Eyes Warm Echo: ${echoText} echoes the golden copper depth of Amber eyes; pair with Deep Navy, Teal, or Forest Green for crisp contrast.`,
    };
  }
  return {
    status: 'neutral',
    note: 'Amber Eyes Tip: Frame your collar with Deep Navy, Teal, Forest Green, or warm Espresso/Copper to make golden Amber eyes glow.',
  };
}

function evaluateBodyShapeFit(
  outfit: OutfitState,
  bodyShape: BodyShapeId
): { status: 'great' | 'good' | 'tip'; note: string } {
  const types = resolveGarmentTypes(outfit);
  const fits = resolveOutfitFits(outfit);
  const acc = resolveAccessories(outfit);
  const topCol = getColor(outfit.top);
  const botCol = getColor(outfit.bottoms);
  const beltCol = getColor(outfit.belt ?? getDefaultBeltColor(outfit));
  const topPat = getSlotPattern(outfit, 'top');
  const midPat = getSlotPattern(outfit, 'midLayer');
  const botPat = getSlotPattern(outfit, 'bottoms');
  const hasOuter = types.outerType !== 'none';
  const hasMid = types.midType !== 'none';
  const hasBelt = acc.beltStyle !== 'none';
  const hasStructuredOuter =
    types.outerType === 'blazer' ||
    types.outerType === 'suit-jacket' ||
    types.outerType === 'double-breasted' ||
    types.outerType === 'tuxedo-jacket' ||
    types.outerType === 'overcoat' ||
    types.outerType === 'overshirt' ||
    types.outerType === 'denim-jacket' ||
    types.outerType === 'bomber';
  const hasHeavyPaddedShoulder =
    types.outerType === 'double-breasted' ||
    types.outerType === 'suit-jacket' ||
    types.outerType === 'tuxedo-jacket';
  const hasHorizontalChestStripes =
    topPat.type === 'horizontal-stripes' ||
    (hasMid && midPat.type === 'horizontal-stripes');

  if (bodyShape === 'trapezoid') {
    if (fits.top === 'relaxed' && fits.bottoms === 'relaxed') {
      return {
        status: 'tip',
        note: 'Trapezoid Build: Oversized relaxed-on-relaxed volume hides your naturally balanced shoulder-to-waist taper—trim the top or bottoms to Straight/Regular.',
      };
    }
    if (fits.top === 'regular' || fits.top === 'slim') {
      return {
        status: 'great',
        note: 'Trapezoid Build: Clean tailored proportions echo your naturally balanced frame without obscuring your shoulder-to-waist line.',
      };
    }
    return {
      status: 'good',
      note: 'Trapezoid Build: Your balanced frame handles this cut smoothly—stick to clean tailoring for the sharpest finish.',
    };
  }

  if (bodyShape === 'inverted-triangle') {
    if (hasHeavyPaddedShoulder) {
      return {
        status: 'tip',
        note: `Inverted Triangle Build: Heavily structured ${getOuterMeta(
          types.outerType
        ).shortLabel} shoulders exaggerate an already broad V-taper—opt for an unstructured soft-shoulder blazer, knit polo, or clean open layer.`,
      };
    }
    if (hasHorizontalChestStripes) {
      return {
        status: 'tip',
        note: 'Inverted Triangle Build: Horizontal stripes across the chest visually widen broad shoulders—stick to solid darker tops or subtle vertical lines.',
      };
    }
    if (fits.bottoms === 'slim' && (hasOuter || fits.top === 'relaxed')) {
      return {
        status: 'tip',
        note: 'Inverted Triangle Build: Slim/skinny bottoms accentuate top-heavy proportions—switch bottoms to Straight or Relaxed for balanced lower visual weight.',
      };
    }
    const lighterBottoms = botCol.value >= topCol.value + 12;
    if (
      fits.bottoms === 'regular' ||
      fits.bottoms === 'relaxed' ||
      lighterBottoms
    ) {
      return {
        status: 'great',
        note: `Inverted Triangle Build: ${
          lighterBottoms ? 'Lighter-toned ' : ''
        }${fits.bottoms === 'relaxed' ? 'Relaxed' : 'Straight'} bottoms ground your lower half cleanly while keeping your broad upper frame unexaggerated.`,
      };
    }
    return {
      status: 'good',
      note: 'Inverted Triangle Build: Balanced everyday proportions—pair with Straight or Relaxed trousers in lighter/textured tones to equalize broad shoulders.',
    };
  }

  if (bodyShape === 'rectangle') {
    if (
      types.outerType === 'double-breasted' &&
      fits.bottoms === 'relaxed'
    ) {
      return {
        status: 'tip',
        note: 'Rectangle Build: A boxy double-breasted silhouette with wide bottoms emphasizes straight vertical edges—switch to a single-breasted blazer or slightly tapered trousers.',
      };
    }
    if (!hasOuter && !hasMid && fits.top === 'relaxed') {
      return {
        status: 'tip',
        note: 'Rectangle Build: Wearing an unstructured Relaxed top solo flattens your shoulder line—layer a structured Blazer, Overshirt, or jacket to build upper-frame width.',
      };
    }
    if (hasStructuredOuter || hasMid) {
      return {
        status: 'great',
        note: `Rectangle Build: Layering your ${
          hasStructuredOuter
            ? getOuterMeta(types.outerType).shortLabel
            : getMidMeta(types.midType).shortLabel
        } builds clean shoulder definition and creates an athletic downward taper.`,
      };
    }
    return {
      status: 'good',
      note: 'Rectangle Build: Clean baseline fit—adding a structured outer layer (Blazer, Overshirt, or Bomber) will broaden your shoulders even further.',
    };
  }

  if (bodyShape === 'oval') {
    const highContrastBelt =
      hasBelt && Math.abs(beltCol.value - botCol.value) >= 34;
    if (highContrastBelt) {
      return {
        status: 'tip',
        note: 'Oval / Round Build: A high-contrast belt cuts the torso visually in half—match your belt closer to your trousers (or go beltless with side-tab trousers) for an unbroken vertical line.',
      };
    }
    if (hasHorizontalChestStripes) {
      return {
        status: 'tip',
        note: 'Oval / Round Build: Horizontal stripes pull the eye sideways across the midsection—swap to crisp solids or vertical stripes to elongate your torso.',
      };
    }
    if (fits.top === 'slim' && !hasOuter) {
      return {
        status: 'tip',
        note: 'Oval / Round Build: Tight slim tops cling to the midsection—choose a Regular drape or frame your torso with an open jacket or overcoat.',
      };
    }
    const isLowContrastTonal = Math.abs(topCol.value - botCol.value) <= 34;
    const hasVerticalLines =
      types.outerType === 'overcoat' ||
      types.outerType === 'blazer' ||
      types.outerType === 'suit-jacket' ||
      types.outerType === 'overshirt' ||
      types.midType === 'cardigan' ||
      topPat.type === 'vertical-stripes';
    if ((hasVerticalLines || isLowContrastTonal) && fits.bottoms !== 'slim') {
      return {
        status: 'great',
        note: `Oval / Round Build: ${
          hasVerticalLines ? 'Open vertical layering' : 'Tonal low-contrast color flow'
        } and straight-draping bottoms lengthen the torso cleanly without breaking your silhouette.`,
      };
    }
    return {
      status: 'good',
      note: 'Oval / Round Build: Solid comfortable fit—layering an open structured jacket or using a tonal low-contrast palette adds extra vertical length.',
    };
  }

  // Triangle (narrower shoulders, fuller hips/waist)
  if (
    botPat.type !== 'solid' ||
    (botCol.value > topCol.value + 28 && !hasStructuredOuter)
  ) {
    return {
      status: 'tip',
      note: 'Triangle Build: Bright or patterned bottoms pull visual weight below the waist—anchor your lower half in darker solid straight-leg trousers and lift focus upward.',
    };
  }
  if (fits.bottoms === 'slim') {
    return {
      status: 'tip',
      note: 'Triangle Build: Narrow slim bottoms accentuate hip width—switch to darker Straight/Regular trousers paired with a structured shoulder layer.',
    };
  }
  if (hasStructuredOuter && botCol.value <= 44) {
    return {
      status: 'great',
      note: `Triangle Build: Structured ${getOuterMeta(
        types.outerType
      ).shortLabel} shoulders lift focus toward your face while dark straight-draping bottoms streamline your lower half.`,
    };
  }
  return {
    status: 'good',
    note: 'Triangle Build: Clean lower anchoring—add a structured blazer or crisp overshirt to further broaden the shoulder line.',
  };
}

function evaluatePersonalFit(
  outfit: OutfitState,
  profile: PersonalStyleProfile
): PersonalFitInsight {
  const acc = resolveAccessories(outfit);
  const faceEntries: FaceGarmentColor[] = [{ role: 'top', color: getColor(outfit.top) }];
  if (outfit.hasMidLayer && outfit.midType !== 'none') {
    faceEntries.push({
      role: 'mid',
      color: getColor(outfit.midLayer ?? getDefaultMidColor(outfit)),
    });
  }
  if (outfit.hasJacket && outfit.outerType !== 'none') {
    faceEntries.push({ role: 'outer', color: getColor(outfit.jacket) });
  }
  if (acc.neckwear.type !== 'none') {
    faceEntries.push({ role: 'neckwear', color: getColor(acc.neckwear.color) });
  }
  const faceSlots = faceEntries.map((e) => e.color);

  const allValues = [
    ...faceSlots.map((c) => c.value),
    getColor(outfit.bottoms).value,
  ];
  const valueSpan = Math.max(...allValues) - Math.min(...allValues);
  const upperValues = faceSlots.map((c) => c.value);
  const upperSpan =
    upperValues.length >= 2
      ? Math.max(...upperValues) - Math.min(...upperValues)
      : valueSpan;
  const effectiveContrast = Math.max(valueSpan, upperSpan);

  const outfitContrastLevel: 'High' | 'Medium' | 'Low' =
    effectiveContrast >= 60 ? 'High' : effectiveContrast >= 36 ? 'Medium' : 'Low';

  // Undertone score near the face
  let warmCount = 0;
  let coolCount = 0;
  for (const c of faceSlots) {
    if (c.undertone === 'warm') warmCount++;
    else if (c.undertone === 'cool') coolCount++;
  }

  let contrastMatches = true;
  let contrastNote = '';
  if (profile.contrast === 'high') {
    if (effectiveContrast >= 56) {
      contrastNote = `Strong light-to-dark separation (${effectiveContrast}pt spread) mirrors your High hair-to-skin contrast cleanly.`;
    } else {
      contrastMatches = false;
      contrastNote = `This tonal palette has softer contrast (${effectiveContrast}pt). For High contrast features, try pairing crisp Pure White or Sky Blue near your face against dark Navy, Charcoal, or Black.`;
    }
  } else if (profile.contrast === 'low') {
    if (effectiveContrast <= 58) {
      contrastNote = `Soft tonal value steps (${effectiveContrast}pt spread) harmonize naturally with your Low contrast features without overpowering your face.`;
    } else {
      contrastMatches = false;
      contrastNote = `High black-and-white contrast (${effectiveContrast}pt) can visually overpower Low contrast features—soften Pure White to Cream/Oatmeal or swap Black for Charcoal, Stone, or Olive.`;
    }
  } else {
    if (effectiveContrast >= 32 && effectiveContrast <= 74) {
      contrastNote = `Balanced mid-range contrast (${effectiveContrast}pt spread) hits the sweet spot for your Medium contrast profile.`;
    } else if (effectiveContrast < 32) {
      contrastMatches = false;
      contrastNote = `Very flat tonal values (${effectiveContrast}pt) can read muted on Medium contrast—add a brighter shirt or darker outer frame for subtle definition.`;
    } else {
      contrastNote = `Crisp high contrast (${effectiveContrast}pt) reads sharp on Medium contrast—if it feels stark, step optic White down to Ecru or Cream.`;
    }
  }

  let undertoneMatches = true;
  let undertoneNote = '';
  if (profile.undertone === 'warm') {
    if (warmCount > 0 || coolCount === 0) {
      undertoneNote =
        'Warm earth tones and balanced neutrals near your neckline bring out healthy golden warmth in Warm skin.';
    } else {
      undertoneMatches = false;
      undertoneNote =
        'Your upper layers lean icy cool—swap the base shirt or knit to Cream, Ecru, Camel, or Olive to flatter Warm skin undertones.';
    }
  } else if (profile.undertone === 'cool') {
    if (coolCount > 0 || warmCount === 0) {
      undertoneNote =
        'Crisp cool shades (Navy, Charcoal, Steel Blue, Burgundy, or Pure White) near your face brighten Cool undertones cleanly.';
    } else {
      undertoneMatches = false;
      undertoneNote =
        'Heavy golden/earth hues near your face can dull Cool undertones—anchor your neckline with Pure White, Charcoal, Navy, or Burgundy.';
    }
  } else {
    undertoneNote =
      'Neutral skin undertones give you maximum flexibility—both warm earth tones and crisp cool shades flatter your complexion cleanly.';
  }

  const status: 'great' | 'good' | 'tip' =
    contrastMatches && undertoneMatches
      ? 'great'
      : contrastMatches || undertoneMatches
      ? 'good'
      : 'tip';

  const headline =
    status === 'great'
      ? `Tailored to Your ${profile.contrast[0].toUpperCase() + profile.contrast.slice(1)}-Contrast ${profile.undertone[0].toUpperCase() + profile.undertone.slice(1)} Profile`
      : status === 'good'
      ? `Works Well — One Tweak for Your Profile`
      : `Adjust Contrast & Undertone for Your Profile`;

  const eyeEval = evaluateEyeColorHarmony(faceEntries, profile.eyeColor);
  const eyeMeta = getEyeColorMeta(profile.eyeColor);
  const bodyShapeId = profile.bodyShape ?? 'trapezoid';
  const bodyShapeMeta = getBodyShapeMeta(bodyShapeId);
  const bodyShapeEval = evaluateBodyShapeFit(outfit, bodyShapeId);

  return {
    status,
    headline,
    contrastNote,
    undertoneNote,
    eyeColorStatus: eyeEval.status,
    eyeColorNote: eyeEval.note,
    eyeColorLabel: eyeMeta.label,
    eyeColorHex: eyeMeta.hex,
    bodyShapeId,
    bodyShapeLabel: bodyShapeMeta.label,
    bodyShapeStatus: bodyShapeEval.status,
    bodyShapeNote: bodyShapeEval.note,
    outfitContrastLevel,
  };
}

export function analyzeOutfit(
  outfit: OutfitState,
  profile?: PersonalStyleProfile | null
): MatchAnalysis {
  const core = evaluateCore(outfit);
  const swaps: QuickSwap[] = [];

  // Suggest 1–2 quick swaps whenever score < 88, any warn/fail exists, or metals are mixed
  const hasIssue = core.insights.some(
    (i) =>
      i.status === 'fail' ||
      i.status === 'warn' ||
      (i.id === 'metal-rule' && i.status === 'info') ||
      (i.id === 'eyewear-metal' && i.status === 'info')
  );

  if (core.score < 88 || hasIssue) {
    const activeSlots: GarmentSlot[] = [
      ...(outfit.hasJacket ? (['jacket'] as GarmentSlot[]) : []),
      ...(outfit.hasMidLayer ? (['midLayer'] as GarmentSlot[]) : []),
      'top',
      ...(outfit.hasBelt ? (['belt'] as GarmentSlot[]) : []),
      'bottoms',
      'shoes',
    ];

    // Prioritize flagged slots, then all active slots
    const prioritizedSlots = [
      ...activeSlots.filter((s) => core.flaggedSlots.has(s)),
      ...activeSlots.filter((s) => !core.flaggedSlots.has(s)),
    ];

    const candidates: QuickSwap[] = [];

    // Also test Accessory Quick Swaps (mixed metals, matchy pocket square, leather watch strap clash, light tie)
    const acc = resolveAccessories(outfit);
    const hasMixedMetals = core.insights.some((i) => i.id === 'metal-rule' && i.status === 'info');
    if (hasMixedMetals) {
      const testSync: OutfitState = {
        ...outfit,
        accessories: {
          ...(outfit.accessories ?? {}),
          beltMetal: acc.watch.metal,
          hardwareFinish: acc.watch.metal,
        },
      };
      const evalSync = evaluateCore(testSync);
      candidates.push({
        slot: 'belt',
        swapKind: 'accessory',
        accessoryAction: 'sync-metals',
        accessoryLabel: `Sync Metals → ${getMetalMeta(acc.watch.metal).shortLabel}`,
        fromColorId: getSlotColorId(outfit, 'belt'),
        toColorId: getSlotColorId(outfit, 'belt'),
        reason: `Matches your belt buckle finish to your ${getMetalMeta(acc.watch.metal).label} watch hardware.`,
        projectedScore: evalSync.score,
      });
    }

    const hasMatchyPs = core.insights.some((i) => i.id === 'pocket-square' && i.status === 'warn');
    if (hasMatchyPs) {
      const testPs: OutfitState = {
        ...outfit,
        accessories: {
          ...(outfit.accessories ?? {}),
          pocketSquare: {
            enabled: true,
            color: 'white',
            pattern: 'bordered',
            patternColor: acc.neckwear.color,
          },
        },
      };
      const evalPs = evaluateCore(testPs);
      candidates.push({
        slot: 'jacket',
        swapKind: 'accessory',
        accessoryAction: 'pocket-square-white',
        accessoryLabel: 'Pocket Sq → White Bordered',
        fromColorId: acc.pocketSquare.color,
        toColorId: 'white',
        reason: `Replaces the duplicate pocket square with timeless White linen bordered in ${getColor(acc.neckwear.color).shortName}.`,
        projectedScore: evalPs.score,
      });
    }

    const hasTieKnotIssue = core.insights.some(
      (i) =>
        (i.id === 'tie-knot-proportion' || i.id === 'tie-knot-formality') &&
        (i.status === 'warn' || i.status === 'fail')
    );
    if (
      hasTieKnotIssue &&
      (acc.neckwear.type === 'necktie' || acc.neckwear.type === 'knit-tie')
    ) {
      const typesNow = resolveGarmentTypes(outfit);
      const recommendedKnot: TieKnotType =
        acc.neckwear.type === 'knit-tie' || typesNow.baseType === 'oxford'
          ? 'four-in-hand'
          : 'half-windsor';
      const testKnotOutfit: OutfitState = {
        ...outfit,
        accessories: {
          ...(outfit.accessories ?? {}),
          neckwear: {
            ...acc.neckwear,
            knot: recommendedKnot,
          },
        },
      };
      const evalKnot = evaluateCore(testKnotOutfit);
      if (evalKnot.score > core.score) {
        const recMeta = getTieKnotMeta(recommendedKnot);
        candidates.push({
          slot: 'top',
          swapKind: 'accessory',
          accessoryAction: 'tie-knot-fix',
          accessoryLabel: `Tie Knot → ${recMeta.label}`,
          toKnot: recommendedKnot,
          fromColorId: acc.neckwear.color,
          toColorId: acc.neckwear.color,
          reason: `Switching to a ${recMeta.label} (${recMeta.sizeTag.toLowerCase()}) aligns your tie knot cleanly with your collar, fabric, and formality (+${evalKnot.score - core.score} pts).`,
          projectedScore: evalKnot.score,
        });
      }
    }

    const hasLightTie = core.insights.some((i) => i.id === 'tie-contrast' && i.status === 'warn');
    if (hasLightTie) {
      const darkChoice = outfit.top === 'navy' ? 'burgundy' : 'navy';
      const testTie: OutfitState = {
        ...outfit,
        accessories: {
          ...(outfit.accessories ?? {}),
          neckwear: {
            ...acc.neckwear,
            color: darkChoice,
          },
        },
      };
      const evalTie = evaluateCore(testTie);
      if (evalTie.score > core.score) {
        candidates.push({
          slot: 'top',
          swapKind: 'accessory',
          accessoryAction: 'tie-darker',
          accessoryLabel: `Tie → ${getColor(darkChoice).shortName}`,
          fromColorId: acc.neckwear.color,
          toColorId: darkChoice,
          reason: `Anchors a darker ${getColor(darkChoice).shortName} tie over your shirt for cleaner face-framing contrast.`,
          projectedScore: evalTie.score,
        });
      }
    }

    const hasLeatherWatchClash =
      acc.watch.type === 'leather-strap' &&
      core.insights.some(
        (i) => i.id === 'belt-shoe' && (i.status === 'warn' || i.status === 'fail') && i.detail.includes('watch strap')
      );
    if (hasLeatherWatchClash) {
      const matchTarget = getLeatherFamily(outfit.shoes) !== 'non-leather' ? outfit.shoes : getSlotColorId(outfit, 'belt');
      const testWatch: OutfitState = {
        ...outfit,
        accessories: {
          ...(outfit.accessories ?? {}),
          watch: {
            ...acc.watch,
            strapColor: matchTarget,
          },
        },
      };
      const evalWatch = evaluateCore(testWatch);
      if (evalWatch.score > core.score) {
        candidates.push({
          slot: 'shoes',
          swapKind: 'accessory',
          accessoryAction: 'watch-strap-match',
          accessoryLabel: `Watch Strap → ${getColor(matchTarget).shortName}`,
          fromColorId: acc.watch.strapColor,
          toColorId: matchTarget,
          reason: `Aligns your leather watch strap with your ${getColor(matchTarget).shortName} leather family.`,
          projectedScore: evalWatch.score,
        });
      }
    }

    // Eyewear Quick Swaps (Sunglasses in Black/White Tie -> Optical; Mixed Frame Metal -> Sync)
    const hasBreakIssue = core.insights.some(
      (i) => i.id === 'trouser-break' && i.status === 'warn'
    );
    if (hasBreakIssue) {
      const typesNow = resolveGarmentTypes(outfit);
      const curBreak = resolveTrouserBreak(outfit);
      const targetBreak: TrouserBreakType =
        curBreak === 'full'
          ? typesNow.shoesType === 'loafers' || typesNow.shoesType === 'sneakers'
            ? 'no-break'
            : 'quarter'
          : 'quarter';
      const testBreakOutfit: OutfitState = {
        ...outfit,
        trouserBreak: targetBreak,
      };
      const evalBreak = evaluateCore(testBreakOutfit);
      if (evalBreak.score > core.score) {
        const recMeta = getTrouserBreakMeta(targetBreak);
        candidates.push({
          slot: 'bottoms',
          swapKind: 'accessory',
          accessoryAction: 'trouser-break-fix',
          toBreak: targetBreak,
          accessoryLabel: `Trouser Break → ${recMeta.label}`,
          fromColorId: outfit.bottoms,
          toColorId: outfit.bottoms,
          reason: `Adjusting hem drape to ${recMeta.label} aligns cleanly with your ${getShoesMeta(
            typesNow.shoesType
          ).label} and trouser cut (+${evalBreak.score - core.score} pts).`,
          projectedScore: evalBreak.score,
        });
      }
    }

    const hasEveningSunglasses = core.insights.some(
      (i) => i.id === 'eyewear-evening' && i.status === 'warn'
    );
    if (hasEveningSunglasses && acc.eyewear.style !== 'none') {
      const testOptical: OutfitState = {
        ...outfit,
        accessories: {
          ...(outfit.accessories ?? {}),
          eyewear: {
            ...acc.eyewear,
            lensMode: 'optical',
          },
        },
      };
      const evalOptical = evaluateCore(testOptical);
      if (evalOptical.score > core.score) {
        candidates.push({
          slot: 'top',
          swapKind: 'accessory',
          accessoryAction: 'eyewear-to-optical',
          accessoryLabel: 'Eyewear → Clear Optical',
          fromColorId: outfit.top,
          toColorId: outfit.top,
          reason: `Swaps dark sunglasses for refined Clear Optical lenses appropriate for indoor evening wear (+${evalOptical.score - core.score} pts).`,
          projectedScore: evalOptical.score,
        });
      }
    }

    const hasMixedEyewearMetal = core.insights.some(
      (i) => i.id === 'eyewear-metal' && i.status === 'info'
    );
    if (hasMixedEyewearMetal && acc.eyewear.style !== 'none') {
      const targetMetal =
        acc.watch.type !== 'none' ? acc.watch.metal : acc.beltMetal;
      const targetFinish: EyewearFrameFinish =
        acc.eyewear.style === 'clubmaster' && acc.eyewear.frameFinish === 'tortoiseshell'
          ? 'matte-black'
          : targetMetal === 'gold'
          ? 'gold-wire'
          : 'silver-wire';
      const testEwMetal: OutfitState = {
        ...outfit,
        accessories: {
          ...(outfit.accessories ?? {}),
          eyewear: {
            ...acc.eyewear,
            frameFinish: targetFinish,
          },
        },
      };
      const evalEwMetal = evaluateCore(testEwMetal);
      if (evalEwMetal.score > core.score) {
        candidates.push({
          slot: 'top',
          swapKind: 'accessory',
          accessoryAction: 'sync-eyewear-metal',
          accessoryLabel: `Eyewear → ${getEyewearFrameMeta(targetFinish).shortLabel}`,
          toFrameFinish: targetFinish,
          fromColorId: outfit.top,
          toColorId: outfit.top,
          reason: `Matches your eyewear metal finish to your ${getMetalMeta(targetMetal).label} hardware (+${evalEwMetal.score - core.score} pts).`,
          projectedScore: evalEwMetal.score,
        });
      }
    }

    // Polarized Mirror Lenses with Formal Suiting -> Swap to Classic Smoke or Warm Brown
    const hasMirrorLensIssue = core.insights.some(
      (i) => i.id === 'eyewear-lens' && i.status === 'warn'
    );
    if (hasMirrorLensIssue && acc.eyewear.style !== 'none') {
      const targetTint: EyewearLensTint =
        acc.eyewear.frameFinish === 'tortoiseshell' ||
        acc.eyewear.frameFinish === 'gold-wire'
          ? 'warm-brown'
          : 'smoke';
      const testClassicLens: OutfitState = {
        ...outfit,
        accessories: {
          ...(outfit.accessories ?? {}),
          eyewear: {
            ...acc.eyewear,
            lensMode: 'sunglasses',
            lensTint: targetTint,
          },
        },
      };
      const evalClassicLens = evaluateCore(testClassicLens);
      if (evalClassicLens.score > core.score) {
        const tintLabel = getEyewearLensTintMeta(targetTint).shortLabel;
        candidates.push({
          slot: 'top',
          swapKind: 'accessory',
          accessoryAction: 'eyewear-classic-lens',
          accessoryLabel: `Lenses → ${tintLabel}`,
          toLensTint: targetTint,
          fromColorId: outfit.top,
          toColorId: outfit.top,
          reason: `Replaces flashy mirror lenses with classic ${tintLabel} lenses that match tailored suiting effortlessly (+${evalClassicLens.score - core.score} pts).`,
          projectedScore: evalClassicLens.score,
        });
      }
    }

    // Socks Quick Swap (Tailoring -> Match Trousers Over-the-Calf; Shorts/Sandals -> No-Show)
    const socksWarnInsight = core.insights.find(
      (i) => i.id === 'socks-rule' && (i.status === 'fail' || i.status === 'warn')
    );
    if (socksWarnInsight) {
      const needsDressMatch = socksWarnInsight.label.includes('Tailoring');
      if (needsDressMatch) {
        const testDressSocks: OutfitState = {
          ...outfit,
          accessories: {
            ...(outfit.accessories ?? {}),
            socks: {
              style: 'over-the-calf',
              color: outfit.bottoms,
              pattern: 'ribbed',
              patternColor: getDefaultSockPatternColor(outfit.bottoms),
            },
          },
        };
        const evalDressSocks = evaluateCore(testDressSocks);
        if (evalDressSocks.score > core.score) {
          candidates.push({
            slot: 'shoes',
            swapKind: 'accessory',
            accessoryAction: 'socks-match-trousers',
            accessoryLabel: `Socks → ${getColor(outfit.bottoms).shortName} Over-the-Calf`,
            fromColorId: acc.socks.color,
            toColorId: outfit.bottoms,
            reason: `Matches Over-the-Calf dress socks to your ${getColor(outfit.bottoms).shortName} trousers for an unbroken tailored leg line (+${evalDressSocks.score - core.score} pts).`,
            projectedScore: evalDressSocks.score,
          });
        }
      } else {
        const testNoShow: OutfitState = {
          ...outfit,
          accessories: {
            ...(outfit.accessories ?? {}),
            socks: {
              ...acc.socks,
              style: 'no-show',
            },
          },
        };
        const evalNoShow = evaluateCore(testNoShow);
        if (evalNoShow.score > core.score) {
          candidates.push({
            slot: 'shoes',
            swapKind: 'accessory',
            accessoryAction: 'socks-no-show',
            accessoryLabel: 'Socks → No-Show',
            fromColorId: acc.socks.color,
            toColorId: acc.socks.color,
            reason: `Switches to clean No-Show socks for natural warm-weather proportion (+${evalNoShow.score - core.score} pts).`,
            projectedScore: evalNoShow.score,
          });
        }
      }
    }

    // Also test simplifying flagged patterned slots back to Solid
    for (const pSlot of core.flaggedPatternSlots) {
      const currentPat = getSlotPattern(outfit, pSlot);
      if (currentPat.type === 'solid') continue;
      const testOutfit: OutfitState = {
        ...outfit,
        patterns: {
          ...(outfit.patterns ?? {}),
          [pSlot]: { type: 'solid', color: currentPat.color },
        },
      };
      const testEval = evaluateCore(testOutfit);
      if (testEval.score - core.score >= 6) {
        const colId = getSlotColorId(outfit, pSlot);
        candidates.push({
          slot: pSlot,
          swapKind: 'pattern',
          fromColorId: colId,
          toColorId: colId,
          fromPattern: currentPat.type,
          toPattern: 'solid',
          reason: `Switching ${SLOT_LABELS[pSlot]} from ${getPatternMeta(currentPat.type).label} to Solid calms the pattern tension immediately (+${testEval.score - core.score} pts).`,
          projectedScore: testEval.score,
        });
      }
    }

    for (const slot of prioritizedSlots) {
      const currentId = getSlotColorId(outfit, slot);
      const currentColor = getColor(currentId);
      const currentSat = classifySaturation(getColorHsl(currentColor));
      const isLoudCurrent = currentSat === 'neon' || currentSat === 'high-sat';
      const mutedAltIds = isLoudCurrent
        ? new Set(findMutedMenswearAlternatives(currentColor, slot, 4).map((c) => c.id))
        : null;

      // Test realistic core swap shades for this slot (fast curated pool + muted hue-matched alts + active outfit leather)
      const dynamicExtraIds = new Set<string>([
        outfit.shoes,
        ...(outfit.hasBelt ? [getSlotColorId(outfit, 'belt')] : []),
      ]);
      const realisticPool = GARMENT_COLORS.filter(
        (c) =>
          c.id !== currentId &&
          ((QUICK_SWAP_CANDIDATE_IDS.has(c.id) && c.commonSlots.includes(slot)) ||
            dynamicExtraIds.has(c.id) ||
            (mutedAltIds !== null && mutedAltIds.has(c.id)))
      );

      let bestForSlot: QuickSwap | null = null;
      let bestRankScore = -1;

      for (const candidateColor of realisticPool) {
        const testOutfit: OutfitState = {
          ...outfit,
          [slot]: candidateColor.id,
        };
        const testEval = evaluateCore(testOutfit);
        const gain = testEval.score - core.score;

        if (gain >= 6) {
          // Prefer true neutral fixes when scores tie; for loud neon colors, prefer hue-matched muted menswear swaps
          const neutralBonus = candidateColor.neutralTier === 'true' ? 4 : 0;
          const mutedHueBonus = mutedAltIds?.has(candidateColor.id) ? 7 : 0;
          const beltShoeMatchBonus =
            (slot === 'belt' && candidateColor.id === outfit.shoes) ||
            (slot === 'shoes' && outfit.hasBelt && candidateColor.id === getSlotColorId(outfit, 'belt'))
              ? 8
              : 0;
          const rankScore = testEval.score + neutralBonus + mutedHueBonus + beltShoeMatchBonus;

          if (!bestForSlot || rankScore > bestRankScore) {
            bestRankScore = rankScore;
            bestForSlot = {
              slot,
              fromColorId: currentId,
              toColorId: candidateColor.id,
              reason: describeSwapReason(slot, currentColor, candidateColor, core, testEval),
              projectedScore: testEval.score,
            };
          }
        }
      }

      if (bestForSlot) {
        candidates.push(bestForSlot);
      }
    }

    // Sort by highest projected score and take top 2 across distinct slots
    candidates.sort((a, b) => b.projectedScore - a.projectedScore);
    const usedSlots = new Set<GarmentSlot>();
    for (const c of candidates) {
      if (!usedSlots.has(c.slot) && swaps.length < 2) {
        swaps.push(c);
        usedSlots.add(c.slot);
      }
    }
  }

  return {
    score: core.score,
    verdict: core.verdict,
    verdictTone: core.verdictTone,
    harmonyType: core.harmonyType,
    summary: core.summary,
    insights: core.insights,
    swaps,
    proportions: core.proportions,
    dominantShare: core.dominantShare,
    personalFit: profile?.enabled ? evaluatePersonalFit(outfit, profile) : undefined,
  };
}

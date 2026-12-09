import {
  GARMENT_COLORS,
  GarmentColor,
  GarmentPatternType,
  GarmentSlot,
  OutfitState,
  PatternSlot,
  SLOT_LABELS,
  findMutedMenswearAlternatives,
  getColor,
  getColorHsl,
  getDefaultBeltColor,
  getDefaultMidColor,
  getSlotColorId,
  getSlotPattern,
  resolveGarmentTypes,
} from '../data/colors';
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
  isLeatherShoeType,
  isShortsType,
  isWarmWeatherShoe,
} from '../data/garments';
import { PatternMeta, getPatternMeta, isPatternSlot } from '../data/patterns';
import {
  getBeltStyleMeta,
  getLeatherFamily,
  getMetalMeta,
  getNeckwearMeta,
  getNeckwearPatternMeta,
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
    | 'tie-darker';
  accessoryLabel?: string;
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
}

interface ActivePiece {
  slot: GarmentSlot;
  color: GarmentColor;
  weight: number;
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

  if (uniqueAccentColors.length === 0) {
    insights.push({
      id: 'neutral-anchor',
      label: 'Neutral Foundation',
      status: 'pass',
      detail:
        'Built entirely on true and wardrobe neutrals—timeless, adaptable, and effortless to wear.',
    });
  } else if (uniqueAccentColors.length === 1) {
    score += 3;
    const accent = uniqueAccentColors[0];
    insights.push({
      id: 'neutral-anchor',
      label: 'Neutral Anchoring',
      status: 'pass',
      detail: `${accent.shortName} acts as a single, clear focal point while neutral pieces keep the silhouette grounded.`,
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
        detail: `${a.shortName} and ${b.shortName} share one hue family, keeping two colored pieces cohesive.`,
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
          ? `${a.shortName} and ${b.shortName} sit opposite on the color wheel, but their extreme saturation turns contrast harsh—mute both tones to make the pairing wearable.`
          : `${a.shortName} and ${b.shortName} sit opposite on the style color wheel for intentional, confident contrast.`,
      });
    } else if (analog) {
      score -= 4;
      insights.push({
        id: 'neutral-anchor',
        label: 'Analogous Pairing',
        status: 'pass',
        detail: `${a.shortName} and ${b.shortName} sit side-by-side on the wheel, blending smoothly when grounded by neutrals.`,
      });
    } else {
      score -= 26;
      accentHarmonyBroken = true;
      accentPieces.forEach((p) => flaggedSlots.add(p.slot));
      insights.push({
        id: 'neutral-anchor',
        label: 'Competing Focal Points',
        status: 'fail',
        detail: `${a.shortName} and ${b.shortName} pull attention in unrelated directions without a clear color-wheel link.`,
      });
    }
  } else {
    // 3+ distinct accent colors
    score -= uniqueAccentColors.length >= 4 ? 48 : 36;
    accentHarmonyBroken = true;
    accentPieces.forEach((p) => flaggedSlots.add(p.slot));
    insights.push({
      id: 'neutral-anchor',
      label: 'Too Many Focal Points',
      status: 'fail',
      detail: `${uniqueAccentColors.length} separate statement colors compete at once—anchor at least 2 slots with neutrals.`,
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
  const majorIds = majorPieces.map((p) => p.color.id);
  const hasMajorNavyBlack = majorIds.includes('navy') && majorIds.includes('black');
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

  // Rule D: Identical Double Denim (Canadian Tuxedo)
  const isDenimColor = (id: string) =>
    id === 'indigo-denim' || id === 'mid-denim' || id === 'light-denim';
  const isDenimOuter =
    jacketColor &&
    (garmentTypes.outerType === 'denim-jacket' || isDenimColor(jacketColor.id));
  const isDenimBottoms =
    garmentTypes.bottomsType === 'jeans' ||
    garmentTypes.bottomsType === 'denim-shorts' ||
    isDenimColor(bottomsColor.id);

  if (
    isDenimOuter &&
    isDenimBottoms &&
    jacketColor &&
    jacketColor.id === bottomsColor.id &&
    isDenimColor(jacketColor.id)
  ) {
    score -= 16;
    hasSpecificClash = true;
    flaggedSlots.add('jacket');
    flaggedSlots.add('bottoms');
    insights.push({
      id: 'double-denim',
      label: 'Identical Denim Wash',
      status: 'warn',
      detail:
        'Matching the exact same denim wash on jacket and bottoms looks uniform-like—create contrast by pairing Light Wash with Charcoal, Olive, or dark Indigo.',
    });
  }

  // Rule E: Identical non-black/non-navy Top + Bottoms (accidental jumpsuit)
  const visibleUpperColor = midColor ?? topColor;
  const visibleUpperSlot: GarmentSlot = midColor ? 'midLayer' : 'top';
  const upperBottomsNearIdentical =
    visibleUpperColor.id === bottomsColor.id ||
    ((visibleUpperColor.isCustom || bottomsColor.isCustom) &&
      colorPerceptualDistance(visibleUpperColor.hex, bottomsColor.hex) <= 22);
  if (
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
  if (midColor && topColor.id === midColor.id && topColor.id !== 'black') {
    score -= 12;
    flaggedSlots.add('top');
    flaggedSlots.add('midLayer');
    insights.push({
      id: 'layer-separation',
      label: 'Flat Layer Separation',
      status: 'warn',
      detail: `Your Base Top and Mid Layer are both ${topColor.shortName}—shift the base lighter (like White or Cream) so the neckline adds crisp depth.`,
    });
  } else if (midColor && jacketColor && midColor.id === jacketColor.id && midColor.id !== 'black') {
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

  if (harshUndertoneClash || hasMuddyPastelEarth) {
    score -= 18;
    warmStrictAccents.forEach((p) => flaggedSlots.add(p.slot));
    coolStrictAccents.forEach((p) => flaggedSlots.add(p.slot));
    insights.push({
      id: 'undertones',
      label: 'Warm vs. Cool Friction',
      status: 'fail',
      detail:
        'Competing warm earthy pigments and cool muted tones create undertone friction—align temperature or swap one piece to a true neutral.',
    });
  } else if (hasStarkBlackOnWarmEarth) {
    score -= 24;
    flaggedSlots.add('shoes');
    insights.push({
      id: 'undertones',
      label: 'Stark Black on Warm Earth',
      status: 'warn',
      detail:
        'Jet Black footwear feels harsh beneath warm earth tones like Khaki or Terracotta—Espresso Brown or Cream harmonizes far better.',
    });
  } else if (warmPieces.length > 0 && coolPieces.length === 0) {
    insights.push({
      id: 'undertones',
      label: 'Warm Undertone Alignment',
      status: 'pass',
      detail:
        'Consistent warm earthy undertones let every garment transition naturally without visual friction.',
    });
  } else if (coolPieces.length > 0 && warmPieces.length === 0) {
    insights.push({
      id: 'undertones',
      label: 'Cool Undertone Alignment',
      status: 'pass',
      detail:
        'Crisp cool undertones keep the entire look sharp, modern, and color-accurate.',
    });
  } else if (warmPieces.length > 0 && coolPieces.length > 0) {
    if (hasComplementaryAccent) {
      insights.push({
        id: 'undertones',
        label: 'Balanced Warm–Cool Contrast',
        status: 'pass',
        detail:
          'Cool wardrobe anchors (like Navy, Indigo, or Charcoal) make warm tones pop cleanly instead of clashing.',
      });
    } else {
      insights.push({
        id: 'undertones',
        label: 'Mixed Undertones (Bridged)',
        status: 'info',
        detail:
          'Mixes warm and cool tones comfortably thanks to neutral anchors bridging the temperature shift.',
      });
    }
  } else {
    insights.push({
      id: 'undertones',
      label: 'Pure Neutral Temperature',
      status: 'pass',
      detail:
        'Achromatic tones stay completely temperature-neutral—relying purely on silhouette and contrast.',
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

    // 6A. Seasonality & Shorts Formality Checks
    if (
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
      ((outerType === 'blazer' && bottomsType === 'wool-trousers') || isTieOrBow)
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
      outerType === 'blazer' &&
      bottomsType === 'wool-trousers'
    ) {
      score -= 12;
      hasFormalityIssue = true;
      insights.push({
        id: 'formality',
        label: 'Hoodie & Suiting Tension',
        status: 'warn',
        detail:
          'A fleece Hoodie under a structured Blazer and pleated Wool Trousers pulls in opposite directions—swap to Jeans/Chinos and Sneakers, or pick a Turtleneck or Mock Neck for tailored warmth.',
      });
    } else if (
      bottomsType === 'wool-trousers' &&
      (outerType === 'denim-jacket' || baseType === 'henley')
    ) {
      score -= 10;
      hasFormalityIssue = true;
      insights.push({
        id: 'formality',
        label: 'Formality Stretch',
        status: 'warn',
        detail:
          'Pleated Wool Trousers lean dressy next to rugged workwear like a Denim Jacket or Henley—Chinos or Jeans keep the vibe more cohesive.',
      });
    }

    // 6B. Collar & Neckline Layering Checks (Turtleneck, Mock Neck, Collared Knit, Vest, Hoodie, 1/4-Zip)
    if (
      (midType === 'turtleneck' || midType === 'mock-neck') &&
      (baseType === 'oxford' || baseType === 'polo' || baseType === 'hawaiian')
    ) {
      score -= 22;
      hasFormalityIssue = true;
      insights.push({
        id: 'neckline',
        label: `Collared Shirt Under ${getMidMeta(midType).shortLabel}`,
        status: 'fail',
        detail: `Layering a collared ${getBaseMeta(baseType).label} underneath a fitted ${getMidMeta(midType).label} creates awkward bulk inside the neck—wear a smooth T-Shirt underneath so the collar sits cleanly.`,
      });
    } else if (
      midType === 'collared-knit' &&
      (baseType === 'oxford' || baseType === 'polo' || baseType === 'hawaiian')
    ) {
      score -= 12;
      hasFormalityIssue = true;
      insights.push({
        id: 'neckline',
        label: 'Double Collar Stack',
        status: 'warn',
        detail: `Stacking a ${getBaseMeta(baseType).shortLabel} collar inside a Collared Knit creates competing collars—pair a Collared Knit over a clean crewneck T-Shirt instead.`,
      });
    } else if (
      midType === 'hoodie' &&
      (baseType === 'oxford' || baseType === 'polo' || baseType === 'hawaiian')
    ) {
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
      (outerType === 'blazer' && bottomsType === 'wool-trousers') ||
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
    outerType === 'blazer'
  ) {
    score -= 8;
    insights.push({
      id: 'belt-formality',
      label: 'Casual Belt with Formal Suiting',
      status: 'warn',
      detail:
        'A braided belt reads relaxed against Dress Shoes and a Blazer—upgrade to a Leather Dress Belt.',
    });
  } else if (
    accessories.watch.type === 'field-canvas' &&
    shoesType === 'dress-shoes' &&
    outerType === 'blazer'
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

    // Formality Check: Tie requires collared dress/oxford shirt & real trousers/chinos/jeans
    if (
      baseType === 'tshirt' ||
      baseType === 'polo' ||
      baseType === 'henley' ||
      baseType === 'hawaiian' ||
      hasShorts
    ) {
      score -= 22;
      hasAccessoryIssue = true;
      insights.push({
        id: 'tie-formality',
        label: 'Tie Formality Clash',
        status: 'fail',
        detail: `A ${neckMeta.label} needs a collared button-down (Oxford) and trousers—pairing one with ${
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
        detail: `A ${neckMeta.label} cannot sit cleanly under a ${getMidMeta(midType).label}—switch to an open Cardigan, Sweater Vest, Crewneck, or remove the tie.`,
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
        detail: `A formal ${neckMeta.label} sits uneasily with a ${getOuterMeta(outerType).shortLabel} and Sneakers—try a textured Knit Tie or switch to a Blazer and Loafers.`,
      });
    }

    // Darker-Than-Shirt Check
    if (neckColor.value > topColor.value + 10) {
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
      baseType === 'oxford' &&
      !hasShorts &&
      !incompatibleMidForTie
    ) {
      insights.push({
        id: 'tie-contrast',
        label: 'Tie Value & Collar Framing',
        status: 'pass',
        detail: `Your darker ${neckColor.shortName} ${neckMeta.shortLabel.toLowerCase()} grounds cleanly against your lighter ${topColor.shortName} Oxford shirt.`,
      });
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

    if (outerType !== 'blazer') {
      score -= 6;
      insights.push({
        id: 'pocket-square',
        label: 'Pocket Square Needs a Blazer',
        status: 'info',
        detail:
          'Pocket squares sit inside a tailored breast welt pocket—select Blazer in Outer Layer to display it properly.',
      });
    } else if (
      isTieOrBow &&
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
    outerType === 'blazer' &&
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

  if (score >= 85) {
    verdictTone = 'great';
    if (isTonalChromatic || isAllAchromatic) {
      verdict = 'Tonal & Refined';
      summary =
        'Cohesive color values and calm neutrality give this outfit an intentional, editorial finish.';
    } else if (hasComplementaryAccent) {
      verdict = 'Bold Contrast';
      summary =
        'Muted color-wheel opposites create natural energy while neutral anchors keep everything wearable.';
    } else {
      verdict = 'Clean & Balanced';
      summary =
        'Strong neutral grounding, clean proportions, and compatible undertones make this combo effortless.';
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

export function analyzeOutfit(outfit: OutfitState): MatchAnalysis {
  const core = evaluateCore(outfit);
  const swaps: QuickSwap[] = [];

  // Suggest 1–2 quick swaps whenever score < 88, any warn/fail exists, or metals are mixed
  const hasIssue = core.insights.some(
    (i) =>
      i.status === 'fail' ||
      i.status === 'warn' ||
      (i.id === 'metal-rule' && i.status === 'info')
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

      // Test realistic colors for this slot (plus muted hue-matched alternatives for neon custom colors)
      const realisticPool = GARMENT_COLORS.filter(
        (c) =>
          c.id !== currentId &&
          (c.commonSlots.includes(slot) || (mutedAltIds !== null && mutedAltIds.has(c.id)))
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
  };
}

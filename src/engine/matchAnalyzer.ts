import {
  GARMENT_COLORS,
  GarmentColor,
  GarmentPatternType,
  GarmentSlot,
  OutfitState,
  PatternSlot,
  SLOT_LABELS,
  getColor,
  getDefaultBeltColor,
  getDefaultMidColor,
  getSlotColorId,
  getSlotPattern,
  resolveGarmentTypes,
} from '../data/colors';
import {
  getBaseMeta,
  getBottomsMeta,
  getMidMeta,
  getOuterMeta,
  getShoesMeta,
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
  if (pair === 'purple+yellow-ochre') return true;
  // Classic menswear warm camel / mustard against cool blue/indigo
  if ((f1 === 'blue' && (b.id === 'camel' || f2 === 'yellow-ochre')) ||
      (f2 === 'blue' && (a.id === 'camel' || f1 === 'yellow-ochre'))) {
    return true;
  }
  return false;
}

function isAnalogousPair(a: GarmentColor, b: GarmentColor): boolean {
  if (a.id === b.id) return false;
  if (a.hueFamily === 'achromatic' || b.hueFamily === 'achromatic') return false;
  if (a.hueFamily === b.hueFamily) return false;
  const pair = [a.hueFamily, b.hueFamily].sort().join('+');
  const analogousPairs = new Set([
    'blue+green', // Navy + Forest Green / Olive
    'brown-tan+orange-rust', // Camel/Espresso + Terracotta/Cognac
    'brown-tan+yellow-ochre', // Camel/Khaki + Mustard
    'orange-rust+yellow-ochre', // Terracotta + Mustard
    'brown-tan+green', // Olive/Forest + Khaki/Camel/Espresso
    'purple+red-burgundy', // Plum + Burgundy
    'pink+red-burgundy', // Dusty Rose + Burgundy
    'blue+purple', // Navy/Slate + Plum
  ]);
  if (analogousPairs.has(pair)) return true;

  // Heritage earth classic: Forest Green / Olive paired with Cognac leather
  if (
    (a.id === 'cognac' && (b.id === 'forest-green' || b.id === 'olive')) ||
    (b.id === 'cognac' && (a.id === 'forest-green' || a.id === 'olive'))
  ) {
    return true;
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

  // Check color families
  const chromaticColors = colors.filter((c) => c.hueFamily !== 'achromatic');
  const chromaticFamilies = new Set(chromaticColors.map((c) => c.hueFamily));
  const isAllAchromatic = chromaticColors.length === 0;
  const isAllBlack = colors.every((c) => c.id === 'black');
  const isTonalChromatic =
    chromaticColors.length >= 2 &&
    chromaticFamilies.size === 1 &&
    colors.every(
      (c) =>
        c.hueFamily === chromaticColors[0].hueFamily ||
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
    const sameFamily = a.hueFamily === b.hueFamily;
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
      // Complementary accents work best when not fighting with too many other loud pieces
      score -= 4;
      insights.push({
        id: 'neutral-anchor',
        label: 'Muted Complementary Tension',
        status: 'pass',
        detail: `${a.shortName} and ${b.shortName} sit opposite on the style color wheel for intentional, confident contrast.`,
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
    (shoesColor.id === 'cognac' || shoesColor.id === 'terracotta');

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
        'Bright Cognac or Terracotta shoes create a harsh warm-vs-stark break below Jet Black trousers; try Black, White, or Charcoal footwear.',
    });
  }

  // Rule D: Identical Double Denim (Canadian Tuxedo)
  const isDenimOuter =
    jacketColor &&
    (garmentTypes.outerType === 'denim-jacket' ||
      jacketColor.id === 'indigo-denim' ||
      jacketColor.id === 'light-denim');
  const isDenimBottoms =
    garmentTypes.bottomsType === 'jeans' ||
    bottomsColor.id === 'indigo-denim' ||
    bottomsColor.id === 'light-denim';

  if (
    isDenimOuter &&
    isDenimBottoms &&
    jacketColor &&
    jacketColor.id === bottomsColor.id &&
    (jacketColor.id === 'indigo-denim' || jacketColor.id === 'light-denim')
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
        'Matching the exact same denim wash on jacket and pants looks uniform-like—create contrast by pairing Light Wash with Charcoal, Olive, or dark Indigo.',
    });
  }

  // Rule E: Identical non-black/non-navy Top + Bottoms (accidental jumpsuit)
  const visibleUpperColor = midColor ?? topColor;
  const visibleUpperSlot: GarmentSlot = midColor ? 'midLayer' : 'top';
  if (
    visibleUpperColor.id === bottomsColor.id &&
    visibleUpperColor.id !== 'black' &&
    visibleUpperColor.id !== 'navy' &&
    visibleUpperColor.id !== 'white' &&
    visibleUpperColor.id !== 'cream'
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
  if (
    shoesColor.neutralTier === 'accent' &&
    shoesColor.id !== 'cognac' &&
    shoesColor.id !== 'burgundy' &&
    shoesColor.id !== 'forest-green'
  ) {
    // Mustard, Terracotta, Dusty Rose, Sky Blue, Plum, Slate, Sage shoes are harder to pull off
    if (uniqueAccentColors.length >= 2 || bottomsColor.undertone !== shoesColor.undertone) {
      score -= 10;
      flaggedSlots.add('shoes');
    }
  }

  // Rule G: The Leather Rule (Shoes + Leather Belt + Leather Watch Strap)
  const isLeatherShoe =
    garmentTypes.shoesType !== 'sneakers' &&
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
    (accessories.beltStyle === 'braided' || garmentTypes.shoesType === 'sneakers')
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

  // Specific muddy mixes: Cool pastel/jewel (Dusty Rose, Plum) directly against warm Mustard, Terracotta, or Khaki
  const hasMuddyPastelEarth =
    pieces.some((p) => p.color.id === 'dusty-rose' || p.color.id === 'plum') &&
    pieces.some(
      (p) =>
        p.color.id === 'mustard' ||
        p.color.id === 'terracotta' ||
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
  // 6. FORMALITY & LAYERING COHERENCE
  // -------------------------------------------------------
  const { outerType, midType, baseType, bottomsType, shoesType } = garmentTypes;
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

    // Seasonal / Shorts clashes
    if (
      bottomsType === 'shorts' &&
      (outerType === 'overcoat' ||
        outerType === 'blazer' ||
        shoesType === 'chelsea-boots' ||
        shoesType === 'dress-shoes' ||
        (outerType !== 'none' && midType !== 'none'))
    ) {
      score -= 22;
      hasFormalityIssue = true;
      insights.push({
        id: 'formality',
        label: 'Season & Formality Clash',
        status: 'fail',
        detail:
          'Shorts clash sharply with formal tailoring, winter coats, boots, or heavy 3-layer stacks—swap to Chinos or Jeans, or simplify to a light top and Sneakers/Loafers.',
      });
    } else if (
      outerType === 'blazer' &&
      (baseType === 'henley' || bottomsType === 'shorts')
    ) {
      score -= 14;
      hasFormalityIssue = true;
      insights.push({
        id: 'formality',
        label: 'Blazer Formality Mismatch',
        status: 'warn',
        detail:
          'A structured Blazer feels discordant paired with a rugged Henley—use an Oxford, Polo, or clean T-Shirt for effortless smart casual.',
      });
    } else if (
      shoesType === 'dress-shoes' &&
      (outerType === 'bomber' ||
        outerType === 'denim-jacket' ||
        baseType === 'henley' ||
        (baseType === 'tshirt' && outerType === 'none' && midType === 'none'))
    ) {
      score -= 16;
      hasFormalityIssue = true;
      insights.push({
        id: 'formality',
        label: 'Dress Shoe Formality Clash',
        status: 'fail',
        detail:
          'Formal Dress Shoes feel overly sharp next to casual pieces like a Bomber, Denim Jacket, or solo T-Shirt—swap to Sneakers, Loafers, or Chelsea Boots.',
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

    // Collar & Neckline Layering check
    if (
      midType === 'quarter-zip' &&
      (baseType === 'polo' || baseType === 'henley')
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
      (p) => p.type === 'plaid' || p.type === 'horizontal-stripes'
    );
    const formalPattern = patternedPieces.find(
      (p) => p.type === 'herringbone' || p.type === 'vertical-stripes'
    );

    const isFormalContext =
      shoesType === 'dress-shoes' ||
      (outerType === 'blazer' && bottomsType === 'wool-trousers');

    if (casualPattern && isFormalContext) {
      score -= 20;
      hasPatternClash = true;
      flaggedPatternSlots.add(casualPattern.slot);
      insights.push({
        id: 'pattern-formality',
        label: 'Pattern Formality Clash',
        status: 'warn',
        detail: `${casualPattern.meta.label} leans distinctly casual next to formal tailoring or Dress Shoes—switch to fine Vertical Stripes, Herringbone, or Solid, or dress down footwear to Boots/Loafers.`,
      });
    } else if (formalPattern && bottomsType === 'shorts') {
      score -= 10;
      flaggedPatternSlots.add(formalPattern.slot);
      insights.push({
        id: 'pattern-formality',
        label: 'Tailored Pattern on Casual Shorts',
        status: 'warn',
        detail: `${formalPattern.meta.label} reads dressy beside casual Shorts—keep patterns relaxed (like Breton stripes or solid twill) for warm-weather shorts.`,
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
  if (
    accessories.beltStyle === 'dress-leather' &&
    bottomsType === 'shorts'
  ) {
    score -= 10;
    hasAccessoryIssue = true;
    insights.push({
      id: 'belt-formality',
      label: 'Dress Belt on Casual Shorts',
      status: 'warn',
      detail:
        'A slim dress leather belt feels overly formal on Shorts—switch to a Braided or Casual Leather belt.',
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
  const neckType = accessories.neckwear.type;
  const isTieOrBow =
    neckType === 'necktie' || neckType === 'knit-tie' || neckType === 'bow-tie';
  const neckColor = getColor(accessories.neckwear.color);
  const neckMeta = getNeckwearMeta(neckType);
  const neckPatMeta = getNeckwearPatternMeta(accessories.neckwear.pattern);

  if (isTieOrBow) {
    // Formality Check: Tie requires collared dress/oxford shirt & real trousers/chinos/jeans (never T-shirt, Polo, Henley, Shorts)
    if (
      baseType === 'tshirt' ||
      baseType === 'polo' ||
      baseType === 'henley' ||
      bottomsType === 'shorts'
    ) {
      score -= 22;
      hasAccessoryIssue = true;
      insights.push({
        id: 'tie-formality',
        label: 'Tie Formality Clash',
        status: 'fail',
        detail: `A ${neckMeta.label} needs a collared button-down (Oxford) and trousers—pairing one with a ${
          bottomsType === 'shorts' ? 'Shorts silhouette' : getBaseMeta(baseType).label
        } breaks menswear structure.`,
      });
    } else if (
      (neckType === 'necktie' || neckType === 'bow-tie') &&
      (outerType === 'bomber' || outerType === 'denim-jacket') &&
      shoesType === 'sneakers'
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
      bottomsType !== 'shorts'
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
  if (isAllBlack) {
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
      hasSpecificClash || hasPatternClash || hasAccessoryIssue
        ? 'Mostly cohesive, though one subtle pairing tension could be polished with a quick swap.'
        : 'Wearable and well-grounded with room to sharpen contrast or unify undertones even further.';
  } else if (score >= 52) {
    verdictTone = 'caution';
    verdict = 'Needs Balance';
    summary =
      hasAccessoryIssue
        ? 'An accessory clash (leather, tie formality, or pocket square duplication) pulls the look off balance—one quick tweak fixes it.'
        : hasPatternClash
        ? 'Competing pattern scales or pattern overload soften the look—grounding one slot in a solid will lock it in.'
        : 'A few competing values or undertone mismatches soften the look—one targeted swap will lock it in.';
  } else {
    verdictTone = 'clash';
    verdict = 'Clashing / Too Busy';
    summary =
      hasPatternClash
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

      // Test realistic colors for this slot
      const realisticPool = GARMENT_COLORS.filter(
        (c) => c.id !== currentId && c.commonSlots.includes(slot)
      );

      let bestForSlot: QuickSwap | null = null;

      for (const candidateColor of realisticPool) {
        const testOutfit: OutfitState = {
          ...outfit,
          [slot]: candidateColor.id,
        };
        const testEval = evaluateCore(testOutfit);
        const gain = testEval.score - core.score;

        if (gain >= 6) {
          // Prefer true neutral fixes when scores tie; for belt/shoe leather fixes, strongly prefer matching the shoe/belt leather
          const neutralBonus = candidateColor.neutralTier === 'true' ? 4 : 0;
          const beltShoeMatchBonus =
            (slot === 'belt' && candidateColor.id === outfit.shoes) ||
            (slot === 'shoes' && outfit.hasBelt && candidateColor.id === getSlotColorId(outfit, 'belt'))
              ? 8
              : 0;
          const rankScore = testEval.score + neutralBonus + beltShoeMatchBonus;

          const currentBestRank = bestForSlot
            ? bestForSlot.projectedScore +
              (getColor(bestForSlot.toColorId).neutralTier === 'true' ? 4 : 0) +
              ((slot === 'belt' && bestForSlot.toColorId === outfit.shoes) ||
              (slot === 'shoes' && outfit.hasBelt && bestForSlot.toColorId === getSlotColorId(outfit, 'belt'))
                ? 8
                : 0)
            : -1;

          if (!bestForSlot || rankScore > currentBestRank) {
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

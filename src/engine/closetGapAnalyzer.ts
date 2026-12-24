import { ClosetItem } from '../data/closet';
import {
  FabricType,
  GarmentFitType,
  TrouserBreakType,
  getColor,
} from '../data/colors';
import {
  BaseGarmentType,
  BottomsGarmentType,
  MidGarmentType,
  OuterGarmentType,
  ShoesGarmentType,
  getBaseMeta,
  getBottomsMeta,
  getMidMeta,
  getOuterMeta,
  getShoesMeta,
  isShortsType,
} from '../data/garments';

export type CoreGapSlot = 'jacket' | 'top' | 'midLayer' | 'bottoms' | 'shoes';

export interface CategoryCoverage {
  slot: CoreGapSlot;
  label: string;
  shortLabel: string;
  count: number;
  targetCount: number;
  status: 'missing' | 'starter' | 'solid';
}

export interface GapRecommendation {
  id: string;
  slot: CoreGapSlot;
  categoryLabel: string;
  title: string;
  subtitle: string;
  priorityBadge: 'Essential Gap' | 'High Leverage' | 'Versatility Boost';
  whyItMatters: string;
  pairedCount: number;
  previewItem: Omit<ClosetItem, 'id' | 'createdAt'>;
  recommendedBreak?: TrouserBreakType;
}

export interface ClosetGapReport {
  totalOwnedCore: number;
  foundationScore: number; // 0-100
  categories: CategoryCoverage[];
  recommendations: GapRecommendation[];
  summaryHeadline: string;
  summaryNote: string;
}

interface StapleBlueprint {
  id: string;
  slot: CoreGapSlot;
  categoryLabel: string;
  title: string;
  subtitle: string;
  garmentType: string;
  color: string;
  fabric: FabricType;
  fit?: GarmentFitType;
  recommendedBreak?: TrouserBreakType;
  foundationPriority: number;
  formality: number;
  fallbackReason: string;
  impactSuffix: string;
  isSatisfiedBy: (item: ClosetItem) => boolean;
}

function getItemFormality(item: ClosetItem): number {
  switch (item.slot) {
    case 'jacket':
      return getOuterMeta(item.garmentType as OuterGarmentType).formality;
    case 'midLayer':
      return getMidMeta(item.garmentType as MidGarmentType).formality;
    case 'top':
      return getBaseMeta(item.garmentType as BaseGarmentType).formality;
    case 'bottoms':
      return getBottomsMeta(item.garmentType as BottomsGarmentType).formality;
    case 'shoes':
      return getShoesMeta(item.garmentType as ShoesGarmentType).formality;
    default:
      return 3;
  }
}

function arePiecesCompatible(
  staple: StapleBlueprint,
  owned: ClosetItem
): boolean {
  if (owned.slot === staple.slot) return false;
  if (
    owned.slot !== 'jacket' &&
    owned.slot !== 'top' &&
    owned.slot !== 'midLayer' &&
    owned.slot !== 'bottoms' &&
    owned.slot !== 'shoes'
  ) {
    return false;
  }

  // Formality bridge check
  const ownedFormality = getItemFormality(owned);
  if (Math.abs(staple.formality - ownedFormality) > 2.2) return false;

  // Shorts don't pair with tailored blazers or dress shoes/boots
  if (
    owned.slot === 'bottoms' &&
    isShortsType(owned.garmentType as BottomsGarmentType) &&
    (staple.garmentType === 'blazer' ||
      staple.garmentType === 'chelsea-boots' ||
      staple.garmentType === 'dress-shoes' ||
      staple.garmentType === 'overcoat')
  ) {
    return false;
  }

  const stapleCol = getColor(staple.color);
  const ownedCol = getColor(owned.color);

  // Neutral staples pair with almost everything; guard against dark-brown + pitch-black shoes/trousers
  if (
    (staple.slot === 'shoes' || owned.slot === 'shoes') &&
    ((stapleCol.hueFamily === 'brown-tan' && ownedCol.id === 'black') ||
      (ownedCol.hueFamily === 'brown-tan' && stapleCol.id === 'black'))
  ) {
    return false;
  }

  // Same-color denim-on-denim identical tone check
  if (
    staple.garmentType === 'jeans' &&
    owned.garmentType === 'denim-jacket' &&
    stapleCol.id === ownedCol.id
  ) {
    return false;
  }

  return true;
}

const CORE_STAPLE_CATALOG: StapleBlueprint[] = [
  {
    id: 'white-oxford',
    slot: 'top',
    categoryLabel: 'Base Tops',
    title: 'Crisp White Oxford Button-Down',
    subtitle: 'Cotton OCBD · Smart-Casual & Tailored Backbone',
    garmentType: 'oxford',
    color: 'white',
    fabric: 'cotton',
    fit: 'regular',
    foundationPriority: 98,
    formality: 3.4,
    fallbackReason:
      'The single most versatile men’s shirt — works untucked with denim, tucked with chinos, or layered under sweaters and blazers.',
    impactSuffix: 'bridges casual denim and tailored layers effortlessly.',
    isSatisfiedBy: (item) => {
      if (item.slot !== 'top') return false;
      const c = getColor(item.color);
      return (
        (item.garmentType === 'oxford' || item.garmentType === 'dress-shirt') &&
        c.value >= 78 &&
        (c.hueFamily === 'achromatic' || c.fashionFamily === 'whites')
      );
    },
  },
  {
    id: 'indigo-denim',
    slot: 'bottoms',
    categoryLabel: 'Bottoms',
    title: 'Dark Raw Indigo Jeans',
    subtitle: 'Straight/Regular Denim · Year-Round Anchor',
    garmentType: 'jeans',
    color: 'indigo-denim',
    fabric: 'denim',
    fit: 'regular',
    recommendedBreak: 'quarter',
    foundationPriority: 97,
    formality: 2.3,
    fallbackReason:
      'Clean dark indigo denim acts like a neutral anchor — dresses down a blazer and elevates everyday tees and knitwear.',
    impactSuffix: 'anchors casual tees, knits, and structured jackets alike.',
    isSatisfiedBy: (item) => {
      if (item.slot !== 'bottoms' || item.garmentType !== 'jeans') return false;
      const c = getColor(item.color);
      return (
        (c.hueFamily === 'blue' || Boolean(c.isDenim)) &&
        c.value <= 42
      );
    },
  },
  {
    id: 'stone-chinos',
    slot: 'bottoms',
    categoryLabel: 'Bottoms',
    title: 'Stone / Khaki Cotton Chinos',
    subtitle: 'Straight Twill · Crisp Light-Neutral Balance',
    garmentType: 'chinos',
    color: 'stone',
    fabric: 'cotton',
    fit: 'regular',
    recommendedBreak: 'quarter',
    foundationPriority: 95,
    formality: 3.1,
    fallbackReason:
      'Light stone chinos unlock high-contrast smart-casual looks with navy, olive, charcoal, and earth-tone tops.',
    impactSuffix: 'gives dark jackets and rich tops crisp lower-half contrast.',
    isSatisfiedBy: (item) => {
      if (item.slot !== 'bottoms' || item.garmentType !== 'chinos') return false;
      const c = getColor(item.color);
      return (
        c.value >= 48 &&
        (c.fashionFamily === 'beiges-tans' ||
          c.fashionFamily === 'whites' ||
          c.hueFamily === 'brown-tan' ||
          c.hueFamily === 'achromatic')
      );
    },
  },
  {
    id: 'navy-blazer',
    slot: 'jacket',
    categoryLabel: 'Outerwear',
    title: 'Navy Unstructured Blazer',
    subtitle: 'Wool / Hopsack · Instant Tailored Upgrade',
    garmentType: 'blazer',
    color: 'navy',
    fabric: 'wool-tweed',
    fit: 'regular',
    foundationPriority: 96,
    formality: 4.1,
    fallbackReason:
      'An unstructured navy blazer is the fastest multiplier in menswear — instantly sharpens tees, OCBDs, chinos, and dark jeans.',
    impactSuffix: 'instantly turns everyday basics into date-night or smart-casual outfits.',
    isSatisfiedBy: (item) => {
      if (item.slot !== 'jacket') return false;
      const c = getColor(item.color);
      return (
        (item.garmentType === 'blazer' || item.garmentType === 'suit-jacket') &&
        c.value <= 38 &&
        (c.hueFamily === 'blue' || c.hueFamily === 'achromatic')
      );
    },
  },
  {
    id: 'white-sneakers',
    slot: 'shoes',
    categoryLabel: 'Footwear',
    title: 'Minimalist White Leather Sneakers',
    subtitle: 'Smooth Leather · Clean Modern Casual Base',
    garmentType: 'sneakers',
    color: 'white',
    fabric: 'smooth-leather',
    foundationPriority: 94,
    formality: 2.4,
    fallbackReason:
      'Low-profile white leather sneakers work seamlessly with dark denim, chinos, shorts, and even casual tailored separates.',
    impactSuffix: 'keeps casual and smart-casual silhouettes clean and effortless.',
    isSatisfiedBy: (item) => {
      if (item.slot !== 'shoes') return false;
      const c = getColor(item.color);
      return item.garmentType === 'sneakers' && c.value >= 78;
    },
  },
  {
    id: 'espresso-loafers',
    slot: 'shoes',
    categoryLabel: 'Footwear',
    title: 'Espresso Brown Suede Loafers',
    subtitle: 'Suede · Smart-Casual & Date-Night Bridge',
    garmentType: 'loafers',
    color: 'chocolate',
    fabric: 'suede',
    foundationPriority: 92,
    formality: 3.5,
    fallbackReason:
      'Dark brown loafers bridge the gap between sneakers and oxfords — flattering denim, chinos, and wool trousers equally well.',
    impactSuffix: 'elevates chinos, denim, and tailoring without feeling stiff.',
    isSatisfiedBy: (item) => {
      if (item.slot !== 'shoes') return false;
      const c = getColor(item.color);
      return (
        (item.garmentType === 'loafers' ||
          item.garmentType === 'dress-shoes' ||
          item.garmentType === 'derbies') &&
        (c.hueFamily === 'brown-tan' || c.id === 'oxblood' || c.id === 'burgundy')
      );
    },
  },
  {
    id: 'oatmeal-crewneck',
    slot: 'midLayer',
    categoryLabel: 'Mid Layers',
    title: 'Oatmeal Merino Crewneck Sweater',
    subtitle: 'Fine Knit · 3-Layer Formula & Cool-Weather Texture',
    garmentType: 'crewneck',
    color: 'oatmeal',
    fabric: 'knit',
    fit: 'regular',
    foundationPriority: 88,
    formality: 3.1,
    fallbackReason:
      'A neutral merino knit adds tactile warmth over tees or collared shirts and layers cleanly beneath blazers and overshirts.',
    impactSuffix: 'adds rich knit texture and unlocks 3-layer cool-weather formulas.',
    isSatisfiedBy: (item) => {
      if (item.slot !== 'midLayer') return false;
      const c = getColor(item.color);
      return (
        (item.garmentType === 'crewneck' ||
          item.garmentType === 'quarter-zip' ||
          item.garmentType === 'cardigan' ||
          item.garmentType === 'vneck') &&
        c.neutralTier !== 'accent'
      );
    },
  },
  {
    id: 'olive-overshirt',
    slot: 'jacket',
    categoryLabel: 'Outerwear',
    title: 'Olive Twill Overshirt',
    subtitle: 'Cotton Twill · Everyday Casual Third Piece',
    garmentType: 'overshirt',
    color: 'olive',
    fabric: 'cotton',
    fit: 'regular',
    foundationPriority: 86,
    formality: 2.6,
    fallbackReason:
      'Olive works as a rich earth neutral — an overshirt gives casual tees and denim instant structure when a blazer feels too dressy.',
    impactSuffix: 'adds structured casual layering without blazer formality.',
    isSatisfiedBy: (item) => {
      if (item.slot !== 'jacket') return false;
      return (
        item.garmentType === 'overshirt' ||
        item.garmentType === 'bomber' ||
        item.garmentType === 'denim-jacket'
      );
    },
  },
  {
    id: 'charcoal-wool-trousers',
    slot: 'bottoms',
    categoryLabel: 'Bottoms',
    title: 'Charcoal Wool Dress Trousers',
    subtitle: 'Tailored Wool · Business & Evening Foundation',
    garmentType: 'wool-trousers',
    color: 'charcoal',
    fabric: 'wool-tweed',
    fit: 'regular',
    recommendedBreak: 'quarter',
    foundationPriority: 85,
    formality: 4.3,
    fallbackReason:
      'Charcoal trousers pair cleanly with navy blazers, knits, and virtually any shirt color for office or evening polish.',
    impactSuffix: 'unlocks sharp business-casual and evening tailoring combinations.',
    isSatisfiedBy: (item) => {
      if (item.slot !== 'bottoms') return false;
      const c = getColor(item.color);
      return (
        (item.garmentType === 'wool-trousers' ||
          item.garmentType === 'flat-front-dress' ||
          item.garmentType === 'pleated-dress' ||
          item.garmentType === 'suit-trousers') &&
        c.value <= 48
      );
    },
  },
  {
    id: 'sky-blue-oxford',
    slot: 'top',
    categoryLabel: 'Base Tops',
    title: 'Sky Blue Oxford Button-Down',
    subtitle: 'Cotton OCBD · Soft Face-Framing Classic',
    garmentType: 'oxford',
    color: 'sky-blue',
    fabric: 'cotton',
    fit: 'regular',
    foundationPriority: 83,
    formality: 3.3,
    fallbackReason:
      'Light blue softens high contrast compared to stark white and flatters navy, charcoal, olive, camel, and stone.',
    impactSuffix: 'adds a softer, flattering alternative to crisp white.',
    isSatisfiedBy: (item) => {
      if (item.slot !== 'top') return false;
      const c = getColor(item.color);
      return (
        (item.garmentType === 'oxford' || item.garmentType === 'dress-shirt') &&
        c.hueFamily === 'blue' &&
        c.value >= 55
      );
    },
  },
  {
    id: 'white-crew-tee',
    slot: 'top',
    categoryLabel: 'Base Tops',
    title: 'Heavyweight White / Cream Tee',
    subtitle: 'Structured Cotton · Clean Casual Layer Base',
    garmentType: 'tshirt',
    color: 'cream',
    fabric: 'cotton',
    fit: 'regular',
    foundationPriority: 82,
    formality: 1.9,
    fallbackReason:
      'A crisp midweight white or cream tee frames the neckline under overshirts, denim jackets, bombers, and knits.',
    impactSuffix: 'provides an effortless, clean base under casual outerwear.',
    isSatisfiedBy: (item) => {
      if (item.slot !== 'top') return false;
      const c = getColor(item.color);
      return (
        (item.garmentType === 'tshirt' || item.garmentType === 'henley') &&
        c.neutralTier !== 'accent'
      );
    },
  },
  {
    id: 'brown-chelsea-boots',
    slot: 'shoes',
    categoryLabel: 'Footwear',
    title: 'Dark Brown Chelsea Boots',
    subtitle: 'Smooth Leather · Sleek Fall/Winter Silhouette',
    garmentType: 'chelsea-boots',
    color: 'chocolate',
    fabric: 'smooth-leather',
    foundationPriority: 80,
    formality: 3.6,
    fallbackReason:
      'Sleek dark brown Chelsea boots lengthen the leg line with jeans, chinos, and tailored trousers from autumn through spring.',
    impactSuffix: 'rounds out cool-weather outfits with a sharp, elongated silhouette.',
    isSatisfiedBy: (item) => {
      if (item.slot !== 'shoes') return false;
      return (
        item.garmentType === 'chelsea-boots' ||
        item.garmentType === 'chukka-boots' ||
        item.garmentType === 'dress-boots'
      );
    },
  },
];

function pluralizeSlot(slot: CoreGapSlot, count: number): string {
  const singular: Record<CoreGapSlot, string> = {
    jacket: 'outer layer',
    midLayer: 'mid layer',
    top: 'top',
    bottoms: 'pair of bottoms',
    shoes: 'pair of shoes',
  };
  const plural: Record<CoreGapSlot, string> = {
    jacket: 'outer layers',
    midLayer: 'mid layers',
    top: 'tops',
    bottoms: 'trousers/bottoms',
    shoes: 'footwear pairs',
  };
  return `${count} ${count === 1 ? singular[slot] : plural[slot]}`;
}

function buildPairingExplanation(
  staple: StapleBlueprint,
  ownedCore: ClosetItem[]
): { whyItMatters: string; pairedCount: number } {
  const countsBySlot: Record<CoreGapSlot, number> = {
    jacket: 0,
    top: 0,
    midLayer: 0,
    bottoms: 0,
    shoes: 0,
  };

  let pairedCount = 0;
  for (const item of ownedCore) {
    if (arePiecesCompatible(staple, item)) {
      const s = item.slot as CoreGapSlot;
      countsBySlot[s] += 1;
      pairedCount += 1;
    }
  }

  if (pairedCount === 0) {
    return {
      whyItMatters: staple.fallbackReason,
      pairedCount: 0,
    };
  }

  // Pick the top 2 highest-count compatible slots to cite concisely
  const orderedSlots = (['top', 'bottoms', 'jacket', 'midLayer', 'shoes'] as CoreGapSlot[])
    .filter((s) => s !== staple.slot && countsBySlot[s] > 0)
    .sort((a, b) => countsBySlot[b] - countsBySlot[a]);

  const cited = orderedSlots.slice(0, 2).map((s) => pluralizeSlot(s, countsBySlot[s]));
  const pairText =
    cited.length === 2 ? `${cited[0]} and ${cited[1]}` : cited[0];

  return {
    whyItMatters: `Pairs with ${pairText} you already own — ${staple.impactSuffix}`,
    pairedCount,
  };
}

export function analyzeClosetGaps(items: ClosetItem[]): ClosetGapReport {
  const coreSlots: {
    slot: CoreGapSlot;
    label: string;
    shortLabel: string;
    targetCount: number;
  }[] = [
    { slot: 'jacket', label: 'Outerwear', shortLabel: 'Outer', targetCount: 2 },
    { slot: 'top', label: 'Base Tops', shortLabel: 'Tops', targetCount: 3 },
    { slot: 'midLayer', label: 'Mid Layers', shortLabel: 'Mid', targetCount: 1 },
    { slot: 'bottoms', label: 'Bottoms', shortLabel: 'Bottoms', targetCount: 2 },
    { slot: 'shoes', label: 'Footwear', shortLabel: 'Shoes', targetCount: 2 },
  ];

  const ownedCore = items.filter((i) =>
    ['jacket', 'top', 'midLayer', 'bottoms', 'shoes'].includes(i.slot)
  );

  const categories: CategoryCoverage[] = coreSlots.map((meta) => {
    const count = ownedCore.filter((i) => i.slot === meta.slot).length;
    const status: CategoryCoverage['status'] =
      count === 0 ? 'missing' : count < meta.targetCount ? 'starter' : 'solid';
    return {
      slot: meta.slot,
      label: meta.label,
      shortLabel: meta.shortLabel,
      count,
      targetCount: meta.targetCount,
      status,
    };
  });

  const coverageMap = new Map<CoreGapSlot, CategoryCoverage>(
    categories.map((c) => [c.slot, c])
  );

  // Foundation score: 60% from category coverage + 40% from core staple satisfaction
  const catRatio =
    categories.reduce(
      (sum, c) => sum + Math.min(1, c.count / c.targetCount),
      0
    ) / categories.length;

  const missingStaples: StapleBlueprint[] = [];
  let satisfiedCount = 0;
  for (const staple of CORE_STAPLE_CATALOG) {
    if (ownedCore.some((item) => staple.isSatisfiedBy(item))) {
      satisfiedCount += 1;
    } else {
      missingStaples.push(staple);
    }
  }
  const stapleRatio = satisfiedCount / CORE_STAPLE_CATALOG.length;
  const foundationScore = Math.round(catRatio * 60 + stapleRatio * 40);

  // Score and diversify top 3-5 missing staples
  const scored = missingStaples.map((staple) => {
    const cov = coverageMap.get(staple.slot)!;
    const { whyItMatters, pairedCount } = buildPairingExplanation(staple, ownedCore);
    const missingBoost =
      cov.status === 'missing' ? 45 : cov.status === 'starter' ? 16 : 0;
    const leverageBoost = Math.min(30, pairedCount * 5);
    const score = staple.foundationPriority + missingBoost + leverageBoost;

    const priorityBadge: GapRecommendation['priorityBadge'] =
      cov.status === 'missing'
        ? 'Essential Gap'
        : pairedCount >= 3 || staple.foundationPriority >= 93
        ? 'High Leverage'
        : 'Versatility Boost';

    return {
      staple,
      score,
      whyItMatters,
      pairedCount,
      priorityBadge,
    };
  });

  scored.sort((a, b) => b.score - a.score);

  // Pick up to 5 with slot diversity (prefer at most 2 per slot unless fewer slots remain)
  const selected: typeof scored = [];
  const slotPickedCount: Record<CoreGapSlot, number> = {
    jacket: 0,
    top: 0,
    midLayer: 0,
    bottoms: 0,
    shoes: 0,
  };

  for (const candidate of scored) {
    if (selected.length >= 5) break;
    if (slotPickedCount[candidate.staple.slot] >= 2) continue;
    selected.push(candidate);
    slotPickedCount[candidate.staple.slot] += 1;
  }
  // Fill remaining slots up to 5 if needed
  for (const candidate of scored) {
    if (selected.length >= 5) break;
    if (selected.includes(candidate)) continue;
    selected.push(candidate);
  }

  const recommendations: GapRecommendation[] = selected.map((entry) => ({
    id: entry.staple.id,
    slot: entry.staple.slot,
    categoryLabel: entry.staple.categoryLabel,
    title: entry.staple.title,
    subtitle: entry.staple.subtitle,
    priorityBadge: entry.priorityBadge,
    whyItMatters: entry.whyItMatters,
    pairedCount: entry.pairedCount,
    recommendedBreak: entry.staple.recommendedBreak,
    previewItem: {
      slot: entry.staple.slot,
      garmentType: entry.staple.garmentType,
      color: entry.staple.color,
      fabric: entry.staple.fabric,
      fit: entry.staple.fit,
      pattern: 'solid',
      nickname: entry.staple.title,
    },
  }));

  const missingCatLabels = categories
    .filter((c) => c.status === 'missing')
    .map((c) => c.label);

  let summaryHeadline: string;
  let summaryNote: string;

  if (ownedCore.length === 0) {
    summaryHeadline = 'Start with 5 High-Leverage Staples';
    summaryNote =
      'Log pieces you already own—or preview these core anchors in the Sandbox to build a modular capsule wardrobe.';
  } else if (recommendations.length === 0) {
    summaryHeadline = 'Complete Capsule Foundation';
    summaryNote =
      'Every core menswear category and foundational staple is covered. You can now add seasonal textures or statement accents freely.';
  } else if (missingCatLabels.length > 0) {
    summaryHeadline = `Priority Gaps: ${missingCatLabels.slice(0, 2).join(' & ')}`;
    summaryNote = `Adding ${recommendations.length} versatile staple${
      recommendations.length === 1 ? '' : 's'
    } below will multiply the outfits you can build with your ${ownedCore.length} owned piece${
      ownedCore.length === 1 ? '' : 's'
    }.`;
  } else {
    summaryHeadline = 'Solid Base · High-Leverage Upgrades';
    summaryNote = `All 5 core categories are represented. These ${recommendations.length} targeted additions deliver the biggest boost in outfit versatility.`;
  }

  return {
    totalOwnedCore: ownedCore.length,
    foundationScore,
    categories,
    recommendations,
    summaryHeadline,
    summaryNote,
  };
}

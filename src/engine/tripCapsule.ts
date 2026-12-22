import {
  BaseGarmentType,
  BottomsGarmentType,
  FabricType,
  GarmentPatternType,
  MidGarmentType,
  OuterGarmentType,
  OutfitState,
  ShoesGarmentType,
  getColor,
  getDefaultBeltColor,
  getDefaultMidColor,
  getSlotFabric,
  getSlotPattern,
  resolveGarmentTypes,
} from '../data/colors';
import {
  getBeltStyleMeta,
  getEyewearFrameMeta,
  getEyewearLensTintMeta,
  getEyewearStyleMeta,
  getHatMeta,
  getMetalMeta,
  getNeckwearMeta,
  getSockPatternMeta,
  getSockStyleMeta,
  resolveAccessories,
} from '../data/accessories';
import {
  getBaseMeta,
  getBottomsMeta,
  getMidMeta,
  getOuterMeta,
  getShoesMeta,
  isTailoredJacket,
} from '../data/garments';
import { getPatternMeta } from '../data/patterns';
import { getFabricMeta } from '../data/fitsAndFabrics';
import { ClosetItem } from '../data/closet';
import { SavedOutfit } from '../data/savedOutfits';
import {
  PACKING_CATEGORY_META,
  PackingCategory,
  TripDayPlan,
  TripPlan,
  TripSlotAssignment,
  TripVibe,
  TripWeather,
} from '../data/tripPlanner';

interface AnchorJacketSpec {
  outerType: OuterGarmentType;
  color: string;
  fabric: FabricType;
  pattern?: { type: GarmentPatternType; color: string };
}

interface AnchorMidSpec {
  midType: MidGarmentType;
  color: string;
  fabric: FabricType;
}

interface AnchorTopSpec {
  baseType: BaseGarmentType;
  color: string;
  fabric: FabricType;
  pattern?: { type: GarmentPatternType; color: string };
}

interface AnchorBottomsSpec {
  bottomsType: BottomsGarmentType;
  color: string;
  fabric: FabricType;
}

interface AnchorShoesSpec {
  shoesType: ShoesGarmentType;
  color: string;
  fabric: FabricType;
  beltColor: string;
  beltStyle: 'dress-leather' | 'casual-leather' | 'none';
}

export interface AutoCapsuleResult {
  dayPlans: TripDayPlan[];
  closetPiecesUsed: number;
  summary: string;
}

/**
 * Generates a cohesive multi-day travel capsule wardrobe that intentionally reuses
 * versatile anchor pieces (1–2 jackets, 2–3 bottoms, 2 pairs of shoes) so the traveler
 * packs light while looking sharp every day across their chosen weather & vibes.
 */
export function autoBuildCapsuleTrip(
  trip: Pick<TripPlan, 'days' | 'weather' | 'vibes'>,
  _savedOutfits: SavedOutfit[] = [],
  closetItems: ClosetItem[] = []
): AutoCapsuleResult {
  const weather: TripWeather = trip.weather;
  const vibes = new Set<TripVibe>(trip.vibes.length > 0 ? trip.vibes : ['smart-casual']);
  const needsFormal = vibes.has('formal');
  const needsBusiness = vibes.has('business');
  const needsSmart = vibes.has('smart-casual');
  const needsCasual = vibes.has('casual') || (!needsFormal && !needsBusiness && !needsSmart);

  const usedClosetIds = new Set<string>();
  const pickCloset = <T extends string>(
    slot: ClosetItem['slot'],
    allowedTypes: T[],
    preferredColors?: string[]
  ): ClosetItem | undefined => {
    const matches = closetItems.filter((item) =>
      item.slot === slot && allowedTypes.includes(item.garmentType as T)
    );
    if (matches.length === 0) return undefined;
    if (preferredColors) {
      const pref = matches.find((m) => preferredColors.includes(m.color));
      if (pref) {
        usedClosetIds.add(pref.id);
        return pref;
      }
    }
    usedClosetIds.add(matches[0].id);
    return matches[0];
  };

  // 1. Anchor Outerwear (strictly 1–2 pieces reused across all days)
  const ownedTailored = pickCloset<OuterGarmentType>(
    'jacket',
    ['suit-jacket', 'blazer', 'double-breasted'],
    ['navy', 'charcoal', 'olive', 'black']
  );
  const ownedCasualOuter = pickCloset<OuterGarmentType>(
    'jacket',
    ['overshirt', 'bomber', 'denim-jacket', 'overcoat'],
    ['olive', 'navy', 'camel', 'charcoal', 'walnut']
  );

  const tailoredOuter: AnchorJacketSpec = ownedTailored
    ? {
        outerType: ownedTailored.garmentType as OuterGarmentType,
        color: ownedTailored.color,
        fabric: ownedTailored.fabric ?? (weather === 'warm' ? 'linen' : 'wool-tweed'),
      }
    : {
        outerType: needsBusiness || needsFormal ? 'suit-jacket' : 'blazer',
        color: 'navy',
        fabric: weather === 'warm' ? 'linen' : 'wool-tweed',
      };

  const casualOuter: AnchorJacketSpec = ownedCasualOuter
    ? {
        outerType: ownedCasualOuter.garmentType as OuterGarmentType,
        color: ownedCasualOuter.color,
        fabric: ownedCasualOuter.fabric ?? (weather === 'cold' ? 'wool-tweed' : 'cotton'),
      }
    : weather === 'cold'
    ? { outerType: 'overcoat', color: 'camel', fabric: 'wool-tweed' }
    : weather === 'warm'
    ? { outerType: 'overshirt', color: 'olive', fabric: 'linen' }
    : { outerType: 'overshirt', color: 'olive', fabric: 'cotton' };

  // 2. Anchor Mid-Layer (1 versatile knit for Cold / Mild / Mixed)
  const ownedMid = pickCloset<MidGarmentType>(
    'midLayer',
    ['crewneck', 'quarter-zip', 'cardigan', 'turtleneck'],
    ['oatmeal', 'charcoal', 'cream', 'burgundy', 'navy']
  );
  const anchorMid: AnchorMidSpec = ownedMid
    ? {
        midType: ownedMid.garmentType as MidGarmentType,
        color: ownedMid.color,
        fabric: ownedMid.fabric ?? 'knit',
      }
    : {
        midType: 'crewneck',
        color: 'oatmeal',
        fabric: 'knit',
      };

  // 3. Anchor Bottoms (2–3 versatile bottoms reused intentionally!)
  const ownedDressBottoms = pickCloset<BottomsGarmentType>(
    'bottoms',
    ['suit-trousers', 'wool-trousers', 'flat-front-dress', 'pleated-dress'],
    [tailoredOuter.color, 'charcoal', 'navy', 'heather-gray']
  );
  const ownedChinos = pickCloset<BottomsGarmentType>(
    'bottoms',
    ['chinos'],
    ['khaki', 'stone', 'sand', 'olive', 'navy']
  );
  const ownedJeans = pickCloset<BottomsGarmentType>(
    'bottoms',
    ['jeans'],
    ['indigo-denim', 'raw-indigo', 'mid-denim', 'charcoal']
  );

  const dressBottoms: AnchorBottomsSpec = ownedDressBottoms
    ? {
        bottomsType: ownedDressBottoms.garmentType as BottomsGarmentType,
        color:
          tailoredOuter.outerType === 'suit-jacket'
            ? tailoredOuter.color
            : ownedDressBottoms.color,
        fabric: ownedDressBottoms.fabric ?? (weather === 'warm' ? 'linen' : 'wool-tweed'),
      }
    : {
        bottomsType:
          tailoredOuter.outerType === 'suit-jacket' ? 'suit-trousers' : 'wool-trousers',
        color: tailoredOuter.outerType === 'suit-jacket' ? tailoredOuter.color : 'charcoal',
        fabric: weather === 'warm' ? 'linen' : 'wool-tweed',
      };

  const smartBottoms: AnchorBottomsSpec = ownedChinos
    ? {
        bottomsType: 'chinos',
        color: ownedChinos.color,
        fabric: ownedChinos.fabric ?? 'cotton',
      }
    : {
        bottomsType: 'chinos',
        color: weather === 'warm' ? 'stone' : 'khaki',
        fabric: weather === 'warm' ? 'linen' : 'cotton',
      };

  const casualBottoms: AnchorBottomsSpec =
    weather === 'warm' && needsCasual
      ? { bottomsType: 'chino-shorts', color: 'khaki', fabric: 'cotton' }
      : ownedJeans
      ? {
          bottomsType: 'jeans',
          color: ownedJeans.color,
          fabric: 'denim',
        }
      : {
          bottomsType: 'jeans',
          color: 'indigo-denim',
          fabric: 'denim',
        };

  // 4. Anchor Footwear (strictly 2 pairs reused across all days!)
  const ownedDressShoes = pickCloset<ShoesGarmentType>(
    'shoes',
    ['dress-shoes', 'loafers', 'chelsea-boots'],
    ['espresso', 'chocolate', 'black', 'cognac']
  );
  const ownedCasualShoes = pickCloset<ShoesGarmentType>(
    'shoes',
    ['sneakers', 'loafers', 'boat-shoes', 'chukka-boots'],
    ['white', 'cream', 'espresso', 'chocolate']
  );

  const primaryLeatherShoe: AnchorShoesSpec = ownedDressShoes
    ? {
        shoesType: ownedDressShoes.garmentType as ShoesGarmentType,
        color: ownedDressShoes.color,
        fabric: ownedDressShoes.fabric ?? 'smooth-leather',
        beltColor: ownedDressShoes.color,
        beltStyle:
          ownedDressShoes.garmentType === 'dress-shoes' ? 'dress-leather' : 'casual-leather',
      }
    : needsBusiness || needsFormal
    ? {
        shoesType: 'dress-shoes',
        color: 'espresso',
        fabric: 'smooth-leather',
        beltColor: 'espresso',
        beltStyle: 'dress-leather',
      }
    : weather === 'cold'
    ? {
        shoesType: 'chelsea-boots',
        color: 'chocolate',
        fabric: 'smooth-leather',
        beltColor: 'chocolate',
        beltStyle: 'casual-leather',
      }
    : {
        shoesType: 'loafers',
        color: 'chocolate',
        fabric: 'suede',
        beltColor: 'chocolate',
        beltStyle: 'casual-leather',
      };

  const casualShoe: AnchorShoesSpec = ownedCasualShoes
    ? {
        shoesType: ownedCasualShoes.garmentType as ShoesGarmentType,
        color: ownedCasualShoes.color,
        fabric: ownedCasualShoes.fabric ?? 'smooth-leather',
        beltColor: primaryLeatherShoe.beltColor,
        beltStyle: 'casual-leather',
      }
    : {
        shoesType: 'sneakers',
        color: 'white',
        fabric: 'smooth-leather',
        beltColor: primaryLeatherShoe.beltColor,
        beltStyle: 'casual-leather',
      };

  // 5. Rotating Base Tops (clean breathable shirts/tees that mix with every anchor)
  const businessTops: AnchorTopSpec[] = [
    { baseType: 'dress-shirt', color: 'white', fabric: 'cotton' },
    {
      baseType: 'dress-shirt',
      color: 'sky-blue',
      fabric: 'cotton',
      pattern: { type: 'vertical-stripes', color: 'white' },
    },
    { baseType: 'oxford', color: 'white', fabric: 'cotton' },
    { baseType: 'oxford', color: 'sky-blue', fabric: 'cotton' },
  ];

  const smartTops: AnchorTopSpec[] = [
    { baseType: 'oxford', color: 'white', fabric: weather === 'warm' ? 'linen' : 'cotton' },
    { baseType: 'polo', color: 'cream', fabric: 'cotton' },
    { baseType: 'oxford', color: 'sky-blue', fabric: weather === 'warm' ? 'linen' : 'cotton' },
    { baseType: 'polo', color: 'navy', fabric: 'cotton' },
  ];

  const casualTops: AnchorTopSpec[] = [
    { baseType: 'tshirt', color: 'white', fabric: 'cotton' },
    { baseType: 'tshirt', color: 'cream', fabric: 'cotton' },
    { baseType: 'henley', color: 'oatmeal', fabric: 'cotton' },
    { baseType: 'polo', color: 'sage', fabric: 'cotton' },
  ];

  const hardwareMetal =
    primaryLeatherShoe.color === 'black' ? ('silver' as const) : ('gold' as const);
  const watchObj = {
    type: 'leather-strap' as const,
    strapColor: primaryLeatherShoe.beltColor,
    metal: hardwareMetal,
  };
  const travelEyewear = {
    style: 'wayfarer' as const,
    lensMode: 'sunglasses' as const,
    frameFinish: hardwareMetal === 'gold' ? ('tortoiseshell' as const) : ('matte-black' as const),
    polarized: true,
    lensTint: hardwareMetal === 'gold' ? ('warm-brown' as const) : ('g15-green' as const),
  };

  // Helper to assemble a clean, high-scoring OutfitState for a given role
  const buildRoleOutfit = (
    role: 'business' | 'formal' | 'smart' | 'casual',
    dayIdx: number
  ): TripSlotAssignment => {
    if (role === 'business' || role === 'formal') {
      const topSpec = businessTops[dayIdx % businessTops.length];
      const useTie = role === 'formal' || dayIdx % 2 === 0;
      const tieColor = dayIdx % 2 === 0 ? 'burgundy' : 'navy';
      const includeColdMid = weather === 'cold' && !useTie;
      const outfit: OutfitState = {
        hasJacket: true,
        jacket: tailoredOuter.color,
        outerType: tailoredOuter.outerType,
        hasMidLayer: includeColdMid,
        midLayer: anchorMid.color,
        midType: includeColdMid ? anchorMid.midType : 'none',
        top: topSpec.color,
        baseType: topSpec.baseType,
        hasBelt: true,
        belt: primaryLeatherShoe.beltColor,
        bottoms: dressBottoms.color,
        bottomsType: dressBottoms.bottomsType,
        shoes: primaryLeatherShoe.color,
        shoesType: primaryLeatherShoe.shoesType,
        patterns: topSpec.pattern ? { top: topSpec.pattern } : {},
        fits: { top: 'slim', bottoms: 'regular' },
        fabrics: {
          jacket: tailoredOuter.fabric,
          top: topSpec.fabric,
          bottoms: dressBottoms.fabric,
          shoes: primaryLeatherShoe.fabric,
          ...(includeColdMid ? { midLayer: anchorMid.fabric } : {}),
        },
        accessories: {
          beltStyle: primaryLeatherShoe.beltStyle,
          beltMetal: hardwareMetal,
          hardwareFinish: hardwareMetal,
          watch: watchObj,
          neckwear: useTie
            ? {
                type: 'necktie',
                color: tieColor,
                pattern: 'solid',
                patternColor: 'white',
                knot: 'half-windsor',
              }
            : { type: 'none', color: 'navy', pattern: 'solid', patternColor: 'white', knot: 'four-in-hand' },
          pocketSquare: {
            enabled: role === 'formal',
            color: 'white',
            pattern: 'solid',
            patternColor: 'navy',
          },
          eyewear:
            role === 'formal'
              ? { style: 'none', lensMode: 'optical', frameFinish: 'matte-black', polarized: false, lensTint: 'smoke' }
              : travelEyewear,
          socks: {
            style: 'over-the-calf',
            color: dressBottoms.color,
            pattern: 'ribbed',
            patternColor: 'charcoal',
          },
        },
      };
      return {
        label:
          role === 'formal'
            ? `Evening Tailoring (${getColor(tailoredOuter.color).shortName})`
            : `Business Ready (${getColor(topSpec.color).shortName} Shirt)`,
        outfit,
        source: 'capsule',
      };
    }

    if (role === 'smart') {
      const useOuter =
        weather === 'cold' ||
        weather === 'mixed' ||
        (weather === 'mild' && dayIdx % 2 === 0);
      const useMid = weather === 'cold' || (weather === 'mixed' && dayIdx % 2 === 1);
      const rawTopSpec = smartTops[dayIdx % smartTops.length];
      // Avoid collar-on-collar neckline clashes when wearing a mid-layer knit
      const topSpec: AnchorTopSpec =
        useMid && rawTopSpec.baseType === 'polo'
          ? {
              baseType: anchorMid.midType === 'turtleneck' ? 'tshirt' : 'oxford',
              color: dayIdx % 2 === 0 ? 'white' : 'sky-blue',
              fabric: 'cotton',
            }
          : rawTopSpec;
      const chosenOuter =
        dayIdx % 2 === 0 && (needsBusiness || needsFormal || needsSmart)
          ? tailoredOuter.outerType === 'suit-jacket'
            ? casualOuter
            : tailoredOuter
          : casualOuter;
      const chosenBottoms = dayIdx % 2 === 0 ? smartBottoms : casualBottoms.bottomsType === 'chino-shorts' ? smartBottoms : casualBottoms;
      const chosenShoe = dayIdx % 2 === 0 ? primaryLeatherShoe : casualShoe;
      const outfit: OutfitState = {
        hasJacket: useOuter,
        jacket: chosenOuter.color,
        outerType: useOuter ? chosenOuter.outerType : 'none',
        hasMidLayer: useMid,
        midLayer: anchorMid.color,
        midType: useMid ? anchorMid.midType : 'none',
        top: topSpec.color,
        baseType: topSpec.baseType,
        hasBelt: true,
        belt: primaryLeatherShoe.beltColor,
        bottoms: chosenBottoms.color,
        bottomsType: chosenBottoms.bottomsType,
        shoes: chosenShoe.color,
        shoesType: chosenShoe.shoesType,
        patterns: {},
        fits: { top: 'slim', bottoms: 'regular' },
        fabrics: {
          ...(useOuter ? { jacket: chosenOuter.fabric } : {}),
          ...(useMid ? { midLayer: anchorMid.fabric } : {}),
          top: topSpec.fabric,
          bottoms: chosenBottoms.fabric,
          shoes: chosenShoe.fabric,
        },
        accessories: {
          beltStyle: 'casual-leather',
          beltMetal: hardwareMetal,
          hardwareFinish: hardwareMetal,
          watch: watchObj,
          eyewear: travelEyewear,
          socks:
            chosenShoe.shoesType === 'loafers' && weather === 'warm'
              ? { style: 'no-show', color: 'white', pattern: 'solid', patternColor: 'navy' }
              : {
                  style: 'crew',
                  color: chosenShoe.shoesType === 'sneakers' ? 'white' : chosenBottoms.color,
                  pattern: 'solid',
                  patternColor: 'navy',
                },
        },
      };
      return {
        label: `Smart Casual (${getColor(topSpec.color).shortName} ${getBaseMeta(topSpec.baseType).shortLabel})`,
        outfit,
        source: 'capsule',
      };
    }

    // Casual role
    const topSpec = casualTops[dayIdx % casualTops.length];
    const useOuter = weather === 'cold' || weather === 'mild' || weather === 'mixed';
    const useMid = weather === 'cold';
    const chosenBottoms = dayIdx % 3 === 2 ? smartBottoms : casualBottoms;
    const isShorts = chosenBottoms.bottomsType === 'chino-shorts';
    const outfit: OutfitState = {
      hasJacket: useOuter,
      jacket: casualOuter.color,
      outerType: useOuter ? casualOuter.outerType : 'none',
      hasMidLayer: useMid,
      midLayer: anchorMid.color,
      midType: useMid ? anchorMid.midType : 'none',
      top: topSpec.color,
      baseType: topSpec.baseType,
      hasBelt: !isShorts,
      belt: primaryLeatherShoe.beltColor,
      bottoms: chosenBottoms.color,
      bottomsType: chosenBottoms.bottomsType,
      shoes: casualShoe.color,
      shoesType: casualShoe.shoesType,
      patterns: {},
      fits: { top: 'regular', bottoms: 'regular' },
      fabrics: {
        ...(useOuter ? { jacket: casualOuter.fabric } : {}),
        ...(useMid ? { midLayer: anchorMid.fabric } : {}),
        top: topSpec.fabric,
        bottoms: chosenBottoms.fabric,
        shoes: casualShoe.fabric,
      },
      accessories: {
        beltStyle: isShorts ? 'none' : 'casual-leather',
        beltMetal: hardwareMetal,
        hardwareFinish: hardwareMetal,
        watch: watchObj,
        eyewear: travelEyewear,
        socks: isShorts
          ? { style: 'no-show', color: 'white', pattern: 'solid', patternColor: 'navy' }
          : { style: 'crew', color: 'white', pattern: 'solid', patternColor: 'navy' },
      },
    };
    return {
      label: `Travel Casual (${getColor(topSpec.color).shortName} ${getBaseMeta(topSpec.baseType).shortLabel})`,
      outfit,
      source: 'capsule',
    };
  };

  // Build ordered daytime vibe rotation based on user's selected vibes
  const dayRotation: ('business' | 'smart' | 'casual' | 'formal')[] = [];
  if (needsBusiness) dayRotation.push('business');
  if (needsSmart) dayRotation.push('smart');
  if (needsCasual) dayRotation.push('casual');
  if (dayRotation.length === 0) dayRotation.push('formal');

  const dayPlans: TripDayPlan[] = [];
  for (let i = 0; i < trip.days; i++) {
    const role = dayRotation[i % dayRotation.length];
    const morning = buildRoleOutfit(role, i);
    // Automatically add a sleek Evening / Night Out look on key nights if Formal is selected
    const addEvening =
      needsFormal &&
      (i === 0 || (trip.days >= 3 && i === Math.floor(trip.days / 2)) || (trip.days >= 5 && i === trip.days - 2));
    const evening = addEvening
      ? buildRoleOutfit(role === 'formal' ? 'smart' : 'formal', i + 1)
      : null;

    dayPlans.push({
      dayNumber: i + 1,
      morning,
      eveningEnabled: Boolean(evening),
      evening,
    });
  }

  return {
    dayPlans,
    closetPiecesUsed: usedClosetIds.size,
    summary:
      usedClosetIds.size > 0
        ? `Built a ${trip.days}-day pack-light capsule reusing anchor pieces (including ${usedClosetIds.size} item${
            usedClosetIds.size === 1 ? '' : 's'
          } from My Closet).`
        : `Built a ${trip.days}-day pack-light capsule reusing versatile outerwear, bottoms, and shoes across days.`,
  };
}

export interface PackingChecklistItem {
  key: string;
  label: string;
  sublabel?: string;
  category: PackingCategory;
  swatchHex?: string;
  quantity: number;
  wearCount: number;
  daysUsed: number[];
  isEssential?: boolean;
  isCustom?: boolean;
  customId?: string;
}

export interface TripChecklistSummary {
  itemsByCategory: Record<PackingCategory, PackingChecklistItem[]>;
  allItems: PackingChecklistItem[];
  totalPlannedOutfits: number;
  uniqueGarmentCount: number;
  reusedItemCount: number;
  packedCount: number;
  totalCount: number;
  percentPacked: number;
}

export function buildTripPackingChecklist(trip: TripPlan): TripChecklistSummary {
  const dedupeMap = new Map<string, PackingChecklistItem>();
  let totalPlannedOutfits = 0;

  const recordItem = (
    key: string,
    category: PackingCategory,
    label: string,
    dayNumber: number,
    opts?: { swatchHex?: string; sublabel?: string }
  ) => {
    const existing = dedupeMap.get(key);
    if (existing) {
      existing.wearCount += 1;
      if (!existing.daysUsed.includes(dayNumber)) {
        existing.daysUsed.push(dayNumber);
      }
      return;
    }
    dedupeMap.set(key, {
      key,
      label,
      sublabel: opts?.sublabel,
      category,
      swatchHex: opts?.swatchHex,
      quantity: 1,
      wearCount: 1,
      daysUsed: [dayNumber],
    });
  };

  const inspectOutfit = (outfit: OutfitState, dayNumber: number) => {
    totalPlannedOutfits += 1;
    const types = resolveGarmentTypes(outfit);
    const acc = resolveAccessories(outfit);

    // Outerwear
    if (types.outerType !== 'none' && outfit.hasJacket) {
      const c = getColor(outfit.jacket);
      const pat = getSlotPattern(outfit, 'jacket');
      const fab = getSlotFabric(outfit, 'jacket');
      const key = `outer|${types.outerType}|${c.id}|${pat.type}|${fab}`;
      recordItem(
        key,
        'outerwear',
        `${c.shortName} ${getOuterMeta(types.outerType).label}`,
        dayNumber,
        {
          swatchHex: c.hex,
          sublabel: [
            getFabricMeta(fab).shortLabel,
            pat.type !== 'solid' ? getPatternMeta(pat.type).shortLabel : null,
          ]
            .filter(Boolean)
            .join(' · '),
        }
      );
    }

    // Mid Layer
    if (types.midType !== 'none' && outfit.hasMidLayer) {
      const midId = outfit.midLayer ?? getDefaultMidColor(outfit);
      const c = getColor(midId);
      const pat = getSlotPattern(outfit, 'midLayer');
      const fab = getSlotFabric(outfit, 'midLayer');
      const key = `mid|${types.midType}|${c.id}|${pat.type}|${fab}`;
      recordItem(
        key,
        'tops',
        `${c.shortName} ${getMidMeta(types.midType).label}`,
        dayNumber,
        {
          swatchHex: c.hex,
          sublabel: [
            'Mid Layer',
            getFabricMeta(fab).shortLabel,
            pat.type !== 'solid' ? getPatternMeta(pat.type).shortLabel : null,
          ]
            .filter(Boolean)
            .join(' · '),
        }
      );
    }

    // Base Top
    {
      const c = getColor(outfit.top);
      const pat = getSlotPattern(outfit, 'top');
      const fab = getSlotFabric(outfit, 'top');
      const key = `top|${types.baseType}|${c.id}|${pat.type}|${pat.type !== 'solid' ? pat.color : ''}|${fab}`;
      recordItem(
        key,
        'tops',
        `${c.shortName} ${getBaseMeta(types.baseType).label}`,
        dayNumber,
        {
          swatchHex: c.hex,
          sublabel: [
            getFabricMeta(fab).shortLabel,
            pat.type !== 'solid' ? getPatternMeta(pat.type).shortLabel : null,
          ]
            .filter(Boolean)
            .join(' · '),
        }
      );
    }

    // Bottoms
    {
      const c = getColor(outfit.bottoms);
      const pat = getSlotPattern(outfit, 'bottoms');
      const fab = getSlotFabric(outfit, 'bottoms');
      const key = `bottoms|${types.bottomsType}|${c.id}|${pat.type}|${fab}`;
      recordItem(
        key,
        'bottoms',
        `${c.shortName} ${getBottomsMeta(types.bottomsType).label}`,
        dayNumber,
        {
          swatchHex: c.hex,
          sublabel: [
            getFabricMeta(fab).shortLabel,
            pat.type !== 'solid' ? getPatternMeta(pat.type).shortLabel : null,
          ]
            .filter(Boolean)
            .join(' · '),
        }
      );
    }

    // Footwear
    {
      const c = getColor(outfit.shoes);
      const fab = getSlotFabric(outfit, 'shoes');
      const key = `shoes|${types.shoesType}|${c.id}|${fab}`;
      recordItem(
        key,
        'footwear',
        `${c.shortName} ${getShoesMeta(types.shoesType).label}`,
        dayNumber,
        {
          swatchHex: c.hex,
          sublabel: getFabricMeta(fab).shortLabel,
        }
      );
    }

    // Accessories
    if (outfit.hasBelt && acc.beltStyle !== 'none') {
      const beltColor = getColor(outfit.belt ?? getDefaultBeltColor(outfit));
      const key = `acc-belt|${acc.beltStyle}|${beltColor.id}|${acc.beltMetal}`;
      recordItem(
        key,
        'accessories',
        `${beltColor.shortName} ${getBeltStyleMeta(acc.beltStyle).shortLabel}`,
        dayNumber,
        {
          swatchHex: beltColor.hex,
          sublabel: `${getMetalMeta(acc.beltMetal).shortLabel} buckle`,
        }
      );
    }

    if (acc.neckwear.type !== 'none') {
      const c = getColor(acc.neckwear.color);
      const key = `acc-neck|${acc.neckwear.type}|${c.id}|${acc.neckwear.pattern}`;
      recordItem(
        key,
        'accessories',
        `${c.shortName} ${getNeckwearMeta(acc.neckwear.type).label}`,
        dayNumber,
        { swatchHex: c.hex }
      );
    }

    if (acc.watch.type !== 'none') {
      const strap = getColor(acc.watch.strapColor);
      const metal = getMetalMeta(acc.watch.metal);
      const key = `acc-watch|${acc.watch.type}|${acc.watch.metal}|${strap.id}`;
      recordItem(
        key,
        'accessories',
        acc.watch.type === 'metal-bracelet'
          ? `${metal.label} Bracelet Watch`
          : `${strap.shortName} Leather/Strap Watch (${metal.shortLabel})`,
        dayNumber,
        { swatchHex: acc.watch.type === 'metal-bracelet' ? metal.hex : strap.hex }
      );
    }

    if (acc.pocketSquare.enabled && isTailoredJacket(types.outerType)) {
      const c = getColor(acc.pocketSquare.color);
      const key = `acc-ps|${c.id}|${acc.pocketSquare.pattern}`;
      recordItem(key, 'accessories', `${c.shortName} Pocket Square`, dayNumber, {
        swatchHex: c.hex,
      });
    }

    if (acc.headwear.type !== 'none') {
      const c = getColor(acc.headwear.color);
      const key = `acc-hat|${acc.headwear.type}|${c.id}`;
      recordItem(
        key,
        'accessories',
        `${c.shortName} ${getHatMeta(acc.headwear.type).shortLabel}`,
        dayNumber,
        { swatchHex: c.hex }
      );
    }

    if (acc.eyewear.style !== 'none') {
      const frame = getEyewearFrameMeta(acc.eyewear.frameFinish);
      const styleMeta = getEyewearStyleMeta(acc.eyewear.style);
      const tint = getEyewearLensTintMeta(acc.eyewear.lensTint);
      const key = `acc-ew|${acc.eyewear.style}|${acc.eyewear.lensMode}|${acc.eyewear.frameFinish}|${acc.eyewear.lensTint}`;
      recordItem(
        key,
        'accessories',
        `${frame.shortLabel} ${styleMeta.shortLabel} ${
          acc.eyewear.lensMode === 'sunglasses' ? 'Sunglasses' : 'Optical'
        }`,
        dayNumber,
        {
          swatchHex: frame.hex,
          sublabel:
            acc.eyewear.lensMode === 'sunglasses'
              ? `${tint.shortLabel}${acc.eyewear.polarized ? ' Polarized' : ''}`
              : 'Clear Optical',
        }
      );
    }

    if (acc.socks.style !== 'no-show') {
      const c = getColor(acc.socks.color);
      const st = getSockStyleMeta(acc.socks.style);
      const pat = getSockPatternMeta(acc.socks.pattern);
      const key = `acc-socks|${acc.socks.style}|${c.id}|${acc.socks.pattern}`;
      recordItem(
        key,
        'accessories',
        `${c.shortName} ${acc.socks.pattern !== 'solid' ? `${pat.shortLabel} ` : ''}${st.shortLabel} Socks`,
        dayNumber,
        { swatchHex: c.hex }
      );
    }
  };

  for (const day of trip.dayPlans) {
    if (day.morning) inspectOutfit(day.morning.outfit, day.dayNumber);
    if (day.eveningEnabled && day.evening) inspectOutfit(day.evening.outfit, day.dayNumber);
  }

  // Auto-populated Essential Basics scaled to trip length, weather & vibes
  const days = trip.days;
  const fragranceSuggestion =
    trip.weather === 'warm'
      ? 'Fresh Citrus / Neroli / Marine'
      : trip.weather === 'cold'
      ? 'Warm Amber / Vanilla / Spiced Woody'
      : 'Versatile Blue / Woody Signature';

  const essentials: PackingChecklistItem[] = [
    {
      key: 'ess:underwear',
      label: 'Underwear',
      sublabel: `${days} days + 1 spare`,
      category: 'essentials',
      quantity: days + 1,
      wearCount: 0,
      daysUsed: [],
      isEssential: true,
    },
    {
      key: 'ess:socks',
      label: 'Everyday / No-Show Socks',
      sublabel: `${days} days + 1 spare`,
      category: 'essentials',
      quantity: days + 1,
      wearCount: 0,
      daysUsed: [],
      isEssential: true,
    },
    {
      key: 'ess:sleepwear',
      label: 'Sleepwear / Lounge Set',
      sublabel: days >= 5 ? '2 breathable sets' : '1 lightweight set',
      category: 'essentials',
      quantity: days >= 5 ? 2 : 1,
      wearCount: 0,
      daysUsed: [],
      isEssential: true,
    },
    {
      key: 'ess:toiletries',
      label: 'Toiletries & Dopp Kit',
      sublabel: 'Cleanser, moisturizer, SPF 30+, deodorant & toothbrush',
      category: 'essentials',
      quantity: 1,
      wearCount: 0,
      daysUsed: [],
      isEssential: true,
    },
    {
      key: 'ess:fragrance',
      label: 'Travel Fragrance Atomizer (5–10 ml)',
      sublabel: `Recommended: ${fragranceSuggestion}`,
      category: 'essentials',
      quantity: 1,
      wearCount: 0,
      daysUsed: [],
      isEssential: true,
    },
    {
      key: 'ess:steamer-lint',
      label: 'Travel Garment Steamer & Lint Roller',
      sublabel: 'Refresh blazers, shirts & trousers out of luggage',
      category: 'essentials',
      quantity: 1,
      wearCount: 0,
      daysUsed: [],
      isEssential: true,
    },
  ];

  if (trip.vibes.includes('business') || trip.vibes.includes('formal')) {
    essentials.push({
      key: 'ess:shoe-trees',
      label: 'Travel Shoe Bags & Stain Pen',
      sublabel: 'Protects leather shoes & rescues dress shirt spills',
      category: 'essentials',
      quantity: 1,
      wearCount: 0,
      daysUsed: [],
      isEssential: true,
    });
  }

  if (trip.weather === 'mixed' || trip.weather === 'cold') {
    essentials.push({
      key: 'ess:umbrella',
      label: 'Compact Travel Umbrella',
      sublabel: 'Weather insurance for sudden showers',
      category: 'essentials',
      quantity: 1,
      wearCount: 0,
      daysUsed: [],
      isEssential: true,
    });
  }

  // Group all items cleanly by PackingCategory
  const itemsByCategory: Record<PackingCategory, PackingChecklistItem[]> = {
    outerwear: [],
    tops: [],
    bottoms: [],
    footwear: [],
    accessories: [],
    essentials: [...essentials],
  };

  for (const item of dedupeMap.values()) {
    itemsByCategory[item.category].push(item);
  }

  // Sort each garment category by highest reuse first so anchor workhorses sit at the top
  for (const cat of ['outerwear', 'tops', 'bottoms', 'footwear', 'accessories'] as PackingCategory[]) {
    itemsByCategory[cat].sort((a, b) => b.wearCount - a.wearCount || a.label.localeCompare(b.label));
  }

  // Merge user custom items into their assigned category
  for (const c of trip.customItems) {
    itemsByCategory[c.category].push({
      key: `custom:${c.id}`,
      label: c.label,
      sublabel: 'Custom item',
      category: c.category,
      quantity: c.quantity,
      wearCount: 0,
      daysUsed: [],
      isCustom: true,
      customId: c.id,
    });
  }

  const allItems = PACKING_CATEGORY_META.flatMap((m) => itemsByCategory[m.id]);
  const checkedSet = new Set(trip.checkedItemIds);
  const packedCount = allItems.filter((item) => checkedSet.has(item.key)).length;
  const totalCount = allItems.length;
  const percentPacked = totalCount > 0 ? Math.round((packedCount / totalCount) * 100) : 0;

  const uniqueGarmentCount =
    itemsByCategory.outerwear.length +
    itemsByCategory.tops.length +
    itemsByCategory.bottoms.length +
    itemsByCategory.footwear.length;

  const reusedItemCount = Array.from(dedupeMap.values()).filter((i) => i.wearCount >= 2).length;

  return {
    itemsByCategory,
    allItems,
    totalPlannedOutfits,
    uniqueGarmentCount,
    reusedItemCount,
    packedCount,
    totalCount,
    percentPacked,
  };
}

export function formatPackingListForClipboard(
  trip: TripPlan,
  summary: TripChecklistSummary
): string {
  const checked = new Set(trip.checkedItemIds);
  const lines: string[] = [
    `MEN'S STYLE BLUEPRINT — PACKING LIST`,
    `Trip: ${trip.name} (${trip.days} ${trip.days === 1 ? 'Day' : 'Days'} · ${trip.weather.toUpperCase()} · ${trip.vibes.join(', ')})`,
    `Progress: ${summary.packedCount}/${summary.totalCount} packed (${summary.percentPacked}%)`,
    '',
  ];

  for (const cat of PACKING_CATEGORY_META) {
    const items = summary.itemsByCategory[cat.id];
    if (items.length === 0) continue;
    lines.push(`## ${cat.label.toUpperCase()}`);
    for (const item of items) {
      const mark = checked.has(item.key) ? '[x]' : '[ ]';
      const qtyStr = item.quantity > 1 ? ` ×${item.quantity}` : '';
      const reuseStr = item.wearCount >= 2 ? ` (worn ${item.wearCount}x)` : '';
      lines.push(`${mark} ${item.label}${qtyStr}${reuseStr}`);
    }
    lines.push('');
  }

  return lines.join('\n').trim();
}

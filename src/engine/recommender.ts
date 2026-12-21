import {
  GARMENT_COLORS,
  GarmentSlot,
  OutfitState,
  SLOT_LABELS,
  getColor,
  getDefaultBeltColor,
  getSlotColorId,
  resolveGarmentTypes,
} from '../data/colors';
import {
  AccessoryFocus,
  getLeatherFamily,
  resolveAccessories,
} from '../data/accessories';
import { isLeatherShoeType, isTailoredJacket } from '../data/garments';
import { PersonalStyleProfile } from '../data/personalProfile';
import { analyzeOutfit } from './matchAnalyzer';

export interface OutfitSuggestion {
  outfit: OutfitState;
  score: number;
  label: string;
  explanation: string;
}

const SLOT_CANDIDATE_POOLS: Record<GarmentSlot, string[]> = {
  jacket: [
    'navy',
    'charcoal',
    'olive',
    'camel',
    'black',
    'stone',
    'warm-taupe',
    'forest-green',
    'chocolate',
    'indigo-denim',
    'oatmeal',
    'burgundy',
    'rust',
    'teal',
  ],
  midLayer: [
    'oatmeal',
    'heather-gray',
    'charcoal',
    'navy',
    'burgundy',
    'olive',
    'cream',
    'camel',
    'warm-taupe',
    'forest-green',
    'slate-blue',
    'rust',
    'teal',
    'mauve',
  ],
  top: [
    'white',
    'cream',
    'oatmeal',
    'heather-gray',
    'navy',
    'charcoal',
    'black',
    'burgundy',
    'terracotta',
    'rust',
    'olive',
    'slate-blue',
    'sky-blue',
    'sage',
    'teal',
    'mauve',
    'faded-coral',
  ],
  belt: [
    'chocolate',
    'walnut',
    'black',
    'cognac',
    'camel',
    'burgundy',
    'navy',
    'olive',
    'stone',
    'warm-taupe',
    'charcoal',
  ],
  bottoms: [
    'charcoal',
    'indigo-denim',
    'mid-denim',
    'navy',
    'stone',
    'warm-taupe',
    'khaki',
    'olive',
    'black',
    'light-denim',
    'chocolate',
    'cream',
  ],
  shoes: [
    'white',
    'cream',
    'chocolate',
    'walnut',
    'black',
    'cognac',
    'charcoal',
    'burgundy',
    'stone',
    'warm-taupe',
  ],
};

function outfitSignature(o: OutfitState): string {
  return `${o.hasJacket ? o.jacket : 'none'}|${
    o.hasMidLayer ? o.midLayer ?? 'none' : 'nomid'
  }|${o.top}|${o.hasBelt ? o.belt ?? 'default' : 'nobelt'}|${o.bottoms}|${o.shoes}`;
}

/**
 * Generates diverse, high-scoring outfit completions keeping locked slots and garment types fixed.
 */
export function generateMatchingSuggestions(
  current: OutfitState,
  lockedSlots: Set<GarmentSlot>,
  anchorSlot: GarmentSlot
): { anchorSummary: string; suggestions: OutfitSuggestion[] } {
  const hasMid = Boolean(current.hasMidLayer);
  const hasBelt = Boolean(current.hasBelt);

  const activeSlots: GarmentSlot[] = [
    ...(current.hasJacket ? (['jacket'] as GarmentSlot[]) : []),
    ...(hasMid ? (['midLayer'] as GarmentSlot[]) : []),
    'top',
    ...(hasBelt ? (['belt'] as GarmentSlot[]) : []),
    'bottoms',
    'shoes',
  ];

  const effectiveLocked = new Set<GarmentSlot>(
    Array.from(lockedSlots).filter((s) => activeSlots.includes(s))
  );

  if (effectiveLocked.size === activeSlots.length) {
    effectiveLocked.clear();
    effectiveLocked.add(anchorSlot);
  } else if (effectiveLocked.size === 0) {
    effectiveLocked.add(activeSlots.includes(anchorSlot) ? anchorSlot : 'top');
  }

  const unlockedSlots = activeSlots.filter((s) => !effectiveLocked.has(s));

  const anchorSummary = Array.from(effectiveLocked)
    .map(
      (slot) =>
        `${getColor(getSlotColorId(current, slot)).shortName} ${
          SLOT_LABELS[slot].split(' ')[0]
        }`
    )
    .join(' + ');

  const currentSig = outfitSignature(current);
  const scored: OutfitSuggestion[] = [];

  const poolFor = (slot: GarmentSlot): string[] => {
    if (effectiveLocked.has(slot)) return [getSlotColorId(current, slot)];
    return SLOT_CANDIDATE_POOLS[slot];
  };

  const jacketPool = current.hasJacket ? poolFor('jacket') : [current.jacket];
  const midPool = hasMid ? poolFor('midLayer') : [getSlotColorId(current, 'midLayer')];
  const topPool = poolFor('top');
  const bottomsPool = poolFor('bottoms');
  const shoesPool = poolFor('shoes');
  const beltIsLocked = hasBelt && effectiveLocked.has('belt');
  const lockedBeltId = getSlotColorId(current, 'belt');

  const trim = (arr: string[], max: number) =>
    arr.length > max ? arr.slice(0, max) : arr;

  const unlockedMajorCount = unlockedSlots.filter((s) => s !== 'belt').length;
  const maxPerSlot = unlockedMajorCount >= 4 ? 4 : unlockedMajorCount === 3 ? 6 : 10;

  const jPool = trim(jacketPool, maxPerSlot);
  const mPool = trim(midPool, hasMid ? Math.min(maxPerSlot, 5) : 1);
  const tPool = trim(topPool, maxPerSlot);
  const bPool = trim(bottomsPool, maxPerSlot);
  const sPool = trim(shoesPool, Math.min(maxPerSlot, 6));

  const pickBeltOptions = (shoeId: string, bottomsId: string): string[] => {
    if (!hasBelt) return [lockedBeltId];
    if (beltIsLocked) return [lockedBeltId];
    if (unlockedSlots.length === 1 && unlockedSlots[0] === 'belt') {
      return SLOT_CANDIDATE_POOLS.belt;
    }
    const smart = getDefaultBeltColor({
      ...current,
      bottoms: bottomsId,
      shoes: shoeId,
    });
    return [smart];
  };

  for (const j of jPool) {
    for (const m of mPool) {
      for (const t of tPool) {
        for (const b of bPool) {
          for (const s of sPool) {
            for (const bl of pickBeltOptions(s, b)) {
              const candidate: OutfitState = {
                ...current,
                jacket: j,
                midLayer: m,
                top: t,
                belt: bl,
                bottoms: b,
                shoes: s,
              };
              if (outfitSignature(candidate) === currentSig) continue;

              const analysis = analyzeOutfit(candidate);
              if (analysis.score >= 82) {
                scored.push({
                  outfit: candidate,
                  score: analysis.score,
                  label: analysis.harmonyType,
                  explanation: analysis.summary,
                });
              }
            }
          }
        }
      }
    }
  }

  if (scored.length === 0) {
    for (const j of trim(jacketPool, 4)) {
      for (const m of trim(midPool, hasMid ? 3 : 1)) {
        for (const t of trim(topPool, 4)) {
          for (const b of trim(bottomsPool, 4)) {
            for (const s of trim(shoesPool, 4)) {
              for (const bl of pickBeltOptions(s, b)) {
                const candidate: OutfitState = {
                  ...current,
                  jacket: j,
                  midLayer: m,
                  top: t,
                  belt: bl,
                  bottoms: b,
                  shoes: s,
                };
                if (outfitSignature(candidate) === currentSig) continue;
                const analysis = analyzeOutfit(candidate);
                scored.push({
                  outfit: candidate,
                  score: analysis.score,
                  label: analysis.harmonyType,
                  explanation: analysis.summary,
                });
              }
            }
          }
        }
      }
    }
  }

  scored.sort((a, b) => b.score - a.score);

  const diverse: OutfitSuggestion[] = [];
  const seenPrimaryKeys = new Set<string>();

  for (const item of scored) {
    const key = unlockedSlots
      .slice(0, 2)
      .map((slot) => getSlotColorId(item.outfit, slot))
      .join('+');

    if (!seenPrimaryKeys.has(key)) {
      seenPrimaryKeys.add(key);
      diverse.push(item);
      if (diverse.length >= 10) break;
    }
  }

  return {
    anchorSummary,
    suggestions: diverse.length > 0 ? diverse : scored.slice(0, 6),
  };
}

export function generateRandomOutfit(
  current: OutfitState
): OutfitState {
  const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
  const jacket = pick(GARMENT_COLORS.filter((c) => c.commonSlots.includes('jacket'))).id;
  const midLayer = pick(GARMENT_COLORS.filter((c) => c.commonSlots.includes('midLayer'))).id;
  const top = pick(GARMENT_COLORS.filter((c) => c.commonSlots.includes('top'))).id;
  const belt = pick(GARMENT_COLORS.filter((c) => c.commonSlots.includes('belt'))).id;
  const bottoms = pick(GARMENT_COLORS.filter((c) => c.commonSlots.includes('bottoms'))).id;
  const shoes = pick(GARMENT_COLORS.filter((c) => c.commonSlots.includes('shoes'))).id;

  return { ...current, jacket, midLayer, top, belt, bottoms, shoes };
}

/**
 * "Spin the Rest" — Randomize Unlocked:
 * Keeps every locked garment slot and locked accessory completely fixed while
 * spinning cohesive, analyzer-approved combinations across all unlocked slots.
 */
export function randomizeUnlockedOutfit(
  current: OutfitState,
  lockedSlots: Set<GarmentSlot>,
  lockedAccessories: Set<AccessoryFocus>,
  profile?: PersonalStyleProfile | null
): { outfit: OutfitState; score: number; label: string } {
  const types = resolveGarmentTypes(current);
  const acc = resolveAccessories(current);
  const hasOuter = types.outerType !== 'none';
  const hasMid = types.midType !== 'none';
  const hasBelt = Boolean(current.hasBelt && acc.beltStyle !== 'none');

  const beltLocked = lockedSlots.has('belt') || lockedAccessories.has('belt');
  const neckLocked = lockedAccessories.has('neckwear');
  const watchLocked = lockedAccessories.has('watch');
  const psLocked = lockedAccessories.has('pocketSquare');
  const hatLocked = lockedAccessories.has('headwear');
  const eyewearLocked = lockedAccessories.has('eyewear');
  const socksLocked = lockedAccessories.has('socks');

  const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
  const currentSig = outfitSignature(current);

  const jacketPool = SLOT_CANDIDATE_POOLS.jacket;
  const midPool = SLOT_CANDIDATE_POOLS.midLayer;
  const topPool = SLOT_CANDIDATE_POOLS.top;
  const bottomsPool = SLOT_CANDIDATE_POOLS.bottoms;
  const shoesPool = SLOT_CANDIDATE_POOLS.shoes;
  const tieColorPool = ['burgundy', 'navy', 'forest-green', 'charcoal', 'rust', 'teal', 'plum'];
  const hatColorPool = ['navy', 'charcoal', 'olive', 'cream', 'stone', 'camel', 'black'];

  const approved: { outfit: OutfitState; score: number; label: string }[] = [];
  let bestFallback: { outfit: OutfitState; score: number; label: string } | null = null;

  for (let attempt = 0; attempt < 90; attempt++) {
    const jacket =
      hasOuter && !lockedSlots.has('jacket') ? pick(jacketPool) : current.jacket;
    const midLayer =
      hasMid && !lockedSlots.has('midLayer')
        ? pick(midPool)
        : getSlotColorId(current, 'midLayer');
    const top = !lockedSlots.has('top') ? pick(topPool) : current.top;
    const bottoms = !lockedSlots.has('bottoms') ? pick(bottomsPool) : current.bottoms;
    const shoes = !lockedSlots.has('shoes') ? pick(shoesPool) : current.shoes;

    // Sync unlocked belt cleanly with footwear/bottoms
    const belt =
      hasBelt && !beltLocked
        ? getDefaultBeltColor({ ...current, bottoms, shoes })
        : getSlotColorId(current, 'belt');

    // Sync unlocked active accessories harmoniously
    const nextAcc = {
      ...acc,
      neckwear: { ...acc.neckwear },
      watch: { ...acc.watch },
      pocketSquare: { ...acc.pocketSquare },
      headwear: { ...acc.headwear },
      eyewear: { ...acc.eyewear },
      ...(acc.socks.explicit || acc.socks.style !== 'no-show'
        ? {
            socks: {
              style: acc.socks.style,
              color: acc.socks.color,
              pattern: acc.socks.pattern,
              patternColor: acc.socks.patternColor,
            },
          }
        : {}),
    };

    const targetMetal =
      watchLocked && acc.watch.type !== 'none'
        ? acc.watch.metal
        : beltLocked && hasBelt
        ? acc.beltMetal
        : getColor(belt).undertone === 'warm'
        ? 'gold'
        : 'silver';

    if (!beltLocked && hasBelt) {
      nextAcc.beltMetal = targetMetal;
      nextAcc.hardwareFinish = targetMetal;
    }

    if (!watchLocked && nextAcc.watch.type !== 'none') {
      nextAcc.watch.metal = targetMetal;
      if (nextAcc.watch.type === 'leather-strap') {
        const shoeFam = getLeatherFamily(shoes);
        nextAcc.watch.strapColor =
          isLeatherShoeType(types.shoesType) && shoeFam !== 'non-leather'
            ? shoes
            : belt;
      }
    }

    if (!neckLocked && nextAcc.neckwear.type !== 'none') {
      const topVal = getColor(top).value;
      const darkerTies = tieColorPool.filter((id) => getColor(id).value < topVal - 10);
      nextAcc.neckwear.color = pick(darkerTies.length > 0 ? darkerTies : tieColorPool);
    }

    if (!psLocked && nextAcc.pocketSquare.enabled && isTailoredJacket(types.outerType)) {
      nextAcc.pocketSquare.color = 'white';
      nextAcc.pocketSquare.pattern = 'bordered';
      nextAcc.pocketSquare.patternColor =
        nextAcc.neckwear.type !== 'none' ? nextAcc.neckwear.color : jacket;
    }

    if (!hatLocked && nextAcc.headwear.type !== 'none') {
      nextAcc.headwear.color =
        nextAcc.headwear.type === 'panama-hat' ? 'cream' : pick(hatColorPool);
    }

    if (!eyewearLocked && nextAcc.eyewear.style !== 'none') {
      if (
        nextAcc.eyewear.frameFinish === 'gold-wire' ||
        nextAcc.eyewear.frameFinish === 'silver-wire'
      ) {
        nextAcc.eyewear.frameFinish =
          targetMetal === 'gold' ? 'gold-wire' : 'silver-wire';
      }
      if (
        types.outerType === 'tuxedo-jacket' &&
        nextAcc.eyewear.lensMode === 'sunglasses'
      ) {
        nextAcc.eyewear.lensMode = 'optical';
      }
      if (
        isTailoredJacket(types.outerType) &&
        (nextAcc.eyewear.lensTint === 'blue-mirror' ||
          nextAcc.eyewear.lensTint === 'gold-mirror')
      ) {
        nextAcc.eyewear.lensTint = 'smoke';
      }
    }

    if (!socksLocked && nextAcc.socks && nextAcc.socks.style !== 'no-show') {
      if (
        types.shoesType === 'dress-shoes' ||
        isTailoredJacket(types.outerType)
      ) {
        nextAcc.socks.style = 'over-the-calf';
        nextAcc.socks.color = bottoms;
      } else if (types.shoesType === 'sandals') {
        nextAcc.socks.style = 'no-show';
      }
    }

    const candidate: OutfitState = {
      ...current,
      jacket,
      midLayer,
      top,
      belt,
      bottoms,
      shoes,
      accessories: nextAcc,
    };

    if (outfitSignature(candidate) === currentSig && attempt < 70) continue;

    const analysis = analyzeOutfit(candidate, profile);
    const entry = {
      outfit: candidate,
      score: analysis.score,
      label: analysis.harmonyType,
    };

    if (!bestFallback || entry.score > bestFallback.score) {
      bestFallback = entry;
    }
    if (analysis.score >= 82) {
      approved.push(entry);
      if (approved.length >= 12) break;
    }
  }

  if (approved.length > 0) {
    return pick(approved);
  }
  return (
    bestFallback ?? {
      outfit: current,
      score: analyzeOutfit(current, profile).score,
      label: 'Locked Configuration',
    }
  );
}

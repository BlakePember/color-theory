import {
  GARMENT_COLORS,
  GarmentSlot,
  OutfitState,
  SLOT_LABELS,
  getColor,
  getDefaultBeltColor,
  getSlotColorId,
} from '../data/colors';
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

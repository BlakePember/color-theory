import { useSyncExternalStore } from 'react';
import { notifyLocalDataChanged, runWithoutLocalNotify } from '../lib/localStoreBus';
import {
  OutfitState,
  PatternSlot,
  SlotPattern,
  getColor,
  getDefaultBeltColor,
  getDefaultMidColor,
  resolveGarmentTypes,
  resolveOutfitFits,
  resolveTrouserBreak,
} from './colors';
import { resolveAccessories } from './accessories';
import {
  getBaseMeta,
  getOuterMeta,
  isShortsType,
  isSuitingJacket,
  isTailoredJacket,
  isWarmWeatherShoe,
} from './garments';
import { PATTERN_SLOTS } from './patterns';
import { VerdictTone, analyzeOutfit } from '../engine/matchAnalyzer';

export type OutfitOccasion =
  | 'Casual'
  | 'Smart Casual'
  | 'Formal'
  | 'Date Night'
  | 'Warm Weather';

export const OUTFIT_OCCASIONS: OutfitOccasion[] = [
  'Casual',
  'Smart Casual',
  'Formal',
  'Date Night',
  'Warm Weather',
];

export interface SavedOutfitAnalysisSnapshot {
  verdict: string;
  verdictTone: VerdictTone;
  score: number;
  harmonyType: string;
}

export interface SavedOutfit {
  id: string;
  name: string;
  occasion?: OutfitOccasion;
  outfit: OutfitState;
  analysis: SavedOutfitAnalysisSnapshot;
  createdAt: number;
  updatedAt?: number;
}

const SAVED_OUTFITS_STORAGE_KEY = 'mens-style-blueprint-saved-outfits-v1';
const MAX_SAVED_OUTFITS = 48;

const listeners = new Set<() => void>();
let cachedList: SavedOutfit[] | null = null;

/**
 * Produces a complete, deep-cloned snapshot of OutfitState including every
 * garment type, color (curated ID or custom HSL #RRGGBB hex), pattern +
 * secondary color, and every accessory (neckwear, belt, watch/metal, pocket
 * square, headwear).
 */
export function cloneOutfitState(outfit: OutfitState): OutfitState {
  const types = resolveGarmentTypes(outfit);
  const acc = resolveAccessories(outfit);

  const clonedPatterns: Partial<Record<PatternSlot, SlotPattern>> = {};
  if (outfit.patterns) {
    for (const slot of PATTERN_SLOTS) {
      const p = outfit.patterns[slot];
      if (p && p.type && p.type !== 'solid') {
        clonedPatterns[slot] = { type: p.type, color: p.color };
      }
    }
  }

  const fits = resolveOutfitFits(outfit);
  const trouserBreak = resolveTrouserBreak(outfit);
  const clonedFabrics = outfit.fabrics ? { ...outfit.fabrics } : {};

  return {
    hasJacket: Boolean(outfit.hasJacket && types.outerType !== 'none'),
    jacket: outfit.jacket,
    outerType: types.outerType,
    hasMidLayer: Boolean(outfit.hasMidLayer && types.midType !== 'none'),
    midLayer: outfit.midLayer ?? getDefaultMidColor(outfit),
    midType: types.midType,
    top: outfit.top,
    baseType: types.baseType,
    hasBelt: Boolean(outfit.hasBelt && acc.beltStyle !== 'none'),
    belt: outfit.belt ?? getDefaultBeltColor(outfit),
    bottoms: outfit.bottoms,
    bottomsType: types.bottomsType,
    shoes: outfit.shoes,
    shoesType: types.shoesType,
    patterns: clonedPatterns,
    fits: { top: fits.top, bottoms: fits.bottoms },
    fabrics: clonedFabrics,
    trouserBreak,
    accessories: {
      neckwear: { ...acc.neckwear },
      beltStyle: acc.beltStyle,
      beltMetal: acc.beltMetal,
      watch: { ...acc.watch },
      hardwareFinish: acc.hardwareFinish,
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
    },
  };
}

export function suggestOutfitName(outfit: OutfitState): string {
  const types = resolveGarmentTypes(outfit);
  const acc = resolveAccessories(outfit);
  const outerColor = getColor(outfit.jacket).shortName;
  const topColor = getColor(outfit.top).shortName;
  const bottomsColor = getColor(outfit.bottoms).shortName;

  if (types.outerType === 'tuxedo-jacket') {
    return `${outerColor} Tuxedo Evening`;
  }
  if (isSuitingJacket(types.outerType)) {
    const tieNote =
      acc.neckwear.type !== 'none'
        ? ` & ${getColor(acc.neckwear.color).shortName} Tie`
        : '';
    return `${outerColor} Suit${tieNote}`;
  }
  if (types.baseType === 'hawaiian' || isShortsType(types.bottomsType)) {
    return `${topColor} Summer ${
      types.baseType === 'hawaiian' ? 'Resort' : 'Warm-Weather'
    }`;
  }
  if (types.outerType !== 'none') {
    return `${outerColor} ${getOuterMeta(types.outerType).shortLabel} & ${bottomsColor}`;
  }
  return `${topColor} ${getBaseMeta(types.baseType).shortLabel} & ${bottomsColor}`;
}

export function suggestOutfitOccasion(outfit: OutfitState): OutfitOccasion {
  const types = resolveGarmentTypes(outfit);
  const acc = resolveAccessories(outfit);

  if (isSuitingJacket(types.outerType)) return 'Formal';
  if (
    isShortsType(types.bottomsType) ||
    types.baseType === 'hawaiian' ||
    acc.headwear.type === 'panama-hat' ||
    isWarmWeatherShoe(types.shoesType)
  ) {
    return 'Warm Weather';
  }
  if (
    isTailoredJacket(types.outerType) ||
    types.outerType === 'overcoat' ||
    types.midType === 'turtleneck'
  ) {
    const darkPalette =
      getColor(outfit.jacket).value <= 30 && getColor(outfit.bottoms).value <= 35;
    return darkPalette ? 'Date Night' : 'Smart Casual';
  }
  if (
    types.baseType === 'oxford' ||
    types.baseType === 'polo' ||
    types.shoesType === 'loafers' ||
    types.shoesType === 'chelsea-boots'
  ) {
    return 'Smart Casual';
  }
  return 'Casual';
}

function isValidVerdictTone(val: unknown): val is VerdictTone {
  return val === 'great' || val === 'good' || val === 'caution' || val === 'clash';
}

function isValidOccasion(val: unknown): val is OutfitOccasion {
  return (
    typeof val === 'string' &&
    (OUTFIT_OCCASIONS as string[]).includes(val)
  );
}

function readFromStorage(): SavedOutfit[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SAVED_OUTFITS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is SavedOutfit =>
          Boolean(item) &&
          typeof item.id === 'string' &&
          typeof item.name === 'string' &&
          Boolean(item.outfit) &&
          typeof item.outfit.top === 'string' &&
          typeof item.outfit.bottoms === 'string' &&
          typeof item.outfit.shoes === 'string'
      )
      .map((item) => {
        const cloned = cloneOutfitState(item.outfit);
        const hasValidAnalysis =
          item.analysis &&
          typeof item.analysis.verdict === 'string' &&
          isValidVerdictTone(item.analysis.verdictTone) &&
          typeof item.analysis.score === 'number';
        const analysisSnapshot: SavedOutfitAnalysisSnapshot = hasValidAnalysis
          ? {
              verdict: item.analysis.verdict,
              verdictTone: item.analysis.verdictTone,
              score: item.analysis.score,
              harmonyType:
                typeof item.analysis.harmonyType === 'string'
                  ? item.analysis.harmonyType
                  : 'Balanced',
            }
          : (() => {
              const res = analyzeOutfit(cloned);
              return {
                verdict: res.verdict,
                verdictTone: res.verdictTone,
                score: res.score,
                harmonyType: res.harmonyType,
              };
            })();

        return {
          id: item.id,
          name: item.name.slice(0, 48),
          occasion: isValidOccasion(item.occasion) ? item.occasion : undefined,
          outfit: cloned,
          analysis: analysisSnapshot,
          createdAt: typeof item.createdAt === 'number' ? item.createdAt : Date.now(),
          updatedAt:
            typeof item.updatedAt === 'number' ? item.updatedAt : undefined,
        };
      });
  } catch {
    return [];
  }
}

function writeToStorage(list: SavedOutfit[]) {
  cachedList = list;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(SAVED_OUTFITS_STORAGE_KEY, JSON.stringify(list));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }
  listeners.forEach((fn) => fn());
  notifyLocalDataChanged('outfits');
}

export function replaceSavedOutfitsFromSync(list: SavedOutfit[]): void {
  const cleaned = list
    .filter((item) => item && typeof item.id === 'string' && item.outfit)
    .slice(0, MAX_SAVED_OUTFITS)
    .map((item) => ({
      ...item,
      outfit: cloneOutfitState(item.outfit),
    }));
  runWithoutLocalNotify(() => writeToStorage(cleaned));
}

export function getSavedOutfits(): SavedOutfit[] {
  if (cachedList === null) {
    cachedList = readFromStorage();
  }
  return cachedList;
}

export function saveOutfitToWardrobe(
  outfit: OutfitState,
  rawName: string,
  occasion?: OutfitOccasion
): SavedOutfit {
  const cloned = cloneOutfitState(outfit);
  const res = analyzeOutfit(cloned);
  const trimmed = rawName.trim();
  const finalName = (trimmed.length > 0 ? trimmed : suggestOutfitName(cloned)).slice(0, 48);

  const entry: SavedOutfit = {
    id: `fit-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: finalName,
    occasion,
    outfit: cloned,
    analysis: {
      verdict: res.verdict,
      verdictTone: res.verdictTone,
      score: res.score,
      harmonyType: res.harmonyType,
    },
    createdAt: Date.now(),
  };

  const existing = getSavedOutfits();
  writeToStorage([entry, ...existing].slice(0, MAX_SAVED_OUTFITS));
  return entry;
}

export interface UpdateSavedOutfitInput {
  name?: string;
  /** Pass null to clear occasion tag, undefined to keep existing */
  occasion?: OutfitOccasion | null;
  outfit?: OutfitState;
}

export function updateSavedOutfit(
  id: string,
  updates: UpdateSavedOutfitInput
): SavedOutfit | null {
  const existing = getSavedOutfits();
  const idx = existing.findIndex((item) => item.id === id);
  if (idx === -1) return null;

  const current = existing[idx];
  const nextOutfit = updates.outfit
    ? cloneOutfitState(updates.outfit)
    : current.outfit;
  const nextAnalysis: SavedOutfitAnalysisSnapshot = updates.outfit
    ? (() => {
        const res = analyzeOutfit(nextOutfit);
        return {
          verdict: res.verdict,
          verdictTone: res.verdictTone,
          score: res.score,
          harmonyType: res.harmonyType,
        };
      })()
    : current.analysis;

  const nextName =
    updates.name !== undefined
      ? (updates.name.trim() || current.name || suggestOutfitName(nextOutfit)).slice(0, 48)
      : current.name;

  const nextOccasion =
    updates.occasion === null
      ? undefined
      : updates.occasion !== undefined
      ? updates.occasion
      : current.occasion;

  const updated: SavedOutfit = {
    ...current,
    name: nextName,
    occasion: nextOccasion,
    outfit: nextOutfit,
    analysis: nextAnalysis,
    updatedAt: Date.now(),
  };

  const nextList = [...existing];
  nextList[idx] = updated;
  writeToStorage(nextList);
  return updated;
}

export function deleteSavedOutfit(id: string): void {
  const next = getSavedOutfits().filter((item) => item.id !== id);
  writeToStorage(next);
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (typeof window !== 'undefined') {
    const onStorage = (e: StorageEvent) => {
      if (e.key === SAVED_OUTFITS_STORAGE_KEY || e.key === null) {
        cachedList = readFromStorage();
        listener();
      }
    };
    window.addEventListener('storage', onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener('storage', onStorage);
    };
  }
  return () => {
    listeners.delete(listener);
  };
}

export function useSavedOutfits(): SavedOutfit[] {
  return useSyncExternalStore(subscribe, getSavedOutfits, getSavedOutfits);
}

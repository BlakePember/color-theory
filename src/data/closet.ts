import { useSyncExternalStore } from 'react';
import { notifyLocalDataChanged, runWithoutLocalNotify } from '../lib/localStoreBus';
import {
  BaseGarmentType,
  BottomsGarmentType,
  FabricType,
  GarmentFitType,
  GarmentPatternType,
  GarmentSlot,
  MidGarmentType,
  OuterGarmentType,
  OutfitState,
  ShoesGarmentType,
  getColor,
  getDefaultBeltColor,
  getDefaultMidColor,
  getSlotColorId,
  getSlotFabric,
  getSlotPattern,
  resolveGarmentTypes,
  resolveOutfitFits,
} from './colors';
import {
  BeltStyleType,
  HatType,
  NeckwearPatternType,
  NeckwearType,
  getBeltStyleMeta,
  getHatMeta,
  getNeckwearMeta,
  resolveAccessories,
} from './accessories';
import {
  getBaseMeta,
  getBottomsMeta,
  getMidMeta,
  getOuterMeta,
  getShoesMeta,
} from './garments';
import { isPatternSlot } from './patterns';

export type ClosetSlot =
  | 'jacket'
  | 'midLayer'
  | 'top'
  | 'bottoms'
  | 'shoes'
  | 'belt'
  | 'neckwear'
  | 'headwear';

export const CLOSET_SLOT_META: {
  id: ClosetSlot;
  label: string;
  shortLabel: string;
  requiredForBuild?: boolean;
}[] = [
  { id: 'jacket', label: 'Outer Layer', shortLabel: 'Outer' },
  { id: 'midLayer', label: 'Mid Layer', shortLabel: 'Mid' },
  { id: 'top', label: 'Base Top', shortLabel: 'Tops', requiredForBuild: true },
  { id: 'bottoms', label: 'Bottoms', shortLabel: 'Bottoms', requiredForBuild: true },
  { id: 'shoes', label: 'Shoes', shortLabel: 'Shoes', requiredForBuild: true },
  { id: 'belt', label: 'Belts', shortLabel: 'Belts' },
  { id: 'neckwear', label: 'Neckwear', shortLabel: 'Ties' },
  { id: 'headwear', label: 'Headwear', shortLabel: 'Hats' },
];

export interface ClosetItem {
  id: string;
  slot: ClosetSlot;
  garmentType: string;
  color: string;
  pattern?: GarmentPatternType | NeckwearPatternType;
  patternColor?: string;
  fit?: GarmentFitType;
  fabric?: FabricType;
  nickname: string;
  /** Lightweight compressed data URL (~240px max width WebP/JPEG) from photo scan/upload */
  thumbnailDataUrl?: string;
  /** Optional Supabase private storage path (<user_id>/<item.id>.webp) */
  photoStoragePath?: string;
  /** Optional sanitized http(s) retailer product reference link */
  storeUrl?: string;
  createdAt: number;
  updatedAt?: number;
}

export function sanitizeStoreUrl(raw?: string): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  const withProto = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : /^[a-z0-9-]+(\.[a-z0-9-]+)+/i.test(trimmed)
    ? `https://${trimmed}`
    : '';
  if (!withProto) return undefined;
  try {
    const parsed = new URL(withProto);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return undefined;
    return parsed.toString();
  } catch {
    return undefined;
  }
}

const CLOSET_STORAGE_KEY = 'mens-style-blueprint-closet-v1';
const MAX_CLOSET_ITEMS = 120;

const listeners = new Set<() => void>();
let cachedCloset: ClosetItem[] | null = null;

export function getClosetGarmentLabel(slot: ClosetSlot, garmentType: string): string {
  switch (slot) {
    case 'jacket':
      return getOuterMeta(garmentType as OuterGarmentType).shortLabel;
    case 'midLayer':
      return getMidMeta(garmentType as MidGarmentType).shortLabel;
    case 'top':
      return getBaseMeta(garmentType as BaseGarmentType).shortLabel;
    case 'bottoms':
      return getBottomsMeta(garmentType as BottomsGarmentType).shortLabel;
    case 'shoes':
      return getShoesMeta(garmentType as ShoesGarmentType).shortLabel;
    case 'belt':
      return getBeltStyleMeta(garmentType as BeltStyleType).shortLabel;
    case 'neckwear':
      return getNeckwearMeta(garmentType as NeckwearType).shortLabel;
    case 'headwear':
      return getHatMeta(garmentType as HatType).shortLabel;
  }
}

export function suggestClosetNickname(
  slot: ClosetSlot,
  garmentType: string,
  colorId: string
): string {
  const colorName = getColor(colorId).shortName;
  const typeLabel = getClosetGarmentLabel(slot, garmentType);
  return `${colorName} ${typeLabel}`;
}

function readFromStorage(): ClosetItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CLOSET_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ClosetItem =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.slot === 'string' &&
        typeof item.garmentType === 'string' &&
        typeof item.color === 'string' &&
        typeof item.nickname === 'string'
    );
  } catch {
    return [];
  }
}

function writeToStorage(list: ClosetItem[]): void {
  cachedCloset = list;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(CLOSET_STORAGE_KEY, JSON.stringify(list));
    } catch {
      // If localStorage quota is tight due to thumbnails, trim oldest thumbnails while preserving newest
      try {
        const trimmed = list.map((item, idx) =>
          idx >= 12 && item.thumbnailDataUrl
            ? { ...item, thumbnailDataUrl: undefined }
            : item
        );
        cachedCloset = trimmed;
        window.localStorage.setItem(CLOSET_STORAGE_KEY, JSON.stringify(trimmed));
      } catch {
        // Ignore storage quota / privacy mode errors
      }
    }
  }
  listeners.forEach((fn) => fn());
  notifyLocalDataChanged('closet');
}

export function replaceClosetItemsFromSync(list: ClosetItem[]): void {
  const cleaned = list
    .filter(
      (item): item is ClosetItem =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.slot === 'string' &&
        typeof item.garmentType === 'string' &&
        typeof item.color === 'string' &&
        typeof item.nickname === 'string'
    )
    .slice(0, MAX_CLOSET_ITEMS);
  runWithoutLocalNotify(() => writeToStorage(cleaned));
}

export function getClosetItems(): ClosetItem[] {
  if (cachedCloset === null) {
    cachedCloset = readFromStorage();
  }
  return cachedCloset;
}

export function addClosetItem(
  input: Omit<ClosetItem, 'id' | 'createdAt' | 'nickname'> & { nickname?: string }
): { item: ClosetItem; alreadyExisted: boolean } {
  const existing = getClosetItems();
  const nickname =
    input.nickname?.trim().slice(0, 48) ||
    suggestClosetNickname(input.slot, input.garmentType, input.color);
  const cleanStoreUrl = sanitizeStoreUrl(input.storeUrl);
  const cleanThumb =
    input.thumbnailDataUrl && input.thumbnailDataUrl.startsWith('data:image/')
      ? input.thumbnailDataUrl
      : undefined;

  const duplicateIdx = existing.findIndex(
    (c) =>
      c.slot === input.slot &&
      c.garmentType === input.garmentType &&
      c.color.toUpperCase() === input.color.toUpperCase() &&
      (c.pattern ?? 'solid') === (input.pattern ?? 'solid') &&
      (c.fabric ?? 'cotton') === (input.fabric ?? 'cotton')
  );
  if (duplicateIdx !== -1) {
    const duplicate = existing[duplicateIdx];
    const hasNewMeta =
      (cleanThumb && cleanThumb !== duplicate.thumbnailDataUrl) ||
      (cleanStoreUrl && cleanStoreUrl !== duplicate.storeUrl);
    if (hasNewMeta) {
      const upgraded: ClosetItem = {
        ...duplicate,
        nickname: input.nickname?.trim() ? nickname : duplicate.nickname,
        thumbnailDataUrl: cleanThumb ?? duplicate.thumbnailDataUrl,
        storeUrl: cleanStoreUrl ?? duplicate.storeUrl,
      };
      const next = [...existing];
      next[duplicateIdx] = upgraded;
      writeToStorage(next);
      return { item: upgraded, alreadyExisted: false };
    }
    return { item: duplicate, alreadyExisted: true };
  }

  const entry: ClosetItem = {
    ...input,
    nickname,
    thumbnailDataUrl: cleanThumb,
    storeUrl: cleanStoreUrl,
    id: `closet-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: Date.now(),
  };

  writeToStorage([entry, ...existing].slice(0, MAX_CLOSET_ITEMS));
  return { item: entry, alreadyExisted: false };
}

export function addSandboxSlotToCloset(
  outfit: OutfitState,
  slot: GarmentSlot,
  customNickname?: string
): { item: ClosetItem; alreadyExisted: boolean } | null {
  const types = resolveGarmentTypes(outfit);
  const fits = resolveOutfitFits(outfit);
  const acc = resolveAccessories(outfit);

  if (slot === 'jacket' && types.outerType === 'none') return null;
  if (slot === 'midLayer' && types.midType === 'none') return null;
  if (slot === 'belt' && acc.beltStyle === 'none') return null;

  const garmentType =
    slot === 'jacket'
      ? types.outerType
      : slot === 'midLayer'
      ? types.midType
      : slot === 'top'
      ? types.baseType
      : slot === 'bottoms'
      ? types.bottomsType
      : slot === 'shoes'
      ? types.shoesType
      : acc.beltStyle;

  const color =
    slot === 'belt'
      ? outfit.belt ?? getDefaultBeltColor(outfit)
      : slot === 'midLayer'
      ? outfit.midLayer ?? getDefaultMidColor(outfit)
      : getSlotColorId(outfit, slot);

  const pat = isPatternSlot(slot) ? getSlotPattern(outfit, slot) : undefined;
  const fabric = getSlotFabric(outfit, slot);
  const fit: GarmentFitType | undefined =
    slot === 'bottoms'
      ? fits.bottoms
      : slot === 'jacket' || slot === 'midLayer' || slot === 'top'
      ? fits.top
      : undefined;

  return addClosetItem({
    slot,
    garmentType,
    color,
    pattern: pat && pat.type !== 'solid' ? pat.type : 'solid',
    patternColor: pat && pat.type !== 'solid' ? pat.color : undefined,
    fit,
    fabric,
    nickname: customNickname,
  });
}

export function addAllActiveSandboxPiecesToCloset(outfit: OutfitState): number {
  const types = resolveGarmentTypes(outfit);
  const acc = resolveAccessories(outfit);
  let added = 0;

  const slots: GarmentSlot[] = [
    ...(types.outerType !== 'none' ? (['jacket'] as GarmentSlot[]) : []),
    ...(types.midType !== 'none' ? (['midLayer'] as GarmentSlot[]) : []),
    'top',
    'bottoms',
    'shoes',
    ...(acc.beltStyle !== 'none' ? (['belt'] as GarmentSlot[]) : []),
  ];

  for (const s of slots) {
    const res = addSandboxSlotToCloset(outfit, s);
    if (res && !res.alreadyExisted) added++;
  }

  if (acc.neckwear.type !== 'none') {
    const res = addClosetItem({
      slot: 'neckwear',
      garmentType: acc.neckwear.type,
      color: acc.neckwear.color,
      pattern: acc.neckwear.pattern,
      patternColor: acc.neckwear.pattern !== 'solid' ? acc.neckwear.patternColor : undefined,
    });
    if (!res.alreadyExisted) added++;
  }

  if (acc.headwear.type !== 'none') {
    const res = addClosetItem({
      slot: 'headwear',
      garmentType: acc.headwear.type,
      color: acc.headwear.color,
    });
    if (!res.alreadyExisted) added++;
  }

  return added;
}

export function deleteClosetItem(id: string): void {
  writeToStorage(getClosetItems().filter((i) => i.id !== id));
}

export function loadStarterCapsuleCloset(): number {
  const starter: Omit<ClosetItem, 'id' | 'createdAt'>[] = [
    { slot: 'jacket', garmentType: 'blazer', color: 'navy', fabric: 'wool-tweed', fit: 'regular', nickname: 'Navy Hopsack Blazer' },
    { slot: 'jacket', garmentType: 'overshirt', color: 'olive', fabric: 'cotton', fit: 'regular', nickname: 'Olive Twill Overshirt' },
    { slot: 'midLayer', garmentType: 'crewneck', color: 'oatmeal', fabric: 'knit', fit: 'regular', nickname: 'Oatmeal Merino Crewneck' },
    { slot: 'top', garmentType: 'oxford', color: 'white', fabric: 'cotton', fit: 'slim', nickname: 'White Oxford Button-Down' },
    { slot: 'top', garmentType: 'tshirt', color: 'cream', fabric: 'cotton', fit: 'slim', nickname: 'Cream Heavyweight Tee' },
    { slot: 'top', garmentType: 'oxford', color: 'sky-blue', fabric: 'cotton', fit: 'slim', nickname: 'Sky Blue Oxford' },
    { slot: 'bottoms', garmentType: 'jeans', color: 'indigo-denim', fabric: 'denim', fit: 'regular', nickname: 'Raw Indigo Jeans' },
    { slot: 'bottoms', garmentType: 'chinos', color: 'stone', fabric: 'cotton', fit: 'regular', nickname: 'Stone Chinos' },
    { slot: 'bottoms', garmentType: 'wool-trousers', color: 'charcoal', fabric: 'wool-tweed', fit: 'regular', nickname: 'Charcoal Wool Trousers' },
    { slot: 'shoes', garmentType: 'sneakers', color: 'white', fabric: 'smooth-leather', nickname: 'White Minimalist Sneakers' },
    { slot: 'shoes', garmentType: 'loafers', color: 'chocolate', fabric: 'suede', nickname: 'Espresso Suede Loafers' },
    { slot: 'belt', garmentType: 'casual-leather', color: 'chocolate', fabric: 'smooth-leather', nickname: 'Espresso Leather Belt' },
  ];

  let added = 0;
  for (const s of starter) {
    const res = addClosetItem(s);
    if (!res.alreadyExisted) added++;
  }
  return added;
}

export function applyClosetItemToOutfit(
  outfit: OutfitState,
  item: ClosetItem
): OutfitState {
  const acc = resolveAccessories(outfit);
  const nextPatterns = { ...(outfit.patterns ?? {}) };
  const nextFabrics = { ...(outfit.fabrics ?? {}) };
  const nextFits = { ...resolveOutfitFits(outfit) };

  if (item.slot === 'jacket') {
    if (item.fabric) nextFabrics.jacket = item.fabric;
    if (item.fit) nextFits.top = item.fit;
    if (item.pattern && item.pattern !== 'solid' && item.patternColor) {
      nextPatterns.jacket = { type: item.pattern as GarmentPatternType, color: item.patternColor };
    } else {
      delete nextPatterns.jacket;
    }
    return {
      ...outfit,
      hasJacket: true,
      jacket: item.color,
      outerType: item.garmentType as OuterGarmentType,
      patterns: nextPatterns,
      fabrics: nextFabrics,
      fits: nextFits,
    };
  }

  if (item.slot === 'midLayer') {
    if (item.fabric) nextFabrics.midLayer = item.fabric;
    if (item.fit) nextFits.top = item.fit;
    if (item.pattern && item.pattern !== 'solid' && item.patternColor) {
      nextPatterns.midLayer = { type: item.pattern as GarmentPatternType, color: item.patternColor };
    } else {
      delete nextPatterns.midLayer;
    }
    return {
      ...outfit,
      hasMidLayer: true,
      midLayer: item.color,
      midType: item.garmentType as MidGarmentType,
      patterns: nextPatterns,
      fabrics: nextFabrics,
      fits: nextFits,
    };
  }

  if (item.slot === 'top') {
    if (item.fabric) nextFabrics.top = item.fabric;
    if (item.fit) nextFits.top = item.fit;
    if (item.pattern && item.pattern !== 'solid' && item.patternColor) {
      nextPatterns.top = { type: item.pattern as GarmentPatternType, color: item.patternColor };
    } else {
      delete nextPatterns.top;
    }
    return {
      ...outfit,
      top: item.color,
      baseType: item.garmentType as BaseGarmentType,
      patterns: nextPatterns,
      fabrics: nextFabrics,
      fits: nextFits,
    };
  }

  if (item.slot === 'bottoms') {
    if (item.fabric) nextFabrics.bottoms = item.fabric;
    if (item.fit) nextFits.bottoms = item.fit;
    if (item.pattern && item.pattern !== 'solid' && item.patternColor) {
      nextPatterns.bottoms = { type: item.pattern as GarmentPatternType, color: item.patternColor };
    } else {
      delete nextPatterns.bottoms;
    }
    return {
      ...outfit,
      bottoms: item.color,
      bottomsType: item.garmentType as BottomsGarmentType,
      patterns: nextPatterns,
      fabrics: nextFabrics,
      fits: nextFits,
    };
  }

  if (item.slot === 'shoes') {
    if (item.fabric) nextFabrics.shoes = item.fabric;
    return {
      ...outfit,
      shoes: item.color,
      shoesType: item.garmentType as ShoesGarmentType,
      fabrics: nextFabrics,
    };
  }

  if (item.slot === 'belt') {
    if (item.fabric) nextFabrics.belt = item.fabric;
    return {
      ...outfit,
      hasBelt: true,
      belt: item.color,
      fabrics: nextFabrics,
      accessories: {
        ...acc,
        beltStyle: item.garmentType as BeltStyleType,
      },
    };
  }

  if (item.slot === 'neckwear') {
    return {
      ...outfit,
      accessories: {
        ...acc,
        neckwear: {
          type: item.garmentType as NeckwearType,
          color: item.color,
          pattern: (item.pattern as NeckwearPatternType) ?? 'solid',
          patternColor: item.patternColor ?? 'white',
        },
      },
    };
  }

  // headwear
  return {
    ...outfit,
    accessories: {
      ...acc,
      headwear: {
        type: item.garmentType as HatType,
        color: item.color,
      },
    },
  };
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (typeof window !== 'undefined') {
    const onStorage = (e: StorageEvent) => {
      if (e.key === CLOSET_STORAGE_KEY || e.key === null) {
        cachedCloset = readFromStorage();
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

const EMPTY_CLOSET: ClosetItem[] = [];

export function useClosetItems(): ClosetItem[] {
  return useSyncExternalStore(
    subscribe,
    getClosetItems,
    () => (typeof window === 'undefined' ? EMPTY_CLOSET : getClosetItems())
  );
}

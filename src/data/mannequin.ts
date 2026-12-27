import { useSyncExternalStore } from 'react';
import { notifyLocalDataChanged, runWithoutLocalNotify } from '../lib/localStoreBus';
import {
  BodyShapeId,
  EyeColorId,
  HairSkinContrast,
  SkinUndertone,
  isValidBodyShape,
  isValidEyeColor,
  updatePersonalProfile,
} from './personalProfile';

export type MannequinSkinToneId =
  | 'porcelain'
  | 'light'
  | 'olive'
  | 'medium'
  | 'warm-brown'
  | 'deep-brown'
  | 'ebony';

export type MannequinHairColorId =
  | 'black'
  | 'dark-brown'
  | 'light-brown'
  | 'dirty-blonde'
  | 'blonde'
  | 'auburn'
  | 'gray'
  | 'bald';

export type MannequinFacialHairId =
  | 'clean-shaven'
  | 'light-stubble'
  | 'mustache'
  | 'goatee'
  | 'short-boxed-beard'
  | 'full-beard';

export interface MannequinFacialHairMeta {
  id: MannequinFacialHairId;
  label: string;
  shortLabel: string;
  jawEffect: string;
  note: string;
}

export const MANNEQUIN_FACIAL_HAIR_STYLES: MannequinFacialHairMeta[] = [
  {
    id: 'clean-shaven',
    label: 'Clean Shaven',
    shortLabel: 'Clean',
    jawEffect: 'Sharpest, most formal jawline',
    note: 'Crisp bare jawline — classic match for Business Formal and Black Tie',
  },
  {
    id: 'light-stubble',
    label: 'Light Stubble',
    shortLabel: 'Stubble',
    jawEffect: 'Adds subtle shadow & definition without bulk',
    note: '2–3 day designer stubble — effortless smart-casual texture',
  },
  {
    id: 'mustache',
    label: 'Mustache',
    shortLabel: 'Mustache',
    jawEffect: 'Classic character focus above upper lip',
    note: 'Tailored chevron mustache — vintage heritage & creative flair',
  },
  {
    id: 'goatee',
    label: 'Goatee / Chin Beard',
    shortLabel: 'Goatee',
    jawEffect: 'Elongates chin & balances rounder cheeks',
    note: 'Framed chin beard & mustache with clean shaved cheeks',
  },
  {
    id: 'short-boxed-beard',
    label: 'Short Boxed Beard',
    shortLabel: 'Boxed Beard',
    jawEffect: 'Sculpts clean masculine jaw edges',
    note: 'Tightly trimmed beard with crisp cheeklines & two-finger neckline',
  },
  {
    id: 'full-beard',
    label: 'Full Beard',
    shortLabel: 'Full Beard',
    jawEffect: 'Adds lower-face weight & elongates round faces',
    note: 'Fuller, structured beard — bold anchor for textured fall/winter layers',
  },
];

export interface MannequinSkinToneMeta {
  id: MannequinSkinToneId;
  label: string;
  shortLabel: string;
  hex: string;
  shadowHex: string;
  strokeHex: string;
  highlightHex: string;
  suggestedUndertone: SkinUndertone;
  /** Perceptual lightness 0–100 used to infer Hair-to-Skin contrast */
  value: number;
}

export interface MannequinHairColorMeta {
  id: MannequinHairColorId;
  label: string;
  shortLabel: string;
  hex: string | null;
  strokeHex: string | null;
  highlightHex: string | null;
  /** Perceptual lightness 0–100, or null for Bald/Minimal */
  value: number | null;
}

export interface MannequinConfig {
  enabled: boolean;
  skinTone: MannequinSkinToneId;
  hairColor: MannequinHairColorId;
  eyeColor: EyeColorId;
  facialHair: MannequinFacialHairId;
  bodyShape: BodyShapeId;
}

export const MANNEQUIN_SKIN_TONES: MannequinSkinToneMeta[] = [
  {
    id: 'porcelain',
    label: 'Porcelain / Fair',
    shortLabel: 'Fair',
    hex: '#F7E2D3',
    shadowHex: '#E5C6B1',
    strokeHex: '#C9A58D',
    highlightHex: '#FDF4EC',
    suggestedUndertone: 'cool',
    value: 90,
  },
  {
    id: 'light',
    label: 'Light',
    shortLabel: 'Light',
    hex: '#EAC8B0',
    shadowHex: '#D5AC8F',
    strokeHex: '#B68C6E',
    highlightHex: '#F6E1D1',
    suggestedUndertone: 'neutral',
    value: 81,
  },
  {
    id: 'olive',
    label: 'Light-Medium / Olive',
    shortLabel: 'Olive',
    hex: '#D7AE8D',
    shadowHex: '#BE916E',
    strokeHex: '#9C7150',
    highlightHex: '#E6C6AB',
    suggestedUndertone: 'warm',
    value: 71,
  },
  {
    id: 'medium',
    label: 'Medium / Tan',
    shortLabel: 'Medium',
    hex: '#C18F67',
    shadowHex: '#A7744C',
    strokeHex: '#845836',
    highlightHex: '#D4A884',
    suggestedUndertone: 'warm',
    value: 60,
  },
  {
    id: 'warm-brown',
    label: 'Warm Brown',
    shortLabel: 'Warm Brown',
    hex: '#8E5D3E',
    shadowHex: '#73472B',
    strokeHex: '#56331D',
    highlightHex: '#A87655',
    suggestedUndertone: 'warm',
    value: 42,
  },
  {
    id: 'deep-brown',
    label: 'Deep Brown',
    shortLabel: 'Deep Brown',
    hex: '#5C3824',
    shadowHex: '#452818',
    strokeHex: '#2E190E',
    highlightHex: '#754C35',
    suggestedUndertone: 'neutral',
    value: 27,
  },
  {
    id: 'ebony',
    label: 'Rich Ebony',
    shortLabel: 'Ebony',
    hex: '#3B2216',
    shadowHex: '#29160D',
    strokeHex: '#180B06',
    highlightHex: '#543424',
    suggestedUndertone: 'cool',
    value: 17,
  },
];

export const MANNEQUIN_HAIR_COLORS: MannequinHairColorMeta[] = [
  {
    id: 'black',
    label: 'Black',
    shortLabel: 'Black',
    hex: '#1C1B1A',
    strokeHex: '#0E0E0D',
    highlightHex: '#3A3836',
    value: 10,
  },
  {
    id: 'dark-brown',
    label: 'Dark Brown',
    shortLabel: 'Dark Brown',
    hex: '#3D281C',
    strokeHex: '#24160E',
    highlightHex: '#5B3E2E',
    value: 19,
  },
  {
    id: 'light-brown',
    label: 'Light Brown',
    shortLabel: 'Light Brown',
    hex: '#7C5A3C',
    strokeHex: '#573D27',
    highlightHex: '#9C7756',
    value: 39,
  },
  {
    id: 'dirty-blonde',
    label: 'Dirty Blonde',
    shortLabel: 'Dirty Blonde',
    hex: '#9E8458',
    strokeHex: '#735D3A',
    highlightHex: '#BDA376',
    value: 54,
  },
  {
    id: 'blonde',
    label: 'Blonde',
    shortLabel: 'Blonde',
    hex: '#CFA96A',
    strokeHex: '#9C7B44',
    highlightHex: '#E4C68E',
    value: 69,
  },
  {
    id: 'auburn',
    label: 'Auburn / Red',
    shortLabel: 'Auburn',
    hex: '#8C3F25',
    strokeHex: '#612816',
    highlightHex: '#AD5A3D',
    value: 34,
  },
  {
    id: 'gray',
    label: 'Gray / Silver',
    shortLabel: 'Gray',
    hex: '#9B9FA6',
    strokeHex: '#6F737A',
    highlightHex: '#C2C5CB',
    value: 62,
  },
  {
    id: 'bald',
    label: 'Bald / Minimal',
    shortLabel: 'Bald',
    hex: null,
    strokeHex: null,
    highlightHex: null,
    value: null,
  },
];

const SKIN_BY_ID = new Map<MannequinSkinToneId, MannequinSkinToneMeta>(
  MANNEQUIN_SKIN_TONES.map((s) => [s.id, s])
);
const HAIR_BY_ID = new Map<MannequinHairColorId, MannequinHairColorMeta>(
  MANNEQUIN_HAIR_COLORS.map((h) => [h.id, h])
);
const FACIAL_HAIR_BY_ID = new Map<MannequinFacialHairId, MannequinFacialHairMeta>(
  MANNEQUIN_FACIAL_HAIR_STYLES.map((f) => [f.id, f])
);

export function getSkinToneMeta(id: MannequinSkinToneId): MannequinSkinToneMeta {
  return SKIN_BY_ID.get(id) ?? MANNEQUIN_SKIN_TONES[2];
}

export function getHairColorMeta(id: MannequinHairColorId): MannequinHairColorMeta {
  return HAIR_BY_ID.get(id) ?? MANNEQUIN_HAIR_COLORS[1];
}

export function getFacialHairMeta(
  id?: MannequinFacialHairId | null
): MannequinFacialHairMeta {
  return (id && FACIAL_HAIR_BY_ID.get(id)) || MANNEQUIN_FACIAL_HAIR_STYLES[0];
}

/**
 * Infers a suggested Personalize profile (skin undertone & hair-to-skin contrast)
 * from the active mannequin skin tone and hair color.
 */
export function inferPersonalProfileFromMannequin(
  skinToneId: MannequinSkinToneId,
  hairColorId: MannequinHairColorId
): { undertone: SkinUndertone; contrast: HairSkinContrast } {
  const skin = getSkinToneMeta(skinToneId);
  const hair = getHairColorMeta(hairColorId);

  let contrast: HairSkinContrast;
  if (hair.value === null) {
    // Bald / minimal: natural facial contrast is typically softer / tonal
    contrast = skin.value >= 75 || skin.value <= 30 ? 'low' : 'medium';
  } else {
    const diff = Math.abs(skin.value - hair.value);
    if (diff >= 52) {
      contrast = 'high';
    } else if (diff >= 26) {
      contrast = 'medium';
    } else {
      contrast = 'low';
    }
  }

  return {
    undertone: skin.suggestedUndertone,
    contrast,
  };
}

const MANNEQUIN_STORAGE_KEY = 'mens-style-blueprint-mannequin-v1';

const DEFAULT_MANNEQUIN_CONFIG: MannequinConfig = {
  enabled: false,
  skinTone: 'olive',
  hairColor: 'dark-brown',
  eyeColor: 'brown',
  facialHair: 'clean-shaven',
  bodyShape: 'trapezoid',
};

const listeners = new Set<() => void>();
let cachedConfig: MannequinConfig | null = null;

function isValidSkinTone(val: unknown): val is MannequinSkinToneId {
  return typeof val === 'string' && SKIN_BY_ID.has(val as MannequinSkinToneId);
}

function isValidHairColor(val: unknown): val is MannequinHairColorId {
  return typeof val === 'string' && HAIR_BY_ID.has(val as MannequinHairColorId);
}

function isValidFacialHair(val: unknown): val is MannequinFacialHairId {
  return typeof val === 'string' && FACIAL_HAIR_BY_ID.has(val as MannequinFacialHairId);
}

function readFromStorage(): MannequinConfig {
  if (typeof window === 'undefined') return DEFAULT_MANNEQUIN_CONFIG;
  try {
    const raw = window.localStorage.getItem(MANNEQUIN_STORAGE_KEY);
    if (!raw) return DEFAULT_MANNEQUIN_CONFIG;
    const parsed = JSON.parse(raw) as Partial<MannequinConfig>;
    return {
      enabled: Boolean(parsed.enabled),
      skinTone: isValidSkinTone(parsed.skinTone)
        ? parsed.skinTone
        : DEFAULT_MANNEQUIN_CONFIG.skinTone,
      hairColor: isValidHairColor(parsed.hairColor)
        ? parsed.hairColor
        : DEFAULT_MANNEQUIN_CONFIG.hairColor,
      eyeColor: isValidEyeColor(parsed.eyeColor)
        ? parsed.eyeColor
        : DEFAULT_MANNEQUIN_CONFIG.eyeColor,
      facialHair: isValidFacialHair(parsed.facialHair)
        ? parsed.facialHair
        : DEFAULT_MANNEQUIN_CONFIG.facialHair,
      bodyShape: isValidBodyShape(parsed.bodyShape)
        ? parsed.bodyShape
        : DEFAULT_MANNEQUIN_CONFIG.bodyShape,
    };
  } catch {
    return DEFAULT_MANNEQUIN_CONFIG;
  }
}

function writeToStorage(next: MannequinConfig) {
  cachedConfig = next;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(MANNEQUIN_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota / privacy mode errors
    }
  }
  listeners.forEach((fn) => fn());
  notifyLocalDataChanged('profile');
}

export function replaceMannequinConfigFromSync(
  incoming: Partial<MannequinConfig>
): void {
  const sanitized: MannequinConfig = {
    enabled: Boolean(incoming.enabled),
    skinTone: isValidSkinTone(incoming.skinTone)
      ? incoming.skinTone
      : DEFAULT_MANNEQUIN_CONFIG.skinTone,
    hairColor: isValidHairColor(incoming.hairColor)
      ? incoming.hairColor
      : DEFAULT_MANNEQUIN_CONFIG.hairColor,
    eyeColor: isValidEyeColor(incoming.eyeColor)
      ? incoming.eyeColor
      : DEFAULT_MANNEQUIN_CONFIG.eyeColor,
    facialHair: isValidFacialHair(incoming.facialHair)
      ? incoming.facialHair
      : DEFAULT_MANNEQUIN_CONFIG.facialHair,
    bodyShape: isValidBodyShape(incoming.bodyShape)
      ? incoming.bodyShape
      : DEFAULT_MANNEQUIN_CONFIG.bodyShape,
  };
  runWithoutLocalNotify(() => writeToStorage(sanitized));
}

export function getMannequinConfig(): MannequinConfig {
  if (cachedConfig === null) {
    cachedConfig = readFromStorage();
  }
  return cachedConfig;
}

export function updateMannequinConfig(patch: Partial<MannequinConfig>): void {
  const prev = getMannequinConfig();
  writeToStorage({ ...prev, ...patch });
}

/**
 * Updates Eye Color synchronously across both the Studio Mannequin and the Personalize profile.
 */
export function updateSyncedEyeColor(
  eyeColor: EyeColorId,
  options?: { enablePersonalize?: boolean; enableMannequin?: boolean }
): void {
  updateMannequinConfig({
    eyeColor,
    ...(options?.enableMannequin ? { enabled: true } : {}),
  });
  updatePersonalProfile({
    eyeColor,
    ...(options?.enablePersonalize ? { enabled: true } : {}),
  });
}

/**
 * Updates Body Shape synchronously across both the Studio Mannequin and the Personalize profile.
 */
export function updateSyncedBodyShape(
  bodyShape: BodyShapeId,
  options?: { enablePersonalize?: boolean; enableMannequin?: boolean }
): void {
  updateMannequinConfig({
    bodyShape,
    ...(options?.enableMannequin ? { enabled: true } : {}),
  });
  updatePersonalProfile({
    bodyShape,
    ...(options?.enablePersonalize ? { enabled: true } : {}),
  });
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (typeof window !== 'undefined') {
    const onStorage = (e: StorageEvent) => {
      if (e.key === MANNEQUIN_STORAGE_KEY || e.key === null) {
        cachedConfig = readFromStorage();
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

export function useMannequinConfig(): MannequinConfig {
  return useSyncExternalStore(
    subscribe,
    getMannequinConfig,
    () => (typeof window === 'undefined' ? DEFAULT_MANNEQUIN_CONFIG : getMannequinConfig())
  );
}

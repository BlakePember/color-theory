import { useSyncExternalStore } from 'react';

export type SkinUndertone = 'warm' | 'cool' | 'neutral';
export type HairSkinContrast = 'high' | 'medium' | 'low';
export type EyeColorId = 'blue' | 'green' | 'hazel' | 'brown' | 'amber' | 'gray';

export interface EyeColorMeta {
  id: EyeColorId;
  label: string;
  shortLabel: string;
  hex: string;
  ringHex: string;
  fleckHex: string;
  popSummary: string;
}

export const EYE_COLORS: EyeColorMeta[] = [
  {
    id: 'blue',
    label: 'Blue',
    shortLabel: 'Blue',
    hex: '#3E7CB1',
    ringHex: '#1F496E',
    fleckHex: '#84BBE4',
    popSummary: 'Pops with warm terracotta, rust, camel & cognac; echoes navy & sky blue',
  },
  {
    id: 'green',
    label: 'Green',
    shortLabel: 'Green',
    hex: '#4A7F58',
    ringHex: '#284C32',
    fleckHex: '#93BE91',
    popSummary: 'Pops with burgundy, plum, mauve & rust; echoes olive & forest green',
  },
  {
    id: 'hazel',
    label: 'Hazel',
    shortLabel: 'Hazel',
    hex: '#7A6C3B',
    ringHex: '#433C1F',
    fleckHex: '#B6A251',
    popSummary: 'Pulls green & gold flecks with olive, forest, mustard, burgundy & warm brown',
  },
  {
    id: 'brown',
    label: 'Brown',
    shortLabel: 'Brown',
    hex: '#5D3C24',
    ringHex: '#331E10',
    fleckHex: '#8F623E',
    popSummary: 'Shines with cobalt blue, emerald, burgundy, cream & rich earth tones',
  },
  {
    id: 'amber',
    label: 'Amber',
    shortLabel: 'Amber',
    hex: '#A96B24',
    ringHex: '#663D0F',
    fleckHex: '#DE9F4A',
    popSummary: 'Pops with deep navy, teal & forest green; echoes warm espresso & copper',
  },
  {
    id: 'gray',
    label: 'Gray / Blue-Gray',
    shortLabel: 'Gray',
    hex: '#6C7E8E',
    ringHex: '#3E4C58',
    fleckHex: '#ABB9C5',
    popSummary: 'Clarifies with slate, charcoal, icy blue, deep navy & cool muted neutrals',
  },
];

const EYE_COLOR_BY_ID = new Map<EyeColorId, EyeColorMeta>(
  EYE_COLORS.map((e) => [e.id, e])
);

export function isValidEyeColor(val: unknown): val is EyeColorId {
  return typeof val === 'string' && EYE_COLOR_BY_ID.has(val as EyeColorId);
}

export function getEyeColorMeta(id?: EyeColorId | null): EyeColorMeta {
  return (id && EYE_COLOR_BY_ID.get(id)) || EYE_COLORS[3]; // Brown default
}

export interface PersonalStyleProfile {
  enabled: boolean;
  undertone: SkinUndertone;
  contrast: HairSkinContrast;
  eyeColor: EyeColorId;
}

export const SKIN_UNDERTONES: {
  id: SkinUndertone;
  label: string;
  hint: string;
}[] = [
  { id: 'warm', label: 'Warm', hint: 'Golden, olive, or peachy skin tones; gold jewelry flatters' },
  { id: 'cool', label: 'Cool', hint: 'Rosy, pink, or bluish undertones; silver/steel flatters' },
  { id: 'neutral', label: 'Neutral', hint: 'Balanced mix of warm & cool; both gold & silver work' },
];

export const CONTRAST_LEVELS: {
  id: HairSkinContrast;
  label: string;
  hint: string;
}[] = [
  { id: 'high', label: 'High', hint: 'Dark hair + light skin (crisp high-contrast outfits shine)' },
  { id: 'medium', label: 'Medium', hint: 'Medium hair + medium/light skin (balanced contrast)' },
  { id: 'low', label: 'Low', hint: 'Light hair + light skin, or dark hair + deep skin (tonal shines)' },
];

const PERSONAL_PROFILE_KEY = 'mens-style-blueprint-personal-profile-v1';

const DEFAULT_PROFILE: PersonalStyleProfile = {
  enabled: false,
  undertone: 'neutral',
  contrast: 'medium',
  eyeColor: 'brown',
};

const listeners = new Set<() => void>();
let cachedProfile: PersonalStyleProfile | null = null;

function readFromStorage(): PersonalStyleProfile {
  if (typeof window === 'undefined') return DEFAULT_PROFILE;
  try {
    const raw = window.localStorage.getItem(PERSONAL_PROFILE_KEY);
    if (!raw) return DEFAULT_PROFILE;
    const parsed = JSON.parse(raw) as Partial<PersonalStyleProfile>;
    const undertone: SkinUndertone =
      parsed.undertone === 'warm' || parsed.undertone === 'cool' || parsed.undertone === 'neutral'
        ? parsed.undertone
        : 'neutral';
    const contrast: HairSkinContrast =
      parsed.contrast === 'high' || parsed.contrast === 'medium' || parsed.contrast === 'low'
        ? parsed.contrast
        : 'medium';
    const eyeColor: EyeColorId = isValidEyeColor(parsed.eyeColor)
      ? parsed.eyeColor
      : 'brown';
    return {
      enabled: Boolean(parsed.enabled),
      undertone,
      contrast,
      eyeColor,
    };
  } catch {
    return DEFAULT_PROFILE;
  }
}

function writeToStorage(next: PersonalStyleProfile) {
  cachedProfile = next;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(PERSONAL_PROFILE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota / privacy mode errors
    }
  }
  listeners.forEach((fn) => fn());
}

export function getPersonalProfile(): PersonalStyleProfile {
  if (cachedProfile === null) {
    cachedProfile = readFromStorage();
  }
  return cachedProfile;
}

export function updatePersonalProfile(patch: Partial<PersonalStyleProfile>): void {
  const prev = getPersonalProfile();
  writeToStorage({ ...prev, ...patch });
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (typeof window !== 'undefined') {
    const onStorage = (e: StorageEvent) => {
      if (e.key === PERSONAL_PROFILE_KEY || e.key === null) {
        cachedProfile = readFromStorage();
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

export function usePersonalProfile(): PersonalStyleProfile {
  return useSyncExternalStore(
    subscribe,
    getPersonalProfile,
    () => (typeof window === 'undefined' ? DEFAULT_PROFILE : getPersonalProfile())
  );
}

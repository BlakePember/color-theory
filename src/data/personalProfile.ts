import { useSyncExternalStore } from 'react';

export type SkinUndertone = 'warm' | 'cool' | 'neutral';
export type HairSkinContrast = 'high' | 'medium' | 'low';

export interface PersonalStyleProfile {
  enabled: boolean;
  undertone: SkinUndertone;
  contrast: HairSkinContrast;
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
    return {
      enabled: Boolean(parsed.enabled),
      undertone,
      contrast,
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

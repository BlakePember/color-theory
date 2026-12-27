import { useSyncExternalStore } from 'react';
import { notifyLocalDataChanged, runWithoutLocalNotify } from '../lib/localStoreBus';

export type SkinUndertone = 'warm' | 'cool' | 'neutral';
export type HairSkinContrast = 'high' | 'medium' | 'low';
export type EyeColorId = 'blue' | 'green' | 'hazel' | 'brown' | 'amber' | 'gray';
export type BodyShapeId =
  | 'trapezoid'
  | 'inverted-triangle'
  | 'rectangle'
  | 'oval'
  | 'triangle';

export interface BodyShapeMeta {
  id: BodyShapeId;
  label: string;
  shortLabel: string;
  proportionSummary: string;
  goal: string;
  best: string[];
  watchOut: string[];
}

export const BODY_SHAPES: BodyShapeMeta[] = [
  {
    id: 'trapezoid',
    label: 'Trapezoid',
    shortLabel: 'Trapezoid',
    proportionSummary: 'Broad shoulders, slightly narrower waist — naturally balanced',
    goal: 'Maintain your natural balance without hiding your frame.',
    best: [
      'Tailored/regular-fit blazers, shirts, and straight-leg trousers',
      'Clean collars (OCBD, spread, polo) and classic 2–3 piece layering',
      'Subtle waist suppression that skims rather than clings',
    ],
    watchOut: [
      'Overly boxy or oversized cuts that erase natural taper',
      'Ultra-skinny trousers that unbalance medium-broad shoulders',
    ],
  },
  {
    id: 'inverted-triangle',
    label: 'Inverted Triangle',
    shortLabel: 'Inv. Triangle',
    proportionSummary: 'Broad chest & shoulders, narrow waist/hips — athletic V-taper',
    goal: 'Balance broad shoulders with the lower half instead of amplifying top bulk.',
    best: [
      'Unstructured, soft-shoulder blazers and open V-necklines / polos',
      'Straight or relaxed-taper trousers that add clean visual weight below',
      'Lighter or textured bottoms (stone chinos, light-mid denim) with darker tops',
    ],
    watchOut: [
      'Heavy structured shoulder pads or double-breasted boxy jackets',
      'Skinny jeans or loud horizontal chest stripes that widen the upper torso',
    ],
  },
  {
    id: 'rectangle',
    label: 'Rectangle / Square',
    shortLabel: 'Rectangle',
    proportionSummary: 'Shoulders, chest, and waist roughly the same width',
    goal: 'Create subtle shoulder definition and a clean downward taper.',
    best: [
      'Structured blazers, overshirts, and layered jackets that broaden the shoulder line',
      'Subtle chest pockets, collars, or horizontal top accents',
      'Clean straight or lightly tapered trousers that sharpen the waist-to-hem line',
    ],
    watchOut: [
      'Shapeless drop-shoulder tees worn solo with no layer structure',
      'Boxy double-breasted coats that emphasize straight vertical edges',
    ],
  },
  {
    id: 'oval',
    label: 'Oval / Round',
    shortLabel: 'Oval / Round',
    proportionSummary: 'Fuller midsection relative to shoulders and lower legs',
    goal: 'Lengthen the torso with crisp vertical lines and keep the waistline unbroken.',
    best: [
      'Open-front outer layers (blazers, overcoats, overshirts) that frame two clean vertical edges',
      'Monochrome or low-contrast tonal palettes and subtle vertical stripes',
      'Mid-rise straight-leg trousers worn cleanly at the waist with minimal belt contrast',
    ],
    watchOut: [
      'High-contrast belts or loud horizontal midsection stripes that visually slice the torso',
      'Tight clingy knits or overly tapered skinny ankles that accentuate upper fullness',
    ],
  },
  {
    id: 'triangle',
    label: 'Triangle',
    shortLabel: 'Triangle',
    proportionSummary: 'Narrower shoulders with fuller hips and waist',
    goal: 'Draw the eye upward and build crisp structure across the shoulder line.',
    best: [
      'Structured shoulders (tailored blazers, overshirts, coats) and crisp collars',
      'Lighter, detailed, or layered tops paired with darker straight-leg bottoms',
      'Vertical lapels, ties, or clean chest details that pull focus toward the face',
    ],
    watchOut: [
      'Bright, busy, or heavily patterned trousers that pull visual weight downward',
      'Skinny/tight bottoms or slouchy unstructured tops that narrow the shoulders',
    ],
  },
];

const BODY_SHAPE_BY_ID = new Map<BodyShapeId, BodyShapeMeta>(
  BODY_SHAPES.map((b) => [b.id, b])
);

export function isValidBodyShape(val: unknown): val is BodyShapeId {
  return typeof val === 'string' && BODY_SHAPE_BY_ID.has(val as BodyShapeId);
}

export function getBodyShapeMeta(id?: BodyShapeId | null): BodyShapeMeta {
  return (id && BODY_SHAPE_BY_ID.get(id)) || BODY_SHAPES[0]; // Trapezoid default
}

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
  bodyShape: BodyShapeId;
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
  bodyShape: 'trapezoid',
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
    const bodyShape: BodyShapeId = isValidBodyShape(parsed.bodyShape)
      ? parsed.bodyShape
      : 'trapezoid';
    return {
      enabled: Boolean(parsed.enabled),
      undertone,
      contrast,
      eyeColor,
      bodyShape,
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
  notifyLocalDataChanged('profile');
}

export function replacePersonalProfileFromSync(
  incoming: Partial<PersonalStyleProfile>
): void {
  const merged: PersonalStyleProfile = {
    enabled: Boolean(incoming.enabled),
    undertone:
      incoming.undertone === 'warm' ||
      incoming.undertone === 'cool' ||
      incoming.undertone === 'neutral'
        ? incoming.undertone
        : 'neutral',
    contrast:
      incoming.contrast === 'high' ||
      incoming.contrast === 'medium' ||
      incoming.contrast === 'low'
        ? incoming.contrast
        : 'medium',
    eyeColor: isValidEyeColor(incoming.eyeColor) ? incoming.eyeColor : 'brown',
    bodyShape: isValidBodyShape(incoming.bodyShape)
      ? incoming.bodyShape
      : 'trapezoid',
  };
  runWithoutLocalNotify(() => writeToStorage(merged));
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

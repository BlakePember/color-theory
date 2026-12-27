import { useSyncExternalStore } from 'react';
import { notifyLocalDataChanged, runWithoutLocalNotify } from '../lib/localStoreBus';
import { OutfitState } from './colors';
import { cloneOutfitState } from './savedOutfits';

export type TripWeather = 'warm' | 'mild' | 'cold' | 'mixed';

export type TripVibe = 'casual' | 'smart-casual' | 'business' | 'formal';

export const TRIP_WEATHER_OPTIONS: {
  id: TripWeather;
  label: string;
  tempHint: string;
}[] = [
  { id: 'warm', label: 'Warm', tempHint: '72°F+ · Linen, shorts & breathable cotton' },
  { id: 'mild', label: 'Mild', tempHint: '55–72°F · Light layers, chinos & blazers' },
  { id: 'cold', label: 'Cold', tempHint: 'Under 55°F · Knitwear, wool & overcoats' },
  { id: 'mixed', label: 'Mixed', tempHint: 'Variable temps · Versatile 3-layer capsule' },
];

export const TRIP_VIBE_OPTIONS: {
  id: TripVibe;
  label: string;
  shortLabel: string;
}[] = [
  { id: 'casual', label: 'Casual', shortLabel: 'Casual' },
  { id: 'smart-casual', label: 'Smart Casual', shortLabel: 'Smart Casual' },
  { id: 'business', label: 'Business', shortLabel: 'Business' },
  { id: 'formal', label: 'Formal / Night Out', shortLabel: 'Formal / Night' },
];

export type PackingCategory =
  | 'outerwear'
  | 'tops'
  | 'bottoms'
  | 'footwear'
  | 'accessories'
  | 'essentials';

export const PACKING_CATEGORY_META: {
  id: PackingCategory;
  label: string;
}[] = [
  { id: 'outerwear', label: 'Outerwear' },
  { id: 'tops', label: 'Tops & Layers' },
  { id: 'bottoms', label: 'Bottoms' },
  { id: 'footwear', label: 'Footwear' },
  { id: 'accessories', label: 'Accessories' },
  { id: 'essentials', label: 'Essentials & Basics' },
];

export interface TripSlotAssignment {
  label: string;
  outfit: OutfitState;
  source?: 'saved' | 'sandbox' | 'capsule' | 'closet';
  savedOutfitId?: string;
}

export interface TripDayPlan {
  dayNumber: number;
  morning: TripSlotAssignment | null;
  eveningEnabled: boolean;
  evening: TripSlotAssignment | null;
}

export interface CustomPackingItem {
  id: string;
  label: string;
  quantity: number;
  category: PackingCategory;
}

export interface TripPlan {
  id: string;
  name: string;
  days: number;
  weather: TripWeather;
  vibes: TripVibe[];
  dayPlans: TripDayPlan[];
  checkedItemIds: string[];
  customItems: CustomPackingItem[];
  createdAt: number;
  updatedAt: number;
}

const TRIPS_STORAGE_KEY = 'mens-style-blueprint-trips-v1';
const MAX_SAVED_TRIPS = 20;

const listeners = new Set<() => void>();
let cachedTrips: TripPlan[] | null = null;

function isValidWeather(val: unknown): val is TripWeather {
  return val === 'warm' || val === 'mild' || val === 'cold' || val === 'mixed';
}

function isValidVibe(val: unknown): val is TripVibe {
  return (
    val === 'casual' ||
    val === 'smart-casual' ||
    val === 'business' ||
    val === 'formal'
  );
}

function isValidCategory(val: unknown): val is PackingCategory {
  return (
    val === 'outerwear' ||
    val === 'tops' ||
    val === 'bottoms' ||
    val === 'footwear' ||
    val === 'accessories' ||
    val === 'essentials'
  );
}

export function clampTripDays(days: number): number {
  if (!Number.isFinite(days)) return 3;
  return Math.max(1, Math.min(14, Math.round(days)));
}

export function normalizeDayPlans(
  existing: TripDayPlan[] | undefined,
  days: number
): TripDayPlan[] {
  const count = clampTripDays(days);
  const result: TripDayPlan[] = [];
  for (let i = 1; i <= count; i++) {
    const found = existing?.find((d) => d.dayNumber === i) ?? existing?.[i - 1];
    result.push({
      dayNumber: i,
      morning: found?.morning
        ? {
            ...found.morning,
            outfit: cloneOutfitState(found.morning.outfit),
          }
        : null,
      eveningEnabled: Boolean(found?.eveningEnabled || found?.evening),
      evening: found?.evening
        ? {
            ...found.evening,
            outfit: cloneOutfitState(found.evening.outfit),
          }
        : null,
    });
  }
  return result;
}

function sanitizeSlot(raw: unknown): TripSlotAssignment | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const outfitRaw = obj.outfit as Record<string, unknown> | undefined;
  if (
    !outfitRaw ||
    typeof outfitRaw.top !== 'string' ||
    typeof outfitRaw.bottoms !== 'string' ||
    typeof outfitRaw.shoes !== 'string'
  ) {
    return null;
  }
  return {
    label: typeof obj.label === 'string' && obj.label.trim() ? obj.label.slice(0, 60) : 'Planned Outfit',
    outfit: cloneOutfitState(outfitRaw as unknown as OutfitState),
    source:
      obj.source === 'saved' ||
      obj.source === 'sandbox' ||
      obj.source === 'capsule' ||
      obj.source === 'closet'
        ? obj.source
        : undefined,
    savedOutfitId: typeof obj.savedOutfitId === 'string' ? obj.savedOutfitId : undefined,
  };
}

function readFromStorage(): TripPlan[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(TRIPS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((t): t is Record<string, unknown> => Boolean(t) && typeof t === 'object' && typeof t.id === 'string')
      .map((t) => {
        const days = clampTripDays(typeof t.days === 'number' ? t.days : 3);
        const rawVibes = Array.isArray(t.vibes) ? t.vibes.filter(isValidVibe) : [];
        const vibes: TripVibe[] = rawVibes.length > 0 ? rawVibes : ['smart-casual'];
        const rawDays = Array.isArray(t.dayPlans)
          ? t.dayPlans.map((d, idx) => {
              const dObj = (d && typeof d === 'object' ? d : {}) as Record<string, unknown>;
              const morning = sanitizeSlot(dObj.morning);
              const evening = sanitizeSlot(dObj.evening);
              return {
                dayNumber: typeof dObj.dayNumber === 'number' ? dObj.dayNumber : idx + 1,
                morning,
                eveningEnabled: Boolean(dObj.eveningEnabled || evening),
                evening,
              };
            })
          : [];
        const checkedItemIds = Array.isArray(t.checkedItemIds)
          ? t.checkedItemIds.filter((x): x is string => typeof x === 'string')
          : [];
        const customItems: CustomPackingItem[] = Array.isArray(t.customItems)
          ? t.customItems
              .filter(
                (c): c is Record<string, unknown> =>
                  Boolean(c) &&
                  typeof c === 'object' &&
                  typeof c.id === 'string' &&
                  typeof c.label === 'string'
              )
              .map((c) => ({
                id: c.id as string,
                label: (c.label as string).slice(0, 64),
                quantity:
                  typeof c.quantity === 'number' && c.quantity >= 1
                    ? Math.min(20, Math.round(c.quantity))
                    : 1,
                category: isValidCategory(c.category) ? c.category : 'essentials',
              }))
          : [];

        return {
          id: t.id as string,
          name:
            typeof t.name === 'string' && t.name.trim()
              ? t.name.slice(0, 56)
              : 'Untitled Trip',
          days,
          weather: isValidWeather(t.weather) ? t.weather : 'mild',
          vibes,
          dayPlans: normalizeDayPlans(rawDays, days),
          checkedItemIds,
          customItems,
          createdAt: typeof t.createdAt === 'number' ? t.createdAt : Date.now(),
          updatedAt: typeof t.updatedAt === 'number' ? t.updatedAt : Date.now(),
        };
      });
  } catch {
    return [];
  }
}

function writeToStorage(trips: TripPlan[]) {
  cachedTrips = trips;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(TRIPS_STORAGE_KEY, JSON.stringify(trips));
    } catch {
      // Ignore storage quota or private mode errors
    }
  }
  listeners.forEach((fn) => fn());
  notifyLocalDataChanged('trips');
}

export function replaceTripsFromSync(trips: TripPlan[]): void {
  const cleaned = trips
    .filter((t): t is TripPlan => Boolean(t) && typeof t.id === 'string')
    .slice(0, MAX_SAVED_TRIPS);
  runWithoutLocalNotify(() => writeToStorage(cleaned));
}

export function getSavedTrips(): TripPlan[] {
  if (cachedTrips === null) {
    cachedTrips = readFromStorage();
  }
  return cachedTrips;
}

export interface CreateTripInput {
  name?: string;
  days?: number;
  weather?: TripWeather;
  vibes?: TripVibe[];
}

export function createTripPlan(input?: CreateTripInput): TripPlan {
  const days = clampTripDays(input?.days ?? 3);
  const vibes: TripVibe[] =
    input?.vibes && input.vibes.length > 0 ? input.vibes : ['casual', 'smart-casual'];
  const now = Date.now();
  const trip: TripPlan = {
    id: `trip-${now}-${Math.random().toString(36).slice(2, 6)}`,
    name: (input?.name?.trim() || 'Weekend in NYC').slice(0, 56),
    days,
    weather: input?.weather ?? 'mild',
    vibes,
    dayPlans: normalizeDayPlans([], days),
    checkedItemIds: [],
    customItems: [],
    createdAt: now,
    updatedAt: now,
  };
  const next = [trip, ...getSavedTrips()].slice(0, MAX_SAVED_TRIPS);
  writeToStorage(next);
  return trip;
}

export function updateTripPlan(
  tripId: string,
  updater: (current: TripPlan) => TripPlan
): TripPlan | null {
  const existing = getSavedTrips();
  const idx = existing.findIndex((t) => t.id === tripId);
  if (idx === -1) return null;
  const updatedRaw = updater(existing[idx]);
  const days = clampTripDays(updatedRaw.days);
  const updated: TripPlan = {
    ...updatedRaw,
    name: updatedRaw.name.slice(0, 56),
    days,
    vibes: updatedRaw.vibes.length > 0 ? updatedRaw.vibes : ['casual'],
    dayPlans: normalizeDayPlans(updatedRaw.dayPlans, days),
    updatedAt: Date.now(),
  };
  const next = [...existing];
  next[idx] = updated;
  writeToStorage(next);
  return updated;
}

export function deleteTripPlan(tripId: string): void {
  const next = getSavedTrips().filter((t) => t.id !== tripId);
  writeToStorage(next);
}

export function setTripDaySlot(
  tripId: string,
  dayNumber: number,
  period: 'morning' | 'evening',
  assignment: TripSlotAssignment | null
): TripPlan | null {
  return updateTripPlan(tripId, (cur) => ({
    ...cur,
    dayPlans: cur.dayPlans.map((d) => {
      if (d.dayNumber !== dayNumber) return d;
      if (period === 'morning') {
        return {
          ...d,
          morning: assignment
            ? { ...assignment, outfit: cloneOutfitState(assignment.outfit) }
            : null,
        };
      }
      return {
        ...d,
        eveningEnabled: assignment ? true : d.eveningEnabled,
        evening: assignment
          ? { ...assignment, outfit: cloneOutfitState(assignment.outfit) }
          : null,
      };
    }),
  }));
}

export function toggleTripDayEvening(
  tripId: string,
  dayNumber: number,
  enabled?: boolean
): TripPlan | null {
  return updateTripPlan(tripId, (cur) => ({
    ...cur,
    dayPlans: cur.dayPlans.map((d) => {
      if (d.dayNumber !== dayNumber) return d;
      const nextEnabled = enabled ?? !d.eveningEnabled;
      return {
        ...d,
        eveningEnabled: nextEnabled,
        evening: nextEnabled ? d.evening : null,
      };
    }),
  }));
}

export function toggleTripItemPacked(tripId: string, itemKey: string): TripPlan | null {
  return updateTripPlan(tripId, (cur) => {
    const has = cur.checkedItemIds.includes(itemKey);
    return {
      ...cur,
      checkedItemIds: has
        ? cur.checkedItemIds.filter((k) => k !== itemKey)
        : [...cur.checkedItemIds, itemKey],
    };
  });
}

export function addTripCustomItem(
  tripId: string,
  rawLabel: string,
  quantity = 1,
  category: PackingCategory = 'essentials'
): TripPlan | null {
  const label = rawLabel.trim().slice(0, 64);
  if (!label) return null;
  const custom: CustomPackingItem = {
    id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    label,
    quantity: Math.max(1, Math.min(20, Math.round(quantity))),
    category,
  };
  return updateTripPlan(tripId, (cur) => ({
    ...cur,
    customItems: [...cur.customItems, custom],
  }));
}

export function removeTripCustomItem(tripId: string, customItemId: string): TripPlan | null {
  return updateTripPlan(tripId, (cur) => ({
    ...cur,
    customItems: cur.customItems.filter((c) => c.id !== customItemId),
    checkedItemIds: cur.checkedItemIds.filter((k) => k !== `custom:${customItemId}`),
  }));
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (typeof window !== 'undefined') {
    const onStorage = (e: StorageEvent) => {
      if (e.key === TRIPS_STORAGE_KEY || e.key === null) {
        cachedTrips = readFromStorage();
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

export function useSavedTrips(): TripPlan[] {
  return useSyncExternalStore(subscribe, getSavedTrips, getSavedTrips);
}

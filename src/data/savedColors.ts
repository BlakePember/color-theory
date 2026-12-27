import { useSyncExternalStore } from 'react';
import { notifyLocalDataChanged, runWithoutLocalNotify } from '../lib/localStoreBus';
import { describeCustomColorName, hexToHsl, normalizeHex } from './colorMath';

export interface SavedCustomColor {
  id: string;
  hex: string;
  name: string;
  createdAt: number;
}

const SAVED_COLORS_STORAGE_KEY = 'mens-style-blueprint-saved-colors-v1';

const listeners = new Set<() => void>();
let cachedList: SavedCustomColor[] | null = null;

function readFromStorage(): SavedCustomColor[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SAVED_COLORS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is SavedCustomColor =>
          Boolean(item) &&
          typeof item.id === 'string' &&
          typeof item.hex === 'string' &&
          typeof item.name === 'string' &&
          normalizeHex(item.hex) !== null
      )
      .map((item) => ({
        ...item,
        hex: normalizeHex(item.hex)!,
      }));
  } catch {
    return [];
  }
}

function writeToStorage(list: SavedCustomColor[]) {
  cachedList = list;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(SAVED_COLORS_STORAGE_KEY, JSON.stringify(list));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }
  listeners.forEach((fn) => fn());
  notifyLocalDataChanged('preferences');
}

export function replaceSavedColorsFromSync(list: SavedCustomColor[]): void {
  const cleaned = list
    .filter(
      (item): item is SavedCustomColor =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.hex === 'string' &&
        typeof item.name === 'string' &&
        normalizeHex(item.hex) !== null
    )
    .map((item) => ({ ...item, hex: normalizeHex(item.hex)! }))
    .slice(0, 24);
  runWithoutLocalNotify(() => writeToStorage(cleaned));
}

export function getSavedColors(): SavedCustomColor[] {
  if (cachedList === null) {
    cachedList = readFromStorage();
  }
  return cachedList;
}

export function getSavedColorByHex(hex: string): SavedCustomColor | undefined {
  const norm = normalizeHex(hex);
  if (!norm) return undefined;
  return getSavedColors().find((c) => c.hex === norm);
}

export function saveCustomColor(rawHex: string, customName?: string): SavedCustomColor | null {
  const hex = normalizeHex(rawHex);
  if (!hex) return null;

  const trimmed = customName?.trim() ?? '';
  const fallback = describeCustomColorName(hexToHsl(hex)).shortName;
  const finalName = trimmed.length > 0 ? trimmed.slice(0, 32) : fallback;

  const existing = getSavedColors();
  const matchIdx = existing.findIndex((c) => c.hex === hex);

  if (matchIdx >= 0) {
    const updated: SavedCustomColor = {
      ...existing[matchIdx],
      name: finalName,
    };
    const next = [
      updated,
      ...existing.filter((_, i) => i !== matchIdx),
    ];
    writeToStorage(next);
    return updated;
  }

  const entry: SavedCustomColor = {
    id: `saved-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    hex,
    name: finalName,
    createdAt: Date.now(),
  };

  writeToStorage([entry, ...existing].slice(0, 24));
  return entry;
}

export function deleteSavedColor(id: string): void {
  const next = getSavedColors().filter((c) => c.id !== id);
  writeToStorage(next);
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (typeof window !== 'undefined') {
    const onStorage = (e: StorageEvent) => {
      if (e.key === SAVED_COLORS_STORAGE_KEY || e.key === null) {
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

const EMPTY_SNAPSHOT: SavedCustomColor[] = [];

export function useSavedColors(): SavedCustomColor[] {
  return useSyncExternalStore(subscribe, getSavedColors, () => EMPTY_SNAPSHOT);
}

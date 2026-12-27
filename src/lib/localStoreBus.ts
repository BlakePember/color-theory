export type LocalDataDomain =
  | 'profile'
  | 'outfits'
  | 'closet'
  | 'trips'
  | 'preferences';

export interface LocalSyncMeta {
  updatedAt: number;
  profileUpdatedAt: number;
  preferencesUpdatedAt: number;
}

const SYNC_META_KEY = 'mens-style-blueprint-sync-meta-v1';

const changeListeners = new Set<(domain: LocalDataDomain) => void>();
const hydrationListeners = new Set<() => void>();
let suppressDepth = 0;

export function getLocalSyncMeta(): LocalSyncMeta {
  if (typeof window === 'undefined') {
    return { updatedAt: 0, profileUpdatedAt: 0, preferencesUpdatedAt: 0 };
  }
  try {
    const raw = window.localStorage.getItem(SYNC_META_KEY);
    if (!raw) {
      return { updatedAt: 0, profileUpdatedAt: 0, preferencesUpdatedAt: 0 };
    }
    const parsed = JSON.parse(raw) as Partial<LocalSyncMeta>;
    return {
      updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : 0,
      profileUpdatedAt:
        typeof parsed.profileUpdatedAt === 'number' ? parsed.profileUpdatedAt : 0,
      preferencesUpdatedAt:
        typeof parsed.preferencesUpdatedAt === 'number'
          ? parsed.preferencesUpdatedAt
          : 0,
    };
  } catch {
    return { updatedAt: 0, profileUpdatedAt: 0, preferencesUpdatedAt: 0 };
  }
}

export function setLocalSyncMeta(patch: Partial<LocalSyncMeta>): LocalSyncMeta {
  const next: LocalSyncMeta = {
    ...getLocalSyncMeta(),
    ...patch,
  };
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(SYNC_META_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota / privacy errors
    }
  }
  return next;
}

export function runWithoutLocalNotify<T>(fn: () => T): T {
  suppressDepth += 1;
  try {
    return fn();
  } finally {
    suppressDepth = Math.max(0, suppressDepth - 1);
  }
}

export function notifyLocalDataChanged(domain: LocalDataDomain): void {
  if (suppressDepth > 0) return;
  const now = Date.now();
  setLocalSyncMeta({
    updatedAt: now,
    ...(domain === 'profile' ? { profileUpdatedAt: now } : {}),
    ...(domain === 'preferences' ? { preferencesUpdatedAt: now } : {}),
  });
  changeListeners.forEach((fn) => fn(domain));
}

export function subscribeLocalDataChanges(
  listener: (domain: LocalDataDomain) => void
): () => void {
  changeListeners.add(listener);
  return () => {
    changeListeners.delete(listener);
  };
}

export function emitCloudHydration(): void {
  hydrationListeners.forEach((fn) => fn());
}

export function subscribeCloudHydration(listener: () => void): () => void {
  hydrationListeners.add(listener);
  return () => {
    hydrationListeners.delete(listener);
  };
}

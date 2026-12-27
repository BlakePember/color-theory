import {
  ClosetItem,
  getClosetItems,
  replaceClosetItemsFromSync,
} from '../data/closet';
import {
  MannequinConfig,
  getMannequinConfig,
  replaceMannequinConfigFromSync,
} from '../data/mannequin';
import {
  UserMeasurements,
  getUserMeasurements,
  hasAnyMeasurements,
  replaceMeasurementsFromSync,
} from '../data/measurements';
import {
  PersonalStyleProfile,
  getPersonalProfile,
  replacePersonalProfileFromSync,
} from '../data/personalProfile';
import {
  SavedCustomColor,
  getSavedColors,
  replaceSavedColorsFromSync,
} from '../data/savedColors';
import {
  SavedOutfit,
  getSavedOutfits,
  replaceSavedOutfitsFromSync,
} from '../data/savedOutfits';
import {
  TripPlan,
  getSavedTrips,
  replaceTripsFromSync,
} from '../data/tripPlanner';
import {
  emitCloudHydration,
  getLocalSyncMeta,
  setLocalSyncMeta,
} from './localStoreBus';
import { CLOSET_PHOTOS_BUCKET, supabase } from './supabase';

const QUIZ_STATS_KEY = 'mens-style-blueprint-quiz-stats-v1';
const FITTING_CHECKLIST_KEY = 'mens-style-blueprint-fitting-checklist-v1';

export interface CloudProfilePayload {
  personalProfile?: Partial<PersonalStyleProfile>;
  mannequin?: Partial<MannequinConfig>;
  measurements?: Partial<UserMeasurements>;
  updatedAt?: number;
}

export interface QuizStatsSnapshot {
  streak: number;
  bestStreak: number;
  totalAnswered: number;
  totalCorrect: number;
  byCategory?: Record<string, { answered: number; correct: number }>;
}

export interface CloudPreferencesPayload {
  savedColors?: SavedCustomColor[];
  quizStats?: QuizStatsSnapshot;
  fittingChecklist?: string[];
  updatedAt?: number;
}

export interface WardrobeCloudSnapshot {
  profile: CloudProfilePayload;
  saved_outfits: SavedOutfit[];
  closet_items: ClosetItem[];
  trips: TripPlan[];
  preferences: CloudPreferencesPayload;
  updated_at: string;
}

interface CloudWardrobeRow extends WardrobeCloudSnapshot {
  user_id: string;
}

export interface WardrobeBackupFile {
  app: "Men's Style Blueprint";
  schemaVersion: 1;
  exportedAt: string;
  data: WardrobeCloudSnapshot;
}

function readQuizStatsRaw(): QuizStatsSnapshot | undefined {
  if (typeof window === 'undefined') return undefined;
  try {
    const raw = window.localStorage.getItem(QUIZ_STATS_KEY);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as Partial<QuizStatsSnapshot>;
    if (typeof parsed.totalAnswered !== 'number') return undefined;
    return {
      streak: typeof parsed.streak === 'number' ? parsed.streak : 0,
      bestStreak: typeof parsed.bestStreak === 'number' ? parsed.bestStreak : 0,
      totalAnswered: parsed.totalAnswered,
      totalCorrect: typeof parsed.totalCorrect === 'number' ? parsed.totalCorrect : 0,
      byCategory:
        parsed.byCategory && typeof parsed.byCategory === 'object'
          ? parsed.byCategory
          : undefined,
    };
  } catch {
    return undefined;
  }
}

function writeQuizStatsRaw(stats?: QuizStatsSnapshot): void {
  if (!stats || typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(QUIZ_STATS_KEY, JSON.stringify(stats));
  } catch {
    // Ignore quota errors
  }
}

function readFittingChecklistRaw(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(FITTING_CHECKLIST_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === 'string')
      : [];
  } catch {
    return [];
  }
}

function writeFittingChecklistRaw(ids?: string[]): void {
  if (!Array.isArray(ids) || typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      FITTING_CHECKLIST_KEY,
      JSON.stringify(ids.filter((x) => typeof x === 'string'))
    );
  } catch {
    // Ignore quota errors
  }
}

function hasCustomProfileState(p?: CloudProfilePayload): boolean {
  if (!p) return false;
  const pp = p.personalProfile;
  const mn = p.mannequin;
  return Boolean(
    pp?.enabled ||
      mn?.enabled ||
      (pp?.undertone && pp.undertone !== 'neutral') ||
      (pp?.contrast && pp.contrast !== 'medium') ||
      (pp?.eyeColor && pp.eyeColor !== 'brown') ||
      (pp?.bodyShape && pp.bodyShape !== 'trapezoid') ||
      (mn?.facialHair && mn.facialHair !== 'clean-shaven') ||
      (mn?.hairColor && mn.hairColor !== 'dark-brown') ||
      hasAnyMeasurements(p.measurements)
  );
}

export function captureLocalWardrobeSnapshot(): WardrobeCloudSnapshot {
  const meta = getLocalSyncMeta();
  const updatedMs = meta.updatedAt || Date.now();
  return {
    profile: {
      personalProfile: getPersonalProfile(),
      mannequin: getMannequinConfig(),
      measurements: getUserMeasurements(),
      updatedAt: meta.profileUpdatedAt || 0,
    },
    saved_outfits: getSavedOutfits(),
    closet_items: getClosetItems(),
    trips: getSavedTrips(),
    preferences: {
      savedColors: getSavedColors(),
      quizStats: readQuizStatsRaw(),
      fittingChecklist: readFittingChecklistRaw(),
      updatedAt: meta.preferencesUpdatedAt || 0,
    },
    updated_at: new Date(updatedMs).toISOString(),
  };
}

export function hydrateLocalWardrobeSnapshot(snapshot: WardrobeCloudSnapshot): void {
  if (snapshot.profile?.personalProfile) {
    replacePersonalProfileFromSync(snapshot.profile.personalProfile);
  }
  if (snapshot.profile?.mannequin) {
    replaceMannequinConfigFromSync(snapshot.profile.mannequin);
  }
  if (snapshot.profile?.measurements) {
    replaceMeasurementsFromSync(snapshot.profile.measurements);
  }
  if (Array.isArray(snapshot.saved_outfits)) {
    replaceSavedOutfitsFromSync(snapshot.saved_outfits);
  }
  if (Array.isArray(snapshot.closet_items)) {
    replaceClosetItemsFromSync(snapshot.closet_items);
  }
  if (Array.isArray(snapshot.trips)) {
    replaceTripsFromSync(snapshot.trips);
  }
  if (Array.isArray(snapshot.preferences?.savedColors)) {
    replaceSavedColorsFromSync(snapshot.preferences.savedColors);
  }
  if (snapshot.preferences?.quizStats) {
    writeQuizStatsRaw(snapshot.preferences.quizStats);
  }
  if (Array.isArray(snapshot.preferences?.fittingChecklist)) {
    writeFittingChecklistRaw(snapshot.preferences.fittingChecklist);
  }

  const parsedUpdated = Date.parse(snapshot.updated_at);
  setLocalSyncMeta({
    updatedAt: Number.isFinite(parsedUpdated) ? parsedUpdated : Date.now(),
    profileUpdatedAt: snapshot.profile?.updatedAt ?? Date.now(),
    preferencesUpdatedAt: snapshot.preferences?.updatedAt ?? Date.now(),
  });

  emitCloudHydration();
}

function mergeById<T extends { id: string; createdAt?: number; updatedAt?: number }>(
  localArr: T[],
  cloudArr: T[],
  customReconcile?: (existing: T, incoming: T) => T
): T[] {
  const byId = new Map<string, T>();
  for (const item of cloudArr) {
    if (item && typeof item.id === 'string') {
      byId.set(item.id, item);
    }
  }
  for (const item of localArr) {
    if (!item || typeof item.id !== 'string') continue;
    const prev = byId.get(item.id);
    if (!prev) {
      byId.set(item.id, item);
    } else if (customReconcile) {
      byId.set(item.id, customReconcile(prev, item));
    } else {
      const prevTs = prev.updatedAt ?? prev.createdAt ?? 0;
      const nextTs = item.updatedAt ?? item.createdAt ?? 0;
      byId.set(item.id, nextTs >= prevTs ? item : prev);
    }
  }
  return Array.from(byId.values()).sort(
    (a, b) => (b.updatedAt ?? b.createdAt ?? 0) - (a.updatedAt ?? a.createdAt ?? 0)
  );
}

function mergeClosetItems(localItems: ClosetItem[], cloudItems: ClosetItem[]): ClosetItem[] {
  const idMerged = mergeById(localItems, cloudItems, (cloudItem, localItem) => {
    const cloudTs = cloudItem.updatedAt ?? cloudItem.createdAt ?? 0;
    const localTs = localItem.updatedAt ?? localItem.createdAt ?? 0;
    const winner = localTs >= cloudTs ? localItem : cloudItem;
    const fallback = localTs >= cloudTs ? cloudItem : localItem;
    return {
      ...winner,
      thumbnailDataUrl: winner.thumbnailDataUrl ?? fallback.thumbnailDataUrl,
      photoStoragePath: winner.photoStoragePath ?? fallback.photoStoragePath,
      storeUrl: winner.storeUrl ?? fallback.storeUrl,
    };
  });

  // Also deduplicate identical pieces added independently on two devices
  const seenSignatures = new Set<string>();
  const deduped: ClosetItem[] = [];
  for (const item of idMerged) {
    const sig = `${item.slot}|${item.garmentType}|${item.color.toUpperCase()}|${
      item.pattern ?? 'solid'
    }|${item.fabric ?? 'cotton'}|${item.nickname.trim().toLowerCase()}`;
    if (seenSignatures.has(sig)) continue;
    seenSignatures.add(sig);
    deduped.push(item);
  }
  return deduped.slice(0, 120);
}

function mergeSavedColors(
  localColors: SavedCustomColor[],
  cloudColors: SavedCustomColor[]
): SavedCustomColor[] {
  const byHex = new Map<string, SavedCustomColor>();
  for (const c of [...cloudColors, ...localColors]) {
    if (!c || typeof c.hex !== 'string') continue;
    const key = c.hex.toUpperCase();
    const prev = byHex.get(key);
    if (!prev || (c.createdAt ?? 0) >= (prev.createdAt ?? 0)) {
      byHex.set(key, c);
    }
  }
  return Array.from(byHex.values())
    .sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0))
    .slice(0, 24);
}

function mergeQuizStats(
  localStats?: QuizStatsSnapshot,
  cloudStats?: QuizStatsSnapshot
): QuizStatsSnapshot | undefined {
  if (!localStats) return cloudStats;
  if (!cloudStats) return localStats;
  const primary =
    localStats.totalAnswered >= cloudStats.totalAnswered ? localStats : cloudStats;
  return {
    ...primary,
    bestStreak: Math.max(localStats.bestStreak || 0, cloudStats.bestStreak || 0),
  };
}

/**
 * Pure deterministic smart-merge between localStorage snapshot and Supabase cloud snapshot.
 * - Arrays (`saved_outfits`, `closet_items`, `trips`, `savedColors`) merge cleanly by unique `id` / `hex`.
 * - `profile` and `preferences` choose the most recently updated state (never overwriting custom state with untouched defaults).
 */
export function mergeWardrobeSnapshots(
  local: WardrobeCloudSnapshot,
  cloud: WardrobeCloudSnapshot
): WardrobeCloudSnapshot {
  const localGlobalTs = Date.parse(local.updated_at) || 0;
  const cloudGlobalTs = Date.parse(cloud.updated_at) || 0;

  const localProfTs = local.profile?.updatedAt ?? 0;
  const cloudProfTs = cloud.profile?.updatedAt ?? cloudGlobalTs;

  const localHasProf = hasCustomProfileState(local.profile);
  const cloudHasProf = hasCustomProfileState(cloud.profile);

  const localHasMeas = hasAnyMeasurements(local.profile?.measurements);
  const cloudHasMeas = hasAnyMeasurements(cloud.profile?.measurements);
  const localMeasTs = local.profile?.measurements?.updatedAt ?? localProfTs;
  const cloudMeasTs = cloud.profile?.measurements?.updatedAt ?? cloudProfTs;

  const mergedMeasurements =
    localHasMeas && !cloudHasMeas
      ? local.profile.measurements
      : cloudHasMeas && !localHasMeas
      ? cloud.profile.measurements
      : localMeasTs >= cloudMeasTs
      ? local.profile?.measurements ?? cloud.profile?.measurements
      : cloud.profile?.measurements ?? local.profile?.measurements;

  let mergedProfile: CloudProfilePayload;
  if (localHasProf && !cloudHasProf) {
    mergedProfile = {
      ...local.profile,
      measurements: mergedMeasurements,
      updatedAt: Math.max(localProfTs, Date.now()),
    };
  } else if (cloudHasProf && !localHasProf) {
    mergedProfile = {
      ...cloud.profile,
      measurements: mergedMeasurements,
      updatedAt: Math.max(cloudProfTs, cloudGlobalTs),
    };
  } else {
    mergedProfile =
      localProfTs > cloudProfTs
        ? {
            ...cloud.profile,
            ...local.profile,
            measurements: mergedMeasurements,
            updatedAt: localProfTs,
          }
        : {
            ...local.profile,
            ...cloud.profile,
            measurements: mergedMeasurements,
            updatedAt: Math.max(cloudProfTs, localProfTs),
          };
  }

  const localPrefTs = local.preferences?.updatedAt ?? 0;
  const cloudPrefTs = cloud.preferences?.updatedAt ?? cloudGlobalTs;
  const mergedSavedColors = mergeSavedColors(
    local.preferences?.savedColors ?? [],
    cloud.preferences?.savedColors ?? []
  );
  const mergedQuizStats = mergeQuizStats(
    local.preferences?.quizStats,
    cloud.preferences?.quizStats
  );
  const localChecklist = local.preferences?.fittingChecklist ?? [];
  const cloudChecklist = cloud.preferences?.fittingChecklist ?? [];
  const mergedChecklist =
    localPrefTs > cloudPrefTs && localChecklist.length > 0
      ? localChecklist
      : cloudChecklist.length > 0
      ? cloudChecklist
      : localChecklist;

  const nowIso = new Date(Math.max(localGlobalTs, cloudGlobalTs, Date.now())).toISOString();

  return {
    profile: mergedProfile,
    saved_outfits: mergeById(local.saved_outfits ?? [], cloud.saved_outfits ?? []).slice(0, 48),
    closet_items: mergeClosetItems(local.closet_items ?? [], cloud.closet_items ?? []),
    trips: mergeById(local.trips ?? [], cloud.trips ?? []).slice(0, 20),
    preferences: {
      savedColors: mergedSavedColors,
      quizStats: mergedQuizStats,
      fittingChecklist: mergedChecklist,
      updatedAt: Math.max(localPrefTs, cloudPrefTs, Date.now()),
    },
    updated_at: nowIso,
  };
}

function dataUrlToBlob(dataUrl: string): { blob: Blob; ext: string } | null {
  try {
    const match = /^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/.exec(dataUrl);
    if (!match) return null;
    const mime = match[1];
    const b64 = match[2];
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const ext = mime.includes('webp')
      ? 'webp'
      : mime.includes('png')
      ? 'png'
      : 'jpg';
    return { blob: new Blob([bytes], { type: mime }), ext };
  } catch {
    return null;
  }
}

/**
 * Opportunistically mirrors compressed closet thumbnails into the user's private
 * Supabase `closet-photos/<user_id>/<item.id>.<ext>` bucket while keeping the lightweight
 * data URL intact for instant offline rendering.
 */
export async function syncClosetThumbnailsToBucket(
  userId: string,
  items: ClosetItem[]
): Promise<ClosetItem[]> {
  if (!supabase) return items;
  let changed = false;
  const updated = await Promise.all(
    items.map(async (item) => {
      if (!item.thumbnailDataUrl || item.photoStoragePath) return item;
      const converted = dataUrlToBlob(item.thumbnailDataUrl);
      if (!converted) return item;
      const path = `${userId}/${item.id}.${converted.ext}`;
      try {
        const { error } = await supabase!.storage
          .from(CLOSET_PHOTOS_BUCKET)
          .upload(path, converted.blob, {
            upsert: true,
            contentType: converted.blob.type,
          });
        if (!error) {
          changed = true;
          return { ...item, photoStoragePath: path };
        }
      } catch {
        // Storage bucket is optional; keep compressed thumbnail in JSON state
      }
      return item;
    })
  );

  if (changed) {
    replaceClosetItemsFromSync(updated);
  }
  return updated;
}

export async function fetchCloudWardrobeRow(
  userId: string
): Promise<{ row: WardrobeCloudSnapshot | null; error?: string }> {
  if (!supabase) return { row: null, error: 'Cloud sync is not configured.' };
  const { data, error } = await supabase
    .from('user_wardrobe_state')
    .select('user_id, profile, saved_outfits, closet_items, trips, preferences, updated_at')
    .eq('user_id', userId)
    .maybeSingle<CloudWardrobeRow>();

  if (error) {
    return { row: null, error: error.message };
  }
  if (!data) {
    return { row: null };
  }
  return {
    row: {
      profile: (data.profile ?? {}) as CloudProfilePayload,
      saved_outfits: Array.isArray(data.saved_outfits) ? data.saved_outfits : [],
      closet_items: Array.isArray(data.closet_items) ? data.closet_items : [],
      trips: Array.isArray(data.trips) ? data.trips : [],
      preferences: (data.preferences ?? {}) as CloudPreferencesPayload,
      updated_at: data.updated_at || new Date().toISOString(),
    },
  };
}

export async function upsertCloudWardrobeRow(
  userId: string,
  snapshot: WardrobeCloudSnapshot
): Promise<{ ok: boolean; error?: string; updatedAt: string }> {
  if (!supabase) {
    return {
      ok: false,
      error: 'Cloud sync is not configured.',
      updatedAt: snapshot.updated_at,
    };
  }
  const itemsWithStorage = await syncClosetThumbnailsToBucket(
    userId,
    snapshot.closet_items
  );
  const nowIso = new Date().toISOString();
  const payload = {
    user_id: userId,
    profile: snapshot.profile,
    saved_outfits: snapshot.saved_outfits,
    closet_items: itemsWithStorage,
    trips: snapshot.trips,
    preferences: snapshot.preferences,
    updated_at: nowIso,
  };

  const { error } = await supabase
    .from('user_wardrobe_state')
    .upsert(payload, { onConflict: 'user_id' });

  if (error) {
    return { ok: false, error: error.message, updatedAt: nowIso };
  }
  return { ok: true, updatedAt: nowIso };
}

export function buildWardrobeBackupJson(): string {
  const backup: WardrobeBackupFile = {
    app: "Men's Style Blueprint",
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    data: captureLocalWardrobeSnapshot(),
  };
  return JSON.stringify(backup, null, 2);
}

export function parseAndImportWardrobeBackup(rawText: string): {
  ok: boolean;
  merged?: WardrobeCloudSnapshot;
  summary?: string;
  error?: string;
} {
  try {
    const parsed = JSON.parse(rawText) as Partial<WardrobeBackupFile> &
      Partial<WardrobeCloudSnapshot>;
    const incoming: WardrobeCloudSnapshot | null =
      parsed && parsed.data && typeof parsed.data === 'object'
        ? {
            profile: (parsed.data.profile ?? {}) as CloudProfilePayload,
            saved_outfits: Array.isArray(parsed.data.saved_outfits)
              ? parsed.data.saved_outfits
              : [],
            closet_items: Array.isArray(parsed.data.closet_items)
              ? parsed.data.closet_items
              : [],
            trips: Array.isArray(parsed.data.trips) ? parsed.data.trips : [],
            preferences: (parsed.data.preferences ?? {}) as CloudPreferencesPayload,
            updated_at: parsed.data.updated_at ?? parsed.exportedAt ?? new Date().toISOString(),
          }
        : parsed &&
          (Array.isArray(parsed.saved_outfits) ||
            Array.isArray(parsed.closet_items) ||
            Array.isArray(parsed.trips))
        ? {
            profile: (parsed.profile ?? {}) as CloudProfilePayload,
            saved_outfits: Array.isArray(parsed.saved_outfits) ? parsed.saved_outfits : [],
            closet_items: Array.isArray(parsed.closet_items) ? parsed.closet_items : [],
            trips: Array.isArray(parsed.trips) ? parsed.trips : [],
            preferences: (parsed.preferences ?? {}) as CloudPreferencesPayload,
            updated_at: parsed.updated_at ?? new Date().toISOString(),
          }
        : null;

    if (!incoming) {
      return {
        ok: false,
        error: 'Unrecognized backup format. Please select a Men’s Style Blueprint .json backup file.',
      };
    }

    const local = captureLocalWardrobeSnapshot();
    const merged = mergeWardrobeSnapshots(local, incoming);
    hydrateLocalWardrobeSnapshot(merged);

    return {
      ok: true,
      merged,
      summary: `Restored ${merged.saved_outfits.length} saved outfits, ${merged.closet_items.length} closet pieces, and ${merged.trips.length} trip plans.`,
    };
  } catch {
    return {
      ok: false,
      error: 'Could not parse JSON file. Make sure you chose a valid .json backup.',
    };
  }
}

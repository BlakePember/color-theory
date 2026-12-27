import { useSyncExternalStore } from 'react';
import { notifyLocalDataChanged, runWithoutLocalNotify } from '../lib/localStoreBus';
import { BodyShapeId } from './personalProfile';

export type MeasurementUnitSystem = 'us' | 'metric';
export type MeasurementFitPreference = 'slim' | 'regular' | 'relaxed';
export type ShoeSizeSystem = 'us' | 'uk' | 'eu';

export interface UserMeasurements {
  unitSystem: MeasurementUnitSystem;
  /** Canonical US inches (e.g., 70 for 5'10") */
  heightIn: number | null;
  /** Canonical US pounds (e.g., 175) */
  weightLbs: number | null;
  fitPreference: MeasurementFitPreference;
  /** Optional Tape Measurements — canonical US inches */
  neckIn: number | null;
  chestIn: number | null;
  naturalWaistIn: number | null;
  trouserWaistIn: number | null;
  inseamIn: number | null;
  sleeveIn: number | null;
  /** Canonical US men's shoe size (6.0–15.0 in 0.5 steps) */
  shoeSizeUs: number | null;
  shoeSizeSystem: ShoeSizeSystem;
  updatedAt?: number;
}

export const MEASUREMENT_FIT_PREFERENCES: {
  id: MeasurementFitPreference;
  label: string;
  shortLabel: string;
  note: string;
}[] = [
  {
    id: 'slim',
    label: 'Slim',
    shortLabel: 'Slim',
    note: 'Close-to-body trim silhouette; favors narrower cuts on border sizes',
  },
  {
    id: 'regular',
    label: 'Tailored / Regular',
    shortLabel: 'Tailored',
    note: 'Balanced classic drape with room to layer cleanly',
  },
  {
    id: 'relaxed',
    label: 'Relaxed',
    shortLabel: 'Relaxed',
    note: 'Roomier ease through chest, shoulders & thigh; sizes up on boundaries',
  },
];

export const DEFAULT_USER_MEASUREMENTS: UserMeasurements = {
  unitSystem: 'us',
  heightIn: null,
  weightLbs: null,
  fitPreference: 'regular',
  neckIn: null,
  chestIn: null,
  naturalWaistIn: null,
  trouserWaistIn: null,
  inseamIn: null,
  sleeveIn: null,
  shoeSizeUs: null,
  shoeSizeSystem: 'us',
};

// ---------------------------------------------------------------------------
// Unit Conversion Helpers
// ---------------------------------------------------------------------------

export function inToCm(inches: number): number {
  return Math.round(inches * 2.54 * 10) / 10;
}

export function cmToIn(cm: number): number {
  return Math.round((cm / 2.54) * 10) / 10;
}

export function lbsToKg(lbs: number): number {
  return Math.round(lbs * 0.45359237 * 10) / 10;
}

export function kgToLbs(kg: number): number {
  return Math.round((kg / 0.45359237) * 10) / 10;
}

export function inchesToFeetInches(totalIn: number): {
  feet: number;
  inches: number;
} {
  const rounded = Math.round(totalIn);
  const feet = Math.floor(rounded / 12);
  const inches = rounded - feet * 12;
  return { feet, inches };
}

export function feetInchesToInches(feet: number, inches: number): number {
  return Math.max(48, Math.min(90, feet * 12 + inches));
}

export function formatLengthValue(
  inches: number,
  unit: MeasurementUnitSystem
): string {
  if (unit === 'metric') {
    return `${inToCm(inches).toFixed(1).replace(/\.0$/, '')} cm`;
  }
  return `${(Math.round(inches * 2) / 2).toFixed(1).replace(/\.0$/, '')}"`;
}

export function formatHeightDisplay(
  heightIn: number,
  unit: MeasurementUnitSystem
): string {
  if (unit === 'metric') {
    return `${Math.round(heightIn * 2.54)} cm`;
  }
  const { feet, inches } = inchesToFeetInches(heightIn);
  return `${feet}'${inches}"`;
}

export interface ShoeConversionRow {
  us: number;
  uk: number;
  eu: number;
  cm: number;
}

/**
 * Standard menswear footwear conversion table (US 6–15 in half-size increments).
 * Uses clean reversible US -> UK (US - 1) and US -> EU (US + 33) sizing with
 * Brannock Mondopoint foot length in cm.
 */
export const MENS_SHOE_CONVERSIONS: ShoeConversionRow[] = [
  { us: 6, uk: 5, eu: 39, cm: 24.1 },
  { us: 6.5, uk: 5.5, eu: 39.5, cm: 24.5 },
  { us: 7, uk: 6, eu: 40, cm: 25.0 },
  { us: 7.5, uk: 6.5, eu: 40.5, cm: 25.4 },
  { us: 8, uk: 7, eu: 41, cm: 25.8 },
  { us: 8.5, uk: 7.5, eu: 41.5, cm: 26.2 },
  { us: 9, uk: 8, eu: 42, cm: 26.7 },
  { us: 9.5, uk: 8.5, eu: 42.5, cm: 27.1 },
  { us: 10, uk: 9, eu: 43, cm: 27.5 },
  { us: 10.5, uk: 9.5, eu: 43.5, cm: 27.9 },
  { us: 11, uk: 10, eu: 44, cm: 28.4 },
  { us: 11.5, uk: 10.5, eu: 44.5, cm: 28.8 },
  { us: 12, uk: 11, eu: 45, cm: 29.2 },
  { us: 12.5, uk: 11.5, eu: 45.5, cm: 29.6 },
  { us: 13, uk: 12, eu: 46, cm: 30.0 },
  { us: 13.5, uk: 12.5, eu: 46.5, cm: 30.4 },
  { us: 14, uk: 13, eu: 47, cm: 30.8 },
  { us: 14.5, uk: 13.5, eu: 47.5, cm: 31.3 },
  { us: 15, uk: 14, eu: 48, cm: 31.7 },
];

export function convertShoeFromUs(usSize: number): ShoeConversionRow {
  const clamped = Math.max(6, Math.min(15, Math.round(usSize * 2) / 2));
  const exact = MENS_SHOE_CONVERSIONS.find((r) => r.us === clamped);
  if (exact) return exact;
  return {
    us: clamped,
    uk: clamped - 1,
    eu: clamped + 33,
    cm: Math.round((25.0 + (clamped - 7) * 0.84) * 10) / 10,
  };
}

export function shoeSystemToUs(value: number, system: ShoeSizeSystem): number {
  if (system === 'uk') return Math.max(6, Math.min(15, Math.round((value + 1) * 2) / 2));
  if (system === 'eu') return Math.max(6, Math.min(15, Math.round((value - 33) * 2) / 2));
  return Math.max(6, Math.min(15, Math.round(value * 2) / 2));
}

export function usToShoeSystem(usSize: number, system: ShoeSizeSystem): number {
  const conv = convertShoeFromUs(usSize);
  if (system === 'uk') return conv.uk;
  if (system === 'eu') return conv.eu;
  return conv.us;
}

// ---------------------------------------------------------------------------
// Smart Clothing Size Predictor
// ---------------------------------------------------------------------------

export type PredictionAccuracyMode =
  | 'empty'
  | 'estimated'
  | 'hybrid'
  | 'tape-verified';

export interface PredictedSizeSlot {
  value: string;
  sublabel: string;
  source: 'tape' | 'estimated';
}

export interface MenswearSizePrediction {
  accuracyMode: PredictionAccuracyMode;
  accuracyLabel: string;
  accuracyDetail: string;
  tapeFieldCount: number;
  hasBaseline: boolean;
  tops: PredictedSizeSlot | null;
  dressShirt: PredictedSizeSlot | null;
  suitBlazer: PredictedSizeSlot | null;
  trousersDenim: PredictedSizeSlot | null;
  footwear: {
    display: string;
    us: number;
    uk: number;
    eu: number;
    cm: number;
  } | null;
  /** Compact inline pill summary e.g. "M · 40R · 32×30" */
  compactSummary: string | null;
}

export function hasAnyMeasurements(m?: Partial<UserMeasurements> | null): boolean {
  if (!m) return false;
  return Boolean(
    m.heightIn != null ||
      m.weightLbs != null ||
      m.neckIn != null ||
      m.chestIn != null ||
      m.naturalWaistIn != null ||
      m.trouserWaistIn != null ||
      m.inseamIn != null ||
      m.sleeveIn != null ||
      m.shoeSizeUs != null
  );
}

function getSuitLengthCode(heightIn: number | null): {
  code: 'S' | 'R' | 'L' | 'XL';
  label: string;
  isDefault: boolean;
} {
  if (heightIn == null) {
    return { code: 'R', label: 'Regular (add height for S/R/L/XL)', isDefault: true };
  }
  if (heightIn < 67) {
    return { code: 'S', label: 'Short (under 5\'7")', isDefault: false };
  }
  if (heightIn < 72) {
    return { code: 'R', label: 'Regular (5\'7"–5\'11")', isDefault: false };
  }
  if (heightIn < 76) {
    return { code: 'L', label: 'Long (6\'0"–6\'3")', isDefault: false };
  }
  return { code: 'XL', label: 'Extra Long (6\'4"+)', isDefault: false };
}

function chestToAlphaSize(
  chestIn: number,
  fitPreference: MeasurementFitPreference
): 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL' {
  const fitOffset =
    fitPreference === 'slim' ? -0.45 : fitPreference === 'relaxed' ? 0.9 : 0;
  const eff = chestIn + fitOffset;
  if (eff < 35.5) return 'XS';
  if (eff < 38.5) return 'S';
  if (eff < 41.5) return 'M';
  if (eff < 44.5) return 'L';
  if (eff < 47.5) return 'XL';
  return 'XXL';
}

function sleeveToBracket(
  sleeveIn: number,
  unit: MeasurementUnitSystem
): string {
  let bracketUs: string;
  if (sleeveIn < 33.25) {
    bracketUs = '32–33"';
  } else if (sleeveIn < 35.25) {
    bracketUs = '34–35"';
  } else if (sleeveIn < 37.25) {
    bracketUs = '36–37"';
  } else {
    bracketUs = '37–38"';
  }
  if (unit === 'metric') {
    return `${Math.round(inToCm(sleeveIn))} cm (${bracketUs})`;
  }
  return bracketUs;
}

export function predictMenswearSizes(
  m: UserMeasurements,
  bodyShape: BodyShapeId = 'trapezoid'
): MenswearSizePrediction {
  const hasHeight = typeof m.heightIn === 'number' && m.heightIn >= 48;
  const hasWeight = typeof m.weightLbs === 'number' && m.weightLbs >= 80;
  const hasBaseline = hasHeight && hasWeight;

  const tapeFields = [
    m.neckIn,
    m.chestIn,
    m.naturalWaistIn,
    m.trouserWaistIn,
    m.inseamIn,
    m.sleeveIn,
  ].filter((v): v is number => typeof v === 'number' && v > 0);
  const tapeFieldCount = tapeFields.length;

  const hasChestTape = typeof m.chestIn === 'number' && m.chestIn > 0;
  const hasWaistTape =
    (typeof m.trouserWaistIn === 'number' && m.trouserWaistIn > 0) ||
    (typeof m.naturalWaistIn === 'number' && m.naturalWaistIn > 0);
  const hasNeckTape = typeof m.neckIn === 'number' && m.neckIn > 0;
  const hasSleeveTape = typeof m.sleeveIn === 'number' && m.sleeveIn > 0;
  const hasInseamTape = typeof m.inseamIn === 'number' && m.inseamIn > 0;

  // Body-shape anthropometric modifiers for height+weight baseline estimation
  const shapeChestAdj: Record<BodyShapeId, number> = {
    trapezoid: 0.4,
    'inverted-triangle': 1.25,
    rectangle: 0,
    oval: 0.35,
    triangle: -0.9,
  };
  const shapeWaistAdj: Record<BodyShapeId, number> = {
    trapezoid: -0.3,
    'inverted-triangle': -1.1,
    rectangle: 0.2,
    oval: 1.8,
    triangle: 1.3,
  };

  const h = hasHeight ? m.heightIn! : null;
  const w = hasWeight ? m.weightLbs! : null;

  const estChest =
    h !== null && w !== null
      ? Math.max(32, Math.min(54, 18.0 + 0.11 * h + 0.08 * w + shapeChestAdj[bodyShape]))
      : null;

  const estTrouserWaist =
    h !== null && w !== null
      ? Math.max(26, Math.min(50, 16.0 + 0.05 * h + 0.082 * w + shapeWaistAdj[bodyShape]))
      : null;

  const estNeck =
    h !== null && w !== null
      ? Math.max(13.5, Math.min(19.5, 10.2 + 0.03 * h + 0.018 * w))
      : null;

  const estSleeve =
    h !== null ? Math.max(30, Math.min(39, 0.455 * h + 2.2)) : null;

  const estInseam =
    h !== null ? Math.max(26, Math.min(36, 0.44 * h - 0.4)) : null;

  const effChest = hasChestTape ? m.chestIn! : estChest;
  const effTrouserWaistTape =
    typeof m.trouserWaistIn === 'number' && m.trouserWaistIn > 0
      ? m.trouserWaistIn
      : typeof m.naturalWaistIn === 'number' && m.naturalWaistIn > 0
      ? m.naturalWaistIn + 0.75
      : null;
  const effTrouserWaist = effTrouserWaistTape ?? estTrouserWaist;

  const effNeck = hasNeckTape
    ? m.neckIn!
    : hasChestTape
    ? Math.max(13.5, Math.min(19.5, 7.6 + 0.2 * m.chestIn!))
    : estNeck;

  const effSleeve = hasSleeveTape ? m.sleeveIn! : estSleeve;
  const effInseam = hasInseamTape ? m.inseamIn! : estInseam;

  const fitMeta =
    MEASUREMENT_FIT_PREFERENCES.find((f) => f.id === m.fitPreference) ??
    MEASUREMENT_FIT_PREFERENCES[1];

  // 1. Tops / Tees / Sweaters
  let tops: PredictedSizeSlot | null = null;
  if (effChest !== null) {
    const alpha = chestToAlphaSize(effChest, m.fitPreference);
    tops = {
      value: alpha,
      sublabel: `${fitMeta.shortLabel} fit · ${formatLengthValue(effChest, m.unitSystem)} chest`,
      source: hasChestTape ? 'tape' : 'estimated',
    };
  }

  // 2. Dress Shirts (Neck / Sleeve)
  let dressShirt: PredictedSizeSlot | null = null;
  if (effNeck !== null) {
    const roundedNeck = Math.round(effNeck * 2) / 2;
    const neckStr =
      m.unitSystem === 'metric'
        ? `${Math.round(roundedNeck * 2.54)} cm (${roundedNeck.toFixed(1).replace(/\.0$/, '')}")`
        : `${roundedNeck.toFixed(1).replace(/\.0$/, '')}"`;
    const sleevePart =
      effSleeve !== null ? sleeveToBracket(effSleeve, m.unitSystem) : 'Add sleeve/height';
    dressShirt = {
      value:
        effSleeve !== null
          ? `${roundedNeck.toFixed(1).replace(/\.0$/, '')}" / ${sleeveToBracket(effSleeve, 'us')}`
          : `${roundedNeck.toFixed(1).replace(/\.0$/, '')}" Neck`,
      sublabel:
        m.unitSystem === 'metric' && effSleeve !== null
          ? `${Math.round(roundedNeck * 2.54)} cm neck · ${Math.round(inToCm(effSleeve))} cm sleeve`
          : `${neckStr} collar · ${sleevePart} sleeve`,
      source: hasNeckTape && (hasSleeveTape || effSleeve === null) ? 'tape' : hasNeckTape ? 'tape' : 'estimated',
    };
  }

  // 3. Suits & Blazers (Even chest number + S/R/L/XL length)
  let suitBlazer: PredictedSizeSlot | null = null;
  if (effChest !== null) {
    const chestNum = Math.max(34, Math.min(54, Math.round(effChest / 2) * 2));
    const lenInfo = getSuitLengthCode(h);
    suitBlazer = {
      value: `${chestNum}${lenInfo.code}`,
      sublabel: lenInfo.isDefault
        ? `${chestNum}" chest · ${lenInfo.label}`
        : `${lenInfo.label} · ${fitMeta.shortLabel} cut`,
      source: hasChestTape ? 'tape' : 'estimated',
    };
  }

  // 4. Trousers & Denim (Tagged Waist × Inseam, accounting for ~1.5" vanity sizing)
  let trousersDenim: PredictedSizeSlot | null = null;
  if (effTrouserWaist !== null) {
    const fitEase = m.fitPreference === 'relaxed' ? 0.5 : m.fitPreference === 'slim' ? -0.25 : 0;
    const vanityTaggedWaist = Math.max(
      26,
      Math.min(48, Math.round(effTrouserWaist - 1.5 + fitEase))
    );
    const roundedInseam =
      effInseam !== null
        ? hasInseamTape
          ? Math.round(effInseam)
          : Math.round(effInseam / 2) * 2
        : null;
    const valueStr =
      roundedInseam !== null
        ? `${vanityTaggedWaist} × ${roundedInseam}`
        : `${vanityTaggedWaist}W`;
    const tapeDisplay = formatLengthValue(effTrouserWaist, m.unitSystem);
    trousersDenim = {
      value: valueStr,
      sublabel: `Tag ${vanityTaggedWaist} (actual tape ${tapeDisplay} · ~1.5" vanity offset)`,
      source: hasWaistTape ? 'tape' : 'estimated',
    };
  }

  // 5. Footwear Conversion
  const footwear =
    typeof m.shoeSizeUs === 'number' && m.shoeSizeUs >= 6 && m.shoeSizeUs <= 15
      ? (() => {
          const conv = convertShoeFromUs(m.shoeSizeUs);
          return {
            display: `US ${conv.us} / UK ${conv.uk} / EU ${conv.eu}`,
            ...conv,
          };
        })()
      : null;

  // Overall Accuracy Mode
  let accuracyMode: PredictionAccuracyMode;
  let accuracyLabel: string;
  let accuracyDetail: string;

  if (hasChestTape && hasWaistTape) {
    accuracyMode = 'tape-verified';
    accuracyLabel = 'Tape-Verified';
    accuracyDetail =
      'Calculated directly from your tape measurements — ideal for checking brand garment charts.';
  } else if (tapeFieldCount >= 1) {
    accuracyMode = 'hybrid';
    accuracyLabel = 'Tape-Verified (Partial)';
    accuracyDetail =
      'Entered tape dimensions take priority; add chest & trouser waist for full tape-verified accuracy.';
  } else if (hasBaseline) {
    accuracyMode = 'estimated';
    accuracyLabel = 'Estimated from Height & Weight';
    accuracyDetail =
      'Estimated from height & weight — add chest/waist for exact sizing.';
  } else {
    accuracyMode = 'empty';
    accuracyLabel = 'Not Yet Entered';
    accuracyDetail =
      'Add your height & weight (or tape measurements) to unlock personalized clothing size predictions.';
  }

  const compactParts = [
    tops?.value,
    suitBlazer?.value,
    trousersDenim?.value,
  ].filter(Boolean);
  const compactSummary =
    compactParts.length > 0
      ? compactParts.join(' · ')
      : footwear
      ? `US ${footwear.us}`
      : null;

  return {
    accuracyMode,
    accuracyLabel,
    accuracyDetail,
    tapeFieldCount,
    hasBaseline,
    tops,
    dressShirt,
    suitBlazer,
    trousersDenim,
    footwear,
    compactSummary,
  };
}

// ---------------------------------------------------------------------------
// localStorage Store + Cross-Tab & Cloud Sync Bridge
// ---------------------------------------------------------------------------

const MEASUREMENTS_STORAGE_KEY = 'mens-style-blueprint-measurements-v1';

const listeners = new Set<() => void>();
let cachedMeasurements: UserMeasurements | null = null;

function sanitizePositiveNumber(
  val: unknown,
  min: number,
  max: number
): number | null {
  if (typeof val !== 'number' || !Number.isFinite(val)) return null;
  if (val < min || val > max) return null;
  return Math.round(val * 10) / 10;
}

export function sanitizeMeasurements(
  incoming?: Partial<UserMeasurements> | null
): UserMeasurements {
  if (!incoming || typeof incoming !== 'object') {
    return { ...DEFAULT_USER_MEASUREMENTS };
  }
  const unitSystem: MeasurementUnitSystem =
    incoming.unitSystem === 'metric' ? 'metric' : 'us';
  const fitPreference: MeasurementFitPreference =
    incoming.fitPreference === 'slim' ||
    incoming.fitPreference === 'regular' ||
    incoming.fitPreference === 'relaxed'
      ? incoming.fitPreference
      : 'regular';
  const shoeSizeSystem: ShoeSizeSystem =
    incoming.shoeSizeSystem === 'uk' || incoming.shoeSizeSystem === 'eu'
      ? incoming.shoeSizeSystem
      : 'us';

  return {
    unitSystem,
    heightIn: sanitizePositiveNumber(incoming.heightIn, 48, 90),
    weightLbs: sanitizePositiveNumber(incoming.weightLbs, 80, 450),
    fitPreference,
    neckIn: sanitizePositiveNumber(incoming.neckIn, 12, 24),
    chestIn: sanitizePositiveNumber(incoming.chestIn, 28, 66),
    naturalWaistIn: sanitizePositiveNumber(incoming.naturalWaistIn, 22, 62),
    trouserWaistIn: sanitizePositiveNumber(incoming.trouserWaistIn, 22, 62),
    inseamIn: sanitizePositiveNumber(incoming.inseamIn, 22, 42),
    sleeveIn: sanitizePositiveNumber(incoming.sleeveIn, 26, 44),
    shoeSizeUs: sanitizePositiveNumber(incoming.shoeSizeUs, 6, 15),
    shoeSizeSystem,
    updatedAt: typeof incoming.updatedAt === 'number' ? incoming.updatedAt : undefined,
  };
}

function readFromStorage(): UserMeasurements {
  if (typeof window === 'undefined') return DEFAULT_USER_MEASUREMENTS;
  try {
    const raw = window.localStorage.getItem(MEASUREMENTS_STORAGE_KEY);
    if (!raw) return DEFAULT_USER_MEASUREMENTS;
    return sanitizeMeasurements(JSON.parse(raw) as Partial<UserMeasurements>);
  } catch {
    return DEFAULT_USER_MEASUREMENTS;
  }
}

function writeToStorage(next: UserMeasurements): void {
  cachedMeasurements = next;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(MEASUREMENTS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota / privacy mode errors
    }
  }
  listeners.forEach((fn) => fn());
  notifyLocalDataChanged('profile');
}

export function getUserMeasurements(): UserMeasurements {
  if (cachedMeasurements === null) {
    cachedMeasurements = readFromStorage();
  }
  return cachedMeasurements;
}

export function updateUserMeasurements(
  patch: Partial<UserMeasurements>
): void {
  const prev = getUserMeasurements();
  const next = sanitizeMeasurements({
    ...prev,
    ...patch,
    updatedAt: Date.now(),
  });
  writeToStorage(next);
}

export function resetUserMeasurements(): void {
  const prev = getUserMeasurements();
  writeToStorage({
    ...DEFAULT_USER_MEASUREMENTS,
    unitSystem: prev.unitSystem,
    shoeSizeSystem: prev.shoeSizeSystem,
    updatedAt: Date.now(),
  });
}

export function replaceMeasurementsFromSync(
  incoming: Partial<UserMeasurements>
): void {
  const sanitized = sanitizeMeasurements(incoming);
  runWithoutLocalNotify(() => writeToStorage(sanitized));
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (typeof window !== 'undefined') {
    const onStorage = (e: StorageEvent) => {
      if (e.key === MEASUREMENTS_STORAGE_KEY || e.key === null) {
        cachedMeasurements = readFromStorage();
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

export function useUserMeasurements(): UserMeasurements {
  return useSyncExternalStore(
    subscribe,
    getUserMeasurements,
    () =>
      typeof window === 'undefined'
        ? DEFAULT_USER_MEASUREMENTS
        : getUserMeasurements()
  );
}

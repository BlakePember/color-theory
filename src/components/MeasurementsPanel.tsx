import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Footprints,
  Info,
  RotateCcw,
  Ruler,
  Shirt,
  Sparkles,
} from 'lucide-react';
import {
  MEASUREMENT_FIT_PREFERENCES,
  MENS_SHOE_CONVERSIONS,
  MeasurementUnitSystem,
  ShoeSizeSystem,
  UserMeasurements,
  cmToIn,
  feetInchesToInches,
  formatHeightDisplay,
  hasAnyMeasurements,
  inToCm,
  inchesToFeetInches,
  kgToLbs,
  lbsToKg,
  predictMenswearSizes,
  resetUserMeasurements,
  shoeSystemToUs,
  updateUserMeasurements,
  usToShoeSystem,
  useUserMeasurements,
} from '../data/measurements';
import { BodyShapeId, getBodyShapeMeta } from '../data/personalProfile';

interface PredictedSizeCardProps {
  measurements: UserMeasurements;
  bodyShape: BodyShapeId;
  onEditMeasurements?: () => void;
  onOpenSizingGuide?: () => void;
  title?: string;
}

export function PredictedSizeCard({
  measurements,
  bodyShape,
  onEditMeasurements,
  onOpenSizingGuide,
  title = 'Your Estimated Sizes',
}: PredictedSizeCardProps) {
  const prediction = useMemo(
    () => predictMenswearSizes(measurements, bodyShape),
    [measurements, bodyShape]
  );
  const bodyMeta = getBodyShapeMeta(bodyShape);

  const badgeTone =
    prediction.accuracyMode === 'tape-verified'
      ? 'border-[#C9D8C5] bg-[#E9EFE7] text-[#28472D]'
      : prediction.accuracyMode === 'hybrid'
      ? 'border-[#CBD7E1] bg-[#EDF1F4] text-[#284257]'
      : prediction.accuracyMode === 'estimated'
      ? 'border-[#E7D0B1] bg-[#F8EFE2] text-[#7A4D1D]'
      : 'border-[#DFDDD5] bg-[#FAF9F6] text-[#66645E]';

  const hasAnySize = Boolean(
    prediction.tops ||
      prediction.dressShirt ||
      prediction.suitBlazer ||
      prediction.trousersDenim ||
      prediction.footwear
  );

  return (
    <div
      data-testid="predicted-size-card"
      data-accuracy-mode={prediction.accuracyMode}
      className="rounded-xl border border-[#DFDDD5] bg-[#FAF9F6] p-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.11em] text-[#7A7770]">
              {title}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10.5px] font-medium ${badgeTone}`}
            >
              {prediction.accuracyMode === 'tape-verified' ||
              prediction.accuracyMode === 'hybrid' ? (
                <CheckCircle2 className="h-3 w-3 shrink-0" />
              ) : (
                <Info className="h-3 w-3 shrink-0" />
              )}
              <span>
                {prediction.accuracyMode === 'tape-verified'
                  ? 'Tape-Verified'
                  : prediction.accuracyMode === 'hybrid'
                  ? 'Tape-Verified (Partial)'
                  : prediction.accuracyMode === 'estimated'
                  ? 'Estimated from height & weight — add chest/waist for exact sizing'
                  : 'Add measurements to predict'}
              </span>
            </span>
          </div>
          {hasAnySize && (
            <p className="mt-1 text-[11px] text-[#66645E]">
              {measurements.heightIn != null &&
                `${formatHeightDisplay(measurements.heightIn, measurements.unitSystem)} · `}
              {measurements.weightLbs != null &&
                (measurements.unitSystem === 'metric'
                  ? `${lbsToKg(measurements.weightLbs)} kg · `
                  : `${Math.round(measurements.weightLbs)} lbs · `)}
              {bodyMeta.shortLabel} build ·{' '}
              {MEASUREMENT_FIT_PREFERENCES.find(
                (f) => f.id === measurements.fitPreference
              )?.label ?? 'Tailored'}{' '}
              fit
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onOpenSizingGuide && (
            <button
              type="button"
              onClick={onOpenSizingGuide}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#5E5C56] hover:text-[#1A1A19]"
            >
              <span>How to Measure &amp; Charts</span>
              <ArrowUpRight className="h-3 w-3" />
            </button>
          )}
          {onEditMeasurements && (
            <button
              type="button"
              onClick={onEditMeasurements}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#1A1A19] bg-[#1A1A19] px-3 py-1 text-[11px] font-medium text-[#F5F4F0] transition hover:bg-[#333330]"
            >
              <Ruler className="h-3 w-3" />
              <span>{hasAnySize ? 'Edit Measurements' : 'Enter My Measurements'}</span>
            </button>
          )}
        </div>
      </div>

      {!hasAnySize ? (
        <div className="mt-3 rounded-lg border border-dashed border-[#D4D1C7] bg-white/80 px-4 py-4 text-xs text-[#5E5C56]">
          <p className="font-medium text-[#1A1A19]">
            No measurements saved yet.
          </p>
          <p className="mt-1 leading-relaxed text-[#66645E]">
            Enter your <strong className="text-[#1A1A19]">Height &amp; Weight</strong> for instant baseline predictions, or add tape measurements (<strong className="text-[#1A1A19]">Chest, Neck, Waist, Inseam &amp; Sleeve</strong>) for Tape-Verified sizing across tops, dress shirts, suits, denim, and footwear.
          </p>
        </div>
      ) : (
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          {/* 1. Tops / Tees / Sweaters */}
          <SizeSlotTile
            label="Tops / Tees / Knits"
            value={prediction.tops?.value ?? '—'}
            sublabel={
              prediction.tops?.sublabel ?? 'Add height & weight or chest tape'
            }
            source={prediction.tops?.source}
          />

          {/* 2. Dress Shirts */}
          <SizeSlotTile
            label="Dress Shirts"
            value={prediction.dressShirt?.value ?? '—'}
            sublabel={
              prediction.dressShirt?.sublabel ?? 'Add neck & sleeve or height/weight'
            }
            source={prediction.dressShirt?.source}
          />

          {/* 3. Suits & Blazers */}
          <SizeSlotTile
            label="Suits & Blazers"
            value={prediction.suitBlazer?.value ?? '—'}
            sublabel={
              prediction.suitBlazer?.sublabel ?? 'Add chest & height for S/R/L/XL'
            }
            source={prediction.suitBlazer?.source}
          />

          {/* 4. Trousers & Denim */}
          <SizeSlotTile
            label="Trousers & Denim"
            value={prediction.trousersDenim?.value ?? '—'}
            sublabel={
              prediction.trousersDenim?.sublabel ?? 'Add waist & inseam'
            }
            source={prediction.trousersDenim?.source}
          />

          {/* 5. Footwear */}
          <div className="flex flex-col justify-between rounded-lg border border-[#E2E0D8] bg-white px-3 py-2.5">
            <div className="flex items-center justify-between gap-1">
              <span className="font-mono text-[9.5px] uppercase tracking-[0.09em] text-[#7A7770]">
                Footwear
              </span>
              {prediction.footwear && (
                <span className="rounded-full bg-[#E9EFE7] px-1.5 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.06em] text-[#28472D]">
                  Exact
                </span>
              )}
            </div>
            {prediction.footwear ? (
              <>
                <div className="mt-1 font-serif text-lg leading-tight font-semibold text-[#1A1A19]">
                  US {prediction.footwear.us}
                </div>
                <div className="mt-0.5 font-mono text-[10px] text-[#464540]">
                  UK {prediction.footwear.uk} · EU {prediction.footwear.eu} ·{' '}
                  {prediction.footwear.cm} cm
                </div>
              </>
            ) : (
              <>
                <div className="mt-1 font-serif text-lg leading-tight text-[#A3A096]">
                  —
                </div>
                <div className="mt-0.5 text-[10.5px] text-[#75726B]">
                  Add US, UK, or EU shoe size
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function SizeSlotTile({
  label,
  value,
  sublabel,
  source,
}: {
  label: string;
  value: string;
  sublabel: string;
  source?: 'tape' | 'estimated';
}) {
  return (
    <div className="flex flex-col justify-between rounded-lg border border-[#E2E0D8] bg-white px-3 py-2.5">
      <div className="flex items-center justify-between gap-1">
        <span className="font-mono text-[9.5px] uppercase tracking-[0.09em] text-[#7A7770]">
          {label}
        </span>
        {source && (
          <span
            className={`rounded-full px-1.5 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.06em] ${
              source === 'tape'
                ? 'bg-[#E9EFE7] text-[#28472D]'
                : 'bg-[#F3EFE6] text-[#7A5C28]'
            }`}
          >
            {source === 'tape' ? 'Tape' : 'Est.'}
          </span>
        )}
      </div>
      <div
        className={`mt-1 font-serif text-lg leading-tight font-semibold ${
          value === '—' ? 'text-[#A3A096]' : 'text-[#1A1A19]'
        }`}
      >
        {value}
      </div>
      <div className="mt-0.5 text-[10.5px] leading-snug text-[#66645E]">
        {sublabel}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Compact Numeric Tape Input with smooth decimal typing & unit conversion
// ---------------------------------------------------------------------------

interface LengthInputProps {
  id: string;
  label: string;
  hint: string;
  valueIn: number | null;
  unitSystem: MeasurementUnitSystem;
  placeholderUs: string;
  placeholderMetric: string;
  minIn: number;
  maxIn: number;
  onChangeIn: (nextIn: number | null) => void;
}

function LengthInput({
  id,
  label,
  hint,
  valueIn,
  unitSystem,
  placeholderUs,
  placeholderMetric,
  minIn,
  maxIn,
  onChangeIn,
}: LengthInputProps) {
  const formatted =
    valueIn == null
      ? ''
      : unitSystem === 'metric'
      ? String(inToCm(valueIn))
      : String(valueIn);

  const [draft, setDraft] = useState(formatted);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) {
      setDraft(formatted);
    }
  }, [formatted, focused]);

  const commitValue = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) {
      onChangeIn(null);
      return;
    }
    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    const asInches = unitSystem === 'metric' ? cmToIn(parsed) : parsed;
    if (asInches >= minIn && asInches <= maxIn) {
      onChangeIn(Math.round(asInches * 10) / 10);
    }
  };

  return (
    <div className="flex flex-col">
      <label
        htmlFor={id}
        className="flex items-baseline justify-between gap-1 text-[11px] font-medium text-[#3D3C38]"
      >
        <span>{label}</span>
        <span className="font-mono text-[9.5px] text-[#8A8780]">
          {unitSystem === 'metric' ? 'cm' : 'in'}
        </span>
      </label>
      <input
        id={id}
        type="number"
        inputMode="decimal"
        step="0.5"
        value={draft}
        placeholder={unitSystem === 'metric' ? placeholderMetric : placeholderUs}
        title={hint}
        onFocus={() => setFocused(true)}
        onChange={(e) => {
          setDraft(e.target.value);
          commitValue(e.target.value);
        }}
        onBlur={() => {
          setFocused(false);
          commitValue(draft);
          setDraft(
            valueIn == null
              ? ''
              : unitSystem === 'metric'
              ? String(inToCm(valueIn))
              : String(valueIn)
          );
        }}
        className="mt-1 min-h-[34px] w-full rounded-lg border border-[#DCDAD1] bg-white px-2.5 py-1.5 text-xs text-[#1A1A19] outline-none transition placeholder:text-[#ABA89E] focus:border-[#1A1A19]"
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Full "My Measurements" Editor Panel (Embedded inside Personalize)
// ---------------------------------------------------------------------------

interface MeasurementsEditorProps {
  bodyShape: BodyShapeId;
  onOpenSizingGuide?: () => void;
}

export function MeasurementsEditor({
  bodyShape,
  onOpenSizingGuide,
}: MeasurementsEditorProps) {
  const measurements = useUserMeasurements();
  const [tapeExpanded, setTapeExpanded] = useState<boolean>(() =>
    Boolean(
      measurements.neckIn ||
        measurements.chestIn ||
        measurements.naturalWaistIn ||
        measurements.trouserWaistIn ||
        measurements.inseamIn ||
        measurements.sleeveIn ||
        measurements.shoeSizeUs
    )
  );

  // Height drafts (US ft/in or Metric cm)
  const ftIn =
    measurements.heightIn != null
      ? inchesToFeetInches(measurements.heightIn)
      : { feet: 5, inches: 10 };
  const [heightCmDraft, setHeightCmDraft] = useState(
    measurements.heightIn != null
      ? String(Math.round(measurements.heightIn * 2.54))
      : ''
  );
  const [heightCmFocused, setHeightCmFocused] = useState(false);

  useEffect(() => {
    if (!heightCmFocused) {
      setHeightCmDraft(
        measurements.heightIn != null
          ? String(Math.round(measurements.heightIn * 2.54))
          : ''
      );
    }
  }, [measurements.heightIn, heightCmFocused]);

  // Weight draft (lbs or kg)
  const weightFormatted =
    measurements.weightLbs == null
      ? ''
      : measurements.unitSystem === 'metric'
      ? String(lbsToKg(measurements.weightLbs))
      : String(Math.round(measurements.weightLbs));
  const [weightDraft, setWeightDraft] = useState(weightFormatted);
  const [weightFocused, setWeightFocused] = useState(false);

  useEffect(() => {
    if (!weightFocused) {
      setWeightDraft(weightFormatted);
    }
  }, [weightFormatted, weightFocused]);

  const handleWeightChange = (raw: string) => {
    setWeightDraft(raw);
    const trimmed = raw.trim();
    if (!trimmed) {
      updateUserMeasurements({ weightLbs: null });
      return;
    }
    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    const asLbs =
      measurements.unitSystem === 'metric' ? kgToLbs(parsed) : parsed;
    if (asLbs >= 80 && asLbs <= 450) {
      updateUserMeasurements({ weightLbs: Math.round(asLbs * 10) / 10 });
    }
  };

  const hasData = hasAnyMeasurements(measurements);
  const enteredTapeCount = [
    measurements.neckIn,
    measurements.chestIn,
    measurements.naturalWaistIn,
    measurements.trouserWaistIn,
    measurements.inseamIn,
    measurements.sleeveIn,
  ].filter((v) => v != null).length;

  return (
    <div
      data-testid="my-measurements-panel"
      className="space-y-3 border-t border-[#ECEAE4] pt-3.5 sm:col-span-2"
    >
      {/* Header Row + US <-> Metric Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Ruler className="h-3.5 w-3.5 text-[#5E5C56]" />
          <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
            My Measurements &amp; Size Predictor
          </span>
          {enteredTapeCount > 0 && (
            <span className="rounded-full border border-[#C9D8C5] bg-[#E9EFE7] px-2 py-0.5 font-mono text-[9.5px] text-[#28472D]">
              {enteredTapeCount} tape {enteredTapeCount === 1 ? 'field' : 'fields'}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* US <-> Metric Unit Toggle */}
          <div
            role="group"
            aria-label="Measurement unit system"
            className="inline-flex rounded-lg border border-[#DCDAD1] bg-[#FAF9F6] p-0.5"
          >
            <button
              type="button"
              onClick={() => updateUserMeasurements({ unitSystem: 'us' })}
              className={`rounded-md px-2.5 py-1 font-mono text-[10px] font-medium transition ${
                measurements.unitSystem === 'us'
                  ? 'bg-[#1A1A19] text-[#F5F4F0]'
                  : 'text-[#5E5C56] hover:text-[#1A1A19]'
              }`}
            >
              US (in / lbs)
            </button>
            <button
              type="button"
              onClick={() => updateUserMeasurements({ unitSystem: 'metric' })}
              className={`rounded-md px-2.5 py-1 font-mono text-[10px] font-medium transition ${
                measurements.unitSystem === 'metric'
                  ? 'bg-[#1A1A19] text-[#F5F4F0]'
                  : 'text-[#5E5C56] hover:text-[#1A1A19]'
              }`}
            >
              Metric (cm / kg)
            </button>
          </div>

          {hasData && (
            <button
              type="button"
              onClick={resetUserMeasurements}
              title="Clear all saved measurements"
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 font-mono text-[10px] uppercase tracking-[0.07em] text-[#8A8780] transition hover:bg-[#F1EFE9] hover:text-[#1A1A19]"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {/* Quick Baseline Inputs: Height, Weight & Fit Preference */}
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-[#EAE8E1] bg-[#FAF9F6]/70 p-3 sm:grid-cols-12">
        {/* Height */}
        <div className="sm:col-span-4">
          <span className="block text-[11px] font-medium text-[#3D3C38]">
            Height
          </span>
          {measurements.unitSystem === 'us' ? (
            <div className="mt-1 grid grid-cols-2 gap-1.5">
              <div className="relative">
                <select
                  aria-label="Height feet"
                  value={measurements.heightIn != null ? String(ftIn.feet) : ''}
                  onChange={(e) => {
                    const v = e.target.value;
                    if (!v) {
                      updateUserMeasurements({ heightIn: null });
                      return;
                    }
                    const nextFt = Number(v);
                    const curIn = measurements.heightIn != null ? ftIn.inches : 0;
                    updateUserMeasurements({
                      heightIn: feetInchesToInches(nextFt, curIn),
                    });
                  }}
                  className="min-h-[34px] w-full rounded-lg border border-[#DCDAD1] bg-white px-2 py-1.5 text-xs text-[#1A1A19] outline-none focus:border-[#1A1A19]"
                >
                  <option value="">ft</option>
                  {[4, 5, 6, 7].map((f) => (
                    <option key={f} value={f}>
                      {f} ft
                    </option>
                  ))}
                </select>
              </div>
              <div className="relative">
                <select
                  aria-label="Height inches"
                  value={measurements.heightIn != null ? String(ftIn.inches) : ''}
                  onChange={(e) => {
                    const v = e.target.value;
                    if (!v) return;
                    const nextIn = Number(v);
                    const curFt = measurements.heightIn != null ? ftIn.feet : 5;
                    updateUserMeasurements({
                      heightIn: feetInchesToInches(curFt, nextIn),
                    });
                  }}
                  className="min-h-[34px] w-full rounded-lg border border-[#DCDAD1] bg-white px-2 py-1.5 text-xs text-[#1A1A19] outline-none focus:border-[#1A1A19]"
                >
                  <option value="">in</option>
                  {Array.from({ length: 12 }, (_, i) => i).map((inch) => (
                    <option key={inch} value={inch}>
                      {inch} in
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ) : (
            <div className="relative mt-1">
              <input
                type="number"
                inputMode="numeric"
                aria-label="Height in centimeters"
                placeholder="e.g. 178"
                value={heightCmDraft}
                onFocus={() => setHeightCmFocused(true)}
                onChange={(e) => {
                  setHeightCmDraft(e.target.value);
                  const val = Number(e.target.value);
                  if (!e.target.value.trim()) {
                    updateUserMeasurements({ heightIn: null });
                  } else if (Number.isFinite(val) && val >= 122 && val <= 228) {
                    updateUserMeasurements({ heightIn: cmToIn(val) });
                  }
                }}
                onBlur={() => setHeightCmFocused(false)}
                className="min-h-[34px] w-full rounded-lg border border-[#DCDAD1] bg-white pr-9 pl-2.5 py-1.5 text-xs text-[#1A1A19] outline-none placeholder:text-[#ABA89E] focus:border-[#1A1A19]"
              />
              <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 font-mono text-[10px] text-[#8A8780]">
                cm
              </span>
            </div>
          )}
        </div>

        {/* Weight */}
        <div className="sm:col-span-3">
          <label
            htmlFor="msb-weight-input"
            className="block text-[11px] font-medium text-[#3D3C38]"
          >
            Weight ({measurements.unitSystem === 'metric' ? 'kg' : 'lbs'})
          </label>
          <input
            id="msb-weight-input"
            type="number"
            inputMode="decimal"
            placeholder={measurements.unitSystem === 'metric' ? 'e.g. 79' : 'e.g. 175'}
            value={weightDraft}
            onFocus={() => setWeightFocused(true)}
            onChange={(e) => handleWeightChange(e.target.value)}
            onBlur={() => setWeightFocused(false)}
            className="mt-1 min-h-[34px] w-full rounded-lg border border-[#DCDAD1] bg-white px-2.5 py-1.5 text-xs text-[#1A1A19] outline-none placeholder:text-[#ABA89E] focus:border-[#1A1A19]"
          />
        </div>

        {/* Fit Preference */}
        <div className="sm:col-span-5">
          <span className="block text-[11px] font-medium text-[#3D3C38]">
            Fit Preference
          </span>
          <div className="mt-1 grid grid-cols-3 gap-1">
            {MEASUREMENT_FIT_PREFERENCES.map((fp) => {
              const active = measurements.fitPreference === fp.id;
              return (
                <button
                  key={fp.id}
                  type="button"
                  title={fp.note}
                  onClick={() => updateUserMeasurements({ fitPreference: fp.id })}
                  className={`min-h-[34px] rounded-lg border px-2 py-1 text-[11px] font-medium transition ${
                    active
                      ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                      : 'border-[#DCDAD1] bg-white text-[#464540] hover:border-[#BDB9AE]'
                  }`}
                >
                  {fp.shortLabel}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Optional Tape Measurements Toggle & Grid */}
      <div className="rounded-xl border border-[#EAE8E1] bg-white p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setTapeExpanded((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1A1A19]"
          >
            <Shirt className="h-3.5 w-3.5 text-[#5E5C56]" />
            <span>
              Optional Tape Measurements{' '}
              <span className="font-normal text-[#75726B]">
                (for Tape-Verified accuracy)
              </span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => setTapeExpanded((v) => !v)}
            className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#5E5C56] hover:text-[#1A1A19]"
          >
            {tapeExpanded ? 'Hide Tape Fields' : 'Add Tape Measurements'}
          </button>
        </div>

        {tapeExpanded && (
          <div className="mt-3 space-y-3 border-t border-[#F0EEE8] pt-3">
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
              <LengthInput
                id="msb-tape-neck"
                label="Neck"
                hint="Around base of neck with one finger of slack"
                valueIn={measurements.neckIn}
                unitSystem={measurements.unitSystem}
                placeholderUs="15.5"
                placeholderMetric="39.5"
                minIn={12}
                maxIn={24}
                onChangeIn={(v) => updateUserMeasurements({ neckIn: v })}
              />
              <LengthInput
                id="msb-tape-chest"
                label="Chest"
                hint="Fullest part of chest, level under arms, relaxed breath"
                valueIn={measurements.chestIn}
                unitSystem={measurements.unitSystem}
                placeholderUs="40"
                placeholderMetric="101.5"
                minIn={28}
                maxIn={66}
                onChangeIn={(v) => updateUserMeasurements({ chestIn: v })}
              />
              <LengthInput
                id="msb-tape-nat-waist"
                label="Natural Waist"
                hint="Just above navel — used for high-rise trousers & suits"
                valueIn={measurements.naturalWaistIn}
                unitSystem={measurements.unitSystem}
                placeholderUs="32.5"
                placeholderMetric="82.5"
                minIn={22}
                maxIn={62}
                onChangeIn={(v) => updateUserMeasurements({ naturalWaistIn: v })}
              />
              <LengthInput
                id="msb-tape-trouser-waist"
                label="Trouser Waist"
                hint="Where your pants actually sit on your hips/waist"
                valueIn={measurements.trouserWaistIn}
                unitSystem={measurements.unitSystem}
                placeholderUs="33.5"
                placeholderMetric="85"
                minIn={22}
                maxIn={62}
                onChangeIn={(v) => updateUserMeasurements({ trouserWaistIn: v })}
              />
              <LengthInput
                id="msb-tape-inseam"
                label="Inseam"
                hint="Crotch seam straight down to preferred trouser break"
                valueIn={measurements.inseamIn}
                unitSystem={measurements.unitSystem}
                placeholderUs="30"
                placeholderMetric="76"
                minIn={22}
                maxIn={42}
                onChangeIn={(v) => updateUserMeasurements({ inseamIn: v })}
              />
              <LengthInput
                id="msb-tape-sleeve"
                label="Sleeve"
                hint="Center back of neck, across shoulder, down bent arm to wrist"
                valueIn={measurements.sleeveIn}
                unitSystem={measurements.unitSystem}
                placeholderUs="34.5"
                placeholderMetric="87.5"
                minIn={26}
                maxIn={44}
                onChangeIn={(v) => updateUserMeasurements({ sleeveIn: v })}
              />
            </div>

            {/* Shoe Size Picker (US / UK / EU) */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F0EEE8] pt-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <Footprints className="h-3.5 w-3.5 text-[#5E5C56]" />
                <span className="text-[11px] font-medium text-[#3D3C38]">
                  Shoe Size
                </span>
                <div
                  role="group"
                  aria-label="Shoe size input system"
                  className="inline-flex rounded-md border border-[#DCDAD1] bg-[#FAF9F6] p-0.5"
                >
                  {(['us', 'uk', 'eu'] as ShoeSizeSystem[]).map((sys) => (
                    <button
                      key={sys}
                      type="button"
                      onClick={() => updateUserMeasurements({ shoeSizeSystem: sys })}
                      className={`rounded px-2 py-0.5 font-mono text-[9.5px] uppercase transition ${
                        measurements.shoeSizeSystem === sys
                          ? 'bg-[#1A1A19] text-[#F5F4F0]'
                          : 'text-[#5E5C56] hover:text-[#1A1A19]'
                      }`}
                    >
                      {sys}
                    </button>
                  ))}
                </div>

                <select
                  aria-label={`Shoe size (${measurements.shoeSizeSystem.toUpperCase()})`}
                  value={
                    measurements.shoeSizeUs != null
                      ? String(
                          usToShoeSystem(
                            measurements.shoeSizeUs,
                            measurements.shoeSizeSystem
                          )
                        )
                      : ''
                  }
                  onChange={(e) => {
                    const v = e.target.value;
                    if (!v) {
                      updateUserMeasurements({ shoeSizeUs: null });
                      return;
                    }
                    updateUserMeasurements({
                      shoeSizeUs: shoeSystemToUs(
                        Number(v),
                        measurements.shoeSizeSystem
                      ),
                    });
                  }}
                  className="min-h-[32px] rounded-lg border border-[#DCDAD1] bg-white px-2.5 py-1 text-xs text-[#1A1A19] outline-none focus:border-[#1A1A19]"
                >
                  <option value="">Select size…</option>
                  {MENS_SHOE_CONVERSIONS.map((row) => {
                    const displayVal =
                      measurements.shoeSizeSystem === 'uk'
                        ? row.uk
                        : measurements.shoeSizeSystem === 'eu'
                        ? row.eu
                        : row.us;
                    return (
                      <option key={row.us} value={displayVal}>
                        {measurements.shoeSizeSystem.toUpperCase()} {displayVal} (
                        {row.cm} cm)
                      </option>
                    );
                  })}
                </select>
              </div>

              {onOpenSizingGuide && (
                <button
                  type="button"
                  onClick={onOpenSizingGuide}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#5E5C56] hover:text-[#1A1A19]"
                >
                  <Sparkles className="h-3 w-3" />
                  <span>Not sure how to measure? Open Guide</span>
                  <ArrowUpRight className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Live Predicted Size Card */}
      <PredictedSizeCard
        measurements={measurements}
        bodyShape={bodyShape}
        onOpenSizingGuide={onOpenSizingGuide}
      />
    </div>
  );
}

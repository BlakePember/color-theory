import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Footprints,
  Info,
  Ruler,
  Shirt,
  Sparkles,
  Tag,
} from 'lucide-react';
import {
  MENS_SHOE_CONVERSIONS,
  formatHeightDisplay,
  formatLengthValue,
  hasAnyMeasurements,
  lbsToKg,
  useUserMeasurements,
} from '../data/measurements';
import { usePersonalProfile } from '../data/personalProfile';
import {
  DRESS_SHIRT_SIZE_CHART,
  HOW_TO_MEASURE_CARDS,
  MeasureDiagramId,
  SIZING_GUIDE_FILTERS,
  SUIT_LENGTH_GUIDE,
  SUIT_SIZE_CHART,
  SizingFilterId,
  TOPS_SIZE_CHART,
} from '../data/sizingGuide';
import { PredictedSizeCard } from './MeasurementsPanel';

function MeasureDiagramSvg({ kind }: { kind: MeasureDiagramId }) {
  const tape = '#C46A28';
  const bodyFill = '#F4F2EC';
  const bodyStroke = '#B9B5AA';
  const accentStroke = '#1A1A19';

  return (
    <svg
      viewBox="0 0 140 124"
      className="h-28 w-full max-w-[140px]"
      role="img"
      aria-label={`Diagram showing how to measure ${kind}`}
      data-measure-diagram={kind}
    >
      {/* Subtle Blueprint Grid Background */}
      <rect
        x="4"
        y="4"
        width="132"
        height="116"
        rx="10"
        fill="#FAF9F6"
        stroke="#E6E3DA"
        strokeWidth="1"
      />
      <path
        d="M35 4 V120 M70 4 V120 M105 4 V120 M4 34 H136 M4 64 H136 M4 94 H136"
        stroke="#ECEAE4"
        strokeWidth="0.7"
      />

      {kind === 'neck' && (
        <g>
          {/* Head & Upper Shoulders Bust */}
          <path
            d="M28 112 Q32 82 54 74 L58 58 L82 58 L86 74 Q108 82 112 112 Z"
            fill={bodyFill}
            stroke={bodyStroke}
            strokeWidth="1.2"
          />
          <ellipse
            cx="70"
            cy="35"
            rx="16"
            ry="20"
            fill={bodyFill}
            stroke={bodyStroke}
            strokeWidth="1.2"
          />
          {/* Measuring Tape Ring at Collar Base */}
          <path
            d="M54 66 Q70 76 86 66"
            fill="none"
            stroke={tape}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M55 62 Q70 57 85 62"
            fill="none"
            stroke={tape}
            strokeWidth="1.6"
            strokeDasharray="3 2.5"
            opacity="0.7"
          />
          {/* One-Finger Slack Marker */}
          <circle cx="84" cy="68" r="3.2" fill="#FFFFFF" stroke={tape} strokeWidth="1.5" />
          <text
            x="92"
            y="71"
            className="fill-[#7A4D1D] font-mono text-[7.5px] font-semibold"
          >
            +1 finger
          </text>
        </g>
      )}

      {kind === 'chest' && (
        <g>
          {/* Torso with Arms at Sides */}
          <circle cx="70" cy="20" r="10.5" fill={bodyFill} stroke={bodyStroke} strokeWidth="1.2" />
          <path
            d="M42 40 Q52 34 62 34 L78 34 Q88 34 98 40 L108 88 L96 90 L91 56 L90 112 L50 112 L49 56 L44 90 L32 88 Z"
            fill={bodyFill}
            stroke={bodyStroke}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Horizontal Level Tape Under Arms Across Fullest Chest */}
          <path
            d="M47 56 Q70 61 93 56"
            fill="none"
            stroke={tape}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M49 52 Q70 49 91 52"
            fill="none"
            stroke={tape}
            strokeWidth="1.4"
            strokeDasharray="3 2.5"
            opacity="0.65"
          />
          {/* Level Guideline Arrows */}
          <path d="M22 57 H43 M97 57 H118" stroke={accentStroke} strokeWidth="1" strokeDasharray="2 2" opacity="0.5" />
          <text
            x="70"
            y="72"
            textAnchor="middle"
            className="fill-[#7A4D1D] font-mono text-[7.5px] font-semibold"
          >
            LEVEL &amp; FULLEST
          </text>
        </g>
      )}

      {kind === 'sleeve' && (
        <g>
          {/* Back/Three-Quarter Torso with Slightly Bent Arm */}
          <circle cx="56" cy="21" r="10.5" fill={bodyFill} stroke={bodyStroke} strokeWidth="1.2" />
          <path
            d="M34 40 Q45 34 56 34 Q68 34 78 40 L99 66 L93 102 L82 100 L86 70 L74 56 L74 112 L38 112 L38 56 L30 92 L20 90 Z"
            fill={bodyFill}
            stroke={bodyStroke}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Tape Path: Center Back Neck -> Shoulder Point -> Bent Elbow -> Wrist Bone */}
          <path
            d="M56 34 L77 41 L94 67 L88 99"
            fill="none"
            stroke={tape}
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* 3 Anchor Points */}
          <circle cx="56" cy="34" r="3" fill="#FFFFFF" stroke={tape} strokeWidth="1.6" />
          <circle cx="77" cy="41" r="2.8" fill="#FFFFFF" stroke={tape} strokeWidth="1.6" />
          <circle cx="94" cy="67" r="2.5" fill={tape} />
          <circle cx="88" cy="99" r="3" fill="#FFFFFF" stroke={tape} strokeWidth="1.6" />
          <text x="84" y="34" className="fill-[#7A4D1D] font-mono text-[7px] font-semibold">
            1→2
          </text>
          <text x="100" y="70" className="fill-[#7A4D1D] font-mono text-[7px] font-semibold">
            BENT
          </text>
          <text x="95" y="102" className="fill-[#7A4D1D] font-mono text-[7px] font-semibold">
            WRIST
          </text>
        </g>
      )}

      {kind === 'waist' && (
        <g>
          {/* Mid-Torso + Hips Silhouette */}
          <path
            d="M44 16 L96 16 L92 54 Q91 66 95 82 L94 114 L74 114 L70 88 L66 114 L46 114 L45 82 Q49 66 48 54 Z"
            fill={bodyFill}
            stroke={bodyStroke}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Navel Reference Dot */}
          <circle cx="70" cy="60" r="1.4" fill="#8A8780" />
          {/* Natural Waist (Higher — Above Navel) */}
          <path
            d="M47 48 Q70 53 93 48"
            fill="none"
            stroke={tape}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <text x="100" y="49" className="fill-[#7A4D1D] font-mono text-[6.8px] font-semibold">
            NATURAL
          </text>
          {/* Trouser Waist (Lower — Where Pants Sit) */}
          <path
            d="M46 69 Q70 74 94 69"
            fill="none"
            stroke="#2B5278"
            strokeWidth="2.6"
            strokeDasharray="4 2"
            strokeLinecap="round"
          />
          <text x="99" y="72" className="fill-[#284257] font-mono text-[6.8px] font-semibold">
            TROUSER
          </text>
        </g>
      )}

      {kind === 'inseam' && (
        <g>
          {/* Flat-Lay / Standing Trousers Outline */}
          <path
            d="M44 14 L96 14 L100 108 L76 108 L70 46 L64 108 L40 108 Z"
            fill={bodyFill}
            stroke={bodyStroke}
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
          <line x1="44" y1="22" x2="96" y2="22" stroke={bodyStroke} strokeWidth="1" />
          {/* Inner Seam Measurement Line (Crotch Seam -> Hem) */}
          <line
            x1="70"
            y1="46"
            x2="76"
            y2="108"
            stroke={tape}
            strokeWidth="2.8"
            strokeDasharray="4 2"
            strokeLinecap="round"
          />
          <circle cx="70" cy="46" r="3.2" fill="#FFFFFF" stroke={tape} strokeWidth="1.6" />
          <circle cx="76" cy="108" r="3.2" fill="#FFFFFF" stroke={tape} strokeWidth="1.6" />
          <text x="79" y="50" className="fill-[#7A4D1D] font-mono text-[7px] font-semibold">
            CROTCH
          </text>
          <text x="82" y="109" className="fill-[#7A4D1D] font-mono text-[7px] font-semibold">
            HEM
          </text>
        </g>
      )}

      {kind === 'shoulders' && (
        <g>
          {/* Back View Upper Torso */}
          <circle cx="70" cy="22" r="11" fill={bodyFill} stroke={bodyStroke} strokeWidth="1.2" />
          <path
            d="M36 45 Q52 36 70 36 Q88 36 104 45 L112 96 L99 98 L94 60 L92 112 L48 112 L46 60 L41 98 L28 96 Z"
            fill={bodyFill}
            stroke={bodyStroke}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Acromion-to-Acromion Straight Back Tape */}
          <path
            d="M37 45 Q70 39 103 45"
            fill="none"
            stroke={tape}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="37" cy="45" r="3.2" fill="#FFFFFF" stroke={tape} strokeWidth="1.6" />
          <circle cx="103" cy="45" r="3.2" fill="#FFFFFF" stroke={tape} strokeWidth="1.6" />
          <text
            x="70"
            y="60"
            textAnchor="middle"
            className="fill-[#7A4D1D] font-mono text-[7.5px] font-semibold"
          >
            BONE TO BONE
          </text>
        </g>
      )}
    </svg>
  );
}

interface SizingGuideProps {
  initialFilter?: SizingFilterId;
  onOpenPersonalizeInSandbox?: () => void;
}

export function SizingGuide({
  initialFilter = 'all',
  onOpenPersonalizeInSandbox,
}: SizingGuideProps) {
  const [filter, setFilter] = useState<SizingFilterId>(initialFilter);
  const measurements = useUserMeasurements();
  const personalProfile = usePersonalProfile();

  useEffect(() => {
    setFilter(initialFilter);
  }, [initialFilter]);

  const showHowToMeasure = filter === 'all' || filter === 'how-to-measure';
  const showSizeCharts = filter === 'all' || filter === 'size-charts';
  const showMySizes = filter === 'all' || filter === 'my-sizes';

  const savedTapeRows = [
    measurements.heightIn != null
      ? {
          label: 'Height',
          val: formatHeightDisplay(measurements.heightIn, measurements.unitSystem),
        }
      : null,
    measurements.weightLbs != null
      ? {
          label: 'Weight',
          val:
            measurements.unitSystem === 'metric'
              ? `${lbsToKg(measurements.weightLbs)} kg`
              : `${Math.round(measurements.weightLbs)} lbs`,
        }
      : null,
    measurements.neckIn != null
      ? {
          label: 'Neck',
          val: formatLengthValue(measurements.neckIn, measurements.unitSystem),
        }
      : null,
    measurements.chestIn != null
      ? {
          label: 'Chest',
          val: formatLengthValue(measurements.chestIn, measurements.unitSystem),
        }
      : null,
    measurements.naturalWaistIn != null
      ? {
          label: 'Natural Waist',
          val: formatLengthValue(measurements.naturalWaistIn, measurements.unitSystem),
        }
      : null,
    measurements.trouserWaistIn != null
      ? {
          label: 'Trouser Waist',
          val: formatLengthValue(measurements.trouserWaistIn, measurements.unitSystem),
        }
      : null,
    measurements.inseamIn != null
      ? {
          label: 'Inseam',
          val: formatLengthValue(measurements.inseamIn, measurements.unitSystem),
        }
      : null,
    measurements.sleeveIn != null
      ? {
          label: 'Sleeve',
          val: formatLengthValue(measurements.sleeveIn, measurements.unitSystem),
        }
      : null,
  ].filter((x): x is { label: string; val: string } => x !== null);

  return (
    <div className="space-y-6" data-testid="sizing-guide">
      {/* Compact Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Sizing & Measurements sections"
          className="scrollbar-none flex flex-nowrap items-center gap-1.5 overflow-x-auto py-0.5 sm:flex-wrap"
        >
          {SIZING_GUIDE_FILTERS.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(f.id)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition ${
                  active
                    ? 'bg-[#1A1A19] text-[#F5F4F0]'
                    : 'border border-[#DCDAD1] bg-white text-[#5E5C56] hover:border-[#1A1A19] hover:text-[#1A1A19]'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.11em] text-[#7A7770]">
          6 Measuring Points · 4 Universal Charts · Live Predictor
        </span>
      </div>

      {/* ================================================================
          SECTION 1: MY PREDICTED SIZES (LIVE EMBEDDED CARD)
         ================================================================ */}
      {showMySizes && (
        <section id="sizing-my-predicted-sizes" className="space-y-3">
          <div className="rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)]">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#3B6241]" />
                <h2 className="font-serif text-xl text-[#1A1A19]">
                  My Predicted Sizes
                </h2>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
                Synced with Personalize &amp; Cloud Profile
              </span>
            </div>

            <PredictedSizeCard
              measurements={measurements}
              bodyShape={personalProfile.bodyShape}
              onEditMeasurements={onOpenPersonalizeInSandbox}
            />

            {hasAnyMeasurements(measurements) && savedTapeRows.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#ECEAE4] pt-3">
                <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
                  Your Saved Specs:
                </span>
                {savedTapeRows.map((row) => (
                  <span
                    key={row.label}
                    className="rounded-full border border-[#E2E0D8] bg-[#FAF9F6] px-2.5 py-0.5 text-[11px] text-[#3D3C38]"
                  >
                    <span className="text-[#7A7770]">{row.label}:</span>{' '}
                    <strong className="font-semibold text-[#1A1A19]">{row.val}</strong>
                  </span>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ================================================================
          SECTION 2: HOW TO MEASURE YOURSELF (6 CARDS + SVG DIAGRAMS)
         ================================================================ */}
      {showHowToMeasure && (
        <section id="sizing-how-to-measure" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#7A7770]">
                Step-by-Step Measuring Guide
              </p>
              <h2 className="mt-0.5 font-serif text-2xl text-[#1A1A19]">
                How to Measure Yourself Accurately
              </h2>
            </div>
            <span className="text-xs text-[#66645E]">
              Use a flexible cloth tailor’s tape · stand relaxed · wear a thin base tee
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {HOW_TO_MEASURE_CARDS.map((card) => (
              <article
                key={card.id}
                id={`measure-${card.id}`}
                className="flex flex-col justify-between rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)]"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#8A8780]">
                        POINT {card.number}
                      </span>
                      <h3 className="mt-0.5 font-serif text-xl text-[#1A1A19]">
                        {card.title}
                      </h3>
                      <p className="mt-0.5 text-[11px] font-medium text-[#66645E]">
                        {card.usedFor}
                      </p>
                    </div>
                    <div className="w-[118px] shrink-0">
                      <MeasureDiagramSvg kind={card.id} />
                    </div>
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-[#464540]">
                    {card.summary}
                  </p>

                  <ol className="mt-3 space-y-1.5 border-t border-[#F0EEE8] pt-3">
                    {card.steps.map((step, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-xs leading-relaxed text-[#3D3C38]"
                      >
                        <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#1A1A19] font-mono text-[9px] font-semibold text-[#F5F4F0]">
                          {idx + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="mt-4 space-y-2 border-t border-[#F0EEE8] pt-3">
                  <div className="flex items-start gap-1.5 text-[11px] leading-snug text-[#28472D]">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3B6241]" />
                    <span>
                      <strong>Tip:</strong> {card.proTip}
                    </span>
                  </div>
                  <div className="flex items-start gap-1.5 text-[11px] leading-snug text-[#7A4D1D]">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B4742C]" />
                    <span>
                      <strong>Watch-out:</strong> {card.watchOut}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* ================================================================
          SECTION 3: UNIVERSAL MENSWEAR SIZE CHARTS + VANITY SIZING CALLOUT
         ================================================================ */}
      {showSizeCharts && (
        <section id="sizing-universal-charts" className="space-y-5">
          {/* Vanity Sizing & Online Shopping Tip Callout */}
          <div
            id="sizing-vanity-tip"
            className="rounded-2xl border border-[#E7D0B1] bg-[#FDF8F1] p-5"
          >
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E7D0B1] bg-white text-[#8A541C]">
                <Tag className="h-4 w-4" />
              </div>
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-serif text-lg text-[#1A1A19]">
                    Vanity Sizing &amp; The Online Shopping Secret
                  </h3>
                  <span className="rounded-full border border-[#E7D0B1] bg-white px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#7A4D1D]">
                    Must Know
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-[#464540]">
                  A tagged <strong className="text-[#1A1A19]">&ldquo;32&rdquo; waist</strong> in casual jeans or chinos rarely measures 32 inches — most modern brands build in{' '}
                  <strong className="text-[#1A1A19]">1.5–2 inches of vanity ease</strong>, meaning a tagged 32 actually measures{' '}
                  <strong className="text-[#1A1A19]">33.5–34&Prime;</strong> flat around the waistband. Meanwhile, traditional wool dress trousers often measure much closer to their true tagged number.
                </p>
                <p className="text-xs leading-relaxed text-[#464540]">
                  <strong className="text-[#1A1A19]">How to nail online orders every time:</strong> Ignore arbitrary S/M/L labels and compare your saved{' '}
                  <strong className="text-[#1A1A19]">Tape-Verified</strong> body measurements directly against each brand&apos;s{' '}
                  <em>garment measurement chart</em> — allowing ~2–3&Prime; of ease over your body chest for shirts and ~3–4&Prime; for tailored jackets.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Chart 1: Tops (XS-XXL) */}
            <div
              id="chart-tops"
              className="rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)]"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Shirt className="h-4 w-4 text-[#5E5C56]" />
                  <h3 className="font-serif text-xl text-[#1A1A19]">
                    Tops, Tees &amp; Knitwear (XS–XXL)
                  </h3>
                </div>
                <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
                  Body Measure
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E2E0D8] font-mono text-[10px] uppercase tracking-[0.09em] text-[#7A7770]">
                      <th className="py-2 pr-3">Size</th>
                      <th className="py-2 pr-3">Chest (in)</th>
                      <th className="py-2 pr-3">Chest (cm)</th>
                      <th className="py-2 pr-3">Waist (in)</th>
                      <th className="py-2">Neck (in)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0EEE8]">
                    {TOPS_SIZE_CHART.map((row) => (
                      <tr key={row.size} className="hover:bg-[#FAF9F6]">
                        <td className="py-2 pr-3 font-mono font-semibold text-[#1A1A19]">
                          {row.size}
                        </td>
                        <td className="py-2 pr-3 text-[#3D3C38]">{row.chestIn}</td>
                        <td className="py-2 pr-3 text-[#66645E]">{row.chestCm}</td>
                        <td className="py-2 pr-3 text-[#3D3C38]">{row.waistIn}</td>
                        <td className="py-2 text-[#66645E]">{row.neckIn}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Chart 2: Dress Shirts (Neck & Sleeve) */}
            <div
              id="chart-dress-shirts"
              className="rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)]"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Ruler className="h-4 w-4 text-[#5E5C56]" />
                  <h3 className="font-serif text-xl text-[#1A1A19]">
                    Dress Shirts (Neck &amp; Sleeve)
                  </h3>
                </div>
                <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
                  Collar Sizing
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E2E0D8] font-mono text-[10px] uppercase tracking-[0.09em] text-[#7A7770]">
                      <th className="py-2 pr-3">Neck</th>
                      <th className="py-2 pr-3">EU / cm</th>
                      <th className="py-2 pr-3">Standard Sleeves</th>
                      <th className="py-2 pr-3">Chest</th>
                      <th className="py-2">Alpha</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0EEE8]">
                    {DRESS_SHIRT_SIZE_CHART.map((row) => (
                      <tr key={row.neckIn} className="hover:bg-[#FAF9F6]">
                        <td className="py-2 pr-3 font-mono font-semibold text-[#1A1A19]">
                          {row.neckIn}
                        </td>
                        <td className="py-2 pr-3 text-[#66645E]">{row.neckCm}</td>
                        <td className="py-2 pr-3 text-[#3D3C38]">
                          {row.standardSleeves}
                        </td>
                        <td className="py-2 pr-3 text-[#3D3C38]">{row.chestFit}</td>
                        <td className="py-2 font-mono text-[11px] text-[#66645E]">
                          {row.alphaRef}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Chart 3: Suits & Blazers (36-48) + S/R/L/XL Length Guide */}
            <div
              id="chart-suits"
              className="rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)]"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Info className="h-4 w-4 text-[#5E5C56]" />
                  <h3 className="font-serif text-xl text-[#1A1A19]">
                    Suits &amp; Blazers (36–48)
                  </h3>
                </div>
                <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
                  US / UK vs. EU
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E2E0D8] font-mono text-[10px] uppercase tracking-[0.09em] text-[#7A7770]">
                      <th className="py-2 pr-3">US / UK</th>
                      <th className="py-2 pr-3">EU</th>
                      <th className="py-2 pr-3">Chest (in)</th>
                      <th className="py-2 pr-3">Drop-6 Pant</th>
                      <th className="py-2">Alpha</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0EEE8]">
                    {SUIT_SIZE_CHART.map((row) => (
                      <tr key={row.usSize} className="hover:bg-[#FAF9F6]">
                        <td className="py-2 pr-3 font-mono font-semibold text-[#1A1A19]">
                          {row.usSize}
                        </td>
                        <td className="py-2 pr-3 font-mono text-[#66645E]">
                          {row.euSize}
                        </td>
                        <td className="py-2 pr-3 text-[#3D3C38]">{row.chestIn}</td>
                        <td className="py-2 pr-3 text-[#3D3C38]">{row.drop6Waist}</td>
                        <td className="py-2 font-mono text-[11px] text-[#66645E]">
                          {row.alphaRef}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Short / Regular / Long / XL Height Breakdown */}
              <div className="mt-4 border-t border-[#ECEAE4] pt-3">
                <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
                  Jacket Length by Height (S / R / L / XL)
                </span>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {SUIT_LENGTH_GUIDE.map((item) => (
                    <div
                      key={item.code}
                      className="rounded-lg border border-[#EAE8E1] bg-[#FAF9F6] px-2.5 py-2"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono text-xs font-semibold text-[#1A1A19]">
                          {item.code} · {item.label}
                        </span>
                        <span className="font-mono text-[10px] text-[#5E5C56]">
                          {item.heightUs}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[10.5px] leading-snug text-[#66645E]">
                        {item.heightMetric} — {item.note}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Chart 4: Footwear (US / UK / EU / CM) */}
            <div
              id="chart-footwear"
              className="rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)]"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Footprints className="h-4 w-4 text-[#5E5C56]" />
                  <h3 className="font-serif text-xl text-[#1A1A19]">
                    Footwear Conversion (US / UK / EU / CM)
                  </h3>
                </div>
                <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
                  Men&apos;s Standard
                </span>
              </div>
              <div className="max-h-[340px] overflow-y-auto pr-1">
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="sticky top-0 bg-white">
                    <tr className="border-b border-[#E2E0D8] font-mono text-[10px] uppercase tracking-[0.09em] text-[#7A7770]">
                      <th className="py-2 pr-3">US</th>
                      <th className="py-2 pr-3">UK</th>
                      <th className="py-2 pr-3">EU</th>
                      <th className="py-2">Foot Length (CM)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0EEE8]">
                    {MENS_SHOE_CONVERSIONS.filter(
                      (r) => r.us >= 7 && r.us <= 14
                    ).map((row) => {
                      const isUserSize =
                        measurements.shoeSizeUs != null &&
                        measurements.shoeSizeUs === row.us;
                      return (
                        <tr
                          key={row.us}
                          className={
                            isUserSize
                              ? 'bg-[#E9EFE7]/70 font-semibold text-[#28472D]'
                              : 'hover:bg-[#FAF9F6]'
                          }
                        >
                          <td className="py-1.5 pr-3 font-mono font-semibold text-[#1A1A19]">
                            {row.us}
                            {isUserSize && (
                              <span className="ml-1.5 rounded-full bg-[#28472D] px-1.5 py-0.5 font-mono text-[8.5px] uppercase text-[#F5F4F0]">
                                You
                              </span>
                            )}
                          </td>
                          <td className="py-1.5 pr-3 font-mono text-[#3D3C38]">
                            {row.uk}
                          </td>
                          <td className="py-1.5 pr-3 font-mono text-[#3D3C38]">
                            {row.eu}
                          </td>
                          <td className="py-1.5 font-mono text-[#66645E]">
                            {row.cm.toFixed(1)} cm
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Flame,
  Layers,
  Luggage,
  ShieldCheck,
  Sparkles,
  Wind,
} from 'lucide-react';
import {
  ALWAYS_FOLD_ITEMS,
  ALWAYS_HANG_ITEMS,
  CORE_IRONING_TECHNIQUES,
  EVERYDAY_FOLD_CARDS,
  FABRIC_HEAT_TABLE,
  FOLDING_FILTERS,
  FoldDiagramId,
  FoldingFilterId,
  IRON_SHIRT_STEPS,
  IRON_TROUSERS_STEPS,
  SUIT_PACK_STEPS,
  TRAVEL_FOLD_METHODS,
  TRAVEL_PACKING_HACKS,
} from '../data/foldingGuide';

interface FoldingIroningGuideProps {
  initialFilter?: FoldingFilterId;
}

/** Minimalist step-by-step SVG folding diagram for everyday menswear pieces */
function EverydayFoldDiagramSvg({ id }: { id: FoldDiagramId }) {
  const stroke = '#1A1A19';
  const fill = '#FFFFFF';
  const guide = '#B4742C';

  return (
    <svg
      viewBox="0 0 210 64"
      className="h-auto w-full"
      role="img"
      aria-label={`Minimalist step-by-step folding diagram for ${id}`}
      data-fold-diagram={id}
    >
      <rect x="0.5" y="0.5" width="209" height="63" rx="10" fill="#FAF9F6" stroke="#E6E4DD" strokeWidth="1" />

      {id === 'tshirt' && (
        <>
          {/* Step 1: Flat tee with vertical third fold lines */}
          <g transform="translate(10, 8)">
            <path d="M10 4 L18 2 L24 6 L30 2 L38 4 L46 15 L39 19 L36 14 L36 44 L12 44 L12 14 L9 19 L2 15 Z" fill={fill} stroke={stroke} strokeWidth="1.2" strokeLinejoin="round" />
            <line x1="17" y1="5" x2="17" y2="44" stroke={guide} strokeWidth="1.1" strokeDasharray="2.5 2" />
            <line x1="31" y1="5" x2="31" y2="44" stroke={guide} strokeWidth="1.1" strokeDasharray="2.5 2" />
          </g>
          <path d="M63 32 L73 32 M70 29 L73 32 L70 35" fill="none" stroke="#8A8780" strokeWidth="1.2" strokeLinecap="round" />
          {/* Step 2: Narrow vertical strip with horizontal fold line */}
          <g transform="translate(82, 8)">
            <rect x="8" y="3" width="22" height="41" rx="2" fill={fill} stroke={stroke} strokeWidth="1.2" />
            <line x1="6" y1="24" x2="32" y2="24" stroke={guide} strokeWidth="1.2" strokeDasharray="2.5 2" />
            <path d="M19 37 L19 28 M16.5 30.5 L19 28 L21.5 30.5" fill="none" stroke={guide} strokeWidth="1.2" strokeLinecap="round" />
          </g>
          <path d="M126 32 L136 32 M133 29 L136 32 L133 35" fill="none" stroke="#8A8780" strokeWidth="1.2" strokeLinecap="round" />
          {/* Step 3: Crisp compact file-fold rectangle */}
          <g transform="translate(148, 16)">
            <rect x="4" y="4" width="38" height="24" rx="3" fill={fill} stroke={stroke} strokeWidth="1.4" />
            <path d="M18 4 Q23 8 28 4" fill="none" stroke={stroke} strokeWidth="1.1" />
            <text x="23" y="21" textAnchor="middle" fill="#28472D" fontSize="6.5" fontWeight="700" fontFamily="ui-monospace, Menlo, monospace">
              FILE FOLD
            </text>
          </g>
        </>
      )}

      {id === 'sweater' && (
        <>
          {/* Step 1: Knit laid flat with inward sleeve fold arrows */}
          <g transform="translate(8, 8)">
            <path d="M15 4 Q24 9 33 4 L46 14 L42 40 L35 38 L35 16 L35 44 L13 44 L13 16 L13 38 L6 40 L2 14 Z" fill={fill} stroke={stroke} strokeWidth="1.2" strokeLinejoin="round" />
            <path d="M7 28 Q16 22 22 25" fill="none" stroke={guide} strokeWidth="1.2" strokeLinecap="round" />
            <path d="M41 28 Q32 22 26 25" fill="none" stroke={guide} strokeWidth="1.2" strokeLinecap="round" />
          </g>
          <path d="M62 32 L72 32 M69 29 L72 32 L69 35" fill="none" stroke="#8A8780" strokeWidth="1.2" strokeLinecap="round" />
          {/* Step 2: Sleeves crossed inward + center horizontal fold */}
          <g transform="translate(82, 8)">
            <rect x="6" y="4" width="26" height="40" rx="2.5" fill={fill} stroke={stroke} strokeWidth="1.2" />
            <path d="M6 12 L28 24 M32 12 L10 24" stroke="#8A8780" strokeWidth="1" strokeDasharray="2 2" />
            <line x1="4" y1="25" x2="34" y2="25" stroke={guide} strokeWidth="1.2" strokeDasharray="2.5 2" />
          </g>
          <path d="M126 32 L136 32 M133 29 L136 32 L133 35" fill="none" stroke="#8A8780" strokeWidth="1.2" strokeLinecap="round" />
          {/* Step 3: Soft folded knit stack */}
          <g transform="translate(148, 17)">
            <rect x="4" y="10" width="38" height="16" rx="3" fill="#EFECE5" stroke="#BDB9AE" strokeWidth="1.1" />
            <rect x="4" y="2" width="38" height="16" rx="3" fill={fill} stroke={stroke} strokeWidth="1.4" />
            <text x="23" y="13" textAnchor="middle" fill="#28472D" fontSize="6.5" fontWeight="700" fontFamily="ui-monospace, Menlo, monospace">
              FOLD FLAT
            </text>
          </g>
        </>
      )}

      {id === 'trousers' && (
        <>
          {/* Step 1: Pants aligned leg-over-leg along crease */}
          <g transform="translate(14, 7)">
            <path d="M8 2 L28 2 L26 48 L11 48 Z" fill={fill} stroke={stroke} strokeWidth="1.2" strokeLinejoin="round" />
            <line x1="18" y1="3" x2="18" y2="48" stroke="#8A8780" strokeWidth="0.9" strokeDasharray="2 2" />
            <line x1="6" y1="26" x2="30" y2="26" stroke={guide} strokeWidth="1.2" strokeDasharray="2.5 2" />
          </g>
          <path d="M56 32 L68 32 M65 29 L68 32 L65 35" fill="none" stroke="#8A8780" strokeWidth="1.2" strokeLinecap="round" />
          {/* Step 2: Folded in half with optional third line */}
          <g transform="translate(78, 14)">
            <rect x="8" y="4" width="24" height="30" rx="2" fill={fill} stroke={stroke} strokeWidth="1.25" />
            <line x1="6" y1="19" x2="34" y2="19" stroke={guide} strokeWidth="1.2" strokeDasharray="2.5 2" />
            <path d="M20 29 L20 22 M17.5 24.5 L20 22 L22.5 24.5" fill="none" stroke={guide} strokeWidth="1.2" strokeLinecap="round" />
          </g>
          <path d="M124 32 L136 32 M133 29 L136 32 L133 35" fill="none" stroke="#8A8780" strokeWidth="1.2" strokeLinecap="round" />
          {/* Step 3: Crisp creased fold */}
          <g transform="translate(148, 17)">
            <rect x="4" y="4" width="38" height="22" rx="3" fill={fill} stroke={stroke} strokeWidth="1.4" />
            <line x1="10" y1="15" x2="36" y2="15" stroke="#C5C1B7" strokeWidth="1" />
            <text x="23" y="19" textAnchor="middle" fill="#28472D" fontSize="6.2" fontWeight="700" fontFamily="ui-monospace, Menlo, monospace">
              CREASED
            </text>
          </g>
        </>
      )}

      {id === 'dress-shirt' && (
        <>
          {/* Step 1: Buttoned shirt face-down, sleeves folding straight down */}
          <g transform="translate(8, 8)">
            <path d="M16 4 L24 2 L32 4 L45 14 L40 42 L34 40 L34 16 L34 45 L14 45 L14 16 L14 40 L8 42 L3 14 Z" fill={fill} stroke={stroke} strokeWidth="1.2" strokeLinejoin="round" />
            <line x1="18" y1="6" x2="18" y2="45" stroke={guide} strokeWidth="1.1" strokeDasharray="2.5 2" />
            <line x1="30" y1="6" x2="30" y2="45" stroke={guide} strokeWidth="1.1" strokeDasharray="2.5 2" />
          </g>
          <path d="M62 32 L72 32 M69 29 L72 32 L69 35" fill="none" stroke="#8A8780" strokeWidth="1.2" strokeLinecap="round" />
          {/* Step 2: Sleeves straight down back + 2 horizontal folds */}
          <g transform="translate(82, 7)">
            <rect x="7" y="4" width="24" height="42" rx="2" fill={fill} stroke={stroke} strokeWidth="1.2" />
            <line x1="5" y1="21" x2="33" y2="21" stroke={guide} strokeWidth="1.15" strokeDasharray="2.5 2" />
            <line x1="5" y1="36" x2="33" y2="36" stroke={guide} strokeWidth="1.15" strokeDasharray="2.5 2" />
          </g>
          <path d="M126 32 L136 32 M133 29 L136 32 L133 35" fill="none" stroke="#8A8780" strokeWidth="1.2" strokeLinecap="round" />
          {/* Step 3: Crisp collared dress shirt rectangle */}
          <g transform="translate(148, 12)">
            <rect x="6" y="6" width="34" height="30" rx="2.5" fill={fill} stroke={stroke} strokeWidth="1.4" />
            <path d="M14 6 L23 13 L32 6 M14 6 L16 2 L30 2 L32 6" fill="#FAF9F6" stroke={stroke} strokeWidth="1.15" strokeLinejoin="round" />
            <circle cx="23" cy="18" r="1.2" fill={stroke} />
            <circle cx="23" cy="25" r="1.2" fill={stroke} />
          </g>
        </>
      )}
    </svg>
  );
}

/** 4-Step Visual SVG Diagram: Inside-Out Shoulder Fold for Suit Jackets */
function SuitPackStepSvg({ step }: { step: number }) {
  const outerWool = '#1E344D';
  const lining = '#DCE3EA';
  const ink = '#1A1A19';
  const accent = '#D97706';

  return (
    <svg
      viewBox="0 0 140 112"
      className="h-auto w-full max-w-[165px]"
      role="img"
      aria-label={`Suit jacket travel folding diagram step ${step}`}
      data-suit-pack-step={step}
    >
      <rect x="1" y="1" width="138" height="110" rx="12" fill="#FAF9F6" stroke="#E2E0D8" strokeWidth="1" />

      {step === 1 && (
        <>
          {/* Jacket upright; LEFT shoulder popped inside-out (light lining visible) */}
          <path
            d="M42 18 L58 14 L70 30 L82 14 L98 18 L112 32 L106 86 L95 86 L94 40 L92 92 L70 92 L70 30"
            fill={outerWool}
            stroke={ink}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Left inverted shoulder in lining tone */}
          <path
            d="M70 30 L58 14 L40 18 L28 32 L35 86 L46 86 L46 40 L48 92 L70 92 Z"
            fill={lining}
            stroke={ink}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Curved pop-inside-out arrow on left shoulder */}
          <path d="M35 28 Q24 14 46 13" fill="none" stroke={accent} strokeWidth="2.1" strokeLinecap="round" />
          <path d="M43 10 L47 13 L43 16" fill="none" stroke={accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <text x="70" y="104" textAnchor="middle" fill="#5E5C56" fontSize="7.5" fontWeight="600" fontFamily="ui-monospace, Menlo, monospace">
            INVERT 1 SHOULDER
          </text>
        </>
      )}

      {step === 2 && (
        <>
          {/* Right shoulder tucking INTO inverted left shoulder (lining outward) */}
          <path
            d="M44 18 L66 14 L84 22 L84 92 L46 92 L44 40 L34 86 L26 84 L32 30 Z"
            fill={lining}
            stroke={ink}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Outer wool half sliding neatly inside */}
          <path
            d="M76 20 L98 24 L110 38 L104 86 L94 86 L92 44 L90 90 L76 90 Z"
            fill={outerWool}
            fillOpacity="0.88"
            stroke={ink}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Tuck arrow pointing left into inverted pocket */}
          <path d="M102 22 Q82 10 62 20" fill="none" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M66 16 L61 20 L66 23" fill="none" stroke={accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <text x="70" y="104" textAnchor="middle" fill="#5E5C56" fontSize="7.5" fontWeight="600" fontFamily="ui-monospace, Menlo, monospace">
            TUCK SHOULDER IN
          </text>
        </>
      )}

      {step === 3 && (
        <>
          {/* Clean half-jacket cylinder (lining out) + horizontal fold across rolled sweater */}
          <rect x="44" y="14" width="52" height="76" rx="6" fill={lining} stroke={ink} strokeWidth="1.4" />
          {/* Inner lapel seam hint */}
          <path d="M56 14 L56 90" stroke="#7A8B9C" strokeWidth="1" strokeDasharray="3 2" />
          {/* Soft rolled sweater cushion at center crease */}
          <rect x="34" y="48" width="72" height="9" rx="4.5" fill="#D5C7B2" stroke="#8C7B65" strokeWidth="1.1" />
          {/* Fold-up arrow */}
          <path d="M70 84 L70 59 M65 64 L70 59 L75 64" fill="none" stroke={accent} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <text x="70" y="104" textAnchor="middle" fill="#5E5C56" fontSize="7.5" fontWeight="600" fontFamily="ui-monospace, Menlo, monospace">
            SOFT-FOLD IN HALF
          </text>
        </>
      )}

      {step === 4 && (
        <>
          {/* Breathable garment bag resting flat on top of suitcase */}
          <rect x="22" y="28" width="96" height="60" rx="7" fill="#ECEAE4" stroke="#8A8780" strokeWidth="1.4" />
          <rect x="32" y="34" width="76" height="44" rx="5" fill="#FFFFFF" stroke="#28472D" strokeWidth="1.5" strokeDasharray="4 2" />
          <rect x="40" y="41" width="60" height="30" rx="4" fill={lining} stroke={ink} strokeWidth="1.3" />
          <text x="70" y="59" textAnchor="middle" fill="#28472D" fontSize="7.5" fontWeight="700" fontFamily="ui-monospace, Menlo, monospace">
            TOP OF SUITCASE
          </text>
          <text x="70" y="104" textAnchor="middle" fill="#28472D" fontSize="7.5" fontWeight="700" fontFamily="ui-monospace, Menlo, monospace">
            WRINKLE-FREE PACK
          </text>
        </>
      )}
    </svg>
  );
}

export function FoldingIroningGuide({
  initialFilter = 'all',
}: FoldingIroningGuideProps) {
  const [filter, setFilter] = useState<FoldingFilterId>(initialFilter);

  useEffect(() => {
    setFilter(initialFilter);
  }, [initialFilter]);

  const showEveryday = filter === 'all' || filter === 'everyday-folding';
  const showIroning = filter === 'all' || filter === 'ironing-steaming';
  const showTravel = filter === 'all' || filter === 'travel-packing';

  return (
    <div className="space-y-8">
      {/* Filter Pills Bar (Single-Row Scrollable Strip on Mobile) */}
      <div className="rounded-2xl border border-[#DFDDD5] bg-white px-4 py-3 shadow-[0_1px_2px_rgba(26,26,25,0.02)]">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative min-w-0">
            <div
              role="tablist"
              aria-label="Folding and Ironing filters"
              className="scrollbar-none flex flex-nowrap items-center gap-2 overflow-x-auto snap-x px-0.5 py-0.5 whitespace-nowrap after:w-5 after:shrink-0 after:content-[''] sm:flex-wrap sm:gap-1.5 sm:overflow-visible sm:px-0 sm:py-0 sm:after:hidden"
            >
              {FOLDING_FILTERS.map((f) => {
                const active = filter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={(e) => {
                      setFilter(f.id);
                      e.currentTarget.scrollIntoView({
                        behavior: 'smooth',
                        inline: 'center',
                        block: 'nearest',
                      });
                    }}
                    className={`min-h-[38px] shrink-0 snap-start rounded-full px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition sm:min-h-[32px] ${
                      active
                        ? 'bg-[#1A1A19] text-[#F5F4F0]'
                        : 'border border-[#E2E0D8] bg-[#FAF9F6] text-[#5E5C56] hover:border-[#BDB9AE] hover:text-[#1A1A19]'
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 right-0 bottom-0 w-7 bg-gradient-to-l from-white to-transparent sm:hidden"
            />
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
            Fold vs. Hang · Ironing Sequence · Inside-Out Suit Pack
          </span>
        </div>
      </div>

      {/* =====================================================================
          1. EVERYDAY FOLDING VS. HANGING GUIDE
         ===================================================================== */}
      {showEveryday && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#7A7770]">
                01 / Closet Ergonomics
              </span>
              <h2 className="mt-0.5 font-serif text-2xl text-[#1A1A19]">
                Everyday Folding vs. Hanging Guide
              </h2>
            </div>
            <span className="text-xs text-[#66645E]">
              Knits stretch on hangers; woven tailoring thrives on wide wood shoulders.
            </span>
          </div>

          {/* Fold vs. Hang Quick Reference */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-[#C9D8C5] bg-[#F3F8F2] p-5">
              <div className="flex items-center gap-2 font-mono text-[10.5px] font-semibold uppercase tracking-[0.11em] text-[#28472D]">
                <Layers className="h-3.5 w-3.5" />
                <span>Always Fold</span>
              </div>
              <ul className="mt-3 space-y-2.5">
                {ALWAYS_FOLD_ITEMS.map((entry) => (
                  <li key={entry.item} className="rounded-xl border border-[#D4E2D0] bg-white/90 p-3 text-xs leading-relaxed">
                    <div className="font-semibold text-[#1A1A19]">{entry.item}</div>
                    <p className="mt-0.5 text-[#4E4C47]">{entry.why}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-[#CBD7E1] bg-[#F4F7FA] p-5">
              <div className="flex items-center gap-2 font-mono text-[10.5px] font-semibold uppercase tracking-[0.11em] text-[#284257]">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Always Hang</span>
              </div>
              <ul className="mt-3 space-y-2.5">
                {ALWAYS_HANG_ITEMS.map((entry) => (
                  <li key={entry.item} className="rounded-xl border border-[#D8E2EB] bg-white/90 p-3 text-xs leading-relaxed">
                    <div className="font-semibold text-[#1A1A19]">{entry.item}</div>
                    <p className="mt-0.5 text-[#4E4C47]">{entry.why}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Step-by-Step Everyday Folding Cards with Minimalist SVG Diagrams */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {EVERYDAY_FOLD_CARDS.map((card) => (
              <div
                key={card.id}
                className="flex flex-col justify-between rounded-2xl border border-[#DFDDD5] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)]"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="font-serif text-xl text-[#1A1A19]">{card.title}</h3>
                      <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#7A7770]">
                        {card.bestMethod}
                      </span>
                    </div>
                    <span className="rounded-full border border-[#E2E0D8] bg-[#FAF9F6] px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#464540]">
                      {card.badge}
                    </span>
                  </div>

                  <EverydayFoldDiagramSvg id={card.id} />

                  <ol className="space-y-2 pt-1">
                    {card.steps.map((step, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-xs leading-relaxed text-[#3D3C38]">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1A1A19] font-mono text-[10px] font-semibold text-[#F5F4F0]">
                          {i + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="mt-4 rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] px-3 py-2 text-[11.5px] leading-relaxed text-[#4E4C47]">
                  <strong className="font-semibold text-[#1A1A19]">Pro Tip:</strong> {card.proTip}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* =====================================================================
          2. IRONING & STEAMING GUIDE ("HOW TO ACTUALLY IRON")
         ===================================================================== */}
      {showIroning && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#7A7770]">
                02 / How to Actually Iron
              </span>
              <h2 className="mt-0.5 font-serif text-2xl text-[#1A1A19]">
                Ironing &amp; Steaming Mastery
              </h2>
            </div>
            <span className="text-xs text-[#66645E]">
              Moisture + straight grain strokes beat cranking heat to max.
            </span>
          </div>

          {/* Iron vs. Steamer — When to Use Each */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-[#DFDDD5] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.02)]">
              <div className="flex items-center gap-2 font-mono text-[10.5px] font-semibold uppercase tracking-[0.11em] text-[#1A1A19]">
                <Flame className="h-3.5 w-3.5 text-[#B4742C]" />
                <span>Use an Iron For Crisp Structure</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#4E4C47]">
                Presses fibers flat and sharpens architectural lines on{' '}
                <strong className="font-semibold text-[#1A1A19]">
                  dress shirts, OCBDs, cotton chinos, linen shirts, and sharp trouser creases
                </strong>
                . Ideal whenever you want crisp collars, cuffs, and clean plackets.
              </p>
            </div>

            <div className="rounded-2xl border border-[#DFDDD5] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.02)]">
              <div className="flex items-center gap-2 font-mono text-[10.5px] font-semibold uppercase tracking-[0.11em] text-[#28472D]">
                <Wind className="h-3.5 w-3.5 text-[#3B6241]" />
                <span>Use a Steamer For Delicate &amp; Structured Pieces</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#4E4C47]">
                Gently relaxes creases without crushing loft on{' '}
                <strong className="font-semibold text-[#1A1A19]">
                  suit jackets, wool coats, cashmere/knitwear, silk ties, and quick travel touch-ups
                </strong>
                . <em>Never iron directly over bare wool or cashmere.</em>
              </p>
            </div>
          </div>

          {/* Prep & Core Ironing Technique (5 Golden Rules) */}
          <div className="rounded-2xl border border-[#DFDDD5] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.02)]">
            <div className="mb-3.5 flex items-center justify-between border-b border-[#ECEAE4] pb-2.5">
              <h3 className="text-sm font-semibold text-[#1A1A19]">
                Prep &amp; Core Ironing Technique
              </h3>
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
                5 Non-Negotiables
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {CORE_IRONING_TECHNIQUES.map((tech) => (
                <div
                  key={tech.id}
                  className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#ECEAE4] px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.07em] text-[#464540]">
                      {tech.tag}
                    </span>
                  </div>
                  <div className="mt-2 text-xs font-semibold text-[#1A1A19]">
                    {tech.title}
                  </div>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-[#4E4C47]">
                    {tech.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Heat Settings by Fabric Table */}
          <div className="overflow-hidden rounded-2xl border border-[#DFDDD5] bg-white shadow-[0_1px_2px_rgba(26,26,25,0.02)]">
            <div className="border-b border-[#ECEAE4] bg-[#FAF9F6] px-4 py-3">
              <h3 className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#5E5C56]">
                Heat Settings by Fabric
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#ECEAE4] bg-[#FAF9F6]/60 font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
                    <th className="px-4 py-2.5 font-medium">Fabric</th>
                    <th className="px-4 py-2.5 font-medium">Heat Dial</th>
                    <th className="px-4 py-2.5 font-medium">Steam / Cloth</th>
                    <th className="px-4 py-2.5 font-medium">Watch-Out</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECEAE4]">
                  {FABRIC_HEAT_TABLE.map((row) => (
                    <tr key={row.fabric} className="hover:bg-[#FAF9F6]/60">
                      <td className="px-4 py-3 font-semibold text-[#1A1A19]">
                        {row.fabric}
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] text-[#284257]">
                        <span className="mr-1.5 font-bold text-[#1A1A19]">{row.dots}</span>
                        {row.setting}
                      </td>
                      <td className="px-4 py-3 font-medium text-[#28472D]">
                        {row.steamRule}
                      </td>
                      <td className="px-4 py-3 text-[#57554F]">{row.watchOut}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Step-by-Step Dress Shirt (6 Steps) + Trousers & Chinos (2 Steps) */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Dress Shirt Sequence (7 cols) */}
            <div className="rounded-2xl border border-[#DFDDD5] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] lg:col-span-7">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#ECEAE4] pb-3">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.11em] text-[#7A7770]">
                    The Right Order (Zero Re-Wrinkling)
                  </span>
                  <h3 className="mt-0.5 font-serif text-xl text-[#1A1A19]">
                    How to Iron a Dress Shirt
                  </h3>
                </div>
                <span className="rounded-full bg-[#E9EFE7] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#28472D]">
                  6 Steps
                </span>
              </div>

              <ol className="space-y-3">
                {IRON_SHIRT_STEPS.map((s) => (
                  <li key={s.step} className="flex items-start gap-3 text-xs leading-relaxed">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1A1A19] font-mono text-[11px] font-semibold text-[#F5F4F0]">
                      {s.step}
                    </span>
                    <div>
                      <span className="font-semibold text-[#1A1A19]">{s.area}:</span>{' '}
                      <span className="text-[#4E4C47]">{s.instruction}</span>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            {/* Trousers & Chinos Sequence (5 cols) */}
            <div className="flex flex-col justify-between rounded-2xl border border-[#DFDDD5] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] lg:col-span-5">
              <div>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#ECEAE4] pb-3">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.11em] text-[#7A7770]">
                      Sharp Drape, Zero Pocket Marks
                    </span>
                    <h3 className="mt-0.5 font-serif text-xl text-[#1A1A19]">
                      How to Iron Trousers &amp; Chinos
                    </h3>
                  </div>
                  <span className="rounded-full bg-[#EDF1F4] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#284257]">
                    2 Steps
                  </span>
                </div>

                <ol className="space-y-4">
                  {IRON_TROUSERS_STEPS.map((s) => (
                    <li key={s.step} className="flex items-start gap-3 text-xs leading-relaxed">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1A1A19] font-mono text-[11px] font-semibold text-[#F5F4F0]">
                        {s.step}
                      </span>
                      <div>
                        <div className="font-semibold text-[#1A1A19]">{s.area}</div>
                        <p className="mt-1 text-[#4E4C47]">{s.instruction}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="mt-5 flex items-start gap-2 rounded-xl border border-[#EAD8BF] bg-[#FDF9F3] p-3 text-[11.5px] leading-relaxed text-[#7A4D1D]">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B4742C]" />
                <span>
                  <strong className="font-semibold">Wool Trouser Rule:</strong> Always lay a damp
                  cotton pressing cloth between the soleplate and wool dress trousers—pressing bare
                  wool turns the knee and seat shiny.
                </span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* =====================================================================
          3. TRAVEL FOLDING & PACKING SUITS
         ===================================================================== */}
      {showTravel && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#7A7770]">
                03 / Carry-On Architecture
              </span>
              <h2 className="mt-0.5 font-serif text-2xl text-[#1A1A19]">
                Travel Folding &amp; Packing Suits Without Wrinkles
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#28472D]">
              <Luggage className="h-3.5 w-3.5" />
              <span>Arrive sharp straight out of a carry-on.</span>
            </span>
          </div>

          {/* Core Travel Folding Methods (3 Cards) */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {TRAVEL_FOLD_METHODS.map((method) => (
              <div
                key={method.id}
                className="flex flex-col justify-between rounded-2xl border border-[#DFDDD5] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)]"
              >
                <div>
                  <span className="inline-flex rounded-full border border-[#C9D8C5] bg-[#E9EFE7] px-2.5 py-0.5 font-mono text-[9.5px] font-semibold text-[#28472D]">
                    {method.bestForBadge}
                  </span>
                  <h3 className="mt-2.5 font-serif text-xl text-[#1A1A19]">
                    {method.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#4E4C47]">
                    {method.summary}
                  </p>
                </div>
                <div className="mt-4 rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3 text-[11.5px] leading-relaxed text-[#3D3C38]">
                  <strong className="font-semibold text-[#1A1A19]">How-To:</strong> {method.howTo}
                </div>
              </div>
            ))}
          </div>

          {/* How to Pack a Suit Jacket Without Wrinkles (Inside-Out Shoulder Fold) */}
          <div className="rounded-2xl border border-[#DFDDD5] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ECEAE4] pb-3.5">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7A7770]">
                  Inside-Out Shoulder Fold · Step-by-Step Visual
                </span>
                <h3 className="mt-0.5 font-serif text-2xl text-[#1A1A19]">
                  How to Pack a Suit Jacket Without Wrinkles
                </h3>
              </div>
              <div className="flex items-center gap-3 font-mono text-[10px] text-[#5E5C56]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#1E344D]" />
                  Outer Wool
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm border border-black/15 bg-[#DCE3EA]" />
                  Inside Lining
                </span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {SUIT_PACK_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="flex flex-col items-center rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3.5 text-left"
                >
                  <SuitPackStepSvg step={item.step} />
                  <div className="mt-3 w-full">
                    <div className="flex items-center gap-1.5">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1A1A19] font-mono text-[10px] font-semibold text-[#F5F4F0]">
                        {item.step}
                      </span>
                      <span className="text-xs font-semibold text-[#1A1A19]">
                        {item.title}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#4E4C47]">
                      {item.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bonus Travel Packing Hacks */}
          <div className="rounded-2xl border border-[#C9D8C5] bg-[#F3F8F2] p-5">
            <div className="mb-3 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#28472D]" />
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#28472D]">
                Bonus Travel Packing Hacks
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {TRAVEL_PACKING_HACKS.map((hack) => (
                <div
                  key={hack.id}
                  className="rounded-xl border border-[#D4E2D0] bg-white/90 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#E9EFE7] px-2 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.06em] text-[#28472D]">
                      {hack.tag}
                    </span>
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#3B6241]" />
                  </div>
                  <div className="mt-2 text-xs font-semibold text-[#1A1A19]">
                    {hack.title}
                  </div>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-[#4E4C47]">
                    {hack.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

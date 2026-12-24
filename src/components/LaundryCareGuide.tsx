import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Droplets,
  ShieldCheck,
  Sparkles,
  Tag,
} from 'lucide-react';
import {
  CARE_SYMBOLS,
  CARE_SYMBOL_GROUPS,
  CareSymbolId,
  DRY_CLEAN_DECISION_TABLE,
  GARMENT_CARE_CARDS,
  LAUNDRY_FILTERS,
  LONGEVITY_GOLDEN_RULES,
  LaundryFilterId,
  STAIN_TRIAGE_ITEMS,
} from '../data/laundryGuide';

/** Clean, editorial ISO 3758 garment care label SVG icons */
function CareSymbolSvg({ id }: { id: CareSymbolId }) {
  const ink = '#1A1A19';
  const danger = '#A13B43';

  return (
    <svg
      viewBox="0 0 48 48"
      className="h-11 w-11 shrink-0"
      role="img"
      aria-hidden="true"
      data-care-symbol={id}
    >
      <rect
        x="1.5"
        y="1.5"
        width="45"
        height="45"
        rx="10"
        fill="#FAF9F6"
        stroke="#E2E0D8"
        strokeWidth="1"
      />

      {/* === WASHING SYMBOLS (Washtub) === */}
      {(id === 'wash-cold' ||
        id === 'wash-warm' ||
        id === 'wash-gentle' ||
        id === 'hand-wash' ||
        id === 'do-not-wash') && (
        <>
          <path
            d="M10 17 L13.8 33.5 L34.2 33.5 L38 17"
            fill="none"
            stroke={ink}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M11.2 21.5 Q16 19 20.5 21.5 T30 21.5 T36.8 21.5"
            fill="none"
            stroke={ink}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </>
      )}

      {id === 'wash-cold' && (
        <text
          x="24"
          y="30.5"
          textAnchor="middle"
          fill={ink}
          fontSize="8.5"
          fontWeight="700"
          fontFamily="ui-monospace, Menlo, monospace"
        >
          30°
        </text>
      )}

      {id === 'wash-warm' && (
        <text
          x="24"
          y="30.5"
          textAnchor="middle"
          fill={ink}
          fontSize="8.5"
          fontWeight="700"
          fontFamily="ui-monospace, Menlo, monospace"
        >
          40°
        </text>
      )}

      {id === 'wash-gentle' && (
        <>
          <circle cx="24" cy="27.5" r="1.9" fill={ink} />
          <line
            x1="14"
            y1="37.5"
            x2="34"
            y2="37.5"
            stroke={ink}
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </>
      )}

      {id === 'hand-wash' && (
        <path
          d="M21 11.5 L21 25.5 M24 10.5 L24 25.5 M27 11.8 L27 25.5 M18.5 16 L18.5 24 Q18.5 28.5 23.5 28.5 Q29.5 28.5 29.5 23.5 L29.5 16.5"
          fill="none"
          stroke={ink}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}

      {id === 'do-not-wash' && (
        <path
          d="M11 13 L37 37 M37 13 L11 37"
          stroke={danger}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      )}

      {/* === DRYING SYMBOLS (Square) === */}
      {(id === 'tumble-low' ||
        id === 'do-not-tumble' ||
        id === 'line-dry' ||
        id === 'dry-flat') && (
        <rect
          x="12"
          y="12"
          width="24"
          height="24"
          rx="1.5"
          fill="none"
          stroke={ink}
          strokeWidth="2"
        />
      )}

      {(id === 'tumble-low' || id === 'do-not-tumble') && (
        <circle
          cx="24"
          cy="24"
          r="9"
          fill="none"
          stroke={ink}
          strokeWidth="1.9"
        />
      )}

      {id === 'tumble-low' && <circle cx="24" cy="24" r="2.2" fill={ink} />}

      {id === 'do-not-tumble' && (
        <path
          d="M10.5 10.5 L37.5 37.5 M37.5 10.5 L10.5 37.5"
          stroke={danger}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      )}

      {id === 'line-dry' && (
        <path
          d="M12.5 13 Q24 23 35.5 13"
          fill="none"
          stroke={ink}
          strokeWidth="1.9"
          strokeLinecap="round"
        />
      )}

      {id === 'dry-flat' && (
        <line
          x1="16"
          y1="24"
          x2="32"
          y2="24"
          stroke={ink}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      )}

      {/* === IRONING & STEAMING SYMBOLS === */}
      {(id === 'iron-low' ||
        id === 'iron-med' ||
        id === 'iron-high' ||
        id === 'do-not-iron' ||
        id === 'steam-safe') && (
        <path
          d="M16 17 L30.5 17 Q34.5 17 35.5 22 L37 31 L11 31 Q12.5 23.5 21 23 L35 23"
          fill="none"
          stroke={ink}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}

      {id === 'iron-low' && <circle cx="24" cy="27" r="1.75" fill={ink} />}

      {id === 'iron-med' && (
        <>
          <circle cx="21" cy="27" r="1.65" fill={ink} />
          <circle cx="27" cy="27" r="1.65" fill={ink} />
        </>
      )}

      {id === 'iron-high' && (
        <>
          <circle cx="19" cy="27" r="1.5" fill={ink} />
          <circle cx="24" cy="27" r="1.5" fill={ink} />
          <circle cx="29" cy="27" r="1.5" fill={ink} />
        </>
      )}

      {id === 'do-not-iron' && (
        <path
          d="M11 13 L37 36 M37 13 L11 36"
          stroke={danger}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      )}

      {id === 'steam-safe' && (
        <path
          d="M19 34.5 L17.5 39 M24 34.5 L24 39.5 M29 34.5 L30.5 39"
          stroke="#28472D"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
      )}

      {/* === BLEACHING SYMBOLS (Triangle) === */}
      {(id === 'bleach-non-chlorine' || id === 'do-not-bleach') && (
        <path
          d="M24 12 L37 35 L11 35 Z"
          fill="none"
          stroke={ink}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      )}

      {id === 'bleach-non-chlorine' && (
        <>
          <line
            x1="21"
            y1="35"
            x2="29"
            y2="21.5"
            stroke={ink}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <line
            x1="26.5"
            y1="35"
            x2="32"
            y2="25.5"
            stroke={ink}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </>
      )}

      {id === 'do-not-bleach' && (
        <path
          d="M11 14 L37 37 M37 14 L11 37"
          stroke={danger}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      )}

      {/* === DRY CLEANING SYMBOLS (Circle) === */}
      {(id === 'dry-clean-any' ||
        id === 'dry-clean-p' ||
        id === 'dry-clean-f' ||
        id === 'do-not-dry-clean') && (
        <circle
          cx="24"
          cy="24"
          r="12"
          fill="none"
          stroke={ink}
          strokeWidth="2"
        />
      )}

      {id === 'dry-clean-p' && (
        <text
          x="24"
          y="28.5"
          textAnchor="middle"
          fill={ink}
          fontSize="13"
          fontWeight="700"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
        >
          P
        </text>
      )}

      {id === 'dry-clean-f' && (
        <text
          x="24"
          y="28.5"
          textAnchor="middle"
          fill={ink}
          fontSize="13"
          fontWeight="700"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
        >
          F
        </text>
      )}

      {id === 'do-not-dry-clean' && (
        <path
          d="M11.5 11.5 L36.5 36.5 M36.5 11.5 L11.5 36.5"
          stroke={danger}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

function methodBadgeClasses(tone: 'dry-clean' | 'cold-wash' | 'hand-wash' | 'specialty') {
  switch (tone) {
    case 'dry-clean':
      return 'border-[#CBD7E1] bg-[#EDF1F4] text-[#284257]';
    case 'cold-wash':
      return 'border-[#C9D8C5] bg-[#E9EFE7] text-[#28472D]';
    case 'hand-wash':
      return 'border-[#E7D0B1] bg-[#F8EFE2] text-[#7A4D1D]';
    case 'specialty':
      return 'border-[#DFDDD5] bg-[#FAF9F6] text-[#464540]';
  }
}

interface LaundryCareGuideProps {
  initialFilter?: LaundryFilterId;
}

export function LaundryCareGuide({ initialFilter = 'all' }: LaundryCareGuideProps) {
  const [filter, setFilter] = useState<LaundryFilterId>(initialFilter);

  useEffect(() => {
    setFilter(initialFilter);
  }, [initialFilter]);

  const showSymbols = filter === 'all' || filter === 'symbols';
  const showByGarment = filter === 'all' || filter === 'by-garment';
  const showDryCleaning = filter === 'all' || filter === 'dry-cleaning';
  const showStainTriage = filter === 'all' || filter === 'stain-triage';

  return (
    <div className="space-y-8">
      {/* Filter Pills Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DFDDD5] bg-white px-4 py-3 shadow-[0_1px_2px_rgba(26,26,25,0.02)]">
        <div className="flex flex-wrap items-center gap-1.5">
          {LAUNDRY_FILTERS.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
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
        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
          20 Tag Symbols · 6 Garment Playbooks · Stain Triage
        </span>
      </div>

      {/* =====================================================================
          1. LAUNDRY TAG SYMBOL CHEAT SHEET (5 GROUPS)
         ===================================================================== */}
      {showSymbols && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#7A7770]">
                01 / Tag Decoder
              </span>
              <h2 className="mt-0.5 font-serif text-2xl text-[#1A1A19]">
                Laundry Tag Symbol Cheat Sheet
              </h2>
            </div>
            <p className="max-w-md text-xs leading-relaxed text-[#5E5C56]">
              Every care label uses five universal shapes: <strong>Washtub</strong> (wash),{' '}
              <strong>Square</strong> (dry), <strong>Iron</strong> (press),{' '}
              <strong>Triangle</strong> (bleach), and <strong>Circle</strong> (dry clean).
            </p>
          </div>

          <div className="space-y-4">
            {CARE_SYMBOL_GROUPS.map((group) => {
              const items = CARE_SYMBOLS.filter((s) => s.group === group.id);
              return (
                <div
                  key={group.id}
                  className="rounded-2xl border border-[#DFDDD5] bg-white p-4 shadow-[0_1px_2px_rgba(26,26,25,0.02)] sm:p-5"
                >
                  <div className="mb-3.5 flex flex-wrap items-baseline justify-between gap-2 border-b border-[#ECEAE4] pb-2.5">
                    <div className="flex items-center gap-2">
                      <Tag className="h-3.5 w-3.5 text-[#7A7770]" />
                      <h3 className="text-sm font-semibold text-[#1A1A19]">
                        {group.title}
                      </h3>
                    </div>
                    <span className="text-[11px] text-[#66645E]">{group.subtitle}</span>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {items.map((sym) => (
                      <div
                        key={sym.id}
                        className={`flex items-start gap-3 rounded-xl border p-3 ${
                          sym.caution
                            ? 'border-[#E8CDD0] bg-[#FCF7F7]'
                            : 'border-[#ECEAE4] bg-[#FAF9F6]'
                        }`}
                      >
                        <CareSymbolSvg id={sym.id} />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-semibold text-[#1A1A19]">
                            {sym.name}
                          </div>
                          <div className="mt-0.5 font-mono text-[10px] text-[#7A7770]">
                            {sym.shortMeaning}
                          </div>
                          <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#4E4C47]">
                            {sym.tip}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* =====================================================================
          2. WASH VS. DRY CLEAN BREAKDOWN (BY GARMENT & FABRIC)
         ===================================================================== */}
      {showByGarment && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#7A7770]">
                02 / Care Playbooks
              </span>
              <h2 className="mt-0.5 font-serif text-2xl text-[#1A1A19]">
                Wash vs. Dry Clean by Garment &amp; Fabric
              </h2>
            </div>
            <span className="text-xs text-[#66645E]">
              Most menswear fails from heat &amp; over-washing—not wear.
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {GARMENT_CARE_CARDS.map((card) => (
              <div
                key={card.id}
                className="flex flex-col justify-between rounded-2xl border border-[#DFDDD5] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)]"
              >
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="font-serif text-xl text-[#1A1A19]">
                      {card.garment}
                    </h3>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.06em] ${methodBadgeClasses(
                        card.methodTone
                      )}`}
                    >
                      {card.methodBadge}
                    </span>
                  </div>

                  {/* Quick Metadata Chips */}
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    <span className="rounded-md border border-[#E6E4DD] bg-[#FAF9F6] px-2 py-0.5 font-mono text-[10px] text-[#57554F]">
                      Cadence: {card.frequency}
                    </span>
                    <span className="rounded-md border border-[#E6E4DD] bg-[#FAF9F6] px-2 py-0.5 font-mono text-[10px] text-[#57554F]">
                      Dry: {card.dryingRule}
                    </span>
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-[#4E4C47]">
                    {card.summary}
                  </p>

                  <ul className="mt-3.5 space-y-2 border-t border-[#ECEAE4] pt-3">
                    {card.steps.map((step, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-xs leading-relaxed text-[#3D3C38]"
                      >
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3B6241]" />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#EAD8BF] bg-[#FDF9F3] px-3 py-2.5 text-[11.5px] leading-relaxed text-[#7A4D1D]">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B4742C]" />
                  <span>
                    <strong className="font-semibold">Watch-Out:</strong> {card.watchOut}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* =====================================================================
          3. DRY CLEANING 101: WHEN TO CLEAN VS. REFRESH AT HOME
         ===================================================================== */}
      {showDryCleaning && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#7A7770]">
                03 / Dry Cleaning Decoded
              </span>
              <h2 className="mt-0.5 font-serif text-2xl text-[#1A1A19]">
                When to Dry Clean vs. Wash or Refresh at Home
              </h2>
            </div>
            <span className="text-xs text-[#66645E]">
              Dry cleaning uses liquid chemical solvents—not dry air.
            </span>
          </div>

          {/* 3-Step Suit Refresh Between Cleanings Callout */}
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#CBD7E1] bg-[#F4F7FA] p-5 md:grid-cols-3">
            <div className="rounded-xl border border-[#D8E2EB] bg-white/90 p-3.5">
              <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#284257]">
                Step 1 · After Wearing
              </div>
              <div className="mt-1 text-xs font-semibold text-[#1A1A19]">
                Brush Down with Horsehair
              </div>
              <p className="mt-1 text-[11.5px] leading-relaxed text-[#4E4C47]">
                Removes microscopic skin oils, lint, and food particles before they oxidize into odors or attract moths.
              </p>
            </div>
            <div className="rounded-xl border border-[#D8E2EB] bg-white/90 p-3.5">
              <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#284257]">
                Step 2 · 24 Hours Open Air
              </div>
              <div className="mt-1 text-xs font-semibold text-[#1A1A19]">
                Rest on a Contoured Hanger
              </div>
              <p className="mt-1 text-[11.5px] leading-relaxed text-[#4E4C47]">
                Empty pockets completely and hang outside a packed closet so wool recovers its drape naturally.
              </p>
            </div>
            <div className="rounded-xl border border-[#D8E2EB] bg-white/90 p-3.5">
              <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#284257]">
                Step 3 · Light Steam Only
              </div>
              <div className="mt-1 text-xs font-semibold text-[#1A1A19]">
                Steam Wrinkles, Skip Hard Press
              </div>
              <p className="mt-1 text-[11.5px] leading-relaxed text-[#4E4C47]">
                Hold a steamer 1–2&quot; away to freshen elbows and knees; reserve dry cleaning for spills or 1–2x per season.
              </p>
            </div>
          </div>

          {/* Quick Decision Table */}
          <div className="overflow-hidden rounded-2xl border border-[#DFDDD5] bg-white shadow-[0_1px_2px_rgba(26,26,25,0.02)]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#ECEAE4] bg-[#FAF9F6] font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
                    <th className="px-4 py-3 font-medium">Garment Type</th>
                    <th className="px-4 py-3 font-medium">Best Method</th>
                    <th className="px-4 py-3 font-medium">Why It Matters</th>
                    <th className="px-4 py-3 font-medium">Ideal Cadence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECEAE4]">
                  {DRY_CLEAN_DECISION_TABLE.map((row) => (
                    <tr key={row.category} className="hover:bg-[#FAF9F6]/60">
                      <td className="px-4 py-3 font-semibold text-[#1A1A19]">
                        {row.category}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium ${
                            row.verdict === 'Dry Clean'
                              ? 'border-[#CBD7E1] bg-[#EDF1F4] text-[#284257]'
                              : row.verdict === 'Home Cold Wash'
                              ? 'border-[#C9D8C5] bg-[#E9EFE7] text-[#28472D]'
                              : 'border-[#E7D0B1] bg-[#F8EFE2] text-[#7A4D1D]'
                          }`}
                        >
                          {row.verdict}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[#4E4C47]">{row.why}</td>
                      <td className="px-4 py-3 font-mono text-[11px] text-[#5E5C56]">
                        {row.cadence}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* =====================================================================
          4. QUICK STAIN TRIAGE & LONGEVITY GOLDEN RULES
         ===================================================================== */}
      {showStainTriage && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#7A7770]">
                04 / Emergency Playbook
              </span>
              <h2 className="mt-0.5 font-serif text-2xl text-[#1A1A19]">
                Quick Stain Triage &amp; Longevity Rules
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#28472D]">
              <Droplets className="h-3.5 w-3.5" />
              <span>Speed + cold water saves 90% of spills.</span>
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3">
            {STAIN_TRIAGE_ITEMS.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-[#DFDDD5] bg-white p-4 shadow-[0_1px_2px_rgba(26,26,25,0.02)]"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-3.5 w-3.5 text-[#7A7770]" />
                    <h3 className="text-sm font-semibold text-[#1A1A19]">
                      {item.stain}
                    </h3>
                  </div>

                  <div className="space-y-1.5 text-xs leading-relaxed">
                    <p className="text-[#3D3C38]">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[#28472D]">
                        First Move:{' '}
                      </span>
                      {item.firstMove}
                    </p>
                    <p className="text-[#4E4C47]">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[#284257]">
                        Treat:{' '}
                      </span>
                      {item.solution}
                    </p>
                  </div>
                </div>

                <div className="mt-3 rounded-xl border border-[#E8CDD0] bg-[#FCF7F7] px-3 py-2 text-[11px] leading-relaxed text-[#7D2B32]">
                  <strong className="font-semibold">Never:</strong> {item.neverDo}
                </div>
              </div>
            ))}
          </div>

          {/* Golden Longevity Callout Card */}
          <div className="rounded-2xl border border-[#C9D8C5] bg-[#F3F8F2] p-5">
            <div className="mb-3 flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#28472D]" />
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#28472D]">
                Wardrobe Longevity Golden Rules
              </h3>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {LONGEVITY_GOLDEN_RULES.map((rule) => (
                <div
                  key={rule.title}
                  className="rounded-xl border border-[#D4E2D0] bg-white/90 p-3.5"
                >
                  <div className="text-xs font-semibold text-[#1A1A19]">
                    {rule.title}
                  </div>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-[#4E4C47]">
                    {rule.detail}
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

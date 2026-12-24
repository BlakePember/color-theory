import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Ruler,
  Sparkles,
  Watch,
} from 'lucide-react';
import { OutfitState, getColor } from '../data/colors';
import {
  STRAP_HARDWARE_RULES,
  WATCHES_FILTERS,
  WATCH_OUTFIT_PRESETS,
  WATCH_STYLE_CARDS,
  WRIST_SIZE_CHART,
  WatchArchetypeId,
  WatchesFilterId,
} from '../data/watchesGuide';

function WatchDialIcon({ archetype }: { archetype: WatchArchetypeId }) {
  if (archetype === 'smartwatch') {
    return (
      <svg viewBox="0 0 48 64" className="h-14 w-10 shrink-0" aria-hidden="true">
        <rect x="14" y="2" width="20" height="14" rx="2.5" fill="#6E4730" stroke="#3B2518" strokeWidth="1" />
        <rect x="14" y="48" width="20" height="14" rx="2.5" fill="#6E4730" stroke="#3B2518" strokeWidth="1" />
        <rect x="9" y="14" width="30" height="36" rx="8" fill="#BFC5CC" stroke="#5A6068" strokeWidth="1.2" />
        <rect x="12.5" y="17.5" width="23" height="29" rx="5.5" fill="#1C1E22" />
        <rect x="39" y="23" width="2.8" height="7" rx="1.2" fill="#8E949C" />
        <text x="24" y="34.5" textAnchor="middle" fill="#F5F4F0" fontSize="9" fontFamily="ui-monospace, monospace" fontWeight="600">
          10:10
        </text>
      </svg>
    );
  }

  const isDive = archetype === 'dive';
  const isField = archetype === 'field';
  const isChrono = archetype === 'chronograph';
  const strapColor = isDive
    ? '#C4C9CF'
    : isField
    ? '#5C6648'
    : isChrono
    ? '#7A4C2E'
    : '#1F1F21';
  const dialFill = isDive || isField ? '#1E242B' : '#FAF9F5';
  const handColor = isDive || isField ? '#F5F4F0' : '#1A1A19';

  return (
    <svg viewBox="0 0 48 64" className="h-14 w-10 shrink-0" aria-hidden="true">
      {/* Strap / Bracelet */}
      <rect x="15" y="2" width="18" height="16" rx="2" fill={strapColor} stroke="rgba(26,26,25,0.28)" strokeWidth="1" />
      <rect x="15" y="46" width="18" height="16" rx="2" fill={strapColor} stroke="rgba(26,26,25,0.28)" strokeWidth="1" />
      {isDive && (
        <>
          <line x1="15" y1="8" x2="33" y2="8" stroke="#6E747C" strokeWidth="0.9" />
          <line x1="15" y1="56" x2="33" y2="56" stroke="#6E747C" strokeWidth="0.9" />
        </>
      )}
      {/* Crown & optional Chrono Pushers */}
      <rect x="39" y="29.5" width="3.5" height="5" rx="1" fill="#A5ACB5" stroke="#5E646C" strokeWidth="0.8" />
      {isChrono && (
        <>
          <rect x="37.5" y="21.5" width="3.2" height="3.2" rx="0.8" fill="#A5ACB5" stroke="#5E646C" strokeWidth="0.7" />
          <rect x="37.5" y="39.3" width="3.2" height="3.2" rx="0.8" fill="#A5ACB5" stroke="#5E646C" strokeWidth="0.7" />
        </>
      )}
      {/* Case & Bezel */}
      <circle
        cx="24"
        cy="32"
        r="15.5"
        fill={isDive ? '#253140' : '#CFD4DA'}
        stroke="#5E646C"
        strokeWidth="1.2"
      />
      {/* Dial */}
      <circle
        cx="24"
        cy="32"
        r={isDive ? 11.5 : 13.2}
        fill={dialFill}
        stroke="#6E747C"
        strokeWidth="0.75"
      />
      {/* Chronograph Sub-dials */}
      {isChrono && (
        <>
          <circle cx="19" cy="32" r="2.7" fill="none" stroke="#8C8980" strokeWidth="0.8" />
          <circle cx="29" cy="32" r="2.7" fill="none" stroke="#8C8980" strokeWidth="0.8" />
          <circle cx="24" cy="37.5" r="2.4" fill="none" stroke="#8C8980" strokeWidth="0.8" />
        </>
      )}
      {/* Hour indices */}
      <line x1="24" y1={isDive ? 22 : 20.5} x2="24" y2={isDive ? 24.2 : 23} stroke={handColor} strokeWidth="1.2" />
      <line x1="24" y1={isDive ? 39.8 : 41} x2="24" y2={isDive ? 42 : 43.5} stroke={handColor} strokeWidth="1.1" />
      <line x1={isDive ? 14 : 12.5} y1="32" x2={isDive ? 16.2 : 15} y2="32" stroke={handColor} strokeWidth="1.1" />
      <line x1={isDive ? 31.8 : 33} y1="32" x2={isDive ? 34 : 35.5} y2="32" stroke={handColor} strokeWidth="1.1" />
      {/* 10:10 Hands */}
      <line x1="24" y1="32" x2="18.8" y2="28" stroke={handColor} strokeWidth="1.5" strokeLinecap="round" />
      <line x1="24" y1="32" x2="30" y2="26.5" stroke={handColor} strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="24" cy="32" r="1.4" fill="#B58E4C" />
    </svg>
  );
}

interface WatchesGuideProps {
  onLoadInSandbox: (outfit: OutfitState, label: string) => void;
  initialFilter?: WatchesFilterId;
}

export function WatchesGuide({
  onLoadInSandbox,
  initialFilter = 'all',
}: WatchesGuideProps) {
  const [filter, setFilter] = useState<WatchesFilterId>(initialFilter);

  useEffect(() => {
    setFilter(initialFilter);
  }, [initialFilter]);

  const showStyles = filter === 'all' || filter === 'styles';
  const showSizing = filter === 'all' || filter === 'sizing';
  const showStraps = filter === 'all' || filter === 'straps-metals';

  return (
    <div className="space-y-6" data-testid="watches-guide">
      {/* Filter Pills */}
      <div
        role="tablist"
        aria-label="Watches & Straps sections"
        className="scrollbar-none flex flex-nowrap items-center gap-1.5 overflow-x-auto py-0.5 sm:flex-wrap"
      >
        {WATCHES_FILTERS.map((f) => {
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

      {/* SECTION 1: CORE WATCH STYLES */}
      {showStyles && (
        <section id="watches-styles" className="space-y-3.5">
          <div>
            <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.13em] text-[#7A7770]">
              <Watch className="h-3.5 w-3.5" />
              <span>Five Core Watch Archetypes</span>
            </p>
            <h2 className="mt-1 font-serif text-2xl text-[#1A1A19]">
              Match the watch’s formality to your outfit.
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
            {WATCH_STYLE_CARDS.map((card) => (
              <article
                key={card.id}
                id={`watch-style-${card.id}`}
                data-watch-style-card={card.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)]"
              >
                <div className="flex items-start gap-4">
                  <div className="blueprint-grid flex shrink-0 items-center justify-center rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] px-2.5 py-2">
                    <WatchDialIcon archetype={card.id} />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <h3 className="font-serif text-xl text-[#1A1A19]">
                        {card.name}
                      </h3>
                      <span className="rounded-full border border-[#DCDAD1] bg-[#FAF9F6] px-2.5 py-0.5 font-mono text-[9.5px] font-medium uppercase tracking-[0.06em] text-[#464540]">
                        {card.formalityBadge}
                      </span>
                    </div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#7A7770]">
                      {card.caseProfile}
                    </p>
                    <p className="text-xs leading-relaxed text-[#464540]">
                      {card.signatureTraits}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5 border-t border-[#ECEAE4] pt-3 text-xs">
                  <p className="text-[#3D3C38]">
                    <strong className="font-semibold text-[#1A1A19]">
                      Best With:{' '}
                    </strong>
                    {card.bestPairings}
                  </p>
                  <p className="text-[#3D3C38]">
                    <strong className="font-semibold text-[#1A1A19]">
                      Strap:{' '}
                    </strong>
                    {card.strapPairing}
                  </p>
                  <p className="text-[#7A4D1D]">
                    <strong className="font-semibold">Note: </strong>
                    {card.watchOut}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* SECTION 2: CASE SIZE VS. WRIST SIZE QUICK CHART */}
      {showSizing && (
        <section
          id="watches-sizing"
          data-testid="watch-sizing-chart"
          className="rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-6"
        >
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.13em] text-[#7A7770]">
                <Ruler className="h-3.5 w-3.5" />
                <span>Case Size vs. Wrist Size Quick Chart</span>
              </p>
              <h2 className="mt-1 font-serif text-2xl text-[#1A1A19]">
                Proportion beats diameter on the wrist.
              </h2>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
            {WRIST_SIZE_CHART.map((row) => (
              <div
                key={row.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.09em] text-[#7A7770]">
                      {row.wristLabel}
                    </span>
                    <span className="rounded-full bg-white px-2 py-0.5 font-mono text-[10px] font-medium text-[#1A1A19]">
                      {row.circumference}
                    </span>
                  </div>
                  <div className="mt-2 font-serif text-2xl text-[#1A1A19]">
                    {row.idealCase}
                  </div>
                  <div className="font-mono text-[10px] text-[#5E5C56]">
                    {row.maxLugToLug}
                  </div>
                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E5E3DC]">
                    <div
                      className="h-full rounded-full bg-[#1A1A19]"
                      style={{ width: `${row.visualWidthPct}%` }}
                    />
                  </div>
                </div>
                <p className="text-xs leading-relaxed text-[#5E5C56]">
                  {row.note}
                </p>
              </div>
            ))}
          </div>

          {/* Golden Rule Callout: Lug-to-Lug Overhang */}
          <div className="mt-4 flex flex-col items-start justify-between gap-4 rounded-xl border border-[#C9D8C5] bg-[#F3F8F2] p-4 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.11em] text-[#28472D]">
                Golden Rule · Lug-to-Lug Length
              </div>
              <p className="text-xs leading-relaxed text-[#2F4D34]">
                A watch’s <strong className="font-semibold text-[#1A1A19]">lug-to-lug length</strong>{' '}
                (tip of top lug to tip of bottom lug) should{' '}
                <strong className="font-semibold text-[#1A1A19]">
                  never overhang the flat edges of your wrist
                </strong>
                . A compact 40mm case with curved 46mm lugs wears smaller than a 38mm watch with flat 49mm lugs.
              </p>
            </div>
            {/* Compact visual wrist/lug alignment diagram */}
            <svg
              viewBox="0 0 140 52"
              className="h-12 w-32 shrink-0"
              role="img"
              aria-label="Watch lugs sitting cleanly inside wrist borders"
            >
              {/* Wrist band */}
              <rect x="6" y="13" width="128" height="26" rx="13" fill="#E8D7C3" stroke="#A68B6B" strokeWidth="1" />
              {/* Ideal wrist flat edge dashed boundaries */}
              <line x1="42" y1="7" x2="42" y2="45" stroke="#28472D" strokeWidth="1" strokeDasharray="2 2" />
              <line x1="98" y1="7" x2="98" y2="45" stroke="#28472D" strokeWidth="1" strokeDasharray="2 2" />
              {/* Watch lugs + dial sitting neatly inside */}
              <rect x="47" y="17" width="46" height="18" rx="3" fill="#B5BCC4" stroke="#464B52" strokeWidth="1" />
              <circle cx="70" cy="26" r="11" fill="#FFFFFF" stroke="#1A1A19" strokeWidth="1.4" />
              <line x1="70" y1="26" x2="66" y2="22" stroke="#1A1A19" strokeWidth="1.2" strokeLinecap="round" />
              <line x1="70" y1="26" x2="75" y2="23" stroke="#1A1A19" strokeWidth="1" strokeLinecap="round" />
            </svg>
          </div>
        </section>
      )}

      {/* SECTION 3: STRAP & HARDWARE COHESION + SANDBOX PRESETS */}
      {showStraps && (
        <section id="watches-straps-metals" className="space-y-5">
          <div className="space-y-3.5">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.13em] text-[#7A7770]">
                Strap &amp; Hardware Cohesion
              </p>
              <h2 className="mt-1 font-serif text-2xl text-[#1A1A19]">
                Three simple rules for straps, leathers, and metals.
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-3">
              {STRAP_HARDWARE_RULES.map((rule) => (
                <article
                  key={rule.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)]"
                >
                  <div className="space-y-2">
                    <span className="inline-block rounded-full border border-[#DCDAD1] bg-[#FAF9F6] px-2.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#5E5C56]">
                      {rule.tag}
                    </span>
                    <h3 className="font-serif text-xl text-[#1A1A19]">
                      {rule.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-[#464540]">
                      {rule.summary}
                    </p>
                  </div>
                  <ul className="space-y-1.5 border-t border-[#ECEAE4] pt-3">
                    {rule.examples.map((ex) => (
                      <li
                        key={ex}
                        className="flex items-start gap-2 text-xs leading-relaxed text-[#4C4A45]"
                      >
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3B6241]" />
                        <span>{ex}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>

          {/* 3 Sandbox Watch Pairing Presets */}
          <div className="space-y-3">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.13em] text-[#7A7770]">
                Try Live in the Sandbox
              </p>
              <h3 className="mt-0.5 font-serif text-2xl text-[#1A1A19]">
                Watch &amp; Outfit Pairing Formulas
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-3">
              {WATCH_OUTFIT_PRESETS.map((preset) => {
                const swatches = [
                  ...(preset.outfit.hasJacket ? [preset.outfit.jacket] : []),
                  preset.outfit.top,
                  preset.outfit.bottoms,
                  preset.outfit.shoes,
                ];
                return (
                  <div
                    key={preset.id}
                    data-watch-preset={preset.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)]"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full border border-[#DCDAD1] bg-[#FAF9F6] px-2.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.07em] text-[#5E5C56]">
                          {preset.vibeBadge}
                        </span>
                        <div className="flex items-center gap-1">
                          {swatches.map((cid, i) => {
                            const col = getColor(cid);
                            return (
                              <span
                                key={`${preset.id}-sw-${i}`}
                                className="h-3.5 w-3.5 rounded-full border border-black/15"
                                style={{ backgroundColor: col.hex }}
                                title={col.name}
                              />
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <h4 className="font-serif text-xl text-[#1A1A19]">
                          {preset.title}
                        </h4>
                        <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.07em] text-[#3B6241]">
                          {preset.watchSummary}
                        </p>
                      </div>

                      <p className="text-xs leading-relaxed text-[#5E5C56]">
                        {preset.rationale}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onLoadInSandbox(preset.outfit, preset.title)}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#1A1A19] px-4 py-2.5 text-xs font-medium text-[#F5F4F0] transition hover:bg-[#333330]"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Load in Sandbox</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

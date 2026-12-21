import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Droplets,
  Flame,
  Info,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Sun,
} from 'lucide-react';
import { OutfitState } from '../data/colors';
import {
  APPLICATION_RULES,
  CONCENTRATION_LEVELS,
  CORE_SCENT_FAMILIES,
  FRAGRANCE_FILTERS,
  FRAGRANCE_OUTFIT_PRESETS,
  FragranceFilterId,
  NOTE_PYRAMID_TIERS,
  SEASONALITY_SCIENCE,
  SEASONAL_SCENT_PROFILES,
} from '../data/fragrancesGuide';
import { analyzeOutfit } from '../engine/matchAnalyzer';
import { OutfitSilhouette } from './OutfitSilhouette';

interface FragrancesGuideProps {
  onLoadInSandbox: (outfit: OutfitState, label: string) => void;
}

function EvaporationDiagramSvg({ mode }: { mode: 'heat' | 'cold' }) {
  if (mode === 'heat') {
    return (
      <svg viewBox="0 0 120 56" className="h-12 w-28 shrink-0" aria-hidden="true">
        <rect x="2" y="2" width="116" height="52" rx="8" fill="#FFFDF9" stroke="#EADBC8" strokeWidth="1" />
        {/* Warm skin baseline */}
        <line x1="12" y1="45" x2="108" y2="45" stroke="#D39D64" strokeWidth="2" strokeLinecap="round" />
        {/* Fast expanding volatile lift waves */}
        <path d="M32 41 Q28 31 34 22 Q39 15 34 9" fill="none" stroke="#C47B2B" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M60 41 Q55 29 62 19 Q67 12 60 6" fill="none" stroke="#C47B2B" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M88 41 Q84 31 90 22 Q95 15 90 9" fill="none" stroke="#C47B2B" strokeWidth="1.5" strokeLinecap="round" />
        {/* Expanding airy projection arcs */}
        <path d="M45 14 Q60 6 75 14" fill="none" stroke="#D89B54" strokeWidth="1" strokeDasharray="2.5 2" />
        <circle cx="34" cy="9" r="1.8" fill="#C47B2B" />
        <circle cx="60" cy="6" r="2.1" fill="#C47B2B" />
        <circle cx="90" cy="9" r="1.8" fill="#C47B2B" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 56" className="h-12 w-28 shrink-0" aria-hidden="true">
      <rect x="2" y="2" width="116" height="52" rx="8" fill="#F8FBFE" stroke="#CFDCE8" strokeWidth="1" />
      {/* Cool air top breeze */}
      <path d="M14 12 Q35 9 56 12 T106 12" fill="none" stroke="#7A9BB8" strokeWidth="1" strokeDasharray="3 2.5" />
      {/* Dense grounded warm base aura */}
      <ellipse cx="60" cy="40" rx="36" ry="11" fill="#2E4C6D" opacity="0.12" />
      <ellipse cx="60" cy="41" rx="22" ry="7.5" fill="#2E4C6D" opacity="0.22" />
      <line x1="12" y1="45" x2="108" y2="45" stroke="#4F6E8E" strokeWidth="2" strokeLinecap="round" />
      {/* Slow steady warm rise */}
      <path d="M44 42 Q46 33 43 26 M60 42 Q62 31 60 22 M76 42 Q78 33 75 26" fill="none" stroke="#2E4C6D" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="60" cy="21.5" r="2" fill="#2E4C6D" />
    </svg>
  );
}

function NotePyramidSvg({
  activeTier,
  onSelectTier,
}: {
  activeTier: 'top' | 'heart' | 'base';
  onSelectTier: (tier: 'top' | 'heart' | 'base') => void;
}) {
  return (
    <svg
      viewBox="0 0 260 198"
      className="mx-auto w-full max-w-[260px] select-none"
      role="img"
      aria-label="Fragrance Note Pyramid: Top Notes 0 to 30 minutes, Heart Notes 1 to 4 hours, Base Notes 4 to 12 plus hours"
    >
      {/* Top Tier Triangle */}
      <g
        onClick={() => onSelectTier('top')}
        className="cursor-pointer transition-opacity hover:opacity-95"
      >
        <path
          d="M130 12 L166 68 L94 68 Z"
          fill={activeTier === 'top' ? '#28472D' : '#E9EFE7'}
          stroke={activeTier === 'top' ? '#1A1A19' : '#B7CCB2'}
          strokeWidth={activeTier === 'top' ? 2 : 1.25}
          strokeLinejoin="round"
        />
        <text
          x="130"
          y="48"
          textAnchor="middle"
          fill={activeTier === 'top' ? '#F5F4F0' : '#28472D'}
          fontSize="10"
          fontWeight="700"
          fontFamily="ui-monospace, Menlo, monospace"
        >
          TOP
        </text>
        <text
          x="130"
          y="61"
          textAnchor="middle"
          fill={activeTier === 'top' ? '#D6E6D8' : '#4C6650'}
          fontSize="8"
          fontFamily="ui-monospace, Menlo, monospace"
        >
          0–30 min
        </text>
      </g>

      {/* Heart / Middle Tier Trapezoid */}
      <g
        onClick={() => onSelectTier('heart')}
        className="cursor-pointer transition-opacity hover:opacity-95"
      >
        <path
          d="M90 74 L170 74 L205 128 L55 128 Z"
          fill={activeTier === 'heart' ? '#8C5824' : '#F6EFE3'}
          stroke={activeTier === 'heart' ? '#1A1A19' : '#DEC8A6'}
          strokeWidth={activeTier === 'heart' ? 2 : 1.25}
          strokeLinejoin="round"
        />
        <text
          x="130"
          y="99"
          textAnchor="middle"
          fill={activeTier === 'heart' ? '#FAF9F6' : '#6B471F'}
          fontSize="10.5"
          fontWeight="700"
          fontFamily="ui-monospace, Menlo, monospace"
        >
          HEART / MIDDLE
        </text>
        <text
          x="130"
          y="114"
          textAnchor="middle"
          fill={activeTier === 'heart' ? '#F2DFC4' : '#856137'}
          fontSize="8.5"
          fontFamily="ui-monospace, Menlo, monospace"
        >
          1–4 hours · Core Character
        </text>
      </g>

      {/* Base Tier Wide Foundation Trapezoid */}
      <g
        onClick={() => onSelectTier('base')}
        className="cursor-pointer transition-opacity hover:opacity-95"
      >
        <path
          d="M51 134 L209 134 L244 188 L16 188 Z"
          fill={activeTier === 'base' ? '#1A1A19' : '#EAE6DE'}
          stroke={activeTier === 'base' ? '#1A1A19' : '#C7C1B5'}
          strokeWidth={activeTier === 'base' ? 2 : 1.25}
          strokeLinejoin="round"
        />
        <text
          x="130"
          y="159"
          textAnchor="middle"
          fill={activeTier === 'base' ? '#F5F4F0' : '#1A1A19'}
          fontSize="11"
          fontWeight="700"
          fontFamily="ui-monospace, Menlo, monospace"
        >
          BASE NOTES
        </text>
        <text
          x="130"
          y="174"
          textAnchor="middle"
          fill={activeTier === 'base' ? '#CFCBC2' : '#57554F'}
          fontSize="8.5"
          fontFamily="ui-monospace, Menlo, monospace"
        >
          4–12+ hours · Dry-Down Anchor
        </text>
      </g>
    </svg>
  );
}

function PulsePointsSvg() {
  return (
    <svg
      viewBox="0 0 156 168"
      className="mx-auto h-40 w-36 shrink-0"
      role="img"
      aria-label="Pulse point spray targets: sides of neck, upper chest, and inner wrists"
    >
      <rect x="2" y="2" width="152" height="164" rx="12" fill="#FAF9F6" stroke="#E2E0D8" strokeWidth="1" />
      {/* Minimalist Upper Torso & Head Outline */}
      <ellipse cx="78" cy="30" rx="14" ry="17" fill="#FFFFFF" stroke="#BDB9AE" strokeWidth="1.3" />
      <path d="M70 46 L70 57 L86 57 L86 46" fill="#FFFFFF" stroke="#BDB9AE" strokeWidth="1.3" />
      <path
        d="M70 55 L42 66 Q34 70 31 82 L22 142 L38 144 L46 98 L48 154 L108 154 L110 98 L118 144 L134 142 L125 82 Q122 70 114 66 L86 55 Z"
        fill="#FFFFFF"
        stroke="#BDB9AE"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      {/* Pulse Point Targets: Neck sides, Chest, Inner Wrists */}
      {[
        { cx: 67, cy: 52, label: 'Neck' },
        { cx: 89, cy: 52, label: 'Neck' },
        { cx: 78, cy: 82, label: 'Chest' },
        { cx: 31, cy: 132, label: 'Wrist' },
        { cx: 125, cy: 132, label: 'Wrist' },
      ].map((pt, idx) => (
        <g key={idx}>
          <circle cx={pt.cx} cy={pt.cy} r="7.5" fill="#3B6241" opacity="0.16" />
          <circle cx={pt.cx} cy={pt.cy} r="3.4" fill="#3B6241" stroke="#FFFFFF" strokeWidth="1" />
        </g>
      ))}
      <text
        x="78"
        y="161"
        textAnchor="middle"
        fill="#66645E"
        fontSize="7.5"
        fontFamily="ui-monospace, Menlo, monospace"
      >
        NECK · CHEST · WRISTS
      </text>
    </svg>
  );
}

export function FragrancesGuide({ onLoadInSandbox }: FragrancesGuideProps) {
  const [activeFilter, setActiveFilter] = useState<FragranceFilterId>('all');
  const [activePyramidTier, setActivePyramidTier] = useState<'top' | 'heart' | 'base'>('base');
  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    FRAGRANCE_OUTFIT_PRESETS[0].id
  );

  const handleFilterChange = (next: FragranceFilterId) => {
    setActiveFilter(next);
    if (next === 'warm-weather') {
      setSelectedPresetId('summer-linen-citrus');
    } else if (next === 'cold-weather') {
      setSelectedPresetId('fall-date-night');
    } else if (next === 'year-round') {
      setSelectedPresetId('everyday-signature');
    }
  };

  const showScience = activeFilter !== 'fundamentals';
  const showSeasonalCards = activeFilter !== 'fundamentals';
  const showFundamentals = activeFilter === 'all' || activeFilter === 'fundamentals';

  const filteredSeasonalProfiles = useMemo(() => {
    if (activeFilter === 'all' || activeFilter === 'fundamentals') {
      return SEASONAL_SCENT_PROFILES;
    }
    return SEASONAL_SCENT_PROFILES.filter((p) => p.filterGroup === activeFilter);
  }, [activeFilter]);

  const filteredFamilies = useMemo(() => {
    if (activeFilter === 'all' || activeFilter === 'fundamentals') {
      return CORE_SCENT_FAMILIES;
    }
    return CORE_SCENT_FAMILIES.filter((f) => f.seasonFit.includes(activeFilter));
  }, [activeFilter]);

  const activePreset =
    FRAGRANCE_OUTFIT_PRESETS.find((p) => p.id === selectedPresetId) ??
    FRAGRANCE_OUTFIT_PRESETS[0];

  const livePresetAnalysis = useMemo(
    () => analyzeOutfit(activePreset.outfit),
    [activePreset]
  );

  return (
    <div className="space-y-6">
      {/* Filter Pill Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E2E0D8] bg-white px-4 py-3 shadow-[0_1px_2px_rgba(26,26,25,0.02)]">
        <div className="flex flex-wrap items-center gap-1.5">
          {FRAGRANCE_FILTERS.map((f) => {
            const active = activeFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => handleFilterChange(f.id)}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                    : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#57554F] hover:border-[#BDB9AE] hover:bg-white hover:text-[#1A1A19]'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
          {activeFilter === 'fundamentals'
            ? 'Pyramid · Concentrations · Families · Etiquette'
            : `${filteredSeasonalProfiles.length} seasonal profile${
                filteredSeasonalProfiles.length === 1 ? '' : 's'
              } · ${filteredFamilies.length} scent families`}
        </span>
      </div>

      {/* Main 12-Col Editorial Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LEFT (7 cols): Science, Seasonal Breakdown, Fundamentals & Application */}
        <div className="space-y-6 lg:col-span-7">
          {/* MODULE 01: Warm vs. Cold Weather Science */}
          {showScience && (
            <section className="rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#7A7770]">
                  01 · Why Seasonality Matters
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E6E4DD] bg-[#FAF9F6] px-2.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.06em] text-[#5E5C56]">
                  <Droplets className="h-3 w-3 text-[#356085]" />
                  <span>Temperature &amp; Evaporation</span>
                </span>
              </div>

              <h2 className="mt-1.5 font-serif text-2xl text-[#1A1A19]">
                Temperature completely changes how a fragrance projects.
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#464540] sm:text-[13px]">
                Just like you wouldn’t wear a heavy wool overcoat in July or a linen shirt
                in a snowstorm, fragrance molecules expand and evaporate differently across
                temperatures. Match scent weight to the weather:
              </p>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {SEASONALITY_SCIENCE.map((side) => {
                  const dimmed =
                    (activeFilter === 'warm-weather' && side.id === 'cold') ||
                    (activeFilter === 'cold-weather' && side.id === 'heat');
                  return (
                    <div
                      key={side.id}
                      className={`flex flex-col rounded-xl border p-4 transition-opacity ${
                        side.toneClass === 'warm'
                          ? 'border-[#EADBC8] bg-[#FDF9F3]'
                          : 'border-[#CFDCE8] bg-[#F4F8FB]'
                      } ${dimmed ? 'opacity-65' : 'opacity-100'}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span
                            className={`inline-flex items-center gap-1 font-mono text-[9.5px] uppercase tracking-[0.09em] ${
                              side.toneClass === 'warm'
                                ? 'text-[#8C5219]'
                                : 'text-[#264663]'
                            }`}
                          >
                            {side.id === 'heat' ? (
                              <Sun className="h-3 w-3" />
                            ) : (
                              <Snowflake className="h-3 w-3" />
                            )}
                            <span>{side.seasonTag}</span>
                          </span>
                          <h3 className="mt-1 font-serif text-lg text-[#1A1A19]">
                            {side.title}
                          </h3>
                          <div className="font-mono text-[9.5px] text-[#5E5C56]">
                            {side.physicsLabel}
                          </div>
                        </div>
                        <EvaporationDiagramSvg mode={side.id} />
                      </div>

                      <p className="mt-2.5 text-xs leading-relaxed text-[#464540]">
                        {side.mechanism}
                      </p>

                      <div className="mt-3 space-y-2 border-t border-black/8 pt-2.5 text-[11px] leading-relaxed">
                        <div className="flex items-start gap-1.5 text-[#28472D]">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3B6241]" />
                          <span>
                            <strong className="font-semibold">Reach for:</strong>{' '}
                            {side.choose}
                          </span>
                        </div>
                        <div className="flex items-start gap-1.5 text-[#7A3528]">
                          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B4533C]" />
                          <span>
                            <strong className="font-semibold">Watch-out:</strong>{' '}
                            {side.avoid}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* MODULE 02: Seasonal Scent Breakdown (4 Seasons + Year-Round Signature) */}
          {showSeasonalCards && (
            <section className="space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2 px-0.5">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7A7770]">
                    02 · Seasonal Scent Breakdown
                  </span>
                  <h2 className="font-serif text-2xl text-[#1A1A19]">
                    Four seasons plus your year-round signature.
                  </h2>
                </div>
              </div>

              <div className="space-y-3">
                {filteredSeasonalProfiles.map((profile) => (
                  <article
                    key={profile.id}
                    className="rounded-2xl border border-[#E2E0D8] bg-white p-4 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="h-9 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: profile.accentHex }}
                        />
                        <div>
                          <div className="flex flex-wrap items-baseline gap-2">
                            <h3 className="font-serif text-xl text-[#1A1A19]">
                              {profile.season}
                            </h3>
                            <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#7A7770]">
                              {profile.subtitle}
                            </span>
                          </div>
                          <div className="mt-1 flex flex-wrap gap-1.5">
                            <span className="rounded-full border border-[#E6E4DD] bg-[#FAF9F6] px-2 py-0.5 font-mono text-[9.5px] text-[#464540]">
                              <span className="text-[#8A8780]">TEMP:</span>{' '}
                              <strong className="font-medium text-[#1A1A19]">
                                {profile.bestTemp}
                              </strong>
                            </span>
                            <span className="rounded-full border border-[#C9D8C5] bg-[#E9EFE7] px-2 py-0.5 font-mono text-[9.5px] font-medium text-[#28472D]">
                              Vibe: {profile.vibe}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <p className="mt-3 text-xs leading-relaxed text-[#464540] sm:text-[13px]">
                      {profile.summary}
                    </p>

                    {/* Key Notes Chips */}
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-[9.5px] uppercase tracking-[0.09em] text-[#7A7770]">
                        Key Notes:
                      </span>
                      {profile.keyNotes.map((note) => (
                        <span
                          key={`${profile.id}-${note}`}
                          className="rounded-md border border-[#E6E4DD] bg-[#FAF9F6] px-2 py-0.5 text-[11px] font-medium text-[#2C2C2A]"
                        >
                          {note}
                        </span>
                      ))}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#ECEAE4] pt-2.5 text-[11px] text-[#5E5C56]">
                      <span>
                        <strong className="font-semibold text-[#1A1A19]">
                          Occasions:
                        </strong>{' '}
                        {profile.occasions}
                      </span>
                      <span className="font-mono text-[10px] text-[#464540]">
                        {profile.sprayGuidance}
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* MODULE 03: Fragrance Fundamentals (Note Pyramid + Concentrations) */}
          {showFundamentals && (
            <>
              {/* 3A. The Fragrance Note Pyramid */}
              <section className="rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#7A7770]">
                    03 · Fragrance Fundamentals
                  </span>
                  <span className="text-[11px] text-[#66645E]">
                    Click any tier on the pyramid to inspect
                  </span>
                </div>

                <h2 className="mt-1 font-serif text-2xl text-[#1A1A19]">
                  The Fragrance Note Pyramid
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#5E5C56]">
                  Fragrances evolve in three evaporation stages over time. Always wait at
                  least 30–45 minutes before deciding whether you love a bottle—you live
                  with the Heart and Base notes far longer than the opening blast.
                </p>

                <div className="mt-4 grid grid-cols-1 items-center gap-5 sm:grid-cols-12">
                  <div className="sm:col-span-5">
                    <NotePyramidSvg
                      activeTier={activePyramidTier}
                      onSelectTier={setActivePyramidTier}
                    />
                  </div>
                  <div className="space-y-2.5 sm:col-span-7">
                    {NOTE_PYRAMID_TIERS.map((tier) => {
                      const active = activePyramidTier === tier.id;
                      return (
                        <button
                          key={tier.id}
                          type="button"
                          onClick={() => setActivePyramidTier(tier.id)}
                          className={`w-full rounded-xl border p-3 text-left transition ${
                            active
                              ? 'border-[#1A1A19] bg-white ring-1 ring-[#1A1A19]'
                              : 'border-[#E6E4DD] bg-[#FAF9F6] hover:border-[#BDB9AE] hover:bg-white'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[#1A1A19]">
                              {tier.tierLabel}{' '}
                              <span className="font-normal text-[#66645E]">
                                · {tier.role}
                              </span>
                            </span>
                            <span className="rounded-full bg-[#ECEAE4] px-2 py-0.5 font-mono text-[9.5px] font-medium text-[#1A1A19]">
                              {tier.window}
                            </span>
                          </div>
                          <p className="mt-1 text-[11px] leading-relaxed text-[#464540]">
                            {tier.description}
                          </p>
                          <div className="mt-1.5 flex flex-wrap gap-1">
                            {tier.examples.map((ex) => (
                              <span
                                key={`${tier.id}-${ex}`}
                                className="rounded bg-[#FAF9F6] px-1.5 py-0.5 font-mono text-[9.5px] text-[#57554F] ring-1 ring-[#E2E0D8]"
                              >
                                {ex}
                              </span>
                            ))}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* 3B. Concentration Comparison Chart */}
              <section className="rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-6">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#7A7770]">
                  04 · Concentration Breakdown
                </span>
                <h2 className="mt-1 font-serif text-2xl text-[#1A1A19]">
                  EDC vs. EDT vs. EDP vs. Parfum &amp; Elixir
                </h2>

                <div className="mt-4 space-y-3">
                  {CONCENTRATION_LEVELS.map((lvl) => (
                    <div
                      key={lvl.id}
                      className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3.5"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="rounded-md bg-[#1A1A19] px-2 py-0.5 font-mono text-[10.5px] font-semibold text-[#F5F4F0]">
                            {lvl.abbr}
                          </span>
                          <span className="text-xs font-semibold text-[#1A1A19]">
                            {lvl.name}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
                          <span className="text-[#5E5C56]">
                            Oil: <strong className="text-[#1A1A19]">{lvl.oilRange}</strong>
                          </span>
                          <span className="text-[#BDB9AE]">•</span>
                          <span className="text-[#28472D]">
                            Lasts: <strong>{lvl.longevity}</strong>
                          </span>
                        </div>
                      </div>

                      {/* Visual Oil Concentration Bar */}
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E6E4DD]">
                        <div
                          className="h-full rounded-full bg-[#1A1A19]"
                          style={{ width: `${lvl.barPercent}%` }}
                        />
                      </div>

                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#464540]">
                        <span>
                          <strong className="font-semibold text-[#1A1A19]">
                            Projection:
                          </strong>{' '}
                          {lvl.projection}
                        </span>
                        <span className="text-[#66645E]">{lvl.bestUse}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Crucial Myth-Buster Callout */}
                <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#CBD7E1] bg-[#F4F7FA] p-3.5 text-xs leading-relaxed text-[#284257]">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#356085]" />
                  <div>
                    <strong className="font-semibold">
                      Higher concentration doesn’t always mean louder projection:
                    </strong>{' '}
                    Because <strong>EDTs</strong> contain a higher ratio of fast-evaporating
                    alcohol, they often jump off skin sharper during the first hour.{' '}
                    <strong>Parfums &amp; Extraits</strong> carry heavier oil density—so
                    they tend to sit smoother and closer to the skin while lasting far
                    longer into the night.
                  </div>
                </div>
              </section>
            </>
          )}

          {/* MODULE 04: Core Scent Families Quick Reference */}
          <section className="rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#7A7770]">
                {showFundamentals ? '05' : '03'} · Core Scent Families
              </span>
              <span className="text-[11px] text-[#66645E]">
                Quick reference for reading fragrance descriptions
              </span>
            </div>

            <h2 className="mt-1 font-serif text-2xl text-[#1A1A19]">
              Seven Foundational Menswear Scent Families
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {filteredFamilies.map((fam) => (
                <div
                  key={fam.id}
                  className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15"
                        style={{ backgroundColor: fam.swatchHex }}
                      />
                      <h3 className="text-xs font-semibold text-[#1A1A19]">
                        {fam.name}
                      </h3>
                    </div>
                    <span className="rounded-full border border-[#E2E0D8] bg-white px-2 py-0.5 font-mono text-[9px] uppercase text-[#5E5C56]">
                      {fam.seasonLabel}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[11px] font-medium text-[#2C2C2A]">
                    {fam.signatureNotes}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#57554F]">
                    {fam.character}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* MODULE 05: Application Rules, Pulse Points & Storage Cheat Sheet */}
          <section className="rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#7A7770]">
                Application &amp; Etiquette Cheat Sheet
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#E6E4DD] bg-[#FAF9F6] px-2.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.06em] text-[#5E5C56]">
                <ShieldCheck className="h-3 w-3 text-[#3B6241]" />
                <span>Discovered, Not Announced</span>
              </span>
            </div>

            <h2 className="mt-1 font-serif text-2xl text-[#1A1A19]">
              Where to Spray, Golden Rules &amp; Bottle Care
            </h2>

            <div className="mt-4 grid grid-cols-1 items-start gap-4 sm:grid-cols-12">
              <div className="sm:col-span-4">
                <PulsePointsSvg />
              </div>
              <div className="space-y-2.5 sm:col-span-8">
                {APPLICATION_RULES.map((rule) => (
                  <div
                    key={rule.id}
                    className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-[#1A1A19] px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.07em] text-[#F5F4F0]">
                        {rule.category}
                      </span>
                      <span className="text-xs font-semibold text-[#1A1A19]">
                        {rule.title}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-[#464540]">
                      {rule.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* RIGHT (5 cols, sticky): 4 Interactive Scent-to-Outfit Sandbox Presets */}
        <div className="lg:col-span-5">
          <div className="sticky top-20 space-y-4">
            <div className="rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#7A7770]">
                  <Flame className="h-3.5 w-3.5 text-[#9C552B]" />
                  <span>Pair Scent with Outfit</span>
                </span>
                <span className="rounded-full border border-[#C9D8C5] bg-[#E9EFE7] px-2 py-0.5 font-mono text-[9.5px] font-semibold text-[#28472D]">
                  Fit {livePresetAnalysis.score}/100
                </span>
              </div>

              <h3 className="mt-1 font-serif text-xl text-[#1A1A19]">
                Match Fragrance to Your Look
              </h3>

              {/* 4 Preset Selector Pills */}
              <div className="mt-3 space-y-1.5">
                {FRAGRANCE_OUTFIT_PRESETS.map((preset) => {
                  const selected = preset.id === activePreset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setSelectedPresetId(preset.id)}
                      className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition ${
                        selected
                          ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                          : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#1A1A19] hover:border-[#BDB9AE] hover:bg-white'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold">{preset.title}</div>
                        <div
                          className={`truncate text-[10.5px] ${
                            selected ? 'text-[#CFCBC2]' : 'text-[#66645E]'
                          }`}
                        >
                          {preset.scentProfile}
                        </div>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[9px] uppercase ${
                          selected
                            ? 'bg-[#F5F4F0]/15 text-[#F5F4F0]'
                            : 'bg-white text-[#5E5C56]'
                        }`}
                      >
                        {preset.seasonBadge}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Live SVG Outfit Silhouette */}
              <div className="blueprint-grid relative mt-4 flex flex-col items-center justify-center rounded-xl border border-[#DFDDD5] px-4 py-6">
                <OutfitSilhouette
                  outfit={activePreset.outfit}
                  size="md"
                  showLabels
                />
              </div>

              {/* Scent Pairing Card */}
              <div className="mt-4 rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-[#7A7770]">
                    Paired Scent Profile
                  </span>
                  <span className="font-mono text-[9.5px] font-medium text-[#28472D]">
                    {activePreset.concentrationTip}
                  </span>
                </div>
                <div className="mt-1 text-sm font-semibold text-[#1A1A19]">
                  {activePreset.scentProfile}
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {activePreset.keyNotes.map((note) => (
                    <span
                      key={`${activePreset.id}-${note}`}
                      className="rounded-md border border-[#E2E0D8] bg-white px-2 py-0.5 text-[10.5px] font-medium text-[#3D3C38]"
                    >
                      {note}
                    </span>
                  ))}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#464540]">
                  {activePreset.whyItPairs}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onLoadInSandbox(activePreset.outfit, activePreset.title)}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1A1A19] px-4 py-2.5 text-xs font-medium text-[#F5F4F0] transition hover:bg-[#333330]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Load &ldquo;{activePreset.title}&rdquo; in Sandbox</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

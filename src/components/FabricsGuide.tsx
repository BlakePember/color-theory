import { useId, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Layers,
  Sparkles,
  Tag,
  Wind,
} from 'lucide-react';
import { OutfitState } from '../data/colors';
import {
  FABRIC_CATEGORY_META,
  FABRIC_COMPARISON_TABLE,
  FABRIC_FILTERS,
  FABRIC_MATERIALS,
  FABRIC_OUTFIT_PRESETS,
  FabricCategoryId,
  FabricFilterId,
  SMART_TAG_BLENDS,
  SwatchVisualType,
} from '../data/fabricsGuide';
import { analyzeOutfit } from '../engine/matchAnalyzer';
import { OutfitSilhouette } from './OutfitSilhouette';

interface FabricsGuideProps {
  onLoadInSandbox: (outfit: OutfitState, label: string) => void;
}

function MaterialSwatchTile({
  type,
  hex,
}: {
  type: SwatchVisualType;
  hex: string;
}) {
  const uid = useId().replace(/:/g, '');
  const pid = `fab-tile-${uid}`;

  return (
    <svg
      viewBox="0 0 36 36"
      className="h-10 w-10 shrink-0 rounded-lg border border-black/15 shadow-xs"
      aria-hidden="true"
    >
      <defs>
        {type === 'cotton' && (
          <pattern id={pid} width="6" height="6" patternUnits="userSpaceOnUse">
            <rect width="6" height="6" fill={hex} />
            <path d="M0 3 L6 3 M3 0 L3 6" stroke="rgba(26,26,25,0.08)" strokeWidth="0.7" />
          </pattern>
        )}
        {type === 'linen' && (
          <pattern id={pid} width="10" height="8" patternUnits="userSpaceOnUse">
            <rect width="10" height="8" fill={hex} />
            <line x1="0" y1="2" x2="7" y2="2" stroke="rgba(26,26,25,0.14)" strokeWidth="0.7" />
            <line x1="3" y1="6" x2="10" y2="6" stroke="rgba(255,255,255,0.38)" strokeWidth="0.8" />
            <line x1="4" y1="0" x2="4" y2="5" stroke="rgba(26,26,25,0.1)" strokeWidth="0.6" />
          </pattern>
        )}
        {type === 'denim' && (
          <pattern id={pid} width="6" height="6" patternUnits="userSpaceOnUse">
            <rect width="6" height="6" fill={hex} />
            <path d="M-1 5 L5 -1 M1 7 L7 1" stroke="rgba(255,255,255,0.22)" strokeWidth="0.9" />
            <path d="M0 3 L3 0 M3 6 L6 3" stroke="rgba(0,0,0,0.26)" strokeWidth="0.7" />
          </pattern>
        )}
        {type === 'corduroy' && (
          <pattern id={pid} width="5" height="8" patternUnits="userSpaceOnUse">
            <rect width="5" height="8" fill={hex} />
            <line x1="1.3" y1="0" x2="1.3" y2="8" stroke="rgba(0,0,0,0.32)" strokeWidth="1.4" />
            <line x1="3.1" y1="0" x2="3.1" y2="8" stroke="rgba(255,255,255,0.18)" strokeWidth="0.8" />
          </pattern>
        )}
        {(type === 'wool' || type === 'cashmere') && (
          <pattern id={pid} width="8" height="8" patternUnits="userSpaceOnUse">
            <rect width="8" height="8" fill={hex} />
            <path
              d="M0 4 L4 0 L8 4 M0 8 L4 4 L8 8"
              fill="none"
              stroke={type === 'cashmere' ? 'rgba(26,26,25,0.1)' : 'rgba(255,255,255,0.14)'}
              strokeWidth="0.75"
            />
            <circle cx="2" cy="2.2" r="0.6" fill="rgba(255,255,255,0.24)" />
            <circle cx="6" cy="5.8" r="0.55" fill="rgba(0,0,0,0.16)" />
          </pattern>
        )}
        {type === 'merino' && (
          <pattern id={pid} width="6" height="6" patternUnits="userSpaceOnUse">
            <rect width="6" height="6" fill={hex} />
            <path
              d="M0.7 1.3 L3 4.3 L5.3 1.3"
              fill="none"
              stroke="rgba(255,255,255,0.2)"
              strokeWidth="0.85"
              strokeLinecap="round"
            />
          </pattern>
        )}
        {(type === 'silk' || type === 'leather-suede' || type === 'nylon' || type === 'viscose') && (
          <linearGradient id={pid} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={hex} />
            <stop offset="44%" stopColor={hex} />
            <stop
              offset="56%"
              stopColor="#FFFFFF"
              stopOpacity={type === 'silk' ? '0.32' : type === 'viscose' ? '0.24' : '0.18'}
            />
            <stop offset="72%" stopColor={hex} />
            <stop offset="100%" stopColor={hex} />
          </linearGradient>
        )}
        {(type === 'polyester' || type === 'spandex') && (
          <pattern id={pid} width="6" height="6" patternUnits="userSpaceOnUse">
            <rect width="6" height="6" fill={hex} />
            <path
              d={
                type === 'spandex'
                  ? 'M0 3 Q1.5 1 3 3 T6 3'
                  : 'M0 0 L6 6 M6 0 L0 6'
              }
              fill="none"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="0.7"
            />
          </pattern>
        )}
      </defs>
      <rect width="36" height="36" fill={`url(#${pid})`} />
    </svg>
  );
}

function MetricDots({ value, tone = 'dark' }: { value: number; tone?: 'dark' | 'green' | 'amber' }) {
  const filledClass =
    tone === 'green'
      ? 'bg-[#3D6143]'
      : tone === 'amber'
      ? 'bg-[#B4742C]'
      : 'bg-[#1A1A19]';
  return (
    <span className="inline-flex items-center gap-0.5" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          className={`h-1.5 w-2.5 rounded-full ${
            n <= value ? filledClass : 'bg-[#E2E0D8]'
          }`}
        />
      ))}
    </span>
  );
}

export function FabricsGuide({ onLoadInSandbox }: FabricsGuideProps) {
  const [activeFilter, setActiveFilter] = useState<FabricFilterId>('all');
  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    FABRIC_OUTFIT_PRESETS[0].id
  );

  const filteredMaterials = useMemo(() => {
    if (activeFilter === 'all') return FABRIC_MATERIALS;
    if (
      activeFilter === 'natural' ||
      activeFilter === 'animal-luxury' ||
      activeFilter === 'synthetics'
    ) {
      return FABRIC_MATERIALS.filter((m) => m.category === activeFilter);
    }
    return FABRIC_MATERIALS.filter((m) => m.seasonTags.includes(activeFilter));
  }, [activeFilter]);

  const groupedMaterials = useMemo(() => {
    const order: FabricCategoryId[] = ['natural', 'animal-luxury', 'synthetics'];
    return order
      .map((cat) => ({
        category: cat,
        meta: FABRIC_CATEGORY_META[cat],
        items: filteredMaterials.filter((m) => m.category === cat),
      }))
      .filter((g) => g.items.length > 0);
  }, [filteredMaterials]);

  const activePreset =
    FABRIC_OUTFIT_PRESETS.find((p) => p.id === selectedPresetId) ??
    FABRIC_OUTFIT_PRESETS[0];

  const livePresetAnalysis = useMemo(
    () => analyzeOutfit(activePreset.outfit),
    [activePreset]
  );

  const textureInsight = livePresetAnalysis.insights.find(
    (i) => i.id === 'texture-season' || i.id === 'texture-harmony'
  );

  const breathabilityBadgeStyle = (level: string) => {
    if (level === 'Ultra-High' || level === 'High') {
      return 'border-[#C9D8C5] bg-[#E9EFE7] text-[#28472D]';
    }
    if (level === 'Moderate') {
      return 'border-[#DFDDD5] bg-[#FAF9F6] text-[#464540]';
    }
    return 'border-[#E7D0B1] bg-[#F8EFE2] text-[#7A4D1D]';
  };

  return (
    <div className="space-y-6">
      {/* Filter Pill Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E2E0D8] bg-white px-4 py-3 shadow-[0_1px_2px_rgba(26,26,25,0.02)]">
        <div className="flex flex-wrap items-center gap-1.5">
          {FABRIC_FILTERS.map((f) => {
            const active = activeFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setActiveFilter(f.id)}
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
          Showing {filteredMaterials.length} of {FABRIC_MATERIALS.length} materials
        </span>
      </div>

      {/* Main 12-Col Editorial Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LEFT (7 cols): Material Cards + Smart Blends Cheat Sheet */}
        <div className="space-y-6 lg:col-span-7">
          {groupedMaterials.map((group) => (
            <section key={group.category} className="space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2 px-0.5">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7A7770]">
                    {group.meta.number}
                  </span>
                  <h2 className="font-serif text-2xl text-[#1A1A19]">
                    {group.meta.title}
                  </h2>
                </div>
                <p className="text-xs text-[#66645E]">{group.meta.subtitle}</p>
              </div>

              <div className="space-y-3">
                {group.items.map((mat) => (
                  <article
                    key={mat.id}
                    className="rounded-2xl border border-[#E2E0D8] bg-white p-4 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-5"
                  >
                    {/* Header Row: Texture Tile + Name + Quick Metadata Badges */}
                    <div className="flex items-start gap-3">
                      <MaterialSwatchTile
                        type={mat.visualType}
                        hex={mat.swatchHex}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h3 className="font-serif text-xl text-[#1A1A19]">
                            {mat.name}
                          </h3>
                          {mat.subLabel && (
                            <span className="font-mono text-[10px] uppercase tracking-[0.07em] text-[#7A7770]">
                              {mat.subLabel}
                            </span>
                          )}
                        </div>

                        {/* 4 Scannable Metadata Badges */}
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#E6E4DD] bg-[#FAF9F6] px-2 py-0.5 font-mono text-[9.5px] text-[#464540]">
                            <span className="text-[#8A8780]">SEASON:</span>
                            <strong className="font-medium text-[#1A1A19]">
                              {mat.seasonality}
                            </strong>
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[9.5px] ${breathabilityBadgeStyle(
                              mat.breathability
                            )}`}
                          >
                            <Wind className="h-2.5 w-2.5" />
                            <span>Breathability: {mat.breathability}</span>
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#E6E4DD] bg-[#FAF9F6] px-2 py-0.5 font-mono text-[9.5px] text-[#464540]">
                            <span className="text-[#8A8780]">FORMALITY:</span>
                            <strong className="font-medium text-[#1A1A19]">
                              {mat.formality}
                            </strong>
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#E6E4DD] bg-[#FAF9F6] px-2 py-0.5 font-mono text-[9.5px] text-[#464540]">
                            <span className="text-[#8A8780]">CARE:</span>
                            <strong className="font-medium text-[#1A1A19]">
                              {mat.careLevel}
                            </strong>
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Concise Editorial Summary */}
                    <p className="mt-3 text-xs leading-relaxed text-[#464540] sm:text-[13px]">
                      {mat.description}
                    </p>

                    {/* Best For Chips */}
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-[9.5px] uppercase tracking-[0.09em] text-[#7A7770]">
                        Best For:
                      </span>
                      {mat.bestFor.map((item) => (
                        <span
                          key={`${mat.id}-${item}`}
                          className="rounded-md border border-[#E6E4DD] bg-[#FAF9F6] px-2 py-0.5 text-[11px] font-medium text-[#2C2C2A]"
                        >
                          {item}
                        </span>
                      ))}
                    </div>

                    {/* Pros & Watch-Outs Grid */}
                    <div className="mt-3 grid grid-cols-1 gap-2 border-t border-[#ECEAE4] pt-3 sm:grid-cols-2">
                      <div className="flex items-start gap-2 rounded-xl border border-[#DCE5DA] bg-[#F5F9F4] p-2.5">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3B6241]" />
                        <div className="text-[11px] leading-relaxed text-[#2F4D34]">
                          <strong className="font-semibold">Why Wear It:</strong>{' '}
                          {mat.pros}
                        </div>
                      </div>
                      <div className="flex items-start gap-2 rounded-xl border border-[#EAD8BF] bg-[#FDF9F3] p-2.5">
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B4742C]" />
                        <div className="text-[11px] leading-relaxed text-[#6E4518]">
                          <strong className="font-semibold">Watch-Out:</strong>{' '}
                          {mat.watchOut}
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}

          {/* MODULE 04: Smart Blends & Reading Clothing Tags Cheat Sheet */}
          <section className="rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#7A7770]">
                Tag Decoder · Smart Blends
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#E6E4DD] bg-[#FAF9F6] px-2.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.06em] text-[#5E5C56]">
                <Tag className="h-3 w-3 text-[#3B6241]" />
                <span>How to Read Clothing Tags</span>
              </span>
            </div>

            <h2 className="mt-1.5 font-serif text-2xl text-[#1A1A19]">
              Smart Blends &amp; Reading Tags Cheat Sheet
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#5E5C56]">
              100% natural fibers aren’t always the only gold standard—small, purposeful
              blends often outperform single fibers in comfort, wrinkle control, and
              durability. Check the inside seam tag for these ratios:
            </p>

            <div className="mt-4 space-y-2.5">
              {SMART_TAG_BLENDS.map((blend) => (
                <div
                  key={blend.id}
                  className={`rounded-xl border p-3.5 ${
                    blend.isWarning
                      ? 'border-[#E8CDD0] bg-[#FCF7F7]'
                      : 'border-[#E6E4DD] bg-[#FAF9F6]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold ${
                          blend.isWarning
                            ? 'bg-[#8F343C] text-white'
                            : 'bg-[#1A1A19] text-[#F5F4F0]'
                        }`}
                      >
                        {blend.tagRatio}
                      </span>
                      <span className="text-xs font-semibold text-[#1A1A19]">
                        {blend.nickname}
                      </span>
                    </div>
                    <span className="font-mono text-[9.5px] uppercase tracking-[0.07em] text-[#7A7770]">
                      {blend.garments}
                    </span>
                  </div>
                  <p
                    className={`mt-1.5 text-xs leading-relaxed ${
                      blend.isWarning ? 'text-[#6F2830]' : 'text-[#464540]'
                    }`}
                  >
                    {blend.whyItWorks}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* RIGHT (5 cols, sticky): 3 Interactive Material & Texture Sandbox Presets */}
        <div className="lg:col-span-5">
          <div className="sticky top-20 space-y-4">
            <div className="rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#7A7770]">
                  <Layers className="h-3.5 w-3.5" />
                  <span>Texture &amp; Seasonality Presets</span>
                </span>
                <span className="rounded-full border border-[#C9D8C5] bg-[#E9EFE7] px-2 py-0.5 font-mono text-[9.5px] font-semibold text-[#28472D]">
                  Score {livePresetAnalysis.score}/100
                </span>
              </div>

              <h3 className="mt-1 font-serif text-xl text-[#1A1A19]">
                Test Material Harmony Live
              </h3>

              {/* 3 Preset Selector Pills */}
              <div className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-3 lg:grid-cols-1">
                {FABRIC_OUTFIT_PRESETS.map((preset) => {
                  const selected = preset.id === activePreset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setSelectedPresetId(preset.id)}
                      className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition ${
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
                          {preset.tagline}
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

              {/* Live SVG Silhouette with Real SVG Fabric Textures */}
              <div className="blueprint-grid relative mt-4 flex flex-col items-center justify-center rounded-xl border border-[#DFDDD5] px-4 py-6">
                <OutfitSilhouette
                  outfit={activePreset.outfit}
                  size="md"
                  showLabels
                />
              </div>

              {/* Material Breakdown List */}
              <div className="mt-4 space-y-1.5 rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3">
                <div className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-[#7A7770]">
                  Fabric Stack Breakdown
                </div>
                {activePreset.materialBreakdown.map((item) => (
                  <div
                    key={`${activePreset.id}-${item.slot}`}
                    className="flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="font-mono text-[10px] uppercase tracking-[0.07em] text-[#7A7770]">
                      {item.slot}
                    </span>
                    <span className="font-medium text-[#1A1A19]">
                      {item.material}
                    </span>
                  </div>
                ))}
              </div>

              <p className="mt-3 text-xs leading-relaxed text-[#464540]">
                {activePreset.whyItWorks}
              </p>

              {textureInsight && (
                <div className="mt-2.5 flex items-start gap-2 rounded-xl border border-[#DCE5DA] bg-[#F5F9F4] p-2.5 text-[11px] leading-relaxed text-[#2F4D34]">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3B6241]" />
                  <span>{textureInsight.detail}</span>
                </div>
              )}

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

      {/* FULL-WIDTH QUICK COMPARISON TABLE */}
      <section className="rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#7A7770]">
              Quick Reference Matrix
            </span>
            <h2 className="mt-0.5 font-serif text-2xl text-[#1A1A19]">
              Fabric Performance &amp; Formality Comparison
            </h2>
          </div>
          <span className="text-xs text-[#66645E]">
            Compare airflow, wrinkle recovery, insulation, and dress code ceiling at a glance
          </span>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#DCDAD1] font-mono text-[10px] uppercase tracking-[0.09em] text-[#7A7770]">
                <th className="py-2.5 pr-4">Fabric / Material</th>
                <th className="px-3 py-2.5">Breathability</th>
                <th className="px-3 py-2.5">Wrinkle Resistance</th>
                <th className="px-3 py-2.5">Warmth</th>
                <th className="py-2.5 pl-3">Typical Formality</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEAE4]">
              {FABRIC_COMPARISON_TABLE.map((row) => (
                <tr key={row.id} className="transition hover:bg-[#FAF9F6]">
                  <td className="py-2.5 pr-4 font-semibold text-[#1A1A19]">
                    {row.fabric}
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <MetricDots value={row.breathability} tone="green" />
                      <span className="text-[11px] text-[#57554F]">
                        {row.breathabilityLabel}
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <MetricDots value={row.wrinkleResistance} tone="dark" />
                      <span className="text-[11px] text-[#57554F]">
                        {row.wrinkleLabel}
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <MetricDots value={row.warmth} tone="amber" />
                      <span className="text-[11px] text-[#57554F]">
                        {row.warmthLabel}
                      </span>
                    </div>
                  </td>
                  <td className="py-2.5 pl-3">
                    <span className="rounded-full border border-[#E6E4DD] bg-[#FAF9F6] px-2.5 py-0.5 font-mono text-[10px] text-[#3D3C38]">
                      {row.formality}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

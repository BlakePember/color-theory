import { useMemo, useState } from 'react';
import { ArrowUpRight, Check, Layers, Sparkles, X } from 'lucide-react';
import { OutfitState, getColor } from '../data/colors';
import { LAYERING_MODULES } from '../data/layeringGuide';
import { analyzeOutfit } from '../engine/matchAnalyzer';
import { OutfitSilhouette } from './OutfitSilhouette';

interface LayeringTabProps {
  onLoadInSandbox: (outfit: OutfitState, label: string) => void;
  /** When embedded inside Style Guide, hides the standalone page header */
  embedded?: boolean;
}

export function LayeringTab({
  onLoadInSandbox,
  embedded = false,
}: LayeringTabProps) {
  const [selectedModuleId, setSelectedModuleId] = useState<string>(
    LAYERING_MODULES[0].id
  );
  const [exampleIdxByModule, setExampleIdxByModule] = useState<Record<string, number>>(
    {}
  );

  const activeModule =
    LAYERING_MODULES.find((m) => m.id === selectedModuleId) ?? LAYERING_MODULES[0];
  const activeIdx = exampleIdxByModule[activeModule.id] ?? 0;
  const activeExample =
    activeModule.examples[activeIdx] ?? activeModule.examples[0];

  const liveAnalysis = useMemo(
    () => analyzeOutfit(activeExample.outfit),
    [activeExample]
  );

  // Extract Base -> Mid -> Outer lightness values for visual value contrast bar
  const layerStackSwatches = useMemo(() => {
    const o = activeExample.outfit;
    const list: { tier: string; colorId: string }[] = [
      { tier: '1. Base', colorId: o.top },
    ];
    if (o.hasMidLayer && o.midLayer) {
      list.push({ tier: '2. Mid', colorId: o.midLayer });
    }
    if (o.hasJacket) {
      list.push({ tier: o.hasMidLayer ? '3. Outer' : '2. Outer', colorId: o.jacket });
    }
    return list;
  }, [activeExample]);

  return (
    <div className="space-y-6">
      {/* Standalone Editorial Header (hidden when embedded inside Style Guide) */}
      {!embedded && (
        <div className="border-b border-[#E2E0D8] pb-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7A7770]">
            03 / Style Guide — Layering Theory
          </p>
          <h1 className="mt-1 font-serif text-3xl tracking-[-0.01em] text-[#1A1A19] sm:text-4xl">
            How to stack texture, collars, and lightness values.
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#5E5C56]">
            Explore the four mechanics behind cohesive layered outfits—from value framing and
            the 3-layer formula to collar dos &amp; don&apos;ts—then load any exact formula
            straight into the Sandbox.
          </p>
        </div>
      )}

      {/* Main Interactive Split: 4 Module Cards (Left) + Live Layering Studio (Right) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Module Cards */}
        <div className="space-y-3 lg:col-span-7">
          {LAYERING_MODULES.map((mod) => {
            const isSelected = mod.id === activeModule.id;
            const firstExample = mod.examples[0];

            return (
              <div
                key={mod.id}
                role="button"
                tabIndex={0}
                onClick={() => setSelectedModuleId(mod.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedModuleId(mod.id);
                  }
                }}
                className={`cursor-pointer rounded-2xl border p-5 transition-all ${
                  isSelected
                    ? 'border-[#1A1A19] bg-white shadow-[0_4px_16px_rgba(26,26,25,0.06)]'
                    : 'border-[#E2E0D8] bg-white/75 hover:border-[#BDB9AE] hover:bg-white'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`font-mono text-[11px] tracking-[0.12em] ${
                          isSelected ? 'font-semibold text-[#1A1A19]' : 'text-[#8A8780]'
                        }`}
                      >
                        MODULE {mod.number}
                      </span>
                      {isSelected && (
                        <span className="rounded-full bg-[#1A1A19] px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-[#F5F4F0]">
                          Inspecting
                        </span>
                      )}
                    </div>
                    <h2 className="font-serif text-2xl text-[#1A1A19]">{mod.title}</h2>
                    <p className="text-xs font-medium text-[#5E5C56]">{mod.subtitle}</p>
                  </div>

                  {/* Mini 3-layer stack indicator */}
                  <div className="flex shrink-0 items-center gap-1 pt-1">
                    {[
                      firstExample.outfit.top,
                      ...(firstExample.outfit.hasMidLayer && firstExample.outfit.midLayer
                        ? [firstExample.outfit.midLayer]
                        : []),
                      ...(firstExample.outfit.hasJacket
                        ? [firstExample.outfit.jacket]
                        : []),
                    ].map((cid, idx) => (
                      <span
                        key={`${mod.id}-${cid}-${idx}`}
                        className="h-6 w-3 rounded-sm border border-black/15"
                        style={{ backgroundColor: getColor(cid).hex }}
                        title={getColor(cid).name}
                      />
                    ))}
                  </div>
                </div>

                {isSelected && (
                  <div className="mt-4 space-y-3 border-t border-[#ECEAE4] pt-4">
                    <p className="text-sm leading-relaxed text-[#3F3E3A]">
                      {mod.summary}
                    </p>
                    <ul className="space-y-1.5">
                      {mod.visualRuleChips.map((chip, i) => {
                        const isDont = chip.startsWith('DON’T') || chip.startsWith('Avoid');
                        return (
                          <li
                            key={i}
                            className="flex items-start gap-2 text-xs leading-relaxed text-[#57554F]"
                          >
                            {isDont ? (
                              <X className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A13B43]" />
                            ) : (
                              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3B6241]" />
                            )}
                            <span>{chip}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Sticky Live Layering Preview Panel */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#7A7770]">
                <Layers className="h-3.5 w-3.5" />
                <span>Layering Studio</span>
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                  activeExample.verdict === 'dont'
                    ? 'border-[#E4C3C6] bg-[#F6E8E8] text-[#7D2B32]'
                    : 'border-[#C9D8C5] bg-[#E9EFE7] text-[#28472D]'
                }`}
              >
                {activeExample.badge} • {liveAnalysis.score}
              </span>
            </div>

            <h3 className="mt-2 font-serif text-2xl text-[#1A1A19]">
              {activeModule.title}
            </h3>

            {/* Example Switcher Pills */}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {activeModule.examples.map((ex, idx) => {
                const active = idx === activeIdx;
                return (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() =>
                      setExampleIdxByModule((prev) => ({
                        ...prev,
                        [activeModule.id]: idx,
                      }))
                    }
                    className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                      active
                        ? 'bg-[#1A1A19] text-[#F5F4F0]'
                        : 'border border-[#E2E0D8] bg-[#FAF9F6] text-[#5E5C56] hover:border-[#BDB9AE] hover:text-[#1A1A19]'
                    }`}
                  >
                    {ex.label}
                  </button>
                );
              })}
            </div>

            {/* Live Layered SVG Silhouette */}
            <div className="blueprint-grid relative mt-4 flex flex-col items-center rounded-xl border border-[#DFDDD5] px-4 py-5">
              <span className="pointer-events-none absolute top-2 left-2 h-2 w-2 border-t border-l border-[#C7C4B9]" />
              <span className="pointer-events-none absolute top-2 right-2 h-2 w-2 border-t border-r border-[#C7C4B9]" />
              <span className="pointer-events-none absolute bottom-2 left-2 h-2 w-2 border-b border-l border-[#C7C4B9]" />
              <span className="pointer-events-none absolute bottom-2 right-2 h-2 w-2 border-b border-r border-[#C7C4B9]" />
              <OutfitSilhouette outfit={activeExample.outfit} size="md" />
            </div>

            {/* Base -> Mid -> Outer Visual Value Step Strip */}
            <div className="mt-4 rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3">
              <div className="mb-2 font-mono text-[9.5px] uppercase tracking-[0.1em] text-[#7A7770]">
                Inside-Out Layer Progression (Lightness 0–100)
              </div>
              <div className="grid grid-cols-3 gap-2">
                {layerStackSwatches.map((item) => {
                  const col = getColor(item.colorId);
                  return (
                    <div
                      key={item.tier}
                      className="rounded-lg border border-[#E6E4DD] bg-white p-2 text-center"
                    >
                      <div
                        className="mx-auto h-5 w-full rounded border border-black/10"
                        style={{ backgroundColor: col.hex }}
                      />
                      <div className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.06em] text-[#7A7770]">
                        {item.tier}
                      </div>
                      <div className="truncate text-[11px] font-semibold text-[#1A1A19]">
                        {col.shortName}{' '}
                        <span className="font-mono text-[9.5px] font-normal text-[#8A8780]">
                          ({col.value})
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <p className="mt-3.5 text-xs leading-relaxed text-[#464540]">
              {activeExample.caption}
            </p>

            {/* Garment & Role Breakdown */}
            <div className="mt-4 space-y-2 border-t border-[#ECEAE4] pt-4">
              {activeExample.layerBreakdown.map((row) => {
                const color = getColor(row.colorId);
                return (
                  <div
                    key={`${row.tier}-${row.garment}`}
                    className="flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15"
                        style={{ backgroundColor: color.hex }}
                      />
                      <span className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#7A7770]">
                        {row.tier}
                      </span>
                      <span className="truncate font-medium text-[#1A1A19]">
                        {row.garment}
                      </span>
                    </div>
                    <span className="shrink-0 text-right text-[11px] text-[#5E5C56]">
                      {row.role}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Try This Layering Formula CTA */}
            <button
              type="button"
              onClick={() =>
                onLoadInSandbox(
                  activeExample.outfit,
                  `${activeModule.title}: ${activeExample.label}`
                )
              }
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1A1A19] px-4 py-2.5 text-xs font-medium text-[#F5F4F0] transition hover:bg-[#333330]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Try This Layering Formula</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

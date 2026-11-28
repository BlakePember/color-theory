import { useMemo, useState } from 'react';
import { ArrowUpRight, Check, Sparkles } from 'lucide-react';
import { OutfitState, SLOT_LABELS, getColor } from '../data/colors';
import { GUIDE_RULES } from '../data/guideRules';
import { analyzeOutfit } from '../engine/matchAnalyzer';
import { OutfitSilhouette } from './OutfitSilhouette';

interface GuideTabProps {
  onLoadInSandbox: (outfit: OutfitState, label: string) => void;
}

export function GuideTab({ onLoadInSandbox }: GuideTabProps) {
  const [selectedRuleId, setSelectedRuleId] = useState<string>(GUIDE_RULES[0].id);
  const [exampleIdxByRule, setExampleIdxByRule] = useState<Record<string, number>>({});

  const activeRule =
    GUIDE_RULES.find((r) => r.id === selectedRuleId) ?? GUIDE_RULES[0];
  const activeExampleIdx = exampleIdxByRule[activeRule.id] ?? 0;
  const activeExample =
    activeRule.examples[activeExampleIdx] ?? activeRule.examples[0];

  const liveAnalysis = useMemo(
    () => analyzeOutfit(activeExample.outfit),
    [activeExample]
  );

  const selectRule = (ruleId: string) => {
    setSelectedRuleId(ruleId);
  };

  const selectExample = (idx: number) => {
    setExampleIdxByRule((prev) => ({ ...prev, [activeRule.id]: idx }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-[#E2E0D8] pb-5">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7A7770]">
          03 / Color Theory for Style
        </p>
        <h1 className="mt-1 font-serif text-3xl tracking-[-0.01em] text-[#1A1A19] sm:text-4xl">
          Five practical rules behind every effortless outfit.
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#5E5C56]">
          Click any principle below to inspect its live garment palette, compare harmonious
          versus clashing combinations, and send any example straight into the Sandbox.
        </p>
      </div>

      {/* Interactive Split: 5 Rule Cards (left) + Live Mini Outfit Preview (right) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Rule Cards */}
        <div className="space-y-3 lg:col-span-7">
          {GUIDE_RULES.map((rule) => {
            const isSelected = rule.id === activeRule.id;
            const previewOutfit = rule.examples[0].outfit;
            const previewSwatches = previewOutfit.hasJacket
              ? [
                  previewOutfit.jacket,
                  previewOutfit.top,
                  previewOutfit.bottoms,
                  previewOutfit.shoes,
                ]
              : [previewOutfit.top, previewOutfit.bottoms, previewOutfit.shoes];

            return (
              <div
                key={rule.id}
                role="button"
                tabIndex={0}
                onClick={() => selectRule(rule.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    selectRule(rule.id);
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
                        RULE {rule.number}
                      </span>
                      {isSelected && (
                        <span className="rounded-full bg-[#1A1A19] px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-[#F5F4F0]">
                          Previewing
                        </span>
                      )}
                    </div>
                    <h2 className="font-serif text-2xl text-[#1A1A19]">{rule.title}</h2>
                    <p className="text-xs font-medium text-[#5E5C56]">{rule.subtitle}</p>
                  </div>

                  {/* Mini swatch stack */}
                  <div className="flex shrink-0 -space-x-1.5 pt-1">
                    {previewSwatches.map((colorId, i) => (
                      <span
                        key={`${rule.id}-${colorId}-${i}`}
                        className="h-6 w-6 rounded-full border-2 border-white shadow-xs"
                        style={{ backgroundColor: getColor(colorId).hex }}
                        title={getColor(colorId).name}
                      />
                    ))}
                  </div>
                </div>

                {/* Expanded detail when selected */}
                {isSelected && (
                  <div className="mt-4 space-y-3 border-t border-[#ECEAE4] pt-4">
                    <p className="text-sm leading-relaxed text-[#3F3E3A]">
                      {rule.summary}
                    </p>
                    <ul className="space-y-1.5">
                      {rule.keyTakeaways.map((tip, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2 text-xs leading-relaxed text-[#57554F]"
                        >
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3B6241]" />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Sticky Live Mini Outfit Preview Panel */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7A7770]">
                Live Example Studio
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                  activeExample.isClash
                    ? 'border-[#E4C3C6] bg-[#F6E8E8] text-[#7D2B32]'
                    : 'border-[#C9D8C5] bg-[#E9EFE7] text-[#28472D]'
                }`}
              >
                {activeExample.badge ?? liveAnalysis.verdict} • {liveAnalysis.score}
              </span>
            </div>

            <h3 className="mt-2 font-serif text-2xl text-[#1A1A19]">
              {activeRule.title}
            </h3>

            {/* Sub-example switcher pills */}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {activeRule.examples.map((ex, idx) => {
                const active = idx === activeExampleIdx;
                return (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => selectExample(idx)}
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

            {/* Mini Outfit Preview */}
            <div className="blueprint-grid relative mt-4 flex flex-col items-center rounded-xl border border-[#DFDDD5] px-4 py-5">
              <span className="pointer-events-none absolute top-2 left-2 h-2 w-2 border-t border-l border-[#C7C4B9]" />
              <span className="pointer-events-none absolute top-2 right-2 h-2 w-2 border-t border-r border-[#C7C4B9]" />
              <span className="pointer-events-none absolute bottom-2 left-2 h-2 w-2 border-b border-l border-[#C7C4B9]" />
              <span className="pointer-events-none absolute bottom-2 right-2 h-2 w-2 border-b border-r border-[#C7C4B9]" />
              <OutfitSilhouette outfit={activeExample.outfit} size="md" />
            </div>

            {/* Explanation caption */}
            <p className="mt-4 text-xs leading-relaxed text-[#464540]">
              {activeExample.caption}
            </p>

            {/* Garment-to-role mapping */}
            <div className="mt-4 space-y-2 border-t border-[#ECEAE4] pt-4">
              {activeExample.roles.map((item) => {
                const color = getColor(activeExample.outfit[item.slot]);
                return (
                  <div
                    key={item.slot}
                    className="flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-4 w-4 rounded-full border border-black/15"
                        style={{ backgroundColor: color.hex }}
                      />
                      <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#7A7770]">
                        {SLOT_LABELS[item.slot].split(' ')[0]}
                      </span>
                      <span className="font-medium text-[#1A1A19]">
                        {color.shortName}
                      </span>
                    </div>
                    <span className="text-right text-[11px] text-[#5E5C56]">
                      {item.role}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Send to Sandbox CTA */}
            <button
              type="button"
              onClick={() =>
                onLoadInSandbox(
                  activeExample.outfit,
                  `${activeRule.title}: ${activeExample.label}`
                )
              }
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1A1A19] px-4 py-2.5 text-xs font-medium text-[#F5F4F0] transition hover:bg-[#333330]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Experiment with This in Sandbox</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

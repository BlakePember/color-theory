import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  Sparkles,
  Sun,
  UserCheck,
} from 'lucide-react';
import { OutfitState, getColor } from '../data/colors';
import {
  NEUTRAL_TEMPERATURE_PAIRS,
  SELF_CHECK_TESTS,
  SKIN_UNDERTONE_GUIDES,
  UNDERTONE_MATCHING_PRINCIPLES,
  UNDERTONE_PRESETS,
} from '../data/undertonesGuide';
import { analyzeOutfit } from '../engine/matchAnalyzer';
import { OutfitSilhouette } from './OutfitSilhouette';

interface UndertonesGuideProps {
  onLoadInSandbox: (outfit: OutfitState, label: string) => void;
  onOpenPersonalizeInSandbox?: () => void;
}

export function UndertonesGuide({
  onLoadInSandbox,
  onOpenPersonalizeInSandbox,
}: UndertonesGuideProps) {
  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    UNDERTONE_PRESETS[0].id
  );

  const activePreset =
    UNDERTONE_PRESETS.find((p) => p.id === selectedPresetId) ??
    UNDERTONE_PRESETS[0];

  const liveAnalysis = useMemo(
    () => analyzeOutfit(activePreset.outfit),
    [activePreset]
  );

  const undertoneInsight = liveAnalysis.insights.find(
    (i) => i.id === 'undertones'
  );

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* LEFT (7 cols): Educational Visual Modules */}
      <div className="space-y-5 lg:col-span-7">
        {/* MODULE 01: What Is an Undertone? (Warm vs. Cool Neutrals Side-by-Side) */}
        <section className="rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#7A7770]">
              01 · What Is an Undertone?
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E6E4DD] bg-[#FAF9F6] px-2.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.06em] text-[#5E5C56]">
              <Sun className="h-3 w-3 text-[#B4742C]" />
              <span>Warm vs. Cool Bias</span>
            </span>
          </div>

          <h2 className="mt-1.5 font-serif text-2xl text-[#1A1A19]">
            Even &ldquo;neutrals&rdquo; carry a hidden color temperature.
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[#464540]">
            An undertone is the subtle pigment bias sitting underneath a color:
            <strong className="font-semibold text-[#7D4B1A]"> warm</strong> shades
            lean yellow, golden, or earthy red, while{' '}
            <strong className="font-semibold text-[#264663]">cool</strong> shades
            lean blue, grey-violet, or crisp icy white. Compare these side-by-side
            neutrals to train your eye:
          </p>

          {/* Side-by-Side Neutral Comparison Rows */}
          <div className="mt-4 space-y-2.5">
            <div className="grid grid-cols-2 gap-2.5 px-1 font-mono text-[9.5px] uppercase tracking-[0.1em]">
              <span className="text-[#7D4B1A]">Warm Neutrals (Golden / Earthy)</span>
              <span className="text-[#264663]">Cool Neutrals (Crisp / Blue-Grey)</span>
            </div>

            {NEUTRAL_TEMPERATURE_PAIRS.map((pair) => {
              const warm = getColor(pair.warmColorId);
              const cool = getColor(pair.coolColorId);
              return (
                <div
                  key={pair.id}
                  className="grid grid-cols-1 gap-2.5 sm:grid-cols-2"
                >
                  {/* Warm Swatch Card */}
                  <div className="flex items-start gap-2.5 rounded-xl border border-[#EADBC8] bg-[#FDF9F3] p-3">
                    <span
                      className="mt-0.5 h-8 w-8 shrink-0 rounded-lg border border-black/15 shadow-xs"
                      style={{ backgroundColor: warm.hex }}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-xs font-semibold text-[#1A1A19]">
                          {warm.name}
                        </span>
                        <span className="font-mono text-[9px] text-[#7D4B1A]">
                          {warm.hex}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] leading-snug text-[#5E5246]">
                        {pair.warmNote}
                      </p>
                    </div>
                  </div>

                  {/* Cool Swatch Card */}
                  <div className="flex items-start gap-2.5 rounded-xl border border-[#CFDCE8] bg-[#F4F8FB] p-3">
                    <span
                      className="mt-0.5 h-8 w-8 shrink-0 rounded-lg border border-black/15 shadow-xs"
                      style={{ backgroundColor: cool.hex }}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-xs font-semibold text-[#1A1A19]">
                          {cool.name}
                        </span>
                        <span className="font-mono text-[9px] text-[#264663]">
                          {cool.hex}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] leading-snug text-[#475566]">
                        {pair.coolNote}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* MODULE 02: How Undertones Affect Outfit Matching */}
        <section className="rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-6">
          <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#7A7770]">
            02 · Outfit Matching Rules
          </span>
          <h2 className="mt-1.5 font-serif text-2xl text-[#1A1A19]">
            How undertones make outfits click—or subtly clash.
          </h2>

          <div className="mt-4 space-y-3.5">
            {UNDERTONE_MATCHING_PRINCIPLES.map((rule) => (
              <div
                key={rule.id}
                className={`rounded-xl border p-4 ${
                  rule.verdict === 'caution'
                    ? 'border-[#EAD8BF] bg-[#FDF9F3]/80'
                    : 'border-[#E6E4DD] bg-[#FAF9F6]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] font-semibold tracking-[0.1em] text-[#7A7770]">
                      RULE {rule.number}
                    </span>
                    <h3 className="text-sm font-semibold text-[#1A1A19]">
                      {rule.title}
                    </h3>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.06em] ${
                      rule.verdict === 'caution'
                        ? 'border-[#E7D0B1] bg-[#F8EFE2] text-[#7A4D1D]'
                        : 'border-[#C9D8C5] bg-[#E9EFE7] text-[#28472D]'
                    }`}
                  >
                    {rule.verdict === 'caution' ? (
                      <AlertTriangle className="h-2.5 w-2.5" />
                    ) : (
                      <Check className="h-2.5 w-2.5" />
                    )}
                    <span>{rule.tag}</span>
                  </span>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-[#464540]">
                  {rule.summary}
                </p>

                {/* Visual Swatch Strip Examples */}
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {rule.swatchGroups.map((group) => (
                    <div
                      key={group.label}
                      className="rounded-lg border border-[#E6E4DD] bg-white px-3 py-2"
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="font-mono text-[9.5px] font-medium uppercase tracking-[0.06em] text-[#5E5C56]">
                          {group.label}
                        </span>
                        {group.tone === 'clash' && (
                          <span className="rounded bg-[#F6E8E8] px-1.5 py-0.5 font-mono text-[8.5px] uppercase text-[#7D2B32]">
                            Avoid
                          </span>
                        )}
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        {group.colorIds.map((cid) => {
                          const c = getColor(cid);
                          return (
                            <span
                              key={cid}
                              className="inline-flex items-center gap-1 rounded-full border border-[#E6E4DD] bg-[#FAF9F6] py-0.5 pl-1 pr-2 text-[10.5px] font-medium text-[#2A2A28]"
                            >
                              <span
                                className="h-3.5 w-3.5 rounded-full border border-black/15"
                                style={{ backgroundColor: c.hex }}
                              />
                              <span>{c.shortName}</span>
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                <p className="mt-2.5 text-[11.5px] leading-relaxed text-[#57554F]">
                  <strong className="font-semibold text-[#1A1A19]">Key Rule:</strong>{' '}
                  {rule.takeaway}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* MODULE 03: Skin Undertone Wardrobe Guide + Compact Quick Self-Check */}
        <section className="rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-6">
          <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#7A7770]">
            03 · Skin Undertone &amp; Personal Wardrobe
          </span>
          <h2 className="mt-1.5 font-serif text-2xl text-[#1A1A19]">
            Flatter your skin tone near the collar.
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[#464540]">
            Garments closest to your face (shirts, knits, collars, and jackets) cast
            subtle light onto your skin. Aligning your upper-half shades and watch/belt
            metals to your undertone makes you look immediately sharper and healthier.
          </p>

          {/* Warm / Cool / Neutral Skin Cards */}
          <div className="mt-4 space-y-3">
            {SKIN_UNDERTONE_GUIDES.map((skin) => (
              <div
                key={skin.id}
                className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[#1A1A19]">
                    {skin.title}
                  </h3>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.06em] ${
                      skin.id === 'warm'
                        ? 'border-[#E6CEB2] bg-[#FAF0E3] text-[#7D4B1A]'
                        : skin.id === 'cool'
                        ? 'border-[#C7D5E2] bg-[#EDF2F7] text-[#264663]'
                        : 'border-[#DCDAD1] bg-white text-[#55534D]'
                    }`}
                  >
                    {skin.hardware}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#464540]">
                  {skin.summary}
                </p>

                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {skin.bestColorIds.map((cid) => {
                    const c = getColor(cid);
                    return (
                      <span
                        key={cid}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E0D8] bg-white py-1 pl-1.5 pr-2.5 text-[11px] font-medium text-[#1A1A19]"
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-black/15"
                          style={{ backgroundColor: c.hex }}
                        />
                        <span>{c.name}</span>
                      </span>
                    );
                  })}
                </div>

                <p className="mt-2.5 text-[11px] leading-relaxed text-[#66645E]">
                  {skin.avoidNote}
                </p>
              </div>
            ))}
          </div>

          {/* Compact Quick Self-Check Card + Personalize Bar CTA */}
          <div className="mt-5 rounded-xl border border-[#1A1A19]/15 bg-[#FAF9F6] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <UserCheck className="h-4 w-4 text-[#28472D]" />
                <h3 className="text-xs font-semibold uppercase tracking-[0.09em] text-[#1A1A19]">
                  Quick Self-Check: Find Your Undertone in 30 Seconds
                </h3>
              </div>
              {onOpenPersonalizeInSandbox && (
                <button
                  type="button"
                  onClick={onOpenPersonalizeInSandbox}
                  className="inline-flex items-center gap-1 rounded-full bg-[#1A1A19] px-3 py-1 text-[11px] font-medium text-[#F5F4F0] transition hover:bg-[#333330]"
                >
                  <span>Set Profile in Sandbox</span>
                  <ArrowUpRight className="h-3 w-3" />
                </button>
              )}
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {SELF_CHECK_TESTS.map((test) => (
                <div
                  key={test.id}
                  className="rounded-lg border border-[#E6E4DD] bg-white p-3 text-[11px]"
                >
                  <div className="font-semibold text-[#1A1A19]">{test.title}</div>
                  <div className="mt-2 space-y-1.5 leading-snug">
                    <p className="text-[#5E5246]">
                      <strong className="font-semibold text-[#7D4B1A]">Warm:</strong>{' '}
                      {test.warmCue}
                    </p>
                    <p className="text-[#475566]">
                      <strong className="font-semibold text-[#264663]">Cool:</strong>{' '}
                      {test.coolCue}
                    </p>
                    <p className="text-[#57554F]">
                      <strong className="font-semibold text-[#3F3E39]">Neutral:</strong>{' '}
                      {test.neutralCue}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <p className="mt-3 text-[11px] leading-relaxed text-[#66645E]">
              Tip: Save your skin undertone &amp; hair-to-skin contrast in the{' '}
              <strong className="font-semibold text-[#1A1A19]">Personalize</strong> bar
              at the top of the Outfit Sandbox to get tailored Personal Fit feedback on
              every combination you build.
            </p>
          </div>
        </section>
      </div>

      {/* RIGHT (5 cols): Sticky Live Undertone Studio with 3 "Load in Sandbox" Presets */}
      <div className="lg:col-span-5">
        <div className="sticky top-24 rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#7A7770]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Live Undertone Presets</span>
            </span>
            <span className="rounded-full border border-[#C9D8C5] bg-[#E9EFE7] px-2.5 py-0.5 text-[11px] font-medium text-[#28472D]">
              {liveAnalysis.verdict} · {liveAnalysis.score}
            </span>
          </div>

          <h3 className="mt-2 font-serif text-2xl text-[#1A1A19]">
            {activePreset.label}
          </h3>

          {/* 3 Interactive Preset Switcher Pills */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {UNDERTONE_PRESETS.map((preset) => {
              const active = preset.id === activePreset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setSelectedPresetId(preset.id)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'bg-[#1A1A19] text-[#F5F4F0]'
                      : 'border border-[#E2E0D8] bg-[#FAF9F6] text-[#5E5C56] hover:border-[#BDB9AE] hover:text-[#1A1A19]'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          {/* Live Silhouette Preview */}
          <div className="blueprint-grid relative mt-4 flex flex-col items-center rounded-xl border border-[#DFDDD5] px-4 py-5">
            <span className="pointer-events-none absolute top-2 left-2 h-2 w-2 border-t border-l border-[#C7C4B9]" />
            <span className="pointer-events-none absolute top-2 right-2 h-2 w-2 border-t border-r border-[#C7C4B9]" />
            <span className="pointer-events-none absolute bottom-2 left-2 h-2 w-2 border-b border-l border-[#C7C4B9]" />
            <span className="pointer-events-none absolute bottom-2 right-2 h-2 w-2 border-b border-r border-[#C7C4B9]" />
            <OutfitSilhouette outfit={activePreset.outfit} size="md" />
          </div>

          <p className="mt-3.5 text-xs leading-relaxed text-[#464540]">
            {activePreset.caption}
          </p>

          {/* Live Match Analyzer Undertone Readout */}
          <div className="mt-3 rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[9.5px] uppercase tracking-[0.09em] text-[#7A7770]">
                Why It Works
              </span>
              <span
                className={`rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase ${
                  activePreset.temperature === 'All-Warm'
                    ? 'border-[#E6CEB2] bg-[#FAF0E3] text-[#7D4B1A]'
                    : activePreset.temperature === 'All-Cool'
                    ? 'border-[#C7D5E2] bg-[#EDF2F7] text-[#264663]'
                    : 'border-[#C9D8C5] bg-[#E9EFE7] text-[#28472D]'
                }`}
              >
                {activePreset.temperature}
              </span>
            </div>
            <p className="mt-1.5 leading-relaxed text-[#3F3E3A]">
              {activePreset.whyItWorks}
            </p>
            {undertoneInsight && (
              <p className="mt-2 border-t border-[#E6E4DD] pt-2 text-[11px] leading-relaxed text-[#5E5C56]">
                <strong className="font-semibold text-[#1A1A19]">
                  Analyzer ({undertoneInsight.label}):
                </strong>{' '}
                {undertoneInsight.detail}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => onLoadInSandbox(activePreset.outfit, activePreset.label)}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1A1A19] px-4 py-2.5 text-xs font-medium text-[#F5F4F0] transition hover:bg-[#333330]"
          >
            <span>Load in Sandbox</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>

          {/* Quick-Load All 3 Presets Strip */}
          <div className="mt-4 border-t border-[#ECEAE4] pt-3.5">
            <span className="block font-mono text-[9.5px] uppercase tracking-[0.1em] text-[#7A7770]">
              Quick-Load Any Undertone Formula
            </span>
            <div className="mt-2 space-y-1.5">
              {UNDERTONE_PRESETS.map((preset) => (
                <div
                  key={`quick-${preset.id}`}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[#ECEAE4] bg-[#FAF9F6] px-3 py-2 text-xs"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedPresetId(preset.id)}
                    className="flex min-w-0 flex-1 items-center gap-2 text-left"
                  >
                    <span className="flex shrink-0 -space-x-1">
                      {[preset.outfit.jacket, preset.outfit.top, preset.outfit.bottoms].map(
                        (cid, idx) => (
                          <span
                            key={`${preset.id}-${idx}`}
                            className="h-3.5 w-3.5 rounded-full border border-white ring-1 ring-black/15"
                            style={{ backgroundColor: getColor(cid).hex }}
                          />
                        )
                      )}
                    </span>
                    <span className="truncate font-medium text-[#1A1A19]">
                      {preset.label}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onLoadInSandbox(preset.outfit, preset.label)}
                    className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-[#DCDAD1] bg-white px-2.5 py-0.5 text-[10.5px] font-medium text-[#1A1A19] transition hover:border-[#1A1A19]"
                  >
                    <span>Load</span>
                    <ArrowUpRight className="h-2.5 w-2.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

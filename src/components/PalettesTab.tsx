import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { OutfitState, SLOT_LABELS, getColor } from '../data/colors';
import { CURATED_PALETTES, STYLE_VIBES, StyleVibe } from '../data/palettes';

interface PalettesTabProps {
  onLoadInSandbox: (outfit: OutfitState, label: string) => void;
}

export function PalettesTab({ onLoadInSandbox }: PalettesTabProps) {
  const [selectedVibe, setSelectedVibe] = useState<StyleVibe | 'All'>('All');

  const filtered =
    selectedVibe === 'All'
      ? CURATED_PALETTES
      : CURATED_PALETTES.filter((p) => p.vibe === selectedVibe);

  return (
    <div className="space-y-6">
      {/* Header & Vibe Filters */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E2E0D8] pb-5 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7A7770]">
            05 / Style &amp; Vibe Palettes
          </p>
          <h1 className="mt-1 font-serif text-3xl tracking-[-0.01em] text-[#1A1A19] sm:text-4xl">
            Ready-to-wear outfit color formulas.
          </h1>
        </div>

        {/* Vibe filter pills */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedVibe('All')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              selectedVibe === 'All'
                ? 'bg-[#1A1A19] text-[#F5F4F0]'
                : 'border border-[#E2E0D8] bg-white text-[#5E5C56] hover:border-[#BDB9AE] hover:text-[#1A1A19]'
            }`}
          >
            All ({CURATED_PALETTES.length})
          </button>
          {STYLE_VIBES.map((vibe) => {
            const active = selectedVibe === vibe;
            return (
              <button
                key={vibe}
                type="button"
                onClick={() => setSelectedVibe(vibe)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'bg-[#1A1A19] text-[#F5F4F0]'
                    : 'border border-[#E2E0D8] bg-white text-[#5E5C56] hover:border-[#BDB9AE] hover:text-[#1A1A19]'
                }`}
              >
                {vibe}
              </button>
            );
          })}
        </div>
      </div>

      {/* Editorial Grid of Curated Palettes */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((palette) => {
          const slots: { slot: 'jacket' | 'top' | 'bottoms' | 'shoes'; weight: number }[] = palette.outfit.hasJacket
            ? [
                { slot: 'jacket', weight: 34 },
                { slot: 'top', weight: 18 },
                { slot: 'bottoms', weight: 36 },
                { slot: 'shoes', weight: 12 },
              ]
            : [
                { slot: 'top', weight: 38 },
                { slot: 'bottoms', weight: 48 },
                { slot: 'shoes', weight: 14 },
              ];

          return (
            <article
              key={palette.id}
              className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E2E0D8] bg-white shadow-[0_1px_2px_rgba(26,26,25,0.03)] transition hover:border-[#C2BFB5] hover:shadow-[0_6px_18px_rgba(26,26,25,0.06)]"
            >
              <div>
                {/* Proportional Swatch Header */}
                <div className="flex h-16 w-full border-b border-[#E6E4DD]">
                  {slots.map(({ slot, weight }) => {
                    const color = getColor(palette.outfit[slot]);
                    return (
                      <div
                        key={slot}
                        style={{
                          width: `${weight}%`,
                          backgroundColor: color.hex,
                        }}
                        title={`${SLOT_LABELS[slot]}: ${color.name}`}
                        className="h-full border-r border-black/10 last:border-r-0"
                      />
                    );
                  })}
                </div>

                {/* Card Body */}
                <div className="p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7A7770]">
                      {palette.vibe}
                    </span>
                    <span className="rounded-full border border-[#E6E4DD] bg-[#FAF9F6] px-2 py-0.5 text-[10px] font-medium text-[#57554F]">
                      {palette.theoryTag}
                    </span>
                  </div>

                  <h2 className="mt-2 font-serif text-2xl leading-snug text-[#1A1A19]">
                    {palette.name}
                  </h2>

                  <p className="mt-1.5 text-xs leading-relaxed text-[#5E5C56]">
                    {palette.stylistNote}
                  </p>

                  {/* Explicit Garment Mapping */}
                  <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[#ECEAE4] pt-4">
                    {slots.map(({ slot }) => {
                      const color = getColor(palette.outfit[slot]);
                      return (
                        <div
                          key={slot}
                          className="flex items-center gap-2 rounded-lg bg-[#FAF9F6] px-2.5 py-1.5"
                        >
                          <span
                            className="h-4 w-4 shrink-0 rounded-full border border-black/15"
                            style={{ backgroundColor: color.hex }}
                          />
                          <div className="min-w-0">
                            <div className="font-mono text-[9px] uppercase tracking-[0.08em] text-[#8A8780]">
                              {slot === 'jacket' ? 'Jacket' : SLOT_LABELS[slot]}
                            </div>
                            <div className="truncate text-[11px] font-medium text-[#1A1A19]">
                              {color.shortName}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Footer Action */}
              <div className="border-t border-[#ECEAE4] bg-[#FAF9F6]/70 px-5 py-3">
                <button
                  type="button"
                  onClick={() => onLoadInSandbox(palette.outfit, palette.name)}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#1A1A19] bg-[#1A1A19] px-3.5 py-2 text-xs font-medium text-[#F5F4F0] transition hover:bg-[#333330]"
                >
                  <span>Load in Sandbox</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

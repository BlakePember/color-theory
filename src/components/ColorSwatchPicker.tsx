import { useState } from 'react';
import { Bookmark, Check, ChevronDown, ChevronUp, X } from 'lucide-react';
import {
  GARMENT_COLORS,
  GarmentColor,
  GarmentSlot,
  SWATCH_GROUPS,
  SwatchGroup,
  getColor,
} from '../data/colors';
import { deleteSavedColor, useSavedColors } from '../data/savedColors';
import { CustomColorWheel } from './CustomColorWheel';

interface ColorSwatchPickerProps {
  selectedColorId: string;
  onSelect: (colorId: string) => void;
  slot?: GarmentSlot;
  compact?: boolean;
}

type FilterOption = 'all' | SwatchGroup;

const FILTERS: { id: FilterOption; label: string }[] = [
  { id: 'all', label: `All (${GARMENT_COLORS.length})` },
  ...SWATCH_GROUPS.map((g) => ({
    id: g.id as FilterOption,
    label: g.label,
  })),
];

function SwatchButton({
  color,
  isSelected,
  onSelect,
}: {
  color: GarmentColor;
  isSelected: boolean;
  onSelect: (id: string) => void;
}) {
  const isLight = color.value >= 72;
  return (
    <button
      type="button"
      onClick={() => onSelect(color.id)}
      title={`${color.name} (${color.hex}) — ${color.fabricExample}`}
      className={`group flex flex-col items-start rounded-xl border p-1.5 text-left transition-all ${
        isSelected
          ? 'border-[#1A1A19] bg-[#FAF9F6] ring-1 ring-[#1A1A19]'
          : 'border-[#E6E4DD] bg-white hover:border-[#BDB9AE]'
      }`}
    >
      <div
        className="relative flex h-8 w-full items-center justify-center rounded-lg border border-black/10 transition-transform group-hover:scale-[1.02]"
        style={{ backgroundColor: color.hex }}
      >
        {isSelected && (
          <span
            className={`flex h-4.5 w-4.5 items-center justify-center rounded-full ${
              isLight
                ? 'bg-[#1A1A19]/85 text-white'
                : 'bg-white/90 text-[#1A1A19]'
            }`}
          >
            <Check className="h-3 w-3" strokeWidth={2.6} />
          </span>
        )}
      </div>
      <span className="mt-1 line-clamp-1 w-full px-0.5 text-[10.5px] font-medium text-[#2A2A28]">
        {color.shortName}
      </span>
    </button>
  );
}

export function ColorSwatchPicker({
  selectedColorId,
  onSelect,
  slot,
  compact = false,
}: ColorSwatchPickerProps) {
  const [filter, setFilter] = useState<FilterOption>('all');
  const [showCustomWheel, setShowCustomWheel] = useState<boolean>(false);
  const savedColors = useSavedColors();
  const selected = getColor(selectedColorId);
  const matchedSaved = savedColors.find((s) => s.hex === selected.hex);

  const isWheelOpen = showCustomWheel;
  const gridCols = compact ? 'grid-cols-6 sm:grid-cols-8' : 'grid-cols-4 sm:grid-cols-6';

  return (
    <div className="space-y-3">
      {/* Filter pills (Neutrals, Earth Tones, Blues & Greens, Accents), Custom Color toggle & metadata */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1">
          {FILTERS.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                  active
                    ? 'bg-[#1A1A19] text-[#F5F4F0]'
                    : 'bg-[#ECEAE4] text-[#66645E] hover:bg-[#E2DFD7] hover:text-[#1A1A19]'
                }`}
              >
                {f.label}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setShowCustomWheel((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
              isWheelOpen || selected.isCustom
                ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                : 'border-[#DCDAD1] bg-white text-[#464540] hover:border-[#1A1A19] hover:text-[#1A1A19]'
            }`}
          >
            <span
              className="h-3 w-3 shrink-0 rounded-full border border-white/40"
              style={{
                background:
                  'conic-gradient(#e04f4f, #e5a93c, #5aa85a, #3c8ce5, #9a5ae5, #e04f4f)',
              }}
            />
            <span>Custom Color</span>
            {isWheelOpen ? (
              <ChevronUp className="h-3 w-3" />
            ) : (
              <ChevronDown className="h-3 w-3" />
            )}
          </button>
        </div>

        <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.08em] text-[#78756E]">
          <span>{selected.undertone} undertone</span>
          <span>•</span>
          <span>
            {selected.neutralTier === 'true'
              ? 'True Neutral'
              : selected.neutralTier === 'wardrobe'
              ? 'Wardrobe Neutral'
              : 'Accent Color'}
          </span>
        </div>
      </div>

      {/* Expandable Full-Spectrum HSL Color Wheel */}
      {isWheelOpen && (
        <CustomColorWheel
          selectedColorId={selectedColorId}
          slot={slot}
          onSelect={onSelect}
        />
      )}

      {/* Saved Custom Swatches Row */}
      {savedColors.length > 0 && (
        <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-2.5">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.09em] text-[#66645E]">
              <Bookmark className="h-3 w-3 text-[#7A7770]" />
              <span>Saved Swatches ({savedColors.length})</span>
            </span>
            <span className="text-[10.5px] text-[#8A8780]">Hover to remove</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {savedColors.map((saved) => {
              const info = getColor(saved.hex);
              const isSelected = selectedColorId.toUpperCase() === saved.hex;
              const isLight = info.value >= 72;
              return (
                <div
                  key={saved.id}
                  className={`group relative flex items-center rounded-xl border pr-1 transition ${
                    isSelected
                      ? 'border-[#1A1A19] bg-white ring-1 ring-[#1A1A19]'
                      : 'border-[#E2E0D8] bg-white hover:border-[#BDB9AE]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelect(saved.hex)}
                    title={`${saved.name} (${saved.hex})`}
                    className="flex items-center gap-1.5 py-1 pl-1.5 pr-1 text-left"
                  >
                    <span
                      className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-black/15"
                      style={{ backgroundColor: saved.hex }}
                    >
                      {isSelected && (
                        <Check
                          className={`h-3 w-3 ${
                            isLight ? 'text-[#1A1A19]' : 'text-white'
                          }`}
                          strokeWidth={2.7}
                        />
                      )}
                    </span>
                    <span className="max-w-[110px] truncate text-[11px] font-medium text-[#1A1A19]">
                      {saved.name}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteSavedColor(saved.id);
                    }}
                    title={`Remove ${saved.name}`}
                    aria-label={`Delete saved color ${saved.name}`}
                    className="flex h-4 w-4 items-center justify-center rounded-full text-[#9A978E] opacity-0 transition group-hover:opacity-100 hover:bg-[#F6E8E8] hover:text-[#7D2B32] focus:opacity-100"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Curated Swatches — Grouped Cleanly when Viewing All, Focused Grid per Group */}
      {filter === 'all' ? (
        <div className="space-y-3.5">
          {SWATCH_GROUPS.map((group) => {
            const colors = GARMENT_COLORS.filter((c) => c.swatchGroup === group.id);
            return (
              <div key={group.id} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[9.5px] uppercase tracking-[0.11em] text-[#7A7770]">
                    {group.label}
                  </span>
                  <span className="font-mono text-[9px] text-[#9A978E]">
                    {colors.length}
                  </span>
                </div>
                <div className={`grid gap-1.5 ${gridCols}`}>
                  {colors.map((color) => (
                    <SwatchButton
                      key={color.id}
                      color={color}
                      isSelected={color.id === selectedColorId}
                      onSelect={onSelect}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className={`grid gap-2 ${gridCols}`}>
          {GARMENT_COLORS.filter((c) => c.swatchGroup === filter).map((color) => (
            <SwatchButton
              key={color.id}
              color={color}
              isSelected={color.id === selectedColorId}
              onSelect={onSelect}
            />
          ))}
        </div>
      )}

      {/* Tactile fabric callout for active color */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#EAE8E1] bg-[#FAF9F6] px-3 py-2 text-xs">
        <div className="flex items-center gap-2">
          <span
            className="h-3.5 w-3.5 rounded-full border border-black/15"
            style={{ backgroundColor: selected.hex }}
          />
          <span className="font-medium text-[#1A1A19]">
            {matchedSaved ? matchedSaved.name : selected.name}
          </span>
          <span className="font-mono text-[10px] text-[#8A8780]">{selected.hex}</span>
          {selected.isCustom && (
            <span className="rounded-full bg-[#ECEAE4] px-1.5 py-0.5 font-mono text-[9.5px] uppercase text-[#5E5C56]">
              {matchedSaved ? 'Saved Custom' : 'Custom HSL'}
            </span>
          )}
        </div>
        <span className="text-[11px] text-[#66645E]">{selected.fabricExample}</span>
      </div>
    </div>
  );
}

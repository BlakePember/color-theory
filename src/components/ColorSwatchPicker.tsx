import { useState } from 'react';
import { Check, ChevronDown, ChevronUp } from 'lucide-react';
import {
  ColorCategory,
  GARMENT_COLORS,
  GarmentColor,
  GarmentSlot,
  getColor,
} from '../data/colors';
import { CustomColorWheel } from './CustomColorWheel';

interface ColorSwatchPickerProps {
  selectedColorId: string;
  onSelect: (colorId: string) => void;
  slot?: GarmentSlot;
  compact?: boolean;
}

type FilterOption = 'all' | 'neutrals' | 'earth' | 'cool';

const FILTERS: { id: FilterOption; label: string }[] = [
  { id: 'all', label: `All (${GARMENT_COLORS.length})` },
  { id: 'neutrals', label: 'Neutrals' },
  { id: 'earth', label: 'Earth & Warm' },
  { id: 'cool', label: 'Denim & Cool' },
];

function matchesFilter(color: GarmentColor, filter: FilterOption): boolean {
  if (filter === 'all') return true;
  if (filter === 'neutrals') {
    return color.category === 'core-neutral' || color.neutralTier === 'true';
  }
  if (filter === 'earth') {
    const earthCats: ColorCategory[] = ['warm-neutral', 'earth-accent'];
    return earthCats.includes(color.category) || color.id === 'cream' || color.id === 'oatmeal';
  }
  if (filter === 'cool') {
    const coolCats: ColorCategory[] = ['denim', 'cool-accent'];
    return coolCats.includes(color.category) || color.id === 'navy' || color.id === 'charcoal';
  }
  return true;
}

export function ColorSwatchPicker({
  selectedColorId,
  onSelect,
  slot,
  compact = false,
}: ColorSwatchPickerProps) {
  const [filter, setFilter] = useState<FilterOption>('all');
  const [showCustomWheel, setShowCustomWheel] = useState<boolean>(false);
  const selected = getColor(selectedColorId);
  const visibleColors = GARMENT_COLORS.filter((c) => matchesFilter(c, filter));

  const isWheelOpen = showCustomWheel;

  return (
    <div className="space-y-3">
      {/* Filter pills, Custom Color toggle & selected metadata */}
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

      {/* Curated Swatch Grid */}
      <div
        className={`grid gap-2 ${
          compact ? 'grid-cols-6 sm:grid-cols-8' : 'grid-cols-4 sm:grid-cols-6'
        }`}
      >
        {visibleColors.map((color) => {
          const isSelected = color.id === selectedColorId;
          const isLight = color.value >= 72;

          return (
            <button
              key={color.id}
              type="button"
              onClick={() => onSelect(color.id)}
              title={`${color.name} — ${color.fabricExample}`}
              className={`group flex flex-col items-start rounded-xl border p-1.5 text-left transition-all ${
                isSelected
                  ? 'border-[#1A1A19] bg-[#FAF9F6] ring-1 ring-[#1A1A19]'
                  : 'border-[#E6E4DD] bg-white hover:border-[#BDB9AE]'
              }`}
            >
              <div
                className="relative flex h-9 w-full items-center justify-center rounded-lg border border-black/10 transition-transform group-hover:scale-[1.02]"
                style={{ backgroundColor: color.hex }}
              >
                {isSelected && (
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full ${
                      isLight
                        ? 'bg-[#1A1A19]/85 text-white'
                        : 'bg-white/90 text-[#1A1A19]'
                    }`}
                  >
                    <Check className="h-3 w-3" strokeWidth={2.6} />
                  </span>
                )}
              </div>
              <span className="mt-1.5 line-clamp-1 w-full px-0.5 text-[11px] font-medium text-[#2A2A28]">
                {color.shortName}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tactile fabric callout for active color */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#EAE8E1] bg-[#FAF9F6] px-3 py-2 text-xs">
        <div className="flex items-center gap-2">
          <span
            className="h-3.5 w-3.5 rounded-full border border-black/15"
            style={{ backgroundColor: selected.hex }}
          />
          <span className="font-medium text-[#1A1A19]">{selected.name}</span>
          {selected.isCustom && (
            <span className="rounded-full bg-[#ECEAE4] px-1.5 py-0.5 font-mono text-[9.5px] uppercase text-[#5E5C56]">
              Custom HSL
            </span>
          )}
        </div>
        <span className="text-[11px] text-[#66645E]">{selected.fabricExample}</span>
      </div>
    </div>
  );
}

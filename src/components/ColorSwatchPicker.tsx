import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  Check,
  ChevronDown,
  ChevronUp,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  FASHION_COLOR_FAMILIES,
  FashionColorFamily,
  GARMENT_COLORS,
  GarmentColor,
  GarmentSlot,
  Undertone,
  getColor,
  getFashionFamilyMeta,
} from '../data/colors';
import { deleteSavedColor, useSavedColors } from '../data/savedColors';
import { CustomColorWheel } from './CustomColorWheel';

interface ColorSwatchPickerProps {
  selectedColorId: string;
  onSelect: (colorId: string) => void;
  slot?: GarmentSlot;
  compact?: boolean;
  /** Auto-highlights and defaults to the Denim Washes tab when Jeans / Denim Jacket / Denim Shorts is active */
  isDenimGarment?: boolean;
}

type ColorFilterTab =
  | 'all'
  | 'neutrals'
  | 'denim'
  | 'earth'
  | 'warm'
  | 'cool'
  | 'accents'
  | 'pastels'
  | 'saved';

const COLOR_TABS: { id: ColorFilterTab; label: string }[] = [
  { id: 'all', label: 'All / By Family' },
  { id: 'neutrals', label: 'Neutrals' },
  { id: 'denim', label: 'Denim' },
  { id: 'earth', label: 'Earth Tones' },
  { id: 'warm', label: 'Warm' },
  { id: 'cool', label: 'Cool' },
  { id: 'accents', label: 'Accents' },
  { id: 'pastels', label: 'Pastels' },
  { id: 'saved', label: 'Saved' },
];

function normalizeSearch(str: string): string {
  return str
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[-_/]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function undertoneBadgeClasses(undertone: Undertone): string {
  switch (undertone) {
    case 'warm':
      return 'border-[#E6CEB2] bg-[#FAF0E3] text-[#7D4B1A]';
    case 'cool':
      return 'border-[#C7D5E2] bg-[#EDF2F7] text-[#264663]';
    case 'neutral':
      return 'border-[#DCDAD1] bg-[#F1F0EB] text-[#55534D]';
  }
}

function capitalize(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

function SwatchButton({
  color,
  isSelected,
  onSelect,
  onHover,
}: {
  color: GarmentColor;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onHover: (color: GarmentColor | null) => void;
}) {
  const isLight = color.value >= 72;
  const familyLabel = getFashionFamilyMeta(color.fashionFamily).singularLabel;
  const twillOverlay = color.isDenim
    ? isLight
      ? 'repeating-linear-gradient(135deg, rgba(26,26,25,0.06) 0px, rgba(26,26,25,0.06) 1.5px, transparent 1.5px, transparent 4px)'
      : 'repeating-linear-gradient(135deg, rgba(255,255,255,0.11) 0px, rgba(255,255,255,0.11) 1.5px, transparent 1.5px, transparent 4px)'
    : undefined;

  return (
    <button
      type="button"
      onClick={() => onSelect(color.id)}
      onMouseEnter={() => onHover(color)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(color)}
      onBlur={() => onHover(null)}
      title={`${color.name} · ${capitalize(color.undertone)} undertone · ${familyLabel} (${color.hex})`}
      className={`group relative flex flex-col items-start rounded-xl border p-1.5 text-left transition-[border-color,box-shadow,background-color] duration-150 ${
        isSelected
          ? 'border-[#1A1A19] bg-[#FAF9F6] ring-1 ring-[#1A1A19]'
          : 'border-[#E6E4DD] bg-white hover:border-[#9A968B] hover:shadow-[0_1px_3px_rgba(26,26,25,0.08)]'
      }`}
    >
      <div
        className="relative flex h-8 w-full shrink-0 items-center justify-center overflow-hidden rounded-lg border border-black/10 transition-transform will-change-transform group-hover:scale-[1.02]"
        style={{
          backgroundColor: color.hex,
          backgroundImage: twillOverlay,
        }}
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

        {/* Undertone pill revealed on hover (positioned absolutely — zero layout shift) */}
        <span
          className={`pointer-events-none absolute right-1 top-1 rounded px-1 py-[1px] font-mono text-[8px] font-semibold uppercase tracking-[0.04em] opacity-0 shadow-sm transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 ${
            color.undertone === 'warm'
              ? 'bg-[#FFF5E8]/95 text-[#7A4414]'
              : color.undertone === 'cool'
              ? 'bg-[#ECF3FA]/95 text-[#1F3F5C]'
              : 'bg-white/95 text-[#3F3E39]'
          }`}
        >
          {color.undertone}
        </span>
      </div>

      <span className="mt-1 block w-full truncate whitespace-nowrap px-0.5 text-[10.5px] leading-tight font-medium text-[#2A2A28]">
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
  isDenimGarment = false,
}: ColorSwatchPickerProps) {
  const [activeTab, setActiveTab] = useState<ColorFilterTab>(() =>
    isDenimGarment ? 'denim' : 'all'
  );
  const [selectedFamily, setSelectedFamily] = useState<FashionColorFamily | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCustomWheel, setShowCustomWheel] = useState<boolean>(false);
  const [hoveredColor, setHoveredColor] = useState<GarmentColor | null>(null);

  const prevDenimRef = useRef(isDenimGarment);
  useEffect(() => {
    if (isDenimGarment && !prevDenimRef.current) {
      setActiveTab('denim');
    } else if (!isDenimGarment && prevDenimRef.current && activeTab === 'denim') {
      setActiveTab('all');
    }
    prevDenimRef.current = isDenimGarment;
  }, [isDenimGarment, activeTab]);

  const savedColors = useSavedColors();
  const selected = getColor(selectedColorId);
  const matchedSaved = savedColors.find(
    (s) => s.hex.toUpperCase() === selected.hex.toUpperCase()
  );

  const normalizedQuery = useMemo(() => normalizeSearch(searchQuery), [searchQuery]);
  const isSearching = normalizedQuery.length > 0;

  // Filtered shades for live search (searches all 166 curated shades + saved colors)
  const searchResults = useMemo(() => {
    if (!isSearching) return [];
    const tokens = normalizedQuery.split(' ').filter(Boolean);
    return GARMENT_COLORS.filter((c) => {
      const fam = getFashionFamilyMeta(c.fashionFamily);
      const haystack = normalizeSearch(
        `${c.name} ${c.shortName} ${c.id} ${fam.label} ${fam.singularLabel} ${c.undertone} ${c.styleTags.join(' ')} ${c.fabricExample} ${c.hex}`
      );
      return tokens.every((tok) => haystack.includes(tok));
    });
  }, [isSearching, normalizedQuery]);

  const matchingSaved = useMemo(() => {
    if (!isSearching) return [];
    const tokens = normalizedQuery.split(' ').filter(Boolean);
    return savedColors.filter((s) => {
      const info = getColor(s.hex);
      const haystack = normalizeSearch(`${s.name} ${s.hex} ${info.name} ${info.undertone}`);
      return tokens.every((tok) => haystack.includes(tok));
    });
  }, [isSearching, normalizedQuery, savedColors]);

  // Tabbed filtered shades (when not searching)
  const tabColors = useMemo(() => {
    switch (activeTab) {
      case 'neutrals':
        return GARMENT_COLORS.filter((c) => c.styleTags.includes('neutral'));
      case 'denim':
        return GARMENT_COLORS.filter((c) => c.isDenim || c.fashionFamily === 'denim');
      case 'earth':
        return GARMENT_COLORS.filter((c) => c.styleTags.includes('earth'));
      case 'warm':
        return GARMENT_COLORS.filter((c) => c.undertone === 'warm');
      case 'cool':
        return GARMENT_COLORS.filter((c) => c.undertone === 'cool');
      case 'accents':
        return GARMENT_COLORS.filter(
          (c) => c.styleTags.includes('accent') || c.styleTags.includes('jewel')
        );
      case 'pastels':
        return GARMENT_COLORS.filter((c) => c.styleTags.includes('pastel'));
      case 'all':
      case 'saved':
      default:
        return GARMENT_COLORS;
    }
  }, [activeTab]);

  const indigoDenimWashes = useMemo(
    () =>
      GARMENT_COLORS.filter(
        (c) => c.fashionFamily === 'denim' && c.denimGroup === 'indigo-blue'
      ),
    []
  );
  const neutralColoredDenimWashes = useMemo(
    () =>
      GARMENT_COLORS.filter(
        (c) => c.fashionFamily === 'denim' && c.denimGroup === 'neutral-colored'
      ),
    []
  );

  const visibleFamilies = useMemo(() => {
    if (selectedFamily === 'all') return FASHION_COLOR_FAMILIES;
    return FASHION_COLOR_FAMILIES.filter((f) => f.id === selectedFamily);
  }, [selectedFamily]);

  const inspectedColor = hoveredColor ?? selected;
  const inspectedSaved = hoveredColor
    ? savedColors.find(
        (s) => s.hex.toUpperCase() === hoveredColor.hex.toUpperCase()
      )
    : matchedSaved;
  const inspectedFamily = getFashionFamilyMeta(inspectedColor.fashionFamily);

  const gridCols = compact
    ? 'grid-cols-5 sm:grid-cols-7'
    : 'grid-cols-4 sm:grid-cols-6';
  const scrollHeight = compact ? 'max-h-[250px]' : 'max-h-[340px]';

  return (
    <div className="space-y-3" style={{ overflowAnchor: 'none' }}>
      {/* Compact Shade Search + Custom Color Wheel Toggle */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[190px] flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8A8780]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Search ${GARMENT_COLORS.length} shades (e.g. alabaster, raw indigo, bordeaux, payne's grey)...`}
            aria-label="Search fashion color shades"
            className="w-full rounded-lg border border-[#DCDAD1] bg-[#FAF9F6] py-1.5 pl-8 pr-7 text-xs text-[#1A1A19] placeholder:text-[#969289] transition focus:border-[#1A1A19] focus:bg-white focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear shade search"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-[#8A8780] hover:bg-[#ECEAE4] hover:text-[#1A1A19]"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowCustomWheel((v) => !v)}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition ${
            showCustomWheel || selected.isCustom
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
          {showCustomWheel ? (
            <ChevronUp className="h-3 w-3" />
          ) : (
            <ChevronDown className="h-3 w-3" />
          )}
        </button>
      </div>

      {/* Expandable Full-Spectrum HSL Color Wheel + Live Fabric Shade Identifier */}
      {showCustomWheel && (
        <CustomColorWheel
          selectedColorId={selectedColorId}
          slot={slot}
          onSelect={onSelect}
        />
      )}

      {/* Clean Filter Tabs (Single-Row Scrollable Strip on Mobile, Flex-Wrap on Desktop) */}
      {!isSearching && (
        <div className="relative min-w-0">
          <div
            className="scrollbar-none flex flex-nowrap items-center gap-2 overflow-x-auto snap-x px-1 py-1 whitespace-nowrap after:w-5 after:shrink-0 after:content-[''] sm:flex-wrap sm:gap-1.5 sm:overflow-visible sm:px-0 sm:py-0 sm:after:hidden"
            role="tablist"
            aria-label="Color library filters"
          >
            {COLOR_TABS.map((tab) => {
              const active = activeTab === tab.id;
              const highlightDenim = tab.id === 'denim' && isDenimGarment;
              const showSavedCount = tab.id === 'saved' && savedColors.length > 0;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={(e) => {
                    setActiveTab(tab.id);
                    e.currentTarget.scrollIntoView({
                      behavior: 'smooth',
                      inline: 'center',
                      block: 'nearest',
                    });
                  }}
                  className={`inline-flex min-h-[38px] shrink-0 snap-start items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition sm:min-h-[30px] sm:px-2.5 sm:py-1 sm:text-[11px] ${
                    active
                      ? 'bg-[#1A1A19] text-[#F5F4F0]'
                      : highlightDenim
                      ? 'border border-[#3A5372]/45 bg-[#EBF0F6] text-[#1F3A56] hover:border-[#1F3A56]'
                      : 'bg-[#ECEAE4] text-[#605E58] hover:bg-[#E2DFD7] hover:text-[#1A1A19]'
                  }`}
                >
                  {tab.id === 'saved' && <Bookmark className="h-3 w-3 sm:h-2.5 sm:w-2.5" />}
                  <span>{tab.label}</span>
                  {highlightDenim && (
                    <span
                      className={`rounded-full px-1 py-[0.5px] font-mono text-[8.5px] uppercase tracking-[0.04em] ${
                        active
                          ? 'bg-[#F5F4F0]/20 text-[#F5F4F0]'
                          : 'bg-[#2C4563] text-white'
                      }`}
                    >
                      Match
                    </span>
                  )}
                  {showSavedCount && (
                    <span
                      className={`rounded-full px-1.5 py-[0.5px] font-mono text-[9px] leading-none ${
                        active
                          ? 'bg-[#F5F4F0]/20 text-[#F5F4F0]'
                          : 'bg-white text-[#1A1A19]'
                      }`}
                    >
                      {savedColors.length}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 right-0 bottom-0 w-7 bg-gradient-to-l from-white to-transparent sm:hidden"
          />
        </div>
      )}

      {/* Swatch Area: Live Search Results OR Active Filter Tab */}
      {isSearching ? (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.08em] text-[#7A7770]">
            <span>
              {searchResults.length + matchingSaved.length}{' '}
              {searchResults.length + matchingSaved.length === 1 ? 'shade' : 'shades'} matching &ldquo;{searchQuery.trim()}&rdquo;
            </span>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-[#5E5C56] hover:text-[#1A1A19]"
            >
              Clear
            </button>
          </div>

          {matchingSaved.length > 0 && (
            <div className="space-y-1.5">
              <span className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-[#7A7770]">
                Saved Custom ({matchingSaved.length})
              </span>
              <div className="flex flex-wrap gap-1.5">
                {matchingSaved.map((saved) => {
                  const info = getColor(saved.hex);
                  const isSelected =
                    selectedColorId.toUpperCase() === saved.hex.toUpperCase();
                  const isLight = info.value >= 72;
                  return (
                    <button
                      key={saved.id}
                      type="button"
                      onClick={() => onSelect(saved.hex)}
                      onMouseEnter={() => setHoveredColor(info)}
                      onMouseLeave={() => setHoveredColor(null)}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-2 py-1 text-xs font-medium transition ${
                        isSelected
                          ? 'border-[#1A1A19] bg-[#FAF9F6] ring-1 ring-[#1A1A19]'
                          : 'border-[#E2E0D8] bg-white hover:border-[#BDB9AE]'
                      }`}
                    >
                      <span
                        className="flex h-4 w-4 items-center justify-center rounded-md border border-black/15"
                        style={{ backgroundColor: saved.hex }}
                      >
                        {isSelected && (
                          <Check
                            className={`h-2.5 w-2.5 ${
                              isLight ? 'text-[#1A1A19]' : 'text-white'
                            }`}
                            strokeWidth={2.7}
                          />
                        )}
                      </span>
                      <span>{saved.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {searchResults.length > 0 ? (
            <div
              className={`${scrollHeight} overflow-y-auto pr-1 [overflow-anchor:none]`}
              style={{ overflowAnchor: 'none' }}
            >
              <div className={`grid gap-1.5 ${gridCols}`}>
                {searchResults.map((color) => (
                  <SwatchButton
                    key={color.id}
                    color={color}
                    isSelected={color.id === selected.id}
                    onSelect={onSelect}
                    onHover={setHoveredColor}
                  />
                ))}
              </div>
            </div>
          ) : matchingSaved.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#DCDAD1] bg-[#FAF9F6] px-4 py-5 text-center text-xs text-[#66645E]">
              <p>
                No fashion shade matched <strong className="text-[#1A1A19]">&ldquo;{searchQuery.trim()}&rdquo;</strong>.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setShowCustomWheel(true);
                }}
                className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-[#1A1A19] bg-white px-3 py-1 text-[11px] font-medium text-[#1A1A19] transition hover:bg-[#1A1A19] hover:text-[#F5F4F0]"
              >
                <Sparkles className="h-3 w-3" />
                <span>Dial it in on the Custom Color Wheel</span>
              </button>
            </div>
          ) : null}
        </div>
      ) : activeTab === 'saved' ? (
        /* Saved Custom Swatches Tab */
        savedColors.length > 0 ? (
          <div
            className={`${scrollHeight} overflow-y-auto rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-3 [overflow-anchor:none]`}
            style={{ overflowAnchor: 'none' }}
          >
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.09em] text-[#66645E]">
                <Bookmark className="h-3 w-3 text-[#7A7770]" />
                <span>Saved Custom Swatches ({savedColors.length})</span>
              </span>
              <span className="text-[10.5px] text-[#8A8780]">Hover a swatch to remove</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {savedColors.map((saved) => {
                const info = getColor(saved.hex);
                const isSelected =
                  selectedColorId.toUpperCase() === saved.hex.toUpperCase();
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
                      onMouseEnter={() => setHoveredColor(info)}
                      onMouseLeave={() => setHoveredColor(null)}
                      title={`${saved.name} (${saved.hex}) · ${capitalize(info.undertone)} undertone`}
                      className="flex items-center gap-1.5 py-1.5 pl-1.5 pr-1 text-left"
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
                      <span className="max-w-[130px] truncate text-[11px] font-medium text-[#1A1A19]">
                        {saved.name}
                      </span>
                      <span
                        className={`rounded-full border px-1.5 py-[1px] font-mono text-[8.5px] uppercase ${undertoneBadgeClasses(
                          info.undertone
                        )}`}
                      >
                        {info.undertone}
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
        ) : (
          <div className="rounded-xl border border-dashed border-[#DCDAD1] bg-[#FAF9F6] px-4 py-5 text-center text-xs text-[#66645E]">
            <p className="font-medium text-[#1A1A19]">No saved custom colors yet</p>
            <p className="mt-1 text-[11.5px] text-[#7A7770]">
              Pick any tone on the Custom HSL Color Wheel and click &ldquo;Save Color&rdquo; to keep it here.
            </p>
            <button
              type="button"
              onClick={() => setShowCustomWheel(true)}
              className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#1A1A19] px-3.5 py-1.5 text-[11px] font-medium text-[#F5F4F0] transition hover:bg-[#333330]"
            >
              <Sparkles className="h-3 w-3" />
              <span>Open Custom Color Wheel</span>
            </button>
          </div>
        )
      ) : activeTab === 'denim' ? (
        /* Complete Denim Washes Collection (Indigo & Blue Washes + Neutral & Colored Denim) */
        <div
          className={`${scrollHeight} space-y-3.5 overflow-y-auto pr-1 [overflow-anchor:none]`}
          style={{ overflowAnchor: 'none' }}
        >
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[9.5px] uppercase tracking-[0.11em] text-[#536478]">
                Indigo &amp; Blue Washes
              </span>
              <span className="font-mono text-[9px] text-[#8A8780]">
                {indigoDenimWashes.length} washes · twill weave
              </span>
            </div>
            <div className={`grid gap-1.5 ${gridCols}`}>
              {indigoDenimWashes.map((color) => (
                <SwatchButton
                  key={color.id}
                  color={color}
                  isSelected={color.id === selected.id}
                  onSelect={onSelect}
                  onHover={setHoveredColor}
                />
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[9.5px] uppercase tracking-[0.11em] text-[#7A7770]">
                Neutral &amp; Colored Denim
              </span>
              <span className="font-mono text-[9px] text-[#8A8780]">
                {neutralColoredDenimWashes.length} washes
              </span>
            </div>
            <div className={`grid gap-1.5 ${gridCols}`}>
              {neutralColoredDenimWashes.map((color) => (
                <SwatchButton
                  key={color.id}
                  color={color}
                  isSelected={color.id === selected.id}
                  onSelect={onSelect}
                  onHover={setHoveredColor}
                />
              ))}
            </div>
          </div>
        </div>
      ) : activeTab === 'all' ? (
        /* All / By Family View with Quick Family Sub-Pills + Scrollable Family Sections */
        <div className="space-y-2.5">
          <div className="relative min-w-0 border-b border-[#ECEAE4] pb-2">
            <div className="scrollbar-none flex flex-nowrap items-center gap-1.5 overflow-x-auto snap-x px-0.5 py-0.5 whitespace-nowrap after:w-5 after:shrink-0 after:content-[''] sm:flex-wrap sm:gap-1 sm:overflow-visible sm:px-0 sm:py-0 sm:after:hidden">
              <button
                type="button"
                onClick={(e) => {
                  setSelectedFamily('all');
                  e.currentTarget.scrollIntoView({
                    behavior: 'smooth',
                    inline: 'center',
                    block: 'nearest',
                  });
                }}
                className={`min-h-[32px] shrink-0 snap-start rounded-md px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.06em] whitespace-nowrap transition sm:min-h-0 sm:px-2 sm:py-0.5 sm:text-[9.5px] ${
                  selectedFamily === 'all'
                    ? 'bg-[#2A2A28] text-[#F5F4F0]'
                    : 'bg-[#F3F2ED] text-[#66645E] hover:bg-[#E7E4DC] hover:text-[#1A1A19]'
                }`}
              >
                All ({GARMENT_COLORS.length})
              </button>
              {FASHION_COLOR_FAMILIES.map((fam) => {
                const active = selectedFamily === fam.id;
                return (
                  <button
                    key={fam.id}
                    type="button"
                    onClick={(e) => {
                      setSelectedFamily(fam.id);
                      e.currentTarget.scrollIntoView({
                        behavior: 'smooth',
                        inline: 'center',
                        block: 'nearest',
                      });
                    }}
                    className={`min-h-[32px] shrink-0 snap-start rounded-md px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.06em] whitespace-nowrap transition sm:min-h-0 sm:px-2 sm:py-0.5 sm:text-[9.5px] ${
                      active
                        ? 'bg-[#2A2A28] text-[#F5F4F0]'
                        : 'bg-[#F3F2ED] text-[#66645E] hover:bg-[#E7E4DC] hover:text-[#1A1A19]'
                    }`}
                  >
                    {fam.shortLabel}
                  </button>
                );
              })}
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 right-0 bottom-2 w-6 bg-gradient-to-l from-white to-transparent sm:hidden"
            />
          </div>

          <div
            className={`${scrollHeight} space-y-3.5 overflow-y-auto pr-1 [overflow-anchor:none]`}
            style={{ overflowAnchor: 'none' }}
          >
            {visibleFamilies.map((fam) => {
              const colors = GARMENT_COLORS.filter((c) => c.fashionFamily === fam.id);
              return (
                <div key={fam.id} className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[9.5px] uppercase tracking-[0.11em] text-[#7A7770]">
                      {fam.label}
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
                        isSelected={color.id === selected.id}
                        onSelect={onSelect}
                        onHover={setHoveredColor}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Focused Category Tab (Neutrals, Earth Tones, Warm, Cool, Accents, Pastels) */
        <div className="space-y-1.5">
          <div className="flex items-center justify-between font-mono text-[9.5px] uppercase tracking-[0.1em] text-[#7A7770]">
            <span>
              {COLOR_TABS.find((t) => t.id === activeTab)?.label} Collection
            </span>
            <span className="text-[#9A978E]">{tabColors.length} shades</span>
          </div>
          <div
            className={`${scrollHeight} overflow-y-auto pr-1 [overflow-anchor:none]`}
            style={{ overflowAnchor: 'none' }}
          >
            <div className={`grid gap-1.5 ${gridCols}`}>
              {tabColors.map((color) => (
                <SwatchButton
                  key={color.id}
                  color={color}
                  isSelected={color.id === selected.id}
                  onSelect={onSelect}
                  onHover={setHoveredColor}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Locked Fixed-Height Shade Info / Hover Preview Bar (zero layout shift on hover) */}
      <div
        title={`${inspectedSaved ? inspectedSaved.name : inspectedColor.name} · ${capitalize(
          inspectedColor.undertone
        )} undertone · ${inspectedFamily.singularLabel} (${inspectedColor.hex}) — ${
          inspectedColor.fabricExample
        }`}
        className="flex h-11 shrink-0 items-center justify-between gap-3 overflow-hidden whitespace-nowrap rounded-lg border border-[#EAE8E1] bg-[#FAF9F6] px-3 text-xs"
        style={{ overflowAnchor: 'none' }}
      >
        <div className="flex min-w-0 items-center gap-2 overflow-hidden whitespace-nowrap">
          <span
            className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15"
            style={{ backgroundColor: inspectedColor.hex }}
          />
          <span
            className={`inline-block w-[50px] shrink-0 rounded px-1 py-[1px] text-center font-mono text-[8.5px] font-medium uppercase tracking-[0.07em] ${
              hoveredColor
                ? 'bg-[#1A1A19] text-[#F5F4F0]'
                : 'bg-[#ECEAE4] text-[#66645E]'
            }`}
          >
            {hoveredColor ? 'Preview' : 'Active'}
          </span>
          <span className="min-w-0 truncate whitespace-nowrap font-medium text-[#1A1A19]">
            {inspectedSaved ? inspectedSaved.name : inspectedColor.name}
          </span>
          <span
            className={`shrink-0 whitespace-nowrap rounded-full border px-1.5 py-[1px] font-mono text-[9px] font-medium uppercase tracking-[0.05em] ${undertoneBadgeClasses(
              inspectedColor.undertone
            )}`}
          >
            {inspectedColor.undertone}
          </span>
          <span className="hidden shrink-0 whitespace-nowrap font-mono text-[9.5px] uppercase tracking-[0.06em] text-[#7A7770] sm:inline">
            {inspectedFamily.singularLabel}
          </span>
          <span className="hidden shrink-0 whitespace-nowrap font-mono text-[10px] text-[#9A978E] xl:inline">
            {inspectedColor.hex}
          </span>
          {inspectedColor.isCustom && (
            <span className="shrink-0 whitespace-nowrap rounded-full bg-[#ECEAE4] px-1.5 py-0.5 font-mono text-[9px] uppercase text-[#5E5C56]">
              {inspectedSaved ? 'Saved' : 'Custom'}
            </span>
          )}
        </div>
        <span className="hidden min-w-0 max-w-[40%] shrink truncate whitespace-nowrap text-right text-[11px] text-[#66645E] md:block">
          {inspectedColor.fabricExample}
        </span>
      </div>
    </div>
  );
}

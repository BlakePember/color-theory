import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  Check,
  Copy,
  Luggage,
  Minus,
  Moon,
  Plus,
  Repeat,
  Shirt,
  Sparkles,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { OutfitState, getColor } from '../data/colors';
import { ClosetItem } from '../data/closet';
import { SavedOutfit, suggestOutfitName } from '../data/savedOutfits';
import {
  PACKING_CATEGORY_META,
  PackingCategory,
  TRIP_VIBE_OPTIONS,
  TRIP_WEATHER_OPTIONS,
  TripPlan,
  TripSlotAssignment,
  TripVibe,
  TripWeather,
  addTripCustomItem,
  createTripPlan,
  deleteTripPlan,
  removeTripCustomItem,
  setTripDaySlot,
  toggleTripDayEvening,
  toggleTripItemPacked,
  updateTripPlan,
} from '../data/tripPlanner';
import { analyzeOutfit } from '../engine/matchAnalyzer';
import {
  autoBuildCapsuleTrip,
  buildTripPackingChecklist,
  formatPackingListForClipboard,
} from '../engine/tripCapsule';
import { OutfitSilhouette } from './OutfitSilhouette';

interface TripPlannerPanelProps {
  trips: TripPlan[];
  currentOutfit: OutfitState;
  savedOutfits: SavedOutfit[];
  closetItems: ClosetItem[];
  onLoadOutfitInSandbox: (outfit: OutfitState, label: string) => void;
  onBackToBuilder: () => void;
  onOpenLaundryGuide?: () => void;
  onOpenPackingGuide?: () => void;
}

const QUICK_TRIP_TEMPLATES: {
  name: string;
  days: number;
  weather: TripWeather;
  vibes: TripVibe[];
  note: string;
}[] = [
  {
    name: 'Weekend in NYC',
    days: 3,
    weather: 'mild',
    vibes: ['casual', 'smart-casual', 'formal'],
    note: '3 days · Mild · City casual + dinner',
  },
  {
    name: 'Fall Business Trip',
    days: 4,
    weather: 'cold',
    vibes: ['business', 'smart-casual'],
    note: '4 days · Cold · Tailoring + knit layers',
  },
  {
    name: 'Warm Resort Escape',
    days: 5,
    weather: 'warm',
    vibes: ['casual', 'smart-casual'],
    note: '5 days · Warm · Linen, shorts & loafers',
  },
];

function DaySlotCard({
  periodLabel,
  icon,
  assignment,
  savedOutfits,
  onUseSandbox,
  onSelectSaved,
  onOpenInSandbox,
  onClear,
}: {
  periodLabel: string;
  icon: 'day' | 'evening';
  assignment: TripSlotAssignment | null;
  savedOutfits: SavedOutfit[];
  onUseSandbox: () => void;
  onSelectSaved: (saved: SavedOutfit) => void;
  onOpenInSandbox: () => void;
  onClear: () => void;
}) {
  const analysis = useMemo(
    () => (assignment ? analyzeOutfit(assignment.outfit) : null),
    [assignment]
  );

  if (!assignment) {
    return (
      <div className="rounded-xl border border-dashed border-[#DFDDD5] bg-[#FAF9F6] p-3.5">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
            {icon === 'day' ? (
              <Sun className="h-3 w-3" />
            ) : (
              <Moon className="h-3 w-3" />
            )}
            <span>{periodLabel}</span>
          </span>
          <span className="text-[11px] text-[#8A8780]">Unassigned</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onUseSandbox}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#1A1A19] bg-white px-3 py-1.5 text-[11px] font-medium text-[#1A1A19] transition hover:bg-[#1A1A19] hover:text-[#F5F4F0]"
          >
            <Shirt className="h-3 w-3" />
            <span>Use Current Sandbox Fit</span>
          </button>

          {savedOutfits.length > 0 && (
            <select
              aria-label={`Assign saved outfit to ${periodLabel}`}
              defaultValue=""
              onChange={(e) => {
                const picked = savedOutfits.find((s) => s.id === e.target.value);
                if (picked) {
                  onSelectSaved(picked);
                  e.target.value = '';
                }
              }}
              className="rounded-full border border-[#DCDAD1] bg-white px-3 py-1.5 text-[11px] font-medium text-[#464540] outline-none transition hover:border-[#1A1A19] focus:border-[#1A1A19]"
            >
              <option value="" disabled>
                Assign Saved Outfit ({savedOutfits.length})…
              </option>
              {savedOutfits.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.analysis.score})
                </option>
              ))}
            </select>
          )}
        </div>
      </div>
    );
  }

  const swatches = [
    ...(assignment.outfit.hasJacket ? [getColor(assignment.outfit.jacket).hex] : []),
    getColor(assignment.outfit.top).hex,
    getColor(assignment.outfit.bottoms).hex,
    getColor(assignment.outfit.shoes).hex,
  ];

  return (
    <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-3">
      <div className="flex items-start gap-3">
        {/* Compact live SVG preview */}
        <div className="flex w-[64px] shrink-0 items-center justify-center rounded-lg border border-[#E2E0D8] bg-white p-1.5">
          <OutfitSilhouette outfit={assignment.outfit} size="sm" />
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 font-mono text-[9.5px] uppercase tracking-[0.09em] text-[#7A7770]">
                  {icon === 'day' ? (
                    <Sun className="h-2.5 w-2.5" />
                  ) : (
                    <Moon className="h-2.5 w-2.5" />
                  )}
                  <span>{periodLabel}</span>
                </span>
                {assignment.source && (
                  <span className="rounded-full bg-[#ECEAE4] px-1.5 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.06em] text-[#57554F]">
                    {assignment.source}
                  </span>
                )}
              </div>
              <div className="mt-0.5 truncate text-xs font-semibold text-[#1A1A19]">
                {assignment.label}
              </div>
            </div>

            {analysis && (
              <span
                className={`shrink-0 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${
                  analysis.verdictTone === 'great'
                    ? 'border-[#C9D8C5] bg-[#E9EFE7] text-[#28472D]'
                    : analysis.verdictTone === 'good'
                    ? 'border-[#CBD7E1] bg-[#EDF1F4] text-[#284257]'
                    : 'border-[#E7D0B1] bg-[#F8EFE2] text-[#7A4D1D]'
                }`}
              >
                {analysis.score}/100
              </span>
            )}
          </div>

          {/* Swatches + Quick Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              {swatches.map((hex, i) => (
                <span
                  key={`${hex}-${i}`}
                  className="h-3.5 w-3.5 rounded-full border border-black/15"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={onOpenInSandbox}
                className="inline-flex items-center gap-0.5 rounded-full border border-[#DCDAD1] bg-white px-2.5 py-1 text-[10.5px] font-medium text-[#1A1A19] transition hover:border-[#1A1A19]"
              >
                <span>Open in Sandbox</span>
                <ArrowUpRight className="h-2.5 w-2.5" />
              </button>

              <button
                type="button"
                onClick={onUseSandbox}
                title="Replace with current Sandbox outfit"
                className="rounded-full border border-[#DCDAD1] bg-white px-2 py-1 text-[10.5px] font-medium text-[#5E5C56] transition hover:border-[#1A1A19] hover:text-[#1A1A19]"
              >
                Use Sandbox
              </button>

              {savedOutfits.length > 0 && (
                <select
                  aria-label={`Swap ${periodLabel} with saved outfit`}
                  defaultValue=""
                  onChange={(e) => {
                    const picked = savedOutfits.find((s) => s.id === e.target.value);
                    if (picked) {
                      onSelectSaved(picked);
                      e.target.value = '';
                    }
                  }}
                  className="max-w-[125px] truncate rounded-full border border-[#DCDAD1] bg-white px-2 py-1 text-[10.5px] font-medium text-[#5E5C56] outline-none hover:border-[#1A1A19]"
                >
                  <option value="" disabled>
                    Swap Saved…
                  </option>
                  {savedOutfits.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              )}

              <button
                type="button"
                onClick={onClear}
                title={`Clear ${periodLabel}`}
                aria-label={`Clear ${periodLabel}`}
                className="rounded-full p-1 text-[#8A8780] transition hover:bg-[#ECEAE4] hover:text-[#A13B43]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function TripPlannerPanel({
  trips,
  currentOutfit,
  savedOutfits,
  closetItems,
  onLoadOutfitInSandbox,
  onBackToBuilder,
  onOpenLaundryGuide,
  onOpenPackingGuide,
}: TripPlannerPanelProps) {
  const [selectedTripId, setSelectedTripId] = useState<string | null>(
    () => trips[0]?.id ?? null
  );
  const [capsuleNote, setCapsuleNote] = useState<string | null>(null);
  const [copiedList, setCopiedList] = useState(false);
  const [customLabel, setCustomLabel] = useState('');
  const [customQty, setCustomQty] = useState(1);
  const [customCategory, setCustomCategory] = useState<PackingCategory>('essentials');

  const activeTrip: TripPlan | null =
    trips.find((t) => t.id === selectedTripId) ?? trips[0] ?? null;

  const checklist = useMemo(
    () => (activeTrip ? buildTripPackingChecklist(activeTrip) : null),
    [activeTrip]
  );

  const handleCreateTrip = (template?: (typeof QUICK_TRIP_TEMPLATES)[number]) => {
    const created = createTripPlan(
      template
        ? {
            name: template.name,
            days: template.days,
            weather: template.weather,
            vibes: template.vibes,
          }
        : {
            name: `Trip #${trips.length + 1}`,
            days: 3,
            weather: 'mild',
            vibes: ['casual', 'smart-casual'],
          }
    );
    setSelectedTripId(created.id);
    setCapsuleNote(null);
  };

  const handleToggleVibe = (vibe: TripVibe) => {
    if (!activeTrip) return;
    const has = activeTrip.vibes.includes(vibe);
    if (has && activeTrip.vibes.length === 1) return; // keep at least 1 vibe active
    const nextVibes = has
      ? activeTrip.vibes.filter((v) => v !== vibe)
      : [...activeTrip.vibes, vibe];
    updateTripPlan(activeTrip.id, (cur) => ({ ...cur, vibes: nextVibes }));
  };

  const handleAutoBuildCapsule = () => {
    if (!activeTrip) return;
    const built = autoBuildCapsuleTrip(activeTrip, savedOutfits, closetItems);
    updateTripPlan(activeTrip.id, (cur) => ({
      ...cur,
      dayPlans: built.dayPlans,
    }));
    setCapsuleNote(built.summary);
  };

  const handleCopyPackingList = async () => {
    if (!activeTrip || !checklist) return;
    const formatted = formatPackingListForClipboard(activeTrip, checklist);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(formatted);
      } else {
        const ta = document.createElement('textarea');
        ta.value = formatted;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopiedList(true);
      window.setTimeout(() => setCopiedList(false), 2200);
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTrip || !customLabel.trim()) return;
    addTripCustomItem(activeTrip.id, customLabel, customQty, customCategory);
    setCustomLabel('');
    setCustomQty(1);
  };

  return (
    <div className="space-y-5">
      {/* Top Bar: Back + Multi-Trip Switcher */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#DFDDD5] bg-white p-4 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToBuilder}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DCDAD1] bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-[#1A1A19] transition hover:border-[#1A1A19] hover:bg-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Sandbox</span>
            </button>
            <div>
              <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#7A7770]">
                <Luggage className="h-3.5 w-3.5" />
                <span>Pack-Light Capsule Planner</span>
              </div>
              <h2 className="font-serif text-xl text-[#1A1A19] sm:text-2xl">
                Trip Packing Planner
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onOpenPackingGuide && (
              <button
                type="button"
                onClick={onOpenPackingGuide}
                className="inline-flex items-center gap-1 rounded-full border border-[#C9D8C5] bg-[#F3F8F2] px-3 py-1.5 text-xs font-medium text-[#28472D] transition hover:border-[#28472D] hover:bg-[#E9EFE7]"
              >
                <span>Packing &amp; Suit Folding Guide</span>
                <ArrowUpRight className="h-3 w-3" />
              </button>
            )}
            {onOpenLaundryGuide && (
              <button
                type="button"
                onClick={onOpenLaundryGuide}
                className="inline-flex items-center gap-1 rounded-full border border-[#DCDAD1] bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-[#464540] transition hover:border-[#1A1A19] hover:text-[#1A1A19]"
              >
                <span>Laundry &amp; Care Guide</span>
                <ArrowUpRight className="h-3 w-3" />
              </button>
            )}
            <button
              type="button"
              onClick={() => handleCreateTrip()}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1A1A19] px-3.5 py-1.5 text-xs font-medium text-[#F5F4F0] transition hover:bg-[#333330]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New Trip</span>
            </button>
          </div>
        </div>

        {/* Saved Trips Pill Switcher */}
        {trips.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 border-t border-[#ECEAE4] pt-3">
            <span className="mr-1 font-mono text-[9.5px] uppercase tracking-[0.1em] text-[#7A7770]">
              Saved Trips ({trips.length}):
            </span>
            {trips.map((t) => {
              const active = activeTrip?.id === t.id;
              return (
                <div key={t.id} className="inline-flex items-center">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTripId(t.id);
                      setCapsuleNote(null);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition ${
                      active
                        ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                        : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#464540] hover:border-[#BDB9AE] hover:bg-white'
                    }`}
                  >
                    <span className="max-w-[160px] truncate">{t.name}</span>
                    <span
                      className={`font-mono text-[10px] ${
                        active ? 'text-[#C8C5BC]' : 'text-[#8A8780]'
                      }`}
                    >
                      {t.days}d
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Empty State with 3 One-Click Starter Templates */}
      {!activeTrip || !checklist ? (
        <div className="rounded-2xl border border-dashed border-[#D8D5CC] bg-white p-8 text-center">
          <Luggage className="mx-auto h-8 w-8 text-[#7A7770]" />
          <h3 className="mt-3 font-serif text-2xl text-[#1A1A19]">
            Plan a capsule trip and pack lighter.
          </h3>
          <p className="mx-auto mt-1.5 max-w-lg text-xs leading-relaxed text-[#5E5C56]">
            Build day-by-day outfits from your Saved Outfits, My Closet, or our Auto-Build Capsule
            generator—and get a deduplicated packing checklist with reuse badges.
          </p>
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {QUICK_TRIP_TEMPLATES.map((tpl) => (
              <button
                key={tpl.name}
                type="button"
                onClick={() => handleCreateTrip(tpl)}
                className="rounded-xl border border-[#DFDDD5] bg-[#FAF9F6] p-4 text-left transition hover:border-[#1A1A19] hover:bg-white"
              >
                <div className="text-sm font-semibold text-[#1A1A19]">{tpl.name}</div>
                <div className="mt-1 text-xs text-[#66645E]">{tpl.note}</div>
                <div className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-medium text-[#28472D]">
                  <span>Start Trip</span>
                  <ArrowUpRight className="h-3 w-3" />
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <>
          {/* Trip Setup Header Card */}
          <div className="rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)]">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              {/* Trip Name + Days */}
              <div className="space-y-3 lg:col-span-5">
                <div>
                  <label
                    htmlFor="msb-trip-name"
                    className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]"
                  >
                    Trip Name
                  </label>
                  <input
                    id="msb-trip-name"
                    type="text"
                    value={activeTrip.name}
                    onChange={(e) =>
                      updateTripPlan(activeTrip.id, (cur) => ({
                        ...cur,
                        name: e.target.value,
                      }))
                    }
                    placeholder="e.g., Weekend in NYC, Fall Business Trip"
                    className="mt-1 w-full rounded-xl border border-[#DCDAD1] bg-[#FAF9F6] px-3 py-2 text-sm font-semibold text-[#1A1A19] outline-none transition focus:border-[#1A1A19] focus:bg-white"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
                      Trip Length (1–14 Days)
                    </span>
                    <div className="flex gap-1">
                      {[3, 5, 7, 10].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() =>
                            updateTripPlan(activeTrip.id, (cur) => ({
                              ...cur,
                              days: preset,
                            }))
                          }
                          className={`rounded-md px-2 py-0.5 font-mono text-[10px] transition ${
                            activeTrip.days === preset
                              ? 'bg-[#1A1A19] text-[#F5F4F0]'
                              : 'bg-[#ECEAE4] text-[#5E5C56] hover:text-[#1A1A19]'
                          }`}
                        >
                          {preset}d
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="mt-1.5 flex items-center gap-2">
                    <button
                      type="button"
                      aria-label="Decrease trip days"
                      onClick={() =>
                        updateTripPlan(activeTrip.id, (cur) => ({
                          ...cur,
                          days: Math.max(1, cur.days - 1),
                        }))
                      }
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#DCDAD1] bg-[#FAF9F6] text-[#1A1A19] transition hover:border-[#1A1A19]"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="min-w-[82px] text-center font-mono text-sm font-semibold text-[#1A1A19]">
                      {activeTrip.days} {activeTrip.days === 1 ? 'Day' : 'Days'}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase trip days"
                      onClick={() =>
                        updateTripPlan(activeTrip.id, (cur) => ({
                          ...cur,
                          days: Math.min(14, cur.days + 1),
                        }))
                      }
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#DCDAD1] bg-[#FAF9F6] text-[#1A1A19] transition hover:border-[#1A1A19]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Weather + Planned Vibes */}
              <div className="space-y-3 lg:col-span-7">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
                      Expected Weather
                    </span>
                    <span className="text-[11px] text-[#66645E]">
                      {
                        TRIP_WEATHER_OPTIONS.find((w) => w.id === activeTrip.weather)
                          ?.tempHint
                      }
                    </span>
                  </div>
                  <div className="mt-1.5 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                    {TRIP_WEATHER_OPTIONS.map((w) => {
                      const active = activeTrip.weather === w.id;
                      return (
                        <button
                          key={w.id}
                          type="button"
                          onClick={() =>
                            updateTripPlan(activeTrip.id, (cur) => ({
                              ...cur,
                              weather: w.id,
                            }))
                          }
                          className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                            active
                              ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                              : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#464540] hover:border-[#BDB9AE] hover:bg-white'
                          }`}
                        >
                          {w.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
                    Planned Vibes (Select All That Apply)
                  </span>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {TRIP_VIBE_OPTIONS.map((v) => {
                      const active = activeTrip.vibes.includes(v.id);
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => handleToggleVibe(v.id)}
                          className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                            active
                              ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                              : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#464540] hover:border-[#BDB9AE] hover:bg-white'
                          }`}
                        >
                          {v.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Auto-Build Capsule Action Bar */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#ECEAE4] pt-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleAutoBuildCapsule}
                  className="inline-flex items-center gap-2 rounded-full bg-[#1A1A19] px-4 py-2 text-xs font-medium text-[#F5F4F0] transition hover:bg-[#333330]"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Auto-Build Capsule Trip</span>
                </button>
                <span className="text-[11px] text-[#66645E]">
                  Intentionally reuses 1–2 jackets, 2–3 bottoms &amp; 2 pairs of shoes to pack light
                  {closetItems.length > 0 ? ` · scans ${closetItems.length} My Closet items` : ''}.
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  const nextOther = trips.find((t) => t.id !== activeTrip.id);
                  deleteTripPlan(activeTrip.id);
                  setSelectedTripId(nextOther?.id ?? null);
                  setCapsuleNote(null);
                }}
                className="inline-flex items-center gap-1 rounded-full border border-[#E8CDD0] bg-[#FCF7F7] px-3 py-1.5 text-[11px] font-medium text-[#7D2B32] transition hover:border-[#A13B43]"
              >
                <Trash2 className="h-3 w-3" />
                <span>Delete Trip</span>
              </button>
            </div>

            {capsuleNote && (
              <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-[#C9D8C5] bg-[#F3F8F2] px-3.5 py-2 text-xs text-[#28472D]">
                <span>{capsuleNote}</span>
                <button
                  type="button"
                  onClick={() => setCapsuleNote(null)}
                  className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#4C6650] hover:text-[#1A1A19]"
                >
                  Dismiss
                </button>
              </div>
            )}
          </div>

          {/* 2-Column Main Planner Grid: Day-by-Day Schedule (Left) + Smart Checklist (Right) */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* LEFT (7 cols): Day-by-Day Outfit Schedule */}
            <div className="space-y-3.5 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7A7770]">
                    Day-by-Day Outfit Schedule
                  </span>
                  <h3 className="font-serif text-xl text-[#1A1A19]">
                    {activeTrip.days}-Day Itinerary
                  </h3>
                </div>
                {savedOutfits.length > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#E6E4DD] bg-white px-2.5 py-1 text-[11px] text-[#5E5C56]">
                    <Bookmark className="h-3 w-3" />
                    <span>{savedOutfits.length} Saved Outfits ready to assign</span>
                  </span>
                )}
              </div>

              <div className="space-y-3">
                {activeTrip.dayPlans.map((day) => (
                  <div
                    key={day.dayNumber}
                    className="rounded-2xl border border-[#DFDDD5] bg-white p-4 shadow-[0_1px_2px_rgba(26,26,25,0.02)]"
                  >
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-[#1A1A19] px-2 py-0.5 font-mono text-[10.5px] font-semibold text-[#F5F4F0]">
                          Day {day.dayNumber}
                        </span>
                        <span className="text-xs text-[#66645E]">
                          {day.morning && day.eveningEnabled && day.evening
                            ? 'Daytime + Evening planned'
                            : day.morning
                            ? 'Daytime planned'
                            : 'Ready to assign'}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleTripDayEvening(activeTrip.id, day.dayNumber)}
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                          day.eveningEnabled
                            ? 'border-[#1A1A19] bg-[#FAF9F6] text-[#1A1A19]'
                            : 'border-[#E2E0D8] bg-white text-[#66645E] hover:border-[#1A1A19] hover:text-[#1A1A19]'
                        }`}
                      >
                        <Moon className="h-3 w-3" />
                        <span>
                          {day.eveningEnabled ? 'Hide Evening Slot' : '+ Evening Slot'}
                        </span>
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      <DaySlotCard
                        periodLabel="Morning / Daytime"
                        icon="day"
                        assignment={day.morning}
                        savedOutfits={savedOutfits}
                        onUseSandbox={() =>
                          setTripDaySlot(activeTrip.id, day.dayNumber, 'morning', {
                            label: suggestOutfitName(currentOutfit),
                            outfit: currentOutfit,
                            source: 'sandbox',
                          })
                        }
                        onSelectSaved={(saved) =>
                          setTripDaySlot(activeTrip.id, day.dayNumber, 'morning', {
                            label: saved.name,
                            outfit: saved.outfit,
                            source: 'saved',
                            savedOutfitId: saved.id,
                          })
                        }
                        onOpenInSandbox={() => {
                          if (day.morning) {
                            onLoadOutfitInSandbox(
                              day.morning.outfit,
                              `${activeTrip.name} — Day ${day.dayNumber}`
                            );
                          }
                        }}
                        onClear={() =>
                          setTripDaySlot(activeTrip.id, day.dayNumber, 'morning', null)
                        }
                      />

                      {day.eveningEnabled && (
                        <DaySlotCard
                          periodLabel="Evening / Dinner"
                          icon="evening"
                          assignment={day.evening}
                          savedOutfits={savedOutfits}
                          onUseSandbox={() =>
                            setTripDaySlot(activeTrip.id, day.dayNumber, 'evening', {
                              label: suggestOutfitName(currentOutfit),
                              outfit: currentOutfit,
                              source: 'sandbox',
                            })
                          }
                          onSelectSaved={(saved) =>
                            setTripDaySlot(activeTrip.id, day.dayNumber, 'evening', {
                              label: saved.name,
                              outfit: saved.outfit,
                              source: 'saved',
                              savedOutfitId: saved.id,
                            })
                          }
                          onOpenInSandbox={() => {
                            if (day.evening) {
                              onLoadOutfitInSandbox(
                                day.evening.outfit,
                                `${activeTrip.name} — Day ${day.dayNumber} Evening`
                              );
                            }
                          }}
                          onClear={() =>
                            setTripDaySlot(activeTrip.id, day.dayNumber, 'evening', null)
                          }
                        />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* RIGHT (5 cols): Smart Deduplicated Packing Checklist */}
            <div className="lg:col-span-5">
              <div className="sticky top-24 space-y-4 rounded-2xl border border-[#DFDDD5] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)]">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7A7770]">
                      Auto-Deduplicated Checklist
                    </span>
                    <h3 className="font-serif text-xl text-[#1A1A19]">
                      Packing List
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopyPackingList}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                      copiedList
                        ? 'border-[#C9D8C5] bg-[#E9EFE7] text-[#28472D]'
                        : 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0] hover:bg-[#333330]'
                    }`}
                  >
                    {copiedList ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>{copiedList ? 'Copied!' : 'Copy Packing List'}</span>
                  </button>
                </div>

                {/* Live Packing Progress Bar & Pack-Light Metrics */}
                <div className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#1A1A19]">
                      {checklist.packedCount} / {checklist.totalCount} packed
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-[#28472D]">
                      {checklist.percentPacked}%
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E6E4DD]">
                    <div
                      className="h-full rounded-full bg-[#3D6143] transition-all duration-300"
                      style={{ width: `${checklist.percentPacked}%` }}
                    />
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] text-[#66645E]">
                    <span>{checklist.totalPlannedOutfits} planned outfits</span>
                    <span>•</span>
                    <span>{checklist.uniqueGarmentCount} unique garments</span>
                    {checklist.reusedItemCount > 0 && (
                      <>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1 font-semibold text-[#28472D]">
                          <Repeat className="h-2.5 w-2.5" />
                          {checklist.reusedItemCount} reused anchors
                        </span>
                      </>
                    )}
                  </div>

                  {onOpenPackingGuide && (
                    <button
                      type="button"
                      onClick={onOpenPackingGuide}
                      className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-medium text-[#28472D] transition hover:text-[#1A1A19]"
                    >
                      <span>Packing &amp; Suit Folding Guide →</span>
                    </button>
                  )}
                </div>

                {/* Grouped Checklist Categories */}
                <div className="max-h-[520px] space-y-4 overflow-y-auto pr-1">
                  {PACKING_CATEGORY_META.map((cat) => {
                    const items = checklist.itemsByCategory[cat.id];
                    if (items.length === 0) return null;
                    return (
                      <div key={cat.id} className="space-y-1.5">
                        <div className="flex items-center justify-between border-b border-[#ECEAE4] pb-1">
                          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.11em] text-[#7A7770]">
                            {cat.label}
                          </span>
                          <span className="font-mono text-[10px] text-[#8A8780]">
                            {items.length}
                          </span>
                        </div>

                        <div className="space-y-1">
                          {items.map((item) => {
                            const checked = activeTrip.checkedItemIds.includes(item.key);
                            return (
                              <div
                                key={item.key}
                                className={`flex items-start gap-2.5 rounded-lg border px-2.5 py-2 transition ${
                                  checked
                                    ? 'border-[#E6E4DD] bg-[#FAF9F6] opacity-70'
                                    : 'border-[#ECEAE4] bg-white hover:border-[#CFCBC1]'
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() =>
                                    toggleTripItemPacked(activeTrip.id, item.key)
                                  }
                                  aria-label={`Mark ${item.label} as packed`}
                                  className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[#1A1A19]"
                                />

                                <div className="min-w-0 flex-1">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    {item.swatchHex && (
                                      <span
                                        className="h-3 w-3 shrink-0 rounded-full border border-black/15"
                                        style={{ backgroundColor: item.swatchHex }}
                                      />
                                    )}
                                    <span
                                      className={`text-xs font-medium ${
                                        checked
                                          ? 'text-[#7A7770] line-through'
                                          : 'text-[#1A1A19]'
                                      }`}
                                    >
                                      {item.label}
                                    </span>

                                    {item.quantity > 1 && (
                                      <span className="rounded-md bg-[#ECEAE4] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#1A1A19]">
                                        ×{item.quantity}
                                      </span>
                                    )}

                                    {item.wearCount >= 2 && (
                                      <span className="inline-flex items-center gap-0.5 rounded-full border border-[#C9D8C5] bg-[#E9EFE7] px-2 py-0.5 font-mono text-[9.5px] font-semibold text-[#28472D]">
                                        worn {item.wearCount}x
                                      </span>
                                    )}
                                  </div>

                                  {item.sublabel && (
                                    <div className="mt-0.5 text-[11px] text-[#6E6B64]">
                                      {item.sublabel}
                                    </div>
                                  )}
                                </div>

                                {item.isCustom && item.customId && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      removeTripCustomItem(activeTrip.id, item.customId!)
                                    }
                                    aria-label={`Remove custom item ${item.label}`}
                                    className="rounded p-1 text-[#8A8780] hover:bg-[#ECEAE4] hover:text-[#A13B43]"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Add Custom Packing Item Form */}
                <form
                  onSubmit={handleAddCustom}
                  className="space-y-2 border-t border-[#ECEAE4] pt-3.5"
                >
                  <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
                    Add Custom Item
                  </span>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={customLabel}
                      onChange={(e) => setCustomLabel(e.target.value)}
                      placeholder="e.g., Passport, Chargers, Swim Trunks"
                      className="min-w-0 flex-1 rounded-lg border border-[#DCDAD1] bg-[#FAF9F6] px-2.5 py-1.5 text-xs text-[#1A1A19] outline-none focus:border-[#1A1A19] focus:bg-white"
                    />
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={customQty}
                      onChange={(e) =>
                        setCustomQty(Math.max(1, Math.min(20, Number(e.target.value) || 1)))
                      }
                      aria-label="Custom item quantity"
                      className="w-14 rounded-lg border border-[#DCDAD1] bg-[#FAF9F6] px-2 py-1.5 text-center font-mono text-xs text-[#1A1A19] outline-none focus:border-[#1A1A19] focus:bg-white"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <select
                      value={customCategory}
                      onChange={(e) =>
                        setCustomCategory(e.target.value as PackingCategory)
                      }
                      aria-label="Custom item category"
                      className="rounded-lg border border-[#DCDAD1] bg-[#FAF9F6] px-2.5 py-1.5 text-xs text-[#464540] outline-none focus:border-[#1A1A19]"
                    >
                      {PACKING_CATEGORY_META.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.label}
                        </option>
                      ))}
                    </select>

                    <button
                      type="submit"
                      disabled={!customLabel.trim()}
                      className="inline-flex items-center gap-1 rounded-full bg-[#1A1A19] px-3.5 py-1.5 text-xs font-medium text-[#F5F4F0] transition hover:bg-[#333330] disabled:opacity-40"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

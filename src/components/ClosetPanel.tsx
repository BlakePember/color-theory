import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Camera,
  CheckCircle2,
  Compass,
  ExternalLink,
  PackagePlus,
  Plus,
  Shirt,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  FabricType,
  GARMENT_COLORS,
  GarmentFitType,
  GarmentPatternType,
  OutfitState,
  getColor,
} from '../data/colors';
import {
  BELT_STYLES,
  HAT_TYPES,
  NECKWEAR_PATTERNS,
  NECKWEAR_TYPES,
  NeckwearPatternType,
} from '../data/accessories';
import {
  BASE_GARMENT_TYPES,
  BOTTOMS_GARMENT_TYPES,
  MID_GARMENT_TYPES,
  OUTER_GARMENT_TYPES,
  SHOES_GARMENT_TYPES,
} from '../data/garments';
import {
  GARMENT_FABRICS,
  GARMENT_FITS,
  getFabricMeta,
  getFitMeta,
} from '../data/fitsAndFabrics';
import {
  GARMENT_PATTERNS,
  getDefaultPatternColor,
  getPatternMeta,
} from '../data/patterns';
import {
  CLOSET_SLOT_META,
  ClosetItem,
  ClosetSlot,
  addAllActiveSandboxPiecesToCloset,
  addClosetItem,
  deleteClosetItem,
  getClosetGarmentLabel,
  loadStarterCapsuleCloset,
  suggestClosetNickname,
} from '../data/closet';
import { ColorSwatchPicker } from './ColorSwatchPicker';
import {
  GapRecommendation,
  analyzeClosetGaps,
} from '../engine/closetGapAnalyzer';

interface ClosetPanelProps {
  items: ClosetItem[];
  currentOutfit: OutfitState;
  onWearItem: (item: ClosetItem) => void;
  onPreviewGapItem?: (rec: GapRecommendation) => void;
  onBuildFromCloset: () => void;
  onBackToBuilder: () => void;
  onOpenImportPiece?: () => void;
}

function getTypeOptionsForSlot(slot: ClosetSlot): { id: string; label: string }[] {
  switch (slot) {
    case 'jacket':
      return OUTER_GARMENT_TYPES.filter((o) => o.id !== 'none');
    case 'midLayer':
      return MID_GARMENT_TYPES.filter((m) => m.id !== 'none');
    case 'top':
      return BASE_GARMENT_TYPES;
    case 'bottoms':
      return BOTTOMS_GARMENT_TYPES;
    case 'shoes':
      return SHOES_GARMENT_TYPES;
    case 'belt':
      return BELT_STYLES.filter((b) => b.id !== 'none');
    case 'neckwear':
      return NECKWEAR_TYPES.filter((n) => n.id !== 'none');
    case 'headwear':
      return HAT_TYPES.filter((h) => h.id !== 'none');
  }
}

export function ClosetPanel({
  items,
  currentOutfit,
  onWearItem,
  onPreviewGapItem,
  onBuildFromCloset,
  onBackToBuilder,
  onOpenImportPiece,
}: ClosetPanelProps) {
  const [activeSubTab, setActiveSubTab] = useState<'pieces' | 'gaps'>('pieces');
  const [slotFilter, setSlotFilter] = useState<ClosetSlot | 'all'>('all');
  const [showAddForm, setShowAddForm] = useState(false);

  const gapReport = useMemo(() => analyzeClosetGaps(items), [items]);

  // Add piece form state
  const [formSlot, setFormSlot] = useState<ClosetSlot>('top');
  const [formType, setFormType] = useState<string>('oxford');
  const [formColor, setFormColor] = useState<string>('white');
  const [formPattern, setFormPattern] = useState<string>('solid');
  const [formFit, setFormFit] = useState<GarmentFitType>('regular');
  const [formFabric, setFormFabric] = useState<FabricType>('cotton');
  const [formNickname, setFormNickname] = useState<string>('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const handleSlotChange = (next: ClosetSlot) => {
    setFormSlot(next);
    const opts = getTypeOptionsForSlot(next);
    setFormType(opts[0]?.id ?? '');
    setFormPattern('solid');
    if (next === 'shoes' || next === 'belt') setFormFabric('smooth-leather');
    else if (next === 'midLayer') setFormFabric('knit');
    else if (next === 'jacket') setFormFabric('wool-tweed');
    else setFormFabric('cotton');
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const isNeck = formSlot === 'neckwear';
    const supportsPat =
      formSlot === 'jacket' ||
      formSlot === 'midLayer' ||
      formSlot === 'top' ||
      formSlot === 'bottoms' ||
      isNeck;
    const patColor =
      supportsPat && formPattern !== 'solid'
        ? getDefaultPatternColor(
            formColor,
            (isNeck ? 'vertical-stripes' : formPattern) as GarmentPatternType
          )
        : undefined;

    const res = addClosetItem({
      slot: formSlot,
      garmentType: formType,
      color: formColor,
      pattern: supportsPat ? (formPattern as GarmentPatternType | NeckwearPatternType) : undefined,
      patternColor: patColor,
      fit:
        formSlot === 'jacket' ||
        formSlot === 'midLayer' ||
        formSlot === 'top' ||
        formSlot === 'bottoms'
          ? formFit
          : undefined,
      fabric: formSlot !== 'neckwear' && formSlot !== 'headwear' ? formFabric : undefined,
      nickname: formNickname.trim() || undefined,
    });

    setStatusMsg(
      res.alreadyExisted
        ? `"${res.item.nickname}" is already in your closet.`
        : `Added "${res.item.nickname}" to My Closet.`
    );
    setFormNickname('');
    setShowAddForm(false);
  };

  const filteredItems = useMemo(() => {
    if (slotFilter === 'all') return items;
    return items.filter((i) => i.slot === slotFilter);
  }, [items, slotFilter]);

  const coreCounts = useMemo(
    () => ({
      tops: items.filter((i) => i.slot === 'top').length,
      bottoms: items.filter((i) => i.slot === 'bottoms').length,
      shoes: items.filter((i) => i.slot === 'shoes').length,
    }),
    [items]
  );
  const canBuild =
    coreCounts.tops > 0 && coreCounts.bottoms > 0 && coreCounts.shoes > 0;

  const typeOptions = getTypeOptionsForSlot(formSlot);
  const slotSupportsFit =
    formSlot === 'jacket' ||
    formSlot === 'midLayer' ||
    formSlot === 'top' ||
    formSlot === 'bottoms';
  const slotSupportsPattern =
    slotSupportsFit || formSlot === 'neckwear';
  const slotSupportsFabric =
    formSlot !== 'neckwear' && formSlot !== 'headwear';

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E2E0D8] bg-white px-5 py-4 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:flex-row sm:items-center">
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
            <h2 className="font-serif text-xl leading-none text-[#1A1A19]">
              My Closet
            </h2>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
              {items.length} owned {items.length === 1 ? 'piece' : 'pieces'} ·{' '}
              {coreCounts.tops} tops · {coreCounts.bottoms} bottoms · {coreCounts.shoes} shoes
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onBuildFromCloset}
            disabled={!canBuild}
            title={
              canBuild
                ? 'Generate analyzer-approved fits using only your closet pieces'
                : 'Add at least 1 Top, 1 Bottoms, and 1 Shoes first'
            }
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition ${
              canBuild
                ? 'bg-[#1A1A19] text-[#F5F4F0] hover:bg-[#333330]'
                : 'cursor-not-allowed bg-[#E5E3DC] text-[#8A8780]'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Build from My Closet</span>
          </button>

          {onOpenImportPiece && (
            <button
              type="button"
              onClick={onOpenImportPiece}
              title="Scan a clothing photo, paste a screenshot, or import a retailer link"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#1A1A19] bg-[#FAF9F6] px-3.5 py-2 text-xs font-medium text-[#1A1A19] transition hover:bg-[#1A1A19] hover:text-[#F5F4F0]"
            >
              <Camera className="h-3.5 w-3.5" />
              <span>Import Piece</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setActiveSubTab('pieces');
              setShowAddForm((v) => !v);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D8D5CC] bg-white px-3.5 py-2 text-xs font-medium text-[#1A1A19] transition hover:border-[#1A1A19]"
          >
            {showAddForm ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
            <span>{showAddForm ? 'Close Form' : 'Log Piece'}</span>
          </button>
        </div>
      </div>

      {/* Sub-Tab Switcher: My Pieces vs. Gap Analyzer */}
      <div
        role="tablist"
        aria-label="My Closet views"
        className="grid grid-cols-2 gap-1.5 rounded-2xl border border-[#E2E0D8] bg-[#FAF9F6] p-1.5 sm:inline-grid sm:w-auto sm:min-w-[360px]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeSubTab === 'pieces'}
          onClick={() => setActiveSubTab('pieces')}
          className={`flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-medium transition ${
            activeSubTab === 'pieces'
              ? 'bg-[#1A1A19] text-[#F5F4F0] shadow-xs'
              : 'text-[#5E5C56] hover:bg-white/80 hover:text-[#1A1A19]'
          }`}
        >
          <Shirt className="h-3.5 w-3.5 shrink-0" />
          <span>My Pieces</span>
          <span
            className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] leading-none ${
              activeSubTab === 'pieces'
                ? 'bg-white/20 text-[#F5F4F0]'
                : 'bg-[#ECEAE3] text-[#5E5C56]'
            }`}
          >
            {items.length}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeSubTab === 'gaps'}
          onClick={() => {
            setActiveSubTab('gaps');
            setShowAddForm(false);
          }}
          className={`flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-medium transition ${
            activeSubTab === 'gaps'
              ? 'bg-[#1A1A19] text-[#F5F4F0] shadow-xs'
              : 'text-[#5E5C56] hover:bg-white/80 hover:text-[#1A1A19]'
          }`}
        >
          <Compass className="h-3.5 w-3.5 shrink-0" />
          <span>Gap Analyzer</span>
          <span
            className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] leading-none ${
              activeSubTab === 'gaps'
                ? 'bg-white/20 text-[#F5F4F0]'
                : gapReport.recommendations.length > 0
                ? 'bg-[#EFE8DB] text-[#6B4A1E]'
                : 'bg-[#E6EFE7] text-[#2F4D34]'
            }`}
          >
            {gapReport.recommendations.length > 0
              ? `${gapReport.recommendations.length} picks`
              : '100%'}
          </span>
        </button>
      </div>

      {statusMsg && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-[#DFDDD5] bg-white px-4 py-2.5 text-xs text-[#2F4D34]">
          <span>{statusMsg}</span>
          <button
            type="button"
            onClick={() => setStatusMsg(null)}
            className="font-mono text-[10px] uppercase text-[#7A7770] hover:text-[#1A1A19]"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* GAP ANALYZER VIEW */}
      {activeSubTab === 'gaps' && (
        <div className="space-y-4" data-testid="closet-gap-analyzer">
          {/* Wardrobe Coverage Summary */}
          <div className="rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)]">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7A7770]">
                  Closet Gap Analyzer · What Should I Buy Next?
                </p>
                <h3 className="mt-1 font-serif text-2xl leading-tight text-[#1A1A19]">
                  {gapReport.summaryHeadline}
                </h3>
                <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-[#5E5C56]">
                  {gapReport.summaryNote}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-3 rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] px-4 py-2.5">
                <div>
                  <div className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#7A7770]">
                    Capsule Coverage
                  </div>
                  <div className="mt-0.5 font-serif text-2xl leading-none text-[#1A1A19]">
                    {gapReport.foundationScore}%
                  </div>
                </div>
                <div className="h-9 w-1.5 overflow-hidden rounded-full bg-[#E5E3DC]">
                  <div
                    className="w-full rounded-full bg-[#2F4D34] transition-all"
                    style={{
                      height: `${Math.max(8, gapReport.foundationScore)}%`,
                      marginTop: `${100 - Math.max(8, gapReport.foundationScore)}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* 5 Core Category Coverage Strip */}
            <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[#ECEAE4] pt-4 sm:grid-cols-5">
              {gapReport.categories.map((cat) => {
                const statusBadge =
                  cat.status === 'solid'
                    ? 'bg-[#EEF5EF] text-[#2F4D34] border-[#C9DEC9]'
                    : cat.status === 'starter'
                    ? 'bg-[#FBF6EA] text-[#7A541F] border-[#E7D8B6]'
                    : 'bg-[#FCF4F4] text-[#9B363E] border-[#E8C5C8]';
                const statusText =
                  cat.status === 'solid'
                    ? 'Solid'
                    : cat.status === 'starter'
                    ? 'Starter'
                    : 'Missing';

                return (
                  <div
                    key={cat.slot}
                    className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] px-3 py-2.5"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#5E5C56]">
                        {cat.label}
                      </span>
                      <span
                        className={`rounded-full border px-1.5 py-0.5 font-mono text-[9px] font-medium uppercase ${statusBadge}`}
                      >
                        {statusText}
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-baseline justify-between">
                      <span className="text-sm font-semibold text-[#1A1A19]">
                        {cat.count}{' '}
                        <span className="text-[11px] font-normal text-[#7A7770]">
                          / {cat.targetCount}+ core
                        </span>
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recommendations Grid or Complete Celebration */}
          {gapReport.recommendations.length === 0 ? (
            <div className="rounded-2xl border border-[#C9DEC9] bg-[#F4F9F5] p-6 text-center">
              <CheckCircle2 className="mx-auto h-7 w-7 text-[#2F4D34]" />
              <h4 className="mt-2 font-serif text-xl text-[#1A1A19]">
                Your core wardrobe blueprint is complete
              </h4>
              <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#4C5C4E]">
                You cover every essential menswear category—outerwear, tops, knit mid-layers,
                versatile bottoms, and casual-to-smart footwear. Try{' '}
                <strong className="font-semibold text-[#1A1A19]">Build from My Closet</strong> to
                test fresh combinations.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
              {gapReport.recommendations.map((rec, idx) => {
                const col = getColor(rec.previewItem.color);
                const priorityStyle =
                  rec.priorityBadge === 'Essential Gap'
                    ? 'border-[#E6C5C7] bg-[#FCF4F4] text-[#9B363E]'
                    : rec.priorityBadge === 'High Leverage'
                    ? 'border-[#DCD5C0] bg-[#FAF5E8] text-[#7A541F]'
                    : 'border-[#D4DFD5] bg-[#F2F7F3] text-[#2F4D34]';

                const handlePreview = () => {
                  if (onPreviewGapItem) {
                    onPreviewGapItem(rec);
                  } else {
                    onWearItem({
                      ...rec.previewItem,
                      id: `gap-preview-${rec.id}`,
                      createdAt: Date.now(),
                    });
                  }
                };

                const handleLogOwned = () => {
                  const res = addClosetItem(rec.previewItem);
                  setStatusMsg(
                    res.alreadyExisted
                      ? `"${res.item.nickname}" is already in My Closet.`
                      : `Marked "${res.item.nickname}" as owned in My Closet.`
                  );
                };

                return (
                  <div
                    key={rec.id}
                    data-gap-recommendation={rec.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E2E0D8] bg-white p-4 shadow-[0_1px_2px_rgba(26,26,25,0.03)] transition hover:border-[#BDB9AE]"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span
                            className="h-11 w-11 shrink-0 rounded-xl border border-black/15 shadow-inner"
                            style={{ backgroundColor: col.hex }}
                            title={`${col.name} (${col.hex})`}
                          />
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em] text-[#7A7770]">
                                #{idx + 1} · {rec.categoryLabel}
                              </span>
                              <span
                                className={`rounded-full border px-2 py-0.5 font-mono text-[9px] font-medium uppercase tracking-[0.06em] ${priorityStyle}`}
                              >
                                {rec.priorityBadge}
                              </span>
                            </div>
                            <h4 className="mt-0.5 text-sm font-semibold text-[#1A1A19]">
                              {rec.title}
                            </h4>
                            <p className="text-[11px] text-[#7A7770]">{rec.subtitle}</p>
                          </div>
                        </div>
                      </div>

                      <div className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] px-3 py-2.5 text-xs leading-relaxed text-[#4C4A45]">
                        <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-[#1A1A19]">
                          Why it matters:{' '}
                        </span>
                        {rec.whyItMatters}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#ECEAE4] pt-3">
                      <button
                        type="button"
                        onClick={handleLogOwned}
                        className="inline-flex items-center gap-1 rounded-full border border-[#DCDAD1] bg-white px-3 py-1.5 text-[11px] font-medium text-[#5E5C56] transition hover:border-[#1A1A19] hover:text-[#1A1A19]"
                      >
                        <Plus className="h-3 w-3" />
                        <span>Already Own</span>
                      </button>

                      <button
                        type="button"
                        onClick={handlePreview}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#1A1A19] px-3.5 py-1.5 text-[11px] font-medium text-[#F5F4F0] transition hover:bg-[#333330]"
                      >
                        <span>Preview in Sandbox</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* MY PIECES VIEW */}
      {activeSubTab === 'pieces' && (
        <>
          {/* Inline Log New Piece Form */}
          {showAddForm && (
        <form
          onSubmit={handleAddSubmit}
          className="space-y-4 rounded-2xl border border-[#1A1A19] bg-white p-5 shadow-[0_4px_16px_rgba(26,26,25,0.06)]"
        >
          <div className="flex items-center justify-between border-b border-[#ECEAE4] pb-3">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7A7770]">
                Log Wardrobe Piece
              </p>
              <h3 className="mt-0.5 font-serif text-xl text-[#1A1A19]">
                Add an item you actually own
              </h3>
            </div>
            <button
              type="button"
              onClick={() => {
                const added = addAllActiveSandboxPiecesToCloset(currentOutfit);
                setStatusMsg(
                  added > 0
                    ? `Imported ${added} active Sandbox ${added === 1 ? 'piece' : 'pieces'} into My Closet.`
                    : 'All active Sandbox pieces are already in My Closet.'
                );
                setShowAddForm(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DCDAD1] bg-[#FAF9F6] px-3 py-1.5 text-[11px] font-medium text-[#1A1A19] hover:border-[#1A1A19]"
            >
              <PackagePlus className="h-3.5 w-3.5" />
              <span>Import Current Sandbox Fit</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Slot + Garment Style + Nickname */}
            <div className="space-y-3">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
                  Category Slot
                </span>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {CLOSET_SLOT_META.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => handleSlotChange(s.id)}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                        formSlot === s.id
                          ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                          : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#57554F] hover:border-[#BDB9AE]'
                      }`}
                    >
                      {s.shortLabel}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="closet-garment-type"
                  className="block font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]"
                >
                  Garment Type
                </label>
                <select
                  id="closet-garment-type"
                  value={formType}
                  onChange={(e) => setFormType(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#D8D5CC] bg-[#FAF9F6] px-3 py-2 text-xs font-medium text-[#1A1A19] focus:border-[#1A1A19] focus:bg-white focus:outline-none"
                >
                  {typeOptions.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {slotSupportsFit && (
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
                    Fit
                  </span>
                  <div className="mt-1.5 flex gap-1.5">
                    {GARMENT_FITS.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setFormFit(f.id)}
                        className={`flex-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                          formFit === f.id
                            ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                            : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#57554F] hover:border-[#BDB9AE]'
                        }`}
                      >
                        {f.shortLabel}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {slotSupportsFabric && (
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
                    Fabric / Texture
                  </span>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {GARMENT_FABRICS.map((fab) => (
                      <button
                        key={fab.id}
                        type="button"
                        onClick={() => setFormFabric(fab.id)}
                        className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                          formFabric === fab.id
                            ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                            : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#57554F] hover:border-[#BDB9AE]'
                        }`}
                      >
                        {fab.shortLabel}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {slotSupportsPattern && (
                <div>
                  <label
                    htmlFor="closet-pattern"
                    className="block font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]"
                  >
                    Pattern
                  </label>
                  <select
                    id="closet-pattern"
                    value={formPattern}
                    onChange={(e) => setFormPattern(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#D8D5CC] bg-[#FAF9F6] px-3 py-2 text-xs font-medium text-[#1A1A19] focus:border-[#1A1A19] focus:bg-white focus:outline-none"
                  >
                    {(formSlot === 'neckwear' ? NECKWEAR_PATTERNS : GARMENT_PATTERNS).map(
                      (p) => (
                        <option key={p.id} value={p.id}>
                          {p.label}
                        </option>
                      )
                    )}
                  </select>
                </div>
              )}

              <div>
                <label
                  htmlFor="closet-nickname"
                  className="block font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]"
                >
                  Nickname <span className="text-[#9A968D]">(Optional)</span>
                </label>
                <input
                  id="closet-nickname"
                  type="text"
                  maxLength={40}
                  value={formNickname}
                  onChange={(e) => setFormNickname(e.target.value)}
                  placeholder={suggestClosetNickname(formSlot, formType, formColor)}
                  className="mt-1.5 w-full rounded-xl border border-[#D8D5CC] bg-[#FAF9F6] px-3 py-2 text-xs text-[#1A1A19] placeholder:text-[#9A968D] focus:border-[#1A1A19] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {/* Color Picker (Supports all curated + Custom HSL!) */}
            <div>
              <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
                Color ({GARMENT_COLORS.length} Curated + Custom HSL)
              </span>
              <ColorSwatchPicker
                selectedColorId={formColor}
                onSelect={setFormColor}
                isDenimGarment={
                  formType === 'jeans' ||
                  formType === 'denim-shorts' ||
                  formType === 'denim-jacket'
                }
                compact
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-[#ECEAE4] pt-4">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-full border border-[#DCDAD1] bg-white px-4 py-2 text-xs font-medium text-[#57554F] hover:text-[#1A1A19]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1A1A19] px-5 py-2 text-xs font-medium text-[#F5F4F0] hover:bg-[#333330]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Save to My Closet</span>
            </button>
          </div>
        </form>
      )}

      {/* Slot Filter Pills */}
      {items.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSlotFilter('all')}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
              slotFilter === 'all'
                ? 'bg-[#1A1A19] text-[#F5F4F0]'
                : 'border border-[#E2E0D8] bg-white text-[#5E5C56] hover:border-[#BDB9AE]'
            }`}
          >
            All ({items.length})
          </button>
          {CLOSET_SLOT_META.map((meta) => {
            const count = items.filter((i) => i.slot === meta.id).length;
            const active = slotFilter === meta.id;
            return (
              <button
                key={meta.id}
                type="button"
                onClick={() => setSlotFilter(meta.id)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'bg-[#1A1A19] text-[#F5F4F0]'
                    : 'border border-[#E2E0D8] bg-white text-[#5E5C56] hover:border-[#BDB9AE]'
                }`}
              >
                {meta.shortLabel}
                {count > 0 ? ` (${count})` : ''}
              </button>
            );
          })}
        </div>
      )}

      {/* Empty State or Closet Grid */}
      {items.length === 0 ? (
        <div className="blueprint-grid flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#D3D0C6] bg-white px-6 py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#DFDDD5] bg-[#FAF9F6] text-[#5E5C56]">
            <Shirt className="h-5 w-5" />
          </div>
          <h3 className="mt-4 font-serif text-2xl text-[#1A1A19]">
            Log what&apos;s hanging in your closet
          </h3>
          <p className="mt-2 max-w-md text-xs leading-relaxed text-[#66645E]">
            Add pieces you actually own—directly from any Sandbox slot or with the{' '}
            <strong className="font-semibold text-[#1A1A19]">Log Piece</strong> form—then click{' '}
            <strong className="font-semibold text-[#1A1A19]">Build from My Closet</strong> to
            generate analyzer-approved outfits using only your wardrobe.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {onOpenImportPiece && (
              <button
                type="button"
                onClick={onOpenImportPiece}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#1A1A19] px-4 py-2 text-xs font-medium text-[#F5F4F0] transition hover:bg-[#333330]"
              >
                <Camera className="h-3.5 w-3.5" />
                <span>Import Photo or Store Link</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                const count = addAllActiveSandboxPiecesToCloset(currentOutfit);
                setStatusMsg(`Imported ${count} pieces from your current Sandbox outfit.`);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#1A1A19] bg-white px-4 py-2 text-xs font-medium text-[#1A1A19] transition hover:bg-[#1A1A19] hover:text-[#F5F4F0]"
            >
              <PackagePlus className="h-3.5 w-3.5" />
              <span>Import Current Sandbox Fit</span>
            </button>
            <button
              type="button"
              onClick={() => {
                const added = loadStarterCapsuleCloset();
                setStatusMsg(`Loaded ${added} classic starter capsule pieces into My Closet.`);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D8D5CC] bg-white px-4 py-2 text-xs font-medium text-[#1A1A19] transition hover:border-[#1A1A19]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Load 12-Piece Starter Capsule</span>
            </button>
          </div>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D8D5CC] bg-white px-6 py-10 text-center">
          <p className="font-serif text-lg text-[#1A1A19]">
            No {CLOSET_SLOT_META.find((m) => m.id === slotFilter)?.label} logged yet
          </p>
          <button
            type="button"
            onClick={() => {
              if (slotFilter !== 'all') handleSlotChange(slotFilter);
              setShowAddForm(true);
            }}
            className="mt-3 rounded-full bg-[#1A1A19] px-4 py-2 text-xs font-medium text-[#F5F4F0]"
          >
            Log One Now
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => {
            const col = getColor(item.color);
            const slotMeta = CLOSET_SLOT_META.find((m) => m.id === item.slot);
            return (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#E2E0D8] bg-white p-4 shadow-[0_1px_2px_rgba(26,26,25,0.03)] transition hover:border-[#C2BFB5]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  {item.thumbnailDataUrl ? (
                    <div className="relative h-12 w-12 shrink-0">
                      <img
                        src={item.thumbnailDataUrl}
                        alt={item.nickname}
                        className="h-12 w-12 rounded-xl border border-black/15 object-cover bg-[#FAF9F6]"
                      />
                      <span
                        className="absolute -right-1 -bottom-1 h-4 w-4 rounded-full border-2 border-white ring-1 ring-black/15"
                        style={{ backgroundColor: col.hex }}
                        title={`${col.name} (${col.hex})`}
                      />
                    </div>
                  ) : (
                    <span
                      className="h-11 w-11 shrink-0 rounded-xl border border-black/15"
                      style={{ backgroundColor: col.hex }}
                      title={`${col.name} (${col.hex})`}
                    />
                  )}
                  <div className="min-w-0">
                    <div className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-[#7A7770]">
                      {slotMeta?.label} · {getClosetGarmentLabel(item.slot, item.garmentType)}
                    </div>
                    <h3 className="truncate text-sm font-semibold text-[#1A1A19]">
                      {item.nickname}
                    </h3>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[#66645E]">
                      <span>{col.shortName}</span>
                      {item.fit && <span>· {getFitMeta(item.fit).shortLabel}</span>}
                      {item.fabric && <span>· {getFabricMeta(item.fabric).shortLabel}</span>}
                      {item.pattern && item.pattern !== 'solid' && (
                        <span>
                          ·{' '}
                          {getPatternMeta(item.pattern as GarmentPatternType).shortLabel}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  {item.storeUrl && (
                    <a
                      href={item.storeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="View in Store"
                      aria-label={`View ${item.nickname} in store`}
                      className="rounded-lg border border-[#E6E4DD] bg-[#FAF9F6] p-1.5 text-[#5E5C56] transition hover:border-[#1A1A19] hover:bg-white hover:text-[#1A1A19]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => onWearItem(item)}
                    title={`Wear ${item.nickname} in Sandbox`}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#1A1A19] bg-[#FAF9F6] px-2.5 py-1.5 text-[11px] font-medium text-[#1A1A19] transition hover:bg-[#1A1A19] hover:text-[#F5F4F0]"
                  >
                    <span>Wear</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteClosetItem(item.id)}
                    aria-label={`Remove ${item.nickname} from My Closet`}
                    className="rounded-lg border border-[#E6E4DD] p-1.5 text-[#8A8780] transition hover:border-[#D9A7AB] hover:bg-[#FCF4F4] hover:text-[#9B363E]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
        </>
      )}
    </div>
  );
}

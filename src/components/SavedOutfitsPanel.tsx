import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  Check,
  Pencil,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  OutfitState,
  SLOT_LABELS,
  getColor,
  getDefaultBeltColor,
  getDefaultMidColor,
  resolveGarmentTypes,
} from '../data/colors';
import {
  getHatMeta,
  getNeckwearMeta,
  resolveAccessories,
} from '../data/accessories';
import {
  getBaseMeta,
  getBottomsMeta,
  getMidMeta,
  getOuterMeta,
  getShoesMeta,
} from '../data/garments';
import {
  OUTFIT_OCCASIONS,
  OutfitOccasion,
  SavedOutfit,
  suggestOutfitName,
  suggestOutfitOccasion,
} from '../data/savedOutfits';
import { MatchAnalysis, VerdictTone } from '../engine/matchAnalyzer';
import { OutfitSilhouette } from './OutfitSilhouette';

function verdictBadgeClass(tone: VerdictTone): string {
  switch (tone) {
    case 'great':
      return 'border-[#C9D8C5] bg-[#E9EFE7] text-[#28472D]';
    case 'good':
      return 'border-[#CBD7E1] bg-[#EDF1F4] text-[#284257]';
    case 'caution':
      return 'border-[#E7D0B1] bg-[#F8EFE2] text-[#7A4D1D]';
    case 'clash':
      return 'border-[#E4C3C6] bg-[#F6E8E8] text-[#7D2B32]';
  }
}

interface SaveOutfitModalProps {
  outfit: OutfitState;
  analysis: MatchAnalysis;
  mode?: 'new' | 'save-as-new';
  initialName?: string;
  initialOccasion?: OutfitOccasion;
  onSave: (name: string, occasion?: OutfitOccasion) => void;
  onClose: () => void;
}

export function SaveOutfitModal({
  outfit,
  analysis,
  mode = 'new',
  initialName,
  initialOccasion,
  onSave,
  onClose,
}: SaveOutfitModalProps) {
  const suggestedName = useMemo(() => suggestOutfitName(outfit), [outfit]);
  const suggestedOccasion = useMemo(() => suggestOutfitOccasion(outfit), [outfit]);

  const [name, setName] = useState(
    initialName ?? (mode === 'save-as-new' ? `${suggestedName} (Copy)` : suggestedName)
  );
  const [occasion, setOccasion] = useState<OutfitOccasion | undefined>(
    initialOccasion ?? suggestedOccasion
  );
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    }, 20);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(name.trim() || suggestedName, occasion);
  };

  const swatches = useMemo(() => collectOutfitSwatches(outfit), [outfit]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1A19]/35 px-4 py-6 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="save-outfit-dialog-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl border border-[#D8D5CC] bg-white shadow-[0_18px_50px_rgba(26,26,25,0.18)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#ECEAE4] px-5 py-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.13em] text-[#7A7770]">
              {mode === 'save-as-new' ? 'Save as New Copy' : 'Save to Wardrobe'}
            </p>
            <h2
              id="save-outfit-dialog-title"
              className="mt-0.5 font-serif text-2xl leading-tight text-[#1A1A19]"
            >
              {mode === 'save-as-new' ? 'Name this new variant' : 'Name this outfit'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close save dialog"
            className="rounded-lg p-1.5 text-[#7A7770] transition hover:bg-[#ECEAE4] hover:text-[#1A1A19]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {/* Compact Fit Snapshot Strip */}
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] px-3.5 py-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {swatches.slice(0, 6).map((sw, i) => (
                <span
                  key={`${sw.label}-${i}`}
                  title={`${sw.label}: ${sw.colorName}`}
                  className="h-5 w-5 rounded-full border border-black/15"
                  style={{ backgroundColor: sw.hex }}
                />
              ))}
            </div>
            <span
              className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${verdictBadgeClass(
                analysis.verdictTone
              )}`}
            >
              {analysis.verdict} · {analysis.score}
            </span>
          </div>

          {/* Name Input */}
          <div>
            <label
              htmlFor="saved-outfit-name"
              className="block font-mono text-[10px] uppercase tracking-[0.11em] text-[#66645E]"
            >
              Outfit Name
            </label>
            <input
              ref={inputRef}
              id="saved-outfit-name"
              type="text"
              maxLength={48}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder='e.g., "Navy Date Night", "Summer Resort"'
              className="mt-1.5 w-full rounded-xl border border-[#D8D5CC] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1A1A19] placeholder:text-[#9A968D] focus:border-[#1A1A19] focus:bg-white focus:outline-none"
            />
          </div>

          {/* Optional Occasion / Vibe Tag */}
          <div>
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-[0.11em] text-[#66645E]">
                Occasion / Vibe Tag <span className="text-[#9A968D]">(Optional)</span>
              </span>
              {occasion && (
                <button
                  type="button"
                  onClick={() => setOccasion(undefined)}
                  className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#7A7770] hover:text-[#1A1A19]"
                >
                  Clear
                </button>
              )}
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {OUTFIT_OCCASIONS.map((tag) => {
                const active = occasion === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setOccasion(active ? undefined : tag)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                      active
                        ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                        : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#57554F] hover:border-[#BDB9AE] hover:bg-white hover:text-[#1A1A19]'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          <p className="text-[11px] leading-relaxed text-[#75726B]">
            Saves every silhouette, curated or custom HSL color, pattern, and active
            accessory locally in your browser.
          </p>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 border-t border-[#ECEAE4] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-[#DCDAD1] bg-white px-4 py-2 text-xs font-medium text-[#57554F] transition hover:border-[#BDB9AE] hover:text-[#1A1A19]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1A1A19] px-5 py-2 text-xs font-medium text-[#F5F4F0] transition hover:bg-[#333330]"
            >
              <BookmarkCheck className="h-3.5 w-3.5" />
              <span>Save Outfit</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function collectOutfitSwatches(outfit: OutfitState): {
  label: string;
  colorName: string;
  hex: string;
}[] {
  const types = resolveGarmentTypes(outfit);
  const acc = resolveAccessories(outfit);
  const list: { label: string; colorName: string; hex: string }[] = [];

  if (types.outerType !== 'none') {
    const c = getColor(outfit.jacket);
    list.push({ label: getOuterMeta(types.outerType).shortLabel, colorName: c.name, hex: c.hex });
  }
  if (types.midType !== 'none') {
    const c = getColor(outfit.midLayer ?? getDefaultMidColor(outfit));
    list.push({ label: getMidMeta(types.midType).shortLabel, colorName: c.name, hex: c.hex });
  }
  const topC = getColor(outfit.top);
  list.push({ label: getBaseMeta(types.baseType).shortLabel, colorName: topC.name, hex: topC.hex });

  const botC = getColor(outfit.bottoms);
  list.push({
    label: getBottomsMeta(types.bottomsType).shortLabel,
    colorName: botC.name,
    hex: botC.hex,
  });

  const shoeC = getColor(outfit.shoes);
  list.push({
    label: getShoesMeta(types.shoesType).shortLabel,
    colorName: shoeC.name,
    hex: shoeC.hex,
  });

  if (acc.neckwear.type !== 'none') {
    const c = getColor(acc.neckwear.color);
    list.push({
      label: getNeckwearMeta(acc.neckwear.type).shortLabel,
      colorName: c.name,
      hex: c.hex,
    });
  }
  if (acc.beltStyle !== 'none') {
    const c = getColor(outfit.belt ?? getDefaultBeltColor(outfit));
    list.push({ label: SLOT_LABELS.belt, colorName: c.name, hex: c.hex });
  }
  if (acc.headwear.type !== 'none') {
    const c = getColor(acc.headwear.color);
    list.push({
      label: getHatMeta(acc.headwear.type).shortLabel,
      colorName: c.name,
      hex: c.hex,
    });
  }

  return list;
}

function summarizeOutfitPieces(outfit: OutfitState): string {
  const types = resolveGarmentTypes(outfit);
  const acc = resolveAccessories(outfit);
  const parts: string[] = [];

  if (types.outerType !== 'none') {
    parts.push(`${getColor(outfit.jacket).shortName} ${getOuterMeta(types.outerType).shortLabel}`);
  }
  if (types.midType !== 'none') {
    parts.push(
      `${getColor(outfit.midLayer ?? getDefaultMidColor(outfit)).shortName} ${
        getMidMeta(types.midType).shortLabel
      }`
    );
  }
  parts.push(`${getColor(outfit.top).shortName} ${getBaseMeta(types.baseType).shortLabel}`);
  parts.push(
    `${getColor(outfit.bottoms).shortName} ${getBottomsMeta(types.bottomsType).shortLabel}`
  );
  parts.push(`${getColor(outfit.shoes).shortName} ${getShoesMeta(types.shoesType).shortLabel}`);

  if (acc.neckwear.type !== 'none') {
    parts.push(
      `${getColor(acc.neckwear.color).shortName} ${getNeckwearMeta(acc.neckwear.type).shortLabel}`
    );
  }
  if (acc.headwear.type !== 'none') {
    parts.push(
      `${getColor(acc.headwear.color).shortName} ${getHatMeta(acc.headwear.type).shortLabel}`
    );
  }

  return parts.join(' · ');
}

function formatSavedDate(ts: number): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
    }).format(new Date(ts));
  } catch {
    return '';
  }
}

interface SavedOutfitsPanelProps {
  savedOutfits: SavedOutfit[];
  editingOutfitId?: string | null;
  onLoadOutfit: (entry: SavedOutfit) => void;
  onEditOutfitInSandbox: (entry: SavedOutfit) => void;
  onUpdateOutfitMeta: (
    id: string,
    name: string,
    occasion: OutfitOccasion | null
  ) => void;
  onShareOutfit: (entry: SavedOutfit) => void;
  onDeleteOutfit: (id: string) => void;
  onBackToBuilder: () => void;
  onOpenSaveCurrent: () => void;
}

export function SavedOutfitsPanel({
  savedOutfits,
  editingOutfitId,
  onLoadOutfit,
  onEditOutfitInSandbox,
  onUpdateOutfitMeta,
  onShareOutfit,
  onDeleteOutfit,
  onBackToBuilder,
  onOpenSaveCurrent,
}: SavedOutfitsPanelProps) {
  const [occasionFilter, setOccasionFilter] = useState<OutfitOccasion | 'All'>('All');
  const [inlineEditId, setInlineEditId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');
  const [draftOccasion, setDraftOccasion] = useState<OutfitOccasion | undefined>(
    undefined
  );
  const [copiedCardId, setCopiedCardId] = useState<string | null>(null);

  const startInlineEdit = (entry: SavedOutfit) => {
    if (inlineEditId === entry.id) {
      setInlineEditId(null);
      return;
    }
    setInlineEditId(entry.id);
    setDraftName(entry.name);
    setDraftOccasion(entry.occasion);
  };

  const commitInlineEdit = (entry: SavedOutfit) => {
    const cleanName = draftName.trim() || entry.name;
    onUpdateOutfitMeta(entry.id, cleanName, draftOccasion ?? null);
    setInlineEditId(null);
  };

  const handleCardShare = (entry: SavedOutfit) => {
    onShareOutfit(entry);
    setCopiedCardId(entry.id);
    if (typeof window !== 'undefined') {
      window.setTimeout(() => {
        setCopiedCardId((prev) => (prev === entry.id ? null : prev));
      }, 1800);
    }
  };

  const filtered = useMemo(() => {
    if (occasionFilter === 'All') return savedOutfits;
    return savedOutfits.filter((item) => item.occasion === occasionFilter);
  }, [savedOutfits, occasionFilter]);

  const occasionCounts = useMemo(() => {
    const counts: Record<OutfitOccasion, number> = {
      Casual: 0,
      'Smart Casual': 0,
      Formal: 0,
      'Date Night': 0,
      'Warm Weather': 0,
    };
    for (const item of savedOutfits) {
      if (item.occasion) counts[item.occasion]++;
    }
    return counts;
  }, [savedOutfits]);

  return (
    <div className="space-y-5">
      {/* Sub-header & Occasion Filter Bar */}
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
              Saved Outfits
            </h2>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
              {savedOutfits.length} saved locally in browser
            </p>
          </div>
        </div>

        {/* Filter by Occasion Tag */}
        {savedOutfits.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setOccasionFilter('All')}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                occasionFilter === 'All'
                  ? 'bg-[#1A1A19] text-[#F5F4F0]'
                  : 'border border-[#E2E0D8] bg-[#FAF9F6] text-[#5E5C56] hover:border-[#BDB9AE] hover:bg-white hover:text-[#1A1A19]'
              }`}
            >
              All ({savedOutfits.length})
            </button>
            {OUTFIT_OCCASIONS.map((tag) => {
              const count = occasionCounts[tag];
              const active = occasionFilter === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setOccasionFilter(tag)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'bg-[#1A1A19] text-[#F5F4F0]'
                      : 'border border-[#E2E0D8] bg-[#FAF9F6] text-[#5E5C56] hover:border-[#BDB9AE] hover:bg-white hover:text-[#1A1A19]'
                  }`}
                >
                  {tag}
                  {count > 0 ? ` (${count})` : ''}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Empty State — No Outfits Saved Yet */}
      {savedOutfits.length === 0 ? (
        <div className="blueprint-grid flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#D3D0C6] bg-white px-6 py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#DFDDD5] bg-[#FAF9F6] text-[#5E5C56]">
            <Bookmark className="h-5 w-5" />
          </div>
          <h3 className="mt-4 font-serif text-2xl text-[#1A1A19]">
            Your saved wardrobe is empty
          </h3>
          <p className="mt-2 max-w-md text-xs leading-relaxed text-[#66645E]">
            Build a combination in the Outfit Sandbox and click{' '}
            <strong className="font-semibold text-[#1A1A19]">Save Outfit</strong> to
            bookmark the exact silhouettes, custom HSL colors, patterns, and accessories
            right in your browser.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={onOpenSaveCurrent}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1A1A19] px-4 py-2 text-xs font-medium text-[#F5F4F0] transition hover:bg-[#333330]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Save Current Sandbox Fit</span>
            </button>
            <button
              type="button"
              onClick={onBackToBuilder}
              className="rounded-full border border-[#D8D5CC] bg-white px-4 py-2 text-xs font-medium text-[#1A1A19] transition hover:border-[#1A1A19]"
            >
              Return to Builder
            </button>
          </div>
        </div>
      ) : filtered.length === 0 ? (
        /* Filtered Empty State */
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#D8D5CC] bg-white px-6 py-12 text-center">
          <p className="font-serif text-xl text-[#1A1A19]">
            No &ldquo;{occasionFilter}&rdquo; outfits saved yet
          </p>
          <p className="mt-1 text-xs text-[#66645E]">
            Try another occasion filter or save a new fit tagged as {occasionFilter}.
          </p>
          <button
            type="button"
            onClick={() => setOccasionFilter('All')}
            className="mt-4 rounded-full bg-[#1A1A19] px-4 py-2 text-xs font-medium text-[#F5F4F0] transition hover:bg-[#333330]"
          >
            Show All ({savedOutfits.length})
          </button>
        </div>
      ) : (
        /* Editorial Saved Outfit Cards Grid */
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((entry) => {
            const swatches = collectOutfitSwatches(entry.outfit);
            const summary = summarizeOutfitPieces(entry.outfit);
            const isInlineEditing = inlineEditId === entry.id;
            const isCurrentlyEditingInSandbox = editingOutfitId === entry.id;
            const isCopied = copiedCardId === entry.id;

            return (
              <article
                key={entry.id}
                className={`group flex flex-col justify-between overflow-hidden rounded-2xl border bg-white shadow-[0_1px_2px_rgba(26,26,25,0.03)] transition ${
                  isInlineEditing || isCurrentlyEditingInSandbox
                    ? 'border-[#1A1A19] shadow-[0_6px_18px_rgba(26,26,25,0.08)]'
                    : 'border-[#E2E0D8] hover:border-[#C2BFB5] hover:shadow-[0_6px_18px_rgba(26,26,25,0.06)]'
                }`}
              >
                <div>
                  {/* Live Mini SVG Showcase Header */}
                  <div className="blueprint-grid relative flex flex-col items-center justify-center border-b border-[#ECEAE4] px-4 pt-11 pb-5">
                    {/* Top-left Occasion Tag */}
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      {entry.occasion ? (
                        <span className="rounded-full border border-[#DCDAD1] bg-white/95 px-2.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.09em] text-[#464540]">
                          {entry.occasion}
                        </span>
                      ) : (
                        <span className="rounded-full border border-[#E6E4DD] bg-white/80 px-2.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.09em] text-[#8A8780]">
                          Wardrobe
                        </span>
                      )}
                      {isCurrentlyEditingInSandbox && (
                        <span className="rounded-full bg-[#1A1A19] px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.08em] text-[#F5F4F0]">
                          Editing
                        </span>
                      )}
                    </div>

                    {/* Top-right Match Analyzer Badge */}
                    <span
                      className={`absolute top-3 right-3 rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold ${verdictBadgeClass(
                        entry.analysis.verdictTone
                      )}`}
                    >
                      {entry.analysis.verdict} · {entry.analysis.score}
                    </span>

                    <OutfitSilhouette outfit={entry.outfit} size="xs" />
                  </div>

                  {/* Card Body: Inline Metadata Editor OR Read View */}
                  <div className="p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {swatches.map((sw, idx) => (
                          <span
                            key={`${sw.label}-${idx}`}
                            title={`${sw.label}: ${sw.colorName}`}
                            className="h-4 w-4 rounded-full border border-black/15"
                            style={{ backgroundColor: sw.hex }}
                          />
                        ))}
                      </div>
                      <span className="shrink-0 font-mono text-[10px] text-[#8A8780]">
                        {entry.updatedAt
                          ? `Edited ${formatSavedDate(entry.updatedAt)}`
                          : formatSavedDate(entry.createdAt)}
                      </span>
                    </div>

                    {isInlineEditing ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          commitInlineEdit(entry);
                        }}
                        className="mt-3 space-y-3 rounded-xl border border-[#DFDDD5] bg-[#FAF9F6] p-3"
                      >
                        <div>
                          <label
                            htmlFor={`edit-name-${entry.id}`}
                            className="block font-mono text-[9.5px] uppercase tracking-[0.1em] text-[#7A7770]"
                          >
                            Rename Outfit
                          </label>
                          <input
                            id={`edit-name-${entry.id}`}
                            type="text"
                            maxLength={48}
                            value={draftName}
                            onChange={(e) => setDraftName(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-[#D8D5CC] bg-white px-2.5 py-1.5 text-xs font-medium text-[#1A1A19] focus:border-[#1A1A19] focus:outline-none"
                          />
                        </div>

                        <div>
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-[#7A7770]">
                              Occasion Tag
                            </span>
                            {draftOccasion && (
                              <button
                                type="button"
                                onClick={() => setDraftOccasion(undefined)}
                                className="font-mono text-[9px] uppercase text-[#7A7770] hover:text-[#1A1A19]"
                              >
                                Clear
                              </button>
                            )}
                          </div>
                          <div className="mt-1.5 flex flex-wrap gap-1">
                            {OUTFIT_OCCASIONS.map((tag) => {
                              const active = draftOccasion === tag;
                              return (
                                <button
                                  key={tag}
                                  type="button"
                                  onClick={() =>
                                    setDraftOccasion(active ? undefined : tag)
                                  }
                                  className={`rounded-full border px-2 py-0.5 text-[10.5px] font-medium transition ${
                                    active
                                      ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                                      : 'border-[#E2E0D8] bg-white text-[#57554F] hover:border-[#BDB9AE]'
                                  }`}
                                >
                                  {tag}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          <button
                            type="submit"
                            className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-[#1A1A19] px-2.5 py-1.5 text-[11px] font-medium text-[#F5F4F0] transition hover:bg-[#333330]"
                          >
                            <Check className="h-3 w-3" />
                            <span>Save Info</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setInlineEditId(null);
                              onEditOutfitInSandbox(entry);
                            }}
                            className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-[#1A1A19] bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#1A1A19] transition hover:bg-[#1A1A19] hover:text-[#F5F4F0]"
                          >
                            <SlidersHorizontal className="h-3 w-3" />
                            <span>Edit Pieces</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setInlineEditId(null)}
                            aria-label="Cancel inline edit"
                            className="rounded-lg border border-[#DCDAD1] bg-white px-2 py-1.5 text-[11px] text-[#66645E] hover:text-[#1A1A19]"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    ) : (
                      <>
                        <h3 className="mt-3 font-serif text-xl leading-snug text-[#1A1A19]">
                          {entry.name}
                        </h3>

                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#66645E]">
                          {summary}
                        </p>
                      </>
                    )}
                  </div>
                </div>

                {/* Footer Quick Actions: Load in Sandbox + Edit + Share + Delete */}
                <div className="flex items-center gap-1.5 border-t border-[#ECEAE4] bg-[#FAF9F6]/75 px-4 py-3 sm:px-5">
                  <button
                    type="button"
                    onClick={() => onLoadOutfit(entry)}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#1A1A19] px-3 py-2 text-xs font-medium text-[#F5F4F0] transition hover:bg-[#333330]"
                  >
                    <span>Load in Sandbox</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => startInlineEdit(entry)}
                    title={`Edit "${entry.name}" (rename, tag, or edit pieces)`}
                    aria-label={`Edit ${entry.name}`}
                    className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-2 text-xs font-medium transition ${
                      isInlineEditing
                        ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                        : 'border-[#DFDDD5] bg-white text-[#464540] hover:border-[#1A1A19] hover:text-[#1A1A19]'
                    }`}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCardShare(entry)}
                    title={`Copy shareable link for "${entry.name}"`}
                    aria-label={`Share ${entry.name}`}
                    className={`inline-flex items-center justify-center rounded-xl border p-2 transition ${
                      isCopied
                        ? 'border-[#C9D8C5] bg-[#E9EFE7] text-[#28472D]'
                        : 'border-[#DFDDD5] bg-white text-[#57554F] hover:border-[#1A1A19] hover:text-[#1A1A19]'
                    }`}
                  >
                    {isCopied ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Share2 className="h-4 w-4" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (inlineEditId === entry.id) setInlineEditId(null);
                      onDeleteOutfit(entry.id);
                    }}
                    title={`Delete "${entry.name}"`}
                    aria-label={`Delete ${entry.name}`}
                    className="inline-flex items-center justify-center rounded-xl border border-[#DFDDD5] bg-white p-2 text-[#7A7770] transition hover:border-[#D9A7AB] hover:bg-[#FCF4F4] hover:text-[#9B363E]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

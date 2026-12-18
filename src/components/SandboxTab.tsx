import { useId, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BookmarkPlus,
  Check,
  CheckCircle2,
  Grid2x2,
  Info,
  Link2,
  Lock,
  RotateCcw,
  Shirt,
  Shuffle,
  Sparkles,
  Unlock,
  Watch,
  XCircle,
} from 'lucide-react';
import {
  AccessoryFocus,
  countActiveAccessories,
  resolveAccessories,
} from '../data/accessories';
import { AccessoriesPanel } from './AccessoriesPanel';
import {
  BaseGarmentType,
  BottomsGarmentType,
  GARMENT_COLORS,
  GarmentPatternType,
  GarmentSlot,
  MidGarmentType,
  OuterGarmentType,
  OutfitState,
  PatternSlot,
  SLOT_LABELS,
  ShoesGarmentType,
  getColor,
  getDefaultBeltColor,
  getDefaultMidColor,
  getSlotColorId,
  getSlotPattern,
  resolveGarmentTypes,
} from '../data/colors';
import {
  BASE_GARMENT_TYPES,
  BOTTOMS_GARMENT_TYPES,
  MID_GARMENT_TYPES,
  OUTER_GARMENT_TYPES,
  SHOES_GARMENT_TYPES,
  getBaseMeta,
  getBottomsMeta,
  getMidMeta,
  getOuterMeta,
  getShoesMeta,
  isShortsType,
  isSuitingJacket,
  isTailoredTrouser,
} from '../data/garments';
import {
  GARMENT_PATTERNS,
  PATTERN_COLOR_PRESETS,
  getDefaultPatternColor,
  getPatternMeta,
  isPatternSlot,
} from '../data/patterns';
import {
  QuickSwap,
  RuleStatus,
  VerdictTone,
  analyzeOutfit,
} from '../engine/matchAnalyzer';
import {
  OutfitSuggestion,
  generateMatchingSuggestions,
  generateRandomOutfit,
} from '../engine/recommender';
import {
  OutfitOccasion,
  SavedOutfit,
  cloneOutfitState,
  deleteSavedOutfit,
  saveOutfitToWardrobe,
  useSavedOutfits,
} from '../data/savedOutfits';
import { ColorSwatchPicker } from './ColorSwatchPicker';
import { OutfitSilhouette } from './OutfitSilhouette';
import { SaveOutfitModal, SavedOutfitsPanel } from './SavedOutfitsPanel';

interface SandboxTabProps {
  outfit: OutfitState;
  onChangeOutfit: (next: OutfitState) => void;
  loadedLabel: string | null;
  onSetLoadedLabel?: (label: string) => void;
  onClearLoadedLabel: () => void;
  onOpenPatternGuide?: () => void;
  onOpenAccessoryGuide?: () => void;
  onOpenFormalwearGuide?: () => void;
}

export const DEFAULT_SANDBOX_OUTFIT: OutfitState = {
  hasJacket: true,
  jacket: 'olive',
  outerType: 'overshirt',
  hasMidLayer: false,
  midLayer: 'oatmeal',
  midType: 'none',
  top: 'cream',
  baseType: 'tshirt',
  hasBelt: true,
  belt: 'chocolate',
  bottoms: 'indigo-denim',
  bottomsType: 'jeans',
  shoes: 'chocolate',
  shoesType: 'chelsea-boots',
  patterns: {},
  accessories: {
    beltStyle: 'casual-leather',
    beltMetal: 'gold',
    hardwareFinish: 'gold',
    watch: {
      type: 'leather-strap',
      strapColor: 'chocolate',
      metal: 'gold',
    },
  },
};

const GARMENT_SLOTS: GarmentSlot[] = [
  'jacket',
  'midLayer',
  'top',
  'bottoms',
  'shoes',
];

const ALL_SLOTS: GarmentSlot[] = [
  'jacket',
  'midLayer',
  'top',
  'belt',
  'bottoms',
  'shoes',
];

function verdictStyles(tone: VerdictTone) {
  switch (tone) {
    case 'great':
      return {
        badge: 'bg-[#E9EFE7] text-[#28472D] border-[#C9D8C5]',
        bar: 'bg-[#3D6143]',
        scoreText: 'text-[#28472D]',
      };
    case 'good':
      return {
        badge: 'bg-[#EDF1F4] text-[#284257] border-[#CBD7E1]',
        bar: 'bg-[#466882]',
        scoreText: 'text-[#284257]',
      };
    case 'caution':
      return {
        badge: 'bg-[#F8EFE2] text-[#7A4D1D] border-[#E7D0B1]',
        bar: 'bg-[#B97A32]',
        scoreText: 'text-[#7A4D1D]',
      };
    case 'clash':
      return {
        badge: 'bg-[#F6E8E8] text-[#7D2B32] border-[#E4C3C6]',
        bar: 'bg-[#A63F46]',
        scoreText: 'text-[#7D2B32]',
      };
  }
}

function RuleStatusIcon({ status }: { status: RuleStatus }) {
  switch (status) {
    case 'pass':
      return <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6241]" />;
    case 'info':
      return <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#4F6B82]" />;
    case 'warn':
      return <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B4742C]" />;
    case 'fail':
      return <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#A13B43]" />;
  }
}

/** Tiny inline SVG pattern preview tile inside each Pattern selector pill */
function MiniPatternSwatch({
  type,
  primaryHex,
  secondaryHex,
}: {
  type: GarmentPatternType;
  primaryHex: string;
  secondaryHex: string;
}) {
  const uid = useId().replace(/:/g, '');
  const pid = `mini-${uid}`;

  if (type === 'solid') {
    return (
      <span
        className="h-4 w-4 shrink-0 rounded-[4px] border border-black/15"
        style={{ backgroundColor: primaryHex }}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 18 18"
      className="h-4 w-4 shrink-0 rounded-[4px] border border-black/15"
      aria-hidden="true"
    >
      <defs>
        {type === 'vertical-stripes' && (
          <pattern id={pid} width="5" height="5" patternUnits="userSpaceOnUse">
            <rect width="5" height="5" fill={primaryHex} />
            <rect x="0" y="0" width="1.7" height="5" fill={secondaryHex} />
          </pattern>
        )}
        {type === 'horizontal-stripes' && (
          <pattern id={pid} width="6" height="5.5" patternUnits="userSpaceOnUse">
            <rect width="6" height="5.5" fill={primaryHex} />
            <rect x="0" y="0" width="6" height="2" fill={secondaryHex} />
          </pattern>
        )}
        {type === 'plaid' && (
          <pattern id={pid} width="12" height="12" patternUnits="userSpaceOnUse">
            <rect width="12" height="12" fill={primaryHex} />
            <rect x="0" y="0" width="4" height="12" fill={secondaryHex} fillOpacity="0.52" />
            <rect x="0" y="0" width="12" height="4" fill={secondaryHex} fillOpacity="0.52" />
            <rect x="8" y="0" width="1.1" height="12" fill={secondaryHex} fillOpacity="0.8" />
            <rect x="0" y="8" width="12" height="1.1" fill={secondaryHex} fillOpacity="0.8" />
          </pattern>
        )}
        {type === 'gingham' && (
          <pattern id={pid} width="8" height="8" patternUnits="userSpaceOnUse">
            <rect width="8" height="8" fill={primaryHex} />
            <rect x="0" y="0" width="4" height="8" fill={secondaryHex} fillOpacity="0.4" />
            <rect x="0" y="0" width="8" height="4" fill={secondaryHex} fillOpacity="0.4" />
            <rect x="0" y="0" width="4" height="4" fill={secondaryHex} fillOpacity="0.35" />
          </pattern>
        )}
        {type === 'herringbone' && (
          <pattern id={pid} width="8" height="6" patternUnits="userSpaceOnUse">
            <rect width="8" height="6" fill={primaryHex} />
            <path
              d="M0 3 L4 0 L8 3 M0 6 L4 3 L8 6"
              fill="none"
              stroke={secondaryHex}
              strokeWidth="1.2"
              strokeOpacity="0.6"
            />
          </pattern>
        )}
        {type === 'micro-dot' && (
          <pattern id={pid} width="6" height="6" patternUnits="userSpaceOnUse">
            <rect width="6" height="6" fill={primaryHex} />
            <circle cx="1.6" cy="1.6" r="0.85" fill={secondaryHex} />
            <circle cx="4.6" cy="4.6" r="0.85" fill={secondaryHex} />
          </pattern>
        )}
        {type === 'tropical-floral' && (
          <pattern id={pid} width="12" height="12" patternUnits="userSpaceOnUse">
            <rect width="12" height="12" fill={primaryHex} />
            <path
              d="M1.5 6 Q4 2.5 7 2 M3 5 L5.5 5.5 M2.5 3.5 L4.5 1.8"
              fill="none"
              stroke={secondaryHex}
              strokeWidth="1.1"
              strokeLinecap="round"
            />
            <circle cx="9" cy="8.5" r="2" fill={secondaryHex} fillOpacity="0.82" />
            <circle cx="9" cy="8.5" r="0.7" fill={primaryHex} />
          </pattern>
        )}
      </defs>
      <rect width="18" height="18" fill={`url(#${pid})`} />
    </svg>
  );
}

export function SandboxTab({
  outfit,
  onChangeOutfit,
  loadedLabel,
  onSetLoadedLabel,
  onClearLoadedLabel,
  onOpenPatternGuide,
  onOpenAccessoryGuide,
  onOpenFormalwearGuide,
}: SandboxTabProps) {
  const types = useMemo(() => resolveGarmentTypes(outfit), [outfit]);
  const savedOutfits = useSavedOutfits();
  const [sandboxView, setSandboxView] = useState<'builder' | 'saved'>('builder');
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);
  const [editorMode, setEditorMode] = useState<'garments' | 'accessories'>('garments');
  const [activeSlot, setActiveSlot] = useState<GarmentSlot>(
    types.outerType !== 'none' ? 'jacket' : 'top'
  );
  const [activeAccessory, setActiveAccessory] = useState<AccessoryFocus>('neckwear');
  const [lockedSlots, setLockedSlots] = useState<Set<GarmentSlot>>(() => new Set());
  const [matchSuit, setMatchSuit] = useState<boolean>(true);
  const [showAllPatternColors, setShowAllPatternColors] = useState(false);
  const [suggestionBanner, setSuggestionBanner] = useState<{
    anchorSummary: string;
    index: number;
    total: number;
    label: string;
  } | null>(null);
  const [cachedSuggestions, setCachedSuggestions] = useState<{
    key: string;
    anchorSummary: string;
    list: OutfitSuggestion[];
  } | null>(null);

  const hasOuter = types.outerType !== 'none';
  const hasMid = types.midType !== 'none';
  const hasBelt = Boolean(outfit.hasBelt);
  const activeAccessoryCount = useMemo(
    () => countActiveAccessories(outfit),
    [outfit]
  );

  const analysis = useMemo(() => analyzeOutfit(outfit), [outfit]);
  const vStyle = verdictStyles(analysis.verdictTone);

  const clearSuggestions = () => {
    onClearLoadedLabel();
    setSuggestionBanner(null);
    setCachedSuggestions(null);
    setSavedBanner(null);
  };

  const handleSaveCurrentOutfit = (name: string, occasion?: OutfitOccasion) => {
    const entry = saveOutfitToWardrobe(outfit, name, occasion);
    setIsSaveModalOpen(false);
    setSavedBanner(entry.name);
  };

  const handleLoadSavedOutfit = (entry: SavedOutfit) => {
    setSuggestionBanner(null);
    setCachedSuggestions(null);
    setSavedBanner(null);
    onChangeOutfit(cloneOutfitState(entry.outfit));
    onSetLoadedLabel?.(entry.name);
    setSandboxView('builder');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const toggleLock = (slot: GarmentSlot) => {
    setLockedSlots((prev) => {
      const next = new Set(prev);
      if (next.has(slot)) next.delete(slot);
      else next.add(slot);
      return next;
    });
    setSuggestionBanner(null);
    setCachedSuggestions(null);
  };

  const handleSetOuterType = (nextType: OuterGarmentType) => {
    clearSuggestions();
    if (nextType === 'none') {
      onChangeOutfit({ ...outfit, hasJacket: false, outerType: 'none' });
      return;
    }

    if (isSuitingJacket(nextType) && matchSuit) {
      const targetTrouser: BottomsGarmentType =
        nextType === 'tuxedo-jacket'
          ? 'tuxedo-trousers'
          : isTailoredTrouser(types.bottomsType) &&
            types.bottomsType !== 'tuxedo-trousers'
          ? types.bottomsType
          : 'suit-trousers';
      const acc = resolveAccessories(outfit);
      const nextJacketColor =
        nextType === 'tuxedo-jacket' &&
        outfit.jacket !== 'black' &&
        outfit.jacket !== 'navy' &&
        outfit.jacket !== 'cream' &&
        outfit.jacket !== 'white'
          ? 'black'
          : outfit.jacket;
      const nextBottomsColor =
        nextType === 'tuxedo-jacket' &&
        (nextJacketColor === 'white' || nextJacketColor === 'cream')
          ? 'black'
          : nextJacketColor;

      onChangeOutfit({
        ...outfit,
        hasJacket: true,
        outerType: nextType,
        jacket: nextJacketColor,
        bottoms: nextBottomsColor,
        bottomsType: targetTrouser,
        ...(nextType === 'tuxedo-jacket'
          ? {
              hasBelt: false,
              accessories: {
                ...acc,
                beltStyle: 'none',
              },
            }
          : {}),
      });
      setActiveSlot('jacket');
      return;
    }

    onChangeOutfit({ ...outfit, hasJacket: true, outerType: nextType });
    setActiveSlot('jacket');
  };

  const handleSyncSuitNow = () => {
    clearSuggestions();
    const isTux = types.outerType === 'tuxedo-jacket';
    const targetTrouser: BottomsGarmentType = isTux
      ? 'tuxedo-trousers'
      : isTailoredTrouser(types.bottomsType) && types.bottomsType !== 'tuxedo-trousers'
      ? types.bottomsType
      : 'suit-trousers';
    const syncedColor = activeSlot === 'bottoms' ? outfit.bottoms : outfit.jacket;
    const acc = resolveAccessories(outfit);
    onChangeOutfit({
      ...outfit,
      jacket: syncedColor,
      bottoms: syncedColor,
      bottomsType: targetTrouser,
      ...(types.midType === 'waistcoat' ? { midLayer: syncedColor } : {}),
      ...(isTux
        ? {
            hasBelt: false,
            accessories: { ...acc, beltStyle: 'none' },
          }
        : {}),
    });
    setMatchSuit(true);
  };

  const handleSetMidType = (nextType: MidGarmentType) => {
    clearSuggestions();
    if (nextType === 'none') {
      onChangeOutfit({ ...outfit, hasMidLayer: false, midType: 'none' });
    } else {
      onChangeOutfit({
        ...outfit,
        hasMidLayer: true,
        midType: nextType,
        midLayer: outfit.midLayer ?? getDefaultMidColor(outfit),
      });
      setActiveSlot('midLayer');
    }
  };

  const handleSetBaseType = (nextType: BaseGarmentType) => {
    clearSuggestions();
    if (nextType === 'hawaiian') {
      const currentTopPat = outfit.patterns?.top;
      if (!currentTopPat || currentTopPat.type === 'solid') {
        onChangeOutfit({
          ...outfit,
          baseType: nextType,
          patterns: {
            ...(outfit.patterns ?? {}),
            top: {
              type: 'tropical-floral',
              color: getDefaultPatternColor(outfit.top, 'tropical-floral'),
            },
          },
        });
        return;
      }
    }
    onChangeOutfit({ ...outfit, baseType: nextType });
  };

  const handleSetBottomsType = (nextType: BottomsGarmentType) => {
    clearSuggestions();
    onChangeOutfit({ ...outfit, bottomsType: nextType });
  };

  const handleSetShoesType = (nextType: ShoesGarmentType) => {
    clearSuggestions();
    onChangeOutfit({ ...outfit, shoesType: nextType });
  };

  const handleToggleBelt = (enable?: boolean) => {
    const nextHasBelt = enable ?? !hasBelt;
    const acc = resolveAccessories(outfit);
    clearSuggestions();
    onChangeOutfit({
      ...outfit,
      hasBelt: nextHasBelt,
      belt: outfit.belt ?? getDefaultBeltColor(outfit),
      accessories: {
        ...acc,
        beltStyle: nextHasBelt
          ? acc.beltStyle === 'none'
            ? 'casual-leather'
            : acc.beltStyle
          : 'none',
      },
    });
    if (nextHasBelt) {
      setEditorMode('accessories');
      setActiveAccessory('belt');
    }
  };

  const handleSelectColor = (colorId: string) => {
    clearSuggestions();
    let nextPatterns = outfit.patterns;
    if (isPatternSlot(activeSlot)) {
      const currentPat = outfit.patterns?.[activeSlot];
      if (currentPat && currentPat.type !== 'solid' && currentPat.color === colorId) {
        nextPatterns = {
          ...(outfit.patterns ?? {}),
          [activeSlot]: {
            type: currentPat.type,
            color: getDefaultPatternColor(colorId, currentPat.type),
          },
        };
      }
    }

    const isSuitOrTux = isSuitingJacket(types.outerType);
    if (
      matchSuit &&
      isSuitOrTux &&
      (activeSlot === 'jacket' || activeSlot === 'bottoms')
    ) {
      const syncWaistcoat =
        types.midType === 'waistcoat' &&
        outfit.midLayer === outfit.jacket;
      onChangeOutfit({
        ...outfit,
        jacket: colorId,
        bottoms: colorId,
        ...(syncWaistcoat ? { midLayer: colorId } : {}),
        patterns: nextPatterns,
      });
      return;
    }

    onChangeOutfit({ ...outfit, [activeSlot]: colorId, patterns: nextPatterns });
  };

  const handleSelectPatternType = (
    slot: PatternSlot,
    nextPatternType: GarmentPatternType
  ) => {
    clearSuggestions();
    const primaryId = getSlotColorId(outfit, slot);
    const existing = outfit.patterns?.[slot];
    const nextColor =
      nextPatternType === 'solid'
        ? existing?.color ?? getDefaultPatternColor(primaryId, 'vertical-stripes')
        : existing &&
          existing.type !== 'solid' &&
          existing.color !== primaryId &&
          nextPatternType !== 'herringbone' &&
          nextPatternType !== 'plaid' &&
          nextPatternType !== 'tropical-floral'
        ? existing.color
        : getDefaultPatternColor(primaryId, nextPatternType);

    onChangeOutfit({
      ...outfit,
      patterns: {
        ...(outfit.patterns ?? {}),
        [slot]: {
          type: nextPatternType,
          color: nextColor,
        },
      },
    });
  };

  const handleSelectPatternColor = (slot: PatternSlot, secondaryColorId: string) => {
    clearSuggestions();
    const currentPat = getSlotPattern(outfit, slot);
    onChangeOutfit({
      ...outfit,
      patterns: {
        ...(outfit.patterns ?? {}),
        [slot]: {
          type: currentPat.type,
          color: secondaryColorId,
        },
      },
    });
  };

  const handleApplyQuickSwap = (swap: QuickSwap) => {
    clearSuggestions();
    if (swap.swapKind === 'accessory') {
      const acc = resolveAccessories(outfit);
      if (swap.accessoryAction === 'sync-metals') {
        onChangeOutfit({
          ...outfit,
          accessories: {
            ...acc,
            beltMetal: acc.watch.metal,
            hardwareFinish: acc.watch.metal,
          },
        });
        return;
      }
      if (swap.accessoryAction === 'pocket-square-white') {
        onChangeOutfit({
          ...outfit,
          accessories: {
            ...acc,
            pocketSquare: {
              enabled: true,
              color: 'white',
              pattern: 'bordered',
              patternColor: acc.neckwear.color,
            },
          },
        });
        return;
      }
      if (swap.accessoryAction === 'tie-darker') {
        onChangeOutfit({
          ...outfit,
          accessories: {
            ...acc,
            neckwear: {
              ...acc.neckwear,
              color: swap.toColorId,
            },
          },
        });
        return;
      }
      if (swap.accessoryAction === 'watch-strap-match') {
        onChangeOutfit({
          ...outfit,
          accessories: {
            ...acc,
            watch: {
              ...acc.watch,
              strapColor: swap.toColorId,
            },
          },
        });
        return;
      }
    }
    if (swap.swapKind === 'pattern' && isPatternSlot(swap.slot)) {
      const currentPat = getSlotPattern(outfit, swap.slot);
      onChangeOutfit({
        ...outfit,
        patterns: {
          ...(outfit.patterns ?? {}),
          [swap.slot]: {
            type: swap.toPattern ?? 'solid',
            color: currentPat.color,
          },
        },
      });
      return;
    }
    onChangeOutfit({ ...outfit, [swap.slot]: swap.toColorId });
  };

  const handleSuggestMatch = () => {
    const activeSlots = ALL_SLOTS.filter((s) => {
      if (s === 'jacket') return hasOuter;
      if (s === 'midLayer') return hasMid;
      if (s === 'belt') return hasBelt;
      return true;
    });
    const effectiveLocked = Array.from(lockedSlots).filter((s) =>
      activeSlots.includes(s)
    );
    const anchorKey =
      effectiveLocked.length > 0
        ? effectiveLocked.map((s) => `${s}:${getSlotColorId(outfit, s)}`).join('|')
        : `anchor:${activeSlot}:${getSlotColorId(outfit, activeSlot)}:${hasOuter}:${hasMid}:${hasBelt}`;

    if (
      cachedSuggestions &&
      cachedSuggestions.key === anchorKey &&
      cachedSuggestions.list.length > 0
    ) {
      const nextIndex = suggestionBanner
        ? (suggestionBanner.index + 1) % cachedSuggestions.list.length
        : 0;
      const chosen = cachedSuggestions.list[nextIndex];
      onChangeOutfit(chosen.outfit);
      onClearLoadedLabel();
      setSuggestionBanner({
        anchorSummary: cachedSuggestions.anchorSummary,
        index: nextIndex,
        total: cachedSuggestions.list.length,
        label: chosen.label,
      });
      return;
    }

    const { anchorSummary, suggestions } = generateMatchingSuggestions(
      outfit,
      lockedSlots,
      activeSlot
    );
    if (suggestions.length === 0) return;

    const chosen = suggestions[0];
    setCachedSuggestions({
      key: anchorKey,
      anchorSummary,
      list: suggestions,
    });
    onChangeOutfit(chosen.outfit);
    onClearLoadedLabel();
    setSuggestionBanner({
      anchorSummary,
      index: 0,
      total: suggestions.length,
      label: chosen.label,
    });
  };

  const handleRandomize = () => {
    const rand = generateRandomOutfit(outfit);
    const merged: OutfitState = { ...rand };
    lockedSlots.forEach((slot) => {
      merged[slot] = getSlotColorId(outfit, slot);
    });
    onChangeOutfit(merged);
    clearSuggestions();
  };

  const handleReset = () => {
    onChangeOutfit(DEFAULT_SANDBOX_OUTFIT);
    setLockedSlots(new Set());
    clearSuggestions();
  };

  const lockedCount = Array.from(lockedSlots).filter((s) => {
    if (s === 'jacket') return hasOuter;
    if (s === 'midLayer') return hasMid;
    if (s === 'belt') return hasBelt;
    return true;
  }).length;

  const getGarmentTypeSubtitle = (slot: GarmentSlot): string => {
    switch (slot) {
      case 'jacket':
        return hasOuter ? getOuterMeta(types.outerType).shortLabel : 'None';
      case 'midLayer':
        return hasMid ? getMidMeta(types.midType).shortLabel : 'None';
      case 'top':
        return getBaseMeta(types.baseType).shortLabel;
      case 'belt':
        return hasBelt ? 'Classic Belt' : 'None';
      case 'bottoms':
        return getBottomsMeta(types.bottomsType).shortLabel;
      case 'shoes':
        return getShoesMeta(types.shoesType).shortLabel;
    }
  };

  const isSlotDisabled = (slot: GarmentSlot) =>
    (slot === 'jacket' && !hasOuter) ||
    (slot === 'midLayer' && !hasMid) ||
    (slot === 'belt' && !hasBelt);

  const activeSupportsPattern =
    isPatternSlot(activeSlot) && !isSlotDisabled(activeSlot);
  const activePattern = activeSupportsPattern
    ? getSlotPattern(outfit, activeSlot)
    : null;
  const activePrimaryColorId = getSlotColorId(outfit, activeSlot);
  const activePrimaryHex = getColor(activePrimaryColorId).hex;

  const secondaryColorOptions = useMemo(() => {
    const baseList = showAllPatternColors
      ? GARMENT_COLORS.map((c) => c.id)
      : PATTERN_COLOR_PRESETS;
    return baseList.filter((id) => id !== activePrimaryColorId);
  }, [showAllPatternColors, activePrimaryColorId]);

  return (
    <div className="space-y-6">
      {/* Top editorial intro bar */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E2E0D8] pb-5 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7A7770]">
            01 / Interactive Outfit Sandbox
          </p>
          <h1 className="mt-1 font-serif text-3xl tracking-[-0.01em] text-[#1A1A19] sm:text-4xl">
            Compose silhouettes, patterns, and garment tones.
          </h1>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {sandboxView === 'builder' && (
            <button
              type="button"
              onClick={handleSuggestMatch}
              className="inline-flex items-center gap-2 rounded-full bg-[#1A1A19] px-4 py-2 text-xs font-medium text-[#F5F4F0] transition hover:bg-[#333330] active:scale-[0.99]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>
                {suggestionBanner ? 'Next Matching Idea' : 'Suggest Matching Piece'}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsSaveModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#1A1A19] bg-white px-3.5 py-2 text-xs font-medium text-[#1A1A19] transition hover:bg-[#1A1A19] hover:text-[#F5F4F0]"
          >
            <BookmarkPlus className="h-3.5 w-3.5" />
            <span>Save Outfit</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setSandboxView((v) => (v === 'saved' ? 'builder' : 'saved'))
            }
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition ${
              sandboxView === 'saved'
                ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                : 'border-[#D8D5CC] bg-white text-[#1A1A19] hover:border-[#AEAAA0]'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" />
            <span>Saved Outfits</span>
            <span
              className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] leading-none ${
                sandboxView === 'saved'
                  ? 'bg-[#F5F4F0]/20 text-[#F5F4F0]'
                  : 'bg-[#ECEAE4] text-[#1A1A19]'
              }`}
            >
              {savedOutfits.length}
            </span>
          </button>

          {sandboxView === 'builder' && (
            <>
              <button
                type="button"
                onClick={handleRandomize}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D8D5CC] bg-white px-3.5 py-2 text-xs font-medium text-[#1A1A19] transition hover:border-[#AEAAA0]"
              >
                <Shuffle className="h-3.5 w-3.5" />
                <span>Shuffle</span>
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E0D8] bg-transparent px-3 py-2 text-xs font-medium text-[#66645E] transition hover:bg-[#ECEAE4] hover:text-[#1A1A19]"
                title="Reset to default outfit"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Status toast for saved outfit, loaded palette, or suggestion */}
      {(savedBanner || loadedLabel || suggestionBanner) && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DFDDD5] bg-white px-4 py-2.5 text-xs text-[#3D3C38]">
          {savedBanner ? (
            <div className="flex flex-wrap items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#3B6241]" />
              <span>
                Saved <strong className="font-semibold text-[#1A1A19]">{savedBanner}</strong>{' '}
                to your wardrobe.
              </span>
              {sandboxView === 'builder' && (
                <button
                  type="button"
                  onClick={() => {
                    setSavedBanner(null);
                    setSandboxView('saved');
                  }}
                  className="inline-flex items-center gap-0.5 font-medium text-[#1A1A19] underline decoration-[#BDB9AE] underline-offset-2 hover:decoration-[#1A1A19]"
                >
                  <span>View Saved Outfits</span>
                  <ArrowUpRight className="h-3 w-3" />
                </button>
              )}
            </div>
          ) : loadedLabel ? (
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#1A1A19]" />
              <span>
                Loaded <strong className="font-semibold text-[#1A1A19]">{loadedLabel}</strong> into
                the Sandbox. Customize any silhouette, pattern, or color below.
              </span>
            </div>
          ) : suggestionBanner ? (
            <div className="flex flex-wrap items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-[#556041]" />
              <span>
                Matched around{' '}
                <strong className="font-semibold text-[#1A1A19]">
                  {suggestionBanner.anchorSummary}
                </strong>{' '}
                <span className="text-[#66645E]">
                  ({suggestionBanner.label} — option {suggestionBanner.index + 1} of{' '}
                  {suggestionBanner.total})
                </span>
              </span>
            </div>
          ) : null}

          <button
            type="button"
            onClick={() => {
              onClearLoadedLabel();
              setSuggestionBanner(null);
              setSavedBanner(null);
            }}
            className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#7A7770] hover:text-[#1A1A19]"
          >
            Dismiss
          </button>
        </div>
      )}

      {sandboxView === 'saved' ? (
        <SavedOutfitsPanel
          savedOutfits={savedOutfits}
          onLoadOutfit={handleLoadSavedOutfit}
          onDeleteOutfit={deleteSavedOutfit}
          onBackToBuilder={() => setSandboxView('builder')}
          onOpenSaveCurrent={() => setIsSaveModalOpen(true)}
        />
      ) : (
        /* Main 12-col editorial grid */
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LEFT COLUMN (7 cols): Studio Canvas + Garment Library, Pattern & Color Controls */}
        <div className="space-y-5 lg:col-span-7">
          {/* Studio Preview Card */}
          <div className="rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7A7770]">
                  Studio Preview
                </span>
                <span className="text-xs text-[#A3A096]">•</span>
                <span className="text-xs text-[#66645E]">
                  Click any piece to edit
                </span>
              </div>

              {/* Optional Layer Quick Toggles */}
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    handleSetOuterType(hasOuter ? 'none' : 'overshirt')
                  }
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E0D8] bg-[#FAF9F6] px-2.5 py-1 text-[11px] font-medium text-[#1A1A19] transition hover:border-[#C7C4BA]"
                >
                  <span
                    className={`h-2 w-2 rounded-full transition-colors ${
                      hasOuter ? 'bg-[#3B6241]' : 'bg-[#C4C0B5]'
                    }`}
                  />
                  <span>Outer: {hasOuter ? 'On' : 'Off'}</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleSetMidType(hasMid ? 'none' : 'crewneck')
                  }
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E0D8] bg-[#FAF9F6] px-2.5 py-1 text-[11px] font-medium text-[#1A1A19] transition hover:border-[#C7C4BA]"
                >
                  <span
                    className={`h-2 w-2 rounded-full transition-colors ${
                      hasMid ? 'bg-[#3B6241]' : 'bg-[#C4C0B5]'
                    }`}
                  />
                  <span>Mid: {hasMid ? 'On' : 'Off'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleToggleBelt()}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E0D8] bg-[#FAF9F6] px-2.5 py-1 text-[11px] font-medium text-[#1A1A19] transition hover:border-[#C7C4BA]"
                >
                  <span
                    className={`h-2 w-2 rounded-full transition-colors ${
                      hasBelt ? 'bg-[#3B6241]' : 'bg-[#C4C0B5]'
                    }`}
                  />
                  <span>Belt: {hasBelt ? 'On' : 'Off'}</span>
                </button>
              </div>
            </div>

            {/* Neutral Blueprint Studio Backdrop with subtle corner ticks */}
            <div className="blueprint-grid relative mt-4 flex flex-col items-center justify-center rounded-xl border border-[#DFDDD5] px-4 py-6 sm:px-10">
              <span className="pointer-events-none absolute top-2.5 left-2.5 h-2.5 w-2.5 border-t border-l border-[#C7C4B9]" />
              <span className="pointer-events-none absolute top-2.5 right-2.5 h-2.5 w-2.5 border-t border-r border-[#C7C4B9]" />
              <span className="pointer-events-none absolute bottom-2.5 left-2.5 h-2.5 w-2.5 border-b border-l border-[#C7C4B9]" />
              <span className="pointer-events-none absolute bottom-2.5 right-2.5 h-2.5 w-2.5 border-b border-r border-[#C7C4B9]" />
              <OutfitSilhouette
                outfit={outfit}
                activeSlot={editorMode === 'garments' ? activeSlot : null}
                activeAccessory={editorMode === 'accessories' ? activeAccessory : null}
                lockedSlots={lockedSlots}
                onSelectSlot={(slot) => {
                  if (slot === 'belt') {
                    setEditorMode('accessories');
                    setActiveAccessory('belt');
                  } else {
                    setEditorMode('garments');
                    setActiveSlot(slot);
                  }
                }}
                onSelectAccessory={(focus) => {
                  setEditorMode('accessories');
                  setActiveAccessory(focus);
                }}
                size="lg"
                showLabels
              />
            </div>

            {/* Live 60-30-10 Visual Proportion Strip */}
            <div className="mt-5 space-y-2">
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
                <span>Visual Weight / 60–30–10 Balance</span>
                <span>Dominant Family ~{analysis.dominantShare}%</span>
              </div>
              <div className="flex h-3 w-full overflow-hidden rounded-full border border-black/10 bg-[#ECEAE4]">
                {analysis.proportions.map((seg) => (
                  <button
                    key={seg.slot}
                    type="button"
                    onClick={() => setActiveSlot(seg.slot)}
                    style={{
                      width: `${seg.percent}%`,
                      backgroundColor: seg.color.hex,
                    }}
                    title={`${SLOT_LABELS[seg.slot]}: ${seg.color.name} (${seg.percent}%)`}
                    className="h-full border-r border-black/10 transition-all duration-200 last:border-r-0 hover:opacity-90"
                  />
                ))}
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[#66645E]">
                {analysis.proportions.map((seg) => (
                  <span key={seg.slot} className="inline-flex items-center gap-1.5">
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-black/15"
                      style={{ backgroundColor: seg.color.hex }}
                    />
                    <span className="font-medium text-[#2C2C2A]">
                      {seg.color.shortName}
                    </span>
                    <span className="font-mono text-[10px] text-[#8A8780]">
                      {seg.percent}%
                    </span>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Expanded Garment Library & Tabbed Accessories Card */}
          <div className="rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-6">
            {/* Clean 2-Tab Editorial Mode Switcher: Garments vs Accessories */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#ECEAE4] pb-4">
              <div className="inline-flex rounded-xl border border-[#DCDAD1] bg-[#ECEAE4]/85 p-1">
                <button
                  type="button"
                  onClick={() => setEditorMode('garments')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
                    editorMode === 'garments'
                      ? 'border border-[#E2E0D8] bg-white text-[#1A1A19] shadow-[0_1px_2px_rgba(26,26,25,0.06)]'
                      : 'border border-transparent text-[#66645E] hover:text-[#1A1A19]'
                  }`}
                >
                  <Shirt className="h-3.5 w-3.5" />
                  <span>Garments (5)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setEditorMode('accessories')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
                    editorMode === 'accessories'
                      ? 'border border-[#E2E0D8] bg-white text-[#1A1A19] shadow-[0_1px_2px_rgba(26,26,25,0.06)]'
                      : 'border border-transparent text-[#66645E] hover:text-[#1A1A19]'
                  }`}
                >
                  <Watch className="h-3.5 w-3.5" />
                  <span>Accessories</span>
                  {activeAccessoryCount > 0 && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 font-mono text-[9.5px] leading-none ${
                        editorMode === 'accessories'
                          ? 'bg-[#1A1A19] text-[#F5F4F0]'
                          : 'bg-white text-[#1A1A19]'
                      }`}
                    >
                      {activeAccessoryCount}
                    </span>
                  )}
                </button>
              </div>

              <span className="text-[11px] text-[#66645E]">
                {editorMode === 'garments'
                  ? lockedCount > 0
                    ? `${lockedCount} piece${lockedCount > 1 ? 's' : ''} locked for matching`
                    : 'Pick silhouette, pattern & color'
                  : 'Ties, hats, belts, watch & pocket square'}
              </span>
            </div>

            {editorMode === 'accessories' ? (
              <AccessoriesPanel
                outfit={outfit}
                activeFocus={activeAccessory}
                onSelectFocus={setActiveAccessory}
                onChangeOutfit={(next) => {
                  clearSuggestions();
                  onChangeOutfit(next);
                }}
                onOpenAccessoryGuide={onOpenAccessoryGuide}
              />
            ) : (
              <>
            {/* 5 Main Garment Slot Cards */}
            <div className="mb-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {GARMENT_SLOTS.map((slot) => {
                const disabled = isSlotDisabled(slot);
                const isSelected = activeSlot === slot;
                const isLocked = lockedSlots.has(slot) && !disabled;
                const color = getColor(getSlotColorId(outfit, slot));
                const slotPat =
                  isPatternSlot(slot) && !disabled
                    ? getSlotPattern(outfit, slot)
                    : null;

                return (
                  <div
                    key={slot}
                    className={`relative flex flex-col rounded-xl border p-2.5 transition ${
                      isSelected
                        ? 'border-[#1A1A19] bg-[#FAF9F6] ring-1 ring-[#1A1A19]'
                        : disabled
                        ? 'border-dashed border-[#DFDDD5] bg-[#FAF9F6]/70 opacity-75 hover:border-[#BDB9AE] hover:opacity-100'
                        : 'border-[#E6E4DD] bg-white hover:border-[#BDB9AE]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1">
                      <button
                        type="button"
                        onClick={() => setActiveSlot(slot)}
                        className="min-w-0 flex-1 text-left"
                      >
                        <div className="font-mono text-[9.5px] uppercase tracking-[0.09em] text-[#7A7770]">
                          {SLOT_LABELS[slot]}
                        </div>
                        <div className="mt-1 flex items-center gap-1.5">
                          {disabled ? (
                            <span className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15" />
                          ) : slotPat && slotPat.type !== 'solid' ? (
                            <MiniPatternSwatch
                              type={slotPat.type}
                              primaryHex={color.hex}
                              secondaryHex={getColor(slotPat.color).hex}
                            />
                          ) : (
                            <span
                              className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15"
                              style={{ backgroundColor: color.hex }}
                            />
                          )}
                          <span className="truncate text-xs font-semibold text-[#1A1A19]">
                            {getGarmentTypeSubtitle(slot)}
                          </span>
                        </div>
                        <div className="mt-0.5 truncate pl-5 text-[11px] text-[#66645E]">
                          {disabled
                            ? 'Optional — click to add'
                            : slotPat && slotPat.type !== 'solid'
                            ? `${color.shortName} · ${getPatternMeta(slotPat.type).shortLabel}`
                            : color.shortName}
                        </div>
                      </button>

                      {!disabled && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleLock(slot);
                          }}
                          title={
                            isLocked
                              ? `Unlock ${SLOT_LABELS[slot]}`
                              : `Lock ${SLOT_LABELS[slot]} when suggesting matches`
                          }
                          className={`rounded-md p-1 transition ${
                            isLocked
                              ? 'bg-[#1A1A19] text-[#F5F4F0]'
                              : 'text-[#A09C93] hover:bg-[#ECEAE4] hover:text-[#1A1A19]'
                          }`}
                        >
                          {isLocked ? (
                            <Lock className="h-3 w-3" />
                          ) : (
                            <Unlock className="h-3 w-3" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Active Slot: Garment Type + Pattern + Color Controls */}
            <div className="space-y-4 border-t border-[#ECEAE4] pt-4">
              {/* Garment Type Pills */}
              <div>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-[#1A1A19]">
                    {SLOT_LABELS[activeSlot]} Style
                  </h2>
                  <span className="text-[11px] text-[#66645E]">
                    {activeSlot === 'jacket' && getOuterMeta(types.outerType).note}
                    {activeSlot === 'midLayer' && getMidMeta(types.midType).note}
                    {activeSlot === 'top' && getBaseMeta(types.baseType).note}
                    {activeSlot === 'belt' &&
                      (hasBelt
                        ? 'Leather or woven waist anchor'
                        : 'Optional finishing layer')}
                    {activeSlot === 'bottoms' && getBottomsMeta(types.bottomsType).note}
                    {activeSlot === 'shoes' && getShoesMeta(types.shoesType).note}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {activeSlot === 'jacket' &&
                    OUTER_GARMENT_TYPES.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => handleSetOuterType(g.id)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                          types.outerType === g.id
                            ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                            : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#464540] hover:border-[#BDB9AE] hover:bg-white'
                        }`}
                      >
                        {g.label}
                      </button>
                    ))}

                  {activeSlot === 'midLayer' &&
                    MID_GARMENT_TYPES.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => handleSetMidType(g.id)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                          types.midType === g.id
                            ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                            : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#464540] hover:border-[#BDB9AE] hover:bg-white'
                        }`}
                      >
                        {g.label}
                      </button>
                    ))}

                  {activeSlot === 'top' &&
                    BASE_GARMENT_TYPES.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => handleSetBaseType(g.id)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                          types.baseType === g.id
                            ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                            : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#464540] hover:border-[#BDB9AE] hover:bg-white'
                        }`}
                      >
                        {g.label}
                      </button>
                    ))}

                  {activeSlot === 'belt' && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleToggleBelt(false)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                          !hasBelt
                            ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                            : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#464540] hover:border-[#BDB9AE] hover:bg-white'
                        }`}
                      >
                        None
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleBelt(true)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                          hasBelt
                            ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                            : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#464540] hover:border-[#BDB9AE] hover:bg-white'
                        }`}
                      >
                        Classic Belt
                      </button>
                    </>
                  )}

                  {activeSlot === 'bottoms' && (
                    <div className="w-full space-y-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="mr-1 font-mono text-[9.5px] uppercase tracking-[0.09em] text-[#8A8780]">
                          Casual
                        </span>
                        {BOTTOMS_GARMENT_TYPES.filter(
                          (g) => g.id === 'jeans' || g.id === 'chinos'
                        ).map((g) => (
                          <button
                            key={g.id}
                            type="button"
                            onClick={() => handleSetBottomsType(g.id)}
                            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                              types.bottomsType === g.id
                                ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                                : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#464540] hover:border-[#BDB9AE] hover:bg-white'
                            }`}
                          >
                            {g.label}
                          </button>
                        ))}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="mr-1 font-mono text-[9.5px] uppercase tracking-[0.09em] text-[#8A8780]">
                          Dress &amp; Suit
                        </span>
                        {BOTTOMS_GARMENT_TYPES.filter((g) =>
                          isTailoredTrouser(g.id)
                        ).map((g) => (
                          <button
                            key={g.id}
                            type="button"
                            onClick={() => handleSetBottomsType(g.id)}
                            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                              types.bottomsType === g.id
                                ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                                : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#464540] hover:border-[#BDB9AE] hover:bg-white'
                            }`}
                          >
                            {g.label}
                          </button>
                        ))}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="mr-1 font-mono text-[9.5px] uppercase tracking-[0.09em] text-[#8A8780]">
                          Shorts
                        </span>
                        {BOTTOMS_GARMENT_TYPES.filter((g) =>
                          isShortsType(g.id)
                        ).map((g) => (
                          <button
                            key={g.id}
                            type="button"
                            onClick={() => handleSetBottomsType(g.id)}
                            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                              types.bottomsType === g.id
                                ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                                : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#464540] hover:border-[#BDB9AE] hover:bg-white'
                            }`}
                          >
                            {g.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeSlot === 'shoes' &&
                    SHOES_GARMENT_TYPES.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => handleSetShoesType(g.id)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                          types.shoesType === g.id
                            ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                            : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#464540] hover:border-[#BDB9AE] hover:bg-white'
                        }`}
                      >
                        {g.label}
                      </button>
                    ))}
                </div>

                {/* Match Suit / Tuxedo Quick Sync Bar (visible whenever a Suit, Tuxedo, or DB Jacket is active) */}
                {isSuitingJacket(types.outerType) &&
                  (activeSlot === 'jacket' || activeSlot === 'bottoms') && (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DFDDD5] bg-[#FAF9F6] px-3 py-2.5">
                      <div className="flex items-center gap-2 text-xs">
                        <Link2 className="h-3.5 w-3.5 text-[#3B6241]" />
                        <span className="font-medium text-[#1A1A19]">
                          Match{' '}
                          {types.outerType === 'tuxedo-jacket' ? 'Tuxedo' : 'Suit'}
                        </span>
                        <span className="hidden text-[11px] text-[#66645E] sm:inline">
                          {matchSuit
                            ? 'Jacket & trousers stay color-synced'
                            : 'Edit jacket & trousers independently'}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {outfit.jacket !== outfit.bottoms && (
                          <button
                            type="button"
                            onClick={handleSyncSuitNow}
                            className="rounded-full border border-[#1A1A19] bg-white px-2.5 py-1 text-[11px] font-medium text-[#1A1A19] transition hover:bg-[#1A1A19] hover:text-[#F5F4F0]"
                          >
                            Sync Jacket &amp; Pants
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            if (!matchSuit) {
                              handleSyncSuitNow();
                            } else {
                              setMatchSuit(false);
                            }
                          }}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                            matchSuit
                              ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                              : 'border-[#DCDAD1] bg-white text-[#5E5C56] hover:border-[#1A1A19]'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              matchSuit ? 'bg-[#73C986]' : 'bg-[#B5B1A6]'
                            }`}
                          />
                          <span>{matchSuit ? 'Synced: On' : 'Synced: Off'}</span>
                        </button>
                        {onOpenFormalwearGuide && (
                          <button
                            type="button"
                            onClick={onOpenFormalwearGuide}
                            className="inline-flex items-center gap-0.5 pl-1 text-[11px] font-medium text-[#5E5C56] transition hover:text-[#1A1A19]"
                          >
                            <span>Suits Guide</span>
                            <ArrowUpRight className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  )}
              </div>

              {/* Pattern Selector (Outer, Mid, Base Top, Bottoms) */}
              {activeSupportsPattern && activePattern && isPatternSlot(activeSlot) && (
                <div className="space-y-3 border-t border-[#ECEAE4] pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <Grid2x2 className="h-3.5 w-3.5 text-[#7A7770]" />
                      <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#5E5C56]">
                        Pattern
                      </h3>
                      <span className="font-mono text-[10px] text-[#8A8780]">
                        • {getPatternMeta(activePattern.type).formalityLabel}
                      </span>
                    </div>

                    {onOpenPatternGuide && (
                      <button
                        type="button"
                        onClick={onOpenPatternGuide}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-[#5E5C56] transition hover:text-[#1A1A19]"
                      >
                        <span>Pattern Mixing 101</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </button>
                    )}
                  </div>

                  {/* Pattern Type Pills with Live Mini Swatches */}
                  <div className="flex flex-wrap gap-1.5">
                    {GARMENT_PATTERNS.map((pat) => {
                      const isSelected = activePattern.type === pat.id;
                      const previewSecondaryHex = getColor(
                        isSelected
                          ? activePattern.color
                          : getDefaultPatternColor(activePrimaryColorId, pat.id)
                      ).hex;
                      return (
                        <button
                          key={pat.id}
                          type="button"
                          onClick={() => handleSelectPatternType(activeSlot, pat.id)}
                          title={pat.note}
                          className={`inline-flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                            isSelected
                              ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                              : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#464540] hover:border-[#BDB9AE] hover:bg-white'
                          }`}
                        >
                          <MiniPatternSwatch
                            type={pat.id}
                            primaryHex={activePrimaryHex}
                            secondaryHex={previewSecondaryHex}
                          />
                          <span>{pat.label}</span>
                          {pat.id === 'tropical-floral' &&
                            activeSlot === 'top' &&
                            types.baseType === 'hawaiian' && (
                              <span
                                className={`rounded-full px-1.5 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.05em] ${
                                  isSelected
                                    ? 'bg-[#F5F4F0]/20 text-[#F5F4F0]'
                                    : 'bg-[#E9EFE7] text-[#28472D]'
                                }`}
                              >
                                Suggested
                              </span>
                            )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Secondary Pattern Color Picker (when non-solid pattern is selected) */}
                  {activePattern.type !== 'solid' && (
                    <div className="rounded-xl border border-[#EAE8E1] bg-[#FAF9F6] p-3">
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-mono text-[10px] uppercase tracking-[0.09em] text-[#7A7770]">
                            Pattern Accent Color
                          </span>
                          <span className="font-semibold text-[#1A1A19]">
                            {getColor(activePattern.color).name}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowAllPatternColors((v) => !v)}
                          className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#66645E] hover:text-[#1A1A19]"
                        >
                          {showAllPatternColors
                            ? `Curated (${PATTERN_COLOR_PRESETS.length})`
                            : `Show All (${GARMENT_COLORS.length})`}
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {secondaryColorOptions.map((cid) => {
                          const c = getColor(cid);
                          const selected = activePattern.color === cid;
                          const isLight = c.value >= 72;
                          return (
                            <button
                              key={cid}
                              type="button"
                              onClick={() => handleSelectPatternColor(activeSlot, cid)}
                              title={`Pattern color: ${c.name}`}
                              className={`group relative flex h-7 w-7 items-center justify-center rounded-full border transition ${
                                selected
                                  ? 'scale-105 border-[#1A1A19] ring-2 ring-[#1A1A19] ring-offset-1'
                                  : 'border-black/15 hover:scale-105'
                              }`}
                              style={{ backgroundColor: c.hex }}
                            >
                              {selected && (
                                <Check
                                  className={`h-3.5 w-3.5 ${
                                    isLight ? 'text-[#1A1A19]' : 'text-white'
                                  }`}
                                  strokeWidth={2.7}
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Primary Color Swatches */}
              {!isSlotDisabled(activeSlot) ? (
                <div className="border-t border-[#ECEAE4] pt-4">
                  <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.08em] text-[#5E5C56]">
                    {activePattern && activePattern.type !== 'solid'
                      ? `Base Color for ${getGarmentTypeSubtitle(activeSlot)}`
                      : `Color for ${getGarmentTypeSubtitle(activeSlot)}`}
                  </h3>
                  <ColorSwatchPicker
                    selectedColorId={activePrimaryColorId}
                    slot={activeSlot}
                    onSelect={handleSelectColor}
                  />
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-[#DFDDD5] bg-[#FAF9F6] p-4 text-center text-xs text-[#66645E]">
                  Pick a {SLOT_LABELS[activeSlot].toLowerCase()} style above to add it to
                  your outfit and choose its pattern and color.
                </div>
              )}
            </div>
              </>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN (5 cols): Live Match Analyzer */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-6">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7A7770]">
                Match Analyzer
              </span>
              <span className="rounded-full border border-[#E6E4DD] bg-[#FAF9F6] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-[#55534D]">
                {analysis.harmonyType}
              </span>
            </div>

            {/* Verdict & Score */}
            <div className="mt-4 flex items-start justify-between gap-4">
              <div>
                <div
                  className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${vStyle.badge}`}
                >
                  {analysis.verdict}
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-[#464540]">
                  {analysis.summary}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <div className={`font-serif text-4xl leading-none ${vStyle.scoreText}`}>
                  {analysis.score}
                </div>
                <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.1em] text-[#8A8780]">
                  / 100
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#ECEAE4]">
              <div
                className={`h-full rounded-full transition-all duration-300 ${vStyle.bar}`}
                style={{ width: `${analysis.score}%` }}
              />
            </div>

            {/* Practical Fashion, Pattern & Formality Rules Breakdown */}
            <div className="mt-6 space-y-2.5">
              <h3 className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7A7770]">
                Color, Pattern &amp; Formality Analysis
              </h3>
              <div className="space-y-2">
                {analysis.insights.map((insight) => (
                  <div
                    key={insight.id}
                    className={`flex items-start gap-2.5 rounded-xl border p-3 ${
                      insight.status === 'fail'
                        ? 'border-[#E8CDD0] bg-[#FCF7F7]'
                        : insight.status === 'warn'
                        ? 'border-[#EAD8BF] bg-[#FDF9F3]'
                        : 'border-[#ECEAE4] bg-[#FAF9F6]'
                    }`}
                  >
                    <RuleStatusIcon status={insight.status} />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-[#1A1A19]">
                        {insight.label}
                      </div>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#57554F]">
                        {insight.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Actionable Quick Swaps (Color + Pattern Swaps!) */}
            {analysis.swaps.length > 0 && (
              <div className="mt-6 border-t border-[#ECEAE4] pt-5">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7A7770]">
                    Quick Swaps to Elevate
                  </h3>
                  <span className="text-[11px] text-[#66645E]">One-click fix</span>
                </div>

                <div className="space-y-2.5">
                  {analysis.swaps.map((swap) => {
                    const fromColor = getColor(swap.fromColorId);
                    const toColor = getColor(swap.toColorId);
                    const isPatternSwap = swap.swapKind === 'pattern';
                    const isAccessorySwap = swap.swapKind === 'accessory';
                    return (
                      <div
                        key={`${swap.slot}-${swap.swapKind ?? 'color'}-${swap.accessoryAction ?? ''}-${swap.toColorId}-${swap.toPattern ?? ''}`}
                        className="rounded-xl border border-[#E2E0D8] bg-[#FAF9F6] p-3.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-xs">
                            <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#7A7770]">
                              {isAccessorySwap
                                ? 'Accessory'
                                : SLOT_LABELS[swap.slot].split(' ')[0]}
                            </span>

                            {isAccessorySwap ? (
                              <span className="font-semibold text-[#1A1A19]">
                                {swap.accessoryLabel}
                              </span>
                            ) : isPatternSwap ? (
                              <>
                                <span className="font-medium text-[#55534D]">
                                  {getPatternMeta(swap.fromPattern ?? 'plaid').shortLabel}
                                </span>
                                <ArrowRight className="h-3 w-3 text-[#8A8780]" />
                                <span className="font-semibold text-[#1A1A19]">
                                  Solid
                                </span>
                              </>
                            ) : (
                              <>
                                <span className="inline-flex items-center gap-1 font-medium text-[#55534D]">
                                  <span
                                    className="h-3 w-3 rounded-full border border-black/15"
                                    style={{ backgroundColor: fromColor.hex }}
                                  />
                                  {fromColor.shortName}
                                </span>
                                <ArrowRight className="h-3 w-3 text-[#8A8780]" />
                                <span className="inline-flex items-center gap-1 font-semibold text-[#1A1A19]">
                                  <span
                                    className="h-3 w-3 rounded-full border border-black/15"
                                    style={{ backgroundColor: toColor.hex }}
                                  />
                                  {toColor.shortName}
                                </span>
                              </>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => handleApplyQuickSwap(swap)}
                            className="rounded-full bg-[#1A1A19] px-3 py-1 text-[11px] font-medium text-[#F5F4F0] transition hover:bg-[#333330]"
                          >
                            Apply ({swap.projectedScore})
                          </button>
                        </div>
                        <p className="mt-2 text-xs leading-relaxed text-[#5E5C56]">
                          {swap.reason}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {analysis.swaps.length === 0 &&
              (analysis.verdictTone === 'great' || analysis.verdictTone === 'good') && (
                <div className="mt-5 rounded-xl border border-[#DCE5DA] bg-[#F5F9F4] p-3.5 text-xs leading-relaxed text-[#2F4D34]">
                  <strong className="font-semibold">Stylist&apos;s Note:</strong> Your color
                  balance, pattern scale, and formality are all dialed in. Try adding a subtle
                  Herringbone weave or Striped Oxford to test pattern mixing.
                </div>
              )}

            {analysis.swaps.length === 0 &&
              (analysis.verdictTone === 'caution' || analysis.verdictTone === 'clash') && (
                <div className="mt-5 rounded-xl border border-[#EAD8BF] bg-[#FDF9F3] p-3.5 text-xs leading-relaxed text-[#6E4518]">
                  <strong className="font-semibold">Stylist&apos;s Note:</strong> Your color
                  palette itself works well—adjust one of your garment silhouettes or pattern
                  formality levels to resolve the mismatch noted above.
                </div>
              )}
          </div>
        </div>
      </div>
      )}

      {isSaveModalOpen && (
        <SaveOutfitModal
          outfit={outfit}
          analysis={analysis}
          onSave={handleSaveCurrentOutfit}
          onClose={() => setIsSaveModalOpen(false)}
        />
      )}
    </div>
  );
}

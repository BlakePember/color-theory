import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  BookmarkPlus,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  Grid2x2,
  Info,
  Layers,
  Link2,
  Lock,
  Luggage,
  Pencil,
  Plus,
  RotateCcw,
  Ruler,
  Share2,
  Shirt,
  Shuffle,
  Sparkles,
  Unlock,
  UserCheck,
  Watch,
  XCircle,
} from 'lucide-react';
import {
  AccessoryFocus,
  countActiveAccessories,
  getDefaultSockPatternColor,
  getSockPatternMeta,
  getSockStyleMeta,
  resolveAccessories,
} from '../data/accessories';
import { AccessoriesPanel } from './AccessoriesPanel';
import {
  BaseGarmentType,
  BottomsGarmentType,
  FabricType,
  GARMENT_COLORS,
  GarmentFitType,
  GarmentPatternType,
  GarmentSlot,
  MidGarmentType,
  OuterGarmentType,
  OutfitState,
  PatternSlot,
  SLOT_LABELS,
  ShoesGarmentType,
  TrouserBreakType,
  getColor,
  getDefaultBeltColor,
  getDefaultMidColor,
  getSlotColorId,
  getSlotFabric,
  getSlotPattern,
  resolveGarmentTypes,
  resolveOutfitFits,
  resolveTrouserBreak,
} from '../data/colors';
import {
  GARMENT_FABRICS,
  GARMENT_FITS,
  TROUSER_BREAKS,
  getFabricMeta,
  getTrouserBreakMeta,
} from '../data/fitsAndFabrics';
import {
  BODY_SHAPES,
  CONTRAST_LEVELS,
  EYE_COLORS,
  SKIN_UNDERTONES,
  getBodyShapeMeta,
  getEyeColorMeta,
  updatePersonalProfile,
  usePersonalProfile,
} from '../data/personalProfile';
import {
  predictMenswearSizes,
  useUserMeasurements,
} from '../data/measurements';
import {
  MANNEQUIN_FACIAL_HAIR_STYLES,
  MANNEQUIN_HAIR_COLORS,
  MANNEQUIN_SKIN_TONES,
  getFacialHairMeta,
  getHairColorMeta,
  getSkinToneMeta,
  inferPersonalProfileFromMannequin,
  updateMannequinConfig,
  updateSyncedBodyShape,
  updateSyncedEyeColor,
  useMannequinConfig,
} from '../data/mannequin';
import { GapRecommendation } from '../engine/closetGapAnalyzer';
import {
  ClosetItem,
  addClosetItem,
  addSandboxSlotToCloset,
  applyClosetItemToOutfit,
  useClosetItems,
} from '../data/closet';
import { buildShareableOutfitUrl } from '../data/outfitShare';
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
  ClosetOutfitResult,
  buildOutfitsFromCloset,
} from '../engine/closetBuilder';
import {
  OutfitSuggestion,
  generateMatchingSuggestions,
  randomizeUnlockedOutfit,
} from '../engine/recommender';
import {
  OutfitOccasion,
  SavedOutfit,
  cloneOutfitState,
  deleteSavedOutfit,
  saveOutfitToWardrobe,
  updateSavedOutfit,
  useSavedOutfits,
} from '../data/savedOutfits';
import { createTripPlan, useSavedTrips } from '../data/tripPlanner';
import { exportOutfitFitCardPng } from '../utils/exportFitCard';
import { ClosetPanel } from './ClosetPanel';
import { ColorSwatchPicker } from './ColorSwatchPicker';
import {
  ImportPieceModal,
  ImportedPiecePayload,
  importedPayloadToClosetItem,
} from './ImportPieceModal';
import { MeasurementsEditor } from './MeasurementsPanel';
import { OutfitSilhouette } from './OutfitSilhouette';
import { SaveOutfitModal, SavedOutfitsPanel } from './SavedOutfitsPanel';
import { TripPlannerPanel } from './TripPlannerPanel';

interface SandboxTabProps {
  outfit: OutfitState;
  onChangeOutfit: (next: OutfitState) => void;
  loadedLabel: string | null;
  onSetLoadedLabel?: (label: string) => void;
  onClearLoadedLabel: () => void;
  editingOutfitId?: string | null;
  onSetEditingOutfitId?: (id: string | null) => void;
  initialPersonalizeOpen?: boolean;
  onHandledPersonalizeOpen?: () => void;
  requestedView?: 'builder' | 'saved' | 'closet' | 'trip' | null;
  onHandledRequestedView?: () => void;
  onOpenPatternGuide?: () => void;
  onOpenAccessoryGuide?: () => void;
  onOpenTieKnotsGuide?: () => void;
  onOpenFormalwearGuide?: () => void;
  onOpenFitGuide?: () => void;
  onOpenEyewearGuide?: () => void;
  onOpenFabricsGuide?: () => void;
  onOpenLaundryGuide?: () => void;
  onOpenPackingGuide?: () => void;
  onOpenGroomingGuide?: () => void;
  onOpenSizingGuide?: () => void;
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
  editingOutfitId: controlledEditingOutfitId,
  onSetEditingOutfitId,
  initialPersonalizeOpen = false,
  onHandledPersonalizeOpen,
  requestedView = null,
  onHandledRequestedView,
  onOpenPatternGuide,
  onOpenAccessoryGuide,
  onOpenTieKnotsGuide,
  onOpenFormalwearGuide,
  onOpenFitGuide,
  onOpenEyewearGuide,
  onOpenFabricsGuide,
  onOpenLaundryGuide,
  onOpenPackingGuide,
  onOpenGroomingGuide,
  onOpenSizingGuide,
}: SandboxTabProps) {
  const types = useMemo(() => resolveGarmentTypes(outfit), [outfit]);
  const fits = useMemo(() => resolveOutfitFits(outfit), [outfit]);
  const activeTrouserBreak = useMemo(() => resolveTrouserBreak(outfit), [outfit]);
  const savedOutfits = useSavedOutfits();
  const savedTrips = useSavedTrips();
  const closetItems = useClosetItems();
  const personalProfile = usePersonalProfile();
  const userMeasurements = useUserMeasurements();
  const sizePrediction = useMemo(
    () => predictMenswearSizes(userMeasurements, personalProfile.bodyShape),
    [userMeasurements, personalProfile.bodyShape]
  );
  const mannequin = useMannequinConfig();
  const activeSkinMeta = useMemo(
    () => getSkinToneMeta(mannequin.skinTone),
    [mannequin.skinTone]
  );
  const activeHairMeta = useMemo(
    () => getHairColorMeta(mannequin.hairColor),
    [mannequin.hairColor]
  );
  const activeEyeMeta = useMemo(
    () => getEyeColorMeta(mannequin.eyeColor),
    [mannequin.eyeColor]
  );
  const activeFacialHairMeta = useMemo(
    () => getFacialHairMeta(mannequin.facialHair),
    [mannequin.facialHair]
  );
  const activeBodyShapeMeta = useMemo(
    () => getBodyShapeMeta(mannequin.bodyShape),
    [mannequin.bodyShape]
  );
  const personalEyeMeta = useMemo(
    () => getEyeColorMeta(personalProfile.eyeColor),
    [personalProfile.eyeColor]
  );
  const personalBodyShapeMeta = useMemo(
    () => getBodyShapeMeta(personalProfile.bodyShape),
    [personalProfile.bodyShape]
  );
  const inferredPersonalFromMannequin = useMemo(
    () => inferPersonalProfileFromMannequin(mannequin.skinTone, mannequin.hairColor),
    [mannequin.skinTone, mannequin.hairColor]
  );
  const isPersonalSyncedWithMannequin =
    personalProfile.enabled &&
    personalProfile.undertone === inferredPersonalFromMannequin.undertone &&
    personalProfile.contrast === inferredPersonalFromMannequin.contrast;
  const silhouetteSvgRef = useRef<SVGSVGElement | null>(null);

  const [localEditingOutfitId, setLocalEditingOutfitId] = useState<string | null>(null);
  const editingOutfitId =
    controlledEditingOutfitId !== undefined
      ? controlledEditingOutfitId
      : localEditingOutfitId;
  const setEditingOutfitId = (nextId: string | null) => {
    if (onSetEditingOutfitId) onSetEditingOutfitId(nextId);
    else setLocalEditingOutfitId(nextId);
  };

  const editingOutfit = useMemo(
    () =>
      editingOutfitId
        ? savedOutfits.find((item) => item.id === editingOutfitId) ?? null
        : null,
    [editingOutfitId, savedOutfits]
  );

  const [sandboxView, setSandboxView] = useState<'builder' | 'saved' | 'closet' | 'trip'>('builder');
  const [openToolbarMenu, setOpenToolbarMenu] = useState<'add' | 'share' | null>(null);

  useEffect(() => {
    if (!requestedView) return;
    if (requestedView === 'trip' && savedTrips.length === 0) {
      createTripPlan({
        name: 'Weekend in NYC',
        days: 3,
        weather: 'mild',
        vibes: ['casual', 'smart-casual'],
      });
    }
    setSandboxView(requestedView);
    onHandledRequestedView?.();
  }, [requestedView, savedTrips.length, onHandledRequestedView]);
  const toolbarMenuRef = useRef<HTMLDivElement | null>(null);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);

  useEffect(() => {
    if (!openToolbarMenu || typeof document === 'undefined') return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        toolbarMenuRef.current &&
        !toolbarMenuRef.current.contains(e.target as Node)
      ) {
        setOpenToolbarMenu(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenToolbarMenu(null);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [openToolbarMenu]);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [saveModalMode, setSaveModalMode] = useState<'new' | 'save-as-new'>('new');
  const [shareCopied, setShareCopied] = useState(false);
  const [personalizeOpen, setPersonalizeOpen] = useState(initialPersonalizeOpen);

  useEffect(() => {
    if (!initialPersonalizeOpen) return;
    setPersonalizeOpen(true);
    onHandledPersonalizeOpen?.();
  }, [initialPersonalizeOpen, onHandledPersonalizeOpen]);
  const [actionToast, setActionToast] = useState<{
    message: string;
    actionLabel?: string;
    onAction?: () => void;
  } | null>(null);
  const [exportingPng, setExportingPng] = useState(false);
  const [editorMode, setEditorMode] = useState<'garments' | 'accessories'>('garments');
  const [activeSlot, setActiveSlot] = useState<GarmentSlot>(
    types.outerType !== 'none' ? 'jacket' : 'top'
  );
  const [activeAccessory, setActiveAccessory] = useState<AccessoryFocus>('neckwear');
  const [lockedSlots, setLockedSlots] = useState<Set<GarmentSlot>>(() => new Set());
  const [lockedAccessories, setLockedAccessories] = useState<Set<AccessoryFocus>>(
    () => new Set()
  );
  const [matchSuit, setMatchSuit] = useState<boolean>(true);
  const [showAllPatternColors, setShowAllPatternColors] = useState(false);
  const [closetBuildCache, setClosetBuildCache] = useState<{
    key: string;
    index: number;
    results: ClosetOutfitResult[];
  } | null>(null);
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

  const analysis = useMemo(
    () => analyzeOutfit(outfit, personalProfile),
    [outfit, personalProfile]
  );
  const vStyle = verdictStyles(analysis.verdictTone);

  const clearSuggestions = () => {
    onClearLoadedLabel();
    setSuggestionBanner(null);
    setCachedSuggestions(null);
    setActionToast(null);
  };

  const handleSaveCurrentOutfit = (name: string, occasion?: OutfitOccasion) => {
    const entry = saveOutfitToWardrobe(outfit, name, occasion);
    setIsSaveModalOpen(false);
    setEditingOutfitId(null);
    setActionToast({
      message: `Saved "${entry.name}" to your wardrobe.`,
      actionLabel: 'View Saved Outfits',
      onAction: () => {
        setActionToast(null);
        setSandboxView('saved');
      },
    });
  };

  const handleUpdateEditingOutfit = () => {
    if (!editingOutfit) return;
    const updated = updateSavedOutfit(editingOutfit.id, { outfit });
    if (!updated) return;
    setEditingOutfitId(null);
    onClearLoadedLabel();
    setActionToast({
      message: `Updated "${updated.name}" (${updated.analysis.verdict} · ${updated.analysis.score}).`,
      actionLabel: 'View Saved Outfits',
      onAction: () => {
        setActionToast(null);
        setSandboxView('saved');
      },
    });
  };

  const handleCancelEdit = () => {
    setEditingOutfitId(null);
    onClearLoadedLabel();
    setActionToast({
      message: 'Exited edit mode. Your current pieces remain on the Sandbox canvas.',
    });
  };

  const handleUpdateSavedOutfitMeta = (
    id: string,
    name: string,
    occasion: OutfitOccasion | null
  ) => {
    const updated = updateSavedOutfit(id, { name, occasion });
    if (!updated) return;
    if (editingOutfitId === id) {
      onSetLoadedLabel?.(updated.name);
    }
    setActionToast({
      message: `Updated "${updated.name}"${updated.occasion ? ` · ${updated.occasion}` : ''}.`,
    });
  };

  const handleDeleteSavedOutfit = (id: string) => {
    const existing = savedOutfits.find((s) => s.id === id);
    deleteSavedOutfit(id);
    if (editingOutfitId === id) {
      setEditingOutfitId(null);
      onClearLoadedLabel();
    }
    if (existing) {
      setActionToast({ message: `Deleted "${existing.name}" from Saved Outfits.` });
    }
  };

  const handleLoadSavedOutfit = (entry: SavedOutfit) => {
    setSuggestionBanner(null);
    setCachedSuggestions(null);
    setActionToast(null);
    onChangeOutfit(cloneOutfitState(entry.outfit));
    setEditingOutfitId(entry.id);
    onClearLoadedLabel();
    setSandboxView('builder');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const toggleLockAccessory = (focus: AccessoryFocus) => {
    setLockedAccessories((prev) => {
      const next = new Set(prev);
      if (next.has(focus)) next.delete(focus);
      else next.add(focus);
      return next;
    });
  };

  const handleSetFit = (part: 'top' | 'bottoms', fit: GarmentFitType) => {
    clearSuggestions();
    onChangeOutfit({
      ...outfit,
      fits: {
        ...fits,
        [part]: fit,
      },
    });
  };

  const handleSetFabric = (slot: GarmentSlot, fabric: FabricType) => {
    clearSuggestions();
    onChangeOutfit({
      ...outfit,
      fabrics: {
        ...(outfit.fabrics ?? {}),
        [slot]: fabric,
      },
    });
  };

  const handleAddActiveSlotToCloset = () => {
    const res = addSandboxSlotToCloset(outfit, activeSlot);
    if (!res) return;
    setActionToast({
      message: res.alreadyExisted
        ? `"${res.item.nickname}" is already logged in My Closet.`
        : `Added "${res.item.nickname}" to My Closet.`,
      actionLabel: 'Open My Closet',
      onAction: () => {
        setActionToast(null);
        setSandboxView('closet');
      },
    });
  };

  const handleAddAccessoryToCloset = (focus: 'belt' | 'neckwear' | 'headwear') => {
    const acc = resolveAccessories(outfit);
    if (focus === 'belt') {
      const res = addSandboxSlotToCloset(outfit, 'belt');
      if (res) {
        setActionToast({
          message: res.alreadyExisted
            ? `"${res.item.nickname}" is already in My Closet.`
            : `Added "${res.item.nickname}" to My Closet.`,
          actionLabel: 'Open My Closet',
          onAction: () => {
            setActionToast(null);
            setSandboxView('closet');
          },
        });
      }
      return;
    }
    if (focus === 'neckwear' && acc.neckwear.type !== 'none') {
      const res = addClosetItem({
        slot: 'neckwear',
        garmentType: acc.neckwear.type,
        color: acc.neckwear.color,
        pattern: acc.neckwear.pattern,
        patternColor:
          acc.neckwear.pattern !== 'solid' ? acc.neckwear.patternColor : undefined,
      });
      setActionToast({
        message: res.alreadyExisted
          ? `"${res.item.nickname}" is already in My Closet.`
          : `Added "${res.item.nickname}" to My Closet.`,
        actionLabel: 'Open My Closet',
        onAction: () => {
          setActionToast(null);
          setSandboxView('closet');
        },
      });
      return;
    }
    if (focus === 'headwear' && acc.headwear.type !== 'none') {
      const res = addClosetItem({
        slot: 'headwear',
        garmentType: acc.headwear.type,
        color: acc.headwear.color,
      });
      setActionToast({
        message: res.alreadyExisted
          ? `"${res.item.nickname}" is already in My Closet.`
          : `Added "${res.item.nickname}" to My Closet.`,
        actionLabel: 'Open My Closet',
        onAction: () => {
          setActionToast(null);
          setSandboxView('closet');
        },
      });
    }
  };

  const handleBuildFromCloset = () => {
    const cacheKey = closetItems.map((i) => i.id).join('|');
    if (
      closetBuildCache &&
      closetBuildCache.key === cacheKey &&
      closetBuildCache.results.length > 0
    ) {
      const nextIdx = (closetBuildCache.index + 1) % closetBuildCache.results.length;
      const pick = closetBuildCache.results[nextIdx];
      onChangeOutfit(pick.outfit);
      onClearLoadedLabel();
      setSuggestionBanner(null);
      setSandboxView('builder');
      setClosetBuildCache({ ...closetBuildCache, index: nextIdx });
      setActionToast({
        message: `My Closet Fit (${nextIdx + 1}/${closetBuildCache.results.length}, Score ${
          pick.score
        }): ${pick.pieceNames.join(' + ')}`,
      });
      return;
    }

    const built = buildOutfitsFromCloset(closetItems, personalProfile);
    if (built.missingCoreSlots.length > 0) {
      setActionToast({
        message: `Add at least 1 ${built.missingCoreSlots.join(', ')} to My Closet to build owned outfits.`,
        actionLabel: 'Open My Closet',
        onAction: () => {
          setActionToast(null);
          setSandboxView('closet');
        },
      });
      return;
    }

    if (built.outfits.length === 0) return;
    const first = built.outfits[0];
    setClosetBuildCache({ key: cacheKey, index: 0, results: built.outfits });
    onChangeOutfit(first.outfit);
    onClearLoadedLabel();
    setSuggestionBanner(null);
    setSandboxView('builder');
    setActionToast({
      message: `My Closet Fit (1/${built.outfits.length}, Score ${first.score}): ${first.pieceNames.join(
        ' + '
      )}`,
    });
  };

  const handleWearClosetItem = (item: ClosetItem) => {
    onChangeOutfit(applyClosetItemToOutfit(outfit, item));
    setSandboxView('builder');
    setActionToast({ message: `Wearing "${item.nickname}" from My Closet.` });
  };

  const handleImportSaveToCloset = (payload: ImportedPiecePayload) => {
    const res = addClosetItem(payload);
    setIsImportModalOpen(false);
    setActionToast({
      message: res.alreadyExisted
        ? `"${res.item.nickname}" is already in My Closet.`
        : `Imported "${res.item.nickname}" into My Closet.`,
      actionLabel: 'Open My Closet',
      onAction: () => {
        setActionToast(null);
        setSandboxView('closet');
      },
    });
  };

  const handleImportLoadInSandbox = (
    payload: ImportedPiecePayload,
    alsoSaveToCloset: boolean
  ) => {
    let closetItem: ClosetItem;
    if (alsoSaveToCloset) {
      const res = addClosetItem(payload);
      closetItem = res.item;
    } else {
      closetItem = importedPayloadToClosetItem(payload);
    }

    onChangeOutfit(applyClosetItemToOutfit(outfit, closetItem));
    if (
      closetItem.slot === 'jacket' ||
      closetItem.slot === 'midLayer' ||
      closetItem.slot === 'top' ||
      closetItem.slot === 'bottoms' ||
      closetItem.slot === 'shoes'
    ) {
      setEditorMode('garments');
      setActiveSlot(closetItem.slot);
    } else {
      setEditorMode('accessories');
      setActiveAccessory(closetItem.slot);
    }
    setIsImportModalOpen(false);
    setSandboxView('builder');
    onClearLoadedLabel();
    setActionToast({
      message: alsoSaveToCloset
        ? `Saved "${closetItem.nickname}" to My Closet and loaded it into the Sandbox.`
        : `Loaded imported "${closetItem.nickname}" into the Sandbox.`,
      actionLabel: alsoSaveToCloset ? 'View in My Closet' : undefined,
      onAction: alsoSaveToCloset
        ? () => {
            setActionToast(null);
            setSandboxView('closet');
          }
        : undefined,
    });
  };

  const copyOutfitShareUrl = async (
    targetOutfit: OutfitState,
    options?: { updateBrowserUrl?: boolean; label?: string }
  ) => {
    const url = buildShareableOutfitUrl(targetOutfit);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const ta = document.createElement('textarea');
        ta.value = url;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      if (
        options?.updateBrowserUrl &&
        typeof window !== 'undefined' &&
        window.history?.replaceState
      ) {
        window.history.replaceState(null, '', url);
      }
      if (options?.updateBrowserUrl) {
        setShareCopied(true);
        window.setTimeout(() => setShareCopied(false), 1800);
      }
      setActionToast({
        message: options?.label
          ? `Outfit link copied to clipboard! (${options.label})`
          : 'Outfit link copied to clipboard!',
      });
    } catch {
      setActionToast({ message: `Share link ready: ${url}` });
    }
  };

  const handleCopyShareLink = () => {
    void copyOutfitShareUrl(outfit, { updateBrowserUrl: true });
  };

  const handleShareSavedOutfit = (entry: SavedOutfit) => {
    void copyOutfitShareUrl(entry.outfit, {
      updateBrowserUrl: false,
      label: entry.name,
    });
  };

  const handleSyncPersonalizeFromMannequin = () => {
    const inferred = inferPersonalProfileFromMannequin(
      mannequin.skinTone,
      mannequin.hairColor
    );
    updatePersonalProfile({
      enabled: true,
      undertone: inferred.undertone,
      contrast: inferred.contrast,
    });
    const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
    setActionToast({
      message: `Synced Personalize profile to ${cap(inferred.undertone)} Undertone · ${cap(
        inferred.contrast
      )} Contrast based on ${activeSkinMeta.shortLabel} skin & ${activeHairMeta.shortLabel} hair.`,
    });
  };

  const handleExportFitCard = async () => {
    if (!silhouetteSvgRef.current || exportingPng) return;
    try {
      setExportingPng(true);
      await exportOutfitFitCardPng(
        silhouetteSvgRef.current,
        outfit,
        analysis,
        loadedLabel ?? undefined,
        mannequin
      );
      setActionToast({
        message: mannequin.enabled
          ? 'Exported editorial Fit Card PNG with mannequin preview, hex swatches & verdict.'
          : 'Exported editorial Fit Card PNG with live silhouette, hex swatches & verdict.',
      });
    } catch {
      setActionToast({
        message: 'Could not export Fit Card in this browser—please try again.',
      });
    } finally {
      setExportingPng(false);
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

  const handleSetTrouserBreak = (nextBreak: TrouserBreakType) => {
    clearSuggestions();
    onChangeOutfit({ ...outfit, trouserBreak: nextBreak });
  };

  const handlePreviewGapItem = (rec: GapRecommendation) => {
    clearSuggestions();
    const syntheticItem: ClosetItem = {
      ...rec.previewItem,
      id: `gap-preview-${rec.id}`,
      createdAt: Date.now(),
    };
    const nextOutfit = applyClosetItemToOutfit(outfit, syntheticItem);
    onChangeOutfit({
      ...nextOutfit,
      ...(rec.recommendedBreak ? { trouserBreak: rec.recommendedBreak } : {}),
    });
    setEditorMode('garments');
    setActiveSlot(rec.slot);
    setSandboxView('builder');
    setActionToast({
      message: `Previewing "${rec.title}" in the Sandbox—see how it pairs with your outfit or log it to My Closet.`,
    });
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

    // Selecting a Denim Wash swatch activates subtle Denim twill texture automatically on fabric garments
    const pickedColor = getColor(colorId);
    let nextFabrics = outfit.fabrics;
    if (
      pickedColor.isDenim &&
      activeSlot !== 'shoes' &&
      activeSlot !== 'belt'
    ) {
      nextFabrics = {
        ...(outfit.fabrics ?? {}),
        [activeSlot]: 'denim',
      };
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
        fabrics: nextFabrics,
      });
      return;
    }

    onChangeOutfit({
      ...outfit,
      [activeSlot]: colorId,
      patterns: nextPatterns,
      fabrics: nextFabrics,
    });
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
      if (swap.accessoryAction === 'tie-knot-fix' && swap.toKnot) {
        onChangeOutfit({
          ...outfit,
          accessories: {
            ...acc,
            neckwear: {
              ...acc.neckwear,
              knot: swap.toKnot,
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
      if (swap.accessoryAction === 'eyewear-to-optical') {
        onChangeOutfit({
          ...outfit,
          accessories: {
            ...acc,
            eyewear: {
              ...acc.eyewear,
              lensMode: 'optical',
            },
          },
        });
        return;
      }
      if (swap.accessoryAction === 'sync-eyewear-metal' && swap.toFrameFinish) {
        onChangeOutfit({
          ...outfit,
          accessories: {
            ...acc,
            eyewear: {
              ...acc.eyewear,
              frameFinish: swap.toFrameFinish,
            },
          },
        });
        return;
      }
      if (swap.accessoryAction === 'eyewear-classic-lens') {
        onChangeOutfit({
          ...outfit,
          accessories: {
            ...acc,
            eyewear: {
              ...acc.eyewear,
              lensMode: 'sunglasses',
              lensTint: swap.toLensTint ?? 'smoke',
            },
          },
        });
        return;
      }
      if (swap.accessoryAction === 'socks-match-trousers') {
        onChangeOutfit({
          ...outfit,
          accessories: {
            ...acc,
            socks: {
              style: 'over-the-calf',
              color: outfit.bottoms,
              pattern: 'ribbed',
              patternColor: getDefaultSockPatternColor(outfit.bottoms),
            },
          },
        });
        return;
      }
      if (swap.accessoryAction === 'socks-no-show') {
        onChangeOutfit({
          ...outfit,
          accessories: {
            ...acc,
            socks: {
              ...acc.socks,
              style: 'no-show',
            },
          },
        });
        return;
      }
      if (swap.accessoryAction === 'trouser-break-fix' && swap.toBreak) {
        onChangeOutfit({
          ...outfit,
          trouserBreak: swap.toBreak,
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
    const spun = randomizeUnlockedOutfit(
      outfit,
      lockedSlots,
      lockedAccessories,
      personalProfile
    );
    onChangeOutfit(spun.outfit);
    onClearLoadedLabel();
    setSuggestionBanner(null);
    setCachedSuggestions(null);
    const totalLocks = lockedCount + lockedAccessories.size;
    setActionToast({
      message:
        totalLocks > 0
          ? `Spun unlocked pieces around ${totalLocks} locked ${
              totalLocks === 1 ? 'slot' : 'slots'
            } (${spun.label} · ${spun.score}/100).`
          : `Generated cohesive outfit (${spun.label} · ${spun.score}/100).`,
    });
  };

  const handleReset = () => {
    onChangeOutfit(DEFAULT_SANDBOX_OUTFIT);
    setEditingOutfitId(null);
    setLockedSlots(new Set());
    setLockedAccessories(new Set());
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
  const activeIsDenimGarment =
    (activeSlot === 'bottoms' &&
      (types.bottomsType === 'jeans' || types.bottomsType === 'denim-shorts')) ||
    (activeSlot === 'jacket' && types.outerType === 'denim-jacket');

  const secondaryColorOptions = useMemo(() => {
    const baseList = showAllPatternColors
      ? GARMENT_COLORS.map((c) => c.id)
      : PATTERN_COLOR_PRESETS;
    return baseList.filter((id) => id !== activePrimaryColorId);
  }, [showAllPatternColors, activePrimaryColorId]);

  return (
    <div className="space-y-6">
      {/* Top editorial intro bar — stacked title block above wrapping action toolbar */}
      <div className="flex flex-col gap-4 border-b border-[#E2E0D8] pb-5">
        <div className="max-w-3xl">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7A7770]">
            01 / Interactive Outfit Sandbox
          </p>
          <h1 className="mt-1 font-serif text-3xl leading-[1.12] tracking-[-0.01em] text-[#1A1A19] sm:text-4xl">
            Compose silhouettes, patterns, and garment tones.
          </h1>
        </div>

        {/* Two-Tier Hierarchical Toolbar: Tier 1 Active Outfit Actions + Tier 2 My Workspace Strip */}
        <div ref={toolbarMenuRef} className="space-y-3">
          {/* TIER 1: Active Outfit Toolbar (Left: Style & Build | Right: Save, Share & Reset) */}
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between md:gap-3">
            {/* Primary CTA (Full-width top row on mobile; Left-group anchor on md+) */}
            <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-2">
              {sandboxView === 'builder' && (
                <button
                  type="button"
                  onClick={() => {
                    setOpenToolbarMenu(null);
                    handleSuggestMatch();
                  }}
                  className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-full bg-[#1A1A19] px-4 py-2 text-xs font-medium text-[#F5F4F0] transition hover:bg-[#333330] active:scale-[0.99] md:min-h-[36px] md:w-auto"
                >
                  <Sparkles className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    {suggestionBanner ? 'Next Matching Idea' : 'Suggest Matching Piece'}
                  </span>
                </button>
              )}

              {/* Desktop Left Secondary Buttons (Randomize + Add / Build Dropdown) */}
              {sandboxView === 'builder' && (
                <div className="hidden md:flex md:items-center md:gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setOpenToolbarMenu(null);
                      handleRandomize();
                    }}
                    title="Randomize unlocked garments & accessories while keeping locked pieces fixed"
                    className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-full border border-[#D8D5CC] bg-white px-3.5 py-1.5 text-xs font-medium text-[#1A1A19] transition hover:border-[#1A1A19]"
                  >
                    <Shuffle className="h-3.5 w-3.5 shrink-0" />
                    <span>Randomize</span>
                  </button>

                  <div className="relative">
                    <button
                      type="button"
                      aria-haspopup="menu"
                      aria-expanded={openToolbarMenu === 'add'}
                      onClick={() =>
                        setOpenToolbarMenu((cur) => (cur === 'add' ? null : 'add'))
                      }
                      className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                        openToolbarMenu === 'add'
                          ? 'border-[#1A1A19] bg-[#FAF9F6] text-[#1A1A19]'
                          : 'border-[#D8D5CC] bg-white text-[#464540] hover:border-[#1A1A19] hover:text-[#1A1A19]'
                      }`}
                    >
                      <Plus className="h-3.5 w-3.5 shrink-0" />
                      <span>Add / Build</span>
                      <ChevronDown
                        className={`h-3 w-3 shrink-0 transition-transform ${
                          openToolbarMenu === 'add' ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {openToolbarMenu === 'add' && (
                      <div
                        role="menu"
                        aria-label="Add or build outfit actions"
                        className="absolute left-0 z-30 mt-1.5 w-64 rounded-xl border border-[#D8D5CC] bg-white p-1.5 shadow-[0_8px_24px_rgba(26,26,25,0.1)]"
                      >
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setOpenToolbarMenu(null);
                            setIsImportModalOpen(true);
                          }}
                          className="flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left transition hover:bg-[#FAF9F6]"
                        >
                          <Camera className="mt-0.5 h-4 w-4 shrink-0 text-[#464540]" />
                          <div>
                            <div className="text-xs font-semibold text-[#1A1A19]">
                              Import Piece
                            </div>
                            <div className="text-[11px] text-[#66645E]">
                              Upload photo, paste screenshot, or store URL
                            </div>
                          </div>
                        </button>

                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setOpenToolbarMenu(null);
                            handleBuildFromCloset();
                          }}
                          className="flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left transition hover:bg-[#FAF9F6]"
                        >
                          <Layers className="mt-0.5 h-4 w-4 shrink-0 text-[#464540]" />
                          <div>
                            <div className="text-xs font-semibold text-[#1A1A19]">
                              Build from My Closet
                            </div>
                            <div className="text-[11px] text-[#66645E]">
                              Generate fits from your {closetItems.length} logged pieces
                            </div>
                          </div>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Compact Single Secondary Row on Mobile | Right Group (Save, Share / Export & Reset) on Desktop */}
            <div className="flex items-center justify-between gap-1.5 md:justify-end md:gap-2">
              {/* Mobile-only Left Secondary Controls (Randomize + Add/Build ▾) */}
              {sandboxView === 'builder' && (
                <div className="flex items-center gap-1.5 md:hidden">
                  <button
                    type="button"
                    onClick={() => {
                      setOpenToolbarMenu(null);
                      handleRandomize();
                    }}
                    title="Randomize unlocked garments & accessories"
                    className="inline-flex min-h-[36px] items-center justify-center gap-1 rounded-full border border-[#D8D5CC] bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#1A1A19] whitespace-nowrap transition hover:border-[#1A1A19]"
                  >
                    <Shuffle className="h-3.5 w-3.5 shrink-0" />
                    <span>Randomize</span>
                  </button>

                  <div className="relative">
                    <button
                      type="button"
                      aria-haspopup="menu"
                      aria-expanded={openToolbarMenu === 'add'}
                      onClick={() =>
                        setOpenToolbarMenu((cur) => (cur === 'add' ? null : 'add'))
                      }
                      className={`inline-flex min-h-[36px] items-center justify-center gap-1 rounded-full border px-2.5 py-1.5 text-[11px] font-medium whitespace-nowrap transition ${
                        openToolbarMenu === 'add'
                          ? 'border-[#1A1A19] bg-[#FAF9F6] text-[#1A1A19]'
                          : 'border-[#D8D5CC] bg-white text-[#464540] hover:border-[#1A1A19] hover:text-[#1A1A19]'
                      }`}
                    >
                      <Plus className="h-3 w-3 shrink-0" />
                      <span>Add/Build</span>
                      <ChevronDown
                        className={`h-3 w-3 shrink-0 transition-transform ${
                          openToolbarMenu === 'add' ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {openToolbarMenu === 'add' && (
                      <div
                        role="menu"
                        aria-label="Add or build outfit actions"
                        className="absolute left-0 z-30 mt-1.5 w-60 rounded-xl border border-[#D8D5CC] bg-white p-1.5 shadow-[0_8px_24px_rgba(26,26,25,0.12)]"
                      >
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setOpenToolbarMenu(null);
                            setIsImportModalOpen(true);
                          }}
                          className="flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left transition hover:bg-[#FAF9F6]"
                        >
                          <Camera className="mt-0.5 h-4 w-4 shrink-0 text-[#464540]" />
                          <div>
                            <div className="text-xs font-semibold text-[#1A1A19]">
                              Import Piece
                            </div>
                            <div className="text-[11px] text-[#66645E]">
                              Photo, screenshot, or store link
                            </div>
                          </div>
                        </button>

                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setOpenToolbarMenu(null);
                            handleBuildFromCloset();
                          }}
                          className="flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left transition hover:bg-[#FAF9F6]"
                        >
                          <Layers className="mt-0.5 h-4 w-4 shrink-0 text-[#464540]" />
                          <div>
                            <div className="text-xs font-semibold text-[#1A1A19]">
                              Build from My Closet
                            </div>
                            <div className="text-[11px] text-[#66645E]">
                              Use your {closetItems.length} logged items
                            </div>
                          </div>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Right Group: Save / Update + Share / Export ▾ + Reset Icon */}
              <div className="flex items-center gap-1.5 md:gap-2">
                {editingOutfit ? (
                  <button
                    type="button"
                    onClick={() => {
                      setOpenToolbarMenu(null);
                      handleUpdateEditingOutfit();
                    }}
                    className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-full bg-[#28472D] px-3 py-1.5 text-[11px] font-medium text-[#F5F4F0] whitespace-nowrap transition hover:bg-[#1E3622] md:px-3.5 md:text-xs"
                  >
                    <BookmarkCheck className="h-3.5 w-3.5 shrink-0" />
                    <span className="sm:hidden">Update</span>
                    <span className="hidden sm:inline">Update Outfit</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setOpenToolbarMenu(null);
                      setSaveModalMode('new');
                      setIsSaveModalOpen(true);
                    }}
                    className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-full border border-[#1A1A19] bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#1A1A19] whitespace-nowrap transition hover:bg-[#1A1A19] hover:text-[#F5F4F0] sm:px-3.5 sm:text-xs"
                  >
                    <BookmarkPlus className="h-3.5 w-3.5 shrink-0" />
                    <span className="sm:hidden">Save</span>
                    <span className="hidden sm:inline">Save Outfit</span>
                  </button>
                )}

                {/* Share / Export Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    aria-haspopup="menu"
                    aria-expanded={openToolbarMenu === 'share'}
                    onClick={() =>
                      setOpenToolbarMenu((cur) => (cur === 'share' ? null : 'share'))
                    }
                    className={`inline-flex min-h-[36px] items-center justify-center gap-1 rounded-full border px-2.5 py-1.5 text-[11px] font-medium whitespace-nowrap transition sm:gap-1.5 sm:px-3.5 sm:text-xs ${
                      shareCopied
                        ? 'border-[#C9D8C5] bg-[#E9EFE7] text-[#28472D]'
                        : openToolbarMenu === 'share'
                        ? 'border-[#1A1A19] bg-[#FAF9F6] text-[#1A1A19]'
                        : 'border-[#D8D5CC] bg-white text-[#1A1A19] hover:border-[#1A1A19]'
                    }`}
                  >
                    {shareCopied ? (
                      <Check className="h-3.5 w-3.5 shrink-0" />
                    ) : (
                      <Share2 className="h-3.5 w-3.5 shrink-0" />
                    )}
                    <span className="sm:hidden">
                      {shareCopied ? 'Copied' : 'Share'}
                    </span>
                    <span className="hidden sm:inline">
                      {shareCopied
                        ? 'Link Copied'
                        : exportingPng
                        ? 'Exporting…'
                        : 'Share / Export'}
                    </span>
                    <ChevronDown
                      className={`h-3 w-3 shrink-0 transition-transform ${
                        openToolbarMenu === 'share' ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {openToolbarMenu === 'share' && (
                    <div
                      role="menu"
                      aria-label="Share and export outfit"
                      className="absolute right-0 z-30 mt-1.5 w-56 rounded-xl border border-[#D8D5CC] bg-white p-1.5 shadow-[0_8px_24px_rgba(26,26,25,0.12)]"
                    >
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setOpenToolbarMenu(null);
                          handleCopyShareLink();
                        }}
                        className="flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left transition hover:bg-[#FAF9F6]"
                      >
                        <Link2 className="mt-0.5 h-4 w-4 shrink-0 text-[#464540]" />
                        <div>
                          <div className="text-xs font-semibold text-[#1A1A19]">
                            Copy Share Link
                          </div>
                          <div className="text-[11px] text-[#66645E]">
                            Direct URL to this exact outfit
                          </div>
                        </div>
                      </button>

                      {sandboxView === 'builder' && (
                        <button
                          type="button"
                          role="menuitem"
                          disabled={exportingPng}
                          onClick={() => {
                            setOpenToolbarMenu(null);
                            handleExportFitCard();
                          }}
                          className="flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left transition hover:bg-[#FAF9F6] disabled:opacity-50"
                        >
                          <Download className="mt-0.5 h-4 w-4 shrink-0 text-[#464540]" />
                          <div>
                            <div className="text-xs font-semibold text-[#1A1A19]">
                              Export Fit Card (PNG)
                            </div>
                            <div className="text-[11px] text-[#66645E]">
                              Clean editorial outfit spec card
                            </div>
                          </div>
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Compact Icon-Only Reset Button */}
                {sandboxView === 'builder' && (
                  <button
                    type="button"
                    onClick={() => {
                      setOpenToolbarMenu(null);
                      handleReset();
                    }}
                    title="Reset Outfit"
                    aria-label="Reset Outfit"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E2E0D8] bg-transparent text-[#7A7770] transition hover:border-[#BDB9AE] hover:bg-[#ECEAE4] hover:text-[#1A1A19]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* TIER 2: Dedicated "My Workspace" Bar (Saved, My Closet, Trip Planner) */}
          <div className="flex flex-col gap-2 border-t border-[#ECEAE4] pt-3 sm:flex-row sm:items-center sm:justify-between">
            <span className="hidden font-mono text-[10px] uppercase tracking-[0.12em] text-[#7A7770] sm:inline">
              My Workspace
            </span>

            <div
              role="tablist"
              aria-label="My Workspace drawers"
              className="grid w-full grid-cols-3 gap-1 rounded-xl border border-[#DFDDD5] bg-[#ECEAE4]/75 p-1 sm:inline-flex sm:w-auto"
            >
              <button
                type="button"
                role="tab"
                aria-selected={sandboxView === 'saved'}
                onClick={() => {
                  setOpenToolbarMenu(null);
                  setSandboxView((v) => (v === 'saved' ? 'builder' : 'saved'));
                }}
                className={`flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-[11.5px] font-medium whitespace-nowrap transition sm:px-3.5 sm:text-xs ${
                  sandboxView === 'saved'
                    ? 'border border-[#E2E0D8] bg-white text-[#1A1A19] shadow-[0_1px_2px_rgba(26,26,25,0.06)]'
                    : 'border border-transparent text-[#5E5C56] hover:text-[#1A1A19]'
                }`}
              >
                <Bookmark className="h-3.5 w-3.5 shrink-0" />
                <span>Saved</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 font-mono text-[9.5px] leading-none ${
                    sandboxView === 'saved'
                      ? 'bg-[#1A1A19] text-[#F5F4F0]'
                      : 'bg-white/85 text-[#464540]'
                  }`}
                >
                  {savedOutfits.length}
                </span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={sandboxView === 'closet'}
                onClick={() => {
                  setOpenToolbarMenu(null);
                  setSandboxView((v) => (v === 'closet' ? 'builder' : 'closet'));
                }}
                className={`flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-[11.5px] font-medium whitespace-nowrap transition sm:px-3.5 sm:text-xs ${
                  sandboxView === 'closet'
                    ? 'border border-[#E2E0D8] bg-white text-[#1A1A19] shadow-[0_1px_2px_rgba(26,26,25,0.06)]'
                    : 'border border-transparent text-[#5E5C56] hover:text-[#1A1A19]'
                }`}
              >
                <Shirt className="h-3.5 w-3.5 shrink-0" />
                <span>My Closet</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 font-mono text-[9.5px] leading-none ${
                    sandboxView === 'closet'
                      ? 'bg-[#1A1A19] text-[#F5F4F0]'
                      : 'bg-white/85 text-[#464540]'
                  }`}
                >
                  {closetItems.length}
                </span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={sandboxView === 'trip'}
                onClick={() => {
                  setOpenToolbarMenu(null);
                  if (sandboxView === 'trip') {
                    setSandboxView('builder');
                  } else {
                    if (savedTrips.length === 0) {
                      createTripPlan({
                        name: 'Weekend in NYC',
                        days: 3,
                        weather: 'mild',
                        vibes: ['casual', 'smart-casual'],
                      });
                    }
                    setSandboxView('trip');
                  }
                }}
                title="Plan day-by-day trip outfits and build a deduplicated packing checklist"
                className={`flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-[11.5px] font-medium whitespace-nowrap transition sm:px-3.5 sm:text-xs ${
                  sandboxView === 'trip'
                    ? 'border border-[#E2E0D8] bg-white text-[#1A1A19] shadow-[0_1px_2px_rgba(26,26,25,0.06)]'
                    : 'border border-transparent text-[#5E5C56] hover:text-[#1A1A19]'
                }`}
              >
                <Luggage className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">Trip Planner</span>
                {savedTrips.length > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 font-mono text-[9.5px] leading-none ${
                      sandboxView === 'trip'
                        ? 'bg-[#1A1A19] text-[#F5F4F0]'
                        : 'bg-white/85 text-[#464540]'
                    }`}
                  >
                    {savedTrips.length}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Active Saved Outfit Edit Mode Indicator Banner */}
      {editingOutfit && sandboxView === 'builder' && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#C9D8C5] bg-[#F3F8F2] px-4 py-2.5 text-xs text-[#28472D]">
          <div className="flex flex-wrap items-center gap-2">
            <Pencil className="h-3.5 w-3.5 shrink-0 text-[#28472D]" />
            <span>
              Editing:{' '}
              <strong className="font-semibold text-[#1A1A19]">
                {editingOutfit.name}
              </strong>
            </span>
            {editingOutfit.occasion && (
              <span className="rounded-full border border-[#C9D8C5] bg-white/85 px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.07em] text-[#28472D]">
                {editingOutfit.occasion}
              </span>
            )}
            <span className="hidden text-[#4C6650] sm:inline">
              — tweak any piece below, then update or save as new.
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleUpdateEditingOutfit}
              className="rounded-full bg-[#28472D] px-3 py-1 text-[11px] font-medium text-[#F5F4F0] transition hover:bg-[#1E3622]"
            >
              Update Saved Outfit
            </button>
            <button
              type="button"
              onClick={() => {
                setSaveModalMode('save-as-new');
                setIsSaveModalOpen(true);
              }}
              className="rounded-full border border-[#B5CCB1] bg-white px-2.5 py-1 text-[11px] font-medium text-[#28472D] transition hover:border-[#28472D]"
            >
              Save as New
            </button>
            <button
              type="button"
              onClick={handleCancelEdit}
              className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#4C6650] hover:text-[#1A1A19]"
            >
              Cancel Edit
            </button>
          </div>
        </div>
      )}

      {/* Compact Optional "Personalize" Skin Tone & Hair Contrast Profile Bar */}
      {sandboxView === 'builder' && (
        <div className="rounded-xl border border-[#DFDDD5] bg-white px-4 py-2.5 shadow-[0_1px_2px_rgba(26,26,25,0.02)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <UserCheck
                className={`h-4 w-4 ${
                  personalProfile.enabled ? 'text-[#3B6241]' : 'text-[#8A8780]'
                }`}
              />
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
                Personalize
              </span>
              {personalProfile.enabled ? (
                <span className="inline-flex flex-wrap items-center gap-1.5 rounded-full border border-[#C9D8C5] bg-[#E9EFE7] px-2.5 py-0.5 text-[11px] font-medium text-[#28472D]">
                  <span>
                    {personalProfile.undertone[0].toUpperCase() +
                      personalProfile.undertone.slice(1)}{' '}
                    Undertone ·{' '}
                    {personalProfile.contrast[0].toUpperCase() +
                      personalProfile.contrast.slice(1)}{' '}
                    Contrast
                  </span>
                  <span className="text-[#8DA88E]">·</span>
                  <span className="inline-flex items-center gap-1">
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-black/20"
                      style={{ backgroundColor: personalEyeMeta.hex }}
                    />
                    <span>{personalEyeMeta.shortLabel} Eyes</span>
                  </span>
                  <span className="text-[#8DA88E]">·</span>
                  <span>{personalBodyShapeMeta.shortLabel}</span>
                  {sizePrediction.compactSummary && (
                    <>
                      <span className="text-[#8DA88E]">·</span>
                      <span className="font-mono text-[10px]">
                        {sizePrediction.compactSummary}
                      </span>
                    </>
                  )}
                </span>
              ) : sizePrediction.compactSummary ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DFDDD5] bg-[#FAF9F6] px-2.5 py-0.5 text-[11px] font-medium text-[#1A1A19]">
                  <Ruler className="h-3 w-3 text-[#5E5C56]" />
                  <span className="font-mono text-[10.5px]">
                    {sizePrediction.compactSummary}
                  </span>
                  <span className="text-[10.5px] font-normal text-[#66645E]">
                    ({sizePrediction.accuracyMode === 'tape-verified' ? 'Tape-Verified' : 'Est.'})
                  </span>
                </span>
              ) : (
                <span className="text-xs text-[#66645E]">
                  Set your skin undertone, contrast, eye color, body shape &amp; measurements
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {personalProfile.enabled && (
                <button
                  type="button"
                  onClick={() =>
                    updatePersonalProfile({ enabled: false })
                  }
                  className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#8A8780] hover:text-[#1A1A19]"
                >
                  Turn Off
                </button>
              )}
              <button
                type="button"
                onClick={() => setPersonalizeOpen((v) => !v)}
                className="inline-flex items-center gap-1 rounded-full border border-[#DCDAD1] bg-[#FAF9F6] px-3 py-1 text-[11px] font-medium text-[#1A1A19] transition hover:border-[#1A1A19] hover:bg-white"
              >
                <span>
                  {personalizeOpen
                    ? 'Hide'
                    : personalProfile.enabled
                    ? 'Edit Profile'
                    : 'Set Up'}
                </span>
                {personalizeOpen ? (
                  <ChevronUp className="h-3 w-3" />
                ) : (
                  <ChevronDown className="h-3 w-3" />
                )}
              </button>
            </div>
          </div>

          {personalizeOpen && (
            <div className="mt-3 grid grid-cols-1 gap-4 border-t border-[#ECEAE4] pt-3 sm:grid-cols-2">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
                    Skin Undertone
                  </span>
                  <span className="text-[10.5px] text-[#75726B]">
                    {SKIN_UNDERTONES.find((u) => u.id === personalProfile.undertone)?.hint}
                  </span>
                </div>
                <div className="mt-2 flex gap-1.5">
                  {SKIN_UNDERTONES.map((u) => {
                    const active =
                      personalProfile.enabled && personalProfile.undertone === u.id;
                    return (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() =>
                          updatePersonalProfile({ enabled: true, undertone: u.id })
                        }
                        className={`flex-1 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                          active
                            ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                            : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#464540] hover:border-[#BDB9AE] hover:bg-white'
                        }`}
                      >
                        {u.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
                    Hair-to-Skin Contrast
                  </span>
                  <span className="truncate text-[10.5px] text-[#75726B]">
                    {CONTRAST_LEVELS.find((c) => c.id === personalProfile.contrast)?.hint}
                  </span>
                </div>
                <div className="mt-2 flex gap-1.5">
                  {CONTRAST_LEVELS.map((c) => {
                    const active =
                      personalProfile.enabled && personalProfile.contrast === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() =>
                          updatePersonalProfile({ enabled: true, contrast: c.id })
                        }
                        className={`flex-1 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                          active
                            ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                            : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#464540] hover:border-[#BDB9AE] hover:bg-white'
                        }`}
                      >
                        {c.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Eye Color Picker (Synced with Mannequin & Match Analyzer) */}
              <div className="border-t border-[#ECEAE4] pt-3 sm:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
                      Eye Color
                    </span>
                    <span className="text-[11px] font-medium text-[#1A1A19]">
                      {personalEyeMeta.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="hidden text-[10.5px] text-[#75726B] sm:inline">
                      {personalEyeMeta.popSummary}
                    </span>
                    {onOpenEyewearGuide && (
                      <button
                        type="button"
                        onClick={onOpenEyewearGuide}
                        className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[#5E5C56] hover:text-[#1A1A19]"
                      >
                        <span>Eye Pop Guide</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {EYE_COLORS.map((eye) => {
                    const active = personalProfile.eyeColor === eye.id;
                    return (
                      <button
                        key={`pers-eye-${eye.id}`}
                        type="button"
                        onClick={() =>
                          updateSyncedEyeColor(eye.id, { enablePersonalize: true })
                        }
                        title={eye.popSummary}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                          active
                            ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                            : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#464540] hover:border-[#BDB9AE] hover:bg-white'
                        }`}
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-black/25 shadow-inner"
                          style={{
                            background: `radial-gradient(circle at 38% 36%, ${eye.fleckHex} 0%, ${eye.hex} 58%, ${eye.ringHex} 100%)`,
                          }}
                        />
                        <span>{eye.shortLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

                {/* Body Shape Selector (Synced with Mannequin & Match Analyzer) */}
              <div className="border-t border-[#ECEAE4] pt-3 sm:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
                      Body Shape
                    </span>
                    <span className="text-[11px] font-medium text-[#1A1A19]">
                      {personalBodyShapeMeta.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="hidden text-[10.5px] text-[#75726B] sm:inline">
                      {personalBodyShapeMeta.proportionSummary}
                    </span>
                    {onOpenFitGuide && (
                      <button
                        type="button"
                        onClick={onOpenFitGuide}
                        className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[#5E5C56] hover:text-[#1A1A19]"
                      >
                        <span>Body Shapes Guide</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {BODY_SHAPES.map((shape) => {
                    const active = personalProfile.bodyShape === shape.id;
                    return (
                      <button
                        key={`pers-shape-${shape.id}`}
                        type="button"
                        onClick={() =>
                          updateSyncedBodyShape(shape.id, { enablePersonalize: true })
                        }
                        title={shape.proportionSummary}
                        className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                          active
                            ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                            : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#464540] hover:border-[#BDB9AE] hover:bg-white'
                        }`}
                      >
                        {shape.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Synchronized Mannequin Skin Tone & Hair Color Controls */}
              <div className="border-t border-[#ECEAE4] pt-3 sm:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
                      Studio Mannequin Appearance
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateMannequinConfig({ enabled: !mannequin.enabled })
                      }
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#DCDAD1] bg-[#FAF9F6] px-2.5 py-0.5 text-[10.5px] font-medium text-[#1A1A19] transition hover:border-[#1A1A19] hover:bg-white"
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          mannequin.enabled ? 'bg-[#3B6241]' : 'bg-[#C4C0B5]'
                        }`}
                      />
                      <span>Mannequin: {mannequin.enabled ? 'On' : 'Off'}</span>
                    </button>
                  </div>

                  {isPersonalSyncedWithMannequin ? (
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.07em] text-[#28472D]">
                      <Check className="h-3 w-3" />
                      <span>Profile synced</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSyncPersonalizeFromMannequin}
                      className="inline-flex items-center gap-1 rounded-full border border-[#C9D8C5] bg-[#E9EFE7] px-2.5 py-0.5 text-[10.5px] font-medium text-[#28472D] transition hover:border-[#28472D]"
                    >
                      <Sparkles className="h-2.5 w-2.5" />
                      <span>
                        Match to Skin &amp; Hair (
                        {inferredPersonalFromMannequin.undertone[0].toUpperCase() +
                          inferredPersonalFromMannequin.undertone.slice(1)}{' '}
                        ·{' '}
                        {inferredPersonalFromMannequin.contrast[0].toUpperCase() +
                          inferredPersonalFromMannequin.contrast.slice(1)}
                        )
                      </span>
                    </button>
                  )}
                </div>

                <div className="mt-2.5 flex flex-wrap items-center gap-x-6 gap-y-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="mr-1 font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#7A7770]">
                      Skin: {activeSkinMeta.shortLabel}
                    </span>
                    {MANNEQUIN_SKIN_TONES.map((tone) => {
                      const active = mannequin.skinTone === tone.id;
                      return (
                        <button
                          key={`pers-skin-${tone.id}`}
                          type="button"
                          title={tone.label}
                          aria-label={`Skin tone: ${tone.label}`}
                          onClick={() =>
                            updateMannequinConfig({ enabled: true, skinTone: tone.id })
                          }
                          className={`h-5 w-5 rounded-full border transition-transform hover:scale-110 ${
                            active
                              ? 'border-[#1A1A19] ring-2 ring-[#1A1A19] ring-offset-1'
                              : 'border-[#1A1A19]/20'
                          }`}
                          style={{ backgroundColor: tone.hex }}
                        />
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="mr-1 font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#7A7770]">
                      Hair: {activeHairMeta.shortLabel}
                    </span>
                    {MANNEQUIN_HAIR_COLORS.map((hair) => {
                      const active = mannequin.hairColor === hair.id;
                      return (
                        <button
                          key={`pers-hair-${hair.id}`}
                          type="button"
                          title={hair.label}
                          aria-label={`Hair color: ${hair.label}`}
                          onClick={() =>
                            updateMannequinConfig({ enabled: true, hairColor: hair.id })
                          }
                          className={`relative flex h-5 w-5 items-center justify-center rounded-full border transition-transform hover:scale-110 ${
                            active
                              ? 'border-[#1A1A19] ring-2 ring-[#1A1A19] ring-offset-1'
                              : 'border-[#1A1A19]/20'
                          }`}
                          style={{
                            backgroundColor: hair.hex ?? '#F5F4F0',
                          }}
                        >
                          {hair.hex === null && (
                            <span className="h-[1.5px] w-3.5 -rotate-45 rounded-full bg-[#7A7770]" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Facial Hair Selector (Synced with Mannequin Preview) */}
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#7A7770]">
                    Facial Hair: {activeFacialHairMeta.shortLabel}
                  </span>
                  {MANNEQUIN_FACIAL_HAIR_STYLES.map((fh) => {
                    const active = mannequin.facialHair === fh.id;
                    return (
                      <button
                        key={`pers-fh-${fh.id}`}
                        type="button"
                        title={fh.note}
                        onClick={() =>
                          updateMannequinConfig({ enabled: true, facialHair: fh.id })
                        }
                        className={`rounded-md border px-2 py-0.5 text-[10.5px] font-medium transition ${
                          active
                            ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                            : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#464540] hover:border-[#BDB9AE] hover:bg-white'
                        }`}
                      >
                        {fh.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* My Measurements & Smart Clothing Size Predictor */}
              <MeasurementsEditor
                bodyShape={personalProfile.bodyShape}
                onOpenSizingGuide={onOpenSizingGuide}
              />
            </div>
          )}
        </div>
      )}

      {/* Status toast for action confirmations, loaded palette, or suggestion */}
      {(actionToast || loadedLabel || suggestionBanner) && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DFDDD5] bg-white px-4 py-2.5 text-xs text-[#3D3C38]">
          {actionToast ? (
            <div className="flex flex-wrap items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#3B6241]" />
              <span>{actionToast.message}</span>
              {actionToast.actionLabel && actionToast.onAction && (
                <button
                  type="button"
                  onClick={actionToast.onAction}
                  className="inline-flex items-center gap-0.5 font-medium text-[#1A1A19] underline decoration-[#BDB9AE] underline-offset-2 hover:decoration-[#1A1A19]"
                >
                  <span>{actionToast.actionLabel}</span>
                  <ArrowUpRight className="h-3 w-3" />
                </button>
              )}
            </div>
          ) : loadedLabel ? (
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#1A1A19]" />
              <span>
                Loaded <strong className="font-semibold text-[#1A1A19]">{loadedLabel}</strong> into
                the Sandbox. Customize any silhouette, fit, fabric, pattern, or color below.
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
              setActionToast(null);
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
          editingOutfitId={editingOutfit?.id ?? null}
          onLoadOutfit={handleLoadSavedOutfit}
          onEditOutfitInSandbox={handleLoadSavedOutfit}
          onUpdateOutfitMeta={handleUpdateSavedOutfitMeta}
          onShareOutfit={handleShareSavedOutfit}
          onDeleteOutfit={handleDeleteSavedOutfit}
          onBackToBuilder={() => setSandboxView('builder')}
          onOpenSaveCurrent={() => {
            setSaveModalMode('new');
            setIsSaveModalOpen(true);
          }}
        />
      ) : sandboxView === 'closet' ? (
        <ClosetPanel
          items={closetItems}
          currentOutfit={outfit}
          onWearItem={handleWearClosetItem}
          onPreviewGapItem={handlePreviewGapItem}
          onBuildFromCloset={handleBuildFromCloset}
          onBackToBuilder={() => setSandboxView('builder')}
          onOpenImportPiece={() => setIsImportModalOpen(true)}
        />
      ) : sandboxView === 'trip' ? (
        <TripPlannerPanel
          trips={savedTrips}
          currentOutfit={outfit}
          savedOutfits={savedOutfits}
          closetItems={closetItems}
          onLoadOutfitInSandbox={(nextOutfit, label) => {
            setSuggestionBanner(null);
            setCachedSuggestions(null);
            setActionToast(null);
            onChangeOutfit(cloneOutfitState(nextOutfit));
            setEditingOutfitId(null);
            onSetLoadedLabel?.(label);
            setSandboxView('builder');
            if (typeof window !== 'undefined') {
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          onBackToBuilder={() => setSandboxView('builder')}
          onOpenLaundryGuide={onOpenLaundryGuide}
          onOpenPackingGuide={onOpenPackingGuide}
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

                <button
                  type="button"
                  onClick={() =>
                    updateMannequinConfig({ enabled: !mannequin.enabled })
                  }
                  title="Toggle minimalist model figure underneath garments to judge colors against skin tones"
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                    mannequin.enabled
                      ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                      : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#1A1A19] hover:border-[#C7C4BA]'
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full transition-colors ${
                      mannequin.enabled ? 'bg-[#8FD19E]' : 'bg-[#C4C0B5]'
                    }`}
                  />
                  <span>Mannequin: {mannequin.enabled ? 'On' : 'Off'}</span>
                </button>
              </div>
            </div>

            {/* Compact Skin Tone & Hair Color Swatch Row (visible when Mannequin is active) */}
            {mannequin.enabled && (
              <div className="mt-3 rounded-xl border border-[#EAE8E1] bg-[#FAF9F6] px-3 py-2.5">
                <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2.5">
                  {/* Skin Tone Swatches */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-mono text-[9.5px] uppercase tracking-[0.09em] text-[#7A7770]">
                      Skin
                    </span>
                    <div className="flex items-center gap-1.5">
                      {MANNEQUIN_SKIN_TONES.map((tone) => {
                        const active = mannequin.skinTone === tone.id;
                        return (
                          <button
                            key={tone.id}
                            type="button"
                            title={tone.label}
                            aria-label={`Mannequin skin tone: ${tone.label}`}
                            aria-pressed={active}
                            onClick={() => updateMannequinConfig({ skinTone: tone.id })}
                            className={`h-5 w-5 rounded-full border transition-transform hover:scale-110 ${
                              active
                                ? 'border-[#1A1A19] ring-2 ring-[#1A1A19] ring-offset-1'
                                : 'border-[#1A1A19]/20'
                            }`}
                            style={{ backgroundColor: tone.hex }}
                          />
                        );
                      })}
                    </div>
                    <span className="ml-0.5 text-[11px] font-medium text-[#3D3C38]">
                      {activeSkinMeta.label}
                    </span>
                  </div>

                  {/* Hair Color Swatches */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-mono text-[9.5px] uppercase tracking-[0.09em] text-[#7A7770]">
                      Hair
                    </span>
                    <div className="flex items-center gap-1.5">
                      {MANNEQUIN_HAIR_COLORS.map((hair) => {
                        const active = mannequin.hairColor === hair.id;
                        return (
                          <button
                            key={hair.id}
                            type="button"
                            title={hair.label}
                            aria-label={`Mannequin hair color: ${hair.label}`}
                            aria-pressed={active}
                            onClick={() => updateMannequinConfig({ hairColor: hair.id })}
                            className={`relative flex h-5 w-5 items-center justify-center rounded-full border transition-transform hover:scale-110 ${
                              active
                                ? 'border-[#1A1A19] ring-2 ring-[#1A1A19] ring-offset-1'
                                : 'border-[#1A1A19]/20'
                            }`}
                            style={{ backgroundColor: hair.hex ?? '#FFFFFF' }}
                          >
                            {hair.hex === null && (
                              <span className="h-[1.5px] w-3.5 -rotate-45 rounded-full bg-[#7A7770]" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                    <span className="ml-0.5 text-[11px] font-medium text-[#3D3C38]">
                      {activeHairMeta.shortLabel}
                    </span>
                  </div>

                  {/* Eye Color Swatches (Synced with Personalize) */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-mono text-[9.5px] uppercase tracking-[0.09em] text-[#7A7770]">
                      Eyes
                    </span>
                    <div className="flex items-center gap-1.5">
                      {EYE_COLORS.map((eye) => {
                        const active = mannequin.eyeColor === eye.id;
                        return (
                          <button
                            key={`man-eye-${eye.id}`}
                            type="button"
                            title={`${eye.label} Eyes — ${eye.popSummary}`}
                            aria-label={`Mannequin eye color: ${eye.label}`}
                            aria-pressed={active}
                            onClick={() => updateSyncedEyeColor(eye.id)}
                            className={`h-5 w-5 rounded-full border transition-transform hover:scale-110 ${
                              active
                                ? 'border-[#1A1A19] ring-2 ring-[#1A1A19] ring-offset-1'
                                : 'border-[#1A1A19]/25'
                            }`}
                            style={{
                              background: `radial-gradient(circle at 38% 36%, ${eye.fleckHex} 0%, ${eye.hex} 58%, ${eye.ringHex} 100%)`,
                            }}
                          />
                        );
                      })}
                    </div>
                    <span className="ml-0.5 text-[11px] font-medium text-[#3D3C38]">
                      {activeEyeMeta.shortLabel}
                    </span>
                  </div>
                </div>

                {/* Facial Hair Selector Row (Beard & Mustache) */}
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#EAE8E1] pt-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-mono text-[9.5px] uppercase tracking-[0.09em] text-[#7A7770]">
                      Facial Hair
                    </span>
                    <div className="flex flex-wrap items-center gap-1">
                      {MANNEQUIN_FACIAL_HAIR_STYLES.map((fh) => {
                        const active = mannequin.facialHair === fh.id;
                        return (
                          <button
                            key={`man-fh-${fh.id}`}
                            type="button"
                            title={`${fh.label} — ${fh.jawEffect}`}
                            aria-label={`Mannequin facial hair: ${fh.label}`}
                            aria-pressed={active}
                            onClick={() => updateMannequinConfig({ facialHair: fh.id })}
                            className={`rounded-md border px-2 py-0.5 text-[10.5px] font-medium transition ${
                              active
                                ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                                : 'border-[#E2E0D8] bg-white text-[#464540] hover:border-[#BDB9AE]'
                            }`}
                          >
                            {fh.shortLabel}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  {onOpenGroomingGuide && (
                    <button
                      type="button"
                      onClick={onOpenGroomingGuide}
                      className="inline-flex items-center gap-0.5 text-[10.5px] font-medium text-[#5E5C56] hover:text-[#1A1A19]"
                    >
                      <span>Hair &amp; Grooming Guide</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </button>
                  )}
                </div>

                {/* Body Shape Selector Row (Synced with Personalize & Match Analyzer) */}
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#EAE8E1] pt-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-mono text-[9.5px] uppercase tracking-[0.09em] text-[#7A7770]">
                      Body Shape
                    </span>
                    <div className="flex flex-wrap items-center gap-1">
                      {BODY_SHAPES.map((shape) => {
                        const active = mannequin.bodyShape === shape.id;
                        return (
                          <button
                            key={`man-shape-${shape.id}`}
                            type="button"
                            title={`${shape.label} — ${shape.proportionSummary}`}
                            aria-label={`Mannequin body shape: ${shape.label}`}
                            aria-pressed={active}
                            onClick={() => updateSyncedBodyShape(shape.id)}
                            className={`rounded-md border px-2 py-0.5 text-[10.5px] font-medium transition ${
                              active
                                ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                                : 'border-[#E2E0D8] bg-white text-[#464540] hover:border-[#BDB9AE]'
                            }`}
                          >
                            {shape.shortLabel}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <span className="text-[10.5px] text-[#66645E]">
                    {activeBodyShapeMeta.label}
                  </span>
                </div>

                {/* Subtle One-Click Personalize Sync Row */}
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#EAE8E1] pt-2 text-[11px]">
                  <span className="text-[#66645E]">
                    Profile match:{' '}
                    <strong className="font-medium text-[#1A1A19]">
                      {inferredPersonalFromMannequin.undertone[0].toUpperCase() +
                        inferredPersonalFromMannequin.undertone.slice(1)}{' '}
                      Undertone ·{' '}
                      {inferredPersonalFromMannequin.contrast[0].toUpperCase() +
                        inferredPersonalFromMannequin.contrast.slice(1)}{' '}
                      Contrast
                    </strong>
                  </span>
                  {isPersonalSyncedWithMannequin ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#C9D8C5] bg-[#E9EFE7] px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.07em] text-[#28472D]">
                      <Check className="h-2.5 w-2.5" />
                      <span>Synced to Personalize</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSyncPersonalizeFromMannequin}
                      className="inline-flex items-center gap-1 rounded-full border border-[#DCDAD1] bg-white px-2.5 py-0.5 text-[10.5px] font-medium text-[#1A1A19] transition hover:border-[#1A1A19]"
                    >
                      <Sparkles className="h-2.5 w-2.5 text-[#3B6241]" />
                      <span>Sync to Personalize</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Neutral Blueprint Studio Backdrop */}
            <div className="blueprint-grid relative mt-4 flex flex-col items-center justify-center rounded-xl border border-[#DFDDD5] px-4 py-7 sm:px-10">
              <span className="pointer-events-none absolute top-2.5 left-2.5 h-2.5 w-2.5 border-t border-l border-[#C7C4B9]" />
              <span className="pointer-events-none absolute top-2.5 right-2.5 h-2.5 w-2.5 border-t border-r border-[#C7C4B9]" />
              <span className="pointer-events-none absolute bottom-2.5 left-2.5 h-2.5 w-2.5 border-b border-l border-[#C7C4B9]" />
              <span className="pointer-events-none absolute bottom-2.5 right-2.5 h-2.5 w-2.5 border-b border-r border-[#C7C4B9]" />

              <OutfitSilhouette
                svgRef={silhouetteSvgRef}
                outfit={outfit}
                mannequin={mannequin}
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

            {/* Live Fit & Proportions Toggle Strip (Tops/Outerwear & Bottoms) */}
            <div className="mt-4 rounded-xl border border-[#EAE8E1] bg-[#FAF9F6] p-3">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
                  <Ruler className="h-3 w-3" />
                  <span>Silhouette Fit &amp; Proportions</span>
                </span>
                {onOpenFitGuide && (
                  <button
                    type="button"
                    onClick={onOpenFitGuide}
                    className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[#5E5C56] hover:text-[#1A1A19]"
                  >
                    <span>Fits &amp; Proportions Guide</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div className="flex items-center justify-between gap-2 rounded-lg border border-[#E6E4DD] bg-white px-2.5 py-1.5">
                  <span className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#7A7770]">
                    Tops / Outer
                  </span>
                  <div className="flex gap-1">
                    {GARMENT_FITS.map((f) => (
                      <button
                        key={`top-fit-${f.id}`}
                        type="button"
                        onClick={() => handleSetFit('top', f.id)}
                        title={f.topNote}
                        className={`rounded-md px-2 py-1 text-[11px] font-medium transition ${
                          fits.top === f.id
                            ? 'bg-[#1A1A19] text-[#F5F4F0]'
                            : 'text-[#5E5C56] hover:bg-[#ECEAE4] hover:text-[#1A1A19]'
                        }`}
                      >
                        {f.shortLabel}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 rounded-lg border border-[#E6E4DD] bg-white px-2.5 py-1.5">
                  <span className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#7A7770]">
                    Bottoms
                  </span>
                  <div className="flex gap-1">
                    {GARMENT_FITS.map((f) => (
                      <button
                        key={`bot-fit-${f.id}`}
                        type="button"
                        onClick={() => handleSetFit('bottoms', f.id)}
                        title={f.bottomsNote}
                        className={`rounded-md px-2 py-1 text-[11px] font-medium transition ${
                          fits.bottoms === f.id
                            ? 'bg-[#1A1A19] text-[#F5F4F0]'
                            : 'text-[#5E5C56] hover:bg-[#ECEAE4] hover:text-[#1A1A19]'
                        }`}
                      >
                        {f.shortLabel}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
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
          <div className="rounded-2xl border border-[#E2E0D8] bg-white p-4 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-6">
            {/* MOBILE UX: Unified Single-Row Scrollable Slot Strip (Outer, Mid, Base, Bottoms, Footwear, Socks, Accessories) */}
            <div className="relative mb-4 min-w-0 border-b border-[#ECEAE4] pb-3 sm:hidden">
              <div
                role="tablist"
                aria-label="Outfit garment and accessory slots"
                className="scrollbar-none flex flex-nowrap items-center gap-2 overflow-x-auto snap-x px-1 py-1 whitespace-nowrap after:w-5 after:shrink-0 after:content-['']"
              >
                {(
                  [
                    { key: 'jacket', label: 'Outer', kind: 'garment' as const, slot: 'jacket' as GarmentSlot },
                    { key: 'midLayer', label: 'Mid', kind: 'garment' as const, slot: 'midLayer' as GarmentSlot },
                    { key: 'top', label: 'Base', kind: 'garment' as const, slot: 'top' as GarmentSlot },
                    { key: 'bottoms', label: 'Bottoms', kind: 'garment' as const, slot: 'bottoms' as GarmentSlot },
                    { key: 'shoes', label: 'Footwear', kind: 'garment' as const, slot: 'shoes' as GarmentSlot },
                    { key: 'socks', label: 'Socks', kind: 'socks' as const },
                    { key: 'accessories', label: 'Accessories', kind: 'accessories' as const },
                  ]
                ).map((item) => {
                  const isActive =
                    item.kind === 'garment'
                      ? editorMode === 'garments' && activeSlot === item.slot
                      : item.kind === 'socks'
                      ? editorMode === 'accessories' && activeAccessory === 'socks'
                      : editorMode === 'accessories' && activeAccessory !== 'socks';
                  const swatchHex =
                    item.kind === 'garment' && !isSlotDisabled(item.slot)
                      ? getColor(getSlotColorId(outfit, item.slot)).hex
                      : item.kind === 'socks' && resolveAccessories(outfit).socks.style !== 'no-show'
                      ? getColor(resolveAccessories(outfit).socks.color).hex
                      : null;

                  return (
                    <button
                      key={`mob-slot-${item.key}`}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={(e) => {
                        if (item.kind === 'garment') {
                          setEditorMode('garments');
                          setActiveSlot(item.slot);
                        } else if (item.kind === 'socks') {
                          setEditorMode('accessories');
                          setActiveAccessory('socks');
                        } else {
                          setEditorMode('accessories');
                          if (activeAccessory === 'socks') setActiveAccessory('neckwear');
                        }
                        e.currentTarget.scrollIntoView({
                          behavior: 'smooth',
                          inline: 'center',
                          block: 'nearest',
                        });
                      }}
                      className={`inline-flex min-h-[38px] shrink-0 snap-start items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition ${
                        isActive
                          ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                          : 'border-[#DFDDD5] bg-[#FAF9F6] text-[#464540] hover:border-[#BDB9AE] hover:bg-white'
                      }`}
                    >
                      {swatchHex && (
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full border border-black/20"
                          style={{ backgroundColor: swatchHex }}
                        />
                      )}
                      <span>{item.label}</span>
                      {item.kind === 'accessories' && activeAccessoryCount > 0 && (
                        <span
                          className={`rounded-full px-1.5 py-0.5 font-mono text-[9.5px] leading-none ${
                            isActive
                              ? 'bg-[#F5F4F0]/20 text-[#F5F4F0]'
                              : 'bg-[#ECEAE4] text-[#1A1A19]'
                          }`}
                        >
                          {activeAccessoryCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 right-0 bottom-3 w-7 bg-gradient-to-l from-white to-transparent"
              />
            </div>

            {/* DESKTOP UX: Clean 2-Tab Editorial Mode Switcher: Garments vs Accessories */}
            <div className="mb-5 hidden flex-wrap items-center justify-between gap-3 border-b border-[#ECEAE4] pb-4 sm:flex">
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
                  : 'Eyewear, socks, ties, hats, belts, watch & pocket square'}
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
                onOpenTieKnotsGuide={onOpenTieKnotsGuide}
                onOpenEyewearGuide={onOpenEyewearGuide}
                lockedAccessories={lockedAccessories}
                onToggleLockAccessory={toggleLockAccessory}
                onAddAccessoryToCloset={handleAddAccessoryToCloset}
              />
            ) : (
              <>
            {/* 5 Main Garment Slot Cards (Desktop/Tablet Grid — Mobile uses sleek top scrollable slot strip) */}
            <div className="mb-5 hidden gap-2.5 sm:grid sm:grid-cols-3">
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
              {/* Garment Type Pills + Fast "+ Add to Closet" */}
              <div>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-semibold text-[#1A1A19]">
                      {SLOT_LABELS[activeSlot]} Style
                    </h2>
                    {!isSlotDisabled(activeSlot) && (
                      <button
                        type="button"
                        onClick={handleAddActiveSlotToCloset}
                        title={`Add current ${SLOT_LABELS[activeSlot]} to My Closet`}
                        className="inline-flex items-center gap-1 rounded-full border border-[#DCDAD1] bg-[#FAF9F6] px-2.5 py-0.5 text-[10.5px] font-medium text-[#1A1A19] transition hover:border-[#1A1A19] hover:bg-white"
                      >
                        <Plus className="h-3 w-3" />
                        <span>Add Current Piece to Closet</span>
                      </button>
                    )}
                  </div>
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

                {/* Trouser Break Selector (visible inside Bottoms whenever pants/trousers/jeans are selected) */}
                {activeSlot === 'bottoms' && !isShortsType(types.bottomsType) && (
                  <div
                    data-testid="trouser-break-selector"
                    className="mt-3 rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <Ruler className="h-3.5 w-3.5 text-[#7A7770]" />
                        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#5E5C56]">
                          Trouser Break
                        </span>
                        <span className="font-mono text-[10px] text-[#8A8780]">
                          • {getTrouserBreakMeta(activeTrouserBreak).label}
                        </span>
                      </div>
                      <span className="text-[11px] text-[#66645E]">
                        {getTrouserBreakMeta(activeTrouserBreak).drapeNote}
                      </span>
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                      {TROUSER_BREAKS.map((brk) => {
                        const active = activeTrouserBreak === brk.id;
                        return (
                          <button
                            key={brk.id}
                            type="button"
                            aria-pressed={active}
                            title={`${brk.label}: ${brk.bestWith}`}
                            onClick={() => handleSetTrouserBreak(brk.id)}
                            className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                              active
                                ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                                : 'border-[#E2E0D8] bg-white text-[#464540] hover:border-[#BDB9AE]'
                            }`}
                          >
                            {brk.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Quick Socks Shortcut inside Footwear Slot */}
                {activeSlot === 'shoes' &&
                  (() => {
                    const accNow = resolveAccessories(outfit);
                    const sockMeta = getSockStyleMeta(accNow.socks.style);
                    const sockCol = getColor(accNow.socks.color);
                    return (
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] px-3 py-2">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-mono text-[9.5px] uppercase tracking-[0.09em] text-[#7A7770]">
                            Socks
                          </span>
                          {accNow.socks.style !== 'no-show' && (
                            <span
                              className="h-3 w-3 rounded-full border border-black/20"
                              style={{ backgroundColor: sockCol.hex }}
                            />
                          )}
                          <span className="font-medium text-[#1A1A19]">
                            {accNow.socks.style === 'no-show'
                              ? 'No-Show / Invisible'
                              : `${sockCol.shortName} ${
                                  accNow.socks.pattern !== 'solid'
                                    ? `${getSockPatternMeta(accNow.socks.pattern).shortLabel} `
                                    : ''
                                }${sockMeta.shortLabel}`}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setEditorMode('accessories');
                            setActiveAccessory('socks');
                          }}
                          className="inline-flex items-center gap-1 rounded-full border border-[#DCDAD1] bg-white px-2.5 py-1 text-[11px] font-medium text-[#1A1A19] transition hover:border-[#1A1A19]"
                        >
                          <span>Customize Socks</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      </div>
                    );
                  })()}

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

                      <div
                        className={`flex flex-wrap gap-1.5 ${
                          showAllPatternColors ? 'max-h-36 overflow-y-auto pr-1' : ''
                        }`}
                      >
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

              {/* Fabric & Texture Selector */}
              {!isSlotDisabled(activeSlot) && (
                <div className="space-y-2 border-t border-[#ECEAE4] pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <Layers className="h-3.5 w-3.5 text-[#7A7770]" />
                      <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#5E5C56]">
                        Fabric &amp; Texture
                      </h3>
                      <span className="font-mono text-[10px] text-[#8A8780]">
                        • {getFabricMeta(getSlotFabric(outfit, activeSlot)).label}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] text-[#66645E]">
                        {getFabricMeta(getSlotFabric(outfit, activeSlot)).note}
                      </span>
                      {onOpenFabricsGuide && (
                        <button
                          type="button"
                          onClick={onOpenFabricsGuide}
                          className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[#5E5C56] transition hover:text-[#1A1A19]"
                        >
                          <span>Fabrics Guide</span>
                          <ArrowUpRight className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {GARMENT_FABRICS.map((fab) => {
                      const activeFab = getSlotFabric(outfit, activeSlot) === fab.id;
                      return (
                        <button
                          key={fab.id}
                          type="button"
                          onClick={() => handleSetFabric(activeSlot, fab.id)}
                          title={fab.note}
                          className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                            activeFab
                              ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                              : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#464540] hover:border-[#BDB9AE] hover:bg-white'
                          }`}
                        >
                          {fab.label}
                        </button>
                      );
                    })}
                  </div>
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
                    isDenimGarment={activeIsDenimGarment}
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

            {/* Dedicated Personal Fit Analysis Card (when Skin/Contrast profile is active) */}
            {analysis.personalFit && (
              <div
                className={`mt-5 rounded-xl border p-3.5 ${
                  analysis.personalFit.status === 'great'
                    ? 'border-[#C9D8C5] bg-[#F3F8F2]'
                    : analysis.personalFit.status === 'good'
                    ? 'border-[#CBD7E1] bg-[#F4F7FA]'
                    : 'border-[#EAD8BF] bg-[#FDF9F3]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#464540]">
                    <UserCheck className="h-3.5 w-3.5" />
                    <span>Personal Fit</span>
                  </span>
                  <span className="rounded-full bg-white/85 px-2 py-0.5 font-mono text-[9.5px] uppercase text-[#57554F]">
                    Outfit Contrast: {analysis.personalFit.outfitContrastLevel}
                  </span>
                </div>
                <div className="mt-1.5 text-xs font-semibold text-[#1A1A19]">
                  {analysis.personalFit.headline}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#464540]">
                  {analysis.personalFit.contrastNote}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#57554F]">
                  {analysis.personalFit.undertoneNote}
                </p>
                <div className="mt-2.5 flex items-start gap-2 rounded-lg border border-black/8 bg-white/75 px-2.5 py-2">
                  <span
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded-full border border-black/25"
                    style={{ backgroundColor: analysis.personalFit.eyeColorHex }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#5E5C56]">
                        {analysis.personalFit.eyeColorStatus === 'pop'
                          ? 'Eye Color Pop'
                          : analysis.personalFit.eyeColorStatus === 'echo'
                          ? 'Eye Color Echo'
                          : 'Eye Color Tip'}
                      </span>
                      {onOpenEyewearGuide && (
                        <button
                          type="button"
                          onClick={onOpenEyewearGuide}
                          className="inline-flex items-center gap-0.5 text-[10.5px] font-medium text-[#464540] hover:text-[#1A1A19]"
                        >
                          <span>Pop Guide</span>
                          <ArrowUpRight className="h-2.5 w-2.5" />
                        </button>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#3D3C38]">
                      {analysis.personalFit.eyeColorNote}
                    </p>
                  </div>
                </div>

                {/* Build-Specific Body Shape Proportion Feedback */}
                <div
                  data-testid="body-shape-fit-note"
                  className="mt-2 flex items-start gap-2 rounded-lg border border-black/8 bg-white/75 px-2.5 py-2"
                >
                  <Ruler className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5E5C56]" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#5E5C56]">
                        {analysis.personalFit.bodyShapeLabel} ·{' '}
                        {analysis.personalFit.bodyShapeStatus === 'great'
                          ? 'Ideal Proportions'
                          : analysis.personalFit.bodyShapeStatus === 'good'
                          ? 'Balanced Fit'
                          : 'Proportion Tip'}
                      </span>
                      {onOpenFitGuide && (
                        <button
                          type="button"
                          onClick={onOpenFitGuide}
                          className="inline-flex items-center gap-0.5 text-[10.5px] font-medium text-[#464540] hover:text-[#1A1A19]"
                        >
                          <span>Body Shapes Guide</span>
                          <ArrowUpRight className="h-2.5 w-2.5" />
                        </button>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#3D3C38]">
                      {analysis.personalFit.bodyShapeNote}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Practical Fashion, Fit, Texture, Pattern & Formality Rules Breakdown */}
            <div className="mt-6 space-y-2.5">
              <h3 className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7A7770]">
                Color, Fit, Texture &amp; Formality Analysis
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
          mode={saveModalMode}
          initialName={
            saveModalMode === 'save-as-new' && editingOutfit
              ? `${editingOutfit.name} (Copy)`
              : undefined
          }
          initialOccasion={
            saveModalMode === 'save-as-new' && editingOutfit
              ? editingOutfit.occasion
              : undefined
          }
          onSave={handleSaveCurrentOutfit}
          onClose={() => setIsSaveModalOpen(false)}
        />
      )}

      {isImportModalOpen && (
        <ImportPieceModal
          initialSlot={
            editorMode === 'garments'
              ? activeSlot
              : activeAccessory === 'socks'
              ? 'shoes'
              : activeAccessory === 'pocketSquare' ||
                activeAccessory === 'watch' ||
                activeAccessory === 'eyewear'
              ? 'top'
              : activeAccessory
          }
          onSaveToCloset={handleImportSaveToCloset}
          onLoadInSandbox={handleImportLoadInSandbox}
          onClose={() => setIsImportModalOpen(false)}
        />
      )}
    </div>
  );
}

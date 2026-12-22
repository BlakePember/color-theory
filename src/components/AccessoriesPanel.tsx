import { useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  Check,
  Eye,
  Glasses,
  Lock,
  Palette,
  Plus,
  Sparkles,
  Sun,
  Unlock,
  Watch,
  X,
} from 'lucide-react';
import {
  OutfitState,
  getColor,
  getDefaultBeltColor,
  resolveGarmentTypes,
} from '../data/colors';
import {
  AccessoryFocus,
  BELT_STYLES,
  BELT_TONE_PRESETS,
  BeltStyleType,
  EYEWEAR_FRAME_FINISHES,
  EYEWEAR_LENS_MODES,
  EYEWEAR_LENS_TINTS,
  EYEWEAR_STYLES,
  EyewearFrameFinish,
  EyewearLensMode,
  EyewearLensTint,
  EyewearStyle,
  HAT_COLOR_PRESETS,
  HAT_TYPES,
  HatType,
  METAL_FINISHES,
  MetalFinish,
  NECKWEAR_COLOR_PRESETS,
  NECKWEAR_PATTERNS,
  NECKWEAR_TYPES,
  NeckwearPatternType,
  NeckwearType,
  POCKET_SQUARE_COLOR_PRESETS,
  POCKET_SQUARE_PATTERNS,
  PocketSquarePatternType,
  SOCK_COLOR_PRESETS,
  SOCK_PATTERNS,
  SOCK_STYLES,
  SockPatternType,
  SockStyle,
  TIE_KNOTS,
  TieKnotType,
  WATCH_STRAP_FIELD_PRESETS,
  WATCH_STRAP_LEATHER_PRESETS,
  WATCH_TYPES,
  WatchType,
  getBeltStyleMeta,
  getDefaultEyewearFrame,
  getDefaultEyewearLens,
  getDefaultHatColor,
  getDefaultNeckwearPatternColor,
  getDefaultPocketSquarePatternColor,
  getDefaultSockPatternColor,
  getEffectiveEyewearMetal,
  getEyewearFrameMeta,
  getEyewearLensTintMeta,
  getEyewearStyleMeta,
  getHatMeta,
  getMetalMeta,
  getNeckwearMeta,
  getSockPatternMeta,
  getSockStyleMeta,
  getTieKnotMeta,
  getWatchMeta,
  resolveAccessories,
} from '../data/accessories';
import { isTailoredJacket } from '../data/garments';
import { PATTERN_COLOR_PRESETS } from '../data/patterns';
import { deleteSavedColor, useSavedColors } from '../data/savedColors';
import { CustomColorWheel } from './CustomColorWheel';

interface AccessoriesPanelProps {
  outfit: OutfitState;
  activeFocus: AccessoryFocus;
  onSelectFocus: (focus: AccessoryFocus) => void;
  onChangeOutfit: (next: OutfitState) => void;
  onOpenAccessoryGuide?: () => void;
  onOpenTieKnotsGuide?: () => void;
  onOpenEyewearGuide?: () => void;
  lockedAccessories?: Set<AccessoryFocus>;
  onToggleLockAccessory?: (focus: AccessoryFocus) => void;
  onAddAccessoryToCloset?: (focus: 'belt' | 'neckwear' | 'headwear') => void;
}

function MiniEyewearIcon({
  style,
  active,
}: {
  style: EyewearStyle;
  active: boolean;
}) {
  const stroke = active ? '#F5F4F0' : '#464540';
  if (style === 'none') return null;
  return (
    <svg viewBox="0 0 28 14" className="h-3.5 w-6 shrink-0" aria-hidden="true">
      {style === 'wayfarer' && (
        <path
          d="M1.5 3.2 L11.5 3.4 Q14 3 16.5 3.4 L26.5 3.2 L25.2 9.5 Q24.5 11.2 21.5 11.2 L17.6 11.2 Q15.7 11 15.2 8.8 L14.8 6.4 Q14 5.2 13.2 6.4 L12.8 8.8 Q12.3 11 10.4 11.2 L6.5 11.2 Q3.5 11.2 2.8 9.5 Z"
          fill="none"
          stroke={stroke}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      )}
      {style === 'aviator' && (
        <>
          <line x1="5" y1="2.3" x2="23" y2="2.3" stroke={stroke} strokeWidth="1.2" strokeLinecap="round" />
          <path d="M12 4.6 Q14 3.4 16 4.6" fill="none" stroke={stroke} strokeWidth="1.1" />
          <path d="M2.2 3.8 Q7 2.8 11.7 4.2 Q12.1 8.5 9.8 11.3 Q6.8 12.2 3.8 10.2 Q1.8 7.6 2.2 3.8 Z" fill="none" stroke={stroke} strokeWidth="1.35" />
          <path d="M25.8 3.8 Q21 2.8 16.3 4.2 Q15.9 8.5 18.2 11.3 Q21.2 12.2 24.2 10.2 Q26.2 7.6 25.8 3.8 Z" fill="none" stroke={stroke} strokeWidth="1.35" />
        </>
      )}
      {style === 'clubmaster' && (
        <>
          <path d="M1.8 4.2 Q6.5 2.4 12.2 4.4 M15.8 4.4 Q21.5 2.4 26.2 4.2" fill="none" stroke={stroke} strokeWidth="2.3" strokeLinecap="round" />
          <path d="M12.2 4.8 Q14 3.6 15.8 4.8" fill="none" stroke={stroke} strokeWidth="1.1" />
          <path d="M3 4.8 L3.4 8.5 Q4 11 7.6 11 Q11.4 11 11.8 8.5 L12 4.8 M16 4.8 L16.2 8.5 Q16.6 11 20.4 11 Q24 11 24.6 8.5 L25 4.8" fill="none" stroke={stroke} strokeWidth="1.1" />
        </>
      )}
      {style === 'round' && (
        <>
          <path d="M12.2 6.2 Q14 4.4 15.8 6.2" fill="none" stroke={stroke} strokeWidth="1.4" />
          <circle cx="7.4" cy="7.2" r="4.6" fill="none" stroke={stroke} strokeWidth="1.45" />
          <circle cx="20.6" cy="7.2" r="4.6" fill="none" stroke={stroke} strokeWidth="1.45" />
        </>
      )}
      {style === 'rectangular' && (
        <>
          <line x1="12" y1="5.8" x2="16" y2="5.8" stroke={stroke} strokeWidth="1.4" />
          <rect x="2.2" y="3.8" width="9.8" height="6.4" rx="1.4" fill="none" stroke={stroke} strokeWidth="1.45" />
          <rect x="16" y="3.8" width="9.8" height="6.4" rx="1.4" fill="none" stroke={stroke} strokeWidth="1.45" />
        </>
      )}
    </svg>
  );
}

function MiniTieKnotIcon({
  knot,
  active,
}: {
  knot: TieKnotType;
  active: boolean;
}) {
  const fill = active ? '#F5F4F0' : '#464540';
  const detail = active ? 'rgba(26,26,25,0.45)' : 'rgba(255,255,255,0.7)';
  return (
    <svg
      viewBox="0 0 20 20"
      className="h-4 w-4 shrink-0"
      aria-hidden="true"
    >
      {/* Tie blade stem */}
      <path d="M8.1 11.2 L11.9 11.2 L12.8 18.8 L10 19.6 L7.2 18.8 Z" fill={fill} opacity="0.72" />
      {knot === 'four-in-hand' && (
        <path d="M7.6 3 L12.7 3.5 L11.8 11.6 L8.4 11.3 Z" fill={fill} />
      )}
      {knot === 'half-windsor' && (
        <path d="M5.6 3 L14.4 3 L12.1 11.5 L7.9 11.5 Z" fill={fill} />
      )}
      {knot === 'full-windsor' && (
        <path d="M3.6 2.8 L16.4 2.8 L12.5 11.6 L7.5 11.6 Z" fill={fill} />
      )}
      {knot === 'pratt' && (
        <path d="M6.2 3.4 L13.8 3.4 L11.7 10.8 L8.3 10.8 Z" fill={fill} />
      )}
      {knot === 'eldredge' && (
        <>
          <path d="M4.2 3 L15.8 3 L13 11.5 L10 13.2 L7 11.5 Z" fill={fill} />
          <path
            d="M5.6 5.4 L10 8.5 L14.4 5.4 M6.8 8.6 L10 11 L13.2 8.6"
            fill="none"
            stroke={detail}
            strokeWidth="1.05"
            strokeLinecap="round"
          />
        </>
      )}
    </svg>
  );
}

export function AccessoriesPanel({
  outfit,
  activeFocus,
  onSelectFocus,
  onChangeOutfit,
  onOpenAccessoryGuide,
  onOpenTieKnotsGuide,
  onOpenEyewearGuide,
  lockedAccessories,
  onToggleLockAccessory,
  onAddAccessoryToCloset,
}: AccessoriesPanelProps) {
  const acc = resolveAccessories(outfit);
  const types = resolveGarmentTypes(outfit);
  const hasTailoredOuter = isTailoredJacket(types.outerType);
  const savedColors = useSavedColors();
  const [hatCustomOpen, setHatCustomOpen] = useState(false);
  const [sockCustomOpen, setSockCustomOpen] = useState(false);

  const beltColorId = outfit.belt ?? getDefaultBeltColor(outfit);
  const beltColor = getColor(beltColorId);
  const neckColor = getColor(acc.neckwear.color);
  const watchStrapColor = getColor(acc.watch.strapColor);
  const psColor = getColor(acc.pocketSquare.color);
  const hatColor = getColor(acc.headwear.color);
  const sockColor = getColor(acc.socks.color);
  const sockPatternColor = getColor(acc.socks.patternColor);
  const bottomsColor = getColor(outfit.bottoms);

  const patchAccessories = (
    updater: (current: ReturnType<typeof resolveAccessories>) => Partial<OutfitState>
  ) => {
    const patch = updater(acc);
    onChangeOutfit({ ...outfit, ...patch });
  };

  const handleNeckwearType = (type: NeckwearType) => {
    patchAccessories((cur) => ({
      accessories: {
        ...cur,
        neckwear: {
          ...cur.neckwear,
          type,
          knot:
            type === 'knit-tie' && cur.neckwear.type === 'none'
              ? 'four-in-hand'
              : cur.neckwear.knot,
        },
      },
    }));
  };

  const handleNeckwearKnot = (knot: TieKnotType) => {
    patchAccessories((cur) => ({
      accessories: {
        ...cur,
        neckwear: { ...cur.neckwear, knot },
      },
    }));
  };

  const handleNeckwearColor = (color: string) => {
    patchAccessories((cur) => ({
      accessories: {
        ...cur,
        neckwear: {
          ...cur.neckwear,
          color,
          patternColor:
            cur.neckwear.patternColor === color
              ? getDefaultNeckwearPatternColor(color)
              : cur.neckwear.patternColor,
        },
      },
    }));
  };

  const handleNeckwearPattern = (pattern: NeckwearPatternType) => {
    patchAccessories((cur) => ({
      accessories: {
        ...cur,
        neckwear: {
          ...cur.neckwear,
          pattern,
          patternColor:
            cur.neckwear.patternColor === cur.neckwear.color
              ? getDefaultNeckwearPatternColor(cur.neckwear.color)
              : cur.neckwear.patternColor,
        },
      },
    }));
  };

  const handleNeckwearPatternColor = (patternColor: string) => {
    patchAccessories((cur) => ({
      accessories: {
        ...cur,
        neckwear: { ...cur.neckwear, patternColor },
      },
    }));
  };

  const handleBeltStyle = (beltStyle: BeltStyleType) => {
    patchAccessories((cur) => ({
      hasBelt: beltStyle !== 'none',
      belt: outfit.belt ?? getDefaultBeltColor(outfit),
      accessories: {
        ...cur,
        beltStyle,
      },
    }));
  };

  const handleBeltColor = (colorId: string) => {
    patchAccessories((cur) => ({
      hasBelt: true,
      belt: colorId,
      accessories: {
        ...cur,
        beltStyle: cur.beltStyle === 'none' ? 'casual-leather' : cur.beltStyle,
      },
    }));
  };

  const handleBeltMetal = (metal: MetalFinish) => {
    patchAccessories((cur) => ({
      accessories: {
        ...cur,
        beltMetal: metal,
      },
    }));
  };

  const handleWatchType = (type: WatchType) => {
    patchAccessories((cur) => ({
      accessories: {
        ...cur,
        watch: {
          ...cur.watch,
          type,
          strapColor:
            type === 'field-canvas' &&
            !WATCH_STRAP_FIELD_PRESETS.some((p) => p.id === cur.watch.strapColor)
              ? 'olive'
              : type === 'leather-strap' &&
                !WATCH_STRAP_LEATHER_PRESETS.some((p) => p.id === cur.watch.strapColor)
              ? beltColorId
              : cur.watch.strapColor,
        },
      },
    }));
  };

  const handleWatchStrapColor = (strapColor: string) => {
    patchAccessories((cur) => ({
      accessories: {
        ...cur,
        watch: { ...cur.watch, strapColor },
      },
    }));
  };

  const handleWatchMetal = (metal: MetalFinish) => {
    patchAccessories((cur) => ({
      accessories: {
        ...cur,
        hardwareFinish: metal,
        watch: { ...cur.watch, metal },
      },
    }));
  };

  const handleSyncAllMetals = (metal: MetalFinish) => {
    patchAccessories((cur) => ({
      accessories: {
        ...cur,
        hardwareFinish: metal,
        beltMetal: metal,
        watch: { ...cur.watch, metal },
      },
    }));
  };

  const handleTogglePocketSquare = (enabled: boolean) => {
    patchAccessories((cur) => ({
      accessories: {
        ...cur,
        pocketSquare: { ...cur.pocketSquare, enabled },
      },
    }));
  };

  const handlePocketSquareColor = (color: string) => {
    patchAccessories((cur) => ({
      accessories: {
        ...cur,
        pocketSquare: {
          ...cur.pocketSquare,
          enabled: true,
          color,
          patternColor:
            cur.pocketSquare.patternColor === color
              ? getDefaultPocketSquarePatternColor(color)
              : cur.pocketSquare.patternColor,
        },
      },
    }));
  };

  const handlePocketSquarePattern = (pattern: PocketSquarePatternType) => {
    patchAccessories((cur) => ({
      accessories: {
        ...cur,
        pocketSquare: {
          ...cur.pocketSquare,
          enabled: true,
          pattern,
          patternColor:
            cur.pocketSquare.patternColor === cur.pocketSquare.color
              ? getDefaultPocketSquarePatternColor(cur.pocketSquare.color)
              : cur.pocketSquare.patternColor,
        },
      },
    }));
  };

  const handlePocketSquarePatternColor = (patternColor: string) => {
    patchAccessories((cur) => ({
      accessories: {
        ...cur,
        pocketSquare: { ...cur.pocketSquare, enabled: true, patternColor },
      },
    }));
  };

  const handleHatType = (type: HatType) => {
    patchAccessories((cur) => {
      const switchingFromNone = cur.headwear.type === 'none' && type !== 'none';
      const switchingToStraw = type === 'panama-hat' && cur.headwear.type !== 'panama-hat';
      const nextColor =
        switchingFromNone || switchingToStraw
          ? getDefaultHatColor(type)
          : cur.headwear.color;
      return {
        accessories: {
          ...cur,
          headwear: { type, color: nextColor },
        },
      };
    });
  };

  const handleHatColor = (color: string) => {
    patchAccessories((cur) => ({
      accessories: {
        ...cur,
        headwear: {
          type: cur.headwear.type === 'none' ? 'baseball-cap' : cur.headwear.type,
          color,
        },
      },
    }));
  };

  const handleEyewearStyle = (style: EyewearStyle) => {
    patchAccessories((cur) => {
      const switchingFromNone = cur.eyewear.style === 'none' && style !== 'none';
      const switchingToAviator = style === 'aviator' && cur.eyewear.style !== 'aviator';
      const switchingToRect = style === 'rectangular' && cur.eyewear.style !== 'rectangular';
      const nextFrame =
        switchingFromNone || switchingToAviator
          ? getDefaultEyewearFrame(style, cur.hardwareFinish)
          : cur.eyewear.frameFinish;
      const nextLens =
        switchingFromNone || switchingToAviator || switchingToRect
          ? getDefaultEyewearLens(style)
          : cur.eyewear.lensMode;
      return {
        accessories: {
          ...cur,
          eyewear: {
            ...cur.eyewear,
            style,
            lensMode: nextLens,
            frameFinish: nextFrame,
          },
        },
      };
    });
  };

  const handleEyewearLensMode = (lensMode: EyewearLensMode) => {
    patchAccessories((cur) => ({
      accessories: {
        ...cur,
        eyewear: {
          ...cur.eyewear,
          style: cur.eyewear.style === 'none' ? 'wayfarer' : cur.eyewear.style,
          lensMode,
        },
      },
    }));
  };

  const handleEyewearPolarized = (polarized: boolean) => {
    patchAccessories((cur) => {
      const currentTintMeta = getEyewearLensTintMeta(cur.eyewear.lensTint);
      const nextTint: EyewearLensTint =
        !polarized && currentTintMeta.isMirror
          ? cur.eyewear.lensTint === 'gold-mirror'
            ? 'warm-brown'
            : 'smoke'
          : cur.eyewear.lensTint;
      return {
        accessories: {
          ...cur,
          eyewear: {
            ...cur.eyewear,
            style: cur.eyewear.style === 'none' ? 'wayfarer' : cur.eyewear.style,
            lensMode: 'sunglasses',
            polarized,
            lensTint: nextTint,
          },
        },
      };
    });
  };

  const handleEyewearLensTint = (lensTint: EyewearLensTint) => {
    const tintMeta = getEyewearLensTintMeta(lensTint);
    patchAccessories((cur) => ({
      accessories: {
        ...cur,
        eyewear: {
          ...cur.eyewear,
          style: cur.eyewear.style === 'none' ? 'wayfarer' : cur.eyewear.style,
          lensMode: 'sunglasses',
          lensTint,
          polarized: tintMeta.isMirror ? true : cur.eyewear.polarized,
        },
      },
    }));
  };

  const handleEyewearFrameFinish = (frameFinish: EyewearFrameFinish) => {
    patchAccessories((cur) => ({
      accessories: {
        ...cur,
        eyewear: {
          ...cur.eyewear,
          style: cur.eyewear.style === 'none' ? 'wayfarer' : cur.eyewear.style,
          frameFinish,
        },
      },
    }));
  };

  const handleSockStyle = (style: SockStyle) => {
    patchAccessories((cur) => ({
      accessories: {
        ...cur,
        socks: {
          ...cur.socks,
          style,
        },
      },
    }));
  };

  const handleSockColor = (color: string) => {
    patchAccessories((cur) => ({
      accessories: {
        ...cur,
        socks: {
          ...cur.socks,
          style: cur.socks.style === 'no-show' ? 'crew' : cur.socks.style,
          color,
          patternColor:
            cur.socks.patternColor === color
              ? getDefaultSockPatternColor(color)
              : cur.socks.patternColor,
        },
      },
    }));
  };

  const handleSockPattern = (pattern: SockPatternType) => {
    patchAccessories((cur) => ({
      accessories: {
        ...cur,
        socks: {
          ...cur.socks,
          style: cur.socks.style === 'no-show' ? 'crew' : cur.socks.style,
          pattern,
          patternColor:
            cur.socks.patternColor === cur.socks.color
              ? getDefaultSockPatternColor(cur.socks.color)
              : cur.socks.patternColor,
        },
      },
    }));
  };

  const handleSockPatternColor = (patternColor: string) => {
    patchAccessories((cur) => ({
      accessories: {
        ...cur,
        socks: {
          ...cur.socks,
          style: cur.socks.style === 'no-show' ? 'crew' : cur.socks.style,
          patternColor,
        },
      },
    }));
  };

  const eyewearFrameMeta = getEyewearFrameMeta(acc.eyewear.frameFinish);
  const eyewearTintMeta = getEyewearLensTintMeta(acc.eyewear.lensTint);
  const eyewearMetal = getEffectiveEyewearMetal(
    acc.eyewear.style,
    acc.eyewear.frameFinish
  );
  const activeHardwareMetal: MetalFinish | null =
    acc.watch.type !== 'none'
      ? acc.watch.metal
      : acc.beltStyle !== 'none'
      ? acc.beltMetal
      : null;
  const eyewearMetalMismatch = Boolean(
    eyewearMetal && activeHardwareMetal && eyewearMetal !== activeHardwareMetal
  );

  const metalsMismatch =
    acc.beltStyle !== 'none' &&
    acc.watch.type !== 'none' &&
    acc.beltMetal !== acc.watch.metal;

  const cards: {
    id: AccessoryFocus;
    label: string;
    activeTitle: string;
    subtitle: string;
    swatchHex: string | null;
    isOff: boolean;
    badge?: string;
  }[] = [
    {
      id: 'neckwear',
      label: 'Neckwear',
      activeTitle:
        acc.neckwear.type === 'none'
          ? 'None'
          : getNeckwearMeta(acc.neckwear.type).shortLabel,
      subtitle:
        acc.neckwear.type === 'none'
          ? 'Tie, knit tie, bow or scarf'
          : `${neckColor.shortName}${
              acc.neckwear.type === 'necktie' || acc.neckwear.type === 'knit-tie'
                ? ` · ${getTieKnotMeta(acc.neckwear.knot).shortLabel}`
                : acc.neckwear.pattern !== 'solid'
                ? ` · ${
                    NECKWEAR_PATTERNS.find((p) => p.id === acc.neckwear.pattern)
                      ?.shortLabel
                  }`
                : ''
            }`,
      swatchHex: acc.neckwear.type === 'none' ? null : neckColor.hex,
      isOff: acc.neckwear.type === 'none',
    },
    {
      id: 'belt',
      label: 'Belt',
      activeTitle:
        acc.beltStyle === 'none'
          ? 'None'
          : getBeltStyleMeta(acc.beltStyle).shortLabel,
      subtitle:
        acc.beltStyle === 'none'
          ? 'Optional waist anchor'
          : `${beltColor.shortName} · ${getMetalMeta(acc.beltMetal).shortLabel}`,
      swatchHex: acc.beltStyle === 'none' ? null : beltColor.hex,
      isOff: acc.beltStyle === 'none',
    },
    {
      id: 'watch',
      label: 'Watch & Metal',
      activeTitle:
        acc.watch.type === 'none'
          ? 'None'
          : getWatchMeta(acc.watch.type).shortLabel,
      subtitle:
        acc.watch.type === 'none'
          ? `Hardware: ${getMetalMeta(acc.hardwareFinish).shortLabel}`
          : acc.watch.type === 'metal-bracelet'
          ? getMetalMeta(acc.watch.metal).label
          : `${watchStrapColor.shortName} · ${getMetalMeta(acc.watch.metal).shortLabel}`,
      swatchHex:
        acc.watch.type === 'none'
          ? null
          : acc.watch.type === 'metal-bracelet'
          ? getMetalMeta(acc.watch.metal).hex
          : watchStrapColor.hex,
      isOff: acc.watch.type === 'none',
    },
    {
      id: 'pocketSquare',
      label: 'Pocket Square',
      activeTitle: acc.pocketSquare.enabled ? psColor.shortName : 'None',
      subtitle: acc.pocketSquare.enabled
        ? hasTailoredOuter
          ? POCKET_SQUARE_PATTERNS.find((p) => p.id === acc.pocketSquare.pattern)
              ?.label ?? 'Folded'
          : 'Needs Tailored Jacket'
        : hasTailoredOuter
        ? 'Jacket ready — click to add'
        : 'Best with Blazer or Suit',
      swatchHex: acc.pocketSquare.enabled ? psColor.hex : null,
      isOff: !acc.pocketSquare.enabled,
      badge: hasTailoredOuter && !acc.pocketSquare.enabled ? 'Jacket Ready' : undefined,
    },
    {
      id: 'headwear',
      label: 'Headwear',
      activeTitle:
        acc.headwear.type === 'none'
          ? 'None'
          : getHatMeta(acc.headwear.type).shortLabel,
      subtitle:
        acc.headwear.type === 'none'
          ? 'Cap, beanie, flat cap, fedora'
          : `${hatColor.shortName} · ${
              getHatMeta(acc.headwear.type).season === 'warm'
                ? 'Warm-Weather'
                : getHatMeta(acc.headwear.type).season === 'cool'
                ? 'Cold-Weather'
                : 'All-Season'
            }`,
      swatchHex: acc.headwear.type === 'none' ? null : hatColor.hex,
      isOff: acc.headwear.type === 'none',
    },
    {
      id: 'eyewear',
      label: 'Eyewear',
      activeTitle:
        acc.eyewear.style === 'none'
          ? 'None'
          : getEyewearStyleMeta(acc.eyewear.style).shortLabel,
      subtitle:
        acc.eyewear.style === 'none'
          ? 'Optical frames & sunglasses'
          : `${eyewearFrameMeta.shortLabel} · ${
              acc.eyewear.lensMode === 'sunglasses'
                ? `${eyewearTintMeta.shortLabel}${acc.eyewear.polarized ? ' Pol.' : ''}`
                : 'Optical'
            }`,
      swatchHex: acc.eyewear.style === 'none' ? null : eyewearFrameMeta.hex,
      isOff: acc.eyewear.style === 'none',
    },
    {
      id: 'socks',
      label: 'Socks',
      activeTitle: getSockStyleMeta(acc.socks.style).shortLabel,
      subtitle:
        acc.socks.style === 'no-show'
          ? 'Hidden below shoe collar'
          : `${sockColor.shortName}${
              acc.socks.pattern !== 'solid'
                ? ` · ${getSockPatternMeta(acc.socks.pattern).shortLabel}`
                : ''
            }`,
      swatchHex: acc.socks.style === 'no-show' ? null : sockColor.hex,
      isOff: acc.socks.style === 'no-show',
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7A7770]">
          Finishing Accessories (7)
        </span>
        {onOpenAccessoryGuide && (
          <button
            type="button"
            onClick={onOpenAccessoryGuide}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#5E5C56] transition hover:text-[#1A1A19]"
          >
            <span>Accessories 101</span>
            <ArrowUpRight className="h-3 w-3" />
          </button>
        )}
      </div>

      {/* 7 Accessory Selector Cards: Single-Row Scrollable Strip on Mobile, 3-Col Grid on sm+ */}
      <div className="relative min-w-0">
        <div className="scrollbar-none flex flex-nowrap gap-2 overflow-x-auto snap-x px-1 py-1 after:w-5 after:shrink-0 after:content-[''] sm:grid sm:grid-cols-3 sm:gap-2.5 sm:overflow-visible sm:px-0 sm:py-0 sm:after:hidden">
          {cards.map((card) => {
            const selected = activeFocus === card.id;
            const isLocked = Boolean(lockedAccessories?.has(card.id));
            return (
              <div
                key={card.id}
                className={`relative flex min-w-[152px] shrink-0 snap-start flex-col rounded-xl border p-2.5 transition sm:min-w-0 sm:shrink ${
                  selected
                    ? 'border-[#1A1A19] bg-[#FAF9F6] ring-1 ring-[#1A1A19]'
                    : card.isOff
                    ? 'border-dashed border-[#DFDDD5] bg-[#FAF9F6]/70 opacity-85 hover:border-[#BDB9AE] hover:opacity-100'
                    : 'border-[#E6E4DD] bg-white hover:border-[#BDB9AE]'
                }`}
              >
                <div className="flex items-start justify-between gap-1">
                  <button
                    type="button"
                    onClick={(e) => {
                      onSelectFocus(card.id);
                      e.currentTarget.closest('.snap-start')?.scrollIntoView({
                        behavior: 'smooth',
                        inline: 'center',
                        block: 'nearest',
                      });
                    }}
                    className="min-w-0 flex-1 text-left"
                  >
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-[9.5px] uppercase tracking-[0.09em] text-[#7A7770]">
                      {card.label}
                    </span>
                    {card.badge && (
                      <span className="rounded-full bg-[#E9EFE7] px-1.5 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.06em] text-[#28472D]">
                        {card.badge}
                      </span>
                    )}
                  </div>
                  <div className="mt-1 flex items-center gap-1.5">
                    <span
                      className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15"
                      style={{ backgroundColor: card.swatchHex ?? 'transparent' }}
                    />
                    <span className="truncate text-xs font-semibold text-[#1A1A19]">
                      {card.activeTitle}
                    </span>
                  </div>
                  <div className="mt-0.5 truncate pl-5 text-[11px] text-[#66645E]">
                    {card.subtitle}
                  </div>
                </button>

                {onToggleLockAccessory && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleLockAccessory(card.id);
                    }}
                    title={
                      isLocked
                        ? `Unlock ${card.label}`
                        : `Lock ${card.label} when randomizing unlocked pieces`
                    }
                    aria-label={isLocked ? `Unlock ${card.label}` : `Lock ${card.label}`}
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
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-0 bottom-0 w-7 bg-gradient-to-l from-white to-transparent sm:hidden"
        />
      </div>

      {/* Quick "+ Add Active Accessory to Closet" Row */}
      {onAddAccessoryToCloset &&
        ((activeFocus === 'neckwear' && acc.neckwear.type !== 'none') ||
          (activeFocus === 'belt' && acc.beltStyle !== 'none') ||
          (activeFocus === 'headwear' && acc.headwear.type !== 'none')) && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => onAddAccessoryToCloset(activeFocus)}
              className="inline-flex items-center gap-1 rounded-full border border-[#DCDAD1] bg-[#FAF9F6] px-3 py-1 text-[11px] font-medium text-[#1A1A19] transition hover:border-[#1A1A19] hover:bg-white"
            >
              <Plus className="h-3 w-3" />
              <span>Add Current {cards.find((c) => c.id === activeFocus)?.label} to Closet</span>
            </button>
          </div>
        )}

      {/* Focused Accessory Detail Editor */}
      <div className="space-y-4 border-t border-[#ECEAE4] pt-4">
        {/* ================= NECKWEAR ================= */}
        {activeFocus === 'neckwear' && (
          <>
            <div>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-[#1A1A19]">Neckwear Style</h2>
                <span className="text-[11px] text-[#66645E]">
                  {getNeckwearMeta(acc.neckwear.type).note}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {NECKWEAR_TYPES.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => handleNeckwearType(n.id)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                      acc.neckwear.type === n.id
                        ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                        : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#464540] hover:border-[#BDB9AE] hover:bg-white'
                    }`}
                  >
                    {n.label}
                  </button>
                ))}
              </div>
            </div>

            {acc.neckwear.type !== 'none' ? (
              <>
                {/* Tie Knot Selector (shown whenever Necktie or Knit Tie is selected) */}
                {(acc.neckwear.type === 'necktie' || acc.neckwear.type === 'knit-tie') && (
                  <div className="border-t border-[#ECEAE4] pt-4">
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#5E5C56]">
                          Tie Knot
                        </h3>
                        <span className="rounded-full bg-[#ECEAE4] px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.06em] text-[#464540]">
                          {getTieKnotMeta(acc.neckwear.knot).sizeTag}
                        </span>
                      </div>
                      {onOpenTieKnotsGuide && (
                        <button
                          type="button"
                          onClick={onOpenTieKnotsGuide}
                          className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[#5E5C56] transition hover:text-[#1A1A19]"
                        >
                          <span>How to Tie Guide</span>
                          <ArrowUpRight className="h-3 w-3" />
                        </button>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {TIE_KNOTS.map((k) => {
                        const active = acc.neckwear.knot === k.id;
                        return (
                          <button
                            key={k.id}
                            type="button"
                            onClick={() => handleNeckwearKnot(k.id)}
                            title={`${k.label} (${k.sizeTag}) — ${k.note}`}
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                              active
                                ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                                : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#464540] hover:border-[#BDB9AE] hover:bg-white'
                            }`}
                          >
                            <MiniTieKnotIcon knot={k.id} active={active} />
                            <span>{k.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    <p className="mt-2 text-[11px] leading-relaxed text-[#66645E]">
                      {getTieKnotMeta(acc.neckwear.knot).note}.
                    </p>
                  </div>
                )}

                <div className="border-t border-[#ECEAE4] pt-4">
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#5E5C56]">
                      Pattern
                    </h3>
                    <span className="text-[11px] text-[#66645E]">
                      Keep ties generally darker than your base shirt
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {NECKWEAR_PATTERNS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => handleNeckwearPattern(p.id)}
                        className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                          acc.neckwear.pattern === p.id
                            ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                            : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#464540] hover:border-[#BDB9AE] hover:bg-white'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Primary Neckwear Color */}
                <div className="border-t border-[#ECEAE4] pt-4">
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#5E5C56]">
                      Primary Color
                    </h3>
                    <span className="text-xs font-medium text-[#1A1A19]">
                      {neckColor.name}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {NECKWEAR_COLOR_PRESETS.map((cid) => {
                      const c = getColor(cid);
                      const active = acc.neckwear.color === cid;
                      const isLight = c.value >= 72;
                      return (
                        <button
                          key={cid}
                          type="button"
                          onClick={() => handleNeckwearColor(cid)}
                          title={c.name}
                          className={`flex h-8 w-8 items-center justify-center rounded-full border transition ${
                            active
                              ? 'scale-105 border-[#1A1A19] ring-2 ring-[#1A1A19] ring-offset-1'
                              : 'border-black/15 hover:scale-105'
                          }`}
                          style={{ backgroundColor: c.hex }}
                        >
                          {active && (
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

                {/* Pattern Secondary Color */}
                {acc.neckwear.pattern !== 'solid' && (
                  <div className="rounded-xl border border-[#EAE8E1] bg-[#FAF9F6] p-3">
                    <div className="mb-2 flex items-center justify-between text-xs">
                      <span className="font-mono text-[10px] uppercase tracking-[0.09em] text-[#7A7770]">
                        Pattern Accent Color
                      </span>
                      <span className="font-semibold text-[#1A1A19]">
                        {getColor(acc.neckwear.patternColor).name}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {PATTERN_COLOR_PRESETS.filter(
                        (id) => id !== acc.neckwear.color
                      ).map((cid) => {
                        const c = getColor(cid);
                        const active = acc.neckwear.patternColor === cid;
                        const isLight = c.value >= 72;
                        return (
                          <button
                            key={cid}
                            type="button"
                            onClick={() => handleNeckwearPatternColor(cid)}
                            title={c.name}
                            className={`flex h-7 w-7 items-center justify-center rounded-full border transition ${
                              active
                                ? 'scale-105 border-[#1A1A19] ring-2 ring-[#1A1A19] ring-offset-1'
                                : 'border-black/15 hover:scale-105'
                            }`}
                            style={{ backgroundColor: c.hex }}
                          >
                            {active && (
                              <Check
                                className={`h-3 w-3 ${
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
              </>
            ) : (
              <div className="rounded-xl border border-dashed border-[#DFDDD5] bg-[#FAF9F6] p-4 text-center text-xs text-[#66645E]">
                Choose a Necktie, Knit Tie, Bow Tie, or Scarf above to add neckwear to
                your outfit.
              </div>
            )}
          </>
        )}

        {/* ================= BELT ================= */}
        {activeFocus === 'belt' && (
          <>
            <div>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-[#1A1A19]">Belt Style</h2>
                <span className="text-[11px] text-[#66645E]">
                  {getBeltStyleMeta(acc.beltStyle).note}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {BELT_STYLES.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => handleBeltStyle(b.id)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                      acc.beltStyle === b.id
                        ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                        : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#464540] hover:border-[#BDB9AE] hover:bg-white'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>

            {acc.beltStyle !== 'none' ? (
              <>
                <div className="border-t border-[#ECEAE4] pt-4">
                  <div className="mb-2.5 flex items-center justify-between">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#5E5C56]">
                      Leather / Webbing Tone
                    </h3>
                    <span className="text-xs font-medium text-[#1A1A19]">
                      {beltColor.name}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {BELT_TONE_PRESETS.map((tone) => {
                      const c = getColor(tone.id);
                      const active = beltColorId === tone.id;
                      return (
                        <button
                          key={tone.id}
                          type="button"
                          onClick={() => handleBeltColor(tone.id)}
                          className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition ${
                            active
                              ? 'border-[#1A1A19] bg-[#FAF9F6] font-semibold ring-1 ring-[#1A1A19]'
                              : 'border-[#E6E4DD] bg-white text-[#464540] hover:border-[#BDB9AE]'
                          }`}
                        >
                          <span
                            className="h-4 w-4 shrink-0 rounded-full border border-black/15"
                            style={{ backgroundColor: c.hex }}
                          />
                          <span className="truncate">{tone.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Belt Buckle Metal Finish */}
                <div className="rounded-xl border border-[#EAE8E1] bg-[#FAF9F6] p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-[0.09em] text-[#7A7770]">
                      Buckle Metal Finish
                    </span>
                    {metalsMismatch && (
                      <button
                        type="button"
                        onClick={() => handleSyncAllMetals(acc.watch.metal)}
                        className="font-mono text-[10px] uppercase tracking-[0.07em] text-[#28472D] underline hover:text-[#1A1A19]"
                      >
                        Sync to Watch ({getMetalMeta(acc.watch.metal).shortLabel})
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {METAL_FINISHES.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => handleBeltMetal(m.id)}
                        className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                          acc.beltMetal === m.id
                            ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                            : 'border-[#E2E0D8] bg-white text-[#464540] hover:border-[#BDB9AE]'
                        }`}
                      >
                        <span
                          className="h-3 w-3 rounded-full border border-black/20"
                          style={{ backgroundColor: m.hex }}
                        />
                        <span>{m.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="rounded-xl border border-dashed border-[#DFDDD5] bg-[#FAF9F6] p-4 text-center text-xs text-[#66645E]">
                Select a belt style above to anchor your waistline and test leather &amp;
                metal coordination.
              </div>
            )}
          </>
        )}

        {/* ================= WATCH & HARDWARE ================= */}
        {activeFocus === 'watch' && (
          <>
            <div>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1A1A19]">
                  <Watch className="h-4 w-4 text-[#7A7770]" />
                  <span>Watch Style</span>
                </h2>
                <span className="text-[11px] text-[#66645E]">
                  {getWatchMeta(acc.watch.type).note}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {WATCH_TYPES.map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => handleWatchType(w.id)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                      acc.watch.type === w.id
                        ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                        : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#464540] hover:border-[#BDB9AE] hover:bg-white'
                    }`}
                  >
                    {w.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Hardware / Metal Finish Toggle */}
            <div className="rounded-xl border border-[#EAE8E1] bg-[#FAF9F6] p-3">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.09em] text-[#7A7770]">
                  Watch Case &amp; Hardware Finish
                </span>
                {metalsMismatch && (
                  <button
                    type="button"
                    onClick={() => handleSyncAllMetals(acc.watch.metal)}
                    className="font-mono text-[10px] uppercase tracking-[0.07em] text-[#28472D] underline hover:text-[#1A1A19]"
                  >
                    Match Belt Buckle to {getMetalMeta(acc.watch.metal).shortLabel}
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {METAL_FINISHES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleWatchMetal(m.id)}
                    className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                      acc.watch.metal === m.id
                        ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                        : 'border-[#E2E0D8] bg-white text-[#464540] hover:border-[#BDB9AE]'
                    }`}
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-black/20"
                      style={{ backgroundColor: m.hex }}
                    />
                    <span>{m.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Watch Strap Color (for Leather-Strap or Field/Canvas) */}
            {(acc.watch.type === 'leather-strap' ||
              acc.watch.type === 'field-canvas') && (
              <div className="border-t border-[#ECEAE4] pt-4">
                <div className="mb-2.5 flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#5E5C56]">
                    {acc.watch.type === 'leather-strap'
                      ? 'Leather Strap Tone'
                      : 'Canvas Strap Color'}
                  </h3>
                  <span className="text-xs font-medium text-[#1A1A19]">
                    {watchStrapColor.name}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {(acc.watch.type === 'leather-strap'
                    ? WATCH_STRAP_LEATHER_PRESETS
                    : WATCH_STRAP_FIELD_PRESETS
                  ).map((preset) => {
                    const c = getColor(preset.id);
                    const active = acc.watch.strapColor === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleWatchStrapColor(preset.id)}
                        className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition ${
                          active
                            ? 'border-[#1A1A19] bg-[#FAF9F6] font-semibold ring-1 ring-[#1A1A19]'
                            : 'border-[#E6E4DD] bg-white text-[#464540] hover:border-[#BDB9AE]'
                        }`}
                      >
                        <span
                          className="h-4 w-4 shrink-0 rounded-full border border-black/15"
                          style={{ backgroundColor: c.hex }}
                        />
                        <span className="truncate">{preset.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}

        {/* ================= POCKET SQUARE ================= */}
        {activeFocus === 'pocketSquare' && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-[#1A1A19]">Pocket Square</h2>
                <p className="text-[11px] text-[#66645E]">
                  Complement your tie or shirt—never duplicate the tie identically.
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleTogglePocketSquare(false)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                    !acc.pocketSquare.enabled
                      ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                      : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#464540] hover:border-[#BDB9AE]'
                  }`}
                >
                  Off
                </button>
                <button
                  type="button"
                  onClick={() => handleTogglePocketSquare(true)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                    acc.pocketSquare.enabled
                      ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                      : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#464540] hover:border-[#BDB9AE]'
                  }`}
                >
                  On
                </button>
              </div>
            </div>

            {!hasTailoredOuter && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EAD8BF] bg-[#FDF9F3] px-3.5 py-2.5 text-xs text-[#7A4D1D]">
                <span>
                  Pocket squares display inside a Blazer, Suit, Double-Breasted, or Tuxedo
                  Jacket&apos;s chest welt pocket.
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onChangeOutfit({
                      ...outfit,
                      hasJacket: true,
                      outerType: 'blazer',
                      accessories: {
                        ...acc,
                        pocketSquare: { ...acc.pocketSquare, enabled: true },
                      },
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-full bg-[#1A1A19] px-3 py-1 text-[11px] font-medium text-[#F5F4F0] hover:bg-[#333330]"
                >
                  <Sparkles className="h-3 w-3" />
                  <span>Add Blazer</span>
                </button>
              </div>
            )}

            {acc.pocketSquare.enabled && (
              <>
                <div className="border-t border-[#ECEAE4] pt-4">
                  <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-[#5E5C56]">
                    Pattern / Edge
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {POCKET_SQUARE_PATTERNS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => handlePocketSquarePattern(p.id)}
                        className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                          acc.pocketSquare.pattern === p.id
                            ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                            : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#464540] hover:border-[#BDB9AE] hover:bg-white'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-t border-[#ECEAE4] pt-4">
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#5E5C56]">
                      Base Color
                    </h3>
                    <span className="text-xs font-medium text-[#1A1A19]">
                      {psColor.name}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {POCKET_SQUARE_COLOR_PRESETS.map((cid) => {
                      const c = getColor(cid);
                      const active = acc.pocketSquare.color === cid;
                      const isLight = c.value >= 72;
                      return (
                        <button
                          key={cid}
                          type="button"
                          onClick={() => handlePocketSquareColor(cid)}
                          title={c.name}
                          className={`flex h-8 w-8 items-center justify-center rounded-full border transition ${
                            active
                              ? 'scale-105 border-[#1A1A19] ring-2 ring-[#1A1A19] ring-offset-1'
                              : 'border-black/15 hover:scale-105'
                          }`}
                          style={{ backgroundColor: c.hex }}
                        >
                          {active && (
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

                {acc.pocketSquare.pattern !== 'solid' && (
                  <div className="rounded-xl border border-[#EAE8E1] bg-[#FAF9F6] p-3">
                    <div className="mb-2 flex items-center justify-between text-xs">
                      <span className="font-mono text-[10px] uppercase tracking-[0.09em] text-[#7A7770]">
                        {acc.pocketSquare.pattern === 'bordered'
                          ? 'Border Edge Color'
                          : 'Pattern Accent Color'}
                      </span>
                      <span className="font-semibold text-[#1A1A19]">
                        {getColor(acc.pocketSquare.patternColor).name}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {PATTERN_COLOR_PRESETS.filter(
                        (id) => id !== acc.pocketSquare.color
                      ).map((cid) => {
                        const c = getColor(cid);
                        const active = acc.pocketSquare.patternColor === cid;
                        const isLight = c.value >= 72;
                        return (
                          <button
                            key={cid}
                            type="button"
                            onClick={() => handlePocketSquarePatternColor(cid)}
                            title={c.name}
                            className={`flex h-7 w-7 items-center justify-center rounded-full border transition ${
                              active
                                ? 'scale-105 border-[#1A1A19] ring-2 ring-[#1A1A19] ring-offset-1'
                                : 'border-black/15 hover:scale-105'
                            }`}
                            style={{ backgroundColor: c.hex }}
                          >
                            {active && (
                              <Check
                                className={`h-3 w-3 ${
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
              </>
            )}
          </>
        )}

        {/* ================= HEADWEAR / HATS ================= */}
        {activeFocus === 'headwear' && (
          <>
            <div>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-[#1A1A19]">
                  Headwear / Hat Style
                </h2>
                <span className="text-[11px] text-[#66645E]">
                  {getHatMeta(acc.headwear.type).note}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {HAT_TYPES.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => handleHatType(h.id)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                      acc.headwear.type === h.id
                        ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                        : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#464540] hover:border-[#BDB9AE] hover:bg-white'
                    }`}
                  >
                    {h.label}
                  </button>
                ))}
              </div>
            </div>

            {acc.headwear.type !== 'none' ? (
              <div className="space-y-3.5 border-t border-[#ECEAE4] pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#5E5C56]">
                      Hat Color
                    </h3>
                    <span className="text-xs font-medium text-[#1A1A19]">
                      {hatColor.name}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setHatCustomOpen((v) => !v)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                      hatCustomOpen || hatColor.isCustom
                        ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                        : 'border-[#DCDAD1] bg-[#FAF9F6] text-[#464540] hover:border-[#1A1A19] hover:text-[#1A1A19]'
                    }`}
                  >
                    <Palette className="h-3 w-3" />
                    <span>{hatCustomOpen ? 'Hide Wheel' : 'Custom Color'}</span>
                  </button>
                </div>

                {/* Curated Hat Color Presets */}
                <div className="flex flex-wrap gap-1.5">
                  {HAT_COLOR_PRESETS.map((cid) => {
                    const c = getColor(cid);
                    const active = acc.headwear.color === cid;
                    const isLight = c.value >= 72;
                    return (
                      <button
                        key={cid}
                        type="button"
                        onClick={() => handleHatColor(cid)}
                        title={c.name}
                        className={`flex h-8 w-8 items-center justify-center rounded-full border transition ${
                          active
                            ? 'scale-105 border-[#1A1A19] ring-2 ring-[#1A1A19] ring-offset-1'
                            : 'border-black/15 hover:scale-105'
                        }`}
                        style={{ backgroundColor: c.hex }}
                      >
                        {active && (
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

                {/* Saved Swatches Row (reusable on hats too!) */}
                {savedColors.length > 0 && (
                  <div className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-2.5">
                    <div className="mb-1.5 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 font-mono text-[9.5px] uppercase tracking-[0.09em] text-[#7A7770]">
                        <Bookmark className="h-2.5 w-2.5" />
                        Saved Swatches ({savedColors.length})
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {savedColors.map((saved) => {
                        const c = getColor(saved.hex);
                        const active =
                          acc.headwear.color.toUpperCase() === saved.hex.toUpperCase();
                        const isLight = c.value >= 72;
                        return (
                          <div key={saved.id} className="group relative">
                            <button
                              type="button"
                              onClick={() => handleHatColor(saved.hex)}
                              title={`${saved.name} (${saved.hex})`}
                              className={`flex h-7 w-7 items-center justify-center rounded-full border transition ${
                                active
                                  ? 'scale-105 border-[#1A1A19] ring-2 ring-[#1A1A19] ring-offset-1'
                                  : 'border-black/15 hover:scale-105'
                              }`}
                              style={{ backgroundColor: saved.hex }}
                            >
                              {active && (
                                <Check
                                  className={`h-3 w-3 ${
                                    isLight ? 'text-[#1A1A19]' : 'text-white'
                                  }`}
                                  strokeWidth={2.7}
                                />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteSavedColor(saved.id);
                              }}
                              title={`Delete ${saved.name}`}
                              aria-label={`Delete saved color ${saved.name}`}
                              className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full border border-[#DCDAD1] bg-white text-[#5E5C56] opacity-0 shadow-xs transition hover:border-[#8B3A3A] hover:bg-[#8B3A3A] hover:text-white group-hover:opacity-100"
                            >
                              <X className="h-2.5 w-2.5" strokeWidth={2.5} />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Expandable Custom HSL Wheel for Hats */}
                {hatCustomOpen && (
                  <CustomColorWheel
                    selectedColorId={acc.headwear.color}
                    onSelect={handleHatColor}
                  />
                )}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-[#DFDDD5] bg-[#FAF9F6] p-4 text-center text-xs text-[#66645E]">
                Choose a Baseball Cap, Beanie, Flat Cap, Fedora, Panama Hat, or Bucket Hat
                above to preview headwear and test formality &amp; seasonal cohesion.
              </div>
            )}
          </>
        )}

        {/* ==================== EYEWEAR EDITOR ==================== */}
        {activeFocus === 'eyewear' && (
          <>
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <Glasses className="h-3.5 w-3.5 text-[#7A7770]" />
                  <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#5E5C56]">
                    Eyewear Style
                  </h3>
                </div>
                {onOpenEyewearGuide && (
                  <button
                    type="button"
                    onClick={onOpenEyewearGuide}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[#5E5C56] transition hover:text-[#1A1A19]"
                  >
                    <span>Eye Color &amp; Eyewear Guide</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {EYEWEAR_STYLES.map((item) => {
                  const active = acc.eyewear.style === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleEyewearStyle(item.id)}
                      title={item.note}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                        active
                          ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                          : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#464540] hover:border-[#BDB9AE] hover:bg-white'
                      }`}
                    >
                      {item.id !== 'none' && (
                        <MiniEyewearIcon style={item.id} active={active} />
                      )}
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {acc.eyewear.style !== 'none' && (
                <p className="text-[11px] text-[#66645E]">
                  {getEyewearStyleMeta(acc.eyewear.style).note} ·{' '}
                  <span className="text-[#464540]">
                    {getEyewearStyleMeta(acc.eyewear.style).faceShapeHint}.
                  </span>
                </p>
              )}
            </div>

            {acc.eyewear.style !== 'none' ? (
              <>
                {/* Lens Mode Toggle: Clear Optical vs. Sunglasses (Tinted) */}
                <div className="space-y-2 border-t border-[#ECEAE4] pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
                      Lens Mode
                    </span>
                    <span className="text-[11px] text-[#66645E]">
                      {
                        EYEWEAR_LENS_MODES.find((m) => m.id === acc.eyewear.lensMode)
                          ?.note
                      }
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {EYEWEAR_LENS_MODES.map((mode) => {
                      const active = acc.eyewear.lensMode === mode.id;
                      return (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() => handleEyewearLensMode(mode.id)}
                          className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition ${
                            active
                              ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                              : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#464540] hover:border-[#BDB9AE] hover:bg-white'
                          }`}
                        >
                          {mode.id === 'sunglasses' ? (
                            <Sun className="h-3.5 w-3.5" />
                          ) : (
                            <Eye className="h-3.5 w-3.5" />
                          )}
                          <span>{mode.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Polarized Toggle & Lens Tint / Finish Selector (active when Sunglasses selected) */}
                {acc.eyewear.lensMode === 'sunglasses' && (
                  <div className="space-y-2.5 border-t border-[#ECEAE4] pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
                        Lens Tint &amp; Polarization
                      </span>
                      <button
                        type="button"
                        onClick={() => handleEyewearPolarized(!acc.eyewear.polarized)}
                        aria-pressed={acc.eyewear.polarized}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                          acc.eyewear.polarized
                            ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                            : 'border-[#DCDAD1] bg-[#FAF9F6] text-[#464540] hover:border-[#1A1A19]'
                        }`}
                      >
                        <Sparkles className="h-3 w-3" />
                        <span>Polarized: {acc.eyewear.polarized ? 'On' : 'Off'}</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {EYEWEAR_LENS_TINTS.map((tint) => {
                        const active = acc.eyewear.lensTint === tint.id;
                        const showSheen = acc.eyewear.polarized || tint.isMirror;
                        const swatchBg = showSheen
                          ? `linear-gradient(135deg, ${tint.baseHex} 0%, ${tint.midHex} 42%, ${tint.highlightHex} 54%, ${tint.midHex} 66%, ${tint.baseHex} 100%)`
                          : `linear-gradient(145deg, ${tint.midHex} 0%, ${tint.baseHex} 100%)`;
                        return (
                          <button
                            key={tint.id}
                            type="button"
                            onClick={() => handleEyewearLensTint(tint.id)}
                            title={tint.note}
                            className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs font-medium transition ${
                              active
                                ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                                : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#464540] hover:border-[#BDB9AE] hover:bg-white'
                            }`}
                          >
                            <span
                              className="h-4 w-4 shrink-0 rounded-full border border-black/25"
                              style={{ background: swatchBg }}
                            />
                            <span className="truncate">{tint.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    <p className="text-[11px] text-[#66645E]">
                      {eyewearTintMeta.note}.
                    </p>
                  </div>
                )}

                {/* Frame Finish Swatches */}
                <div className="space-y-2.5 border-t border-[#ECEAE4] pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
                      Frame Finish — {eyewearFrameMeta.label}
                    </span>
                    <span className="rounded-full border border-[#E6E4DD] bg-[#FAF9F6] px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.07em] text-[#5E5C56]">
                      {eyewearFrameMeta.undertone} tone
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {EYEWEAR_FRAME_FINISHES.map((finish) => {
                      const active = acc.eyewear.frameFinish === finish.id;
                      const swatchBg =
                        finish.id === 'tortoiseshell'
                          ? 'radial-gradient(circle at 30% 30%, #C98338 0%, #7C441A 55%, #3C200D 100%)'
                          : finish.id === 'crystal'
                          ? 'linear-gradient(135deg, #FFFFFF 0%, #E4E9EE 55%, #CFD7DF 100%)'
                          : finish.hex;
                      return (
                        <button
                          key={finish.id}
                          type="button"
                          onClick={() => handleEyewearFrameFinish(finish.id)}
                          title={finish.note}
                          className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs font-medium transition ${
                            active
                              ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                              : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#464540] hover:border-[#BDB9AE] hover:bg-white'
                          }`}
                        >
                          <span
                            className="h-4 w-4 shrink-0 rounded-full border border-black/20"
                            style={{ background: swatchBg }}
                          />
                          <span className="truncate">{finish.shortLabel}</span>
                        </button>
                      );
                    })}
                  </div>

                  <p className="text-[11px] text-[#66645E]">{eyewearFrameMeta.note}.</p>

                  {eyewearMetalMismatch && activeHardwareMetal && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EAD8BF] bg-[#FDF9F3] px-3 py-2 text-[11px] text-[#7A4D1D]">
                      <span>
                        Frame metal leans{' '}
                        <strong>
                          {eyewearMetal === 'gold' ? 'Gold' : 'Silver'}
                        </strong>{' '}
                        while your hardware is{' '}
                        <strong>
                          {getMetalMeta(activeHardwareMetal).shortLabel}
                        </strong>
                        .
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleEyewearFrameFinish(
                            activeHardwareMetal === 'gold'
                              ? 'gold-wire'
                              : 'silver-wire'
                          )
                        }
                        className="rounded-full bg-[#1A1A19] px-2.5 py-1 text-[10.5px] font-medium text-[#F5F4F0] transition hover:bg-[#333330]"
                      >
                        Match to {getMetalMeta(activeHardwareMetal).shortLabel}
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="rounded-xl border border-dashed border-[#DFDDD5] bg-[#FAF9F6] p-4 text-center text-xs text-[#66645E]">
                Select Wayfarer, Aviator, Clubmaster, Round / Panto, or Rectangular frames
                above to preview optical glasses or sunglasses on the Mannequin or flat-lay.
              </div>
            )}
          </>
        )}

        {/* ==================== SOCKS EDITOR ==================== */}
        {activeFocus === 'socks' && (
          <>
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#5E5C56]">
                  Sock Length &amp; Style
                </h3>
                <span className="text-[11px] text-[#66645E]">
                  {getSockStyleMeta(acc.socks.style).note}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {SOCK_STYLES.map((st) => {
                  const active = acc.socks.style === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => handleSockStyle(st.id)}
                      title={st.note}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                        active
                          ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                          : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#464540] hover:border-[#BDB9AE] hover:bg-white'
                      }`}
                    >
                      {st.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {acc.socks.style !== 'no-show' ? (
              <>
                {/* Sock Pattern Selector */}
                <div className="space-y-2 border-t border-[#ECEAE4] pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
                      Sock Pattern
                    </span>
                    <span className="text-xs font-medium text-[#1A1A19]">
                      {getSockPatternMeta(acc.socks.pattern).label}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {SOCK_PATTERNS.map((pat) => {
                      const active = acc.socks.pattern === pat.id;
                      return (
                        <button
                          key={pat.id}
                          type="button"
                          onClick={() => handleSockPattern(pat.id)}
                          className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                            active
                              ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                              : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#464540] hover:border-[#BDB9AE] hover:bg-white'
                          }`}
                        >
                          {pat.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Sock Primary Color Picker */}
                <div className="space-y-3 border-t border-[#ECEAE4] pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#5E5C56]">
                        Sock Color
                      </h3>
                      <span className="text-xs font-medium text-[#1A1A19]">
                        {sockColor.name}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleSockColor(outfit.bottoms)}
                        title={`Match your ${bottomsColor.name} trousers for an unbroken leg line`}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#DCDAD1] bg-[#FAF9F6] px-2.5 py-1 text-[11px] font-medium text-[#1A1A19] transition hover:border-[#1A1A19] hover:bg-white"
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-full border border-black/20"
                          style={{ backgroundColor: bottomsColor.hex }}
                        />
                        <span>Match Trousers ({bottomsColor.shortName})</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSockCustomOpen((v) => !v)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                          sockCustomOpen || sockColor.isCustom
                            ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                            : 'border-[#DCDAD1] bg-[#FAF9F6] text-[#464540] hover:border-[#1A1A19] hover:text-[#1A1A19]'
                        }`}
                      >
                        <Palette className="h-3 w-3" />
                        <span>{sockCustomOpen ? 'Hide Wheel' : 'Custom Color'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Curated Sock Color Swatches */}
                  <div className="flex flex-wrap gap-1.5">
                    {SOCK_COLOR_PRESETS.map((cid) => {
                      const c = getColor(cid);
                      const active = acc.socks.color === cid;
                      const isLight = c.value >= 72;
                      return (
                        <button
                          key={cid}
                          type="button"
                          onClick={() => handleSockColor(cid)}
                          title={c.name}
                          className={`flex h-8 w-8 items-center justify-center rounded-full border transition ${
                            active
                              ? 'scale-105 border-[#1A1A19] ring-2 ring-[#1A1A19] ring-offset-1'
                              : 'border-black/15 hover:scale-105'
                          }`}
                          style={{ backgroundColor: c.hex }}
                        >
                          {active && (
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

                  {/* Saved Swatches Row */}
                  {savedColors.length > 0 && (
                    <div className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-2.5">
                      <div className="mb-1.5 flex items-center justify-between">
                        <span className="inline-flex items-center gap-1 font-mono text-[9.5px] uppercase tracking-[0.09em] text-[#7A7770]">
                          <Bookmark className="h-2.5 w-2.5" />
                          Saved Swatches ({savedColors.length})
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {savedColors.map((saved) => {
                          const c = getColor(saved.hex);
                          const active =
                            acc.socks.color.toUpperCase() === saved.hex.toUpperCase();
                          const isLight = c.value >= 72;
                          return (
                            <div key={saved.id} className="group relative">
                              <button
                                type="button"
                                onClick={() => handleSockColor(saved.hex)}
                                title={`${saved.name} (${saved.hex})`}
                                className={`flex h-7 w-7 items-center justify-center rounded-full border transition ${
                                  active
                                    ? 'scale-105 border-[#1A1A19] ring-2 ring-[#1A1A19] ring-offset-1'
                                    : 'border-black/15 hover:scale-105'
                                }`}
                                style={{ backgroundColor: saved.hex }}
                              >
                                {active && (
                                  <Check
                                    className={`h-3 w-3 ${
                                      isLight ? 'text-[#1A1A19]' : 'text-white'
                                    }`}
                                    strokeWidth={2.7}
                                  />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteSavedColor(saved.id);
                                }}
                                title={`Delete ${saved.name}`}
                                aria-label={`Delete saved color ${saved.name}`}
                                className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full border border-[#DCDAD1] bg-white text-[#5E5C56] opacity-0 shadow-xs transition hover:border-[#8B3A3A] hover:bg-[#8B3A3A] hover:text-white group-hover:opacity-100"
                              >
                                <X className="h-2.5 w-2.5" strokeWidth={2.5} />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Custom HSL Wheel for Socks */}
                  {sockCustomOpen && (
                    <CustomColorWheel
                      selectedColorId={acc.socks.color}
                      onSelect={handleSockColor}
                    />
                  )}
                </div>

                {/* Pattern Accent Color (Striped / Argyle / Micro-Dot) */}
                {acc.socks.pattern !== 'solid' && acc.socks.pattern !== 'ribbed' && (
                  <div className="space-y-2 border-t border-[#ECEAE4] pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
                        Pattern Accent Color
                      </span>
                      <span className="text-xs font-medium text-[#1A1A19]">
                        {sockPatternColor.name}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {PATTERN_COLOR_PRESETS.filter((cid) => cid !== acc.socks.color).map(
                        (cid) => {
                          const c = getColor(cid);
                          const active = acc.socks.patternColor === cid;
                          const isLight = c.value >= 72;
                          return (
                            <button
                              key={cid}
                              type="button"
                              onClick={() => handleSockPatternColor(cid)}
                              title={`Accent: ${c.name}`}
                              className={`flex h-7 w-7 items-center justify-center rounded-full border transition ${
                                active
                                  ? 'scale-105 border-[#1A1A19] ring-2 ring-[#1A1A19] ring-offset-1'
                                  : 'border-black/15 hover:scale-105'
                              }`}
                              style={{ backgroundColor: c.hex }}
                            >
                              {active && (
                                <Check
                                  className={`h-3 w-3 ${
                                    isLight ? 'text-[#1A1A19]' : 'text-white'
                                  }`}
                                  strokeWidth={2.7}
                                />
                              )}
                            </button>
                          );
                        }
                      )}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="rounded-xl border border-dashed border-[#DFDDD5] bg-[#FAF9F6] p-4 text-center text-xs text-[#66645E]">
                No-Show socks stay hidden below the shoe collar—ideal for loafers, boat
                shoes, and warm-weather shorts. Select <strong>Ankle</strong>,{' '}
                <strong>Crew</strong>, or <strong>Over-the-Calf</strong> above to style
                visible socks.
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

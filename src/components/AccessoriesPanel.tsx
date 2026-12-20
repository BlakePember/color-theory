import { useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  Check,
  Lock,
  Palette,
  Plus,
  Sparkles,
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
  TIE_KNOTS,
  TieKnotType,
  WATCH_STRAP_FIELD_PRESETS,
  WATCH_STRAP_LEATHER_PRESETS,
  WATCH_TYPES,
  WatchType,
  getBeltStyleMeta,
  getDefaultHatColor,
  getDefaultNeckwearPatternColor,
  getDefaultPocketSquarePatternColor,
  getHatMeta,
  getMetalMeta,
  getNeckwearMeta,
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
  lockedAccessories?: Set<AccessoryFocus>;
  onToggleLockAccessory?: (focus: AccessoryFocus) => void;
  onAddAccessoryToCloset?: (focus: 'belt' | 'neckwear' | 'headwear') => void;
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
  lockedAccessories,
  onToggleLockAccessory,
  onAddAccessoryToCloset,
}: AccessoriesPanelProps) {
  const acc = resolveAccessories(outfit);
  const types = resolveGarmentTypes(outfit);
  const hasTailoredOuter = isTailoredJacket(types.outerType);
  const savedColors = useSavedColors();
  const [hatCustomOpen, setHatCustomOpen] = useState(false);

  const beltColorId = outfit.belt ?? getDefaultBeltColor(outfit);
  const beltColor = getColor(beltColorId);
  const neckColor = getColor(acc.neckwear.color);
  const watchStrapColor = getColor(acc.watch.strapColor);
  const psColor = getColor(acc.pocketSquare.color);
  const hatColor = getColor(acc.headwear.color);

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
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7A7770]">
          Finishing Accessories (5)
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

      {/* 5 Accessory Selector Cards with Lock/Unlock Controls */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {cards.map((card) => {
          const selected = activeFocus === card.id;
          const isLocked = Boolean(lockedAccessories?.has(card.id));
          return (
            <div
              key={card.id}
              className={`relative flex flex-col rounded-xl border p-2.5 transition ${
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
                  onClick={() => onSelectFocus(card.id)}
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
      </div>
    </div>
  );
}

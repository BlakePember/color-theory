import { RefObject, useId } from 'react';
import {
  FabricType,
  GarmentSlot,
  OutfitState,
  PatternSlot,
  getColor,
  getDefaultBeltColor,
  getDefaultMidColor,
  getGarmentShading,
  getSlotColorId,
  getSlotFabric,
  getSlotPattern,
  resolveGarmentTypes,
  resolveOutfitFits,
  resolveTrouserBreak,
} from '../data/colors';
import {
  AccessoryFocus,
  EyewearFrameFinish,
  EyewearLensMode,
  EyewearLensTint,
  EyewearStyle,
  NeckwearPatternType,
  PocketSquarePatternType,
  SockPatternType,
  TieKnotType,
  getEyewearFrameMeta,
  getEyewearLensTintMeta,
  getEyewearStyleMeta,
  getHatMeta,
  getMetalMeta,
  getNeckwearMeta,
  getSockPatternMeta,
  getSockStyleMeta,
  getTieKnotMeta,
  resolveAccessories,
} from '../data/accessories';
import {
  getBaseMeta,
  getBottomsMeta,
  getMidMeta,
  getOuterMeta,
  getShoesMeta,
  isFormalMidLayer,
  isShortsType,
  isTailoredJacket,
} from '../data/garments';
import {
  GarmentPatternType,
  PATTERN_SLOTS,
  getPatternMeta,
  isPatternSlot,
} from '../data/patterns';
import {
  MannequinConfig,
  MannequinFacialHairId,
  getHairColorMeta,
  getSkinToneMeta,
} from '../data/mannequin';
import { BodyShapeId, getEyeColorMeta } from '../data/personalProfile';

type SilhouetteMannequinProp = Omit<MannequinConfig, 'facialHair' | 'bodyShape'> & {
  facialHair?: MannequinFacialHairId;
  bodyShape?: BodyShapeId;
};

interface OutfitSilhouetteProps {
  outfit: OutfitState;
  activeSlot?: GarmentSlot | null;
  activeAccessory?: AccessoryFocus | null;
  lockedSlots?: Set<GarmentSlot>;
  missingSlot?: GarmentSlot | null;
  missingAccessory?: AccessoryFocus | null;
  onSelectSlot?: (slot: GarmentSlot) => void;
  onSelectAccessory?: (accessory: AccessoryFocus) => void;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  showLabels?: boolean;
  svgRef?: RefObject<SVGSVGElement | null>;
  mannequin?: SilhouetteMannequinProp;
}

const TEXTURE_SLOTS: GarmentSlot[] = ['jacket', 'midLayer', 'top', 'bottoms', 'shoes'];

function SvgFabricTextureDef({
  id,
  fabric,
  baseHex,
  value,
}: {
  id: string;
  fabric: FabricType;
  baseHex: string;
  value: number;
}) {
  if (fabric === 'cotton') return null;

  const isDark = value <= 38;
  const lightInk = isDark ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.28)';
  const darkInk = isDark ? 'rgba(0,0,0,0.28)' : 'rgba(26,26,25,0.11)';

  if (fabric === 'corduroy') {
    return (
      <pattern id={id} width="4.4" height="8" patternUnits="userSpaceOnUse">
        <rect width="4.4" height="8" fill={baseHex} />
        <line x1="1.1" y1="0" x2="1.1" y2="8" stroke={darkInk} strokeWidth="1.15" />
        <line x1="2.4" y1="0" x2="2.4" y2="8" stroke={lightInk} strokeWidth="0.7" />
      </pattern>
    );
  }

  if (fabric === 'denim') {
    return (
      <pattern id={id} width="6" height="6" patternUnits="userSpaceOnUse">
        <rect width="6" height="6" fill={baseHex} />
        <path d="M-1 5 L5 -1 M1 7 L7 1" stroke={lightInk} strokeWidth="0.75" />
        <path d="M0 3 L3 0 M3 6 L6 3" stroke={darkInk} strokeWidth="0.65" />
      </pattern>
    );
  }

  if (fabric === 'linen') {
    return (
      <pattern id={id} width="12" height="10" patternUnits="userSpaceOnUse">
        <rect width="12" height="10" fill={baseHex} />
        <line x1="0" y1="2.5" x2="7.5" y2="2.5" stroke={darkInk} strokeWidth="0.65" />
        <line x1="4" y1="7" x2="11.5" y2="7" stroke={lightInk} strokeWidth="0.75" />
        <line x1="3" y1="0" x2="3" y2="5.5" stroke={lightInk} strokeWidth="0.55" />
        <line x1="9" y1="4.5" x2="9" y2="10" stroke={darkInk} strokeWidth="0.55" />
      </pattern>
    );
  }

  if (fabric === 'wool-tweed') {
    return (
      <pattern id={id} width="8" height="8" patternUnits="userSpaceOnUse">
        <rect width="8" height="8" fill={baseHex} />
        <path d="M0 4 L4 0 L8 4 M0 8 L4 4 L8 8" fill="none" stroke={darkInk} strokeWidth="0.6" />
        <circle cx="2" cy="2" r="0.65" fill={lightInk} />
        <circle cx="6" cy="5.5" r="0.6" fill={darkInk} />
        <circle cx="5" cy="1.8" r="0.45" fill={lightInk} />
      </pattern>
    );
  }

  if (fabric === 'knit') {
    return (
      <pattern id={id} width="6.5" height="6" patternUnits="userSpaceOnUse">
        <rect width="6.5" height="6" fill={baseHex} />
        <path d="M0.8 1.2 L3.25 4.2 L5.7 1.2" fill="none" stroke={darkInk} strokeWidth="0.85" strokeLinecap="round" />
        <path d="M0.8 4.4 L3.25 1.8 L5.7 4.4" fill="none" stroke={lightInk} strokeWidth="0.55" strokeLinecap="round" />
      </pattern>
    );
  }

  if (fabric === 'suede') {
    return (
      <pattern id={id} width="7" height="7" patternUnits="userSpaceOnUse">
        <rect width="7" height="7" fill={baseHex} />
        <circle cx="1.4" cy="1.6" r="0.65" fill={darkInk} />
        <circle cx="4.8" cy="2.1" r="0.55" fill={lightInk} />
        <circle cx="2.7" cy="4.9" r="0.6" fill={lightInk} />
        <circle cx="5.9" cy="5.7" r="0.65" fill={darkInk} />
      </pattern>
    );
  }

  // smooth-leather: sleek subtle sheen gradient
  return (
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stopColor={baseHex} />
      <stop offset="42%" stopColor={baseHex} />
      <stop offset="56%" stopColor="#FFFFFF" stopOpacity={isDark ? '0.16' : '0.22'} />
      <stop offset="70%" stopColor={baseHex} />
      <stop offset="100%" stopColor={baseHex} />
    </linearGradient>
  );
}

function SvgGarmentPatternDef({
  id,
  slot,
  type,
  primaryHex,
  secondaryHex,
}: {
  id: string;
  slot: PatternSlot;
  type: GarmentPatternType;
  primaryHex: string;
  secondaryHex: string;
}) {
  if (type === 'solid') return null;

  if (type === 'vertical-stripes') {
    const pitch = slot === 'bottoms' ? 9 : 7;
    const stripeW = slot === 'bottoms' ? 1.5 : 2.1;
    return (
      <pattern id={id} width={pitch} height={pitch} patternUnits="userSpaceOnUse">
        <rect width={pitch} height={pitch} fill={primaryHex} />
        <rect x="0" y="0" width={stripeW} height={pitch} fill={secondaryHex} fillOpacity="0.88" />
      </pattern>
    );
  }

  if (type === 'horizontal-stripes') {
    return (
      <pattern id={id} width="12" height="10.5" patternUnits="userSpaceOnUse">
        <rect width="12" height="10.5" fill={primaryHex} />
        <rect x="0" y="0" width="12" height="3.3" fill={secondaryHex} fillOpacity="0.9" />
      </pattern>
    );
  }

  if (type === 'plaid') {
    return (
      <pattern id={id} width="20" height="20" patternUnits="userSpaceOnUse">
        <rect width="20" height="20" fill={primaryHex} />
        <rect x="0" y="0" width="6.5" height="20" fill={secondaryHex} fillOpacity="0.48" />
        <rect x="0" y="0" width="20" height="6.5" fill={secondaryHex} fillOpacity="0.48" />
        <rect x="2.7" y="0" width="1.1" height="20" fill={primaryHex} fillOpacity="0.42" />
        <rect x="0" y="2.7" width="20" height="1.1" fill={primaryHex} fillOpacity="0.42" />
        <rect x="13" y="0" width="1.35" height="20" fill={secondaryHex} fillOpacity="0.74" />
        <rect x="0" y="13" width="20" height="1.35" fill={secondaryHex} fillOpacity="0.74" />
      </pattern>
    );
  }

  if (type === 'gingham') {
    return (
      <pattern id={id} width="11" height="11" patternUnits="userSpaceOnUse">
        <rect width="11" height="11" fill={primaryHex} />
        <rect x="0" y="0" width="5.5" height="11" fill={secondaryHex} fillOpacity="0.36" />
        <rect x="0" y="0" width="11" height="5.5" fill={secondaryHex} fillOpacity="0.36" />
        <rect x="0" y="0" width="5.5" height="5.5" fill={secondaryHex} fillOpacity="0.34" />
      </pattern>
    );
  }

  if (type === 'herringbone') {
    return (
      <pattern id={id} width="10" height="8" patternUnits="userSpaceOnUse">
        <rect width="10" height="8" fill={primaryHex} />
        <path
          d="M0 4 L5 0 L10 4 M0 8 L5 4 L10 8"
          fill="none"
          stroke={secondaryHex}
          strokeWidth="1.25"
          strokeOpacity="0.44"
        />
        <path
          d="M0 2 L5 -2 L10 2"
          fill="none"
          stroke={secondaryHex}
          strokeWidth="0.7"
          strokeOpacity="0.22"
        />
      </pattern>
    );
  }

  if (type === 'tropical-floral') {
    return (
      <pattern id={id} width="26" height="26" patternUnits="userSpaceOnUse">
        <rect width="26" height="26" fill={primaryHex} />
        {/* Stylized tropical palm frond cluster */}
        <path
          d="M2 12 Q6 6 12 4 M4 10 L3 5 M6 8 L9 3 M8 7 L12 8 M5 11 L9 12"
          fill="none"
          stroke={secondaryHex}
          strokeWidth="1.35"
          strokeLinecap="round"
          strokeOpacity="0.82"
        />
        <ellipse
          cx="10.5"
          cy="6"
          rx="2.6"
          ry="1.15"
          transform="rotate(-32 10.5 6)"
          fill={secondaryHex}
          fillOpacity="0.52"
        />
        <ellipse
          cx="7"
          cy="10"
          rx="2.4"
          ry="1.05"
          transform="rotate(24 7 10)"
          fill={secondaryHex}
          fillOpacity="0.46"
        />
        {/* Staggered 5-petal tropical hibiscus blossom */}
        <g transform="translate(19, 17.5)" fill={secondaryHex} fillOpacity="0.72">
          <circle cx="0" cy="-2.6" r="1.8" />
          <circle cx="2.5" cy="-0.8" r="1.8" />
          <circle cx="1.5" cy="2.1" r="1.8" />
          <circle cx="-1.5" cy="2.1" r="1.8" />
          <circle cx="-2.5" cy="-0.8" r="1.8" />
          <circle cx="0" cy="0" r="1.15" fill={primaryHex} />
        </g>
        {/* Companion foliage accent */}
        <path
          d="M15 6 Q19 4 23 8 Q19 9.5 15 6 Z"
          fill={secondaryHex}
          fillOpacity="0.48"
        />
        <path
          d="M3 22 Q7 19 10 23 Q6 24.5 3 22 Z"
          fill={secondaryHex}
          fillOpacity="0.45"
        />
      </pattern>
    );
  }

  return (
    <pattern id={id} width="9" height="9" patternUnits="userSpaceOnUse">
      <rect width="9" height="9" fill={primaryHex} />
      <circle cx="2.25" cy="2.25" r="0.95" fill={secondaryHex} fillOpacity="0.82" />
      <circle cx="6.75" cy="6.75" r="0.95" fill={secondaryHex} fillOpacity="0.82" />
    </pattern>
  );
}

function SvgAccessoryPatternDef({
  id,
  type,
  primaryHex,
  secondaryHex,
}: {
  id: string;
  type: NeckwearPatternType | PocketSquarePatternType;
  primaryHex: string;
  secondaryHex: string;
}) {
  if (type === 'solid' || type === 'bordered') return null;

  if (type === 'repp-stripes') {
    return (
      <pattern
        id={id}
        width="10"
        height="10"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(38)"
      >
        <rect width="10" height="10" fill={primaryHex} />
        <rect x="0" y="0" width="2.8" height="10" fill={secondaryHex} fillOpacity="0.9" />
        <rect x="4.1" y="0" width="0.8" height="10" fill={secondaryHex} fillOpacity="0.55" />
      </pattern>
    );
  }

  if (type === 'plaid') {
    return (
      <pattern id={id} width="12" height="12" patternUnits="userSpaceOnUse">
        <rect width="12" height="12" fill={primaryHex} />
        <rect x="0" y="0" width="4" height="12" fill={secondaryHex} fillOpacity="0.46" />
        <rect x="0" y="0" width="12" height="4" fill={secondaryHex} fillOpacity="0.46" />
        <rect x="8" y="0" width="1" height="12" fill={secondaryHex} fillOpacity="0.78" />
        <rect x="0" y="8" width="12" height="1" fill={secondaryHex} fillOpacity="0.78" />
      </pattern>
    );
  }

  // micro-dot
  return (
    <pattern id={id} width="7" height="7" patternUnits="userSpaceOnUse">
      <rect width="7" height="7" fill={primaryHex} />
      <circle cx="1.8" cy="1.8" r="0.85" fill={secondaryHex} fillOpacity="0.86" />
      <circle cx="5.3" cy="5.3" r="0.85" fill={secondaryHex} fillOpacity="0.86" />
    </pattern>
  );
}

/** Renders the selected tie knot geometry (width, symmetry, and decorative pleats) cleanly at the collar */
function SvgTieKnotShape({
  knot,
  fill,
  stroke,
  detail,
  strokeWidth,
  showDimple = false,
}: {
  knot: TieKnotType;
  fill: string;
  stroke: string;
  detail: string;
  strokeWidth: number;
  showDimple?: boolean;
}) {
  if (knot === 'four-in-hand') {
    return (
      <>
        {/* Slim, slightly tapered & subtly asymmetrical Four-in-Hand */}
        <path
          d="M136.3 36.8 L144.3 37.4 L142.8 47.4 L137.4 46.9 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
        {showDimple && (
          <line x1="140.2" y1="47.6" x2="139.8" y2="54.8" stroke={detail} strokeWidth="0.9" />
        )}
      </>
    );
  }

  if (knot === 'full-windsor') {
    return (
      <>
        {/* Wide, authoritative symmetrical triangle (Full Windsor) */}
        <path
          d="M132.1 36.2 L147.9 36.2 L143.9 47.2 L136.1 47.2 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
        {/* Subtle full-knot crown contour */}
        <path
          d="M134.5 38.4 Q140 40.4 145.5 38.4"
          fill="none"
          stroke={detail}
          strokeWidth="0.7"
          strokeOpacity="0.65"
        />
        {showDimple && (
          <path
            d="M138.8 47.6 Q140 52 140 56 M141.2 47.6 Q140 52 140 56"
            fill="none"
            stroke={detail}
            strokeWidth="0.85"
          />
        )}
      </>
    );
  }

  if (knot === 'pratt') {
    return (
      <>
        {/* Compact, neat symmetrical inverted triangle (Pratt / Shelby) */}
        <path
          d="M134.8 36.9 L145.2 36.9 L142.7 45.9 L137.3 45.9 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
        {showDimple && (
          <line x1="140" y1="46.4" x2="140" y2="53.6" stroke={detail} strokeWidth="0.9" />
        )}
      </>
    );
  }

  if (knot === 'eldredge') {
    return (
      <>
        {/* Sculpted layered multi-fold decorative Eldredge / Trinity knot */}
        <path
          d="M132.6 36.3 L147.4 36.3 L144.3 47.4 L140 49.4 L135.7 47.4 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
        <path
          d="M134.4 39.2 L140 43.0 L145.6 39.2 M135.8 43.2 L140 46.6 L144.2 43.2"
          fill="none"
          stroke={detail}
          strokeWidth="0.95"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {showDimple && (
          <line x1="140" y1="49.5" x2="140" y2="55.5" stroke={detail} strokeWidth="0.85" />
        )}
      </>
    );
  }

  // Half-Windsor (balanced medium symmetrical triangle)
  return (
    <>
      <path
        d="M134.1 36.6 L145.9 36.6 L143.3 46.9 L136.7 46.9 Z"
        fill={fill}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      {showDimple && (
        <line x1="140" y1="47.4" x2="140" y2="55.2" stroke={detail} strokeWidth="0.95" />
      )}
    </>
  );
}

function SvgSockPatternDef({
  id,
  pattern,
  primaryHex,
  secondaryHex,
  detailHex,
}: {
  id: string;
  pattern: SockPatternType;
  primaryHex: string;
  secondaryHex: string;
  detailHex: string;
}) {
  if (pattern === 'solid') return null;

  if (pattern === 'ribbed') {
    return (
      <pattern id={id} width="3.8" height="8" patternUnits="userSpaceOnUse">
        <rect width="3.8" height="8" fill={primaryHex} />
        <line x1="1.2" y1="0" x2="1.2" y2="8" stroke={detailHex} strokeWidth="0.9" strokeOpacity="0.65" />
      </pattern>
    );
  }

  if (pattern === 'striped') {
    return (
      <pattern id={id} width="12" height="9" patternUnits="userSpaceOnUse">
        <rect width="12" height="9" fill={primaryHex} />
        <rect x="0" y="0" width="12" height="2.8" fill={secondaryHex} fillOpacity="0.92" />
      </pattern>
    );
  }

  if (pattern === 'argyle') {
    return (
      <pattern id={id} width="12" height="16" patternUnits="userSpaceOnUse">
        <rect width="12" height="16" fill={primaryHex} />
        <path d="M6 0 L12 8 L6 16 L0 8 Z" fill={secondaryHex} fillOpacity="0.58" />
        <path
          d="M0 0 L12 16 M12 0 L0 16"
          stroke={detailHex}
          strokeWidth="0.7"
          strokeOpacity="0.7"
        />
      </pattern>
    );
  }

  // micro-dot
  return (
    <pattern id={id} width="7" height="7" patternUnits="userSpaceOnUse">
      <rect width="7" height="7" fill={primaryHex} />
      <circle cx="1.8" cy="1.8" r="0.95" fill={secondaryHex} fillOpacity="0.88" />
      <circle cx="5.3" cy="5.3" r="0.95" fill={secondaryHex} fillOpacity="0.88" />
    </pattern>
  );
}

/**
 * Canonical editorial eyewear silhouette centered at (0, 0), width ≈ 36px (-18..+18).
 * Renders cleanly both across the Mannequin face and floating above the flat-lay collar.
 */
function SvgEyewearGraphic({
  style,
  lensMode,
  frameFinish,
  polarized,
  lensTint,
  lensGradId,
  tortoisePatId,
  active,
}: {
  style: EyewearStyle;
  lensMode: EyewearLensMode;
  frameFinish: EyewearFrameFinish;
  polarized: boolean;
  lensTint: EyewearLensTint;
  lensGradId: string;
  tortoisePatId: string;
  active: boolean;
}) {
  if (style === 'none') return null;

  const frameMeta = getEyewearFrameMeta(frameFinish);
  const tintMeta = getEyewearLensTintMeta(lensTint);
  const isSun = lensMode === 'sunglasses';
  const isPolarizedSun = isSun && (polarized || tintMeta.isMirror);
  const isCrystal = frameFinish === 'crystal';
  const isTortoise = frameFinish === 'tortoiseshell';

  const frameFill = isTortoise ? `url(#${tortoisePatId})` : frameMeta.hex;
  const frameStroke = active ? '#1A1A19' : frameMeta.strokeHex;
  const frameOpacity = isCrystal ? 0.78 : 1;

  // Lens styling: Polarized gradient sheen vs matte tinted sun vs clear optical
  const lensFill = isSun
    ? isPolarizedSun
      ? `url(#${lensGradId})`
      : tintMeta.baseHex
    : '#F8FBFF';
  const lensOpacity = isSun ? (tintMeta.isMirror ? 0.94 : 0.87) : 0.2;
  const glareOpacity = isPolarizedSun ? 0.52 : isSun ? 0.28 : 0.48;

  // Lower metal rim tone for Clubmaster browline
  const clubMetalHex =
    frameFinish === 'tortoiseshell' || frameFinish === 'gold-wire'
      ? '#C9A24D'
      : frameFinish === 'gunmetal'
      ? '#555A62'
      : '#B9BFC7';
  const clubMetalStroke =
    frameFinish === 'tortoiseshell' || frameFinish === 'gold-wire'
      ? '#7F6327'
      : '#4F545B';

  const rivetFill =
    frameFinish === 'tortoiseshell' || frameFinish === 'gold-wire'
      ? '#D7B463'
      : '#D4D8DE';

  if (style === 'wayfarer') {
    return (
      <g
        data-eyewear-style="wayfarer"
        data-eyewear-lens={lensMode}
        data-eyewear-polarized={isPolarizedSun ? 'true' : 'false'}
        data-eyewear-tint={isSun ? lensTint : 'clear'}
      >
        {/* Temple ear arms hint */}
        <line x1="-17.5" y1="-3.4" x2="-15.8" y2="-3.4" stroke={frameStroke} strokeWidth="1.6" strokeLinecap="round" />
        <line x1="15.8" y1="-3.4" x2="17.5" y2="-3.4" stroke={frameStroke} strokeWidth="1.6" strokeLinecap="round" />
        {/* Sculpted Wayfarer Frame Shell (outer rims + keyhole bridge) */}
        <path
          d="M-16.8 -4.8 L-2.1 -4.4 Q0 -4.8 2.1 -4.4 L16.8 -4.8 Q17.4 -4.6 17.2 -3.4 L15.9 2.6 Q15.3 5.2 12.1 5.3 L5.7 5.3 Q3.1 5.1 2.4 2.6 L1.9 -0.8 Q0 -2.4 -1.9 -0.8 L-2.4 2.6 Q-3.1 5.1 -5.7 5.3 L-12.1 5.3 Q-15.3 5.2 -15.9 2.6 L-17.2 -3.4 Q-17.4 -4.6 -16.8 -4.8 Z"
          fill={frameFill}
          fillOpacity={frameOpacity}
          stroke={frameStroke}
          strokeWidth={active ? 1.15 : 0.75}
          strokeLinejoin="round"
        />
        {/* Left & Right Lenses */}
        <path
          d="M-14.9 -3.1 L-3.6 -2.9 L-4.1 2.2 Q-4.5 3.7 -6.4 3.8 L-11.6 3.8 Q-13.7 3.7 -14.2 1.9 Z"
          fill={lensFill}
          fillOpacity={lensOpacity}
          stroke={frameStroke}
          strokeWidth="0.45"
        />
        <path
          d="M3.6 -2.9 L14.9 -3.1 L14.2 1.9 Q13.7 3.7 11.6 3.8 L6.4 3.8 Q4.5 3.7 4.1 2.2 Z"
          fill={lensFill}
          fillOpacity={lensOpacity}
          stroke={frameStroke}
          strokeWidth="0.45"
        />
        {/* Crisp Diagonal Lens Reflection (+ secondary polarized parallel flash) */}
        <path
          d="M-12.5 -2.2 L-10.2 2.4 M6.1 -2.2 L8.4 2.4"
          stroke="#FFFFFF"
          strokeWidth={isPolarizedSun ? '1.15' : '0.9'}
          strokeLinecap="round"
          opacity={glareOpacity}
        />
        {isPolarizedSun && (
          <path
            d="M-9.6 -2.2 L-7.6 1.8 M9.0 -2.2 L11.0 1.8"
            stroke="#FFFFFF"
            strokeWidth="0.55"
            strokeLinecap="round"
            opacity="0.48"
          />
        )}
        {/* Classic Wayfarer Endpiece Rivets */}
        <circle cx="-15.7" cy="-3.5" r="0.65" fill={rivetFill} />
        <circle cx="15.7" cy="-3.5" r="0.65" fill={rivetFill} />
      </g>
    );
  }

  if (style === 'aviator') {
    const wireColor = isTortoise ? '#8C582B' : isCrystal ? '#9AA2AA' : frameMeta.hex;
    const wireStroke = active ? '#1A1A19' : frameMeta.strokeHex;
    return (
      <g
        data-eyewear-style="aviator"
        data-eyewear-lens={lensMode}
        data-eyewear-polarized={isPolarizedSun ? 'true' : 'false'}
        data-eyewear-tint={isSun ? lensTint : 'clear'}
      >
        {/* Iconic Double Bridge (top sweat bar + curved nose bridge) */}
        <line
          x1="-12.6"
          y1="-5.3"
          x2="12.6"
          y2="-5.3"
          stroke={wireStroke}
          strokeWidth="1.45"
          strokeLinecap="round"
        />
        <line
          x1="-12.4"
          y1="-5.3"
          x2="12.4"
          y2="-5.3"
          stroke={wireColor}
          strokeWidth="0.85"
          strokeLinecap="round"
        />
        <path
          d="M-2.7 -2.1 Q0 -3.9 2.7 -2.1"
          fill="none"
          stroke={wireStroke}
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <path
          d="M-2.7 -2.1 Q0 -3.9 2.7 -2.1"
          fill="none"
          stroke={wireColor}
          strokeWidth="0.7"
          strokeLinecap="round"
        />
        {/* Left Teardrop Lens & Slim Wire Rim */}
        <path
          d="M-16.5 -3.6 Q-10.5 -5.2 -3.1 -3.1 Q-2.2 -0.5 -3.4 3.4 Q-5.2 6.8 -9.8 6.5 Q-14.9 6.1 -16.4 1.6 Q-17.1 -1.2 -16.5 -3.6 Z"
          fill={lensFill}
          fillOpacity={lensOpacity}
          stroke={wireStroke}
          strokeWidth={active ? 1.55 : 1.25}
          strokeLinejoin="round"
        />
        <path
          d="M-16.5 -3.6 Q-10.5 -5.2 -3.1 -3.1 Q-2.2 -0.5 -3.4 3.4 Q-5.2 6.8 -9.8 6.5 Q-14.9 6.1 -16.4 1.6 Q-17.1 -1.2 -16.5 -3.6 Z"
          fill="none"
          stroke={wireColor}
          strokeWidth="0.7"
        />
        {/* Right Teardrop Lens & Slim Wire Rim */}
        <path
          d="M16.5 -3.6 Q10.5 -5.2 3.1 -3.1 Q2.2 -0.5 3.4 3.4 Q5.2 6.8 9.8 6.5 Q14.9 6.1 16.4 1.6 Q17.1 -1.2 16.5 -3.6 Z"
          fill={lensFill}
          fillOpacity={lensOpacity}
          stroke={wireStroke}
          strokeWidth={active ? 1.55 : 1.25}
          strokeLinejoin="round"
        />
        <path
          d="M16.5 -3.6 Q10.5 -5.2 3.1 -3.1 Q2.2 -0.5 3.4 3.4 Q5.2 6.8 9.8 6.5 Q14.9 6.1 16.4 1.6 Q17.1 -1.2 16.5 -3.6 Z"
          fill="none"
          stroke={wireColor}
          strokeWidth="0.7"
        />
        {/* Crisp Lens Glare */}
        <path
          d="M-13.2 -2.6 L-10.3 3.3 M6.4 -2.6 L9.3 3.3"
          stroke="#FFFFFF"
          strokeWidth={isPolarizedSun ? '1.15' : '0.9'}
          strokeLinecap="round"
          opacity={glareOpacity}
        />
        {isPolarizedSun && (
          <path
            d="M-10.0 -2.6 L-7.5 2.4 M9.6 -2.6 L12.1 2.4"
            stroke="#FFFFFF"
            strokeWidth="0.55"
            strokeLinecap="round"
            opacity="0.48"
          />
        )}
      </g>
    );
  }

  if (style === 'clubmaster') {
    return (
      <g
        data-eyewear-style="clubmaster"
        data-eyewear-lens={lensMode}
        data-eyewear-polarized={isPolarizedSun ? 'true' : 'false'}
        data-eyewear-tint={isSun ? lensTint : 'clear'}
      >
        {/* Slim Metal Nose Bridge */}
        <path
          d="M-2.7 -1.6 Q0 -3.4 2.7 -1.6"
          fill="none"
          stroke={clubMetalStroke}
          strokeWidth="1.35"
          strokeLinecap="round"
        />
        <path
          d="M-2.7 -1.6 Q0 -3.4 2.7 -1.6"
          fill="none"
          stroke={clubMetalHex}
          strokeWidth="0.75"
          strokeLinecap="round"
        />
        {/* Left & Right Lenses with Slim Metallic Lower Half-Rims */}
        <path
          d="M-15.6 -2.6 L-2.9 -2.4 L-3.2 1.8 Q-3.7 4.9 -9.2 5.0 Q-14.7 4.9 -15.4 1.6 Z"
          fill={lensFill}
          fillOpacity={lensOpacity}
          stroke={clubMetalStroke}
          strokeWidth={active ? 1.35 : 1.05}
        />
        <path
          d="M2.9 -2.4 L15.6 -2.6 L15.4 1.6 Q14.7 4.9 9.2 5.0 Q3.7 4.9 3.2 1.8 Z"
          fill={lensFill}
          fillOpacity={lensOpacity}
          stroke={clubMetalStroke}
          strokeWidth={active ? 1.35 : 1.05}
        />
        <path
          d="M-15.4 1.6 Q-14.7 4.9 -9.2 5.0 Q-3.7 4.9 -3.2 1.8 M3.2 1.8 Q3.7 4.9 9.2 5.0 Q14.7 4.9 15.4 1.6"
          fill="none"
          stroke={clubMetalHex}
          strokeWidth="0.65"
        />
        {/* Bold Sculpted Upper Browline Caps */}
        <path
          d="M-17.2 -3.6 Q-12.5 -5.9 -6.2 -5.3 Q-3.3 -4.9 -2.2 -2.6 L-2.6 -1.5 Q-4.5 -3.1 -9.3 -3.2 Q-14.2 -3.2 -16.4 -1.6 Z"
          fill={frameFill}
          fillOpacity={frameOpacity}
          stroke={frameStroke}
          strokeWidth={active ? 1.1 : 0.75}
          strokeLinejoin="round"
        />
        <path
          d="M17.2 -3.6 Q12.5 -5.9 6.2 -5.3 Q3.3 -4.9 2.2 -2.6 L2.6 -1.5 Q4.5 -3.1 9.3 -3.2 Q14.2 -3.2 16.4 -1.6 Z"
          fill={frameFill}
          fillOpacity={frameOpacity}
          stroke={frameStroke}
          strokeWidth={active ? 1.1 : 0.75}
          strokeLinejoin="round"
        />
        {/* Tiny Metallic Brow Rivets */}
        <circle cx="-15.3" cy="-3.3" r="0.6" fill={clubMetalHex} />
        <circle cx="15.3" cy="-3.3" r="0.6" fill={clubMetalHex} />
        {/* Lens Glare */}
        <path
          d="M-12.4 -1.6 L-10.3 2.8 M6.4 -1.6 L8.5 2.8"
          stroke="#FFFFFF"
          strokeWidth={isPolarizedSun ? '1.1' : '0.85'}
          strokeLinecap="round"
          opacity={glareOpacity}
        />
        {isPolarizedSun && (
          <path
            d="M-9.6 -1.6 L-7.8 2.1 M9.2 -1.6 L11.0 2.1"
            stroke="#FFFFFF"
            strokeWidth="0.55"
            strokeLinecap="round"
            opacity="0.48"
          />
        )}
      </g>
    );
  }

  if (style === 'round') {
    const rimW =
      frameFinish === 'gold-wire' ||
      frameFinish === 'silver-wire' ||
      frameFinish === 'gunmetal'
        ? 1.35
        : 2.05;
    return (
      <g
        data-eyewear-style="round"
        data-eyewear-lens={lensMode}
        data-eyewear-polarized={isPolarizedSun ? 'true' : 'false'}
        data-eyewear-tint={isSun ? lensTint : 'clear'}
      >
        {/* Classic Arched Keyhole Bridge & Endpiece Lugs */}
        <path
          d="M-2.7 -1.2 Q0 -3.5 2.7 -1.2"
          fill="none"
          stroke={frameStroke}
          strokeWidth={rimW + 0.3}
          strokeLinecap="round"
        />
        <path
          d="M-2.7 -1.2 Q0 -3.5 2.7 -1.2"
          fill="none"
          stroke={frameFill}
          strokeOpacity={frameOpacity}
          strokeWidth={rimW - 0.35}
          strokeLinecap="round"
        />
        <line x1="-17.4" y1="-1.2" x2="-15.5" y2="-1.2" stroke={frameStroke} strokeWidth="1.6" strokeLinecap="round" />
        <line x1="15.5" y1="-1.2" x2="17.4" y2="-1.2" stroke={frameStroke} strokeWidth="1.6" strokeLinecap="round" />
        {/* Left & Right Round / Panto Lenses + Rims */}
        <ellipse
          cx="-9.2"
          cy="0.2"
          rx="6.5"
          ry="5.8"
          fill={lensFill}
          fillOpacity={lensOpacity}
          stroke={frameStroke}
          strokeWidth={active ? rimW + 0.65 : rimW + 0.3}
        />
        <ellipse
          cx="-9.2"
          cy="0.2"
          rx="6.5"
          ry="5.8"
          fill="none"
          stroke={frameFill}
          strokeOpacity={frameOpacity}
          strokeWidth={rimW - 0.35}
        />
        <ellipse
          cx="9.2"
          cy="0.2"
          rx="6.5"
          ry="5.8"
          fill={lensFill}
          fillOpacity={lensOpacity}
          stroke={frameStroke}
          strokeWidth={active ? rimW + 0.65 : rimW + 0.3}
        />
        <ellipse
          cx="9.2"
          cy="0.2"
          rx="6.5"
          ry="5.8"
          fill="none"
          stroke={frameFill}
          strokeOpacity={frameOpacity}
          strokeWidth={rimW - 0.35}
        />
        {/* Lens Glare */}
        <path
          d="M-12.1 -2.5 L-9.8 2.4 M6.3 -2.5 L8.6 2.4"
          stroke="#FFFFFF"
          strokeWidth={isPolarizedSun ? '1.1' : '0.85'}
          strokeLinecap="round"
          opacity={glareOpacity}
        />
        {isPolarizedSun && (
          <path
            d="M-9.4 -2.5 L-7.4 1.8 M9.0 -2.5 L11.0 1.8"
            stroke="#FFFFFF"
            strokeWidth="0.55"
            strokeLinecap="round"
            opacity="0.48"
          />
        )}
      </g>
    );
  }

  // Rectangular Optical / Sun (clean tailored angles)
  const rectRim =
    frameFinish === 'gold-wire' ||
    frameFinish === 'silver-wire' ||
    frameFinish === 'gunmetal'
      ? 1.3
      : 1.85;
  return (
    <g
      data-eyewear-style="rectangular"
      data-eyewear-lens={lensMode}
      data-eyewear-polarized={isPolarizedSun ? 'true' : 'false'}
      data-eyewear-tint={isSun ? lensTint : 'clear'}
    >
      {/* Straight Tailored Bridge & Temples */}
      <line x1="-2.5" y1="-1.6" x2="2.5" y2="-1.6" stroke={frameStroke} strokeWidth={rectRim + 0.25} strokeLinecap="round" />
      <line x1="-2.5" y1="-1.6" x2="2.5" y2="-1.6" stroke={frameFill} strokeOpacity={frameOpacity} strokeWidth={rectRim - 0.35} strokeLinecap="round" />
      <line x1="-17.5" y1="-2" x2="-15.8" y2="-2" stroke={frameStroke} strokeWidth="1.5" strokeLinecap="round" />
      <line x1="15.8" y1="-2" x2="17.5" y2="-2" stroke={frameStroke} strokeWidth="1.5" strokeLinecap="round" />
      {/* Left & Right Rectangular Lenses */}
      <rect
        x="-16.1"
        y="-3.8"
        width="13.6"
        height="7.4"
        rx="1.6"
        fill={lensFill}
        fillOpacity={lensOpacity}
        stroke={frameStroke}
        strokeWidth={active ? rectRim + 0.6 : rectRim + 0.25}
      />
      <rect
        x="-16.1"
        y="-3.8"
        width="13.6"
        height="7.4"
        rx="1.6"
        fill="none"
        stroke={frameFill}
        strokeOpacity={frameOpacity}
        strokeWidth={rectRim - 0.35}
      />
      <rect
        x="2.5"
        y="-3.8"
        width="13.6"
        height="7.4"
        rx="1.6"
        fill={lensFill}
        fillOpacity={lensOpacity}
        stroke={frameStroke}
        strokeWidth={active ? rectRim + 0.6 : rectRim + 0.25}
      />
      <rect
        x="2.5"
        y="-3.8"
        width="13.6"
        height="7.4"
        rx="1.6"
        fill="none"
        stroke={frameFill}
        strokeOpacity={frameOpacity}
        strokeWidth={rectRim - 0.35}
      />
      {/* Lens Glare */}
      <path
        d="M-13.2 -2.2 L-11.2 1.8 M5.6 -2.2 L7.6 1.8"
        stroke="#FFFFFF"
        strokeWidth={isPolarizedSun ? '1.05' : '0.85'}
        strokeLinecap="round"
        opacity={glareOpacity}
      />
      {isPolarizedSun && (
        <path
          d="M-10.2 -2.2 L-8.4 1.4 M8.6 -2.2 L10.4 1.4"
          stroke="#FFFFFF"
          strokeWidth="0.55"
          strokeLinecap="round"
          opacity="0.48"
        />
      )}
    </g>
  );
}

export function OutfitSilhouette({
  outfit,
  activeSlot = null,
  activeAccessory = null,
  lockedSlots,
  missingSlot = null,
  missingAccessory = null,
  onSelectSlot,
  onSelectAccessory,
  size = 'lg',
  showLabels = false,
  svgRef,
  mannequin,
}: OutfitSilhouetteProps) {
  const uid = useId().replace(/:/g, '');
  const types = resolveGarmentTypes(outfit);
  const acc = resolveAccessories(outfit);
  const fits = resolveOutfitFits(outfit);
  const trouserBreak = resolveTrouserBreak(outfit);
  const showMannequin = Boolean(mannequin?.enabled);
  const bodyShape: BodyShapeId = mannequin?.bodyShape ?? 'trapezoid';

  const shapeScale: Record<
    BodyShapeId,
    { topSx: number; topSy: number; botSx: number; legSx: number }
  > = {
    trapezoid: { topSx: 1.0, topSy: 1.0, botSx: 1.0, legSx: 1.0 },
    'inverted-triangle': { topSx: 1.06, topSy: 1.0, botSx: 0.945, legSx: 0.965 },
    rectangle: { topSx: 0.965, topSy: 1.0, botSx: 1.02, legSx: 1.01 },
    oval: { topSx: 1.065, topSy: 1.012, botSx: 1.075, legSx: 1.04 },
    triangle: { topSx: 0.94, topSy: 1.0, botSx: 1.07, legSx: 1.04 },
  };
  const activeShape = showMannequin ? shapeScale[bodyShape] : shapeScale.trapezoid;

  const fitTopSx = fits.top === 'slim' ? 0.925 : fits.top === 'relaxed' ? 1.085 : 1.0;
  const fitTopSy = fits.top === 'relaxed' ? 1.018 : 1.0;
  const finalTopSx = Number((fitTopSx * activeShape.topSx).toFixed(4));
  const finalTopSy = Number((fitTopSy * activeShape.topSy).toFixed(4));

  const topFitTransform =
    finalTopSx !== 1 || finalTopSy !== 1
      ? `translate(140 96) scale(${finalTopSx} ${finalTopSy}) translate(-140 -96)`
      : undefined;

  const fitBotSx = fits.bottoms === 'slim' ? 0.905 : fits.bottoms === 'relaxed' ? 1.115 : 1.0;
  const finalBotSx = Number((fitBotSx * activeShape.botSx).toFixed(4));

  const bottomsFitTransform =
    finalBotSx !== 1
      ? `translate(140 198) scale(${finalBotSx} 1) translate(-140 -198)`
      : undefined;

  const legsShapeTransform =
    showMannequin && activeShape.legSx !== 1
      ? `translate(140 240) scale(${activeShape.legSx} 1) translate(-140 -240)`
      : undefined;

  // Trouser break visual metrics (when wearing pants/trousers/jeans)
  const breakGeom =
    trouserBreak === 'no-break'
      ? { hemY: 353, hemBottomY: 358, flareX: 0 }
      : trouserBreak === 'half'
      ? { hemY: 372, hemBottomY: 377, flareX: 1.8 }
      : trouserBreak === 'full'
      ? { hemY: 379, hemBottomY: 384, flareX: 3.4 }
      : { hemY: 363, hemBottomY: 368, flareX: 0.6 }; // quarter break default

  const hasOuter = types.outerType !== 'none';
  const hasMid = types.midType !== 'none';
  const hasBelt = acc.beltStyle !== 'none';
  const hasNeckwear = acc.neckwear.type !== 'none';
  const hasPocketSquare =
    acc.pocketSquare.enabled && isTailoredJacket(types.outerType);
  const hasWatch = acc.watch.type !== 'none';
  const hasHat = acc.headwear.type !== 'none';
  const hasEyewear = acc.eyewear.style !== 'none';
  const hasVisibleSocks = acc.socks.style !== 'no-show';

  const jacketColor = getColor(outfit.jacket);
  const midColor = getColor(outfit.midLayer ?? getDefaultMidColor(outfit));
  const topColor = getColor(outfit.top);
  const beltColor = getColor(outfit.belt ?? getDefaultBeltColor(outfit));
  const bottomsColor = getColor(outfit.bottoms);
  const shoesColor = getColor(outfit.shoes);

  const neckColor = getColor(acc.neckwear.color);
  const neckPatColor = getColor(acc.neckwear.patternColor);
  const psColor = getColor(acc.pocketSquare.color);
  const psPatColor = getColor(acc.pocketSquare.patternColor);
  const watchStrapColor = getColor(acc.watch.strapColor);
  const hatColor = getColor(acc.headwear.color);
  const sockColor = getColor(acc.socks.color);
  const sockPatColor = getColor(acc.socks.patternColor);
  const lensTintMeta = getEyewearLensTintMeta(acc.eyewear.lensTint);

  const jacketShade = getGarmentShading(jacketColor.hex, jacketColor.value);
  const midShade = getGarmentShading(midColor.hex, midColor.value);
  const topShade = getGarmentShading(topColor.hex, topColor.value);
  const beltShade = getGarmentShading(beltColor.hex, beltColor.value);
  const bottomsShade = getGarmentShading(bottomsColor.hex, bottomsColor.value);
  const shoesShade = getGarmentShading(shoesColor.hex, shoesColor.value);
  const neckShade = getGarmentShading(neckColor.hex, neckColor.value);
  const psShade = getGarmentShading(psColor.hex, psColor.value);
  const hatShade = getGarmentShading(hatColor.hex, hatColor.value);
  const sockShade = getGarmentShading(sockColor.hex, sockColor.value);

  const jacketPattern = getSlotPattern(outfit, 'jacket');
  const midPattern = getSlotPattern(outfit, 'midLayer');
  const topPattern = getSlotPattern(outfit, 'top');
  const bottomsPattern = getSlotPattern(outfit, 'bottoms');

  const beltMetalMeta = getMetalMeta(acc.beltMetal);
  const watchMetalMeta = getMetalMeta(acc.watch.metal);

  const interactive = Boolean(onSelectSlot);
  const accInteractive = Boolean(onSelectAccessory || onSelectSlot);
  const slotCursor = interactive ? 'cursor-pointer' : 'cursor-default';
  const accCursor = accInteractive ? 'cursor-pointer' : 'cursor-default';

  const widthClass =
    size === 'xs'
      ? 'w-[122px]'
      : size === 'sm'
      ? 'w-[175px]'
      : size === 'md'
      ? 'w-[220px]'
      : 'w-[255px] sm:w-[285px]';

  const isMissing = (slot: GarmentSlot) => missingSlot === slot;
  const isAccMissing = (focus: AccessoryFocus) => missingAccessory === focus;
  const isActive = (slot: GarmentSlot) => activeSlot === slot;
  const isAccActive = (focus: AccessoryFocus) => activeAccessory === focus;

  const missingFill = '#ECEAE4';
  const missingStroke = '#9D998E';

  const patIdFor = (slot: PatternSlot) => `msb-pat-${uid}-${slot}`;
  const texIdFor = (slot: GarmentSlot) => `msb-tex-${uid}-${slot}`;
  const neckPatId = `msb-neck-${uid}`;
  const psPatId = `msb-ps-${uid}`;
  const braidPatId = `msb-braid-${uid}`;
  const tortoisePatId = `msb-tort-${uid}`;
  const stubblePatId = `msb-stubble-${uid}`;
  const lensGradId = `msb-lens-${uid}`;
  const sockPatId = `msb-sock-${uid}`;
  const shadowId = `garmentShadow-${uid}`;
  const sheenId = `fabricSheen-${uid}`;
  const satinSheenId = `satinSheen-${uid}`;

  const fillFor = (slot: GarmentSlot, hex: string) => {
    if (isMissing(slot)) return missingFill;
    if (isPatternSlot(slot)) {
      const p = getSlotPattern(outfit, slot);
      if (p.type !== 'solid') return `url(#${patIdFor(slot)})`;
    }
    if (TEXTURE_SLOTS.includes(slot)) {
      const fab = getSlotFabric(outfit, slot);
      if (fab !== 'cotton' && fab !== 'smooth-leather') {
        return `url(#${texIdFor(slot)})`;
      }
    }
    return hex;
  };

  const neckFill =
    acc.neckwear.pattern !== 'solid' ? `url(#${neckPatId})` : neckColor.hex;

  const psFill =
    acc.pocketSquare.pattern !== 'solid' && acc.pocketSquare.pattern !== 'bordered'
      ? `url(#${psPatId})`
      : psColor.hex;

  const beltFill =
    acc.beltStyle === 'braided' ? `url(#${braidPatId})` : beltColor.hex;

  const sockFill =
    acc.socks.pattern !== 'solid' ? `url(#${sockPatId})` : sockColor.hex;

  const strokeFor = (slot: GarmentSlot, defaultStroke: string) => {
    if (isMissing(slot)) return missingStroke;
    if (isActive(slot)) return '#1A1A19';
    return defaultStroke;
  };

  const strokeWidthFor = (slot: GarmentSlot) => {
    if (isMissing(slot)) return 1.6;
    if (isActive(slot)) return 2.1;
    return 1.25;
  };

  const dashFor = (slot: GarmentSlot) => (isMissing(slot) ? '5 4' : undefined);

  const hasMidArms =
    hasMid &&
    !hasOuter &&
    types.midType !== 'sweater-vest' &&
    !isFormalMidLayer(types.midType);
  const isBaseStandalone = !hasOuter && !hasMid;
  const showBaseSleeves =
    isBaseStandalone ||
    ((types.midType === 'sweater-vest' || isFormalMidLayer(types.midType)) &&
      !hasOuter);
  const hasShorts = isShortsType(types.bottomsType);
  const skinMeta =
    showMannequin && mannequin ? getSkinToneMeta(mannequin.skinTone) : null;
  const hairMeta =
    showMannequin && mannequin ? getHairColorMeta(mannequin.hairColor) : null;
  const eyeMeta =
    showMannequin && mannequin ? getEyeColorMeta(mannequin.eyeColor) : null;
  const facialHairStyle: MannequinFacialHairId =
    mannequin?.facialHair ?? 'clean-shaven';
  // Automatically match facial hair tint to Hair Color (or natural dark beard tone when Bald)
  const facialHairFill =
    hairMeta?.hex ??
    (skinMeta && skinMeta.value <= 30 ? '#1A1614' : '#3B2920');
  const facialHairStroke =
    hairMeta?.strokeHex ??
    (skinMeta && skinMeta.value <= 30 ? '#0D0B0A' : '#231711');
  const facialHairHighlight = hairMeta?.highlightHex ?? '#5C4436';
  const stubbleOpacity =
    skinMeta && skinMeta.value <= 30
      ? 0.34
      : hairMeta?.id === 'blonde' ||
        hairMeta?.id === 'dirty-blonde' ||
        hairMeta?.id === 'gray'
      ? 0.34
      : 0.24;

  const isShortSleeveOutfit =
    !hasOuter &&
    showBaseSleeves &&
    (types.baseType === 'tshirt' ||
      types.baseType === 'polo' ||
      types.baseType === 'hawaiian');
  const hatTransform = showMannequin
    ? 'translate(140, -26) scale(1.12) translate(-140, 0)'
    : hasEyewear
    ? 'translate(0, -16)'
    : undefined;
  const svgViewBox =
    showMannequin && (hasHat || isAccMissing('headwear'))
      ? '0 -88 280 520'
      : showMannequin
      ? '0 -72 280 504'
      : (hasHat || isAccMissing('headwear')) && hasEyewear
      ? '0 -66 280 498'
      : hasHat || isAccMissing('headwear')
      ? '0 -58 280 490'
      : hasEyewear
      ? '0 -26 280 458'
      : '0 0 280 432';

  const labelWithPattern = (colorName: string, patType: GarmentPatternType) =>
    patType === 'solid'
      ? colorName
      : `${colorName} · ${getPatternMeta(patType).shortLabel}`;

  const handleClickAccessory = (focus: AccessoryFocus) => {
    if (onSelectAccessory) {
      onSelectAccessory(focus);
    } else if (focus === 'belt') {
      onSelectSlot?.('belt');
    }
  };

  return (
    <div className="relative flex flex-col items-center justify-center select-none">
      <svg
        ref={svgRef}
        viewBox={svgViewBox}
        data-body-shape={bodyShape}
        data-trouser-break={hasShorts ? 'shorts' : trouserBreak}
        className={`${widthClass} h-auto overflow-visible`}
        role="img"
        aria-label={`Outfit preview: ${
          hasHat ? `${hatColor.name} ${getHatMeta(acc.headwear.type).label}, ` : ''
        }${
          hasOuter
            ? `${labelWithPattern(jacketColor.name, jacketPattern.type)} ${
                getOuterMeta(types.outerType).label
              }, `
            : ''
        }${
          hasMid
            ? `${labelWithPattern(midColor.name, midPattern.type)} ${
                getMidMeta(types.midType).label
              }, `
            : ''
        }${labelWithPattern(topColor.name, topPattern.type)} ${
          getBaseMeta(types.baseType).label
        }${
          hasNeckwear
            ? `, ${neckColor.name} ${getNeckwearMeta(acc.neckwear.type).label}`
            : ''
        }, ${hasBelt ? `${beltColor.name} belt, ` : ''}${labelWithPattern(
          bottomsColor.name,
          bottomsPattern.type
        )} ${getBottomsMeta(types.bottomsType).label}, and ${shoesColor.name} ${
          getShoesMeta(types.shoesType).label
        }`}
      >
        <defs>
          <filter id={shadowId} x="-12%" y="-10%" width="124%" height="122%">
            <feDropShadow
              dx="0"
              dy="3"
              stdDeviation="3.5"
              floodColor="#1A1A19"
              floodOpacity="0.06"
            />
          </filter>
          <linearGradient id={sheenId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.08" />
            <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.07" />
          </linearGradient>
          <linearGradient id={satinSheenId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
            <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.06" />
            <stop offset="70%" stopColor="#FFFFFF" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.18" />
          </linearGradient>

          {/* Garment Pattern Definitions */}
          {PATTERN_SLOTS.map((slot) => {
            const p = getSlotPattern(outfit, slot);
            if (p.type === 'solid') return null;
            return (
              <SvgGarmentPatternDef
                key={slot}
                id={patIdFor(slot)}
                slot={slot}
                type={p.type}
                primaryHex={getColor(getSlotColorId(outfit, slot)).hex}
                secondaryHex={getColor(p.color).hex}
              />
            );
          })}

          {/* Subtle Fabric / Texture Definitions */}
          {TEXTURE_SLOTS.map((slot) => {
            const fab = getSlotFabric(outfit, slot);
            if (fab === 'cotton' || fab === 'smooth-leather') return null;
            const col = getColor(getSlotColorId(outfit, slot));
            return (
              <SvgFabricTextureDef
                key={`tex-${slot}`}
                id={texIdFor(slot)}
                fabric={fab}
                baseHex={col.hex}
                value={col.value}
              />
            );
          })}

          {/* Neckwear Pattern Definition */}
          {hasNeckwear && (
            <SvgAccessoryPatternDef
              id={neckPatId}
              type={acc.neckwear.pattern}
              primaryHex={neckColor.hex}
              secondaryHex={neckPatColor.hex}
            />
          )}

          {/* Pocket Square Pattern Definition */}
          {hasPocketSquare && (
            <SvgAccessoryPatternDef
              id={psPatId}
              type={acc.pocketSquare.pattern}
              primaryHex={psColor.hex}
              secondaryHex={psPatColor.hex}
            />
          )}

          {/* Braided Belt Weave Pattern */}
          {acc.beltStyle === 'braided' && (
            <pattern id={braidPatId} width="7" height="7" patternUnits="userSpaceOnUse">
              <rect width="7" height="7" fill={beltColor.hex} />
              <path
                d="M0 3.5 L3.5 0 L7 3.5 L3.5 7 Z"
                fill="none"
                stroke={beltShade.highlight}
                strokeWidth="1"
                strokeOpacity="0.45"
              />
              <path
                d="M0 0 L7 7 M7 0 L0 7"
                stroke={beltShade.shadow}
                strokeWidth="0.7"
                strokeOpacity="0.55"
              />
            </pattern>
          )}

          {/* Tortoiseshell Acetate Dappled Pattern for Eyewear */}
          {hasEyewear && acc.eyewear.frameFinish === 'tortoiseshell' && (
            <pattern id={tortoisePatId} width="8" height="8" patternUnits="userSpaceOnUse">
              <rect width="8" height="8" fill="#4E2A12" />
              <ellipse cx="2.2" cy="2.1" rx="2" ry="1.3" fill="#B8712D" opacity="0.88" />
              <ellipse cx="6.1" cy="5.6" rx="2.1" ry="1.4" fill="#C98338" opacity="0.85" />
              <circle cx="5.8" cy="1.9" r="1.1" fill="#8A4B1B" />
              <circle cx="1.9" cy="6.2" r="1.15" fill="#7D4318" />
            </pattern>
          )}

          {/* Fine Micro-Stipple Pattern for Light Stubble */}
          {showMannequin && facialHairStyle === 'light-stubble' && (
            <pattern id={stubblePatId} width="3.2" height="3.2" patternUnits="userSpaceOnUse">
              <rect width="3.2" height="3.2" fill={facialHairFill} fillOpacity={stubbleOpacity * 0.55} />
              <circle cx="0.9" cy="0.9" r="0.45" fill={facialHairFill} fillOpacity={Math.min(0.65, stubbleOpacity * 1.45)} />
              <circle cx="2.5" cy="2.3" r="0.42" fill={facialHairFill} fillOpacity={Math.min(0.6, stubbleOpacity * 1.3)} />
            </pattern>
          )}

          {/* Polarized / Mirror Reflective Diagonal Lens Gradient */}
          {hasEyewear &&
            acc.eyewear.lensMode === 'sunglasses' &&
            (acc.eyewear.polarized || lensTintMeta.isMirror) && (
              <linearGradient id={lensGradId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={lensTintMeta.baseHex} />
                <stop offset="32%" stopColor={lensTintMeta.midHex} />
                <stop offset="48%" stopColor={lensTintMeta.highlightHex} />
                <stop offset="65%" stopColor={lensTintMeta.midHex} />
                <stop offset="100%" stopColor={lensTintMeta.baseHex} />
              </linearGradient>
            )}

          {/* Sock Pattern Definition (Ribbed, Striped, Argyle, Micro-Dot) */}
          {hasVisibleSocks && acc.socks.pattern !== 'solid' && (
            <SvgSockPatternDef
              id={sockPatId}
              pattern={acc.socks.pattern}
              primaryHex={sockColor.hex}
              secondaryHex={sockPatColor.hex}
              detailHex={sockShade.detail}
            />
          )}
        </defs>

        {/* Ground shadow beneath shoes */}
        <ellipse cx="106" cy="412" rx="34" ry="5.5" fill="#1A1A19" opacity="0.07" />
        <ellipse cx="174" cy="412" rx="34" ry="5.5" fill="#1A1A19" opacity="0.07" />

        {/* Subtle minimalist hanger hook (hidden when Mannequin, Eyewear, or Headwear is active) */}
        {!showMannequin && !hasHat && !hasEyewear && !isAccMissing('headwear') && (
          <path
            d="M126 16 C126 10, 134 7, 140 7 C146 7, 152 10, 152 15 C152 19, 146 21, 140 23"
            fill="none"
            stroke="#C2BEB4"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        )}

        {/* ============================================================
            MANNEQUIN LOWER BODY: Legs, Knees, Calves, Ankles & Insteps
            (Rendered underneath Bottoms & Shoes so shorts/ankles/sandals reveal skin naturally)
           ============================================================ */}
        {showMannequin && skinMeta && (
          <g
            data-mannequin-part="legs"
            transform={legsShapeTransform}
            className="pointer-events-none"
          >
            {/* Left Leg (thigh -> knee -> calf -> ankle -> foot arch) */}
            <path
              d="M96 236 L126 236 L124 284 Q123 298 121 309 Q123 324 121.5 339 L119 370 Q119 378 122 384 Q124 391 120 397 L84 397 Q78 397 79 393 Q81 388 94 385 Q102 382 103 372 L100 339 Q98 324 100 309 Q98 298 97 284 Z"
              fill={skinMeta.hex}
              stroke={skinMeta.strokeHex}
              strokeWidth="1.05"
              strokeLinejoin="round"
            />
            {/* Right Leg (mirrored around x=140) */}
            <path
              d="M184 236 L154 236 L156 284 Q157 298 159 309 Q157 324 158.5 339 L161 370 Q161 378 158 384 Q156 391 160 397 L196 397 Q202 397 201 393 Q199 388 186 385 Q178 382 177 372 L180 339 Q182 324 180 309 Q182 298 183 284 Z"
              fill={skinMeta.hex}
              stroke={skinMeta.strokeHex}
              strokeWidth="1.05"
              strokeLinejoin="round"
            />
            {/* Subtle sculptural knee & calf shading (visible when wearing shorts) */}
            {hasShorts && (
              <>
                <path
                  d="M104 303 Q111 307 118 303 M162 303 Q169 307 176 303"
                  fill="none"
                  stroke={skinMeta.shadowHex}
                  strokeWidth="1.05"
                  strokeLinecap="round"
                  opacity="0.65"
                />
                <path
                  d="M105 312 Q111 314.5 117 312 M163 312 Q169 314.5 175 312"
                  fill="none"
                  stroke={skinMeta.highlightHex}
                  strokeWidth="0.9"
                  strokeLinecap="round"
                  opacity="0.55"
                />
              </>
            )}
            {/* Subtle inner-leg editorial contour shadow */}
            <path
              d="M121 290 Q119 325 117.5 372 M159 290 Q161 325 162.5 372"
              fill="none"
              stroke={skinMeta.shadowHex}
              strokeWidth="1.15"
              strokeLinecap="round"
              opacity="0.35"
            />
          </g>
        )}

        {/* ============================================================
            0C. SOCKS (Ankle | Crew | Over-the-Calf; hidden when No-Show)
            Rendered cleanly between trouser/shorts hems and footwear!
           ============================================================ */}
        {hasVisibleSocks && !isAccMissing('socks') && (
          <g
            data-accessory-part="socks"
            data-sock-style={acc.socks.style}
            data-sock-pattern={acc.socks.pattern}
            onClick={() => handleClickAccessory('socks')}
            className={`${accCursor} transition-opacity`}
          >
            {(() => {
              const st = acc.socks.style;
              const topY =
                st === 'over-the-calf' ? 292 : st === 'crew' ? 326 : 365;
              const leftTopX1 = st === 'ankle' ? 102 : 99.5;
              const leftTopX2 = st === 'ankle' ? 120 : 122.5;
              const rightTopX1 = 280 - leftTopX2;
              const rightTopX2 = 280 - leftTopX1;
              const cuffH = st === 'ankle' ? 4 : 6;
              return (
                <>
                  {/* Left Sock */}
                  <path
                    d={`M${leftTopX1} ${topY} L${leftTopX2} ${topY} L120.5 376 Q121 384 122 390 L118 396 L87 396 Q84 391 96 386 Q102 383 102.5 374 Z`}
                    fill={sockFill}
                    stroke={isAccActive('socks') ? '#1A1A19' : sockShade.stroke}
                    strokeWidth={isAccActive('socks') ? 1.9 : 1.05}
                    strokeLinejoin="round"
                  />
                  {/* Right Sock */}
                  <path
                    d={`M${rightTopX1} ${topY} L${rightTopX2} ${topY} L177.5 374 Q178 383 184 386 Q196 391 193 396 L162 396 L158 390 Q159 384 159.5 376 Z`}
                    fill={sockFill}
                    stroke={isAccActive('socks') ? '#1A1A19' : sockShade.stroke}
                    strokeWidth={isAccActive('socks') ? 1.9 : 1.05}
                    strokeLinejoin="round"
                  />
                  {/* Subtle Top Ribbed Cuff Band */}
                  <line
                    x1={leftTopX1 + 0.8}
                    y1={topY + cuffH}
                    x2={leftTopX2 - 0.8}
                    y2={topY + cuffH}
                    stroke={sockShade.detail}
                    strokeWidth="0.95"
                  />
                  <line
                    x1={rightTopX1 + 0.8}
                    y1={topY + cuffH}
                    x2={rightTopX2 - 0.8}
                    y2={topY + cuffH}
                    stroke={sockShade.detail}
                    strokeWidth="0.95"
                  />
                </>
              );
            })()}
          </g>
        )}

        {/* ============================================================
            1. BOTTOMS + 2. BELT (Wrapped in Bottoms Fit Proportion Transform)
           ============================================================ */}
        <g transform={bottomsFitTransform}>
        <g
          onClick={() => onSelectSlot?.('bottoms')}
          className={`${slotCursor} transition-opacity`}
          filter={`url(#${shadowId})`}
        >
          {hasShorts ? (
            <>
              {(() => {
                const bt = types.bottomsType;
                // Distinct tailored lengths & silhouettes per shorts style
                const shortsPath =
                  bt === 'swim-trunks'
                    ? 'M92 197 L188 197 L193 261 Q193 265 188 265 L149 265 Q145 265 144 260 L142 238 Q140 233 138 238 L136 260 Q135 265 131 265 L92 265 Q87 265 87 261 Z'
                    : bt === 'athletic-shorts'
                    ? 'M92 197 L188 197 L195 270 Q195 275 189 275 L150 275 Q145 275 144 270 L142 241 Q140 236 138 241 L136 270 Q135 275 130 275 L91 275 Q85 275 85 270 Z'
                    : bt === 'linen-shorts'
                    ? 'M91 197 L189 197 L196 278 Q196 283 190 283 L149 283 Q145 283 144 278 L142 245 Q140 240 138 245 L136 278 Q135 283 131 283 L90 283 Q84 283 84 278 Z'
                    : bt === 'tailored-shorts' || bt === 'denim-shorts'
                    ? 'M92 197 L188 197 L194 285 Q194 290 189 290 L149 290 Q145 290 144 285 L142 247 Q140 242 138 247 L136 285 Q135 290 131 290 L91 290 Q86 290 86 285 Z'
                    : 'M92 197 L188 197 L194 281 Q194 285 189 285 L149 285 Q145 285 144 280 L142 246 Q140 241 138 246 L136 280 Q135 285 131 285 L91 285 Q86 285 86 281 Z';

                return (
                  <>
                    <path
                      d={shortsPath}
                      fill={fillFor('bottoms', bottomsColor.hex)}
                      stroke={strokeFor('bottoms', bottomsShade.stroke)}
                      strokeWidth={strokeWidthFor('bottoms')}
                      strokeDasharray={dashFor('bottoms')}
                      strokeLinejoin="round"
                      style={{ transition: 'stroke 220ms ease' }}
                    />
                    {!isMissing('bottoms') && (
                      <>
                        {bt === 'chino-shorts' && (
                          <>
                            <path d="M92 208 L188 208" stroke={bottomsShade.detail} strokeWidth="1.1" />
                            <path d="M140 198 L140 235 Q140 241 135 242" fill="none" stroke={bottomsShade.detail} strokeWidth="1.1" />
                            <path d="M95 210 Q105 224 103 240 M185 210 Q175 224 177 240" fill="none" stroke={bottomsShade.detail} strokeWidth="1.1" />
                            <path d="M87 278 L135 278 M145 278 L193 278" stroke={bottomsShade.detail} strokeWidth="1" />
                          </>
                        )}

                        {bt === 'linen-shorts' && (
                          <>
                            {/* Elastic gathered waistband */}
                            <path d="M91 206 L189 206 M91 210 L189 210" stroke={bottomsShade.detail} strokeWidth="0.95" />
                            {[102, 114, 126, 154, 166, 178].map((gx) => (
                              <line key={gx} x1={gx} y1="199" x2={gx} y2="209" stroke={bottomsShade.detail} strokeWidth="0.7" strokeOpacity="0.65" />
                            ))}
                            {/* Relaxed side pockets & airy linen drape */}
                            <path d="M94 212 Q103 226 101 242 M186 212 Q177 226 179 242" fill="none" stroke={bottomsShade.detail} strokeWidth="1" />
                            <path d="M113 220 L111 274 M167 220 L169 274" stroke={bottomsShade.detail} strokeWidth="0.75" strokeOpacity="0.45" />
                            {/* Drawstring cords when belt is off */}
                            {!hasBelt && (
                              <>
                                <circle cx="136.5" cy="204" r="1.2" fill={bottomsShade.stroke} />
                                <circle cx="143.5" cy="204" r="1.2" fill={bottomsShade.stroke} />
                                <path d="M136.5 204 Q133 215 131 226 M143.5 204 Q147 215 149 226" fill="none" stroke={bottomsColor.value > 70 ? '#6E6A60' : '#EAE6DC'} strokeWidth="1.5" strokeLinecap="round" />
                              </>
                            )}
                            <path d="M85 276 L135 276 M145 276 L195 276" stroke={bottomsShade.detail} strokeWidth="0.95" />
                          </>
                        )}

                        {bt === 'tailored-shorts' && (
                          <>
                            {/* Crisp waistband, double front pleats & cuffed hem */}
                            <path d="M92 208 L188 208" stroke={bottomsShade.detail} strokeWidth="1.15" />
                            <path d="M140 198 L140 236 Q140 242 135 243" fill="none" stroke={bottomsShade.detail} strokeWidth="1.1" />
                            <path d="M95 210 L100 236 M185 210 L180 236" stroke={bottomsShade.detail} strokeWidth="1" />
                            <path d="M114 209 L114 227 M121 209 L120 222 M166 209 L166 227 M159 209 L160 222" stroke={bottomsShade.detail} strokeWidth="1.2" />
                            <path d="M114 229 L111 281 M166 229 L169 281" stroke={bottomsShade.detail} strokeWidth="1" opacity="0.75" />
                            {/* Turned-up tailored cuff */}
                            <path d="M87 281 L135 281 M145 281 L193 281" stroke={bottomsShade.stroke} strokeWidth="1.25" />
                            <path d="M87 285.5 L135 285.5 M145 285.5 L193 285.5" stroke={bottomsShade.detail} strokeWidth="0.85" />
                          </>
                        )}

                        {bt === 'denim-shorts' && (
                          <>
                            <path d="M92 208 L188 208" stroke={bottomsShade.detail} strokeWidth="1.15" />
                            <path d="M140 198 L140 236 Q140 242 135 243" fill="none" stroke={bottomsShade.detail} strokeWidth="1.15" />
                            {/* Classic 5-pocket curved denim pockets, coin pocket & rivets */}
                            <path d="M93 224 Q109 224 113 209 M187 224 Q171 224 167 209" fill="none" stroke={bottomsShade.detail} strokeWidth="1.25" />
                            <path d="M172 213 L182 213 L181 220 L173 220 Z" fill="none" stroke={bottomsShade.detail} strokeWidth="0.9" />
                            <circle cx="112" cy="212" r="1.25" fill={bottomsShade.detail} />
                            <circle cx="168" cy="212" r="1.25" fill={bottomsShade.detail} />
                            {/* Rolled/frayed denim cuff */}
                            <path d="M87 280 L135 280 M145 280 L193 280" stroke={bottomsShade.stroke} strokeWidth="1.2" />
                            <path d="M87 285 L135 285 M145 285 L193 285" stroke={bottomsShade.detail} strokeWidth="1.15" strokeDasharray="3 1.5" />
                          </>
                        )}

                        {bt === 'athletic-shorts' && (
                          <>
                            {/* Wide elastic channel waistband */}
                            <path d="M92 209 L188 209 M92 203.5 L188 203.5" stroke={bottomsShade.detail} strokeWidth="1" />
                            {/* Sporty twin side seam piping & curved hem notches */}
                            <path d="M93 210 L89 266 M97 210 L93 266 M187 210 L191 266 M183 210 L187 266" stroke={bottomsShade.detail} strokeWidth="0.95" strokeOpacity="0.7" />
                            <path d="M86 266 Q91 268 93 274 M194 266 Q189 268 187 274" fill="none" stroke={bottomsShade.stroke} strokeWidth="1.1" />
                            {!hasBelt && (
                              <>
                                <path d="M137 204 Q134 214 132 223 M143 204 Q146 214 148 223" fill="none" stroke={bottomsColor.value > 70 ? '#55534D' : '#F2EFE8'} strokeWidth="1.5" strokeLinecap="round" />
                              </>
                            )}
                          </>
                        )}

                        {bt === 'swim-trunks' && (
                          <>
                            {/* Elastic resort waistband with metal eyelets & bow drawstring */}
                            <path d="M92 208 L188 208" stroke={bottomsShade.detail} strokeWidth="1.05" />
                            {[102, 114, 124, 156, 166, 178].map((gx) => (
                              <line key={gx} x1={gx} y1="198.5" x2={gx} y2="207.5" stroke={bottomsShade.detail} strokeWidth="0.75" strokeOpacity="0.65" />
                            ))}
                            {/* Side vents at short hem */}
                            <path d="M88 256 L92 263 M192 256 L188 263" stroke={bottomsShade.stroke} strokeWidth="1.2" />
                            <path d="M94 211 Q101 222 100 235 M186 211 Q179 222 180 235" fill="none" stroke={bottomsShade.detail} strokeWidth="0.95" />
                            {!hasBelt && (
                              <>
                                <circle cx="136" cy="203.5" r="1.5" fill="#C4C8CE" stroke={bottomsShade.stroke} strokeWidth="0.6" />
                                <circle cx="144" cy="203.5" r="1.5" fill="#C4C8CE" stroke={bottomsShade.stroke} strokeWidth="0.6" />
                                <path d="M136 203.5 Q140 207 144 203.5 M140 205 Q134 214 132 221 M140 205 Q146 214 148 221" fill="none" stroke={bottomsColor.value > 72 ? '#4A4842' : '#F5F3EC'} strokeWidth="1.5" strokeLinecap="round" />
                              </>
                            )}
                          </>
                        )}
                      </>
                    )}
                  </>
                );
              })()}
            </>
          ) : (
            (() => {
              const { hemY, hemBottomY, flareX } = breakGeom;
              const leftOuterX = 86 - flareX;
              const leftOuterCornerX = 91 - flareX * 0.6;
              const leftInnerX = 130 + flareX * 0.45;
              const leftInnerCornerX = 125 + flareX * 0.35;
              const rightInnerX = 150 - flareX * 0.45;
              const rightInnerCornerX = 155 - flareX * 0.35;
              const rightOuterX = 194 + flareX;
              const rightOuterCornerX = 189 + flareX * 0.6;
              const stitchY = hemBottomY - 8;

              return (
                <>
                  <path
                    d={`M92 197 L188 197 L${rightOuterX} ${hemY} Q${rightOuterX} ${hemBottomY} ${rightOuterCornerX} ${hemBottomY} L${rightInnerCornerX} ${hemBottomY} Q${rightInnerX} ${hemBottomY} ${rightInnerX} ${hemY} L143 248 Q140 243 137 248 L${leftInnerX} ${hemY} Q${leftInnerX} ${hemBottomY} ${leftInnerCornerX} ${hemBottomY} L${leftOuterCornerX} ${hemBottomY} Q${leftOuterX} ${hemBottomY} ${leftOuterX} ${hemY} Z`}
                    fill={fillFor('bottoms', bottomsColor.hex)}
                    stroke={strokeFor('bottoms', bottomsShade.stroke)}
                    strokeWidth={strokeWidthFor('bottoms')}
                    strokeDasharray={dashFor('bottoms')}
                    strokeLinejoin="round"
                    style={{ transition: 'stroke 220ms ease' }}
                  />
                  {!isMissing('bottoms') && (
                    <>
                      <path
                        d={`M92 197 L188 197 L${rightOuterX} ${hemY} L${rightInnerX} ${hemY} L140 245 L${leftInnerX} ${hemY} L${leftOuterX} ${hemY} Z`}
                        fill={`url(#${sheenId})`}
                        pointerEvents="none"
                      />
                      <path d="M92 208 L188 208" stroke={bottomsShade.detail} strokeWidth="1.1" />
                      <path d="M140 198 L140 236 Q140 242 135 243" fill="none" stroke={bottomsShade.detail} strokeWidth="1.1" />

                      {types.bottomsType === 'jeans' && (
                        <>
                          <path d="M93 224 Q109 224 113 209 M187 224 Q171 224 167 209" fill="none" stroke={bottomsShade.detail} strokeWidth="1.25" />
                          <path d="M172 213 L182 213 L181 220 L173 220 Z" fill="none" stroke={bottomsShade.detail} strokeWidth="0.9" />
                          <circle cx="112" cy="212" r="1.2" fill={bottomsShade.detail} />
                          <circle cx="168" cy="212" r="1.2" fill={bottomsShade.detail} />
                          <path d={`M${leftOuterX + 1} ${stitchY} L${leftInnerX - 1} ${stitchY} M${rightInnerX + 1} ${stitchY} L${rightOuterX - 1} ${stitchY}`} stroke={bottomsShade.detail} strokeWidth="1.3" strokeDasharray="3 2" />
                        </>
                      )}

                      {types.bottomsType === 'chinos' && (
                        <>
                          <path d="M96 209 Q104 224 102 242 M184 209 Q176 224 178 242" fill="none" stroke={bottomsShade.detail} strokeWidth="1.1" />
                          <path d={`M${leftOuterX + 1} ${hemBottomY - 6} L${leftInnerX - 1} ${hemBottomY - 6} M${rightInnerX + 1} ${hemBottomY - 6} L${rightOuterX - 1} ${hemBottomY - 6}`} stroke={bottomsShade.detail} strokeWidth="1" />
                        </>
                      )}

                      {types.bottomsType === 'wool-trousers' && (
                        <>
                          <path d="M95 210 L100 238 M185 210 L180 238" stroke={bottomsShade.detail} strokeWidth="1" />
                          <path d="M114 209 L114 226 M121 209 L120 222 M166 209 L166 226 M159 209 L160 222" stroke={bottomsShade.detail} strokeWidth="1.15" />
                          <path d={`M114 228 L108 ${hemY} M166 228 L172 ${hemY}`} stroke={bottomsShade.detail} strokeWidth="1.1" opacity="0.9" />
                          <path d={`M${leftOuterX + 1} ${hemBottomY - 6} L${leftInnerX - 1} ${hemBottomY - 6} M${rightInnerX + 1} ${hemBottomY - 6} L${rightOuterX - 1} ${hemBottomY - 6}`} stroke={bottomsShade.detail} strokeWidth="1" />
                        </>
                      )}

                      {types.bottomsType === 'flat-front-dress' && (
                        <>
                          {/* Clean flat-front slanted side pockets & crisp center crease */}
                          <path d="M95 210 L101 240 M185 210 L179 240" stroke={bottomsShade.detail} strokeWidth="1" />
                          <path d={`M114 218 L108 ${hemY} M166 218 L172 ${hemY}`} stroke={bottomsShade.detail} strokeWidth="1.05" opacity="0.88" />
                          <path d={`M${leftOuterX + 1} ${hemBottomY - 5} L${leftInnerX - 1} ${hemBottomY - 5} M${rightInnerX + 1} ${hemBottomY - 5} L${rightOuterX - 1} ${hemBottomY - 5}`} stroke={bottomsShade.detail} strokeWidth="0.9" />
                        </>
                      )}

                      {types.bottomsType === 'pleated-dress' && (
                        <>
                          {/* Double front pleats, fuller drape crease & turned-up tailored cuff */}
                          <path d="M95 210 L100 238 M185 210 L180 238" stroke={bottomsShade.detail} strokeWidth="1" />
                          <path d="M113 209 L113 229 M120 209 L119 224 M167 209 L167 229 M160 209 L161 224" stroke={bottomsShade.detail} strokeWidth="1.25" />
                          <path d={`M113 231 L108 ${hemBottomY - 12} M167 231 L172 ${hemBottomY - 12}`} stroke={bottomsShade.detail} strokeWidth="1.15" opacity="0.9" />
                          {/* Tailored cuff */}
                          <path d={`M${leftOuterX} ${hemBottomY - 10} L${leftInnerX} ${hemBottomY - 10} M${rightInnerX} ${hemBottomY - 10} L${rightOuterX} ${hemBottomY - 10}`} stroke={bottomsShade.stroke} strokeWidth="1.25" />
                          <path d={`M${leftOuterX} ${hemBottomY - 5} L${leftInnerX} ${hemBottomY - 5} M${rightInnerX} ${hemBottomY - 5} L${rightOuterX} ${hemBottomY - 5}`} stroke={bottomsShade.detail} strokeWidth="0.9" />
                        </>
                      )}

                      {types.bottomsType === 'suit-trousers' && (
                        <>
                          {/* Matched worsted suit trouser with crisp knife-edge crease & tailored waist tab */}
                          <path d="M95 210 L100 238 M185 210 L180 238" stroke={bottomsShade.detail} strokeWidth="1" />
                          <path d="M135 201 L148 201 L148 206 L135 206 Z" fill="none" stroke={bottomsShade.detail} strokeWidth="0.85" />
                          <path d={`M114 215 L108 ${hemY} M166 215 L172 ${hemY}`} stroke={bottomsShade.detail} strokeWidth="1.15" opacity="0.92" />
                          <path d={`M${leftOuterX + 1} ${hemBottomY - 5} L${leftInnerX - 1} ${hemBottomY - 5} M${rightInnerX + 1} ${hemBottomY - 5} L${rightOuterX - 1} ${hemBottomY - 5}`} stroke={bottomsShade.detail} strokeWidth="0.9" />
                        </>
                      )}

                      {types.bottomsType === 'tuxedo-trousers' && (
                        <>
                          {/* Subtle Satin Galon Side Stripes running down outer legs */}
                          <path d={`M91.5 200 L${leftOuterX} ${hemBottomY - 3}`} stroke={`url(#${satinSheenId})`} strokeWidth="4.2" strokeLinecap="round" />
                          <path d={`M188.5 200 L${rightOuterX} ${hemBottomY - 3}`} stroke={`url(#${satinSheenId})`} strokeWidth="4.2" strokeLinecap="round" />
                          <path d={`M93.5 200 L${leftOuterX + 2} ${hemBottomY - 3} M186.5 200 L${rightOuterX - 2} ${hemBottomY - 3}`} stroke={bottomsShade.stroke} strokeWidth="0.85" strokeOpacity="0.8" />
                          {/* Crisp razor center crease & beltless formal waist tab */}
                          <path d={`M114 216 L108 ${hemY} M166 216 L172 ${hemY}`} stroke={bottomsShade.detail} strokeWidth="1.15" opacity="0.9" />
                          <path d="M134 200.5 L149 200.5 L149 206.5 L134 206.5 Z" fill={`url(#${satinSheenId})`} stroke={bottomsShade.detail} strokeWidth="0.8" />
                        </>
                      )}

                      {/* Quarter Break: crisp single front dimple at hem */}
                      {trouserBreak === 'quarter' && (
                        <path
                          d={`M97 ${hemY - 3} Q108 ${hemY + 1} 119 ${hemY - 3} M161 ${hemY - 3} Q172 ${hemY + 1} 183 ${hemY - 3}`}
                          fill="none"
                          stroke={bottomsShade.stroke}
                          strokeWidth="1"
                          strokeLinecap="round"
                          opacity="0.72"
                        />
                      )}
                    </>
                  )}
                </>
              );
            })()
          )}

          {isMissing('bottoms') && (
            <g>
              <circle cx="140" cy="226" r="14" fill="#FFFFFF" stroke="#B5B1A6" strokeWidth="1.2" />
              <text x="140" y="231" textAnchor="middle" className="fill-[#5E5C56] font-mono text-[15px] font-semibold">
                ?
              </text>
            </g>
          )}
        </g>

        {/* ============================================================
            2. BELT (Dress Leather | Casual Leather | Braided + Metal Buckle)
           ============================================================ */}
        {(isMissing('belt') || isAccMissing('belt')) && !isMissing('bottoms') && (
          <g className="pointer-events-none">
            <rect
              x="91"
              y="197.5"
              width="98"
              height="10.5"
              rx="2.5"
              fill={missingFill}
              stroke={missingStroke}
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
            <circle cx="140" cy="202.8" r="10.5" fill="#FFFFFF" stroke="#B5B1A6" strokeWidth="1.2" />
            <text
              x="140"
              y="207"
              textAnchor="middle"
              className="fill-[#5E5C56] font-mono text-[12px] font-semibold"
            >
              ?
            </text>
          </g>
        )}
        {hasBelt && !isMissing('bottoms') && !isMissing('belt') && !isAccMissing('belt') && (
          <g
            onClick={() => handleClickAccessory('belt')}
            className={`${accCursor} transition-opacity`}
          >
            {(() => {
              const isDress = acc.beltStyle === 'dress-leather';
              const strapY = isDress ? 198.8 : 197.8;
              const strapH = isDress ? 8.0 : 9.8;
              const buckleH = isDress ? 9.8 : 11.4;
              const buckleY = isDress ? 197.9 : 197.0;
              return (
                <>
                  <rect
                    x="91"
                    y={strapY}
                    width="98"
                    height={strapH}
                    rx={isDress ? 1.5 : 2}
                    fill={beltFill}
                    stroke={
                      isAccActive('belt') || isActive('belt')
                        ? '#1A1A19'
                        : beltShade.stroke
                    }
                    strokeWidth={isAccActive('belt') || isActive('belt') ? 2 : 1.15}
                  />
                  {/* Stitching on Casual Leather Belt */}
                  {acc.beltStyle === 'casual-leather' && (
                    <>
                      <line x1="93" y1="200.2" x2="187" y2="200.2" stroke={beltShade.detail} strokeWidth="0.65" strokeDasharray="2 2" />
                      <line x1="93" y1="205.2" x2="187" y2="205.2" stroke={beltShade.detail} strokeWidth="0.65" strokeDasharray="2 2" />
                    </>
                  )}
                  {/* Smooth polished edge highlight on Dress Belt */}
                  {isDress && (
                    <line x1="93" y1="200.4" x2="187" y2="200.4" stroke={beltShade.highlight} strokeOpacity="0.35" strokeWidth="0.9" />
                  )}
                  {/* Leather keeper loop */}
                  <rect
                    x="125"
                    y={buckleY}
                    width="4"
                    height={buckleH}
                    rx="1"
                    fill={beltColor.hex}
                    stroke={beltShade.stroke}
                    strokeWidth="0.85"
                  />
                  {/* Trouser belt loops */}
                  {[102, 118, 158, 174].map((lx) => (
                    <rect
                      key={lx}
                      x={lx}
                      y="196.8"
                      width="3.8"
                      height="11.8"
                      rx="0.8"
                      fill={fillFor('bottoms', bottomsColor.hex)}
                      stroke={bottomsShade.stroke}
                      strokeWidth="0.8"
                    />
                  ))}
                  {/* Buckle reflecting Silver/Steel vs Gold/Brass Metal Finish */}
                  <rect
                    x="133"
                    y={buckleY}
                    width={isDress ? 13.5 : 14.5}
                    height={buckleH}
                    rx={isDress ? 1.2 : 2.3}
                    fill="none"
                    stroke={beltMetalMeta.hex}
                    strokeWidth={isDress ? 2.0 : 2.4}
                  />
                  <rect
                    x="133"
                    y={buckleY}
                    width={isDress ? 13.5 : 14.5}
                    height={buckleH}
                    rx={isDress ? 1.2 : 2.3}
                    fill="none"
                    stroke={beltMetalMeta.strokeHex}
                    strokeWidth="0.65"
                  />
                  <line
                    x1="134"
                    y1={buckleY + buckleH / 2}
                    x2="142.5"
                    y2={buckleY + buckleH / 2}
                    stroke={beltMetalMeta.hex}
                    strokeWidth="1.55"
                    strokeLinecap="round"
                  />
                </>
              );
            })()}
          </g>
        )}
        </g>

        {/* ============================================================
            MANNEQUIN NECK & COLLARBONE BASE (Balanced 28px Neck for 52px Head)
           ============================================================ */}
        {showMannequin && skinMeta && (
          <g data-mannequin-part="neck" className="pointer-events-none">
            {/* Proportional neck column (28px wide) & upper-chest base behind open collars */}
            <path
              d="M126 4 L154 4 L155 22 Q158.5 29 172 34 L172 57 L108 57 L108 34 Q121.5 29 125 22 Z"
              fill={skinMeta.hex}
              stroke={skinMeta.strokeHex}
              strokeWidth="1.05"
              strokeLinejoin="round"
            />
            {/* Soft chin cast shadow on upper neck */}
            <path
              d="M126.5 7 Q140 16.5 153.5 7 L154 13.5 Q140 22.5 126 13.5 Z"
              fill={skinMeta.shadowHex}
              opacity="0.58"
            />
            {/* Subtle minimalist collarbone lines (peeks cleanly inside open tees / camp collars) */}
            <path
              d="M119 38.5 Q129 41.5 137 39.5 M161 38.5 Q151 41.5 143 39.5"
              fill="none"
              stroke={skinMeta.shadowHex}
              strokeWidth="1"
              strokeLinecap="round"
              opacity="0.58"
            />
          </g>
        )}

        {/* ============================================================
            3. BASE TOP through 5C. SCARF (Wrapped in Upper Fit Proportion Transform)
           ============================================================ */}
        <g transform={topFitTransform}>
        {/* MANNEQUIN ARMS, FOREARMS & HANDS (Tracks Top Fit & Sleeve Length cleanly) */}
        {showMannequin && skinMeta && (
          <g data-mannequin-part="arms" className="pointer-events-none">
            {isShortSleeveOutfit ? (
              <>
                {/* Left Forearm & Minimalist Editorial Hand (emerging from short sleeve) */}
                <path
                  d="M54 103 L75 107 L68 140 Q66 156 64 172 L65.5 182 Q66 187 63.2 187.5 Q61 187.8 60.5 183 L59.5 178 L58 193 Q56.8 197.5 53.2 197.2 Q49.5 196.8 49 191.5 L50.5 172 Q49.5 154 51.5 136 Z"
                  fill={skinMeta.hex}
                  stroke={skinMeta.strokeHex}
                  strokeWidth="1.05"
                  strokeLinejoin="round"
                />
                {/* Right Forearm & Minimalist Editorial Hand (mirrored around x=140) */}
                <path
                  d="M226 103 L205 107 L212 140 Q214 156 216 172 L214.5 182 Q214 187 216.8 187.5 Q219 187.8 219.5 183 L220.5 178 L222 193 Q223.2 197.5 226.8 197.2 Q230.5 196.8 231 191.5 L229.5 172 Q230.5 154 228.5 136 Z"
                  fill={skinMeta.hex}
                  stroke={skinMeta.strokeHex}
                  strokeWidth="1.05"
                  strokeLinejoin="round"
                />
                {/* Subtle inner elbow contour */}
                <path
                  d="M55.5 131 Q61.5 134 67 131.5 M224.5 131 Q218.5 134 213 131.5"
                  fill="none"
                  stroke={skinMeta.shadowHex}
                  strokeWidth="0.95"
                  strokeLinecap="round"
                  opacity="0.55"
                />
              </>
            ) : hasOuter ? (
              <>
                {/* Left Wrist & Hand emerging cleanly from Outer Jacket cuff (x ≈ 53) */}
                <path
                  d="M46 170 L60 171 L61.5 185 Q62 190 59.2 190.5 Q57 190.8 56.5 186 L55.5 181 L54 196 Q52.8 200.5 49.2 200.2 Q45.5 199.8 45 194.5 L46 177 Z"
                  fill={skinMeta.hex}
                  stroke={skinMeta.strokeHex}
                  strokeWidth="1.05"
                  strokeLinejoin="round"
                />
                {/* Right Wrist & Hand emerging cleanly from Outer Jacket cuff (x ≈ 227) */}
                <path
                  d="M234 170 L220 171 L218.5 185 Q218 190 220.8 190.5 Q223 190.8 223.5 186 L224.5 181 L226 196 Q227.2 200.5 230.8 200.2 Q234.5 199.8 235 194.5 L234 177 Z"
                  fill={skinMeta.hex}
                  stroke={skinMeta.strokeHex}
                  strokeWidth="1.05"
                  strokeLinejoin="round"
                />
              </>
            ) : (
              <>
                {/* Left Wrist & Hand emerging cleanly from Long-Sleeve Shirt/Knit cuff (x ≈ 58) */}
                <path
                  d="M51 164 L65 166 L66 181 Q66.5 186 63.7 186.5 Q61.5 186.8 61 182 L60 177 L58.5 192 Q57.3 196.5 53.7 196.2 Q50 195.8 49.5 190.5 L51 172 Z"
                  fill={skinMeta.hex}
                  stroke={skinMeta.strokeHex}
                  strokeWidth="1.05"
                  strokeLinejoin="round"
                />
                {/* Right Wrist & Hand emerging cleanly from Long-Sleeve Shirt/Knit cuff (x ≈ 222) */}
                <path
                  d="M229 164 L215 166 L214 181 Q213.5 186 216.3 186.5 Q218.5 186.8 219 182 L220 177 L221.5 192 Q222.7 196.5 226.3 196.2 Q230 195.8 230.5 190.5 L229 172 Z"
                  fill={skinMeta.hex}
                  stroke={skinMeta.strokeHex}
                  strokeWidth="1.05"
                  strokeLinejoin="round"
                />
              </>
            )}
          </g>
        )}

        <g
          onClick={() => onSelectSlot?.('top')}
          className={`${slotCursor} transition-opacity`}
          filter={`url(#${shadowId})`}
        >
          {showBaseSleeves ? (
            <>
              {types.baseType === 'hawaiian' ? (
                /* Open V-notch camp collar short-sleeve boxy shirt silhouette */
                <path
                  d="M113 30 L124 30 L140 53 L156 30 L167 30 L204 42 Q215 47 221 62 L233 105 Q234 111 228 113 L205 117 Q199 117 197 111 L191 88 L192 180 Q192 187 185 187 L95 187 Q88 187 88 180 L89 88 L83 111 Q81 117 75 117 L52 113 Q46 111 47 105 L59 62 Q65 47 76 42 Z"
                  fill={fillFor('top', topColor.hex)}
                  stroke={strokeFor('top', topShade.stroke)}
                  strokeWidth={strokeWidthFor('top')}
                  strokeDasharray={dashFor('top')}
                  strokeLinejoin="round"
                />
              ) : types.baseType === 'tshirt' || types.baseType === 'polo' ? (
                <path
                  d="M113 30 Q140 42 167 30 L203 42 Q214 47 220 62 L232 104 Q233 110 227 112 L205 117 Q199 117 197 111 L191 88 L191 179 Q191 186 184 187 L96 187 Q89 186 89 179 L89 88 L83 111 Q81 117 75 117 L53 112 Q47 110 48 104 L60 62 Q66 47 77 42 Z"
                  fill={fillFor('top', topColor.hex)}
                  stroke={strokeFor('top', topShade.stroke)}
                  strokeWidth={strokeWidthFor('top')}
                  strokeDasharray={dashFor('top')}
                  strokeLinejoin="round"
                />
              ) : (
                <path
                  d="M113 30 Q140 42 167 30 L204 42 Q215 47 220 62 L236 164 Q237 170 231 172 L212 174 Q206 174 204 167 L192 92 L191 179 Q191 186 184 187 L96 187 Q89 186 89 179 L88 92 L76 167 Q74 174 68 174 L49 172 Q43 170 44 164 L60 62 Q65 47 76 42 Z"
                  fill={fillFor('top', topColor.hex)}
                  stroke={strokeFor('top', topShade.stroke)}
                  strokeWidth={strokeWidthFor('top')}
                  strokeDasharray={dashFor('top')}
                  strokeLinejoin="round"
                />
              )}

              {!isMissing('top') && (
                <>
                  {types.baseType === 'tshirt' && (
                    <>
                      <path d="M113 30 Q140 43 167 30" fill="none" stroke={topShade.detail} strokeWidth="3.5" strokeLinecap="round" />
                      <path d="M50 106 L80 112 M200 112 L230 106 M90 179 L190 179" stroke={topShade.detail} strokeWidth="1" />
                    </>
                  )}
                  {types.baseType === 'polo' && (
                    <>
                      <path d="M112 28 L124 49 L140 40 L156 49 L168 28 Q140 34 112 28 Z" fill={fillFor('top', topColor.hex)} stroke={topShade.stroke} strokeWidth="1.2" strokeLinejoin="round" />
                      <rect x="136.5" y="40" width="7" height="36" rx="1.5" fill={topColor.hex} fillOpacity="0.65" stroke={topShade.detail} strokeWidth="1" />
                      <circle cx="140" cy="52" r="1.5" fill={topShade.detail} />
                      <circle cx="140" cy="65" r="1.5" fill={topShade.detail} />
                      <path d="M50 105 L81 111 M199 111 L230 105 M90 179 L190 179" stroke={topShade.detail} strokeWidth="1.3" />
                    </>
                  )}
                  {types.baseType === 'hawaiian' && (
                    <>
                      {/* Flat open camp (revere) collar wings */}
                      <path
                        d="M113 30 L101 44 L117 48 L125 55 L140 53 L124 30 Z"
                        fill={fillFor('top', topColor.hex)}
                        stroke={topShade.stroke}
                        strokeWidth="1.2"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M167 30 L179 44 L163 48 L155 55 L140 53 L156 30 Z"
                        fill={fillFor('top', topColor.hex)}
                        stroke={topShade.stroke}
                        strokeWidth="1.2"
                        strokeLinejoin="round"
                      />
                      {/* Subtle collar lapel fold shading */}
                      <path
                        d="M113 30 L101 44 L117 48 L125 55 L140 53 L124 30 Z M167 30 L179 44 L163 48 L155 55 L140 53 L156 30 Z"
                        fill={topShade.highlight}
                        fillOpacity="0.22"
                        pointerEvents="none"
                      />
                      {/* Open-collar front placket & relaxed coconut-style buttons */}
                      <line x1="140" y1="53" x2="140" y2="186" stroke={topShade.detail} strokeWidth="1" />
                      {[66, 90, 114, 138, 162].map((by) => (
                        <circle key={by} cx="140" cy={by} r="1.65" fill={topShade.detail} />
                      ))}
                      {/* Left chest patch pocket */}
                      <path d="M156 80 L178 80 L178 101 L156 101 Z" fill="none" stroke={topShade.detail} strokeWidth="1.05" />
                      {/* Boxy straight hem & relaxed short-sleeve cuffs */}
                      <path d="M49 105 L81 111 M199 111 L231 105 M89 180 L191 180" stroke={topShade.detail} strokeWidth="1.15" />
                    </>
                  )}
                  {types.baseType === 'oxford' && (
                    <>
                      <path d="M112 26 L124 51 L140 40 L156 51 L168 26 Q140 32 112 26 Z" fill={fillFor('top', topColor.hex)} stroke={topShade.stroke} strokeWidth="1.25" strokeLinejoin="round" />
                      <circle cx="124" cy="46.5" r="1.1" fill={topShade.detail} />
                      <circle cx="156" cy="46.5" r="1.1" fill={topShade.detail} />
                      <line x1="136.5" y1="40" x2="136.5" y2="186" stroke={topShade.detail} strokeWidth="0.95" />
                      <line x1="143.5" y1="40" x2="143.5" y2="186" stroke={topShade.detail} strokeWidth="0.95" />
                      {[56, 82, 108, 134, 160].map((by) => (
                        <circle key={by} cx="140" cy={by} r="1.5" fill={topShade.detail} />
                      ))}
                      <path d="M156 78 L178 78 L178 99 L167 104 L156 99 Z" fill="none" stroke={topShade.detail} strokeWidth="1" />
                      <path d="M46 158 L74 162 M206 162 L234 158" stroke={topShade.detail} strokeWidth="1.2" />
                    </>
                  )}
                  {types.baseType === 'dress-shirt' && (
                    <>
                      {/* Wide Spread Cutaway Dress Collar */}
                      <path d="M110 26 L120 45 L140 37 L160 45 L170 26 Q140 31 110 26 Z" fill={fillFor('top', topColor.hex)} stroke={topShade.stroke} strokeWidth="1.25" strokeLinejoin="round" />
                      {/* Clean French front (no chest pocket) */}
                      <line x1="140" y1="38" x2="140" y2="186" stroke={topShade.detail} strokeWidth="0.9" />
                      {[54, 78, 102, 126, 150, 174].map((by) => (
                        <circle key={by} cx="140" cy={by} r="1.35" fill={topShade.detail} />
                      ))}
                      {/* Folded French Cuffs with Metallic Cufflinks */}
                      <path d="M45 154 L74 158 M44 162 L73 166 M206 158 L235 154 M207 166 L236 162" stroke={topShade.detail} strokeWidth="1.15" />
                      <circle cx="51" cy="161" r="1.7" fill={beltMetalMeta.hex} stroke={beltMetalMeta.strokeHex} strokeWidth="0.55" />
                      <circle cx="229" cy="161" r="1.7" fill={beltMetalMeta.hex} stroke={beltMetalMeta.strokeHex} strokeWidth="0.55" />
                    </>
                  )}
                  {types.baseType === 'tuxedo-shirt' && (
                    <>
                      {/* Formal Wing-Tip Collar */}
                      <path d="M122 25 L125 38 L140 37 L155 38 L158 25 Q140 28 122 25 Z" fill={fillFor('top', topColor.hex)} stroke={topShade.stroke} strokeWidth="1.2" strokeLinejoin="round" />
                      <path d="M124 31 L117 40 L132 37 Z M156 31 L163 40 L148 37 Z" fill={fillFor('top', topColor.hex)} stroke={topShade.stroke} strokeWidth="1.2" strokeLinejoin="round" />
                      {/* Pleated Marcella Tuxedo Bib */}
                      <rect x="121" y="42" width="38" height="106" rx="2" fill={topColor.hex} stroke={topShade.detail} strokeWidth="0.9" />
                      {[125, 129.5, 134, 146, 150.5, 155].map((px) => (
                        <line key={`tp-${px}`} x1={px} y1="43" x2={px} y2="147" stroke={topShade.detail} strokeWidth="0.75" strokeOpacity="0.85" />
                      ))}
                      {/* Formal Black Onyx Dress Studs */}
                      {[58, 80, 102, 124].map((sy) => (
                        <circle key={`st-${sy}`} cx="140" cy={sy} r="1.95" fill="#1E1E20" stroke={beltMetalMeta.hex} strokeWidth="0.55" />
                      ))}
                      {/* Folded French Cuffs & Cufflinks */}
                      <path d="M45 154 L74 158 M44 162 L73 166 M206 158 L235 154 M207 166 L236 162" stroke={topShade.detail} strokeWidth="1.15" />
                      <circle cx="51" cy="161" r="1.8" fill="#1E1E20" stroke={beltMetalMeta.hex} strokeWidth="0.6" />
                      <circle cx="229" cy="161" r="1.8" fill="#1E1E20" stroke={beltMetalMeta.hex} strokeWidth="0.6" />
                    </>
                  )}
                  {types.baseType === 'henley' && (
                    <>
                      <path d="M113 30 Q140 43 167 30" fill="none" stroke={topShade.detail} strokeWidth="3.2" strokeLinecap="round" />
                      <rect x="136.2" y="38" width="7.6" height="44" rx="2" fill={topColor.hex} fillOpacity="0.65" stroke={topShade.detail} strokeWidth="1" />
                      {[48, 60, 72].map((by) => (
                        <circle key={by} cx="140" cy={by} r="1.5" fill={topShade.detail} />
                      ))}
                      <path d="M47 161 L73 164 M207 164 L233 161 M90 179 L190 179" stroke={topShade.detail} strokeWidth="1.1" />
                    </>
                  )}
                </>
              )}
            </>
          ) : (
            <>
              <path
                d={
                  types.baseType === 'hawaiian'
                    ? 'M112 29 L124 29 L140 53 L156 29 L168 29 L178 36 L178 186 L102 186 L102 36 Z'
                    : 'M112 29 Q140 42 168 29 L178 36 L178 186 L102 186 L102 36 Z'
                }
                fill={fillFor('top', topColor.hex)}
                stroke={strokeFor('top', topShade.stroke)}
                strokeWidth={strokeWidthFor('top')}
                strokeDasharray={dashFor('top')}
              />
              {!isMissing('top') && (
                <>
                  {types.baseType === 'tshirt' && (
                    <path d="M113 31 Q140 44 167 31" fill="none" stroke={topShade.detail} strokeWidth="3.2" strokeLinecap="round" />
                  )}
                  {types.baseType === 'hawaiian' && (
                    <>
                      <path
                        d="M113 29 L105 42 L119 46 L126 54 L140 53 L124 29 Z M167 29 L175 42 L161 46 L154 54 L140 53 L156 29 Z"
                        fill={fillFor('top', topColor.hex)}
                        stroke={topShade.stroke}
                        strokeWidth="1.1"
                        strokeLinejoin="round"
                      />
                      <line x1="140" y1="53" x2="140" y2="185" stroke={topShade.detail} strokeWidth="0.95" />
                      {[66, 90, 114, 138, 162].map((by) => (
                        <circle key={by} cx="140" cy={by} r="1.45" fill={topShade.detail} />
                      ))}
                    </>
                  )}
                  {types.baseType === 'henley' && (
                    <>
                      <path d="M113 31 Q140 44 167 31" fill="none" stroke={topShade.detail} strokeWidth="3" strokeLinecap="round" />
                      <rect x="136.5" y="39" width="7" height="42" rx="1.5" fill={topColor.hex} fillOpacity="0.65" stroke={topShade.detail} strokeWidth="0.95" />
                      {[49, 61, 73].map((by) => (
                        <circle key={by} cx="140" cy={by} r="1.4" fill={topShade.detail} />
                      ))}
                    </>
                  )}
                  {(types.baseType === 'oxford' ||
                    types.baseType === 'polo' ||
                    types.baseType === 'dress-shirt') && (
                    <>
                      <line x1="137" y1="40" x2="137" y2={types.baseType === 'polo' ? 74 : 185} stroke={topShade.detail} strokeWidth="0.9" />
                      <line x1="143" y1="40" x2="143" y2={types.baseType === 'polo' ? 74 : 185} stroke={topShade.detail} strokeWidth="0.9" />
                      {(types.baseType === 'polo' ? [52, 65] : [56, 82, 108, 134, 160]).map((by) => (
                        <circle key={by} cx="140" cy={by} r="1.4" fill={topShade.detail} />
                      ))}
                    </>
                  )}
                  {types.baseType === 'tuxedo-shirt' && (
                    <>
                      {/* Pleated Tuxedo Bib & Onyx Dress Studs peeking inside Jacket */}
                      {[125, 129.5, 134, 146, 150.5, 155].map((px) => (
                        <line key={`tpl-${px}`} x1={px} y1="42" x2={px} y2="148" stroke={topShade.detail} strokeWidth="0.75" strokeOpacity="0.85" />
                      ))}
                      {[58, 80, 102, 124].map((sy) => (
                        <circle key={`stl-${sy}`} cx="140" cy={sy} r="1.95" fill="#1E1E20" stroke={beltMetalMeta.hex} strokeWidth="0.55" />
                      ))}
                    </>
                  )}
                </>
              )}
            </>
          )}

          {isMissing('top') && (
            <g>
              <circle cx="140" cy="112" r="14" fill="#FFFFFF" stroke="#B5B1A6" strokeWidth="1.2" />
              <text x="140" y="117" textAnchor="middle" className="fill-[#5E5C56] font-mono text-[15px] font-semibold">
                ?
              </text>
            </g>
          )}
        </g>

        {/* ============================================================
            3B. NECKTIE / KNIT TIE (Layered over Shirt, UNDER Mid/Outer Layers!)
           ============================================================ */}
        {!isMissing('top') &&
          !isAccMissing('neckwear') &&
          (acc.neckwear.type === 'necktie' || acc.neckwear.type === 'knit-tie') && (
            <g
              onClick={() => handleClickAccessory('neckwear')}
              className={`${accCursor} transition-opacity`}
            >
              {/* Tie Blade (pointed for Necktie, square-bottom for Knit Tie) */}
              {acc.neckwear.type === 'necktie' ? (
                <path
                  d="M136.5 46 L143.5 46 L146.8 172 L140 183.5 L133.2 172 Z"
                  fill={neckFill}
                  stroke={isAccActive('neckwear') ? '#1A1A19' : neckShade.stroke}
                  strokeWidth={isAccActive('neckwear') ? 1.9 : 1.05}
                  strokeLinejoin="round"
                />
              ) : (
                <>
                  <path
                    d="M136.8 46 L143.2 46 L145.2 178 Q145.2 180 143.5 180 L136.5 180 Q134.8 180 134.8 178 Z"
                    fill={neckFill}
                    stroke={isAccActive('neckwear') ? '#1A1A19' : neckShade.stroke}
                    strokeWidth={isAccActive('neckwear') ? 1.9 : 1.05}
                    strokeLinejoin="round"
                  />
                  {/* Subtle horizontal knit-tie texture lines */}
                  {[62, 82, 102, 122, 142, 162].map((ky) => (
                    <line
                      key={ky}
                      x1="136"
                      y1={ky}
                      x2="144"
                      y2={ky}
                      stroke={neckShade.detail}
                      strokeWidth="0.7"
                      strokeOpacity="0.6"
                    />
                  ))}
                </>
              )}
              {/* Selected Tie Knot anchored right at the shirt collar */}
              <SvgTieKnotShape
                knot={acc.neckwear.knot}
                fill={neckFill}
                stroke={isAccActive('neckwear') ? '#1A1A19' : neckShade.stroke}
                detail={neckShade.detail}
                strokeWidth={isAccActive('neckwear') ? 1.8 : 1.05}
                showDimple
              />
            </g>
          )}

        {/* ============================================================
            4. MID LAYER (Crewneck Sweater | Cardigan | Quarter-Zip)
           ============================================================ */}
        {hasMid && (
          <g
            onClick={() => onSelectSlot?.('midLayer')}
            className={`${slotCursor} transition-opacity`}
            filter={`url(#${shadowId})`}
          >
            {types.midType === 'crewneck' && (
              <>
                {hasMidArms ? (
                  <path
                    d="M111 33 Q140 50 169 33 L204 43 Q215 48 220 63 L236 164 Q237 170 231 172 L212 174 Q206 174 204 167 L192 92 L191 180 Q191 187 184 188 L96 188 Q89 187 89 180 L88 92 L76 167 Q74 174 68 174 L49 172 Q43 170 44 164 L60 63 Q65 48 76 43 Z"
                    fill={fillFor('midLayer', midColor.hex)}
                    stroke={strokeFor('midLayer', midShade.stroke)}
                    strokeWidth={strokeWidthFor('midLayer')}
                    strokeLinejoin="round"
                  />
                ) : (
                  <path
                    d="M111 34 Q140 51 169 34 L179 40 L179 188 L101 188 L101 40 Z"
                    fill={fillFor('midLayer', midColor.hex)}
                    stroke={strokeFor('midLayer', midShade.stroke)}
                    strokeWidth={strokeWidthFor('midLayer')}
                    strokeLinejoin="round"
                  />
                )}
                <path d="M112 35 Q140 52 168 35" fill="none" stroke={midShade.detail} strokeWidth="4.2" strokeLinecap="round" />
                <path d={hasMidArms ? 'M90 177 L190 177' : 'M102 178 L178 178'} stroke={midShade.detail} strokeWidth="1.2" />
                {hasMidArms && (
                  <path d="M47 161 L73 164 M207 164 L233 161" stroke={midShade.detail} strokeWidth="1.3" />
                )}
              </>
            )}

            {types.midType === 'cardigan' && (
              <>
                {hasMidArms ? (
                  <>
                    <path d="M115 31 L76 43 Q65 48 60 63 L44 164 Q43 170 49 172 L68 174 Q74 174 76 167 L88 92 L89 180 Q89 188 96 188 L136 188 L136 96 L115 31 Z" fill={fillFor('midLayer', midColor.hex)} stroke={strokeFor('midLayer', midShade.stroke)} strokeWidth={strokeWidthFor('midLayer')} strokeLinejoin="round" />
                    <path d="M165 31 L204 43 Q215 48 220 63 L236 164 Q237 170 231 172 L212 174 Q206 174 204 167 L192 92 L191 180 Q191 188 184 188 L144 188 L144 96 L165 31 Z" fill={fillFor('midLayer', midColor.hex)} stroke={strokeFor('midLayer', midShade.stroke)} strokeWidth={strokeWidthFor('midLayer')} strokeLinejoin="round" />
                  </>
                ) : (
                  <>
                    <path d="M116 32 L101 40 L101 188 L136 188 L136 96 Z" fill={fillFor('midLayer', midColor.hex)} stroke={strokeFor('midLayer', midShade.stroke)} strokeWidth={strokeWidthFor('midLayer')} strokeLinejoin="round" />
                    <path d="M164 32 L179 40 L179 188 L144 188 L144 96 Z" fill={fillFor('midLayer', midColor.hex)} stroke={strokeFor('midLayer', midShade.stroke)} strokeWidth={strokeWidthFor('midLayer')} strokeLinejoin="round" />
                  </>
                )}
                <path d="M115 32 L136 96 L136 187 M165 32 L144 96 L144 187" fill="none" stroke={midShade.detail} strokeWidth="1.6" />
                {[108, 130, 152, 174].map((by) => (
                  <circle key={by} cx="132" cy={by} r="1.8" fill={midShade.detail} />
                ))}
                {hasMidArms && (
                  <>
                    <rect x="97" y="148" width="20" height="22" rx="2" fill="none" stroke={midShade.detail} strokeWidth="1" />
                    <rect x="163" y="148" width="20" height="22" rx="2" fill="none" stroke={midShade.detail} strokeWidth="1" />
                  </>
                )}
              </>
            )}

            {types.midType === 'quarter-zip' && (
              <>
                {hasMidArms ? (
                  <path d="M114 25 L122 25 L128 45 L140 72 L152 45 L158 25 L166 25 L171 35 L204 44 Q215 49 220 63 L236 164 Q237 170 231 172 L212 174 Q206 174 204 167 L192 92 L191 180 Q191 187 184 188 L96 188 Q89 187 89 180 L88 92 L76 167 Q74 174 68 174 L49 172 Q43 170 44 164 L60 63 Q65 49 76 44 L109 35 Z" fill={fillFor('midLayer', midColor.hex)} stroke={strokeFor('midLayer', midShade.stroke)} strokeWidth={strokeWidthFor('midLayer')} strokeLinejoin="round" />
                ) : (
                  <path d="M115 26 L123 26 L129 46 L140 72 L151 46 L157 26 L165 26 L179 40 L179 188 L101 188 L101 40 Z" fill={fillFor('midLayer', midColor.hex)} stroke={strokeFor('midLayer', midShade.stroke)} strokeWidth={strokeWidthFor('midLayer')} strokeLinejoin="round" />
                )}
                <path d="M115 26 L128 46 L140 72 L152 46 L165 26" fill="none" stroke={midShade.detail} strokeWidth="1.5" />
                <line x1="140" y1="72" x2="140" y2="92" stroke="#B5BAC0" strokeWidth="1.8" strokeDasharray="2 1.5" />
                <rect x="138.2" y="70" width="3.6" height="7.5" rx="1" fill="#B5BAC0" stroke="#66686D" strokeWidth="0.6" />
                <path d={hasMidArms ? 'M90 178 L190 178' : 'M102 178 L178 178'} stroke={midShade.detail} strokeWidth="1.2" />
              </>
            )}

            {types.midType === 'turtleneck' && (
              <>
                {hasMidArms ? (
                  <path
                    d="M118 33 L76 43 Q65 48 60 63 L44 164 Q43 170 49 172 L68 174 Q74 174 76 167 L88 92 L89 180 Q89 187 96 188 L184 188 Q191 187 191 180 L192 92 L204 167 Q206 174 212 174 L231 172 Q237 170 236 164 L220 63 Q215 48 204 43 L162 33 Z"
                    fill={fillFor('midLayer', midColor.hex)}
                    stroke={strokeFor('midLayer', midShade.stroke)}
                    strokeWidth={strokeWidthFor('midLayer')}
                    strokeLinejoin="round"
                  />
                ) : (
                  <path
                    d="M118 33 L101 40 L101 188 L179 188 L179 40 L162 33 Z"
                    fill={fillFor('midLayer', midColor.hex)}
                    stroke={strokeFor('midLayer', midShade.stroke)}
                    strokeWidth={strokeWidthFor('midLayer')}
                    strokeLinejoin="round"
                  />
                )}
                {/* High Folded Roll-Neck Turtleneck Collar */}
                <path
                  d="M119 36 L121 18 Q140 14 159 18 L161 36 Q140 42 119 36 Z"
                  fill={fillFor('midLayer', midColor.hex)}
                  stroke={strokeFor('midLayer', midShade.stroke)}
                  strokeWidth={strokeWidthFor('midLayer')}
                  strokeLinejoin="round"
                />
                {/* Horizontal fold-over seam & vertical knit rib texture */}
                <path d="M120 27 Q140 31.5 160 27" fill="none" stroke={midShade.stroke} strokeWidth="1.25" />
                {[126, 133, 140, 147, 154].map((rx) => (
                  <line key={rx} x1={rx} y1="18.5" x2={rx} y2="36.5" stroke={midShade.detail} strokeWidth="0.75" strokeOpacity="0.7" />
                ))}
                <path d={hasMidArms ? 'M90 177 L190 177' : 'M102 178 L178 178'} stroke={midShade.detail} strokeWidth="1.2" />
                {hasMidArms && (
                  <path d="M47 161 L73 164 M207 164 L233 161" stroke={midShade.detail} strokeWidth="1.3" />
                )}
              </>
            )}

            {types.midType === 'mock-neck' && (
              <>
                {hasMidArms ? (
                  <path
                    d="M118 34 L76 43 Q65 48 60 63 L44 164 Q43 170 49 172 L68 174 Q74 174 76 167 L88 92 L89 180 Q89 187 96 188 L184 188 Q191 187 191 180 L192 92 L204 167 Q206 174 212 174 L231 172 Q237 170 236 164 L220 63 Q215 48 204 43 L162 34 Z"
                    fill={fillFor('midLayer', midColor.hex)}
                    stroke={strokeFor('midLayer', midShade.stroke)}
                    strokeWidth={strokeWidthFor('midLayer')}
                    strokeLinejoin="round"
                  />
                ) : (
                  <path
                    d="M118 34 L101 40 L101 188 L179 188 L179 40 L162 34 Z"
                    fill={fillFor('midLayer', midColor.hex)}
                    stroke={strokeFor('midLayer', midShade.stroke)}
                    strokeWidth={strokeWidthFor('midLayer')}
                    strokeLinejoin="round"
                  />
                )}
                {/* Shorter Sleek Stand Collar (Mock Neck) */}
                <path
                  d="M119 36 L121 24 Q140 21.5 159 24 L161 36 Q140 40.5 119 36 Z"
                  fill={fillFor('midLayer', midColor.hex)}
                  stroke={strokeFor('midLayer', midShade.stroke)}
                  strokeWidth={strokeWidthFor('midLayer')}
                  strokeLinejoin="round"
                />
                <path d="M121 26 Q140 29 159 26" fill="none" stroke={midShade.detail} strokeWidth="1" />
                {[127, 134, 140, 146, 153].map((rx) => (
                  <line key={rx} x1={rx} y1="25" x2={rx} y2="36" stroke={midShade.detail} strokeWidth="0.7" strokeOpacity="0.55" />
                ))}
                <path d={hasMidArms ? 'M90 177 L190 177' : 'M102 178 L178 178'} stroke={midShade.detail} strokeWidth="1.2" />
                {hasMidArms && (
                  <path d="M47 161 L73 164 M207 164 L233 161" stroke={midShade.detail} strokeWidth="1.3" />
                )}
              </>
            )}

            {types.midType === 'collared-knit' && (
              <>
                {hasMidArms ? (
                  <path
                    d="M113 30 Q140 42 167 30 L204 43 Q215 48 220 63 L236 164 Q237 170 231 172 L212 174 Q206 174 204 167 L192 92 L191 180 Q191 187 184 188 L96 188 Q89 187 89 180 L88 92 L76 167 Q74 174 68 174 L49 172 Q43 170 44 164 L60 63 Q65 48 76 43 Z"
                    fill={fillFor('midLayer', midColor.hex)}
                    stroke={strokeFor('midLayer', midShade.stroke)}
                    strokeWidth={strokeWidthFor('midLayer')}
                    strokeLinejoin="round"
                  />
                ) : (
                  <path
                    d="M113 31 Q140 43 167 31 L179 40 L179 188 L101 188 L101 40 Z"
                    fill={fillFor('midLayer', midColor.hex)}
                    stroke={strokeFor('midLayer', midShade.stroke)}
                    strokeWidth={strokeWidthFor('midLayer')}
                    strokeLinejoin="round"
                  />
                )}
                {/* Structured Knit Sweater-Polo Collar + Open Knit Placket */}
                <path
                  d="M112 26 L123 49 L140 40 L157 49 L168 26 Q140 32 112 26 Z"
                  fill={fillFor('midLayer', midColor.hex)}
                  stroke={midShade.stroke}
                  strokeWidth="1.25"
                  strokeLinejoin="round"
                />
                <path
                  d="M135.5 40 L144.5 40 L143.5 73 Q140 76 136.5 73 Z"
                  fill={midColor.hex}
                  fillOpacity="0.7"
                  stroke={midShade.detail}
                  strokeWidth="1"
                />
                <circle cx="140" cy="52" r="1.5" fill={midShade.detail} />
                <circle cx="140" cy="64" r="1.5" fill={midShade.detail} />
                {/* Ribbed knit waist hem */}
                <path d={hasMidArms ? 'M90 176 L190 176' : 'M102 177 L178 177'} stroke={midShade.detail} strokeWidth="1.3" />
                {[104, 118, 132, 148, 162, 176].map((rx) => (
                  <line key={rx} x1={rx} y1="177" x2={rx} y2="187" stroke={midShade.detail} strokeWidth="0.7" strokeOpacity="0.6" />
                ))}
                {hasMidArms && (
                  <path d="M47 161 L73 164 M207 164 L233 161" stroke={midShade.detail} strokeWidth="1.3" />
                )}
              </>
            )}

            {types.midType === 'sweater-vest' && (
              <>
                {/* Always sleeveless V-neck knit vest revealing base shirt sleeves & collar */}
                <path
                  d="M112 31 L140 78 L168 31 L188 38 Q181 66 190 93 L191 180 Q191 187 184 188 L96 188 Q89 187 89 180 L90 93 Q99 66 92 38 Z"
                  fill={fillFor('midLayer', midColor.hex)}
                  stroke={strokeFor('midLayer', midShade.stroke)}
                  strokeWidth={strokeWidthFor('midLayer')}
                  strokeLinejoin="round"
                />
                {/* Crisp ribbed V-neck trim */}
                <path d="M112 32 L140 79 L168 32" fill="none" stroke={midShade.detail} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
                {/* Ribbed armhole curves */}
                <path d="M93 39 Q100 66 91 92 M187 39 Q180 66 189 92" fill="none" stroke={midShade.detail} strokeWidth="2.4" strokeLinecap="round" />
                {/* Ribbed hem */}
                <path d="M90 176 L190 176" stroke={midShade.detail} strokeWidth="1.3" />
                {[102, 114, 126, 138, 150, 162, 174].map((rx) => (
                  <line key={rx} x1={rx} y1="177" x2={rx} y2="187" stroke={midShade.detail} strokeWidth="0.75" strokeOpacity="0.65" />
                ))}
              </>
            )}

            {types.midType === 'hoodie' && (
              <>
                {hasMidArms ? (
                  <path
                    d="M112 33 Q140 49 168 33 L204 43 Q215 48 220 63 L236 164 Q237 170 231 172 L212 174 Q206 174 204 167 L192 92 L191 180 Q191 187 184 188 L96 188 Q89 187 89 180 L88 92 L76 167 Q74 174 68 174 L49 172 Q43 170 44 164 L60 63 Q65 48 76 43 Z"
                    fill={fillFor('midLayer', midColor.hex)}
                    stroke={strokeFor('midLayer', midShade.stroke)}
                    strokeWidth={strokeWidthFor('midLayer')}
                    strokeLinejoin="round"
                  />
                ) : (
                  <path
                    d="M112 34 Q140 49 168 34 L179 40 L179 188 L101 188 L101 40 Z"
                    fill={fillFor('midLayer', midColor.hex)}
                    stroke={strokeFor('midLayer', midShade.stroke)}
                    strokeWidth={strokeWidthFor('midLayer')}
                    strokeLinejoin="round"
                  />
                )}
                {/* Relaxed Hood Draping Around Neckline (peeks cleanly above jackets!) */}
                <path
                  d="M112 33 Q102 18 117 13 Q140 9 163 13 Q178 18 168 33 Q155 47 140 48 Q125 47 112 33 Z"
                  fill={fillFor('midLayer', midColor.hex)}
                  stroke={strokeFor('midLayer', midShade.stroke)}
                  strokeWidth={strokeWidthFor('midLayer')}
                  strokeLinejoin="round"
                />
                {/* Inner hood shadow crescent */}
                <path
                  d="M120 31 Q140 21 160 31 Q152 43 140 44 Q128 43 120 31 Z"
                  fill={midShade.shadow}
                  fillOpacity="0.45"
                  stroke={midShade.detail}
                  strokeWidth="0.9"
                />
                {/* Hoodie Drawstrings with aglets */}
                <circle cx="133" cy="46" r="1.3" fill={midShade.stroke} />
                <circle cx="147" cy="46" r="1.3" fill={midShade.stroke} />
                <path
                  d="M133 46 L132 76 M147 46 L148 76"
                  stroke={midColor.value > 72 ? '#5A5852' : '#ECEAE2'}
                  strokeWidth="1.65"
                  strokeLinecap="round"
                />
                <line x1="132" y1="73" x2="132" y2="77.5" stroke="#9A9CA0" strokeWidth="2.1" strokeLinecap="round" />
                <line x1="148" y1="73" x2="148" y2="77.5" stroke="#9A9CA0" strokeWidth="2.1" strokeLinecap="round" />
                {/* Front Kangaroo Pouch Pocket */}
                {hasMidArms ? (
                  <>
                    <path
                      d="M110 130 L170 130 L177 167 L103 167 Z"
                      fill="none"
                      stroke={midShade.detail}
                      strokeWidth="1.2"
                      strokeLinejoin="round"
                    />
                    <path d="M110 130 L103 153 M170 130 L177 153" stroke={midShade.stroke} strokeWidth="1.2" />
                    <path d="M47 161 L73 164 M207 164 L233 161" stroke={midShade.detail} strokeWidth="1.3" />
                  </>
                ) : (
                  <path d="M112 132 L168 132 L171 167 L109 167 Z" fill="none" stroke={midShade.detail} strokeWidth="1" />
                )}
                <path d={hasMidArms ? 'M90 176 L190 176' : 'M102 177 L178 177'} stroke={midShade.detail} strokeWidth="1.25" />
              </>
            )}
            {types.midType === 'waistcoat' && (
              <>
                {/* Tailored 5-Button Formal Waistcoat (Sleeveless with crisp bottom points) */}
                <path
                  d="M113 31 L140 84 L167 31 L187 38 Q181 66 189 94 L189 184 L152 184 L140 194 L128 184 L91 184 L91 94 Q99 66 93 38 Z"
                  fill={fillFor('midLayer', midColor.hex)}
                  stroke={strokeFor('midLayer', midShade.stroke)}
                  strokeWidth={strokeWidthFor('midLayer')}
                  strokeLinejoin="round"
                />
                {/* Center closure seam & 5 formal waistcoat buttons */}
                <line x1="140" y1="84" x2="140" y2="188" stroke={midShade.detail} strokeWidth="1.15" />
                {[96, 114, 132, 150, 168].map((by) => (
                  <circle key={`wc-${by}`} cx="140" cy={by} r="1.8" fill={midShade.detail} />
                ))}
                {/* Twin jetted welt waist pockets */}
                <line x1="102" y1="150" x2="125" y2="152" stroke={midShade.detail} strokeWidth="1.35" strokeLinecap="round" />
                <line x1="178" y1="150" x2="155" y2="152" stroke={midShade.detail} strokeWidth="1.35" strokeLinecap="round" />
                <path d="M113 32 L140 85 L167 32" fill="none" stroke={midShade.detail} strokeWidth="1.4" />
              </>
            )}

            {types.midType === 'cummerbund' && (
              <>
                {/* Pleated Formal Satin Waist Sash (Covers trouser waistband cleanly) */}
                <rect
                  x="90"
                  y="174"
                  width="100"
                  height="26"
                  rx="2.5"
                  fill={fillFor('midLayer', midColor.hex)}
                  stroke={strokeFor('midLayer', midShade.stroke)}
                  strokeWidth={strokeWidthFor('midLayer')}
                />
                <rect
                  x="90"
                  y="174"
                  width="100"
                  height="26"
                  rx="2.5"
                  fill={`url(#${satinSheenId})`}
                  pointerEvents="none"
                />
                {/* Classic upward-facing horizontal cummerbund pleats */}
                {[180.5, 187, 193.5].map((py) => (
                  <line
                    key={`cb-${py}`}
                    x1="91.5"
                    y1={py}
                    x2="188.5"
                    y2={py}
                    stroke={midShade.stroke}
                    strokeWidth="1.05"
                  />
                ))}
              </>
            )}
          </g>
        )}

        {/* Base Top Collar Overlay (keeps Oxford / Polo / Dress Shirt / Tuxedo Shirt collars crisp above open Mid Layers!) */}
        {!isBaseStandalone &&
          !isMissing('top') &&
          (types.baseType === 'oxford' ||
            types.baseType === 'polo' ||
            types.baseType === 'dress-shirt' ||
            types.baseType === 'tuxedo-shirt') &&
          types.midType !== 'turtleneck' &&
          types.midType !== 'mock-neck' &&
          types.midType !== 'collared-knit' &&
          types.midType !== 'hoodie' && (
            <g onClick={() => onSelectSlot?.('top')} className={slotCursor}>
              {types.baseType === 'tuxedo-shirt' ? (
                <>
                  <path
                    d="M122 25 L125 38 L140 37 L155 38 L158 25 Q140 28 122 25 Z"
                    fill={fillFor('top', topColor.hex)}
                    stroke={topShade.stroke}
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M124 31 L117 40 L132 37 Z M156 31 L163 40 L148 37 Z"
                    fill={fillFor('top', topColor.hex)}
                    stroke={topShade.stroke}
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                  />
                </>
              ) : types.baseType === 'dress-shirt' ? (
                <path
                  d="M111 25 L121 43 L140 36.5 L159 43 L169 25 Q140 30 111 25 Z"
                  fill={fillFor('top', topColor.hex)}
                  stroke={topShade.stroke}
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
              ) : (
                <>
                  <path
                    d="M114 25 L125 46 L140 37 L155 46 L166 25 Q140 30 114 25 Z"
                    fill={fillFor('top', topColor.hex)}
                    stroke={topShade.stroke}
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                  />
                  {types.baseType === 'oxford' && (
                    <>
                      <circle cx="125" cy="42.5" r="1" fill={topShade.detail} />
                      <circle cx="155" cy="42.5" r="1" fill={topShade.detail} />
                    </>
                  )}
                </>
              )}
            </g>
          )}

        {/* Re-draw Tie Knot cleanly on top of collar join when Mid Layer leaves collar open */}
        {!isMissing('top') &&
          !isAccMissing('neckwear') &&
          (acc.neckwear.type === 'necktie' || acc.neckwear.type === 'knit-tie') &&
          types.midType !== 'turtleneck' &&
          types.midType !== 'mock-neck' &&
          types.midType !== 'hoodie' && (
            <g onClick={() => handleClickAccessory('neckwear')} className={accCursor}>
              <SvgTieKnotShape
                knot={acc.neckwear.knot}
                fill={neckFill}
                stroke={isAccActive('neckwear') ? '#1A1A19' : neckShade.stroke}
                detail={neckShade.detail}
                strokeWidth={isAccActive('neckwear') ? 1.8 : 1.05}
              />
            </g>
          )}

        {/* ============================================================
            4B. BOW TIE (Crisp Winged Butterfly Knot at Collar)
           ============================================================ */}
        {!isMissing('top') && !isAccMissing('neckwear') && acc.neckwear.type === 'bow-tie' && (
          <g onClick={() => handleClickAccessory('neckwear')} className={accCursor}>
            {/* Left & Right Wings */}
            <path
              d="M137 39 L125 34 Q122 36 122 41 Q122 46 125 48 L137 43 Z"
              fill={neckFill}
              stroke={isAccActive('neckwear') ? '#1A1A19' : neckShade.stroke}
              strokeWidth={isAccActive('neckwear') ? 1.8 : 1.05}
              strokeLinejoin="round"
            />
            <path
              d="M143 39 L155 34 Q158 36 158 41 Q158 46 155 48 L143 43 Z"
              fill={neckFill}
              stroke={isAccActive('neckwear') ? '#1A1A19' : neckShade.stroke}
              strokeWidth={isAccActive('neckwear') ? 1.8 : 1.05}
              strokeLinejoin="round"
            />
            {/* Center Knot Band */}
            <rect
              x="136.8"
              y="37.2"
              width="6.4"
              height="7.6"
              rx="1.6"
              fill={neckFill}
              stroke={isAccActive('neckwear') ? '#1A1A19' : neckShade.stroke}
              strokeWidth={isAccActive('neckwear') ? 1.8 : 1.05}
            />
          </g>
        )}

        {/* ============================================================
            5. OUTER LAYER (Blazer | Bomber | Denim Jacket | Overshirt | Overcoat)
           ============================================================ */}
        {hasOuter && (
          <g
            onClick={() => onSelectSlot?.('jacket')}
            className={`${slotCursor} transition-opacity`}
            filter={`url(#${shadowId})`}
          >
            {types.outerType === 'overshirt' && (
              <>
                <path d="M114 27 L73 39 Q60 44 55 60 L36 170 Q35 176 41 178 L62 180 Q68 180 70 173 L84 98 L83 185 Q83 192 90 192 L119 192 Q123 192 123 187 L121 56 L114 27 Z" fill={fillFor('jacket', jacketColor.hex)} stroke={strokeFor('jacket', jacketShade.stroke)} strokeWidth={strokeWidthFor('jacket')} strokeLinejoin="round" />
                <path d="M166 27 L207 39 Q220 44 225 60 L244 170 Q245 176 239 178 L218 180 Q212 180 210 173 L196 98 L197 185 Q197 192 190 192 L161 192 Q157 192 157 187 L159 56 L166 27 Z" fill={fillFor('jacket', jacketColor.hex)} stroke={strokeFor('jacket', jacketShade.stroke)} strokeWidth={strokeWidthFor('jacket')} strokeLinejoin="round" />
                <path d="M114 27 L102 47 L119 64 M166 27 L178 47 L161 64" fill={jacketShade.highlight} fillOpacity="0.28" stroke={jacketShade.detail} strokeWidth="1.15" strokeLinejoin="round" />
                <rect x="91" y="142" width="23" height="25" rx="2.5" fill="none" stroke={jacketShade.detail} strokeWidth="1.1" />
                <rect x="166" y="142" width="23" height="25" rx="2.5" fill="none" stroke={jacketShade.detail} strokeWidth="1.1" />
                <rect x="168" y="86" width="19" height="20" rx="2" fill="none" stroke={jacketShade.detail} strokeWidth="1" />
                <path d="M39 167 L68 170 M212 170 L241 167" stroke={jacketShade.detail} strokeWidth="1.1" />
                <circle cx="116" cy="94" r="1.7" fill={jacketShade.detail} />
                <circle cx="116" cy="123" r="1.7" fill={jacketShade.detail} />
                <circle cx="116" cy="152" r="1.7" fill={jacketShade.detail} />
              </>
            )}

            {types.outerType === 'blazer' && (
              <>
                <path d="M115 26 L71 37 Q58 41 54 57 L37 169 Q36 175 42 177 L62 179 Q68 179 70 172 L85 97 L85 184 Q86 193 97 193 L118 193 Q126 192 128 182 L125 118 L115 26 Z" fill={fillFor('jacket', jacketColor.hex)} stroke={strokeFor('jacket', jacketShade.stroke)} strokeWidth={strokeWidthFor('jacket')} strokeLinejoin="round" />
                <path d="M165 26 L209 37 Q222 41 226 57 L243 169 Q244 175 238 177 L218 179 Q212 179 210 172 L195 97 L195 184 Q194 193 183 193 L162 193 Q154 192 152 182 L155 118 L165 26 Z" fill={fillFor('jacket', jacketColor.hex)} stroke={strokeFor('jacket', jacketShade.stroke)} strokeWidth={strokeWidthFor('jacket')} strokeLinejoin="round" />
                <path d="M115 26 L101 52 L110 56 L101 66 L125 118" fill={jacketShade.highlight} fillOpacity="0.28" stroke={jacketShade.detail} strokeWidth="1.25" strokeLinejoin="round" />
                <path d="M165 26 L179 52 L170 56 L179 66 L155 118" fill={jacketShade.highlight} fillOpacity="0.28" stroke={jacketShade.detail} strokeWidth="1.25" strokeLinejoin="round" />
                <path d="M166 86 L186 83" stroke={jacketShade.detail} strokeWidth="1.6" strokeLinecap="round" />
                <path d="M91 148 L115 148 L114 155 L92 155 Z" fill="none" stroke={jacketShade.detail} strokeWidth="1.1" />
                <path d="M165 148 L189 148 L188 155 L166 155 Z" fill="none" stroke={jacketShade.detail} strokeWidth="1.1" />
                <circle cx="119" cy="126" r="2.2" fill={jacketShade.detail} />
                <circle cx="119" cy="152" r="2.2" fill={jacketShade.detail} />
              </>
            )}

            {types.outerType === 'suit-jacket' && (
              <>
                {/* Structured 2-Button Worsted Suit Jacket with crisp architectural shoulders */}
                <path d="M115 26 L69 36 Q57 40 53 56 L36 170 Q35 176 41 178 L61 180 Q67 180 69 173 L85 96 L84 188 Q85 196 95 196 L121 196 Q129 195 131 184 L127 118 L115 26 Z" fill={fillFor('jacket', jacketColor.hex)} stroke={strokeFor('jacket', jacketShade.stroke)} strokeWidth={strokeWidthFor('jacket')} strokeLinejoin="round" />
                <path d="M165 26 L211 36 Q223 40 227 56 L244 170 Q245 176 239 178 L219 180 Q213 180 211 173 L195 96 L196 188 Q195 196 185 196 L159 196 Q151 195 149 184 L153 118 L165 26 Z" fill={fillFor('jacket', jacketColor.hex)} stroke={strokeFor('jacket', jacketShade.stroke)} strokeWidth={strokeWidthFor('jacket')} strokeLinejoin="round" />
                {/* Sharp tailored notch lapels */}
                <path d="M115 26 L101 51 L111 55 L102 65 L127 118" fill={jacketShade.highlight} fillOpacity="0.26" stroke={jacketShade.detail} strokeWidth="1.25" strokeLinejoin="round" />
                <path d="M165 26 L179 51 L169 55 L178 65 L153 118" fill={jacketShade.highlight} fillOpacity="0.26" stroke={jacketShade.detail} strokeWidth="1.25" strokeLinejoin="round" />
                {/* Barchetta breast welt pocket + structured flap waist pockets */}
                <path d="M166 86 L186 83" stroke={jacketShade.detail} strokeWidth="1.6" strokeLinecap="round" />
                <path d="M90 150 L116 150 L115 157 L91 157 Z M164 150 L190 150 L189 157 L165 157 Z" fill="none" stroke={jacketShade.detail} strokeWidth="1.1" />
                {/* 2-button front (top fastened) + 3 sleeve cuff buttons */}
                <circle cx="122" cy="126" r="2.2" fill={jacketShade.detail} />
                <circle cx="122" cy="152" r="2.2" fill="none" stroke={jacketShade.detail} strokeWidth="1.2" />
                {[165, 169.5, 174].map((cy) => (
                  <g key={`sc-${cy}`}>
                    <circle cx="42" cy={cy} r="1" fill={jacketShade.detail} />
                    <circle cx="238" cy={cy} r="1" fill={jacketShade.detail} />
                  </g>
                ))}
              </>
            )}

            {types.outerType === 'tuxedo-jacket' && (
              <>
                {/* Formal Black-Tie Tuxedo Jacket with Satin Peak Lapels & Jetted Besom Pockets */}
                <path d="M115 26 L69 36 Q57 40 53 56 L36 170 Q35 176 41 178 L61 180 Q67 180 69 173 L85 96 L84 188 Q85 196 95 196 L121 196 Q129 195 131 184 L128 122 L115 26 Z" fill={fillFor('jacket', jacketColor.hex)} stroke={strokeFor('jacket', jacketShade.stroke)} strokeWidth={strokeWidthFor('jacket')} strokeLinejoin="round" />
                <path d="M165 26 L211 36 Q223 40 227 56 L244 170 Q245 176 239 178 L219 180 Q213 180 211 173 L195 96 L196 188 Q195 196 185 196 L159 196 Q151 195 149 184 L152 122 L165 26 Z" fill={fillFor('jacket', jacketColor.hex)} stroke={strokeFor('jacket', jacketShade.stroke)} strokeWidth={strokeWidthFor('jacket')} strokeLinejoin="round" />
                {/* Glossy Satin Peak Lapels (distinct upward-pointing formal peaks with satin sheen!) */}
                <path
                  d="M115 26 L104 49 L95 45 L103 65 L128 122 L120 42 Z"
                  fill={jacketColor.hex}
                  stroke={jacketShade.stroke}
                  strokeWidth="1.25"
                  strokeLinejoin="round"
                />
                <path
                  d="M115 26 L104 49 L95 45 L103 65 L128 122 L120 42 Z"
                  fill={`url(#${satinSheenId})`}
                  pointerEvents="none"
                />
                <path
                  d="M165 26 L176 49 L185 45 L177 65 L152 122 L160 42 Z"
                  fill={jacketColor.hex}
                  stroke={jacketShade.stroke}
                  strokeWidth="1.25"
                  strokeLinejoin="round"
                />
                <path
                  d="M165 26 L176 49 L185 45 L177 65 L152 122 L160 42 Z"
                  fill={`url(#${satinSheenId})`}
                  pointerEvents="none"
                />
                {/* Barchetta breast welt pocket + flapless satin-trimmed jetted pockets */}
                <path d="M166 86 L186 83" stroke={jacketShade.stroke} strokeWidth="1.8" strokeLinecap="round" />
                <line x1="91" y1="152" x2="115" y2="152" stroke={jacketShade.stroke} strokeWidth="2.1" strokeLinecap="round" />
                <line x1="165" y1="152" x2="189" y2="152" stroke={jacketShade.stroke} strokeWidth="2.1" strokeLinecap="round" />
                {/* Single Satin-Covered Button */}
                <circle cx="123" cy="126" r="2.6" fill={jacketColor.hex} stroke={jacketShade.stroke} strokeWidth="1.15" />
                <circle cx="123" cy="126" r="2.2" fill={`url(#${satinSheenId})`} />
              </>
            )}

            {types.outerType === 'double-breasted' && (
              <>
                {/* Commanding Double-Breasted Jacket with Overlapping Front & 6x2 Buttons */}
                <path
                  d="M115 26 L69 36 Q57 40 53 56 L36 170 Q35 176 41 178 L61 180 Q67 180 69 173 L85 96 L84 188 Q85 196 95 196 L154 196 Q158 195 158 189 L158 106 L140 100 L115 26 Z"
                  fill={fillFor('jacket', jacketColor.hex)}
                  stroke={strokeFor('jacket', jacketShade.stroke)}
                  strokeWidth={strokeWidthFor('jacket')}
                  strokeLinejoin="round"
                />
                <path
                  d="M165 26 L211 36 Q223 40 227 56 L244 170 Q245 176 239 178 L219 180 Q213 180 211 173 L195 96 L196 188 Q195 196 185 196 L158 196 L158 106 L140 100 L165 26 Z"
                  fill={fillFor('jacket', jacketColor.hex)}
                  stroke={strokeFor('jacket', jacketShade.stroke)}
                  strokeWidth={strokeWidthFor('jacket')}
                  strokeLinejoin="round"
                />
                {/* Wide Peak Lapels */}
                <path d="M115 26 L101 51 L93 47 L102 69 L155 112" fill={jacketShade.highlight} fillOpacity="0.28" stroke={jacketShade.detail} strokeWidth="1.25" strokeLinejoin="round" />
                <path d="M165 26 L179 51 L187 47 L178 69 L140 102" fill={jacketShade.highlight} fillOpacity="0.28" stroke={jacketShade.detail} strokeWidth="1.25" strokeLinejoin="round" />
                {/* Breast welt + waist flaps */}
                <path d="M166 86 L186 83" stroke={jacketShade.detail} strokeWidth="1.6" strokeLinecap="round" />
                <path d="M90 152 L114 152 L113 159 L91 159 Z M166 152 L190 152 L189 159 L167 159 Z" fill="none" stroke={jacketShade.detail} strokeWidth="1.1" />
                {/* Classic 6x2 Double-Breasted Button Matrix */}
                {[
                  [123, 114],
                  [157, 114],
                  [125, 138],
                  [155, 138],
                  [125, 162],
                  [155, 162],
                ].map(([bx, by], idx) => (
                  <circle key={`db-${idx}`} cx={bx} cy={by} r="2.25" fill={jacketShade.detail} />
                ))}
              </>
            )}

            {types.outerType === 'bomber' && (
              <>
                <path d="M114 31 L74 41 Q59 46 54 62 L37 166 Q36 173 43 175 L64 176 Q70 176 72 169 L84 99 L83 180 Q83 187 90 187 L122 187 L122 50 L114 31 Z" fill={fillFor('jacket', jacketColor.hex)} stroke={strokeFor('jacket', jacketShade.stroke)} strokeWidth={strokeWidthFor('jacket')} strokeLinejoin="round" />
                <path d="M166 31 L206 41 Q221 46 226 62 L243 166 Q244 173 237 175 L216 176 Q210 176 208 169 L196 99 L197 180 Q197 187 190 187 L158 187 L158 50 L166 31 Z" fill={fillFor('jacket', jacketColor.hex)} stroke={strokeFor('jacket', jacketShade.stroke)} strokeWidth={strokeWidthFor('jacket')} strokeLinejoin="round" />
                <path d="M114 31 Q117 44 122 50 M166 31 Q163 44 158 50" fill="none" stroke={jacketShade.detail} strokeWidth="3.2" strokeLinecap="round" />
                <line x1="121" y1="52" x2="121" y2="185" stroke="#B5BAC0" strokeWidth="1.5" strokeDasharray="2.2 1.8" />
                <line x1="159" y1="52" x2="159" y2="185" stroke="#B5BAC0" strokeWidth="1.5" strokeDasharray="2.2 1.8" />
                <path d="M84 174 L121 174 M159 174 L196 174" stroke={jacketShade.detail} strokeWidth="1.3" />
                {[90, 98, 106, 114, 166, 174, 182, 190].map((rx) => (
                  <line key={rx} x1={rx} y1="175" x2={rx} y2="186" stroke={jacketShade.detail} strokeWidth="0.7" />
                ))}
                <path d="M39 163 L69 166 M211 166 L241 163" stroke={jacketShade.detail} strokeWidth="1.4" />
                <path d="M93 138 L108 156 M187 138 L172 156" stroke={jacketShade.detail} strokeWidth="1.7" strokeLinecap="round" />
              </>
            )}

            {types.outerType === 'denim-jacket' && (
              <>
                <path d="M114 27 L73 39 Q60 44 55 60 L37 168 Q36 174 42 176 L62 178 Q68 178 70 171 L84 98 L84 182 Q84 187 90 187 L122 187 L122 52 L114 27 Z" fill={fillFor('jacket', jacketColor.hex)} stroke={strokeFor('jacket', jacketShade.stroke)} strokeWidth={strokeWidthFor('jacket')} strokeLinejoin="round" />
                <path d="M166 27 L207 39 Q220 44 225 60 L243 168 Q244 174 238 176 L218 178 Q212 178 210 171 L196 98 L196 182 Q196 187 190 187 L158 187 L158 52 L166 27 Z" fill={fillFor('jacket', jacketColor.hex)} stroke={strokeFor('jacket', jacketShade.stroke)} strokeWidth={strokeWidthFor('jacket')} strokeLinejoin="round" />
                <path d="M114 27 L100 47 L120 60 M166 27 L180 47 L160 60" fill={jacketShade.highlight} fillOpacity="0.26" stroke={jacketShade.detail} strokeWidth="1.2" strokeLinejoin="round" />
                <path d="M90 79 L112 79 L111 102 L91 102 Z M90 80 L101 89 L112 80" fill="none" stroke={jacketShade.detail} strokeWidth="1.15" />
                <path d="M168 79 L190 79 L189 102 L169 102 Z M168 80 L179 89 L190 80" fill="none" stroke={jacketShade.detail} strokeWidth="1.15" />
                <path d="M93 102 L98 177 M111 102 L109 177 M169 102 L171 177 M187 102 L182 177" stroke={jacketShade.detail} strokeWidth="1" strokeDasharray="3 1.5" />
                <path d="M84 177 L122 177 M158 177 L196 177" stroke={jacketShade.detail} strokeWidth="1.2" />
                {[78, 108, 138, 168].map((by) => (
                  <circle key={by} cx="116" cy={by} r="1.9" fill="#C4A362" stroke={jacketShade.stroke} strokeWidth="0.6" />
                ))}
              </>
            )}

            {types.outerType === 'overcoat' && (
              <>
                <path d="M115 25 L70 37 Q56 42 51 59 L34 174 Q33 180 39 182 L60 184 Q66 184 68 177 L82 100 L78 265 Q78 271 85 271 L118 271 Q122 271 122 266 L122 114 L115 25 Z" fill={fillFor('jacket', jacketColor.hex)} stroke={strokeFor('jacket', jacketShade.stroke)} strokeWidth={strokeWidthFor('jacket')} strokeLinejoin="round" />
                <path d="M165 25 L210 37 Q224 42 229 59 L246 174 Q247 180 241 182 L220 184 Q214 184 212 177 L198 100 L202 265 Q202 271 195 271 L162 271 Q158 271 158 266 L158 114 L165 25 Z" fill={fillFor('jacket', jacketColor.hex)} stroke={strokeFor('jacket', jacketShade.stroke)} strokeWidth={strokeWidthFor('jacket')} strokeLinejoin="round" />
                <path d="M115 25 L96 54 L106 59 L95 72 L122 122" fill={jacketShade.highlight} fillOpacity="0.28" stroke={jacketShade.detail} strokeWidth="1.3" strokeLinejoin="round" />
                <path d="M165 25 L184 54 L174 59 L185 72 L158 122" fill={jacketShade.highlight} fillOpacity="0.28" stroke={jacketShade.detail} strokeWidth="1.3" strokeLinejoin="round" />
                <path d="M87 166 L108 186 M193 166 L172 186" stroke={jacketShade.detail} strokeWidth="1.7" strokeLinecap="round" />
                <circle cx="115" cy="134" r="2.3" fill={jacketShade.detail} />
                <circle cx="115" cy="166" r="2.3" fill={jacketShade.detail} />
                <circle cx="115" cy="198" r="2.3" fill={jacketShade.detail} />
              </>
            )}
          </g>
        )}

        {/* ============================================================
            5B. POCKET SQUARE (Peeking from Blazer Left Chest Welt Pocket)
           ============================================================ */}
        {isAccMissing('pocketSquare') && isTailoredJacket(types.outerType) && (
          <g className="pointer-events-none">
            <path
              d="M167.5 85.4 L171.5 72.5 L176.8 78.4 L181.2 71.5 L185.2 82.8 Z"
              fill={missingFill}
              stroke={missingStroke}
              strokeWidth="1.4"
              strokeDasharray="3 2"
              strokeLinejoin="round"
            />
            <circle cx="176.5" cy="74" r="9" fill="#FFFFFF" stroke="#B5B1A6" strokeWidth="1.15" />
            <text
              x="176.5"
              y="77.8"
              textAnchor="middle"
              className="fill-[#5E5C56] font-mono text-[11px] font-semibold"
            >
              ?
            </text>
          </g>
        )}
        {hasPocketSquare && !isAccMissing('pocketSquare') && (
          <g
            onClick={() => handleClickAccessory('pocketSquare')}
            className={`${accCursor} transition-opacity`}
          >
            {/* Double-Peak Tailored Fold */}
            <path
              d="M167.5 85.4 L171.5 74.5 L176.8 79.4 L181.2 72.8 L185.2 82.8 Z"
              fill={psFill}
              stroke={
                isAccActive('pocketSquare')
                  ? '#1A1A19'
                  : acc.pocketSquare.pattern === 'bordered'
                  ? psPatColor.hex
                  : psShade.stroke
              }
              strokeWidth={
                isAccActive('pocketSquare')
                  ? 1.9
                  : acc.pocketSquare.pattern === 'bordered'
                  ? 1.7
                  : 1.05
              }
              strokeLinejoin="round"
            />
            {/* Re-draw crisp blazer chest welt lip over base of pocket square */}
            <path
              d="M166 86 L186 83"
              stroke={jacketShade.stroke}
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </g>
        )}

        {/* ============================================================
            5C. SCARF (Draped Warm Neck Wrap Over Collar / Framing Outerwear)
           ============================================================ */}
        {acc.neckwear.type === 'scarf' && !isAccMissing('neckwear') && (
          <g
            onClick={() => handleClickAccessory('neckwear')}
            className={`${accCursor} transition-opacity`}
            filter={`url(#${shadowId})`}
          >
            {/* Right Hanging Tail */}
            <path
              d="M142 46 L159 46 L160 154 L144 154 Z"
              fill={neckFill}
              stroke={isAccActive('neckwear') ? '#1A1A19' : neckShade.stroke}
              strokeWidth={isAccActive('neckwear') ? 1.9 : 1.1}
              strokeLinejoin="round"
            />
            {/* Left Hanging Tail (overlapping softly) */}
            <path
              d="M122 44 L141 44 L139 144 L121 144 Z"
              fill={neckFill}
              stroke={isAccActive('neckwear') ? '#1A1A19' : neckShade.stroke}
              strokeWidth={isAccActive('neckwear') ? 1.9 : 1.1}
              strokeLinejoin="round"
            />
            {/* Draped Neck Loop Wrap */}
            <path
              d="M115 27 Q140 36 165 27 Q171 39 162 52 Q140 60 118 52 Q109 39 115 27 Z"
              fill={neckFill}
              stroke={isAccActive('neckwear') ? '#1A1A19' : neckShade.stroke}
              strokeWidth={isAccActive('neckwear') ? 1.9 : 1.15}
              strokeLinejoin="round"
            />
            {/* Subtle fold & fringe ticks */}
            <path
              d="M119 42 Q140 49 161 42"
              fill="none"
              stroke={neckShade.detail}
              strokeWidth="1"
            />
            {[123, 127, 131, 135, 138].map((fx) => (
              <line key={`l-${fx}`} x1={fx} y1="144" x2={fx} y2="151" stroke={neckColor.hex} strokeWidth="1.2" strokeLinecap="round" />
            ))}
            {[146, 150, 154, 158].map((fx) => (
              <line key={`r-${fx}`} x1={fx} y1="154" x2={fx} y2="161" stroke={neckColor.hex} strokeWidth="1.2" strokeLinecap="round" />
            ))}
          </g>
        )}
        </g>

        {/* ============================================================
            MANNEQUIN HEAD, EYES, FACIAL HAIR & HAIR SILHOUETTE
            Scaled +18% to a fuller, natural anatomical proportion: 52px head width
            × 67.5px crown-to-chin height with 28px proportional neck.
           ============================================================ */}
        {showMannequin && skinMeta && (
          <g data-mannequin-part="head" className="pointer-events-none">
            {/* Proportional Minimalist Ears (brow-to-nose vertical span) */}
            <ellipse
              cx="113.2"
              cy="-20"
              rx="3.6"
              ry="7.4"
              fill={skinMeta.hex}
              stroke={skinMeta.strokeHex}
              strokeWidth="1.1"
            />
            <ellipse
              cx="166.8"
              cy="-20"
              rx="3.6"
              ry="7.4"
              fill={skinMeta.hex}
              stroke={skinMeta.strokeHex}
              strokeWidth="1.1"
            />
            {/* Balanced Sculptural Head & Jawline Silhouette (52px wide x 67.5px tall) */}
            <path
              d="M114 -31.5 C114 -48.5, 125.2 -57, 140 -57 C154.8 -57, 166 -48.5, 166 -31.5 L165 -12.5 C164.2 -0.2, 155.6 7.4, 145.6 10.2 Q140 11.8 134.4 10.2 C124.4 7.4, 115.8 -0.2, 115 -12.5 Z"
              fill={skinMeta.hex}
              stroke={skinMeta.strokeHex}
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            {/* Subtle Editorial Studio Cheek / Jaw Plane Shading */}
            <path
              d="M156 -46.2 C162.2 -41.5, 165 -33.8, 164.6 -21 L163.6 -12.5 C162.7 -1.2, 154.6 6.2, 145.2 8.9 Q142.4 9.8 139.8 10.1 C148.8 6, 156 -2, 157.2 -14.8 C158.2 -27, 158 -38.8, 156 -46.2 Z"
              fill={skinMeta.shadowHex}
              opacity="0.3"
            />
            {/* Subtle Minimalist Nose & Mouth Shadow Cues */}
            <path
              d="M140 -21.8 L140 -13.6 Q138.3 -12.2 136.9 -12.6 M140 -13.6 Q141.7 -12.2 143.1 -12.6"
              fill="none"
              stroke={skinMeta.shadowHex}
              strokeWidth="0.95"
              strokeLinecap="round"
              opacity="0.46"
            />
            <path
              d="M133.9 -1.8 Q140 0.0 146.1 -1.8"
              fill="none"
              stroke={skinMeta.strokeHex}
              strokeWidth="0.95"
              strokeLinecap="round"
              opacity="0.42"
            />
            {/* Minimalist Editorial Eyes tinted with active Eye Color (mid-head y = -24.5) */}
            {eyeMeta && (
              <g data-mannequin-part="eyes" data-eye-color={eyeMeta.id}>
                {/* Refined Brow Arcs */}
                <path
                  d="M122.3 -30.5 Q128.6 -32.8 134.8 -31.0 M145.2 -31.0 Q151.4 -32.8 157.7 -30.5"
                  fill="none"
                  stroke={hairMeta?.hex ?? skinMeta.strokeHex}
                  strokeWidth="1.45"
                  strokeLinecap="round"
                  opacity="0.64"
                />
                {/* Left Eye (cx = 128.6, cy = -24.5) */}
                <path
                  d="M123.7 -24.5 Q128.6 -27.7 133.5 -24.5 Q128.6 -21.6 123.7 -24.5 Z"
                  fill="#FAF9F5"
                  fillOpacity="0.93"
                  stroke={skinMeta.strokeHex}
                  strokeWidth="0.55"
                />
                <circle
                  cx="128.6"
                  cy="-24.5"
                  r="2.65"
                  fill={eyeMeta.hex}
                  stroke={eyeMeta.ringHex}
                  strokeWidth="0.5"
                />
                <circle cx="129.3" cy="-23.7" r="0.82" fill={eyeMeta.fleckHex} opacity="0.72" />
                <circle cx="128.6" cy="-24.5" r="1.15" fill="#181716" />
                <circle cx="127.7" cy="-25.3" r="0.54" fill="#FFFFFF" opacity="0.95" />
                <path
                  d="M123.2 -24.7 Q128.6 -28.2 134.0 -24.7"
                  fill="none"
                  stroke={skinMeta.strokeHex}
                  strokeWidth="1.0"
                  strokeLinecap="round"
                />
                {/* Right Eye (cx = 151.4, cy = -24.5) */}
                <path
                  d="M146.5 -24.5 Q151.4 -27.7 156.3 -24.5 Q151.4 -21.6 146.5 -24.5 Z"
                  fill="#FAF9F5"
                  fillOpacity="0.93"
                  stroke={skinMeta.strokeHex}
                  strokeWidth="0.55"
                />
                <circle
                  cx="151.4"
                  cy="-24.5"
                  r="2.65"
                  fill={eyeMeta.hex}
                  stroke={eyeMeta.ringHex}
                  strokeWidth="0.5"
                />
                <circle cx="152.1" cy="-23.7" r="0.82" fill={eyeMeta.fleckHex} opacity="0.72" />
                <circle cx="151.4" cy="-24.5" r="1.15" fill="#181716" />
                <circle cx="150.5" cy="-25.3" r="0.54" fill="#FFFFFF" opacity="0.95" />
                <path
                  d="M146.0 -24.7 Q151.4 -28.2 156.8 -24.7"
                  fill="none"
                  stroke={skinMeta.strokeHex}
                  strokeWidth="1.0"
                  strokeLinecap="round"
                />
              </g>
            )}

            {/* Facial Hair Overlays (Scaled smoothly to 52px head & auto-tinted to Hair Color) */}
            {facialHairStyle !== 'clean-shaven' && (
              <g data-mannequin-part="facial-hair" data-facial-hair={facialHairStyle}>
                {facialHairStyle === 'light-stubble' && (
                  <>
                    {/* Soft semi-transparent lower-face stubble contour + stippled texture */}
                    <path
                      d="M115.4 -19.2 Q120 -9.5 130 -8.2 L150 -8.2 Q160 -9.5 164.6 -19.2 L164.7 -12 C163.9 -0.4, 155.4 7.1, 145.4 9.8 Q140 11.4 134.6 9.8 C124.6 7.1, 116.1 -0.4, 115.3 -12 Z"
                      fill={`url(#${stubblePatId})`}
                    />
                    {/* Subtle mouth cutout to keep lips crisp */}
                    <ellipse cx="140" cy="-1.9" rx="6.1" ry="1.7" fill={skinMeta.hex} fillOpacity="0.65" />
                  </>
                )}

                {facialHairStyle === 'mustache' && (
                  <path
                    d="M128.6 -4.0 Q134.3 -8.2 140 -6.2 Q145.7 -8.2 151.4 -4.0 Q152.3 -1.9 149.9 -1.3 Q144.9 -3.3 140 -2.8 Q135.1 -3.3 130.1 -1.3 Q127.7 -1.9 128.6 -4.0 Z"
                    fill={facialHairFill}
                    stroke={facialHairStroke}
                    strokeWidth="0.8"
                    strokeLinejoin="round"
                  />
                )}

                {facialHairStyle === 'goatee' && (
                  <>
                    {/* Mustache + Vertical Connectors + Contoured Chin Beard */}
                    <path
                      d="M129.1 -4.2 Q134.3 -8.0 140 -6.1 Q145.7 -8.0 150.9 -4.2 L152.1 1.4 Q151.8 7.6 146.6 11.0 Q140 13.4 133.4 11.0 Q128.2 7.6 127.9 1.4 Z"
                      fill={facialHairFill}
                      stroke={facialHairStroke}
                      strokeWidth="0.9"
                      strokeLinejoin="round"
                    />
                    {/* Clean framed lip opening */}
                    <path
                      d="M133.0 -2.8 Q140 -3.9 147.0 -2.8 Q147.7 0.2 145.9 1.4 Q140 2.4 134.1 1.4 Q132.3 0.2 133.0 -2.8 Z"
                      fill={skinMeta.hex}
                    />
                    <path
                      d="M134.5 -1.6 Q140 -0.2 145.5 -1.6"
                      fill="none"
                      stroke={skinMeta.strokeHex}
                      strokeWidth="0.9"
                      strokeLinecap="round"
                      opacity="0.55"
                    />
                  </>
                )}

                {facialHairStyle === 'short-boxed-beard' && (
                  <>
                    {/* Neat contoured short boxed beard hugging jawline tightly */}
                    <path
                      d="M114.5 -24.2 L117.4 -24.2 L119.2 -14.6 Q123.0 -9.4 130.8 -8.1 Q135.2 -8.3 140 -6.8 Q144.8 -8.3 149.2 -8.1 Q157.0 -9.4 160.8 -14.6 L162.6 -24.2 L165.5 -24.2 L165.2 -11.2 C164.5 1.0, 155.8 8.6, 145.7 11.2 Q140 12.9 134.3 11.2 C124.2 8.6, 115.5 1.0, 114.8 -11.2 Z"
                      fill={facialHairFill}
                      stroke={facialHairStroke}
                      strokeWidth="0.95"
                      strokeLinejoin="round"
                    />
                    {/* Clean mouth window */}
                    <path
                      d="M133.1 -2.8 Q140 -3.9 146.9 -2.8 Q147.6 0.0 145.9 1.2 Q140 2.2 134.1 1.2 Q132.4 0.0 133.1 -2.8 Z"
                      fill={skinMeta.hex}
                    />
                    <path
                      d="M134.5 -1.6 Q140 -0.2 145.5 -1.6"
                      fill="none"
                      stroke={skinMeta.strokeHex}
                      strokeWidth="0.9"
                      strokeLinecap="round"
                      opacity="0.55"
                    />
                    {/* Subtle jaw-edge trim sheen */}
                    <path
                      d="M121 2.0 Q130.5 8.8 140 9.7"
                      fill="none"
                      stroke={facialHairHighlight}
                      strokeWidth="1.05"
                      strokeLinecap="round"
                      opacity="0.4"
                    />
                  </>
                )}

                {facialHairStyle === 'full-beard' && (
                  <>
                    {/* Fuller structured lower-face beard extending smoothly past chin */}
                    <path
                      d="M113.8 -24.2 L117.4 -24.2 L119.2 -15.8 Q123.5 -10.6 131.2 -8.8 Q135.5 -8.9 140 -7.2 Q144.5 -8.9 148.8 -8.8 Q156.5 -10.6 160.8 -15.8 L162.6 -24.2 L166.2 -24.2 L166.9 -10.0 C167.3 2.8, 159.1 12.5, 147.3 16.2 Q140 18.5 132.7 16.2 C120.9 12.5, 112.7 2.8, 113.1 -10.0 Z"
                      fill={facialHairFill}
                      stroke={facialHairStroke}
                      strokeWidth="1.05"
                      strokeLinejoin="round"
                    />
                    {/* Clean framed mouth window */}
                    <path
                      d="M133.3 -2.6 Q140 -3.6 146.7 -2.6 Q147.4 -0.1 145.7 1.0 Q140 1.9 134.3 1.0 Q132.6 -0.1 133.3 -2.6 Z"
                      fill={skinMeta.hex}
                    />
                    <path
                      d="M134.7 -1.5 Q140 -0.3 145.3 -1.5"
                      fill="none"
                      stroke={skinMeta.strokeHex}
                      strokeWidth="0.9"
                      strokeLinecap="round"
                      opacity="0.55"
                    />
                    {/* Subtle directional texture sheen */}
                    <path
                      d="M120.5 4.0 Q130 12.2 140 13.7 M148.8 12.2 Q156 9.4 159.8 4.0"
                      fill="none"
                      stroke={facialHairHighlight}
                      strokeWidth="1.15"
                      strokeLinecap="round"
                      opacity="0.42"
                    />
                  </>
                )}
              </g>
            )}

            {/* Geometric Editorial Hair Silhouette (omitted for Bald / Minimal) */}
            {hairMeta && hairMeta.hex ? (
              <g data-mannequin-part="hair">
                <path
                  d="M113.0 -25.0 C111.2 -36.4, 113.8 -51.6, 125.6 -58.0 C134.1 -62.2, 148.5 -62.5, 157.0 -56.8 C166.4 -50.4, 168.8 -36.4, 167.0 -25.0 L164.1 -25.8 C163.4 -34.5, 161.3 -39.9, 157.3 -42.7 C150.9 -41.1, 138.4 -40.4, 127.3 -43.4 C122.1 -40.6, 117.6 -35.4, 115.9 -25.8 Z"
                  fill={hairMeta.hex}
                  stroke={hairMeta.strokeHex ?? hairMeta.hex}
                  strokeWidth="1.1"
                  strokeLinejoin="round"
                />
                {hairMeta.highlightHex && (
                  <path
                    d="M125.8 -54.2 Q140 -58.4 153.9 -53.6"
                    fill="none"
                    stroke={hairMeta.highlightHex}
                    strokeWidth="1.55"
                    strokeLinecap="round"
                    opacity="0.55"
                  />
                )}
              </g>
            ) : (
              <path
                d="M126.4 -50.1 Q137.0 -54.0 148.5 -50.7"
                fill="none"
                stroke={skinMeta.highlightHex}
                strokeWidth="1.6"
                strokeLinecap="round"
                opacity="0.6"
              />
            )}
          </g>
        )}

        {/* ============================================================
            0B. EYEWEAR (Aligned to 52px Mannequin face at y = -24.2, or Flat-Lay Top)
           ============================================================ */}
        {hasEyewear && !isAccMissing('eyewear') && (
          <g
            data-eyewear-placement={showMannequin ? 'mannequin-face' : 'flat-lay-top'}
            transform={
              showMannequin
                ? 'translate(140, -24.2) scale(1.46)'
                : hasHat
                ? 'translate(140, -3) scale(1.38)'
                : 'translate(140, 2) scale(1.48)'
            }
            onClick={() => handleClickAccessory('eyewear')}
            className={`${accCursor} transition-opacity`}
            filter={!showMannequin ? `url(#${shadowId})` : undefined}
          >
            <SvgEyewearGraphic
              style={acc.eyewear.style}
              lensMode={acc.eyewear.lensMode}
              frameFinish={acc.eyewear.frameFinish}
              polarized={acc.eyewear.polarized}
              lensTint={acc.eyewear.lensTint}
              lensGradId={lensGradId}
              tortoisePatId={tortoisePatId}
              active={isAccActive('eyewear')}
            />
          </g>
        )}

        {/* Missing Headwear Placeholder for Quiz Complete-the-Fit */}
        {isAccMissing('headwear') && (
          <g
            transform={hatTransform}
            className="pointer-events-none"
          >
            <rect
              x="104"
              y="-46"
              width="72"
              height="38"
              rx="14"
              fill={missingFill}
              stroke={missingStroke}
              strokeWidth="1.5"
              strokeDasharray="5 3.5"
            />
            <circle cx="140" cy="-27" r="11" fill="#FFFFFF" stroke="#B5B1A6" strokeWidth="1.2" />
            <text
              x="140"
              y="-22.5"
              textAnchor="middle"
              className="fill-[#5E5C56] font-mono text-[13px] font-semibold"
            >
              ?
            </text>
          </g>
        )}

        {/* ============================================================
            0. HEADWEAR / HATS (6 Menswear Silhouettes — Sits Naturally on Mannequin Head)
           ============================================================ */}
        {hasHat && !isAccMissing('headwear') && (
          <g
            transform={hatTransform}
            onClick={() => handleClickAccessory('headwear')}
            className={`${accCursor} transition-opacity`}
            filter={`url(#${shadowId})`}
          >
            {acc.headwear.type === 'baseball-cap' && (
              <>
                {/* 6-Panel Crown Dome */}
                <path
                  d="M111 -17 Q112 -43 140 -44 Q168 -43 169 -17 Z"
                  fill={hatColor.hex}
                  stroke={isAccActive('headwear') ? '#1A1A19' : hatShade.stroke}
                  strokeWidth={isAccActive('headwear') ? 2 : 1.25}
                  strokeLinejoin="round"
                />
                {/* Crown Squatchee Button & Panel Seams */}
                <circle cx="140" cy="-44.5" r="2.2" fill={hatColor.hex} stroke={hatShade.stroke} strokeWidth="0.9" />
                <path d="M140 -43 L140 -17 M125 -40 Q123 -28 122 -17 M155 -40 Q157 -28 158 -17" fill="none" stroke={hatShade.detail} strokeWidth="0.95" />
                {/* Curved Visor Bill */}
                <path
                  d="M104 -18 Q140 -11 176 -18 Q166 -4.5 140 -4 Q114 -4.5 104 -18 Z"
                  fill={hatColor.hex}
                  stroke={isAccActive('headwear') ? '#1A1A19' : hatShade.stroke}
                  strokeWidth={isAccActive('headwear') ? 2 : 1.25}
                  strokeLinejoin="round"
                />
                <path d="M111 -13 Q140 -7 169 -13" fill="none" stroke={hatShade.detail} strokeWidth="0.9" strokeDasharray="2.5 1.5" />
              </>
            )}

            {acc.headwear.type === 'beanie' && (
              <>
                {/* Ribbed Watch-Cap Dome */}
                <path
                  d="M114 -16 Q114 -45 140 -47 Q166 -45 166 -16 Z"
                  fill={hatColor.hex}
                  stroke={isAccActive('headwear') ? '#1A1A19' : hatShade.stroke}
                  strokeWidth={isAccActive('headwear') ? 2 : 1.25}
                  strokeLinejoin="round"
                />
                {[122, 128, 134, 140, 146, 152, 158].map((rx) => (
                  <path
                    key={`bn-${rx}`}
                    d={`M${rx} -43 Q${rx + (rx < 140 ? -1.5 : rx > 140 ? 1.5 : 0)} -31 ${rx} -20`}
                    fill="none"
                    stroke={hatShade.detail}
                    strokeWidth="0.85"
                    strokeOpacity="0.65"
                  />
                ))}
                {/* Folded Ribbed Cuff Band */}
                <rect
                  x="110.5"
                  y="-22.5"
                  width="59"
                  height="13"
                  rx="5"
                  fill={hatColor.hex}
                  stroke={isAccActive('headwear') ? '#1A1A19' : hatShade.stroke}
                  strokeWidth={isAccActive('headwear') ? 2 : 1.25}
                />
                {[118, 124, 130, 136, 142, 148, 154, 160].map((rx) => (
                  <line key={`bnc-${rx}`} x1={rx} y1="-21.5" x2={rx} y2="-10.5" stroke={hatShade.detail} strokeWidth="0.85" strokeOpacity="0.7" />
                ))}
                {/* Minimal woven cuff tag */}
                <rect x="148" y="-18.5" width="9" height="5" rx="1" fill={hatShade.highlight} fillOpacity="0.35" stroke={hatShade.detail} strokeWidth="0.7" />
              </>
            )}

            {acc.headwear.type === 'flat-cap' && (
              <>
                {/* Structured Sloped Ivy / Newsboy Crown */}
                <path
                  d="M107 -16 Q110 -35 140 -37 Q170 -35 173 -16 Q168 -10 140 -9 Q112 -10 107 -16 Z"
                  fill={hatColor.hex}
                  stroke={isAccActive('headwear') ? '#1A1A19' : hatShade.stroke}
                  strokeWidth={isAccActive('headwear') ? 2 : 1.25}
                  strokeLinejoin="round"
                />
                {/* Tucked Curved Visor Peak */}
                <path
                  d="M111 -13 Q140 -4.5 169 -13 Q158 -7.5 140 -6.5 Q122 -7.5 111 -13 Z"
                  fill={hatShade.shadow}
                  stroke={hatShade.stroke}
                  strokeWidth="1.1"
                />
                {/* Paneled Crown Seams & Top Button */}
                <path d="M140 -36 L140 -12 M122 -33 Q120 -23 119 -13 M158 -33 Q160 -23 161 -13" fill="none" stroke={hatShade.detail} strokeWidth="0.9" />
                <circle cx="140" cy="-36.5" r="1.9" fill={hatColor.hex} stroke={hatShade.stroke} strokeWidth="0.8" />
              </>
            )}

            {acc.headwear.type === 'fedora' && (
              <>
                {/* Wide Swept Felt Brim */}
                <path
                  d="M92 -16 Q116 -21 140 -19 Q164 -21 188 -16 Q166 -7.5 140 -7.5 Q114 -7.5 92 -16 Z"
                  fill={hatColor.hex}
                  stroke={isAccActive('headwear') ? '#1A1A19' : hatShade.stroke}
                  strokeWidth={isAccActive('headwear') ? 2 : 1.25}
                  strokeLinejoin="round"
                />
                {/* Pinched Teardrop Felt Crown */}
                <path
                  d="M116 -17 L121 -43 Q131 -47.5 140 -43 Q149 -47.5 159 -43 L164 -17 Q140 -13.5 116 -17 Z"
                  fill={hatColor.hex}
                  stroke={isAccActive('headwear') ? '#1A1A19' : hatShade.stroke}
                  strokeWidth={isAccActive('headwear') ? 2 : 1.25}
                  strokeLinejoin="round"
                />
                {/* Crown Pinch Crease Shadows */}
                <path d="M126 -38 Q130 -31 128 -24 M154 -38 Q150 -31 152 -24" fill="none" stroke={hatShade.detail} strokeWidth="1.15" strokeLinecap="round" />
                {/* Contrasting Grosgrain Ribbon Hatband */}
                <path
                  d="M116.5 -22.5 Q140 -19 163.5 -22.5 L164 -17 Q140 -13.5 116 -17 Z"
                  fill={hatColor.value <= 24 ? '#35373C' : '#1E1E20'}
                  fillOpacity="0.88"
                />
                <path d="M116.5 -22.5 Q140 -19 163.5 -22.5" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="0.7" />
              </>
            )}

            {acc.headwear.type === 'panama-hat' && (
              <>
                {/* Wide Sun-Shading Woven Straw Brim */}
                <path
                  d="M90 -16 Q115 -20 140 -18.5 Q165 -20 190 -16 Q168 -7.5 140 -7.5 Q112 -7.5 90 -16 Z"
                  fill={hatColor.hex}
                  stroke={isAccActive('headwear') ? '#1A1A19' : hatShade.stroke}
                  strokeWidth={isAccActive('headwear') ? 2 : 1.25}
                  strokeLinejoin="round"
                />
                {/* Pinched Straw Crown */}
                <path
                  d="M116 -17 L121 -42.5 Q131 -46.5 140 -42.5 Q149 -46.5 159 -42.5 L164 -17 Q140 -13.5 116 -17 Z"
                  fill={hatColor.hex}
                  stroke={isAccActive('headwear') ? '#1A1A19' : hatShade.stroke}
                  strokeWidth={isAccActive('headwear') ? 2 : 1.25}
                  strokeLinejoin="round"
                />
                {/* Subtle woven straw horizontal texture bands */}
                {[-36, -31, -26].map((sy) => (
                  <path key={`st-${sy}`} d={`M120 ${sy} Q140 ${sy + 2.5} 160 ${sy}`} fill="none" stroke={hatShade.detail} strokeWidth="0.7" strokeDasharray="2 2" />
                ))}
                <path d="M98 -13.5 Q140 -8.5 182 -13.5" fill="none" stroke={hatShade.detail} strokeWidth="0.75" strokeDasharray="2.5 2" />
                {/* Classic Dark Grosgrain Ribbon Band */}
                <path
                  d="M116.5 -23 Q140 -19.5 163.5 -23 L164 -17 Q140 -13.5 116 -17 Z"
                  fill="#1E2D45"
                  fillOpacity="0.92"
                />
              </>
            )}

            {acc.headwear.type === 'bucket-hat' && (
              <>
                {/* Flat-Topped Cylindrical Crown */}
                <path
                  d="M115 -22 L118 -40 Q140 -42.5 162 -40 L165 -22 Z"
                  fill={hatColor.hex}
                  stroke={isAccActive('headwear') ? '#1A1A19' : hatShade.stroke}
                  strokeWidth={isAccActive('headwear') ? 2 : 1.25}
                  strokeLinejoin="round"
                />
                {/* Sloped Floppy Downward Brim */}
                <path
                  d="M115 -22 L95 -9 Q140 -3 185 -9 L165 -22 Q140 -18.5 115 -22 Z"
                  fill={hatColor.hex}
                  stroke={isAccActive('headwear') ? '#1A1A19' : hatShade.stroke}
                  strokeWidth={isAccActive('headwear') ? 2 : 1.25}
                  strokeLinejoin="round"
                />
                {/* Concentric Top-Stitched Brim Rings */}
                <path d="M108 -17 Q140 -12 172 -17 M101 -13 Q140 -7.5 179 -13" fill="none" stroke={hatShade.detail} strokeWidth="0.85" />
                <path d="M118 -38 Q140 -35.5 162 -38" fill="none" stroke={hatShade.detail} strokeWidth="0.8" />
              </>
            )}
          </g>
        )}

        {/* ============================================================
            6. SHOES (10 Menswear Silhouettes)
           ============================================================ */}
        <g
          onClick={() => onSelectSlot?.('shoes')}
          className={`${slotCursor} transition-opacity`}
          filter={`url(#${shadowId})`}
        >
          {types.shoesType === 'sneakers' && (
            <>
              <path d="M95 375 L126 375 L130 392 Q131 404 118 405 L84 405 Q74 405 74 398 Q74 391 84 388 L93 383 Z" fill={fillFor('shoes', shoesColor.hex)} stroke={strokeFor('shoes', shoesShade.stroke)} strokeWidth={strokeWidthFor('shoes')} strokeDasharray={dashFor('shoes')} strokeLinejoin="round" />
              <path d="M154 375 L185 375 L187 383 L196 388 Q206 391 206 398 Q206 405 196 405 L162 405 Q149 404 150 392 Z" fill={fillFor('shoes', shoesColor.hex)} stroke={strokeFor('shoes', shoesShade.stroke)} strokeWidth={strokeWidthFor('shoes')} strokeDasharray={dashFor('shoes')} strokeLinejoin="round" />
              {!isMissing('shoes') && (
                <>
                  <path d="M75 399 L129 399 M151 399 L205 399" stroke={shoesColor.value < 35 ? '#E9E6DE' : shoesShade.detail} strokeWidth="2.4" strokeLinecap="round" />
                  <path d="M93 384 L103 387 M89 388 L99 391 M187 384 L177 387 M191 388 L181 391" stroke={shoesShade.detail} strokeWidth="1.25" strokeLinecap="round" />
                </>
              )}
            </>
          )}

          {types.shoesType === 'chunky-sneakers' && (
            <>
              {/* Upper retro paneled runner body */}
              <path
                d="M95 372 L126 372 L131 390 Q133 398 128 404 Q118 407 104 406 L80 406 Q70 405 70 397 Q70 388 83 385 L92 379 Z"
                fill={fillFor('shoes', shoesColor.hex)}
                stroke={strokeFor('shoes', shoesShade.stroke)}
                strokeWidth={strokeWidthFor('shoes')}
                strokeDasharray={dashFor('shoes')}
                strokeLinejoin="round"
              />
              <path
                d="M154 372 L185 372 L188 379 L197 385 Q210 388 210 397 Q210 405 200 406 L176 406 Q162 407 152 404 Q147 398 149 390 Z"
                fill={fillFor('shoes', shoesColor.hex)}
                stroke={strokeFor('shoes', shoesShade.stroke)}
                strokeWidth={strokeWidthFor('shoes')}
                strokeDasharray={dashFor('shoes')}
                strokeLinejoin="round"
              />
              {!isMissing('shoes') && (
                <>
                  {/* Thick sculpted retro midsole pod */}
                  <path
                    d="M71 397 Q85 394 102 396 Q116 394 130 396 L128 404 Q116 406 102 405 L78 405 Q71 404 71 397 Z"
                    fill="#EFECE4"
                    stroke={shoesShade.stroke}
                    strokeWidth="1"
                  />
                  <path
                    d="M209 397 Q195 394 178 396 Q164 394 150 396 L152 404 Q164 406 178 405 L202 405 Q209 404 209 397 Z"
                    fill="#EFECE4"
                    stroke={shoesShade.stroke}
                    strokeWidth="1"
                  />
                  {/* Wavy retro quarter & toe overlays + laces */}
                  <path d="M84 395 Q94 385 110 389 Q120 391 128 386 M196 395 Q186 385 170 389 Q160 391 152 386" fill="none" stroke={shoesShade.detail} strokeWidth="1.25" />
                  <path d="M93 380 L102 383 M90 384 L99 387 M87 388 L96 391 M187 380 L178 383 M190 384 L181 387 M193 388 L184 391" stroke={shoesShade.detail} strokeWidth="1.2" strokeLinecap="round" />
                  <path d="M76 404.5 L126 404.5 M154 404.5 L204 404.5" stroke="#2D2D30" strokeWidth="1.6" strokeLinecap="round" />
                </>
              )}
            </>
          )}

          {types.shoesType === 'boat-shoes' && (
            <>
              <path
                d="M99 380 Q113 386 127 379 L130 394 Q130 404 119 404 L83 404 Q72 404 72 397 Q73 389 85 386 L96 383 Z"
                fill={fillFor('shoes', shoesColor.hex)}
                stroke={strokeFor('shoes', shoesShade.stroke)}
                strokeWidth={strokeWidthFor('shoes')}
                strokeDasharray={dashFor('shoes')}
                strokeLinejoin="round"
              />
              <path
                d="M181 380 Q167 386 153 379 L150 394 Q150 404 161 404 L197 404 Q208 404 208 397 Q207 389 195 386 L184 383 Z"
                fill={fillFor('shoes', shoesColor.hex)}
                stroke={strokeFor('shoes', shoesShade.stroke)}
                strokeWidth={strokeWidthFor('shoes')}
                strokeDasharray={dashFor('shoes')}
                strokeLinejoin="round"
              />
              {!isMissing('shoes') && (
                <>
                  {/* White siped rubber deck outsole */}
                  <path d="M74 399.5 L129 399.5 L127 404 L79 404 Z M206 399.5 L151 399.5 L153 404 L201 404 Z" fill="#F2EFE8" stroke={shoesShade.stroke} strokeWidth="0.9" />
                  {/* Moc-toe apron seam */}
                  <path d="M76 394 Q83 389 96 389 M204 394 Q197 389 184 389" fill="none" stroke={shoesShade.detail} strokeWidth="1.25" strokeDasharray="2 1" />
                  {/* 2-eyelet rawhide bow laces + collar eyelets */}
                  <path d="M93 384 L100 388 M90 388 L97 391 M187 384 L180 388 M190 388 L183 391" stroke={shoesShade.detail} strokeWidth="1.3" strokeLinecap="round" />
                  {[107, 115, 123, 157, 165, 173].map((ex) => (
                    <circle key={ex} cx={ex} cy="389.5" r="1" fill="#C4A362" />
                  ))}
                  <path d="M105 389.5 L125 389.5 M155 389.5 L175 389.5" stroke={shoesShade.detail} strokeWidth="1" strokeDasharray="3 2" />
                </>
              )}
            </>
          )}

          {types.shoesType === 'sandals' && (
            <>
              {/* Contoured cork / leather footbed soles */}
              <path
                d="M74 397 Q78 394 94 395 L122 395 Q131 395 131 400 Q131 405 121 405 L82 405 Q72 405 72 400 Q72 398 74 397 Z"
                fill="#C8A981"
                stroke={strokeFor('shoes', '#7B6345')}
                strokeWidth={strokeWidthFor('shoes')}
                strokeDasharray={dashFor('shoes')}
              />
              <path
                d="M206 397 Q202 394 186 395 L158 395 Q149 395 149 400 Q149 405 159 405 L198 405 Q208 405 208 400 Q208 398 206 397 Z"
                fill="#C8A981"
                stroke={strokeFor('shoes', '#7B6345')}
                strokeWidth={strokeWidthFor('shoes')}
                strokeDasharray={dashFor('shoes')}
              />
              {!isMissing('shoes') && (
                <>
                  {/* Dark rubber sole base */}
                  <path d="M74 403.5 L129 403.5 M151 403.5 L206 403.5" stroke="#2D2D30" strokeWidth="1.9" strokeLinecap="round" />
                  {/* Twin arched leather cross-straps (left sandal) */}
                  <path
                    d="M84 396 Q88 386 96 385 L103 385 Q98 391 96 396 Z"
                    fill={fillFor('shoes', shoesColor.hex)}
                    stroke={strokeFor('shoes', shoesShade.stroke)}
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M101 396 Q105 384 114 383 L122 383 Q118 390 116 396 Z"
                    fill={fillFor('shoes', shoesColor.hex)}
                    stroke={strokeFor('shoes', shoesShade.stroke)}
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                  />
                  {/* Twin arched leather cross-straps (right sandal) */}
                  <path
                    d="M196 396 Q192 386 184 385 L177 385 Q182 391 184 396 Z"
                    fill={fillFor('shoes', shoesColor.hex)}
                    stroke={strokeFor('shoes', shoesShade.stroke)}
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M179 396 Q175 384 166 383 L158 383 Q162 390 164 396 Z"
                    fill={fillFor('shoes', shoesColor.hex)}
                    stroke={strokeFor('shoes', shoesShade.stroke)}
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                  />
                  {/* Tiny metallic strap buckles */}
                  <rect x="91" y="388.5" width="4.5" height="3.2" rx="0.7" fill="none" stroke={beltMetalMeta.hex} strokeWidth="1.15" />
                  <rect x="108" y="387" width="4.8" height="3.4" rx="0.7" fill="none" stroke={beltMetalMeta.hex} strokeWidth="1.15" />
                  <rect x="184.5" y="388.5" width="4.5" height="3.2" rx="0.7" fill="none" stroke={beltMetalMeta.hex} strokeWidth="1.15" />
                  <rect x="167.2" y="387" width="4.8" height="3.4" rx="0.7" fill="none" stroke={beltMetalMeta.hex} strokeWidth="1.15" />
                </>
              )}
            </>
          )}

          {types.shoesType === 'driving-mocs' && (
            <>
              <path
                d="M100 382 Q114 388 128 381 L130 395 Q130 403 120 403 L80 403 Q71 403 71 397 Q72 390 85 387 L97 384 Z"
                fill={fillFor('shoes', shoesColor.hex)}
                stroke={strokeFor('shoes', shoesShade.stroke)}
                strokeWidth={strokeWidthFor('shoes')}
                strokeDasharray={dashFor('shoes')}
                strokeLinejoin="round"
              />
              <path
                d="M180 382 Q166 388 152 381 L150 395 Q150 403 160 403 L200 403 Q209 403 209 397 Q208 390 195 387 L183 384 Z"
                fill={fillFor('shoes', shoesColor.hex)}
                stroke={strokeFor('shoes', shoesShade.stroke)}
                strokeWidth={strokeWidthFor('shoes')}
                strokeDasharray={dashFor('shoes')}
                strokeLinejoin="round"
              />
              {!isMissing('shoes') && (
                <>
                  {/* Hand-stitched moccasin vamp & penny keeper */}
                  <path d="M77 394 Q85 388 99 389 M203 394 Q195 388 181 389" fill="none" stroke={shoesShade.detail} strokeWidth="1.2" strokeDasharray="2 1.2" />
                  <path d="M92 387 L101 394 M188 387 L179 394" stroke={shoesShade.detail} strokeWidth="1.4" strokeLinecap="round" />
                  {/* Signature pebbled rubber driving nubs along sole & wrapping heel counter */}
                  {[78, 86, 94, 102, 110, 118, 125].map((nx) => (
                    <circle key={`dl-${nx}`} cx={nx} cy="404" r="1.5" fill="#2A2A2D" />
                  ))}
                  {[155, 162, 170, 178, 186, 194, 202].map((nx) => (
                    <circle key={`dr-${nx}`} cx={nx} cy="404" r="1.5" fill="#2A2A2D" />
                  ))}
                  {/* Heel protector nubs */}
                  {[398, 393, 388].map((ny) => (
                    <g key={`hn-${ny}`}>
                      <circle cx="129.8" cy={ny} r="1.3" fill="#2A2A2D" />
                      <circle cx="150.2" cy={ny} r="1.3" fill="#2A2A2D" />
                    </g>
                  ))}
                </>
              )}
            </>
          )}

          {types.shoesType === 'loafers' && (
            <>
              <path d="M99 381 Q113 387 127 380 L130 395 Q130 404 119 404 L111 404 L110 402 L82 402 Q72 402 72 396 Q73 389 85 387 L96 384 Z" fill={fillFor('shoes', shoesColor.hex)} stroke={strokeFor('shoes', shoesShade.stroke)} strokeWidth={strokeWidthFor('shoes')} strokeDasharray={dashFor('shoes')} strokeLinejoin="round" />
              <path d="M181 381 Q167 387 153 380 L150 395 Q150 404 161 404 L169 404 L170 402 L198 402 Q208 402 208 396 Q207 389 195 387 L184 384 Z" fill={fillFor('shoes', shoesColor.hex)} stroke={strokeFor('shoes', shoesShade.stroke)} strokeWidth={strokeWidthFor('shoes')} strokeDasharray={dashFor('shoes')} strokeLinejoin="round" />
              {!isMissing('shoes') && (
                <>
                  <path d="M91 387 L102 396 M86 389 L97 397 M189 387 L178 396 M194 389 L183 397" stroke={shoesShade.detail} strokeWidth="1.5" strokeLinecap="round" />
                  <path d="M74 399 L110 399 L112 403 L128 403 M206 399 L170 399 L168 403 L152 403" fill="none" stroke={shoesShade.detail} strokeWidth="1.4" />
                </>
              )}
            </>
          )}

          {types.shoesType === 'chukka-boots' && (
            <>
              {/* Ankle-height 2-eyelet desert/chukka boot */}
              <path
                d="M97 366 L126 366 L129 395 Q130 404 119 404 L82 404 Q72 404 72 396 Q73 388 86 384 L95 378 Z"
                fill={fillFor('shoes', shoesColor.hex)}
                stroke={strokeFor('shoes', shoesShade.stroke)}
                strokeWidth={strokeWidthFor('shoes')}
                strokeDasharray={dashFor('shoes')}
                strokeLinejoin="round"
              />
              <path
                d="M154 366 L183 366 L185 378 L194 384 Q207 388 208 396 Q208 404 198 404 L161 404 Q150 404 151 395 Z"
                fill={fillFor('shoes', shoesColor.hex)}
                stroke={strokeFor('shoes', shoesShade.stroke)}
                strokeWidth={strokeWidthFor('shoes')}
                strokeDasharray={dashFor('shoes')}
                strokeLinejoin="round"
              />
              {!isMissing('shoes') && (
                <>
                  {/* Natural thick crepe sole */}
                  <path d="M73 398.5 L129 398.5 L127 404.5 L77 404.5 Z M207 398.5 L151 398.5 L153 404.5 L203 404.5 Z" fill="#D9CEB6" stroke={shoesShade.stroke} strokeWidth="0.95" />
                  {/* Signature chukka curved quarter seam */}
                  <path d="M97 375 Q107 378 109 397 M183 375 Q173 378 171 397" fill="none" stroke={shoesShade.detail} strokeWidth="1.2" />
                  {/* 2 ankle lace eyelets */}
                  <path d="M95 372 L103 374 M94 377 L102 379 M185 372 L177 374 M186 377 L178 379" stroke={shoesShade.detail} strokeWidth="1.35" strokeLinecap="round" />
                </>
              )}
            </>
          )}

          {types.shoesType === 'chelsea-boots' && (
            <>
              <path d="M97 359 L126 359 L129 394 Q130 405 118 405 L110 405 L109 402 L82 402 Q72 402 72 395 Q73 387 86 384 L95 378 Z" fill={fillFor('shoes', shoesColor.hex)} stroke={strokeFor('shoes', shoesShade.stroke)} strokeWidth={strokeWidthFor('shoes')} strokeDasharray={dashFor('shoes')} strokeLinejoin="round" />
              <path d="M154 359 L183 359 L185 378 L194 384 Q207 387 208 395 Q208 402 198 402 L171 402 L170 405 L162 405 Q150 405 151 394 Z" fill={fillFor('shoes', shoesColor.hex)} stroke={strokeFor('shoes', shoesShade.stroke)} strokeWidth={strokeWidthFor('shoes')} strokeDasharray={dashFor('shoes')} strokeLinejoin="round" />
              {!isMissing('shoes') && (
                <>
                  <path d="M107 360 L107 380 Q113 386 119 380 L119 360" fill={shoesShade.shadow} fillOpacity="0.45" stroke={shoesShade.detail} strokeWidth="1.2" />
                  <path d="M161 360 L161 380 Q167 386 173 380 L173 360" fill={shoesShade.shadow} fillOpacity="0.45" stroke={shoesShade.detail} strokeWidth="1.2" />
                  <path d="M126 356 L128 361 M154 356 L152 361" stroke={shoesShade.stroke} strokeWidth="1.8" strokeLinecap="round" />
                  <path d="M73 399 L110 399 L111 404 L128 404 M207 399 L170 399 L169 404 L152 404" fill="none" stroke={shoesShade.detail} strokeWidth="1.7" />
                </>
              )}
            </>
          )}

          {types.shoesType === 'work-boots' && (
            <>
              {/* Tall rugged lace-up service/work boot */}
              <path
                d="M97 354 L126 354 L130 394 Q130 405 118 405 L108 405 L107 402 L80 402 Q69 402 69 394 Q70 385 84 383 L95 376 Z"
                fill={fillFor('shoes', shoesColor.hex)}
                stroke={strokeFor('shoes', shoesShade.stroke)}
                strokeWidth={strokeWidthFor('shoes')}
                strokeDasharray={dashFor('shoes')}
                strokeLinejoin="round"
              />
              <path
                d="M154 354 L183 354 L185 376 L196 383 Q210 385 211 394 Q211 402 200 402 L173 402 L172 405 L162 405 Q150 405 150 394 Z"
                fill={fillFor('shoes', shoesColor.hex)}
                stroke={strokeFor('shoes', shoesShade.stroke)}
                strokeWidth={strokeWidthFor('shoes')}
                strokeDasharray={dashFor('shoes')}
                strokeLinejoin="round"
              />
              {!isMissing('shoes') && (
                <>
                  {/* Heavy commando lugged sole with teeth */}
                  <path
                    d="M70 398 L129 398 L129 405 L124 405 L123 403 L118 403 L117 405 L110 405 L108 402 L101 402 L100 404 L94 404 L93 402 L87 402 L86 404 L79 404 L78 402 L71 402 Z"
                    fill="#262628"
                  />
                  <path
                    d="M210 398 L151 398 L151 405 L156 405 L157 403 L162 403 L163 405 L170 405 L172 402 L179 402 L180 404 L186 404 L187 402 L193 402 L194 404 L201 404 L202 402 L209 402 Z"
                    fill="#262628"
                  />
                  {/* Goodyear welt contrast stitch line */}
                  <path d="M71 397.5 L129 397.5 M151 397.5 L209 397.5" stroke="#C4A362" strokeWidth="1" strokeDasharray="2 1.5" />
                  {/* Reinforced cap-toe seam */}
                  <path d="M81 384 L85 397 M199 384 L195 397" stroke={shoesShade.detail} strokeWidth="1.25" />
                  {/* 5-eyelet vertical brass speed-hooks & laces */}
                  {[359, 365, 371, 377, 383].map((ly) => (
                    <g key={`wb-${ly}`}>
                      <circle cx="99" cy={ly} r="1.05" fill="#C4A362" />
                      <line x1="95" y1={ly} x2="103" y2={ly + 1.5} stroke={shoesShade.detail} strokeWidth="1.15" strokeLinecap="round" />
                      <circle cx="181" cy={ly} r="1.05" fill="#C4A362" />
                      <line x1="185" y1={ly} x2="177" y2={ly + 1.5} stroke={shoesShade.detail} strokeWidth="1.15" strokeLinecap="round" />
                    </g>
                  ))}
                </>
              )}
            </>
          )}

          {types.shoesType === 'dress-shoes' && (
            <>
              <path d="M97 375 L127 375 L130 395 Q130 405 119 405 L110 405 L109 401 L76 401 Q68 401 69 395 Q70 389 83 387 L94 382 Z" fill={fillFor('shoes', shoesColor.hex)} stroke={strokeFor('shoes', shoesShade.stroke)} strokeWidth={strokeWidthFor('shoes')} strokeDasharray={dashFor('shoes')} strokeLinejoin="round" />
              <path d="M153 375 L183 375 L186 382 L197 387 Q210 389 211 395 Q212 401 204 401 L171 401 L170 405 L161 405 Q150 405 150 395 Z" fill={fillFor('shoes', shoesColor.hex)} stroke={strokeFor('shoes', shoesShade.stroke)} strokeWidth={strokeWidthFor('shoes')} strokeDasharray={dashFor('shoes')} strokeLinejoin="round" />
              {!isMissing('shoes') && (
                <>
                  <path d="M82 388 L85 399 M198 388 L195 399" stroke={shoesShade.detail} strokeWidth="1.2" />
                  <path d="M95 381 L103 384 M92 384 L100 387 M89 387 L97 390 M185 381 L177 384 M188 384 L180 387 M191 387 L183 390" stroke={shoesShade.detail} strokeWidth="1" strokeLinecap="round" />
                  <path d="M70 398 L109 398 L111 403 L128 403 M210 398 L171 398 L169 403 L152 403" fill="none" stroke={shoesShade.detail} strokeWidth="1.4" />
                </>
              )}
            </>
          )}

          {isMissing('shoes') && (
            <g>
              <circle cx="140" cy="391" r="12" fill="#FFFFFF" stroke="#B5B1A6" strokeWidth="1.2" />
              <text x="140" y="395.5" textAnchor="middle" className="fill-[#5E5C56] font-mono text-[13px] font-semibold">
                ?
              </text>
            </g>
          )}
        </g>

        {/* ============================================================
            6B. TROUSER BREAK DRAPE OVERLAY (Half & Full Break drape OVER shoe vamp)
           ============================================================ */}
        {!hasShorts &&
          !isMissing('bottoms') &&
          !isMissing('shoes') &&
          (trouserBreak === 'half' || trouserBreak === 'full') && (
            <g
              transform={bottomsFitTransform}
              data-trouser-break-drape={trouserBreak}
              onClick={() => onSelectSlot?.('bottoms')}
              className={`${slotCursor} transition-opacity`}
            >
              {(() => {
                const isFull = trouserBreak === 'full';
                const topY = 363;
                const botY = isFull ? 386 : 378;
                const flare = isFull ? 3.8 : 2.0;
                const lOut = 86 - flare;
                const lIn = 130 + flare * 0.45;
                const rIn = 150 - flare * 0.45;
                const rOut = 194 + flare;
                return (
                  <>
                    {/* Left Hem Drape Over Shoe */}
                    <path
                      d={`M${lOut + 1} ${topY} L${lIn - 0.5} ${topY} L${lIn} ${botY - 3} Q${lIn} ${botY + 1} ${lIn - 4} ${botY + 1} Q${(lOut + lIn) / 2} ${botY + (isFull ? 3.5 : 1.5)} ${lOut + 4} ${botY + 1} Q${lOut} ${botY + 1} ${lOut} ${botY - 3} Z`}
                      fill={fillFor('bottoms', bottomsColor.hex)}
                      stroke={strokeFor('bottoms', bottomsShade.stroke)}
                      strokeWidth={strokeWidthFor('bottoms')}
                      strokeLinejoin="round"
                    />
                    {/* Right Hem Drape Over Shoe */}
                    <path
                      d={`M${rIn + 0.5} ${topY} L${rOut - 1} ${topY} L${rOut} ${botY - 3} Q${rOut} ${botY + 1} ${rOut - 4} ${botY + 1} Q${(rIn + rOut) / 2} ${botY + (isFull ? 3.5 : 1.5)} ${rIn + 4} ${botY + 1} Q${rIn} ${botY + 1} ${rIn} ${botY - 3} Z`}
                      fill={fillFor('bottoms', bottomsColor.hex)}
                      stroke={strokeFor('bottoms', bottomsShade.stroke)}
                      strokeWidth={strokeWidthFor('bottoms')}
                      strokeLinejoin="round"
                    />
                    {/* Seamless top edge cover line so overlap blends invisibly with upper leg */}
                    <line x1={lOut + 1.5} y1={topY} x2={lIn - 1} y2={topY} stroke={bottomsColor.hex} strokeWidth="2.4" />
                    <line x1={rIn + 1} y1={topY} x2={rOut - 1.5} y2={topY} stroke={bottomsColor.hex} strokeWidth="2.4" />
                    {/* Drape fold creases */}
                    <path
                      d={`M${lOut + 5} ${isFull ? 371 : 371} Q${(lOut + lIn) / 2} ${isFull ? 375.5 : 374.5} ${lIn - 5} ${isFull ? 371 : 371} M${rIn + 5} ${isFull ? 371 : 371} Q${(rIn + rOut) / 2} ${isFull ? 375.5 : 374.5} ${rOut - 5} ${isFull ? 371 : 371}`}
                      fill="none"
                      stroke={bottomsShade.stroke}
                      strokeWidth="1.15"
                      strokeLinecap="round"
                      opacity="0.82"
                    />
                    {isFull && (
                      <path
                        d={`M${lOut + 3} 379 Q${(lOut + lIn) / 2} 384 ${lIn - 3} 379 M${rIn + 3} 379 Q${(rIn + rOut) / 2} 384 ${rOut - 3} 379`}
                        fill="none"
                        stroke={bottomsShade.stroke}
                        strokeWidth="1.15"
                        strokeLinecap="round"
                        opacity="0.85"
                      />
                    )}
                  </>
                );
              })()}
            </g>
          )}

        {/* ============================================================
            7. WATCH & METAL FINISH STUDIO WRIST BADGE (Lower-Left Margin)
           ============================================================ */}
        {isAccMissing('watch') && (
          <g transform="translate(22, 306)" className="pointer-events-none">
            <rect
              x="-12"
              y="-6"
              width="58"
              height="92"
              rx="8"
              fill="#FAF9F6"
              stroke={missingStroke}
              strokeWidth="1.4"
              strokeDasharray="4 3"
            />
            <circle cx="17" cy="34" r="13" fill="#FFFFFF" stroke="#B5B1A6" strokeWidth="1.2" />
            <text
              x="17"
              y="38.5"
              textAnchor="middle"
              className="fill-[#5E5C56] font-mono text-[13px] font-semibold"
            >
              ?
            </text>
            <text
              x="17"
              y="72"
              textAnchor="middle"
              className="fill-[#7A7770] font-mono text-[6.5px] uppercase tracking-[0.08em]"
            >
              WATCH
            </text>
          </g>
        )}
        {hasWatch && !isAccMissing('watch') && (
          <g
            transform="translate(22, 306)"
            onClick={() => handleClickAccessory('watch')}
            className={`${accCursor} transition-opacity`}
          >
            {/* Clean Blueprint Spec Badge Frame */}
            <rect
              x="-12"
              y="-6"
              width="58"
              height="92"
              rx="8"
              fill="#FFFFFF"
              fillOpacity="0.9"
              stroke={isAccActive('watch') ? '#1A1A19' : '#DFDDD5'}
              strokeWidth={isAccActive('watch') ? 1.6 : 1}
            />
            {/* Top & Bottom Strap / Bracelet */}
            {acc.watch.type === 'metal-bracelet' ? (
              <>
                <rect x="11.5" y="2" width="11" height="20" rx="1.5" fill={watchMetalMeta.hex} stroke={watchMetalMeta.strokeHex} strokeWidth="0.8" />
                <rect x="11.5" y="42" width="11" height="20" rx="1.5" fill={watchMetalMeta.hex} stroke={watchMetalMeta.strokeHex} strokeWidth="0.8" />
                {[7, 12, 17, 47, 52, 57].map((ly) => (
                  <line key={ly} x1="11.5" y1={ly} x2="22.5" y2={ly} stroke={watchMetalMeta.strokeHex} strokeWidth="0.65" />
                ))}
              </>
            ) : (
              <>
                <rect x="12" y="2" width="10" height="20" rx="1.5" fill={watchStrapColor.hex} stroke="rgba(26,26,25,0.22)" strokeWidth="0.8" />
                <rect x="12" y="42" width="10" height="20" rx="1.5" fill={watchStrapColor.hex} stroke="rgba(26,26,25,0.22)" strokeWidth="0.8" />
                {acc.watch.type === 'field-canvas' && (
                  <rect x="11" y="48" width="12" height="3.2" rx="0.8" fill={watchMetalMeta.hex} stroke={watchMetalMeta.strokeHex} strokeWidth="0.6" />
                )}
              </>
            )}

            {/* Watch Case Bezel + Crown */}
            <rect x="27" y="29.5" width="3" height="5" rx="1" fill={watchMetalMeta.hex} stroke={watchMetalMeta.strokeHex} strokeWidth="0.6" />
            <circle cx="17" cy="32" r="11.2" fill={watchMetalMeta.hex} stroke={watchMetalMeta.strokeHex} strokeWidth="1" />
            {/* Dial Face */}
            <circle
              cx="17"
              cy="32"
              r="8.4"
              fill={acc.watch.type === 'field-canvas' ? '#252628' : '#FAF9F5'}
              stroke={watchMetalMeta.strokeHex}
              strokeWidth="0.5"
            />
            {/* Minimalist 10:10 Hands */}
            <line
              x1="17"
              y1="32"
              x2="13.2"
              y2="29"
              stroke={acc.watch.type === 'field-canvas' ? '#F5F4F0' : '#1A1A19'}
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <line
              x1="17"
              y1="32"
              x2="21.5"
              y2="28"
              stroke={acc.watch.type === 'field-canvas' ? '#F5F4F0' : '#1A1A19'}
              strokeWidth="1"
              strokeLinecap="round"
            />
            <circle cx="17" cy="32" r="1" fill={watchMetalMeta.hex} />

            {/* Crisp Spec Text */}
            <text
              x="17"
              y="72.5"
              textAnchor="middle"
              className="fill-[#7A7770] font-mono text-[6.5px] uppercase tracking-[0.08em]"
            >
              {acc.watch.type === 'metal-bracelet'
                ? 'BRACELET'
                : acc.watch.type === 'field-canvas'
                ? 'FIELD'
                : 'LEATHER'}
            </text>
            <text
              x="17"
              y="81"
              textAnchor="middle"
              className="fill-[#1A1A19] font-mono text-[7px] font-semibold uppercase tracking-[0.06em]"
            >
              {watchMetalMeta.shortLabel}
            </text>
          </g>
        )}

        {/* Quiz Complete-the-Fit Overlays for Missing Neckwear, Mid Layer, or Outer Layer */}
        {isAccMissing('neckwear') && (
          <g className="pointer-events-none">
            <path
              d="M134 38 L146 38 L149 124 L140 138 L131 124 Z"
              fill={missingFill}
              fillOpacity="0.92"
              stroke={missingStroke}
              strokeWidth="1.5"
              strokeDasharray="4 3"
              strokeLinejoin="round"
            />
            <circle cx="140" cy="84" r="12" fill="#FFFFFF" stroke="#B5B1A6" strokeWidth="1.2" />
            <text
              x="140"
              y="88.5"
              textAnchor="middle"
              className="fill-[#5E5C56] font-mono text-[13px] font-semibold"
            >
              ?
            </text>
          </g>
        )}

        {isMissing('midLayer') && (
          <g className="pointer-events-none">
            <rect
              x="98"
              y="86"
              width="84"
              height="44"
              rx="10"
              fill={missingFill}
              fillOpacity="0.94"
              stroke={missingStroke}
              strokeWidth="1.5"
              strokeDasharray="5 3.5"
            />
            <text
              x="140"
              y="104"
              textAnchor="middle"
              className="fill-[#6E6B64] font-mono text-[8px] font-semibold uppercase tracking-[0.1em]"
            >
              MID LAYER
            </text>
            <text
              x="140"
              y="121"
              textAnchor="middle"
              className="fill-[#1A1A19] font-mono text-[13px] font-semibold"
            >
              ?
            </text>
          </g>
        )}

        {isMissing('jacket') && (
          <g className="pointer-events-none">
            <rect
              x="86"
              y="72"
              width="108"
              height="46"
              rx="10"
              fill={missingFill}
              fillOpacity="0.94"
              stroke={missingStroke}
              strokeWidth="1.5"
              strokeDasharray="5 3.5"
            />
            <text
              x="140"
              y="91"
              textAnchor="middle"
              className="fill-[#6E6B64] font-mono text-[8px] font-semibold uppercase tracking-[0.1em]"
            >
              OUTER LAYER
            </text>
            <text
              x="140"
              y="108"
              textAnchor="middle"
              className="fill-[#1A1A19] font-mono text-[13px] font-semibold"
            >
              ?
            </text>
          </g>
        )}

        {/* Clean Non-Overlapping Editorial Slot Callouts */}
        {showLabels && (
          <g className="pointer-events-none">
            {hasHat && (
              <SlotTag
                x={254}
                y={showMannequin ? -56 : hasEyewear ? -36 : -22}
                label={getHatMeta(acc.headwear.type).shortLabel}
                colorName={hatColor.shortName}
                active={isAccActive('headwear')}
                align="left"
              />
            )}
            {hasEyewear && (
              <SlotTag
                x={26}
                y={showMannequin ? -24 : 4}
                label={`${getEyewearStyleMeta(acc.eyewear.style).shortLabel} · ${
                  acc.eyewear.lensMode === 'sunglasses'
                    ? acc.eyewear.polarized
                      ? 'Pol. Sun'
                      : 'Sun'
                    : 'Optical'
                }`}
                colorName={getEyewearFrameMeta(acc.eyewear.frameFinish).shortLabel}
                active={isAccActive('eyewear')}
                align="right"
              />
            )}
            {hasOuter && (
              <SlotTag
                x={254}
                y={82}
                label={getOuterMeta(types.outerType).shortLabel}
                colorName={labelWithPattern(jacketColor.shortName, jacketPattern.type)}
                active={isActive('jacket')}
                locked={lockedSlots?.has('jacket')}
                align="left"
              />
            )}
            <SlotTag
              x={26}
              y={70}
              label={getBaseMeta(types.baseType).shortLabel}
              colorName={
                isMissing('top')
                  ? '?'
                  : labelWithPattern(topColor.shortName, topPattern.type)
              }
              active={isActive('top')}
              locked={lockedSlots?.has('top')}
              align="right"
            />
            {hasMid && (
              <SlotTag
                x={26}
                y={124}
                label={getMidMeta(types.midType).shortLabel}
                colorName={labelWithPattern(midColor.shortName, midPattern.type)}
                active={isActive('midLayer')}
                locked={lockedSlots?.has('midLayer')}
                align="right"
              />
            )}
            {hasNeckwear && (
              <SlotTag
                x={26}
                y={hasMid ? 166 : 128}
                label={
                  acc.neckwear.type === 'necktie' || acc.neckwear.type === 'knit-tie'
                    ? `${getNeckwearMeta(acc.neckwear.type).shortLabel} · ${
                        getTieKnotMeta(acc.neckwear.knot).shortLabel
                      }`
                    : getNeckwearMeta(acc.neckwear.type).shortLabel
                }
                colorName={neckColor.shortName}
                active={isAccActive('neckwear')}
                align="right"
              />
            )}
            {hasBelt && (
              <SlotTag
                x={26}
                y={205}
                label={`Belt · ${beltMetalMeta.shortLabel}`}
                colorName={beltColor.shortName}
                active={isActive('belt') || isAccActive('belt')}
                locked={lockedSlots?.has('belt')}
                align="right"
              />
            )}
            {hasPocketSquare && (
              <SlotTag
                x={254}
                y={138}
                label="Pocket Sq"
                colorName={psColor.shortName}
                active={isAccActive('pocketSquare')}
                align="left"
              />
            )}
            <SlotTag
              x={254}
              y={hasShorts ? 252 : 282}
              label={getBottomsMeta(types.bottomsType).shortLabel}
              colorName={
                isMissing('bottoms')
                  ? '?'
                  : labelWithPattern(bottomsColor.shortName, bottomsPattern.type)
              }
              active={isActive('bottoms')}
              locked={lockedSlots?.has('bottoms')}
              align="left"
            />
            {hasVisibleSocks && (
              <SlotTag
                x={254}
                y={344}
                label={getSockStyleMeta(acc.socks.style).shortLabel}
                colorName={
                  acc.socks.pattern === 'solid'
                    ? sockColor.shortName
                    : `${sockColor.shortName} · ${
                        getSockPatternMeta(acc.socks.pattern).shortLabel
                      }`
                }
                active={isAccActive('socks')}
                align="left"
              />
            )}
            <SlotTag
              x={254}
              y={390}
              label={getShoesMeta(types.shoesType).shortLabel}
              colorName={isMissing('shoes') ? '?' : shoesColor.shortName}
              active={isActive('shoes')}
              locked={lockedSlots?.has('shoes')}
              align="left"
            />
          </g>
        )}
      </svg>
    </div>
  );
}

function SlotTag({
  x,
  y,
  label,
  colorName,
  active,
  locked,
  align,
}: {
  x: number;
  y: number;
  label: string;
  colorName: string;
  active: boolean;
  locked?: boolean;
  align: 'left' | 'right';
}) {
  const anchor = align === 'left' ? 'start' : 'end';
  return (
    <g transform={`translate(${x}, ${y})`}>
      <text
        x="0"
        y="-4"
        textAnchor={anchor}
        className={`font-mono text-[8.5px] uppercase tracking-[0.11em] ${
          active ? 'fill-[#1A1A19] font-semibold' : 'fill-[#8A8780]'
        }`}
      >
        {label}
        {locked ? ' • LOCKED' : ''}
      </text>
      <text
        x="0"
        y="9"
        textAnchor={anchor}
        className={`text-[10px] ${
          active ? 'fill-[#1A1A19] font-semibold' : 'fill-[#4B4945] font-medium'
        }`}
      >
        {colorName}
      </text>
    </g>
  );
}

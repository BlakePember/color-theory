export interface HslColor {
  /** Hue in degrees 0-360 */
  h: number;
  /** Saturation 0-100 */
  s: number;
  /** Lightness 0-100 */
  l: number;
}

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export type SaturationLevel = 'neutral' | 'muted' | 'vibrant' | 'high-sat' | 'neon';

export type WheelRelationship =
  | 'achromatic'
  | 'monochrome'
  | 'analogous'
  | 'complementary'
  | 'split-complementary'
  | 'triadic'
  | 'unrelated';

const HEX_6_RE = /^#[0-9a-fA-F]{6}$/;

export function isCustomHexId(id: string): boolean {
  return HEX_6_RE.test(id.trim());
}

export function normalizeHex(input: string): string | null {
  const cleaned = input.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const expanded = cleaned
      .split('')
      .map((ch) => ch + ch)
      .join('');
    return `#${expanded.toUpperCase()}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toUpperCase()}`;
  }
  return null;
}

export function hexToRgb(hex: string): RgbColor {
  const norm = normalizeHex(hex) ?? '#808080';
  const num = parseInt(norm.slice(1), 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, '0')
      .toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function rgbToHsl(r: number, g: number, b: number): HslColor {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  const l = (max + min) / 2;

  let h = 0;
  let s = 0;

  if (d !== 0) {
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60;
        break;
      case gn:
        h = ((bn - rn) / d + 2) * 60;
        break;
      case bn:
        h = ((rn - gn) / d + 4) * 60;
        break;
    }
  }

  return {
    h: Math.round(h) % 360,
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function hslToRgb(h: number, s: number, l: number): RgbColor {
  const hn = ((h % 360) + 360) % 360;
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const ln = Math.max(0, Math.min(100, l)) / 100;

  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
  const m = ln - c / 2;

  let r1 = 0;
  let g1 = 0;
  let b1 = 0;

  if (hn < 60) {
    [r1, g1, b1] = [c, x, 0];
  } else if (hn < 120) {
    [r1, g1, b1] = [x, c, 0];
  } else if (hn < 180) {
    [r1, g1, b1] = [0, c, x];
  } else if (hn < 240) {
    [r1, g1, b1] = [0, x, c];
  } else if (hn < 300) {
    [r1, g1, b1] = [x, 0, c];
  } else {
    [r1, g1, b1] = [c, 0, x];
  }

  return {
    r: Math.round((r1 + m) * 255),
    g: Math.round((g1 + m) * 255),
    b: Math.round((b1 + m) * 255),
  };
}

export function hexToHsl(hex: string): HslColor {
  const { r, g, b } = hexToRgb(hex);
  return rgbToHsl(r, g, b);
}

export function hslToHex(h: number, s: number, l: number): string {
  const { r, g, b } = hslToRgb(h, s, l);
  return rgbToHex(r, g, b);
}

/** Perceptual brightness (0-100) accounting for human luminance sensitivity */
export function getPerceivedLightness(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  return Math.round((0.299 * r + 0.587 * g + 0.114 * b) / 2.55);
}

/** Biconical chroma (0-100): accurately separates dark rich tones from bright neons */
export function getChroma(hsl: HslColor): number {
  return Math.round((1 - Math.abs(2 * (hsl.l / 100) - 1)) * hsl.s);
}

export function classifySaturation(hsl: HslColor): SaturationLevel {
  const chroma = getChroma(hsl);
  if (hsl.s <= 12 || chroma <= 10) return 'neutral';
  if (chroma >= 72 || (hsl.s >= 82 && hsl.l >= 36 && hsl.l <= 78)) return 'neon';
  if (chroma >= 58 || (hsl.s >= 68 && hsl.l >= 32 && hsl.l <= 76)) return 'high-sat';
  if (chroma >= 38) return 'vibrant';
  return 'muted';
}

/**
 * Maps standard RGB/HSL hue (0-360) onto the artistic RYB menswear color wheel
 * so Blue<->Orange, Red<->Green, Yellow<->Purple, and Teal<->Rust align accurately.
 */
export function hslHueToRyb(h: number): number {
  const hue = ((h % 360) + 360) % 360;
  const stops: [number, number][] = [
    [0, 0],
    [30, 60],
    [60, 120],
    [120, 180],
    [180, 210],
    [240, 240],
    [300, 300],
    [360, 360],
  ];
  for (let i = 0; i < stops.length - 1; i++) {
    const [h0, r0] = stops[i];
    const [h1, r1] = stops[i + 1];
    if (hue >= h0 && hue <= h1) {
      const t = (hue - h0) / (h1 - h0);
      return r0 + t * (r1 - r0);
    }
  }
  return hue;
}

export function circularHueDistance(a: number, b: number): number {
  const diff = Math.abs(a - b) % 360;
  return diff > 180 ? 360 - diff : diff;
}

export function rybHueDistance(hslHueA: number, hslHueB: number): number {
  return circularHueDistance(hslHueToRyb(hslHueA), hslHueToRyb(hslHueB));
}

export function getWheelRelationship(
  hslA: HslColor,
  hslB: HslColor
): { relationship: WheelRelationship; rybAngle: number } {
  if (hslA.s <= 11 || hslB.s <= 11 || getChroma(hslA) <= 9 || getChroma(hslB) <= 9) {
    return { relationship: 'achromatic', rybAngle: 0 };
  }
  const dist = Math.round(rybHueDistance(hslA.h, hslB.h));
  if (dist <= 20) return { relationship: 'monochrome', rybAngle: dist };
  if (dist <= 65) return { relationship: 'analogous', rybAngle: dist };
  if (dist >= 148) return { relationship: 'complementary', rybAngle: dist };
  if (dist >= 126) return { relationship: 'split-complementary', rybAngle: dist };
  if (dist >= 104) return { relationship: 'triadic', rybAngle: dist };
  return { relationship: 'unrelated', rybAngle: dist };
}

export function inferUndertoneFromHsl(hsl: HslColor): 'warm' | 'cool' | 'neutral' {
  if (hsl.l <= 13 || hsl.l >= 95 || hsl.s <= 5) return 'neutral';
  if (hsl.s <= 12) {
    if ((hsl.h >= 15 && hsl.h <= 75) || hsl.h >= 352) return 'warm';
    if (hsl.h >= 175 && hsl.h <= 275) return 'cool';
    return 'neutral';
  }
  // Warm spectrum: coral-red through orange, ochre, yellow, olive/moss
  if (hsl.h < 95 || hsl.h >= 352) return 'warm';
  // Cool spectrum: sage, forest, teal, cyan, blue, indigo, purple, mauve, berry/burgundy
  return 'cool';
}

/** Pulls an overly saturated or neon custom color into a refined wearable menswear tone */
export function muteHexForMenswear(hex: string): string {
  const hsl = hexToHsl(hex);
  const nextS = Math.min(hsl.s, hsl.h >= 48 && hsl.h <= 155 ? 34 : 42);
  const nextL = Math.max(22, Math.min(68, hsl.l));
  return hslToHex(hsl.h, nextS, nextL);
}

/** Generates a human-friendly menswear descriptor for any custom HSL color */
export function describeCustomColorName(hsl: HslColor): { name: string; shortName: string } {
  const { h, s, l } = hsl;

  if (s <= 9) {
    if (l >= 93) return { name: 'Custom Off-White', shortName: 'Off-White' };
    if (l >= 72) return { name: 'Custom Light Gray', shortName: 'Light Gray' };
    if (l >= 44) return { name: 'Custom Mid Gray', shortName: 'Mid Gray' };
    if (l >= 20) return { name: 'Custom Dark Charcoal', shortName: 'Dark Gray' };
    return { name: 'Custom Deep Black', shortName: 'Deep Black' };
  }

  let baseHue = 'Red';
  if (h >= 345 || h < 12) baseHue = l > 65 ? 'Rose' : s < 35 ? 'Clay Red' : 'Red';
  else if (h < 25) baseHue = l < 42 ? 'Rust' : 'Coral';
  else if (h < 42) baseHue = l < 36 ? 'Brown' : s < 45 ? 'Tan' : 'Orange';
  else if (h < 56) baseHue = l < 48 ? 'Ochre' : s < 42 ? 'Sand' : 'Gold';
  else if (h < 74) baseHue = s < 42 ? 'Olive' : 'Yellow';
  else if (h < 102) baseHue = s < 45 ? 'Olive' : 'Lime';
  else if (h < 150) baseHue = s < 35 ? 'Sage' : 'Green';
  else if (h < 176) baseHue = s < 38 ? 'Seafoam' : 'Mint';
  else if (h < 198) baseHue = l < 45 ? 'Teal' : 'Cyan';
  else if (h < 228) baseHue = l < 30 ? 'Navy' : s < 40 ? 'Slate' : 'Blue';
  else if (h < 258) baseHue = l < 32 ? 'Indigo' : 'Cobalt';
  else if (h < 292) baseHue = l < 38 ? 'Plum' : 'Violet';
  else if (h < 326) baseHue = s < 36 ? 'Mauve' : 'Magenta';
  else baseHue = s < 42 ? 'Dusty Rose' : 'Berry';

  const satLevel = classifySaturation(hsl);
  let prefix = '';
  if (satLevel === 'neon') prefix = 'Neon ';
  else if (satLevel === 'high-sat') prefix = 'Vivid ';
  else if (l <= 26) prefix = 'Deep ';
  else if (l >= 76) prefix = 'Pale ';
  else if (s <= 26) prefix = 'Muted ';
  else if (l >= 60) prefix = 'Soft ';

  const shortName = `${prefix}${baseHue}`.trim();
  return {
    name: `Custom ${shortName}`,
    shortName,
  };
}

/** Perceptual Euclidean distance in HSL/RGB space for suggesting closest curated menswear swaps */
export function colorPerceptualDistance(hexA: string, hexB: string): number {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const rMean = (a.r + b.r) / 2;
  const dr = a.r - b.r;
  const dg = a.g - b.g;
  const db = a.b - b.b;
  // Redmean weighted RGB distance (very close to CIE perceptual spacing)
  return Math.sqrt(
    (2 + rMean / 256) * dr * dr +
      4 * dg * dg +
      (2 + (255 - rMean) / 256) * db * db
  );
}

/** Converts sRGB hex to CIE L*a*b* (D65) for accurate Fabric Shade Identifier matching */
export function hexToLab(hex: string): { l: number; a: number; b: number } {
  const { r, g, b } = hexToRgb(hex);
  const toLinear = (c: number) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  const rl = toLinear(r);
  const gl = toLinear(g);
  const bl = toLinear(b);

  const x = (rl * 0.4124564 + gl * 0.3575761 + bl * 0.1804375) / 0.95047;
  const y = rl * 0.2126729 + gl * 0.7151522 + bl * 0.072175;
  const z = (rl * 0.0193339 + gl * 0.119192 + bl * 0.9503041) / 1.08883;

  const f = (t: number) =>
    t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;

  const fx = f(x);
  const fy = f(y);
  const fz = f(z);

  return {
    l: 116 * fy - 16,
    a: 500 * (fx - fy),
    b: 200 * (fy - fz),
  };
}

/** Perceptual CIE ΔE distance in L*a*b* space */
export function colorLabDistance(hexA: string, hexB: string): number {
  const a = hexToLab(hexA);
  const b = hexToLab(hexB);
  const dl = a.l - b.l;
  const da = a.a - b.a;
  const db = a.b - b.b;
  return Math.sqrt(dl * dl + da * da + db * db);
}

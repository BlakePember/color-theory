import { OutfitState } from './colors';
import { isValidTrouserBreak } from './fitsAndFabrics';
import { cloneOutfitState } from './savedOutfits';

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToBytes(str: string): Uint8Array {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Encodes an OutfitState (garments, colors incl. custom HSL hex, patterns,
 * fits, fabrics, and all active accessories) into a compact URL-safe token.
 */
export function encodeOutfitToShareParam(outfit: OutfitState): string {
  const clean = cloneOutfitState(outfit);
  // Strip default no-op fields to keep links compact and tidy
  const compact: Record<string, unknown> = {
    hj: clean.hasJacket ? 1 : 0,
    j: clean.jacket,
    ot: clean.outerType,
    hm: clean.hasMidLayer ? 1 : 0,
    m: clean.midLayer,
    mt: clean.midType,
    t: clean.top,
    bt: clean.baseType,
    hb: clean.hasBelt ? 1 : 0,
    bl: clean.belt,
    b: clean.bottoms,
    bot: clean.bottomsType,
    s: clean.shoes,
    st: clean.shoesType,
  };

  if (clean.patterns && Object.keys(clean.patterns).length > 0) {
    compact.p = clean.patterns;
  }
  if (clean.fits && (clean.fits.top !== 'regular' || clean.fits.bottoms !== 'regular')) {
    compact.fi = clean.fits;
  }
  if (clean.fabrics && Object.keys(clean.fabrics).length > 0) {
    compact.fa = clean.fabrics;
  }
  if (clean.trouserBreak && clean.trouserBreak !== 'quarter') {
    compact.tb = clean.trouserBreak;
  }
  if (clean.accessories) {
    const a = clean.accessories;
    const accCompact: Record<string, unknown> = {};
    if (a.neckwear && a.neckwear.type !== 'none') accCompact.n = a.neckwear;
    if (a.beltStyle && a.beltStyle !== 'none') {
      accCompact.bs = a.beltStyle;
      accCompact.bm = a.beltMetal;
    }
    if (a.watch && a.watch.type !== 'none') accCompact.w = a.watch;
    if (a.hardwareFinish) accCompact.hf = a.hardwareFinish;
    if (a.pocketSquare && a.pocketSquare.enabled) accCompact.ps = a.pocketSquare;
    if (a.headwear && a.headwear.type !== 'none') accCompact.h = a.headwear;
    if (a.eyewear && a.eyewear.style !== 'none') accCompact.ew = a.eyewear;
    if (a.socks) accCompact.sk = a.socks;
    if (Object.keys(accCompact).length > 0) compact.a = accCompact;
  }

  const json = JSON.stringify(compact);
  const bytes = new TextEncoder().encode(json);
  return bytesToBase64Url(bytes);
}

export function decodeOutfitFromShareParam(param: string): OutfitState | null {
  try {
    if (!param || param.length > 4096) return null;
    const bytes = base64UrlToBytes(param.trim());
    const json = new TextDecoder().decode(bytes);
    const d = JSON.parse(json) as Record<string, unknown>;
    if (!d || typeof d !== 'object') return null;
    if (typeof d.t !== 'string' || typeof d.b !== 'string' || typeof d.s !== 'string') {
      return null;
    }

    const rawAcc = (d.a && typeof d.a === 'object' ? d.a : {}) as Record<string, unknown>;
    const hydrated: OutfitState = {
      hasJacket: Boolean(d.hj),
      jacket: typeof d.j === 'string' ? d.j : 'navy',
      outerType: typeof d.ot === 'string' ? (d.ot as OutfitState['outerType']) : 'none',
      hasMidLayer: Boolean(d.hm),
      midLayer: typeof d.m === 'string' ? d.m : 'oatmeal',
      midType: typeof d.mt === 'string' ? (d.mt as OutfitState['midType']) : 'none',
      top: d.t,
      baseType: typeof d.bt === 'string' ? (d.bt as OutfitState['baseType']) : 'tshirt',
      hasBelt: Boolean(d.hb),
      belt: typeof d.bl === 'string' ? d.bl : 'chocolate',
      bottoms: d.b,
      bottomsType: typeof d.bot === 'string' ? (d.bot as OutfitState['bottomsType']) : 'chinos',
      shoes: d.s,
      shoesType: typeof d.st === 'string' ? (d.st as OutfitState['shoesType']) : 'sneakers',
      patterns:
        d.p && typeof d.p === 'object'
          ? (d.p as OutfitState['patterns'])
          : {},
      fits:
        d.fi && typeof d.fi === 'object'
          ? (d.fi as OutfitState['fits'])
          : { top: 'regular', bottoms: 'regular' },
      fabrics:
        d.fa && typeof d.fa === 'object'
          ? (d.fa as OutfitState['fabrics'])
          : {},
      trouserBreak: isValidTrouserBreak(d.tb) ? d.tb : 'quarter',
      accessories: {
        neckwear: rawAcc.n as NonNullable<OutfitState['accessories']>['neckwear'],
        beltStyle:
          typeof rawAcc.bs === 'string'
            ? (rawAcc.bs as NonNullable<OutfitState['accessories']>['beltStyle'])
            : Boolean(d.hb)
            ? 'casual-leather'
            : 'none',
        beltMetal:
          rawAcc.bm === 'gold' || rawAcc.bm === 'silver' ? rawAcc.bm : undefined,
        watch: rawAcc.w as NonNullable<OutfitState['accessories']>['watch'],
        hardwareFinish:
          rawAcc.hf === 'gold' || rawAcc.hf === 'silver' ? rawAcc.hf : undefined,
        pocketSquare: rawAcc.ps as NonNullable<OutfitState['accessories']>['pocketSquare'],
        headwear: rawAcc.h as NonNullable<OutfitState['accessories']>['headwear'],
        eyewear: rawAcc.ew as NonNullable<OutfitState['accessories']>['eyewear'],
        socks: rawAcc.sk as NonNullable<OutfitState['accessories']>['socks'],
      },
    };

    return cloneOutfitState(hydrated);
  } catch {
    return null;
  }
}

export function buildShareableOutfitUrl(outfit: OutfitState): string {
  const token = encodeOutfitToShareParam(outfit);
  if (typeof window === 'undefined') {
    return `https://fashion.blakepember.net/?fit=${token}`;
  }
  const url = new URL(window.location.href);
  url.searchParams.set('fit', token);
  url.hash = '';
  return url.toString();
}

export function readSharedOutfitFromLocation(): OutfitState | null {
  if (typeof window === 'undefined') return null;
  try {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('fit');
    if (!token) return null;
    return decodeOutfitFromShareParam(token);
  } catch {
    return null;
  }
}

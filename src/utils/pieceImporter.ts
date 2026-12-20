import {
  FabricType,
  GARMENT_COLORS,
  GarmentColor,
  GarmentFitType,
  GarmentPatternType,
  findNearestFashionShade,
} from '../data/colors';
import { colorLabDistance } from '../data/colorMath';
import {
  ClosetSlot,
  sanitizeStoreUrl,
  suggestClosetNickname,
} from '../data/closet';

export interface ExtractedGarmentColor {
  rawHex: string;
  nearestShade: GarmentColor;
  familyLabel: string;
  distance: number;
  sharePct: number;
}

export interface ParsedStoreProduct {
  sanitizedUrl: string;
  storeHost: string;
  slot: ClosetSlot;
  garmentType: string;
  colorId: string;
  fabric: FabricType;
  pattern: GarmentPatternType;
  fit: GarmentFitType;
  nickname: string;
  detectedTags: string[];
}

function rgbToHex(r: number, g: number, b: number): string {
  const toByte = (v: number) =>
    Math.max(0, Math.min(255, Math.round(v)))
      .toString(16)
      .padStart(2, '0');
  return `#${toByte(r)}${toByte(g)}${toByte(b)}`.toUpperCase();
}

/**
 * Extracts the top 3–4 perceptually distinct dominant garment colors from the
 * central 40% crop of an RGBA pixel buffer (avoiding background edges/hangers)
 * and matches each through the Fabric Shade Identifier.
 */
export function extractDominantColorsFromPixels(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
  maxColors = 4
): ExtractedGarmentColor[] {
  if (width <= 0 || height <= 0 || rgba.length < 4) return [];

  // Sample strictly within the central 40% region (30%..70% on both X and Y)
  const xStart = Math.floor(width * 0.3);
  const xEnd = Math.max(xStart + 1, Math.ceil(width * 0.7));
  const yStart = Math.floor(height * 0.3);
  const yEnd = Math.max(yStart + 1, Math.ceil(height * 0.7));

  const totalRegionPixels = (xEnd - xStart) * (yEnd - yStart);
  const stride = Math.max(1, Math.floor(Math.sqrt(totalRegionPixels / 3600)));

  interface Bucket {
    rSum: number;
    gSum: number;
    bSum: number;
    count: number;
  }

  const buckets = new Map<number, Bucket>();
  let totalSampled = 0;
  let nearWhiteCount = 0;

  for (let y = yStart; y < yEnd; y += stride) {
    for (let x = xStart; x < xEnd; x += stride) {
      const idx = (y * width + x) * 4;
      const a = rgba[idx + 3];
      if (a < 180) continue;
      const r = rgba[idx];
      const g = rgba[idx + 1];
      const b = rgba[idx + 2];

      totalSampled++;
      if (r >= 244 && g >= 244 && b >= 244) nearWhiteCount++;

      // 16-bin quantization per channel (16x16x16 = 4096 cells)
      const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
      const existing = buckets.get(key);
      if (existing) {
        existing.rSum += r;
        existing.gSum += g;
        existing.bSum += b;
        existing.count++;
      } else {
        buckets.set(key, { rSum: r, gSum: g, bSum: b, count: 1 });
      }
    }
  }

  if (totalSampled === 0) return [];

  const mostlyWhiteGarment = nearWhiteCount / totalSampled >= 0.62;

  const candidates = Array.from(buckets.values())
    .map((b) => {
      const r = b.rSum / b.count;
      const g = b.gSum / b.count;
      const bVal = b.bSum / b.count;
      const hex = rgbToHex(r, g, bVal);
      const isStudioWhite = r >= 246 && g >= 246 && bVal >= 246;
      // Gently de-prioritize blown-out studio glare when garment is clearly colored
      const weight =
        isStudioWhite && !mostlyWhiteGarment ? b.count * 0.25 : b.count;
      return { hex, count: b.count, weight };
    })
    .sort((a, b) => b.weight - a.weight);

  const selected: { hex: string; count: number }[] = [];
  for (const cand of candidates) {
    if (selected.length >= maxColors) break;
    const tooClose = selected.some(
      (picked) => colorLabDistance(picked.hex, cand.hex) < 15
    );
    if (!tooClose) {
      selected.push({ hex: cand.hex, count: cand.count });
    }
  }

  // Fallback if image is almost pure solid color (still ensure at least 1 result)
  if (selected.length === 0 && candidates.length > 0) {
    selected.push({ hex: candidates[0].hex, count: candidates[0].count });
  }

  return selected.map((entry) => {
    const match = findNearestFashionShade(entry.hex);
    return {
      rawHex: entry.hex,
      nearestShade: match.shade,
      familyLabel: match.familyLabel,
      distance: match.distance,
      sharePct: Math.max(1, Math.round((entry.count / totalSampled) * 100)),
    };
  });
}

/** Samples a clean 3x3 averaged RGB hex around a clicked normalized coordinate (nx, ny in 0..1) */
export function samplePixelHexFromCanvas(
  canvas: HTMLCanvasElement,
  nx: number,
  ny: number
): ExtractedGarmentColor | null {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx || canvas.width <= 0 || canvas.height <= 0) return null;

  const cx = Math.max(0, Math.min(canvas.width - 1, Math.round(nx * (canvas.width - 1))));
  const cy = Math.max(0, Math.min(canvas.height - 1, Math.round(ny * (canvas.height - 1))));

  const x0 = Math.max(0, cx - 1);
  const y0 = Math.max(0, cy - 1);
  const sw = Math.min(3, canvas.width - x0);
  const sh = Math.min(3, canvas.height - y0);

  const data = ctx.getImageData(x0, y0, sw, sh).data;
  let r = 0;
  let g = 0;
  let b = 0;
  let count = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 100) continue;
    r += data[i];
    g += data[i + 1];
    b += data[i + 2];
    count++;
  }
  if (count === 0) return null;

  const rawHex = rgbToHex(r / count, g / count, b / count);
  const match = findNearestFashionShade(rawHex);
  return {
    rawHex,
    nearestShade: match.shade,
    familyLabel: match.familyLabel,
    distance: match.distance,
    sharePct: 100,
  };
}

/**
 * Compresses an HTMLImageElement into a lightweight thumbnail data URL
 * (max ~240px width, WebP at 0.7 quality with JPEG 0.7 fallback) suitable for localStorage.
 */
export function compressImageToThumbnail(
  img: HTMLImageElement,
  maxWidth = 240,
  maxHeight = 320,
  quality = 0.7
): string {
  const nw = img.naturalWidth || img.width || 240;
  const nh = img.naturalHeight || img.height || 240;
  const scale = Math.min(1, maxWidth / nw, maxHeight / nh);
  const w = Math.max(1, Math.round(nw * scale));
  const h = Math.max(1, Math.round(nh * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);

  const webp = canvas.toDataURL('image/webp', quality);
  if (webp.startsWith('data:image/webp')) {
    return webp;
  }
  return canvas.toDataURL('image/jpeg', quality);
}

/** Loads a Blob/File into an HTMLImageElement, draws onto a sampling canvas, extracts colors & creates compressed thumbnail */
export async function analyzeUploadedImageFile(file: Blob): Promise<{
  previewCanvas: HTMLCanvasElement;
  thumbnailDataUrl: string;
  extractedColors: ExtractedGarmentColor[];
  naturalWidth: number;
  naturalHeight: number;
}> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not decode uploaded image'));
      el.src = objectUrl;
    });

    const nw = img.naturalWidth || img.width;
    const nh = img.naturalHeight || img.height;

    // Render to working canvas (capped at 640px for fast eyedropper & extraction)
    const workScale = Math.min(1, 640 / Math.max(nw, nh));
    const ww = Math.max(1, Math.round(nw * workScale));
    const wh = Math.max(1, Math.round(nh * workScale));

    const previewCanvas = document.createElement('canvas');
    previewCanvas.width = ww;
    previewCanvas.height = wh;
    const ctx = previewCanvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) throw new Error('Canvas 2D context unavailable');
    ctx.drawImage(img, 0, 0, ww, wh);

    const imgData = ctx.getImageData(0, 0, ww, wh);
    const extractedColors = extractDominantColorsFromPixels(
      imgData.data,
      ww,
      wh,
      4
    );
    const thumbnailDataUrl = compressImageToThumbnail(img, 240, 320, 0.7);

    return {
      previewCanvas,
      thumbnailDataUrl,
      extractedColors,
      naturalWidth: nw,
      naturalHeight: nh,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

// =========================================================================
// STORE LINK (URL) KEYWORD PARSER
// =========================================================================

const GARMENT_KEYWORD_RULES: {
  phrases: string[];
  slot: ClosetSlot;
  garmentType: string;
  label: string;
  defaultFabric?: FabricType;
}[] = [
  // Outer Layers (most specific first)
  { phrases: ['tuxedo jacket', 'dinner jacket', 'tuxedo'], slot: 'jacket', garmentType: 'tuxedo-jacket', label: 'Tuxedo Jacket', defaultFabric: 'wool-tweed' },
  { phrases: ['double breasted', 'double-breasted'], slot: 'jacket', garmentType: 'double-breasted', label: 'Double-Breasted Jacket', defaultFabric: 'wool-tweed' },
  { phrases: ['suit jacket', 'suit coat'], slot: 'jacket', garmentType: 'suit-jacket', label: 'Suit Jacket', defaultFabric: 'wool-tweed' },
  { phrases: ['blazer', 'sport coat', 'sportcoat', 'hopsack'], slot: 'jacket', garmentType: 'blazer', label: 'Blazer', defaultFabric: 'wool-tweed' },
  { phrases: ['denim jacket', 'trucker jacket', 'jean jacket'], slot: 'jacket', garmentType: 'denim-jacket', label: 'Denim Jacket', defaultFabric: 'denim' },
  { phrases: ['bomber', 'harrington', 'flight jacket'], slot: 'jacket', garmentType: 'bomber', label: 'Bomber Jacket', defaultFabric: 'cotton' },
  { phrases: ['overcoat', 'topcoat', 'peacoat', 'trench coat', 'trench', 'mac coat', 'car coat'], slot: 'jacket', garmentType: 'overcoat', label: 'Overcoat', defaultFabric: 'wool-tweed' },
  { phrases: ['overshirt', 'shacket', 'chore coat', 'chore jacket', 'work jacket', 'field jacket', 'shirt jacket'], slot: 'jacket', garmentType: 'overshirt', label: 'Overshirt', defaultFabric: 'cotton' },

  // Mid Layers
  { phrases: ['turtleneck', 'rollneck', 'roll neck'], slot: 'midLayer', garmentType: 'turtleneck', label: 'Turtleneck', defaultFabric: 'knit' },
  { phrases: ['mock neck', 'mockneck'], slot: 'midLayer', garmentType: 'mock-neck', label: 'Mock Neck', defaultFabric: 'knit' },
  { phrases: ['quarter zip', 'quarter-zip', 'half zip', 'half-zip', 'q-zip'], slot: 'midLayer', garmentType: 'quarter-zip', label: 'Quarter-Zip', defaultFabric: 'knit' },
  { phrases: ['sweater polo', 'knit polo', 'collared knit'], slot: 'midLayer', garmentType: 'collared-knit', label: 'Collared Knit', defaultFabric: 'knit' },
  { phrases: ['sweater vest', 'knit vest'], slot: 'midLayer', garmentType: 'sweater-vest', label: 'Sweater Vest', defaultFabric: 'knit' },
  { phrases: ['waistcoat', 'suit vest', 'vest'], slot: 'midLayer', garmentType: 'waistcoat', label: 'Waistcoat', defaultFabric: 'wool-tweed' },
  { phrases: ['cardigan'], slot: 'midLayer', garmentType: 'cardigan', label: 'Cardigan', defaultFabric: 'knit' },
  { phrases: ['hoodie', 'hooded sweatshirt'], slot: 'midLayer', garmentType: 'hoodie', label: 'Hoodie', defaultFabric: 'cotton' },
  { phrases: ['crewneck', 'crew neck', 'sweater', 'jumper', 'pullover', 'sweatshirt', 'cashmere'], slot: 'midLayer', garmentType: 'crewneck', label: 'Crewneck Sweater', defaultFabric: 'knit' },

  // Base Tops
  { phrases: ['tuxedo shirt', 'wing collar', 'pleated shirt'], slot: 'top', garmentType: 'tuxedo-shirt', label: 'Tuxedo Shirt', defaultFabric: 'cotton' },
  { phrases: ['oxford', 'ocbd', 'button down', 'button-down', 'bd shirt'], slot: 'top', garmentType: 'oxford', label: 'Oxford Button-Down', defaultFabric: 'cotton' },
  { phrases: ['dress shirt', 'poplin shirt', 'spread collar', 'twill shirt', 'formal shirt'], slot: 'top', garmentType: 'dress-shirt', label: 'Dress Shirt', defaultFabric: 'cotton' },
  { phrases: ['hawaiian', 'camp collar', 'camp-collar', 'aloha', 'resort shirt', 'bowling shirt'], slot: 'top', garmentType: 'hawaiian', label: 'Camp-Collar Shirt', defaultFabric: 'linen' },
  { phrases: ['polo'], slot: 'top', garmentType: 'polo', label: 'Polo', defaultFabric: 'cotton' },
  { phrases: ['henley'], slot: 'top', garmentType: 'henley', label: 'Henley', defaultFabric: 'cotton' },
  { phrases: ['t-shirt', 'tshirt', 'tee', 'heavyweight tee', 'pocket tee'], slot: 'top', garmentType: 'tshirt', label: 'T-Shirt', defaultFabric: 'cotton' },

  // Bottoms
  { phrases: ['denim short', 'jean short', 'jort'], slot: 'bottoms', garmentType: 'denim-shorts', label: 'Denim Shorts', defaultFabric: 'denim' },
  { phrases: ['linen short'], slot: 'bottoms', garmentType: 'linen-shorts', label: 'Linen Shorts', defaultFabric: 'linen' },
  { phrases: ['swim trunk', 'swim short', 'boardshort', 'swimwear'], slot: 'bottoms', garmentType: 'swim-trunks', label: 'Swim Trunks', defaultFabric: 'cotton' },
  { phrases: ['athletic short', 'running short', 'gym short', 'training short', 'sweatshort'], slot: 'bottoms', garmentType: 'athletic-shorts', label: 'Athletic Shorts', defaultFabric: 'cotton' },
  { phrases: ['chino short', 'tailored short', 'shorts', 'short'], slot: 'bottoms', garmentType: 'chino-shorts', label: 'Chino Shorts', defaultFabric: 'cotton' },
  { phrases: ['tuxedo trouser', 'tuxedo pant'], slot: 'bottoms', garmentType: 'tuxedo-trousers', label: 'Tuxedo Trousers', defaultFabric: 'wool-tweed' },
  { phrases: ['pleated trouser', 'pleated pant', 'pleated'], slot: 'bottoms', garmentType: 'pleated-dress', label: 'Pleated Trousers', defaultFabric: 'wool-tweed' },
  { phrases: ['suit trouser', 'suit pant', 'dress trouser', 'dress pant', 'slacks'], slot: 'bottoms', garmentType: 'suit-trousers', label: 'Suit Trousers', defaultFabric: 'wool-tweed' },
  { phrases: ['wool trouser', 'wool pant', 'flannel trouser', 'flannel pant'], slot: 'bottoms', garmentType: 'wool-trousers', label: 'Wool Trousers', defaultFabric: 'wool-tweed' },
  { phrases: ['jeans', 'jean', 'selvedge', 'denim pant', 'denim', '501', '511'], slot: 'bottoms', garmentType: 'jeans', label: 'Jeans', defaultFabric: 'denim' },
  { phrases: ['chino', 'chinos', 'khaki pant', 'twill pant', 'trouser', 'pants', 'pant'], slot: 'bottoms', garmentType: 'chinos', label: 'Chinos', defaultFabric: 'cotton' },

  // Footwear
  { phrases: ['chelsea boot', 'chelsea'], slot: 'shoes', garmentType: 'chelsea-boots', label: 'Chelsea Boots', defaultFabric: 'smooth-leather' },
  { phrases: ['chukka', 'desert boot'], slot: 'shoes', garmentType: 'chukka-boots', label: 'Chukka Boots', defaultFabric: 'suede' },
  { phrases: ['work boot', 'service boot', 'combat boot', 'lace up boot', 'moc toe', 'boot', 'boots'], slot: 'shoes', garmentType: 'work-boots', label: 'Work Boots', defaultFabric: 'smooth-leather' },
  { phrases: ['loafer', 'loafers', 'penny loafer', 'tassel loafer', 'moccasin'], slot: 'shoes', garmentType: 'loafers', label: 'Loafers', defaultFabric: 'smooth-leather' },
  { phrases: ['dress shoe', 'cap toe', 'wholecut', 'derby', 'brogue', 'monk strap', 'oxford shoe'], slot: 'shoes', garmentType: 'dress-shoes', label: 'Dress Shoes', defaultFabric: 'smooth-leather' },
  { phrases: ['boat shoe', 'espadrille'], slot: 'shoes', garmentType: 'boat-shoes', label: 'Boat Shoes', defaultFabric: 'suede' },
  { phrases: ['sandal', 'slide', 'birkenstock'], slot: 'shoes', garmentType: 'sandals', label: 'Sandals', defaultFabric: 'suede' },
  { phrases: ['chunky sneaker', 'dad shoe', 'runner'], slot: 'shoes', garmentType: 'chunky-sneakers', label: 'Chunky Sneakers', defaultFabric: 'smooth-leather' },
  { phrases: ['sneaker', 'sneakers', 'trainer', 'low top', 'court shoe'], slot: 'shoes', garmentType: 'sneakers', label: 'Minimalist Sneakers', defaultFabric: 'smooth-leather' },

  // Accessories
  { phrases: ['braided belt', 'woven belt'], slot: 'belt', garmentType: 'braided', label: 'Braided Belt', defaultFabric: 'cotton' },
  { phrases: ['dress belt'], slot: 'belt', garmentType: 'dress-leather', label: 'Dress Belt', defaultFabric: 'smooth-leather' },
  { phrases: ['belt'], slot: 'belt', garmentType: 'casual-leather', label: 'Leather Belt', defaultFabric: 'smooth-leather' },
  { phrases: ['bow tie', 'bowtie'], slot: 'neckwear', garmentType: 'bow-tie', label: 'Bow Tie', defaultFabric: 'cotton' },
  { phrases: ['knit tie'], slot: 'neckwear', garmentType: 'knit-tie', label: 'Knit Tie', defaultFabric: 'knit' },
  { phrases: ['necktie', 'silk tie', 'tie'], slot: 'neckwear', garmentType: 'necktie', label: 'Necktie', defaultFabric: 'cotton' },
  { phrases: ['scarf'], slot: 'neckwear', garmentType: 'scarf', label: 'Scarf', defaultFabric: 'wool-tweed' },
  { phrases: ['baseball cap', 'dad hat', 'ball cap', 'cap'], slot: 'headwear', garmentType: 'baseball-cap', label: 'Baseball Cap', defaultFabric: 'cotton' },
  { phrases: ['beanie', 'watch cap'], slot: 'headwear', garmentType: 'beanie', label: 'Beanie', defaultFabric: 'knit' },
  { phrases: ['flat cap', 'newsboy'], slot: 'headwear', garmentType: 'flat-cap', label: 'Flat Cap', defaultFabric: 'wool-tweed' },
  { phrases: ['panama hat', 'straw hat', 'panama'], slot: 'headwear', garmentType: 'panama-hat', label: 'Panama Hat', defaultFabric: 'linen' },
  { phrases: ['fedora'], slot: 'headwear', garmentType: 'fedora', label: 'Fedora', defaultFabric: 'wool-tweed' },
  { phrases: ['bucket hat'], slot: 'headwear', garmentType: 'bucket-hat', label: 'Bucket Hat', defaultFabric: 'cotton' },
  // Generic shirt fallback last so jacket/tuxedo/oxford/polo match first
  { phrases: ['shirt'], slot: 'top', garmentType: 'oxford', label: 'Oxford Button-Down', defaultFabric: 'cotton' },
];

const FABRIC_KEYWORD_RULES: { phrases: string[]; fabric: FabricType; label: string }[] = [
  { phrases: ['linen'], fabric: 'linen', label: 'Linen' },
  { phrases: ['corduroy', 'wale cord'], fabric: 'corduroy', label: 'Corduroy' },
  { phrases: ['suede', 'nubuck'], fabric: 'suede', label: 'Suede' },
  { phrases: ['selvedge', 'denim', 'chambray'], fabric: 'denim', label: 'Denim' },
  { phrases: ['tweed', 'wool', 'flannel', 'worsted', 'hopsack', 'cashmere', 'merino'], fabric: 'wool-tweed', label: 'Wool / Tweed' },
  { phrases: ['knit', 'waffle', 'ribbed', 'cable knit'], fabric: 'knit', label: 'Knit' },
  { phrases: ['leather', 'calfskin', 'full grain', 'patent'], fabric: 'smooth-leather', label: 'Smooth Leather' },
  { phrases: ['cotton', 'poplin', 'twill', 'oxford', 'pique'], fabric: 'cotton', label: 'Cotton' },
];

const PATTERN_KEYWORD_RULES: { phrases: string[]; pattern: GarmentPatternType; label: string }[] = [
  { phrases: ['plaid', 'tartan', 'madras', 'buffalo check'], pattern: 'plaid', label: 'Plaid' },
  { phrases: ['gingham', 'windowpane', 'houndstooth', 'glen check', 'check'], pattern: 'gingham', label: 'Gingham / Check' },
  { phrases: ['herringbone', 'chevron'], pattern: 'herringbone', label: 'Herringbone' },
  { phrases: ['tropical', 'floral', 'hibiscus', 'palm'], pattern: 'tropical-floral', label: 'Tropical / Floral' },
  { phrases: ['polka dot', 'micro dot', 'dot'], pattern: 'micro-dot', label: 'Micro-Dot' },
  { phrases: ['breton', 'horizontal stripe', 'rugby stripe'], pattern: 'horizontal-stripes', label: 'Horizontal Stripes' },
  { phrases: ['pinstripe', 'bengal stripe', 'university stripe', 'striped', 'stripe'], pattern: 'vertical-stripes', label: 'Vertical Stripes' },
];

const FIT_KEYWORD_RULES: { phrases: string[]; fit: GarmentFitType; label: string }[] = [
  { phrases: ['slim fit', 'slim', 'skinny', 'tapered', 'tailored fit', 'athletic fit'], fit: 'slim', label: 'Slim' },
  { phrases: ['relaxed fit', 'relaxed', 'loose', 'wide leg', 'oversized', 'boxy', 'baggy'], fit: 'relaxed', label: 'Relaxed' },
  { phrases: ['straight fit', 'straight', 'regular fit', 'classic fit'], fit: 'regular', label: 'Regular' },
];

const EXTRA_COLOR_SYNONYMS: { phrase: string; colorId: string }[] = [
  { phrase: 'raw indigo', colorId: 'indigo-denim' },
  { phrase: 'dark indigo', colorId: 'selvedge-deep-indigo' },
  { phrase: 'dark wash', colorId: 'rinse-dark-wash' },
  { phrase: 'mid wash', colorId: 'mid-denim' },
  { phrase: 'medium wash', colorId: 'mid-denim' },
  { phrase: 'light wash', colorId: 'light-denim' },
  { phrase: 'black denim', colorId: 'pitch-black-denim' },
  { phrase: 'indigo', colorId: 'indigo-denim' },
  { phrase: 'navy', colorId: 'navy' },
  { phrase: 'olive', colorId: 'olive' },
  { phrase: 'khaki', colorId: 'khaki' },
  { phrase: 'charcoal', colorId: 'charcoal' },
  { phrase: 'black', colorId: 'black' },
  { phrase: 'white', colorId: 'white' },
  { phrase: 'gray', colorId: 'oxford-grey' },
  { phrase: 'grey', colorId: 'oxford-grey' },
  { phrase: 'brown', colorId: 'chocolate' },
  { phrase: 'tan', colorId: 'tan' },
  { phrase: 'beige', colorId: 'soft-beige' },
  { phrase: 'blue', colorId: 'slate-blue' },
  { phrase: 'green', colorId: 'forest-green' },
  { phrase: 'red', colorId: 'crimson' },
  { phrase: 'pink', colorId: 'dusty-rose' },
  { phrase: 'purple', colorId: 'plum' },
  { phrase: 'yellow', colorId: 'mustard' },
  { phrase: 'orange', colorId: 'burnt-orange' },
];

function containsPhrase(paddedText: string, phrase: string): boolean {
  const norm = phrase.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  if (!norm) return false;
  return paddedText.includes(` ${norm} `);
}

/**
 * Parses a retailer product URL slug, path segments, and query parameters
 * to automatically infer garment slot, garment type, color, fabric, pattern, and fit.
 */
export function parseStoreProductUrl(rawUrl: string): ParsedStoreProduct | null {
  const sanitizedUrl = sanitizeStoreUrl(rawUrl);
  if (!sanitizedUrl) return null;

  const parsed = new URL(sanitizedUrl);
  const storeHost = parsed.hostname.replace(/^www\./i, '');

  // Combine decoded pathname + query values for rich keyword detection
  let rawSlug = '';
  try {
    rawSlug = decodeURIComponent(`${parsed.pathname} ${parsed.search}`);
  } catch {
    rawSlug = `${parsed.pathname} ${parsed.search}`;
  }

  const normalized = ` ${rawSlug.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()} `;
  const detectedTags: string[] = [];

  // 1. Detect Garment Slot & Type
  let slot: ClosetSlot = 'top';
  let garmentType = 'oxford';
  let defaultFabric: FabricType = 'cotton';

  for (const rule of GARMENT_KEYWORD_RULES) {
    if (rule.phrases.some((p) => containsPhrase(normalized, p))) {
      slot = rule.slot;
      garmentType = rule.garmentType;
      defaultFabric = rule.defaultFabric ?? 'cotton';
      detectedTags.push(rule.label);
      break;
    }
  }

  // 2. Detect Color (exact fashion shade names longest-first, then common synonyms)
  let colorId: string | null = null;
  const shadesByLen = [...GARMENT_COLORS].sort(
    (a, b) => b.name.length - a.name.length
  );
  for (const shade of shadesByLen) {
    if (
      containsPhrase(normalized, shade.name) ||
      (shade.shortName.length >= 4 && containsPhrase(normalized, shade.shortName))
    ) {
      colorId = shade.id;
      detectedTags.push(shade.name);
      break;
    }
  }
  if (!colorId) {
    for (const syn of EXTRA_COLOR_SYNONYMS) {
      if (containsPhrase(normalized, syn.phrase)) {
        colorId = syn.colorId;
        const found = GARMENT_COLORS.find((c) => c.id === syn.colorId);
        detectedTags.push(found ? found.name : syn.phrase);
        break;
      }
    }
  }
  if (!colorId) {
    colorId = slot === 'bottoms' && garmentType === 'jeans' ? 'indigo-denim' : 'navy';
  }

  // 3. Detect Fabric
  let fabric: FabricType = defaultFabric;
  for (const rule of FABRIC_KEYWORD_RULES) {
    if (rule.phrases.some((p) => containsPhrase(normalized, p))) {
      fabric = rule.fabric;
      detectedTags.push(rule.label);
      break;
    }
  }

  // 4. Detect Pattern
  let pattern: GarmentPatternType = 'solid';
  for (const rule of PATTERN_KEYWORD_RULES) {
    if (rule.phrases.some((p) => containsPhrase(normalized, p))) {
      pattern = rule.pattern;
      detectedTags.push(rule.label);
      break;
    }
  }

  // 5. Detect Fit
  let fit: GarmentFitType = 'regular';
  for (const rule of FIT_KEYWORD_RULES) {
    if (rule.phrases.some((p) => containsPhrase(normalized, p))) {
      fit = rule.fit;
      detectedTags.push(`${rule.label} Fit`);
      break;
    }
  }

  const nickname = suggestClosetNickname(slot, garmentType, colorId);

  return {
    sanitizedUrl,
    storeHost,
    slot,
    garmentType,
    colorId,
    fabric,
    pattern,
    fit,
    nickname,
    detectedTags,
  };
}

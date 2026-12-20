import {
  BaseGarmentType,
  BottomsGarmentType,
  GarmentSlot,
  MidGarmentType,
  OuterGarmentType,
  ShoesGarmentType,
} from './garments';

import {
  GarmentPatternType,
  PatternSlot,
  SlotPattern,
  getDefaultPatternColor,
} from './patterns';
import { OutfitAccessories } from './accessories';
import {
  FabricType,
  GarmentFitType,
  OutfitFits,
  inferDefaultFabric,
} from './fitsAndFabrics';
import {
  HslColor,
  classifySaturation,
  colorPerceptualDistance,
  describeCustomColorName,
  getChroma,
  getPerceivedLightness,
  hexToHsl,
  inferUndertoneFromHsl,
  isCustomHexId,
  normalizeHex,
  rybHueDistance,
} from './colorMath';

export type {
  BaseGarmentType,
  BottomsGarmentType,
  FabricType,
  GarmentFitType,
  GarmentPatternType,
  GarmentSlot,
  HslColor,
  MidGarmentType,
  OuterGarmentType,
  OutfitAccessories,
  OutfitFits,
  PatternSlot,
  ShoesGarmentType,
  SlotPattern,
};

export type SwatchGroup = 'neutrals' | 'earth' | 'blues-greens' | 'accents';

export const SWATCH_GROUPS: { id: SwatchGroup; label: string }[] = [
  { id: 'neutrals', label: 'Neutrals' },
  { id: 'earth', label: 'Earth Tones' },
  { id: 'blues-greens', label: 'Blues & Greens' },
  { id: 'accents', label: 'Accents' },
];

export type Undertone = 'warm' | 'cool' | 'neutral';

export type NeutralTier = 'true' | 'wardrobe' | 'accent';

export type ColorCategory =
  | 'core-neutral'
  | 'warm-neutral'
  | 'denim'
  | 'earth-accent'
  | 'cool-accent';

export type HueFamily =
  | 'achromatic'
  | 'blue'
  | 'teal'
  | 'brown-tan'
  | 'green'
  | 'red-burgundy'
  | 'orange-rust'
  | 'yellow-ochre'
  | 'purple'
  | 'pink';

export type ValueBand = 'very-light' | 'light' | 'mid' | 'dark' | 'very-dark';

export interface GarmentColor {
  id: string;
  name: string;
  shortName: string;
  hex: string;
  category: ColorCategory;
  swatchGroup: SwatchGroup;
  neutralTier: NeutralTier;
  undertone: Undertone;
  /** Perceived lightness from 0 (pure black) to 100 (pure white) */
  value: number;
  valueBand: ValueBand;
  hueFamily: HueFamily;
  /** Approximate hue wheel angle (0-360), null for pure achromatic colors */
  hueAngle: number | null;
  commonSlots: GarmentSlot[];
  fabricExample: string;
  /** True when dynamically synthesized from a full-spectrum custom hex */
  isCustom?: boolean;
}

export interface OutfitState {
  hasJacket: boolean;
  jacket: string;
  outerType?: OuterGarmentType;
  hasMidLayer?: boolean;
  midLayer?: string;
  midType?: MidGarmentType;
  top: string;
  baseType?: BaseGarmentType;
  hasBelt?: boolean;
  belt?: string;
  bottoms: string;
  bottomsType?: BottomsGarmentType;
  shoes: string;
  shoesType?: ShoesGarmentType;
  patterns?: Partial<Record<PatternSlot, SlotPattern>>;
  accessories?: OutfitAccessories;
  fits?: Partial<OutfitFits>;
  fabrics?: Partial<Record<GarmentSlot, FabricType>>;
}

export const GARMENT_COLORS: GarmentColor[] = [
  // ==========================================================
  // 1. NEUTRALS (8)
  // ==========================================================
  {
    id: 'white',
    name: 'Pure White',
    shortName: 'Pure White',
    hex: '#F8F8F6',
    category: 'core-neutral',
    swatchGroup: 'neutrals',
    neutralTier: 'true',
    undertone: 'neutral',
    value: 97,
    valueBand: 'very-light',
    hueFamily: 'achromatic',
    hueAngle: null,
    commonSlots: ['top', 'shoes', 'jacket'],
    fabricExample: 'Heavyweight cotton tee, crisp poplin shirt, leather low-tops',
  },
  {
    id: 'ecru',
    name: 'Off-White / Ecru',
    shortName: 'Ecru',
    hex: '#F2EDE2',
    category: 'core-neutral',
    swatchGroup: 'neutrals',
    neutralTier: 'true',
    undertone: 'warm',
    value: 93,
    valueBand: 'very-light',
    hueFamily: 'brown-tan',
    hueAngle: 41,
    commonSlots: ['top', 'bottoms', 'shoes', 'jacket', 'midLayer'],
    fabricExample: 'Raw ecru bull denim, brushed oxford, natural canvas sneakers',
  },
  {
    id: 'cream',
    name: 'Cream',
    shortName: 'Cream',
    hex: '#EFE7D6',
    category: 'core-neutral',
    swatchGroup: 'neutrals',
    neutralTier: 'true',
    undertone: 'warm',
    value: 90,
    valueBand: 'very-light',
    hueFamily: 'brown-tan',
    hueAngle: 40,
    commonSlots: ['top', 'bottoms', 'shoes', 'jacket', 'midLayer', 'belt'],
    fabricExample: 'Cable-knit sweater, soft twill chinos, ivory linen shirt',
  },
  {
    id: 'light-gray',
    name: 'Light Gray',
    shortName: 'Light Gray',
    hex: '#C9CCCF',
    category: 'core-neutral',
    swatchGroup: 'neutrals',
    neutralTier: 'true',
    undertone: 'cool',
    value: 81,
    valueBand: 'light',
    hueFamily: 'achromatic',
    hueAngle: null,
    commonSlots: ['top', 'midLayer', 'bottoms', 'jacket', 'shoes'],
    fabricExample: 'Tropical wool trousers, fine merino crewneck, suede runners',
  },
  {
    id: 'heather-gray',
    name: 'Heather Gray',
    shortName: 'Heather Gray',
    hex: '#A5A8AB',
    category: 'core-neutral',
    swatchGroup: 'neutrals',
    neutralTier: 'true',
    undertone: 'cool',
    value: 66,
    valueBand: 'light',
    hueFamily: 'achromatic',
    hueAngle: null,
    commonSlots: ['top', 'bottoms', 'shoes', 'jacket', 'midLayer'],
    fabricExample: 'Loopwheel hoodie, flannel trousers, marled jersey tee',
  },
  {
    id: 'mid-gray',
    name: 'Mid Gray',
    shortName: 'Mid Gray',
    hex: '#7B7F84',
    category: 'core-neutral',
    swatchGroup: 'neutrals',
    neutralTier: 'true',
    undertone: 'cool',
    value: 52,
    valueBand: 'mid',
    hueFamily: 'achromatic',
    hueAngle: null,
    commonSlots: ['jacket', 'midLayer', 'bottoms', 'top'],
    fabricExample: 'Worsted daytime suit, brushed flannel dress trousers',
  },
  {
    id: 'charcoal',
    name: 'Charcoal',
    shortName: 'Charcoal',
    hex: '#3E4145',
    category: 'core-neutral',
    swatchGroup: 'neutrals',
    neutralTier: 'true',
    undertone: 'cool',
    value: 26,
    valueBand: 'dark',
    hueFamily: 'achromatic',
    hueAngle: null,
    commonSlots: ['jacket', 'midLayer', 'top', 'bottoms', 'shoes', 'belt'],
    fabricExample: 'Wool overcoat, tailored pleated trousers, merino knit',
  },
  {
    id: 'black',
    name: 'Pitch Black',
    shortName: 'Black',
    hex: '#1E1E20',
    category: 'core-neutral',
    swatchGroup: 'neutrals',
    neutralTier: 'true',
    undertone: 'neutral',
    value: 11,
    valueBand: 'very-dark',
    hueFamily: 'achromatic',
    hueAngle: null,
    commonSlots: ['jacket', 'midLayer', 'top', 'bottoms', 'shoes', 'belt'],
    fabricExample: 'Tuxedo wool, leather blouson, selvedge denim, derby shoes',
  },

  // ==========================================================
  // 2. EARTH TONES (10)
  // ==========================================================
  {
    id: 'oatmeal',
    name: 'Oatmeal',
    shortName: 'Oatmeal',
    hex: '#DBD1C0',
    category: 'warm-neutral',
    swatchGroup: 'earth',
    neutralTier: 'true',
    undertone: 'warm',
    value: 81,
    valueBand: 'light',
    hueFamily: 'brown-tan',
    hueAngle: 37,
    commonSlots: ['top', 'jacket', 'midLayer', 'bottoms'],
    fabricExample: 'Brushed fleece crew, linen overshirt, merino turtleneck',
  },
  {
    id: 'sand',
    name: 'Sand',
    shortName: 'Sand',
    hex: '#D6C6A9',
    category: 'warm-neutral',
    swatchGroup: 'earth',
    neutralTier: 'true',
    undertone: 'warm',
    value: 78,
    valueBand: 'light',
    hueFamily: 'brown-tan',
    hueAngle: 39,
    commonSlots: ['bottoms', 'jacket', 'top', 'shoes', 'belt'],
    fabricExample: 'Summer linen trousers, desert suede chukkas, resort shorts',
  },
  {
    id: 'stone',
    name: 'Stone',
    shortName: 'Stone',
    hex: '#B3A99A',
    category: 'warm-neutral',
    swatchGroup: 'earth',
    neutralTier: 'true',
    undertone: 'warm',
    value: 67,
    valueBand: 'light',
    hueFamily: 'brown-tan',
    hueAngle: 35,
    commonSlots: ['jacket', 'midLayer', 'top', 'bottoms', 'shoes', 'belt'],
    fabricExample: 'Gabardine trench, wide chinos, linen shorts, suede sneakers',
  },
  {
    id: 'khaki',
    name: 'Khaki',
    shortName: 'Khaki',
    hex: '#C5B393',
    category: 'warm-neutral',
    swatchGroup: 'earth',
    neutralTier: 'wardrobe',
    undertone: 'warm',
    value: 71,
    valueBand: 'light',
    hueFamily: 'brown-tan',
    hueAngle: 38,
    commonSlots: ['bottoms', 'jacket', 'shoes', 'belt'],
    fabricExample: 'Cotton twill chinos, chino shorts, heritage field jacket',
  },
  {
    id: 'warm-taupe',
    name: 'Warm Taupe',
    shortName: 'Warm Taupe',
    hex: '#9A8877',
    category: 'warm-neutral',
    swatchGroup: 'earth',
    neutralTier: 'true',
    undertone: 'warm',
    value: 55,
    valueBand: 'mid',
    hueFamily: 'brown-tan',
    hueAngle: 29,
    commonSlots: ['jacket', 'midLayer', 'top', 'bottoms', 'shoes', 'belt'],
    fabricExample: 'Brushed wool trousers, suede chukkas, sweater polo',
  },
  {
    id: 'tan',
    name: 'Tan',
    shortName: 'Tan',
    hex: '#C19A6B',
    category: 'warm-neutral',
    swatchGroup: 'earth',
    neutralTier: 'wardrobe',
    undertone: 'warm',
    value: 62,
    valueBand: 'mid',
    hueFamily: 'brown-tan',
    hueAngle: 33,
    commonSlots: ['jacket', 'bottoms', 'shoes', 'belt', 'midLayer'],
    fabricExample: 'Suede trucker jacket, driving mocs, summer chino trousers',
  },
  {
    id: 'camel',
    name: 'Camel',
    shortName: 'Camel',
    hex: '#B78854',
    category: 'warm-neutral',
    swatchGroup: 'earth',
    neutralTier: 'wardrobe',
    undertone: 'warm',
    value: 56,
    valueBand: 'mid',
    hueFamily: 'brown-tan',
    hueAngle: 32,
    commonSlots: ['jacket', 'midLayer', 'top', 'bottoms', 'shoes', 'belt'],
    fabricExample: 'Wool topcoat, cashmere turtleneck, tan suede loafers',
  },
  {
    id: 'cognac',
    name: 'Cognac',
    shortName: 'Cognac',
    hex: '#9A5831',
    category: 'earth-accent',
    swatchGroup: 'earth',
    neutralTier: 'accent',
    undertone: 'warm',
    value: 40,
    valueBand: 'mid',
    hueFamily: 'orange-rust',
    hueAngle: 23,
    commonSlots: ['shoes', 'jacket', 'belt'],
    fabricExample: 'Full-grain leather boots, penny loafers, leather belt',
  },
  {
    id: 'walnut',
    name: 'Walnut Brown',
    shortName: 'Walnut',
    hex: '#74513B',
    category: 'warm-neutral',
    swatchGroup: 'earth',
    neutralTier: 'wardrobe',
    undertone: 'warm',
    value: 36,
    valueBand: 'dark',
    hueFamily: 'brown-tan',
    hueAngle: 23,
    commonSlots: ['jacket', 'midLayer', 'bottoms', 'shoes', 'belt'],
    fabricExample: 'Snuff suede chukkas, work boots, corduroy overshirt',
  },
  {
    id: 'chocolate',
    name: 'Espresso / Chocolate Brown',
    shortName: 'Espresso',
    hex: '#4A3529',
    category: 'warm-neutral',
    swatchGroup: 'earth',
    neutralTier: 'wardrobe',
    undertone: 'warm',
    value: 23,
    valueBand: 'dark',
    hueFamily: 'brown-tan',
    hueAngle: 22,
    commonSlots: ['jacket', 'midLayer', 'bottoms', 'shoes', 'top', 'belt'],
    fabricExample: 'Corduroy trousers, dark brown loafers & dress belt',
  },

  // ==========================================================
  // 3. BLUES & GREENS (16)
  // ==========================================================
  {
    id: 'sky-blue',
    name: 'Sky Blue',
    shortName: 'Sky Blue',
    hex: '#8BAAC4',
    category: 'cool-accent',
    swatchGroup: 'blues-greens',
    neutralTier: 'accent',
    undertone: 'cool',
    value: 66,
    valueBand: 'light',
    hueFamily: 'blue',
    hueAngle: 207,
    commonSlots: ['top', 'midLayer', 'jacket'],
    fabricExample: 'Poplin dress shirt, crisp oxford button-down',
  },
  {
    id: 'light-denim',
    name: 'Chambray / Light Wash',
    shortName: 'Chambray',
    hex: '#89A5C2',
    category: 'denim',
    swatchGroup: 'blues-greens',
    neutralTier: 'wardrobe',
    undertone: 'cool',
    value: 64,
    valueBand: 'light',
    hueFamily: 'blue',
    hueAngle: 210,
    commonSlots: ['bottoms', 'jacket', 'top'],
    fabricExample: 'Vintage straight jeans, selvedge chambray workshirt',
  },
  {
    id: 'slate-blue',
    name: 'Steel Blue',
    shortName: 'Steel Blue',
    hex: '#506C84',
    category: 'cool-accent',
    swatchGroup: 'blues-greens',
    neutralTier: 'accent',
    undertone: 'cool',
    value: 43,
    valueBand: 'mid',
    hueFamily: 'blue',
    hueAngle: 208,
    commonSlots: ['top', 'midLayer', 'jacket'],
    fabricExample: 'Brushed oxford, cotton-cashmere cardigan, mock neck',
  },
  {
    id: 'mid-denim',
    name: 'Mid-Wash Denim',
    shortName: 'Mid Denim',
    hex: '#547294',
    category: 'denim',
    swatchGroup: 'blues-greens',
    neutralTier: 'wardrobe',
    undertone: 'cool',
    value: 45,
    valueBand: 'mid',
    hueFamily: 'blue',
    hueAngle: 212,
    commonSlots: ['bottoms', 'jacket'],
    fabricExample: 'Classic 501 straight jeans, washed denim overshirt',
  },
  {
    id: 'french-blue',
    name: 'French Blue',
    shortName: 'French Blue',
    hex: '#3B628C',
    category: 'cool-accent',
    swatchGroup: 'blues-greens',
    neutralTier: 'accent',
    undertone: 'cool',
    value: 39,
    valueBand: 'mid',
    hueFamily: 'blue',
    hueAngle: 211,
    commonSlots: ['jacket', 'top', 'midLayer', 'bottoms'],
    fabricExample: 'Workwear chore coat, knit polo, tailored summer shorts',
  },
  {
    id: 'cobalt',
    name: 'Cobalt',
    shortName: 'Cobalt',
    hex: '#254E8E',
    category: 'cool-accent',
    swatchGroup: 'blues-greens',
    neutralTier: 'accent',
    undertone: 'cool',
    value: 32,
    valueBand: 'dark',
    hueFamily: 'blue',
    hueAngle: 217,
    commonSlots: ['top', 'midLayer', 'jacket'],
    fabricExample: 'Statement merino knit, French chore jacket, silk tie',
  },
  {
    id: 'indigo-denim',
    name: 'Raw Indigo',
    shortName: 'Raw Indigo',
    hex: '#2C415E',
    category: 'denim',
    swatchGroup: 'blues-greens',
    neutralTier: 'wardrobe',
    undertone: 'cool',
    value: 28,
    valueBand: 'dark',
    hueFamily: 'blue',
    hueAngle: 215,
    commonSlots: ['bottoms', 'jacket'],
    fabricExample: 'Raw selvedge jeans, rinsed indigo trucker jacket',
  },
  {
    id: 'navy',
    name: 'Navy',
    shortName: 'Navy',
    hex: '#1E2D45',
    category: 'core-neutral',
    swatchGroup: 'blues-greens',
    neutralTier: 'wardrobe',
    undertone: 'cool',
    value: 20,
    valueBand: 'dark',
    hueFamily: 'blue',
    hueAngle: 218,
    commonSlots: ['jacket', 'midLayer', 'top', 'bottoms', 'shoes', 'belt'],
    fabricExample: 'Hopsack blazer, business suit, tailored shorts, loafers',
  },
  {
    id: 'midnight-navy',
    name: 'Midnight Navy',
    shortName: 'Midnight',
    hex: '#131D31',
    category: 'core-neutral',
    swatchGroup: 'blues-greens',
    neutralTier: 'wardrobe',
    undertone: 'cool',
    value: 13,
    valueBand: 'very-dark',
    hueFamily: 'blue',
    hueAngle: 220,
    commonSlots: ['jacket', 'bottoms', 'midLayer', 'top'],
    fabricExample: 'Evening tuxedo, formal overcoat, fine wool dinner suit',
  },
  {
    id: 'sage',
    name: 'Sage',
    shortName: 'Sage',
    hex: '#8D9C84',
    category: 'cool-accent',
    swatchGroup: 'blues-greens',
    neutralTier: 'accent',
    undertone: 'cool',
    value: 60,
    valueBand: 'mid',
    hueFamily: 'green',
    hueAngle: 98,
    commonSlots: ['top', 'jacket', 'midLayer', 'bottoms'],
    fabricExample: 'Washed linen camp shirt, nylon bomber, relaxed tee',
  },
  {
    id: 'moss',
    name: 'Moss Green',
    shortName: 'Moss',
    hex: '#6A7551',
    category: 'warm-neutral',
    swatchGroup: 'blues-greens',
    neutralTier: 'wardrobe',
    undertone: 'warm',
    value: 43,
    valueBand: 'mid',
    hueFamily: 'green',
    hueAngle: 78,
    commonSlots: ['jacket', 'midLayer', 'top', 'bottoms'],
    fabricExample: 'Shetland sweater vest, brushed twill overshirt, linen shorts',
  },
  {
    id: 'olive',
    name: 'Olive',
    shortName: 'Olive',
    hex: '#556041',
    category: 'warm-neutral',
    swatchGroup: 'blues-greens',
    neutralTier: 'wardrobe',
    undertone: 'warm',
    value: 36,
    valueBand: 'mid',
    hueFamily: 'green',
    hueAngle: 82,
    commonSlots: ['jacket', 'midLayer', 'bottoms', 'top', 'shoes', 'belt'],
    fabricExample: 'Fatigue pants, M-65 field jacket, olive chinos',
  },
  {
    id: 'forest-green',
    name: 'Forest Green',
    shortName: 'Forest',
    hex: '#234635',
    category: 'cool-accent',
    swatchGroup: 'blues-greens',
    neutralTier: 'accent',
    undertone: 'cool',
    value: 24,
    valueBand: 'dark',
    hueFamily: 'green',
    hueAngle: 150,
    commonSlots: ['jacket', 'midLayer', 'top', 'bottoms'],
    fabricExample: 'Waxed cotton jacket, wool crewneck, sweater vest, corduroys',
  },
  {
    id: 'pine',
    name: 'Pine',
    shortName: 'Pine',
    hex: '#1D3C34',
    category: 'cool-accent',
    swatchGroup: 'blues-greens',
    neutralTier: 'accent',
    undertone: 'cool',
    value: 20,
    valueBand: 'dark',
    hueFamily: 'green',
    hueAngle: 164,
    commonSlots: ['jacket', 'midLayer', 'top', 'bottoms'],
    fabricExample: 'Deep brushed tweed sport coat, winter merino turtleneck',
  },
  {
    id: 'seafoam',
    name: 'Mineral Teal',
    shortName: 'Seafoam',
    hex: '#7AA19B',
    category: 'cool-accent',
    swatchGroup: 'blues-greens',
    neutralTier: 'accent',
    undertone: 'cool',
    value: 61,
    valueBand: 'mid',
    hueFamily: 'teal',
    hueAngle: 171,
    commonSlots: ['top', 'bottoms', 'midLayer'],
    fabricExample: 'Breezy linen shirt, resort swim trunks, lightweight knit polo',
  },
  {
    id: 'teal',
    name: 'Teal',
    shortName: 'Teal',
    hex: '#1F5B63',
    category: 'cool-accent',
    swatchGroup: 'blues-greens',
    neutralTier: 'accent',
    undertone: 'cool',
    value: 32,
    valueBand: 'dark',
    hueFamily: 'teal',
    hueAngle: 187,
    commonSlots: ['top', 'midLayer', 'jacket', 'bottoms'],
    fabricExample: 'Tropical camp shirt, merino sweater polo, textured blazer',
  },

  // ==========================================================
  // 4. ACCENTS & STATEMENT SHADES (10)
  // ==========================================================
  {
    id: 'burgundy',
    name: 'Burgundy / Wine',
    shortName: 'Burgundy',
    hex: '#6B2636',
    category: 'cool-accent',
    swatchGroup: 'accents',
    neutralTier: 'accent',
    undertone: 'cool',
    value: 28,
    valueBand: 'dark',
    hueFamily: 'red-burgundy',
    hueAngle: 346,
    commonSlots: ['top', 'midLayer', 'jacket', 'shoes', 'belt'],
    fabricExample: 'Merino turtleneck, oxblood loafers & belt, silk tie',
  },
  {
    id: 'rust',
    name: 'Rust',
    shortName: 'Rust',
    hex: '#9B4326',
    category: 'earth-accent',
    swatchGroup: 'accents',
    neutralTier: 'accent',
    undertone: 'warm',
    value: 37,
    valueBand: 'mid',
    hueFamily: 'orange-rust',
    hueAngle: 15,
    commonSlots: ['top', 'midLayer', 'jacket', 'shoes'],
    fabricExample: 'Brushed wool turtleneck, heritage boots, corduroy overshirt',
  },
  {
    id: 'terracotta',
    name: 'Terracotta',
    shortName: 'Terracotta',
    hex: '#B55A3B',
    category: 'earth-accent',
    swatchGroup: 'accents',
    neutralTier: 'accent',
    undertone: 'warm',
    value: 46,
    valueBand: 'mid',
    hueFamily: 'orange-rust',
    hueAngle: 16,
    commonSlots: ['top', 'midLayer', 'jacket'],
    fabricExample: 'Garment-dyed overshirt, brushed Shetland knit, camp shirt',
  },
  {
    id: 'burnt-orange',
    name: 'Burnt Orange',
    shortName: 'Burnt Orange',
    hex: '#C05524',
    category: 'earth-accent',
    swatchGroup: 'accents',
    neutralTier: 'accent',
    undertone: 'warm',
    value: 47,
    valueBand: 'mid',
    hueFamily: 'orange-rust',
    hueAngle: 19,
    commonSlots: ['top', 'midLayer', 'jacket'],
    fabricExample: 'Autumn ribbed crewneck, woven knit tie, brushed twill overshirt',
  },
  {
    id: 'mustard',
    name: 'Mustard / Ochre',
    shortName: 'Mustard',
    hex: '#C49235',
    category: 'earth-accent',
    swatchGroup: 'accents',
    neutralTier: 'accent',
    undertone: 'warm',
    value: 58,
    valueBand: 'mid',
    hueFamily: 'yellow-ochre',
    hueAngle: 40,
    commonSlots: ['top', 'midLayer', 'jacket'],
    fabricExample: 'Heavyweight hoodie, corduroy overshirt, ribbed knit vest',
  },
  {
    id: 'soft-yellow',
    name: 'Soft Yellow',
    shortName: 'Soft Yellow',
    hex: '#E4CA78',
    category: 'earth-accent',
    swatchGroup: 'accents',
    neutralTier: 'accent',
    undertone: 'warm',
    value: 80,
    valueBand: 'light',
    hueFamily: 'yellow-ochre',
    hueAngle: 45,
    commonSlots: ['top', 'midLayer'],
    fabricExample: 'Butter-yellow oxford shirt, spring cotton-linen knit polo',
  },
  {
    id: 'faded-coral',
    name: 'Faded Coral',
    shortName: 'Coral',
    hex: '#C96D5D',
    category: 'earth-accent',
    swatchGroup: 'accents',
    neutralTier: 'accent',
    undertone: 'warm',
    value: 56,
    valueBand: 'mid',
    hueFamily: 'orange-rust',
    hueAngle: 9,
    commonSlots: ['top', 'bottoms'],
    fabricExample: 'Nantucket red chino shorts, resort swim trunks, camp shirt',
  },
  {
    id: 'dusty-rose',
    name: 'Dusty Rose',
    shortName: 'Dusty Rose',
    hex: '#B07D85',
    category: 'cool-accent',
    swatchGroup: 'accents',
    neutralTier: 'accent',
    undertone: 'cool',
    value: 57,
    valueBand: 'mid',
    hueFamily: 'pink',
    hueAngle: 350,
    commonSlots: ['top', 'midLayer'],
    fabricExample: 'Garment-dyed pocket tee, relaxed knit polo, linen shirt',
  },
  {
    id: 'mauve',
    name: 'Mauve',
    shortName: 'Mauve',
    hex: '#8E697A',
    category: 'cool-accent',
    swatchGroup: 'accents',
    neutralTier: 'accent',
    undertone: 'cool',
    value: 47,
    valueBand: 'mid',
    hueFamily: 'purple',
    hueAngle: 332,
    commonSlots: ['top', 'midLayer', 'jacket'],
    fabricExample: 'Washed heavyweight hoodie, brushed mock neck, textured tee',
  },
  {
    id: 'plum',
    name: 'Plum',
    shortName: 'Plum',
    hex: '#4E3048',
    category: 'cool-accent',
    swatchGroup: 'accents',
    neutralTier: 'accent',
    undertone: 'cool',
    value: 24,
    valueBand: 'dark',
    hueFamily: 'purple',
    hueAngle: 310,
    commonSlots: ['top', 'midLayer', 'jacket'],
    fabricExample: 'Brushed wool overshirt, textured evening turtleneck',
  },
];

export const COLOR_MAP: Record<string, GarmentColor> = Object.fromEntries(
  GARMENT_COLORS.map((c) => [c.id, c])
);

const CUSTOM_COLOR_CACHE = new Map<string, GarmentColor>();

function inferValueBand(value: number): ValueBand {
  if (value >= 86) return 'very-light';
  if (value >= 63) return 'light';
  if (value >= 35) return 'mid';
  if (value >= 16) return 'dark';
  return 'very-dark';
}

function inferHueFamilyFromHsl(hsl: HslColor): HueFamily {
  const { h, s, l } = hsl;
  if (s <= 11 || getChroma(hsl) <= 9) return 'achromatic';
  if (h >= 18 && h <= 46 && (s <= 45 || l <= 34)) return 'brown-tan';
  if (h >= 342 || h < 8) {
    return l >= 54 && s <= 65 ? 'pink' : 'red-burgundy';
  }
  if (h < 36) return 'orange-rust';
  if (h < 68) return 'yellow-ochre';
  if (h < 162) return 'green';
  if (h < 198) return 'teal';
  if (h < 252) return 'blue';
  if (h < 318) return 'purple';
  return l >= 52 ? 'pink' : 'red-burgundy';
}

export function buildCustomGarmentColor(rawHex: string): GarmentColor {
  const hex = normalizeHex(rawHex) ?? '#666666';
  const cached = CUSTOM_COLOR_CACHE.get(hex);
  if (cached) return cached;

  const hsl = hexToHsl(hex);
  const value = getPerceivedLightness(hex);
  const valueBand = inferValueBand(value);
  const undertone = inferUndertoneFromHsl(hsl);
  const hueFamily = inferHueFamilyFromHsl(hsl);
  const satLevel = classifySaturation(hsl);
  const { name, shortName } = describeCustomColorName(hsl);

  let neutralTier: NeutralTier = 'accent';
  let category: ColorCategory = undertone === 'warm' ? 'earth-accent' : 'cool-accent';

  if (satLevel === 'neutral' || (hsl.s <= 18 && (hsl.l >= 84 || hsl.l <= 18))) {
    neutralTier = 'true';
    category = undertone === 'warm' && hsl.s > 6 ? 'warm-neutral' : 'core-neutral';
  } else if (
    (hueFamily === 'blue' && hsl.s <= 44 && hsl.l <= 38) ||
    (hueFamily === 'brown-tan' && hsl.s <= 42) ||
    (hueFamily === 'green' && hsl.h >= 65 && hsl.h <= 96 && hsl.s <= 35 && hsl.l <= 48)
  ) {
    neutralTier = 'wardrobe';
    category = hueFamily === 'blue' ? 'core-neutral' : 'warm-neutral';
  }

  const satLabel =
    satLevel === 'neon'
      ? 'high-chroma neon pigment'
      : satLevel === 'high-sat'
      ? 'vivid high-saturation pigment'
      : satLevel === 'vibrant'
      ? 'vibrant accent shade'
      : satLevel === 'muted'
      ? 'wearable muted menswear shade'
      : 'neutral-tinted custom shade';

  const swatchGroup: SwatchGroup =
    hueFamily === 'achromatic'
      ? 'neutrals'
      : hueFamily === 'brown-tan'
      ? 'earth'
      : hueFamily === 'blue' || hueFamily === 'green' || hueFamily === 'teal'
      ? 'blues-greens'
      : 'accents';

  const color: GarmentColor = {
    id: hex,
    name,
    shortName,
    hex,
    category,
    swatchGroup,
    neutralTier,
    undertone,
    value,
    valueBand,
    hueFamily,
    hueAngle: hueFamily === 'achromatic' ? null : hsl.h,
    commonSlots: ['jacket', 'midLayer', 'top', 'belt', 'bottoms', 'shoes'],
    fabricExample: `${hex} · HSL ${hsl.h}° ${hsl.s}% ${hsl.l}% (${satLabel})`,
    isCustom: true,
  };

  CUSTOM_COLOR_CACHE.set(hex, color);
  return color;
}

export function getColor(id: string): GarmentColor {
  if (COLOR_MAP[id]) return COLOR_MAP[id];
  if (isCustomHexId(id)) return buildCustomGarmentColor(id);
  const normalized = normalizeHex(id);
  if (normalized) return buildCustomGarmentColor(normalized);
  return GARMENT_COLORS[0];
}

export function getColorHsl(colorOrId: string | GarmentColor): HslColor {
  const hex = typeof colorOrId === 'string' ? getColor(colorOrId).hex : colorOrId.hex;
  return hexToHsl(hex);
}

/**
 * Recommends the closest refined, muted menswear swatches to a custom/high-saturation color,
 * preserving hue direction while dialing chroma down into wearable territory.
 */
export function findMutedMenswearAlternatives(
  colorOrHex: string | GarmentColor,
  slot?: GarmentSlot,
  limit = 3
): GarmentColor[] {
  const target = typeof colorOrHex === 'string' ? getColor(colorOrHex) : colorOrHex;
  const targetHsl = hexToHsl(target.hex);
  const targetChromatic = targetHsl.s > 12;

  const scored = GARMENT_COLORS.filter((c) => c.id !== target.id)
    .map((c) => {
      const cHsl = hexToHsl(c.hex);
      const perceptual = colorPerceptualDistance(target.hex, c.hex);
      const slotBonus = slot && c.commonSlots.includes(slot) ? -10 : 0;
      if (!targetChromatic) {
        return { color: c, dist: perceptual + cHsl.s * 3 + slotBonus };
      }
      const hueDiff =
        cHsl.s <= 10 ? 95 : rybHueDistance(targetHsl.h, cHsl.h);
      const lightDiff = Math.abs(targetHsl.l - cHsl.l);
      // Prioritize same hue neighborhood + similar lightness, while gently favoring realistic slot shades
      const score = hueDiff * 2.4 + lightDiff * 1.1 + perceptual * 0.22 + slotBonus;
      return { color: c, dist: score };
    })
    .sort((a, b) => a.dist - b.dist);

  return scored.slice(0, limit).map((item) => item.color);
}

export const CATEGORY_LABELS: Record<ColorCategory, string> = {
  'core-neutral': 'Core Neutrals',
  'warm-neutral': 'Warm & Earth Neutrals',
  denim: 'Denim',
  'earth-accent': 'Warm Accents',
  'cool-accent': 'Cool & Rich Accents',
};

export const SLOT_LABELS: Record<GarmentSlot, string> = {
  jacket: 'Outer Layer',
  midLayer: 'Mid Layer',
  top: 'Base Top',
  belt: 'Belt',
  bottoms: 'Bottoms',
  shoes: 'Shoes',
};

export interface ResolvedGarmentTypes {
  outerType: OuterGarmentType;
  midType: MidGarmentType;
  baseType: BaseGarmentType;
  bottomsType: BottomsGarmentType;
  shoesType: ShoesGarmentType;
}

/** Resolves garment types cleanly with smart defaults for palettes/quiz outfits */
export function resolveGarmentTypes(outfit: OutfitState): ResolvedGarmentTypes {
  const outerType: OuterGarmentType = outfit.hasJacket
    ? outfit.outerType && outfit.outerType !== 'none'
      ? outfit.outerType
      : outfit.jacket === 'indigo-denim' ||
        outfit.jacket === 'light-denim' ||
        outfit.jacket === 'mid-denim'
      ? 'denim-jacket'
      : 'overshirt'
    : 'none';

  const midType: MidGarmentType = outfit.hasMidLayer
    ? outfit.midType && outfit.midType !== 'none'
      ? outfit.midType
      : 'crewneck'
    : 'none';

  const baseType: BaseGarmentType = outfit.baseType ?? 'tshirt';

  // Map legacy 'shorts' smoothly to 'chino-shorts' if encountered
  const rawBottoms = outfit.bottomsType as string | undefined;
  const bottomsType: BottomsGarmentType =
    rawBottoms === 'shorts'
      ? 'chino-shorts'
      : outfit.bottomsType ??
        (outfit.bottoms === 'indigo-denim' ||
        outfit.bottoms === 'light-denim' ||
        outfit.bottoms === 'mid-denim'
          ? 'jeans'
          : 'chinos');

  const shoesType: ShoesGarmentType =
    outfit.shoesType ??
    (outfit.shoes === 'white' || outfit.shoes === 'cream'
      ? 'sneakers'
      : outfit.shoes === 'cognac' || outfit.shoes === 'burgundy'
      ? 'loafers'
      : 'sneakers');

  return { outerType, midType, baseType, bottomsType, shoesType };
}

/** Pick a classic wearable default belt color matching the outfit's shoes/bottoms */
export function getDefaultBeltColor(outfit: OutfitState): string {
  const shoe = outfit.shoes;
  if (
    ['black', 'chocolate', 'walnut', 'cognac', 'camel', 'burgundy', 'navy', 'olive'].includes(
      shoe
    )
  ) {
    return shoe;
  }
  const bottoms = getColor(outfit.bottoms);
  if (bottoms.id === 'black' || bottoms.id === 'charcoal') {
    return 'black';
  }
  if (bottoms.undertone === 'warm') {
    return 'chocolate';
  }
  return 'chocolate';
}

export function getDefaultMidColor(outfit: OutfitState): string {
  const top = getColor(outfit.top);
  if (top.value >= 75) return 'charcoal';
  return 'oatmeal';
}

export function getSlotColorId(outfit: OutfitState, slot: GarmentSlot): string {
  if (slot === 'belt') return outfit.belt ?? getDefaultBeltColor(outfit);
  if (slot === 'midLayer') return outfit.midLayer ?? getDefaultMidColor(outfit);
  return outfit[slot];
}

export function resolveOutfitFits(outfit: OutfitState): OutfitFits {
  return {
    top: outfit.fits?.top ?? 'regular',
    bottoms: outfit.fits?.bottoms ?? 'regular',
  };
}

export function getSlotFabric(outfit: OutfitState, slot: GarmentSlot): FabricType {
  const explicit = outfit.fabrics?.[slot];
  if (explicit) return explicit;
  return inferDefaultFabric(slot, resolveGarmentTypes(outfit));
}

export function getSlotPattern(
  outfit: OutfitState,
  slot: PatternSlot
): SlotPattern {
  const raw = outfit.patterns?.[slot];
  const primaryId = getSlotColorId(outfit, slot);
  if (!raw || raw.type === 'solid') {
    return {
      type: 'solid',
      color: getDefaultPatternColor(primaryId, 'vertical-stripes'),
    };
  }
  const safeSecondary =
    raw.color === primaryId
      ? getDefaultPatternColor(primaryId, raw.type)
      : raw.color;
  return {
    type: raw.type,
    color: safeSecondary,
  };
}

/** Helper to derive readable stroke & shading colors for SVG garments */
export function getGarmentShading(hex: string, value: number) {
  const norm = normalizeHex(hex) ?? '#808080';
  const num = parseInt(norm.replace('#', ''), 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;

  const adjust = (delta: number) => {
    const nr = Math.max(0, Math.min(255, Math.round(r + delta)));
    const ng = Math.max(0, Math.min(255, Math.round(g + delta)));
    const nb = Math.max(0, Math.min(255, Math.round(b + delta)));
    return `rgb(${nr}, ${ng}, ${nb})`;
  };

  if (value <= 20) {
    return {
      stroke: 'rgba(255, 255, 255, 0.22)',
      detail: 'rgba(255, 255, 255, 0.16)',
      shadow: adjust(-10),
      highlight: adjust(18),
      sole: '#2D2D30',
    };
  }
  if (value <= 40) {
    return {
      stroke: 'rgba(255, 255, 255, 0.24)',
      detail: 'rgba(255, 255, 255, 0.18)',
      shadow: adjust(-18),
      highlight: adjust(16),
      sole: adjust(-14),
    };
  }
  if (value >= 84) {
    return {
      stroke: 'rgba(26, 26, 25, 0.24)',
      detail: 'rgba(26, 26, 25, 0.14)',
      shadow: adjust(-15),
      highlight: adjust(6),
      sole: '#D8D4CA',
    };
  }
  return {
    stroke: 'rgba(26, 26, 25, 0.22)',
    detail: 'rgba(26, 26, 25, 0.16)',
    shadow: adjust(-20),
    highlight: adjust(14),
    sole: adjust(-24),
  };
}

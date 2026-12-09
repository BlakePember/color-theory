export type GarmentSlot =
  | 'jacket'
  | 'midLayer'
  | 'top'
  | 'belt'
  | 'bottoms'
  | 'shoes';

export type OuterGarmentType =
  | 'none'
  | 'blazer'
  | 'bomber'
  | 'denim-jacket'
  | 'overshirt'
  | 'overcoat';

export type MidGarmentType =
  | 'none'
  | 'crewneck'
  | 'cardigan'
  | 'quarter-zip'
  | 'turtleneck'
  | 'mock-neck'
  | 'collared-knit'
  | 'sweater-vest'
  | 'hoodie';

export type BaseGarmentType =
  | 'tshirt'
  | 'polo'
  | 'oxford'
  | 'henley'
  | 'hawaiian';

export type BottomsGarmentType =
  | 'jeans'
  | 'chinos'
  | 'wool-trousers'
  | 'chino-shorts'
  | 'linen-shorts'
  | 'tailored-shorts'
  | 'denim-shorts'
  | 'athletic-shorts'
  | 'swim-trunks';

export type ShoesGarmentType =
  | 'sneakers'
  | 'chunky-sneakers'
  | 'boat-shoes'
  | 'sandals'
  | 'driving-mocs'
  | 'loafers'
  | 'chukka-boots'
  | 'chelsea-boots'
  | 'work-boots'
  | 'dress-shoes';

export type GarmentSeason = 'all' | 'warm' | 'cool';

export interface GarmentTypeOption<T extends string> {
  id: T;
  label: string;
  shortLabel: string;
  /** Formality scale: 1 (very casual) to 5 (formal tailored) */
  formality: number;
  season?: GarmentSeason;
  note: string;
}

export const OUTER_GARMENT_TYPES: GarmentTypeOption<OuterGarmentType>[] = [
  { id: 'none', label: 'None', shortLabel: 'None', formality: 0, note: 'No outer layer' },
  {
    id: 'blazer',
    label: 'Blazer',
    shortLabel: 'Blazer',
    formality: 4.5,
    season: 'all',
    note: 'Structured lapels, smart-casual to tailored',
  },
  {
    id: 'bomber',
    label: 'Bomber Jacket',
    shortLabel: 'Bomber',
    formality: 2.0,
    season: 'cool',
    note: 'Cropped ribbed collar & cuffs, relaxed casual',
  },
  {
    id: 'denim-jacket',
    label: 'Denim Jacket',
    shortLabel: 'Denim Jkt',
    formality: 1.8,
    season: 'all',
    note: 'Structured workwear trucker cut, casual heritage',
  },
  {
    id: 'overshirt',
    label: 'Overshirt',
    shortLabel: 'Overshirt',
    formality: 2.6,
    season: 'all',
    note: 'Versatile chore/shirt-jacket silhouette',
  },
  {
    id: 'overcoat',
    label: 'Overcoat',
    shortLabel: 'Overcoat',
    formality: 4.2,
    season: 'cool',
    note: 'Long tailored wool coat, elevated cool-weather frame',
  },
];

export const MID_GARMENT_TYPES: GarmentTypeOption<MidGarmentType>[] = [
  { id: 'none', label: 'None', shortLabel: 'None', formality: 0, note: 'No mid layer' },
  {
    id: 'crewneck',
    label: 'Crewneck Sweater',
    shortLabel: 'Crewneck',
    formality: 2.8,
    season: 'cool',
    note: 'Classic ribbed knit; frames a shirt collar cleanly',
  },
  {
    id: 'cardigan',
    label: 'Cardigan',
    shortLabel: 'Cardigan',
    formality: 3.3,
    season: 'cool',
    note: 'Open V-neck knit that reveals base layers & collars',
  },
  {
    id: 'quarter-zip',
    label: 'Quarter-Zip',
    shortLabel: '1/4-Zip',
    formality: 3.1,
    season: 'cool',
    note: 'Structured funnel collar; sleek over tees or oxfords',
  },
  {
    id: 'turtleneck',
    label: 'Turtleneck',
    shortLabel: 'Turtleneck',
    formality: 3.9,
    season: 'cool',
    note: 'High folded roll collar; refined tailoring under blazers & overcoats',
  },
  {
    id: 'mock-neck',
    label: 'Mock Neck',
    shortLabel: 'Mock Neck',
    formality: 3.4,
    season: 'cool',
    note: 'Shorter standing collar; sleek minimalist cool-weather layer',
  },
  {
    id: 'collared-knit',
    label: 'Collared Knit / Sweater Polo',
    shortLabel: 'Knit Polo',
    formality: 3.4,
    season: 'all',
    note: 'Structured knit collar; bridges relaxed knits and smart-casual tailoring',
  },
  {
    id: 'sweater-vest',
    label: 'Sweater Vest',
    shortLabel: 'Knit Vest',
    formality: 3.2,
    season: 'all',
    note: 'Sleeveless V-neck knit; highlights base shirt sleeves & collar cleanly',
  },
  {
    id: 'hoodie',
    label: 'Hoodie',
    shortLabel: 'Hoodie',
    formality: 1.6,
    season: 'cool',
    note: 'Relaxed hooded fleece; casual off-duty & bomber/denim layering',
  },
];

export const BASE_GARMENT_TYPES: GarmentTypeOption<BaseGarmentType>[] = [
  {
    id: 'tshirt',
    label: 'T-Shirt',
    shortLabel: 'T-Shirt',
    formality: 1.8,
    season: 'all',
    note: 'Clean crewneck jersey, effortless foundation',
  },
  {
    id: 'polo',
    label: 'Polo',
    shortLabel: 'Polo',
    formality: 3.0,
    season: 'warm',
    note: 'Soft knit collar, bridges casual and tailored',
  },
  {
    id: 'oxford',
    label: 'Oxford Button-Down',
    shortLabel: 'Oxford',
    formality: 3.8,
    season: 'all',
    note: 'Crisp button-down collar, smart-casual staple',
  },
  {
    id: 'henley',
    label: 'Henley',
    shortLabel: 'Henley',
    formality: 2.0,
    season: 'all',
    note: 'Collarless 3-button placket, rugged casual texture',
  },
  {
    id: 'hawaiian',
    label: 'Hawaiian / Camp Collar',
    shortLabel: 'Camp Collar',
    formality: 1.7,
    season: 'warm',
    note: 'Open flat camp collar; relaxed warm-weather statement piece',
  },
];

export const BOTTOMS_GARMENT_TYPES: GarmentTypeOption<BottomsGarmentType>[] = [
  {
    id: 'jeans',
    label: 'Jeans',
    shortLabel: 'Jeans',
    formality: 2.2,
    season: 'all',
    note: 'Five-pocket denim; versatile casual anchor',
  },
  {
    id: 'chinos',
    label: 'Chinos',
    shortLabel: 'Chinos',
    formality: 3.2,
    season: 'all',
    note: 'Clean cotton twill; effortless smart-casual staple',
  },
  {
    id: 'wool-trousers',
    label: 'Wool Trousers',
    shortLabel: 'Wool Trs',
    formality: 4.4,
    season: 'cool',
    note: 'Pleated drape with crisp center crease',
  },
  {
    id: 'chino-shorts',
    label: 'Chino Shorts',
    shortLabel: 'Chino Shrt',
    formality: 2.1,
    season: 'warm',
    note: 'Tailored 7" cotton twill; smart-casual warm-weather standard',
  },
  {
    id: 'linen-shorts',
    label: 'Linen / Drawstring Shorts',
    shortLabel: 'Linen Shrt',
    formality: 1.8,
    season: 'warm',
    note: 'Breezy relaxed linen with drawstring waist; effortless summer',
  },
  {
    id: 'tailored-shorts',
    label: 'Tailored / Pleated Shorts',
    shortLabel: 'Tailored Shrt',
    formality: 2.8,
    season: 'warm',
    note: 'Front pleats & cuffed drape; elevated warm-weather polish',
  },
  {
    id: 'denim-shorts',
    label: 'Denim Shorts',
    shortLabel: 'Denim Shrt',
    formality: 1.5,
    season: 'warm',
    note: '5-pocket cuffed denim; laid-back weekend casual',
  },
  {
    id: 'athletic-shorts',
    label: 'Athletic / Sweat Shorts',
    shortLabel: 'Athletic Shrt',
    formality: 1.1,
    season: 'warm',
    note: 'Soft jersey or technical mesh; athleisure & off-duty lounge',
  },
  {
    id: 'swim-trunks',
    label: 'Swim Trunks',
    shortLabel: 'Swim Trunks',
    formality: 1.0,
    season: 'warm',
    note: 'Short 5"–6" resort trunks with drawstring; beach & poolside',
  },
];

export const SHOES_GARMENT_TYPES: GarmentTypeOption<ShoesGarmentType>[] = [
  {
    id: 'sneakers',
    label: 'Minimalist Sneakers',
    shortLabel: 'Sneakers',
    formality: 2.0,
    season: 'all',
    note: 'Low-profile leather/canvas, relaxed modern finish',
  },
  {
    id: 'chunky-sneakers',
    label: 'Retro / Chunky Sneakers',
    shortLabel: 'Retro Snkrs',
    formality: 1.5,
    season: 'all',
    note: 'Sculpted thick sole & paneled runner; streetwear & athleisure',
  },
  {
    id: 'boat-shoes',
    label: 'Boat Shoes / Espadrilles',
    shortLabel: 'Boat Shoes',
    formality: 2.3,
    season: 'warm',
    note: 'Moc-toe deck shoe / woven espadrille; coastal summer casual',
  },
  {
    id: 'sandals',
    label: 'Leather Sandals / Slides',
    shortLabel: 'Sandals',
    formality: 1.2,
    season: 'warm',
    note: 'Open double-strap leather sandal or resort slide; warm-weather',
  },
  {
    id: 'driving-mocs',
    label: 'Driving Mocs',
    shortLabel: 'Driving Mocs',
    formality: 3.1,
    season: 'warm',
    note: 'Supple suede moccasin with pebbled rubber sole; Riviera smart casual',
  },
  {
    id: 'loafers',
    label: 'Loafers',
    shortLabel: 'Loafers',
    formality: 3.8,
    season: 'all',
    note: 'Slip-on penny strap, effortlessly smart casual',
  },
  {
    id: 'chukka-boots',
    label: 'Chukka / Desert Boots',
    shortLabel: 'Chukkas',
    formality: 3.0,
    season: 'cool',
    note: 'Ankle-high 2-eyelet boot on crepe sole; heritage smart casual',
  },
  {
    id: 'chelsea-boots',
    label: 'Chelsea Boots',
    shortLabel: 'Chelsea',
    formality: 3.5,
    season: 'cool',
    note: 'Sleek ankle shaft & elastic gore, cool-weather polish',
  },
  {
    id: 'work-boots',
    label: 'Lace-Up / Work Boots',
    shortLabel: 'Work Boots',
    formality: 2.2,
    season: 'cool',
    note: 'Rugged tall laced shaft & lugged sole; workwear & raw denim',
  },
  {
    id: 'dress-shoes',
    label: 'Dress Shoes',
    shortLabel: 'Dress Shoes',
    formality: 4.8,
    season: 'all',
    note: 'Cap-toe lace-up oxford/derby, formal tailoring',
  },
];

export const SHORTS_TYPES: BottomsGarmentType[] = [
  'chino-shorts',
  'linen-shorts',
  'tailored-shorts',
  'denim-shorts',
  'athletic-shorts',
  'swim-trunks',
];

export function isShortsType(id: BottomsGarmentType): boolean {
  return SHORTS_TYPES.includes(id);
}

export function isDrawstringShorts(id: BottomsGarmentType): boolean {
  return id === 'linen-shorts' || id === 'athletic-shorts' || id === 'swim-trunks';
}

export function isBootType(id: ShoesGarmentType): boolean {
  return id === 'chukka-boots' || id === 'chelsea-boots' || id === 'work-boots';
}

export function isWarmWeatherShoe(id: ShoesGarmentType): boolean {
  return id === 'boat-shoes' || id === 'sandals' || id === 'driving-mocs';
}

export function isLeatherShoeType(id: ShoesGarmentType): boolean {
  return (
    id === 'loafers' ||
    id === 'driving-mocs' ||
    id === 'chukka-boots' ||
    id === 'chelsea-boots' ||
    id === 'work-boots' ||
    id === 'dress-shoes' ||
    id === 'boat-shoes'
  );
}

export const TOTAL_GARMENT_SILHOUETTES =
  OUTER_GARMENT_TYPES.filter((g) => g.id !== 'none').length +
  MID_GARMENT_TYPES.filter((g) => g.id !== 'none').length +
  BASE_GARMENT_TYPES.length +
  BOTTOMS_GARMENT_TYPES.length +
  SHOES_GARMENT_TYPES.length;

export function getOuterMeta(id: OuterGarmentType) {
  return OUTER_GARMENT_TYPES.find((g) => g.id === id) ?? OUTER_GARMENT_TYPES[0];
}
export function getMidMeta(id: MidGarmentType) {
  return MID_GARMENT_TYPES.find((g) => g.id === id) ?? MID_GARMENT_TYPES[0];
}
export function getBaseMeta(id: BaseGarmentType) {
  return BASE_GARMENT_TYPES.find((g) => g.id === id) ?? BASE_GARMENT_TYPES[0];
}
export function getBottomsMeta(id: BottomsGarmentType) {
  return BOTTOMS_GARMENT_TYPES.find((g) => g.id === id) ?? BOTTOMS_GARMENT_TYPES[1];
}
export function getShoesMeta(id: ShoesGarmentType) {
  return SHOES_GARMENT_TYPES.find((g) => g.id === id) ?? SHOES_GARMENT_TYPES[0];
}

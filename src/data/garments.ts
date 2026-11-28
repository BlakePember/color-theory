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

export type MidGarmentType = 'none' | 'crewneck' | 'cardigan' | 'quarter-zip';

export type BaseGarmentType = 'tshirt' | 'polo' | 'oxford' | 'henley';

export type BottomsGarmentType =
  | 'jeans'
  | 'chinos'
  | 'wool-trousers'
  | 'shorts';

export type ShoesGarmentType =
  | 'sneakers'
  | 'loafers'
  | 'chelsea-boots'
  | 'dress-shoes';

export interface GarmentTypeOption<T extends string> {
  id: T;
  label: string;
  shortLabel: string;
  /** Formality scale: 1 (very casual) to 5 (formal tailored) */
  formality: number;
  note: string;
}

export const OUTER_GARMENT_TYPES: GarmentTypeOption<OuterGarmentType>[] = [
  { id: 'none', label: 'None', shortLabel: 'None', formality: 0, note: 'No outer layer' },
  {
    id: 'blazer',
    label: 'Blazer',
    shortLabel: 'Blazer',
    formality: 4.5,
    note: 'Structured lapels, smart-casual to tailored',
  },
  {
    id: 'bomber',
    label: 'Bomber Jacket',
    shortLabel: 'Bomber',
    formality: 2.0,
    note: 'Cropped ribbed collar & cuffs, relaxed casual',
  },
  {
    id: 'denim-jacket',
    label: 'Denim Jacket',
    shortLabel: 'Denim Jkt',
    formality: 1.8,
    note: 'Structured workwear trucker cut, casual heritage',
  },
  {
    id: 'overshirt',
    label: 'Overshirt',
    shortLabel: 'Overshirt',
    formality: 2.6,
    note: 'Versatile chore/shirt-jacket silhouette',
  },
  {
    id: 'overcoat',
    label: 'Overcoat',
    shortLabel: 'Overcoat',
    formality: 4.2,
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
    note: 'Classic ribbed knit; frames a shirt collar cleanly',
  },
  {
    id: 'cardigan',
    label: 'Cardigan',
    shortLabel: 'Cardigan',
    formality: 3.3,
    note: 'Open V-neck knit that reveals base layers & collars',
  },
  {
    id: 'quarter-zip',
    label: 'Quarter-Zip',
    shortLabel: '1/4-Zip',
    formality: 3.1,
    note: 'Structured funnel collar; sleek over tees or oxfords',
  },
];

export const BASE_GARMENT_TYPES: GarmentTypeOption<BaseGarmentType>[] = [
  {
    id: 'tshirt',
    label: 'T-Shirt',
    shortLabel: 'T-Shirt',
    formality: 1.8,
    note: 'Clean crewneck jersey, effortless foundation',
  },
  {
    id: 'polo',
    label: 'Polo',
    shortLabel: 'Polo',
    formality: 3.0,
    note: 'Soft knit collar, bridges casual and tailored',
  },
  {
    id: 'oxford',
    label: 'Oxford Button-Down',
    shortLabel: 'Oxford',
    formality: 3.8,
    note: 'Crisp button-down collar, smart-casual staple',
  },
  {
    id: 'henley',
    label: 'Henley',
    shortLabel: 'Henley',
    formality: 2.0,
    note: 'Collarless 3-button placket, rugged casual texture',
  },
];

export const BOTTOMS_GARMENT_TYPES: GarmentTypeOption<BottomsGarmentType>[] = [
  {
    id: 'jeans',
    label: 'Jeans',
    shortLabel: 'Jeans',
    formality: 2.2,
    note: 'Five-pocket denim; versatile casual anchor',
  },
  {
    id: 'chinos',
    label: 'Chinos',
    shortLabel: 'Chinos',
    formality: 3.2,
    note: 'Clean cotton twill; effortless smart-casual staple',
  },
  {
    id: 'wool-trousers',
    label: 'Wool Trousers',
    shortLabel: 'Wool Trs',
    formality: 4.4,
    note: 'Pleated drape with crisp center crease',
  },
  {
    id: 'shorts',
    label: 'Shorts',
    shortLabel: 'Shorts',
    formality: 1.3,
    note: 'Tailored warm-weather length, casual only',
  },
];

export const SHOES_GARMENT_TYPES: GarmentTypeOption<ShoesGarmentType>[] = [
  {
    id: 'sneakers',
    label: 'Minimalist Sneakers',
    shortLabel: 'Sneakers',
    formality: 2.0,
    note: 'Low-profile leather/canvas, relaxed modern finish',
  },
  {
    id: 'loafers',
    label: 'Loafers',
    shortLabel: 'Loafers',
    formality: 3.8,
    note: 'Slip-on penny strap, effortlessly smart casual',
  },
  {
    id: 'chelsea-boots',
    label: 'Chelsea Boots',
    shortLabel: 'Chelsea',
    formality: 3.5,
    note: 'Sleek ankle shaft & elastic gore, cool-weather polish',
  },
  {
    id: 'dress-shoes',
    label: 'Dress Shoes',
    shortLabel: 'Dress Shoes',
    formality: 4.8,
    note: 'Cap-toe lace-up oxford/derby, formal tailoring',
  },
];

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

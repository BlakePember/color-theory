import { OutfitState } from './colors';
import { FabricType } from './fitsAndFabrics';

export type FabricFilterId =
  | 'all'
  | 'natural'
  | 'animal-luxury'
  | 'synthetics'
  | 'warm-weather'
  | 'cold-weather';

export type FabricCategoryId = 'natural' | 'animal-luxury' | 'synthetics';

export type SwatchVisualType =
  | 'cotton'
  | 'linen'
  | 'denim'
  | 'corduroy'
  | 'wool'
  | 'merino'
  | 'cashmere'
  | 'silk'
  | 'leather-suede'
  | 'polyester'
  | 'nylon'
  | 'spandex'
  | 'viscose';

export interface FabricMaterialCard {
  id: string;
  name: string;
  subLabel?: string;
  category: FabricCategoryId;
  visualType: SwatchVisualType;
  swatchHex: string;
  seasonality: string;
  seasonTags: ('warm-weather' | 'cold-weather')[];
  breathability: 'Ultra-High' | 'High' | 'Moderate' | 'Low';
  formality: string;
  careLevel: string;
  description: string;
  bestFor: string[];
  pros: string;
  watchOut: string;
}

export interface SmartBlendItem {
  id: string;
  tagRatio: string;
  nickname: string;
  garments: string;
  whyItWorks: string;
  isWarning?: boolean;
}

export interface FabricComparisonRow {
  id: string;
  fabric: string;
  breathability: number; // 1–5
  breathabilityLabel: string;
  wrinkleResistance: number; // 1–5
  wrinkleLabel: string;
  warmth: number; // 1–5
  warmthLabel: string;
  formality: string;
}

export interface FabricOutfitPreset {
  id: string;
  title: string;
  seasonBadge: string;
  tagline: string;
  materialBreakdown: { slot: string; material: string; fabricType: FabricType }[];
  whyItWorks: string;
  outfit: OutfitState;
}

export const FABRIC_FILTERS: { id: FabricFilterId; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'natural', label: 'Natural Fibers' },
  { id: 'animal-luxury', label: 'Animal & Luxury' },
  { id: 'synthetics', label: 'Synthetics & Blends' },
  { id: 'warm-weather', label: 'Warm Weather' },
  { id: 'cold-weather', label: 'Cold Weather' },
];

export const FABRIC_CATEGORY_META: Record<
  FabricCategoryId,
  { number: string; title: string; subtitle: string }
> = {
  natural: {
    number: 'Group 01',
    title: 'Natural Plant Fibers',
    subtitle: 'Breathable, comfortable plant-based staples that form the everyday wardrobe backbone.',
  },
  'animal-luxury': {
    number: 'Group 02',
    title: 'Natural Animal & Luxury Fibers',
    subtitle: 'Insulating, structured, and richly textured materials that elevate tailoring, knitwear, and footwear.',
  },
  synthetics: {
    number: 'Group 03',
    title: 'Synthetics & Semi-Synthetics',
    subtitle: 'Engineered performance, stretch, and fluid-drape fibers—powerful in the right roles and blends.',
  },
};

export const FABRIC_MATERIALS: FabricMaterialCard[] = [
  // ================= NATURAL PLANT FIBERS =================
  {
    id: 'cotton',
    name: 'Cotton',
    subLabel: 'Poplin, Oxford, Jersey, Twill',
    category: 'natural',
    visualType: 'cotton',
    swatchHex: '#E8E4DA',
    seasonality: 'Year-Round',
    seasonTags: ['warm-weather', 'cold-weather'],
    breathability: 'High',
    formality: 'Casual → Business',
    careLevel: 'Easy Machine Wash',
    description:
      'Breathable, durable, and easy to wash—cotton is the year-round backbone of menswear. Its personality shifts dramatically by weave: crisp Poplin for dress shirts, basketweave Oxford for OCBDs, soft Jersey for tees, and diagonal Twill for chinos.',
    bestFor: ['T-Shirts', 'Oxford Button-Downs', 'Dress Shirts', 'Chinos'],
    pros: 'Skin-friendly airflow, durable through repeated washes, versatile across casual and business wear.',
    watchOut:
      'Holds onto moisture/sweat longer than technical fibers and wrinkles readily depending on weave weight (thin poplin wrinkles faster than heavy oxford).',
  },
  {
    id: 'linen',
    name: 'Linen',
    subLabel: 'Flax Fiber',
    category: 'natural',
    visualType: 'linen',
    swatchHex: '#DDD3BE',
    seasonality: 'Warm Weather',
    seasonTags: ['warm-weather'],
    breathability: 'Ultra-High',
    formality: 'Casual → Smart Casual',
    careLevel: 'Cold Wash · Air Dry',
    description:
      'Spun from flax plants, linen delivers unmatched heat release, lightweight slub texture, and an airy coastal drape that keeps you cool in high humidity.',
    bestFor: ['Summer Shirts', 'Linen Shorts & Trousers', 'Unstructured Blazers'],
    pros: 'Ultra-breathable, dries fast, softens beautifully with every wash, and reads effortlessly refined in summer.',
    watchOut:
      'Wrinkles easily—that relaxed rumple is part of its charm, so keep 100% linen out of strict business formal or Black Tie settings.',
  },
  {
    id: 'denim-twill',
    name: 'Denim & Heavy Twill',
    subLabel: 'Diagonal Warp-Faced Cotton',
    category: 'natural',
    visualType: 'denim',
    swatchHex: '#283B57',
    seasonality: 'All-Season (Best Cool)',
    seasonTags: ['cold-weather'],
    breathability: 'Moderate',
    formality: 'Casual → Smart Casual',
    careLevel: 'Wash Cold · Infrequent',
    description:
      'A rugged, densely woven diagonal cotton twill built for longevity. Indigo-dyed denim molds to your body and fades with unique character over years of wear.',
    bestFor: ['Jeans', 'Denim Jackets', 'Workwear Overshirts', 'Heavy Chinos'],
    pros: 'Exceptionally tough, hides minor wear, and anchors knitwear, suede, and blazers with grounded texture.',
    watchOut:
      'Heavyweight raw denim requires a break-in period and bleeds indigo initially; avoid frequent hot washes and tumble drying to preserve fit and dark wash.',
  },
  {
    id: 'corduroy',
    name: 'Corduroy',
    subLabel: 'Ribbed Cotton Pile (Wales)',
    category: 'natural',
    visualType: 'corduroy',
    swatchHex: '#6F523B',
    seasonality: 'Fall / Winter',
    seasonTags: ['cold-weather'],
    breathability: 'Moderate',
    formality: 'Casual → Smart Casual',
    careLevel: 'Cold Wash · Inside Out',
    description:
      'Woven with raised vertical cotton ridges (“wales”) that trap warm air and catch light softly, giving fall outfits rich depth even in neutral earth tones.',
    bestFor: ['Fall Overshirts', 'Casual Trousers', 'Heritage Sport Coats'],
    pros: 'Instant visual texture, cozy wind-blocking warmth, and hard-wearing heritage charm.',
    watchOut:
      'Strictly casual/smart-casual and cooler weather—never pair heavy corduroy with summer linen or formal dress suiting.',
  },

  // ================= NATURAL ANIMAL & LUXURY FIBERS =================
  {
    id: 'wool',
    name: 'Wool',
    subLabel: 'Worsted, Flannel, Tweed',
    category: 'animal-luxury',
    visualType: 'wool',
    swatchHex: '#46494E',
    seasonality: 'Cool / 3-Season (Worsted)',
    seasonTags: ['cold-weather'],
    breathability: 'High',
    formality: 'Smart Casual → Formal',
    careLevel: 'Dry Clean / Brush',
    description:
      'Naturally insulating, odor-resistant, elastic, and wrinkle-recovering—wool drapes cleaner than any plant fiber. Smooth Worsted wool handles year-round suits; brushed Flannel and flecked Tweed excel in autumn and winter.',
    bestFor: ['Suits & Tuxedos', 'Dress Trousers', 'Blazers', 'Overcoats'],
    pros: 'Hangs out wrinkles overnight, breathes while insulating, and delivers razor-sharp tailored drape.',
    watchOut:
      'Heat and agitation cause permanent felting/shrinkage—brush after wear, steam gently, and dry clean sparingly.',
  },
  {
    id: 'merino',
    name: 'Merino Wool',
    subLabel: 'Ultra-Fine Fleece',
    category: 'animal-luxury',
    visualType: 'merino',
    swatchHex: '#2B3B4E',
    seasonality: 'All-Season',
    seasonTags: ['warm-weather', 'cold-weather'],
    breathability: 'High',
    formality: 'Smart Casual → Business',
    careLevel: 'Cold Gentle · Lay Flat',
    description:
      'Spun from ultra-fine merino fibers thin enough to bend softly against bare skin without itchiness, naturally regulating body temperature across shifting indoor/outdoor climates.',
    bestFor: ['Fine-Gauge Crewnecks', 'Knit Polos', 'Turtlenecks', 'Travel Base Layers'],
    pros: 'Zero itch, featherlight warmth, naturally odor-resistant for multi-day travel, and layers smoothly beneath blazers.',
    watchOut:
      'Thinner knits can snag on rough watches or belt buckles—wash cold inside a mesh bag and always dry flat.',
  },
  {
    id: 'cashmere',
    name: 'Cashmere',
    subLabel: 'Luxury Goat Undercoat',
    category: 'animal-luxury',
    visualType: 'cashmere',
    swatchHex: '#C9B79C',
    seasonality: 'Fall / Winter',
    seasonTags: ['cold-weather'],
    breathability: 'High',
    formality: 'Smart Casual → Formal',
    careLevel: 'Hand Wash / Dry Clean · Fold',
    description:
      'Harvested from the fine undercoat of cashmere goats, offering up to three times the insulation of regular wool at a fraction of the weight with an unmistakable plush halo.',
    bestFor: ['Crewneck & V-Neck Sweaters', 'Scarves', 'Blended Overcoats'],
    pros: 'Unmatched softness, cloud-light warmth without bulk, and quiet luxury sheen.',
    watchOut:
      'Prone to pilling under bag straps or jacket friction—comb gently with a sweater stone, rest 24 hours between wears, and always fold (never hang on wire hangers).',
  },
  {
    id: 'silk',
    name: 'Silk',
    subLabel: 'Natural Filament Fiber',
    category: 'animal-luxury',
    visualType: 'silk',
    swatchHex: '#6E2532',
    seasonality: 'Year-Round',
    seasonTags: ['warm-weather', 'cold-weather'],
    breathability: 'High',
    formality: 'Business → Black Tie',
    careLevel: 'Dry Clean / Delicate',
    description:
      'A naturally lustrous, surprisingly strong continuous protein filament prized for rich color saturation, fluid knot recovery, and crisp formal polish.',
    bestFor: ['Neckties & Bow Ties', 'Pocket Squares', 'Tuxedo Satin Lapels', 'Summer Suit Blends'],
    pros: 'Deep dye richness, smooth tie dimpling, lightweight comfort, and essential sheen for formalwear.',
    watchOut:
      'Shows water spots, sweat rings, and fingernail snags easily—untie ties gently rather than yanking, and avoid spot-rubbing wet stains.',
  },
  {
    id: 'leather-suede',
    name: 'Smooth Leather & Suede',
    subLabel: 'Full-Grain Calfskin vs. Napped Suede',
    category: 'animal-luxury',
    visualType: 'leather-suede',
    swatchHex: '#593A27',
    seasonality: 'Year-Round (Suede shines Fall)',
    seasonTags: ['cold-weather'],
    breathability: 'Moderate',
    formality: 'Casual → Formal',
    careLevel: 'Condition / Suede Brush',
    description:
      'The structural anchor of footwear, belts, and jackets. Full-grain smooth leather polishes to a formal shine; matte napped suede softens tailored looks with tactile smart-casual warmth.',
    bestFor: ['Dress Shoes & Loafers', 'Chelsea & Chukka Boots', 'Belts', 'Minimalist Sneakers'],
    pros: 'Molds to your foot, lasts decades with cedar shoe trees, and separates casual vs. formal instantly via matte vs. polished finish.',
    watchOut:
      'Protect suede with waterproof spray before rain and brush dry; condition smooth leather periodically so creases never crack.',
  },

  // ================= SYNTHETICS & SEMI-SYNTHETICS =================
  {
    id: 'polyester',
    name: 'Polyester',
    subLabel: 'Petroleum-Based Synthetic',
    category: 'synthetics',
    visualType: 'polyester',
    swatchHex: '#52606D',
    seasonality: 'All-Season / Rain',
    seasonTags: ['warm-weather', 'cold-weather'],
    breathability: 'Low',
    formality: 'Activewear / Technical',
    careLevel: 'Very Easy Wash',
    description:
      'Engineered for high tensile strength, crisp wrinkle resistance, rapid drying, and colorfastness—genuinely useful in activewear, packable travel gear, and weatherproof outer shells.',
    bestFor: ['Rain Shells', 'Athletic Shorts & Performance Tees', 'Fleece & Technical Jackets'],
    pros: 'Resists shrinking and wrinkles, sheds water fast, and stays affordable and tough.',
    watchOut:
      'Low airflow traps heat and holds body odor—avoid 100% polyester in dress shirts, blazers, or tailored suits where it feels stuffy and reflects cheap plastic sheen.',
  },
  {
    id: 'nylon',
    name: 'Nylon',
    subLabel: 'High-Tenacity Polyamide',
    category: 'synthetics',
    visualType: 'nylon',
    swatchHex: '#354844',
    seasonality: 'All-Season / Wet Weather',
    seasonTags: ['warm-weather', 'cold-weather'],
    breathability: 'Low',
    formality: 'Casual / Technical',
    careLevel: 'Easy Cold Wash',
    description:
      'Lighter, smoother, and more abrasion-resistant than polyester—a staple for windproof outerwear, fast-drying swimwear, and reinforcing high-wear heel/toe zones in wool socks.',
    bestFor: ['Bomber Jackets', 'Windbreakers', 'Swim Trunks', 'Dress Sock Reinforcement'],
    pros: 'Featherlight wind/water resistance, crisp matte-satin finish in bombers, and super-durable stretch recovery.',
    watchOut:
      'Limited breathability in hot humidity unless engineered with micro-perforations or mesh linings; avoid high-heat ironing.',
  },
  {
    id: 'spandex',
    name: 'Spandex / Elastane',
    subLabel: 'Lycra® Stretch Fiber',
    category: 'synthetics',
    visualType: 'spandex',
    swatchHex: '#3D3E42',
    seasonality: 'All-Season (Blended)',
    seasonTags: ['warm-weather', 'cold-weather'],
    breathability: 'Low',
    formality: 'Hidden Comfort Additive',
    careLevel: 'Wash Cold · Hang Dry',
    description:
      'Pure elastic stretch and snap-back recovery—never worn on its own, always blended at 1–5% into denim, chinos, knit cuffs, and active fabrics for effortless mobility.',
    bestFor: ['Stretch Chinos & Jeans (1–2%)', 'Performance Polos', 'Ribbed Sweater Cuffs'],
    pros: 'Eliminates knee tightness and waistband pinch while keeping slim/straight silhouettes sharp.',
    watchOut:
      'High dryer heat permanently cooks elastane fibers, causing wavy seams and saggy knees—air-dry stretch pants to double their lifespan.',
  },
  {
    id: 'viscose-tencel',
    name: 'Viscose / Modal / Tencel',
    subLabel: 'Wood-Pulp Semi-Synthetics (Lyocell & Rayon)',
    category: 'synthetics',
    visualType: 'viscose',
    swatchHex: '#7A8E8C',
    seasonality: 'Warm Weather',
    seasonTags: ['warm-weather'],
    breathability: 'High',
    formality: 'Casual → Smart Casual',
    careLevel: 'Cold Gentle · Hang Dry',
    description:
      'Semi-synthetic cellulosic fibers regenerated from beech, eucalyptus, or bamboo wood pulp. They feel cool-to-the-touch with a fluid, silky drape that flows effortlessly in warm weather.',
    bestFor: ['Camp-Collar / Resort Shirts', 'Ultra-Soft Tees', 'Jacket Linings (Cupro/Bemberg)'],
    pros: 'Silky hand-feel, moisture-wicking coolness, vibrant print clarity, and liquid drape (Tencel/Lyocell is also closed-loop and stronger).',
    watchOut:
      'Standard viscose/rayon loses tensile strength when wet and shrinks easily in hot wash/dry cycles—always wash cold and steam while damp.',
  },
];

export const SMART_TAG_BLENDS: SmartBlendItem[] = [
  {
    id: 'cotton-elastane',
    tagRatio: '98% Cotton / 2% Spandex',
    nickname: 'The Modern Chino & Denim Sweet Spot',
    garments: 'Jeans, Chinos & Stretch OCBDs',
    whyItWorks:
      'Preserves authentic matte cotton structure and breathability while adding just enough give at the seat, knees, and elbows for all-day movement.',
  },
  {
    id: 'cotton-linen',
    tagRatio: '55% Linen / 45% Cotton',
    nickname: 'Wrinkle-Tamed Summer Staple',
    garments: 'Summer Button-Downs, Resort Trousers & Overshirts',
    whyItWorks:
      'Delivers linen’s crisp airflow and cool touch while cotton adds body and dramatically cuts down on sharp creasing.',
  },
  {
    id: 'wool-cashmere',
    tagRatio: '90% Wool / 10% Cashmere',
    nickname: 'Durable Everyday Luxury',
    garments: 'Overcoats, Topcoats & Crewneck Sweaters',
    whyItWorks:
      'Injects cashmere’s velvety hand-feel and warmth into a structured wool backbone that holds its shape and pills far less than 100% cashmere.',
  },
  {
    id: 'wool-silk-linen',
    tagRatio: 'Wool / Silk / Linen',
    nickname: 'Sartorial Summer Tailoring Triad',
    garments: 'Warm-Weather Blazers & Sport Coats',
    whyItWorks:
      'Wool provides wrinkle recovery, linen brings open-weave breathability and slub character, and silk adds refined sheen and strength.',
  },
  {
    id: 'poly-warning',
    tagRatio: '> 30% Polyester in Suiting / Shirts',
    nickname: 'Tag Red Flag — Watch Out',
    garments: 'Dress Shirts, Suits & Blazers',
    whyItWorks:
      'High polyester ratios in tailored clothing trap body heat, retain odor, and create a harsh synthetic sheen under indoor lighting. Reserve synthetics for rain shells, swimwear, and gym wear.',
    isWarning: true,
  },
];

export const FABRIC_COMPARISON_TABLE: FabricComparisonRow[] = [
  {
    id: 'cotton',
    fabric: 'Cotton (Poplin / Oxford / Twill)',
    breathability: 4,
    breathabilityLabel: 'High',
    wrinkleResistance: 2,
    wrinkleLabel: 'Low–Med',
    warmth: 3,
    warmthLabel: 'Medium',
    formality: 'Casual → Business',
  },
  {
    id: 'linen',
    fabric: 'Linen (Flax)',
    breathability: 5,
    breathabilityLabel: 'Ultra-High',
    wrinkleResistance: 1,
    wrinkleLabel: 'Low (Wrinkles)',
    warmth: 1,
    warmthLabel: 'Very Cool',
    formality: 'Casual → Smart Casual',
  },
  {
    id: 'denim',
    fabric: 'Denim / Heavy Twill',
    breathability: 3,
    breathabilityLabel: 'Moderate',
    wrinkleResistance: 4,
    wrinkleLabel: 'High',
    warmth: 4,
    warmthLabel: 'Warm',
    formality: 'Casual → Smart Casual',
  },
  {
    id: 'corduroy',
    fabric: 'Corduroy',
    breathability: 3,
    breathabilityLabel: 'Moderate',
    wrinkleResistance: 4,
    wrinkleLabel: 'High',
    warmth: 4,
    warmthLabel: 'Warm (Fall/Winter)',
    formality: 'Casual → Smart Casual',
  },
  {
    id: 'wool',
    fabric: 'Wool (Worsted / Flannel / Tweed)',
    breathability: 4,
    breathabilityLabel: 'High',
    wrinkleResistance: 5,
    wrinkleLabel: 'Excellent',
    warmth: 4,
    warmthLabel: 'Warm (Regulates)',
    formality: 'Smart Casual → Formal',
  },
  {
    id: 'merino',
    fabric: 'Merino Wool',
    breathability: 4,
    breathabilityLabel: 'High',
    wrinkleResistance: 5,
    wrinkleLabel: 'Excellent',
    warmth: 4,
    warmthLabel: 'Temp-Regulating',
    formality: 'Smart Casual → Business',
  },
  {
    id: 'cashmere',
    fabric: 'Cashmere',
    breathability: 4,
    breathabilityLabel: 'High',
    wrinkleResistance: 4,
    wrinkleLabel: 'High',
    warmth: 5,
    warmthLabel: 'Ultra-Warm',
    formality: 'Smart Casual → Formal',
  },
  {
    id: 'silk',
    fabric: 'Silk',
    breathability: 4,
    breathabilityLabel: 'High',
    wrinkleResistance: 3,
    wrinkleLabel: 'Moderate',
    warmth: 2,
    warmthLabel: 'Light',
    formality: 'Business → Black Tie',
  },
  {
    id: 'leather-suede',
    fabric: 'Smooth Leather / Suede',
    breathability: 2,
    breathabilityLabel: 'Low–Med',
    wrinkleResistance: 4,
    wrinkleLabel: 'High',
    warmth: 4,
    warmthLabel: 'Wind-Blocking',
    formality: 'Casual → Formal',
  },
  {
    id: 'polyester',
    fabric: 'Polyester',
    breathability: 1,
    breathabilityLabel: 'Low',
    wrinkleResistance: 5,
    wrinkleLabel: 'Excellent',
    warmth: 3,
    warmthLabel: 'Traps Heat',
    formality: 'Active / Technical',
  },
  {
    id: 'nylon',
    fabric: 'Nylon',
    breathability: 2,
    breathabilityLabel: 'Low–Med',
    wrinkleResistance: 5,
    wrinkleLabel: 'Excellent',
    warmth: 3,
    warmthLabel: 'Wind-Blocking',
    formality: 'Casual / Technical',
  },
  {
    id: 'viscose',
    fabric: 'Viscose / Modal / Tencel',
    breathability: 4,
    breathabilityLabel: 'High',
    wrinkleResistance: 2,
    wrinkleLabel: 'Low–Med',
    warmth: 2,
    warmthLabel: 'Cool Drape',
    formality: 'Casual → Smart Casual',
  },
];

export const FABRIC_OUTFIT_PRESETS: FabricOutfitPreset[] = [
  {
    id: 'summer-breathable',
    title: 'Summer Breathable Fit',
    seasonBadge: 'Warm Weather',
    tagline: 'Linen shirt + Cotton chinos + Suede loafers',
    materialBreakdown: [
      { slot: 'Base Top', material: 'Alabaster Linen Oxford', fabricType: 'linen' },
      { slot: 'Bottoms', material: 'Stone Cotton Twill Chinos', fabricType: 'cotton' },
      { slot: 'Footwear', material: 'Walnut Suede Loafers', fabricType: 'suede' },
    ],
    whyItWorks:
      'Pairs ultra-breathable open-weave Linen on top with crisp mid-weight Cotton twill chinos and velvety matte Suede loafers—keeping airflow high and texture effortlessly balanced without winter bulk.',
    outfit: {
      hasJacket: false,
      outerType: 'none',
      jacket: 'stone',
      hasMidLayer: false,
      midType: 'none',
      midLayer: 'oatmeal',
      baseType: 'oxford',
      top: 'alabaster',
      hasBelt: true,
      belt: 'walnut',
      bottomsType: 'chinos',
      bottoms: 'stone',
      shoesType: 'loafers',
      shoes: 'walnut',
      fabrics: {
        top: 'linen',
        bottoms: 'cotton',
        shoes: 'suede',
      },
      accessories: {
        beltStyle: 'braided',
        beltMetal: 'gold',
        hardwareFinish: 'gold',
        watch: { type: 'leather-strap', strapColor: 'walnut', metal: 'gold' },
        eyewear: {
          style: 'clubmaster',
          lensMode: 'sunglasses',
          frameFinish: 'tortoiseshell',
        },
      },
    },
  },
  {
    id: 'fall-texture-mix',
    title: 'Fall Texture Mix',
    seasonBadge: 'Cool Weather',
    tagline: 'Wool coat + Knit sweater + Corduroy + Leather boots',
    materialBreakdown: [
      { slot: 'Outer', material: 'Camel Wool / Cashmere Overcoat', fabricType: 'wool-tweed' },
      { slot: 'Mid Layer', material: 'Charcoal Merino Knit Crewneck', fabricType: 'knit' },
      { slot: 'Bottoms', material: 'Olive Ribbed Corduroy Trousers', fabricType: 'corduroy' },
      { slot: 'Footwear', material: 'Espresso Smooth Leather Boots', fabricType: 'smooth-leather' },
    ],
    whyItWorks:
      'Stacks four distinct cool-weather textures—structured Wool, soft Merino Knit, ribbed Corduroy wales, and sleek Smooth Leather—so a calm neutral palette still looks deeply dimensional.',
    outfit: {
      hasJacket: true,
      outerType: 'overcoat',
      jacket: 'camel',
      hasMidLayer: true,
      midType: 'crewneck',
      midLayer: 'charcoal',
      baseType: 'tshirt',
      top: 'cream',
      hasBelt: true,
      belt: 'espresso',
      bottomsType: 'chinos',
      bottoms: 'olive',
      shoesType: 'chelsea-boots',
      shoes: 'espresso',
      fabrics: {
        jacket: 'wool-tweed',
        midLayer: 'knit',
        top: 'cotton',
        bottoms: 'corduroy',
        shoes: 'smooth-leather',
      },
      accessories: {
        beltStyle: 'casual-leather',
        beltMetal: 'gold',
        hardwareFinish: 'gold',
        watch: { type: 'leather-strap', strapColor: 'espresso', metal: 'gold' },
      },
    },
  },
  {
    id: 'everyday-classic',
    title: 'Everyday Classic',
    seasonBadge: 'All-Season',
    tagline: 'Cotton OCBD + Raw Indigo Denim + Smooth Leather sneakers',
    materialBreakdown: [
      { slot: 'Base Top', material: 'Sky Blue Cotton Oxford (OCBD)', fabricType: 'cotton' },
      { slot: 'Bottoms', material: 'Raw Indigo Diagonal Twill Denim', fabricType: 'denim' },
      { slot: 'Footwear', material: 'Stark White Smooth Leather Sneakers', fabricType: 'smooth-leather' },
    ],
    whyItWorks:
      'The timeless year-round trio: breathable basketweave Cotton, sturdy Raw Indigo Denim, and wipe-clean full-grain Smooth Leather sneakers work across three seasons with effortless durability.',
    outfit: {
      hasJacket: false,
      outerType: 'none',
      jacket: 'navy',
      hasMidLayer: false,
      midType: 'none',
      midLayer: 'heather-gray',
      baseType: 'oxford',
      top: 'sky-blue',
      hasBelt: true,
      belt: 'chocolate',
      bottomsType: 'jeans',
      bottoms: 'indigo-denim',
      shoesType: 'sneakers',
      shoes: 'white',
      fabrics: {
        top: 'cotton',
        bottoms: 'denim',
        shoes: 'smooth-leather',
      },
      accessories: {
        beltStyle: 'casual-leather',
        beltMetal: 'silver',
        hardwareFinish: 'silver',
        watch: { type: 'metal-bracelet', strapColor: 'chocolate', metal: 'silver' },
      },
    },
  },
];

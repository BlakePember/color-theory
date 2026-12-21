import { OutfitState } from './colors';

export type FragranceFilterId =
  | 'all'
  | 'warm-weather'
  | 'cold-weather'
  | 'year-round'
  | 'fundamentals';

export type FragranceSeasonGroup = 'warm-weather' | 'cold-weather' | 'year-round';

export interface SeasonScienceSide {
  id: 'heat' | 'cold';
  seasonTag: string;
  title: string;
  physicsLabel: string;
  mechanism: string;
  avoid: string;
  choose: string;
  accentHex: string;
  toneClass: 'warm' | 'cool';
}

export interface SeasonalScentProfile {
  id: string;
  season: string;
  subtitle: string;
  filterGroup: FragranceSeasonGroup;
  bestTemp: string;
  vibe: string;
  keyNotes: string[];
  occasions: string;
  summary: string;
  sprayGuidance: string;
  accentHex: string;
}

export interface NotePyramidTier {
  id: 'top' | 'heart' | 'base';
  tierLabel: string;
  window: string;
  role: string;
  examples: string[];
  fillHex: string;
  textHex: string;
  description: string;
}

export interface ConcentrationLevel {
  id: string;
  abbr: string;
  name: string;
  oilRange: string;
  barPercent: number;
  longevity: string;
  projection: string;
  bestUse: string;
}

export interface ScentFamilyCard {
  id: string;
  name: string;
  seasonFit: FragranceSeasonGroup[];
  seasonLabel: string;
  signatureNotes: string;
  character: string;
  swatchHex: string;
}

export interface ApplicationRule {
  id: string;
  category: string;
  title: string;
  detail: string;
}

export interface FragranceOutfitPreset {
  id: string;
  title: string;
  scentProfile: string;
  seasonBadge: string;
  filterGroup: FragranceSeasonGroup;
  concentrationTip: string;
  keyNotes: string[];
  outfitSummary: string;
  whyItPairs: string;
  outfit: OutfitState;
}

export const FRAGRANCE_FILTERS: { id: FragranceFilterId; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'warm-weather', label: 'Warm Weather' },
  { id: 'cold-weather', label: 'Cold Weather' },
  { id: 'year-round', label: 'Year-Round' },
  { id: 'fundamentals', label: 'Fundamentals' },
];

export const SEASONALITY_SCIENCE: SeasonScienceSide[] = [
  {
    id: 'heat',
    seasonTag: 'Spring / Summer · 70°F+',
    title: 'Heat & Humidity',
    physicsLabel: 'Fast Evaporation · Amplified Projection',
    mechanism:
      'Warm skin and hot, humid air accelerate evaporation—pushing fragrance molecules off your skin far faster and amplifying projection in every direction.',
    avoid:
      'Heavy vanilla, syrupy amber, thick gourmands, and smoky oud quickly turn cloying, sticky, and overwhelming in high heat.',
    choose:
      'Crisp, airy, volatile notes—citrus (bergamot, grapefruit), marine/aquatic accords, neroli, mint, ginger, and light woods—that feel cooling and breathable.',
    accentHex: '#C47B2B',
    toneClass: 'warm',
  },
  {
    id: 'cold',
    seasonTag: 'Fall / Winter · Below 55°F',
    title: 'Cold Air & Layers',
    physicsLabel: 'Slow Evaporation · Muted Projection',
    mechanism:
      'Cold air slows molecular evaporation and heavy coats muffle scent trails. Delicate summer citrus scents often vanish within 45–60 minutes outdoors.',
    avoid:
      'Ultra-light colognes, airy citrus splashes, and sheer aquatic mists struggle to cut through chilly wind and wool layers.',
    choose:
      'Dense, slow-evaporating base notes—amber, vanilla, tonka, warm spices, tobacco, leather, oud, incense, and dark woods—that cut through crisp air and radiate cozy warmth.',
    accentHex: '#2E4C6D',
    toneClass: 'cool',
  },
];

export const SEASONAL_SCENT_PROFILES: SeasonalScentProfile[] = [
  {
    id: 'summer',
    season: 'Summer / High Heat',
    subtitle: 'Fresh & Crisp',
    filterGroup: 'warm-weather',
    bestTemp: '75°F – 95°F+',
    vibe: 'Clean, energizing, breathable',
    keyNotes: ['Bergamot', 'Grapefruit', 'Lemon', 'Aquatic / Marine', 'Neroli', 'Mint', 'Ginger', 'Light Musk'],
    occasions: 'Daytime, Resort, Beach, Patio & Humid Commutes',
    summary:
      'Built around sparkling top notes and sheer dry-downs that cut through humidity without ever feeling heavy or suffocating.',
    sprayGuidance: '4–5 light sprays (EDTs / Colognes flash off quicker outdoors)',
    accentHex: '#3B7EA1',
  },
  {
    id: 'spring',
    season: 'Spring',
    subtitle: 'Green & Aromatic',
    filterGroup: 'warm-weather',
    bestTemp: '55°F – 75°F',
    vibe: 'Fresh, tailored, effortless',
    keyNotes: ['Green Herbs', 'Vetiver', 'Iris', 'Crisp Apple / Pear', 'Lavender', 'Light Cedar'],
    occasions: 'Office, Brunch, Weddings & Smart-Casual Days',
    summary:
      'Bridges crisp mornings and mild afternoons with botanical greens, powdery iris sophistication, and clean aromatic herbs.',
    sprayGuidance: '3–4 sprays on neck and chest under a breathable shirt',
    accentHex: '#4E7A56',
  },
  {
    id: 'fall',
    season: 'Fall',
    subtitle: 'Warm, Earthy & Spiced',
    filterGroup: 'cold-weather',
    bestTemp: '45°F – 65°F',
    vibe: 'Grounded, cozy, refined',
    keyNotes: ['Cardamom', 'Cinnamon', 'Earthy Vetiver', 'Cedar / Sandalwood', 'Suede / Leather', 'Plum / Fig', 'Dry Amber'],
    occasions: 'Date Night, Autumn Evenings, Knitwear & Tailored Layers',
    summary:
      'Mirrors textured fabrics like wool, suede, and corduroy with dry woodiness, aromatic baking spices, and restrained amber warmth.',
    sprayGuidance: '2–3 sprays (sides of neck + chest beneath knitwear)',
    accentHex: '#9C552B',
  },
  {
    id: 'winter',
    season: 'Winter / Cold Nights',
    subtitle: 'Rich, Sweet & Resinous',
    filterGroup: 'cold-weather',
    bestTemp: 'Below 45°F',
    vibe: 'Bold, enveloping, evening-ready',
    keyNotes: ['Vanilla', 'Tonka Bean', 'Rum / Cognac', 'Incense', 'Oud', 'Labdanum', 'Tobacco', 'Heavy Spices'],
    occasions: 'Cold Nights, Black Tie, Holiday Dinners & Overcoat Weather',
    summary:
      'Anchors heavy winter outerwear with slow-burning resinous bases and decadent boozy-sweet notes that bloom gently in freezing air.',
    sprayGuidance: '1–2 sprays (dense EDPs, Parfums & Elixirs carry far indoors)',
    accentHex: '#6E2A35',
  },
  {
    id: 'year-round',
    season: 'Year-Round / Signature',
    subtitle: 'Versatile "Dumb Reaches"',
    filterGroup: 'year-round',
    bestTemp: '45°F – 85°F (All-Season)',
    vibe: 'Clean, modern, adaptable',
    keyNotes: ['Ambroxan', 'Bergamot', 'Grapefruit', 'Cedarwood', 'Black Pepper', 'Crisp Fruit / Woods'],
    occasions: 'Daily Office, Travel, Casual Errands & Spontaneous Date Nights',
    summary:
      'Balanced "Blue" (ambroxan + citrus + clean woods) and Citrus-Woody / Fruity-Woody signatures that never offend in closed rooms and adapt smoothly to nearly any temperature or outfit.',
    sprayGuidance: '2–3 sprays indoors; up to 4 outdoors',
    accentHex: '#253D5B',
  },
];

export const NOTE_PYRAMID_TIERS: NotePyramidTier[] = [
  {
    id: 'top',
    tierLabel: 'Top Notes',
    window: '0 – 30 min',
    role: 'The First Impression',
    examples: ['Bergamot', 'Lemon / Grapefruit', 'Mint', 'Green Herbs', 'Pink Pepper'],
    fillHex: '#E9EFE7',
    textHex: '#28472D',
    description:
      'Smallest, most volatile molecules that burst immediately upon spraying—bright and inviting, but they evaporate fastest. Never judge a bottle solely on the first 5 minutes.',
  },
  {
    id: 'heart',
    tierLabel: 'Heart / Middle Notes',
    window: '1 – 4 hrs',
    role: 'The Core Character',
    examples: ['Cardamom', 'Cinnamon', 'Lavender', 'Iris', 'Black Tea', 'Geranium'],
    fillHex: '#F3EDE2',
    textHex: '#6B471F',
    description:
      'Emerges as the sharp citrus opening settles, forming the true personality of the scent and seamlessly bridging bright top notes into the deeper dry-down.',
  },
  {
    id: 'base',
    tierLabel: 'Base Notes',
    window: '4 – 12+ hrs',
    role: 'The Lingering Dry-Down',
    examples: ['Amber', 'Vanilla', 'Sandalwood', 'Vetiver', 'Clean Musk', 'Leather / Oud'],
    fillHex: '#E9E5DF',
    textHex: '#1A1A19',
    description:
      'Largest, heaviest molecules that anchor the fragrance onto skin and jacket lapels all day. This is what people actually smell hours later—and what carries through cold weather.',
  },
];

export const CONCENTRATION_LEVELS: ConcentrationLevel[] = [
  {
    id: 'edc',
    abbr: 'EDC',
    name: 'Eau de Cologne',
    oilRange: '2 – 4%',
    barPercent: 18,
    longevity: '1 – 3 hrs',
    projection: 'Bright splash, fades quickly',
    bestUse: 'Hot summer refresh, post-gym or morning splash',
  },
  {
    id: 'edt',
    abbr: 'EDT',
    name: 'Eau de Toilette',
    oilRange: '5 – 15%',
    barPercent: 42,
    longevity: '3 – 6 hrs',
    projection: 'Crisp, lively initial lift',
    bestUse: 'Daytime office, warm weather & airy citrus/aromatic scents',
  },
  {
    id: 'edp',
    abbr: 'EDP',
    name: 'Eau de Parfum',
    oilRange: '15 – 20%',
    barPercent: 68,
    longevity: '6 – 10 hrs',
    projection: 'Smooth, balanced all-day trail',
    bestUse: 'Versatile daily signature, smart-casual & evening wear',
  },
  {
    id: 'parfum',
    abbr: 'Parfum',
    name: 'Parfum / Extrait',
    oilRange: '20 – 30%+',
    barPercent: 88,
    longevity: '8 – 14+ hrs',
    projection: 'Dense, richer, sits closer to skin',
    bestUse: 'Date nights, formal dinners & cool-weather tailoring',
  },
  {
    id: 'elixir',
    abbr: 'Elixir',
    name: 'Elixir',
    oilRange: '20 – 35%+ (Dense)',
    barPercent: 98,
    longevity: '10 – 16+ hrs',
    projection: 'Potent resinous aura (use sparingly)',
    bestUse: 'Cold winter nights & special occasions — 1–2 sprays max',
  },
];

export const CORE_SCENT_FAMILIES: ScentFamilyCard[] = [
  {
    id: 'citrus-fresh',
    name: 'Citrus / Fresh',
    seasonFit: ['warm-weather', 'year-round'],
    seasonLabel: 'Summer · Spring',
    signatureNotes: 'Bergamot, Lemon, Grapefruit, Neroli, Petitgrain',
    character: 'Zesty, spotless, and uplifting—like a freshly pressed white linen shirt.',
    swatchHex: '#D8B452',
  },
  {
    id: 'aquatic-blue',
    name: 'Aquatic / Blue',
    seasonFit: ['warm-weather', 'year-round'],
    seasonLabel: 'Year-Round · Summer',
    signatureNotes: 'Sea Salt, Ambroxan, Grapefruit, Crisp Ginger, Clean Woods',
    character: 'Shower-fresh modern versatility that moves seamlessly from desk to dinner.',
    swatchHex: '#356085',
  },
  {
    id: 'aromatic-fougere',
    name: 'Aromatic / Fougère',
    seasonFit: ['warm-weather', 'year-round'],
    seasonLabel: 'Spring · Year-Round',
    signatureNotes: 'Lavender, Oakmoss, Sage, Coumarin, Rosemary, Geranium',
    character: 'Classic barbershop cleanliness—tailored, masculine, and effortlessly sharp.',
    swatchHex: '#507257',
  },
  {
    id: 'woody-earthy',
    name: 'Woody / Earthy',
    seasonFit: ['cold-weather', 'year-round'],
    seasonLabel: 'Fall · Year-Round',
    signatureNotes: 'Cedarwood, Vetiver, Sandalwood, Patchouli, Cypress, Iso E Super',
    character: 'Dry, grounded, and architectural—natural partner to tailoring and knitwear.',
    swatchHex: '#6F543D',
  },
  {
    id: 'amber-spicy',
    name: 'Amber / Warm Spicy',
    seasonFit: ['cold-weather'],
    seasonLabel: 'Fall · Winter',
    signatureNotes: 'Cardamom, Cinnamon, Benzoin, Labdanum, Tonka, Nutmeg',
    character: 'Golden, inviting warmth with subtle sweetness—magnetic for cool evenings.',
    swatchHex: '#A65D2A',
  },
  {
    id: 'leather-smoky',
    name: 'Leather / Smoky',
    seasonFit: ['cold-weather'],
    seasonLabel: 'Fall · Winter',
    signatureNotes: 'Suede, Birch Tar, Tobacco Leaf, Incense, Dark Oud, Saffron',
    character: 'Confident, mysterious, and textured—echoes leather jackets, boots, and wool coats.',
    swatchHex: '#46332A',
  },
  {
    id: 'gourmand',
    name: 'Gourmand',
    seasonFit: ['cold-weather'],
    seasonLabel: 'Winter · Cold Nights',
    signatureNotes: 'Vanilla, Roasted Coffee, Rum, Cognac, Praline, Dark Cacao',
    character: 'Edible, cozy, and decadent—best saved strictly for crisp cold air and date nights.',
    swatchHex: '#7A4733',
  },
];

export const APPLICATION_RULES: ApplicationRule[] = [
  {
    id: 'pulse-points',
    category: 'Where to Spray',
    title: 'Hit warm pulse points (5–6 inches away)',
    detail:
      'Target sides or back of the neck, inner wrists, and upper chest under your shirt. Body heat gently diffuses the scent throughout the day without blasting people directly in front of you.',
  },
  {
    id: 'no-rub',
    category: 'Golden Rule #1',
    title: 'Never rub your wrists together',
    detail:
      'Friction generates excess heat that crushes delicate citrus and herbal top notes, flattening the opening and shortening wear time. Spray and let it air-dry naturally.',
  },
  {
    id: 'moisturize',
    category: 'Golden Rule #2',
    title: 'Moisturize first for 2× longevity',
    detail:
      'Dry skin drinks up fragrance oils rapidly. Applying an unscented lotion right after showering creates a hydrated barrier that locks scent molecules in place hours longer.',
  },
  {
    id: 'spray-count',
    category: 'Golden Rule #3',
    title: 'Dial spray count to strength & room size',
    detail:
      'Fragrance should be discovered, not announced. Use 1–2 sprays for a dense winter Elixir or small office; 2–3 sprays for an everyday EDP; and 4–5 sprays for a light summer EDT outdoors.',
  },
  {
    id: 'storage',
    category: 'Storage Tip',
    title: 'Keep bottles out of sunlight & steamy bathrooms',
    detail:
      'Direct UV light, heat swings, and shower humidity oxidize fragrance oils and sour top notes. Store bottles upright in a cool bedroom drawer, closet shelf, or shaded dresser.',
  },
];

export const FRAGRANCE_OUTFIT_PRESETS: FragranceOutfitPreset[] = [
  {
    id: 'summer-linen-citrus',
    title: 'Summer Linen & Citrus',
    scentProfile: 'Citrus / Neroli / Marine',
    seasonBadge: 'Summer',
    filterGroup: 'warm-weather',
    concentrationTip: 'EDT or fresh EDP · 4 sprays',
    keyNotes: ['Bergamot', 'Neroli', 'Sea Salt', 'Light Musk'],
    outfitSummary: 'White linen shirt + Stone chinos + Suede loafers',
    whyItPairs:
      'Airy open-weave linen and sun-washed neutrals mirror the crisp, effortless lift of Italian bergamot and neroli in summer heat.',
    outfit: {
      hasJacket: false,
      outerType: 'none',
      jacket: 'stone',
      hasMidLayer: false,
      midType: 'none',
      midLayer: 'oatmeal',
      baseType: 'oxford',
      top: 'white',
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
    id: 'office-smart-tailoring',
    title: 'Office & Smart Tailoring',
    scentProfile: 'Earthy Vetiver / Iris / Cedar',
    seasonBadge: 'Spring / Office',
    filterGroup: 'year-round',
    concentrationTip: 'EDT or clean EDP · 2–3 sprays',
    keyNotes: ['Vetiver', 'Powdery Iris', 'Cedarwood', 'Crisp Bergamot'],
    outfitSummary: 'Navy blazer + Crisp white dress shirt + Charcoal trousers',
    whyItPairs:
      'Clean, dry vetiver and tailored iris sit close to the skin—projecting quiet competence in boardrooms without distracting colleagues.',
    outfit: {
      hasJacket: true,
      outerType: 'blazer',
      jacket: 'navy',
      hasMidLayer: false,
      midType: 'none',
      midLayer: 'heather-gray',
      baseType: 'dress-shirt',
      top: 'white',
      hasBelt: true,
      belt: 'black',
      bottomsType: 'wool-trousers',
      bottoms: 'charcoal',
      shoesType: 'dress-shoes',
      shoes: 'black',
      fabrics: {
        jacket: 'wool-tweed',
        top: 'cotton',
        bottoms: 'wool-tweed',
        shoes: 'smooth-leather',
      },
      accessories: {
        beltStyle: 'dress-leather',
        beltMetal: 'silver',
        hardwareFinish: 'silver',
        watch: { type: 'metal-bracelet', strapColor: 'black', metal: 'silver' },
        pocketSquare: {
          enabled: true,
          color: 'white',
          pattern: 'solid',
          patternColor: 'navy',
        },
      },
    },
  },
  {
    id: 'fall-date-night',
    title: 'Fall Date Night',
    scentProfile: 'Warm Vanilla / Cardamom / Dry Amber',
    seasonBadge: 'Fall / Winter',
    filterGroup: 'cold-weather',
    concentrationTip: 'EDP or Parfum · 2 sprays',
    keyNotes: ['Cardamom', 'Vanilla', 'Dry Amber', 'Suede Woods'],
    outfitSummary: 'Burgundy knit crewneck + Dark indigo denim + Leather Chelsea boots',
    whyItPairs:
      'Plush burgundy knitwear and rich dark leather visually echo spiced cardamom and smooth amber—creating an inviting, close-range evening aura.',
    outfit: {
      hasJacket: false,
      outerType: 'none',
      jacket: 'charcoal',
      hasMidLayer: true,
      midType: 'crewneck',
      midLayer: 'burgundy',
      baseType: 'tshirt',
      top: 'cream',
      hasBelt: true,
      belt: 'espresso',
      bottomsType: 'jeans',
      bottoms: 'indigo-denim',
      shoesType: 'chelsea-boots',
      shoes: 'espresso',
      fabrics: {
        midLayer: 'knit',
        top: 'cotton',
        bottoms: 'denim',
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
    id: 'everyday-signature',
    title: 'Everyday Signature',
    scentProfile: 'Fresh Woody / Versatile "Blue"',
    seasonBadge: 'Year-Round',
    filterGroup: 'year-round',
    concentrationTip: 'EDP · 2–3 sprays',
    keyNotes: ['Ambroxan', 'Grapefruit', 'Cedar', 'Clean Pepper'],
    outfitSummary: 'Olive overshirt + Cream tee + Raw indigo denim + Minimal leather sneakers',
    whyItPairs:
      'An effortless daily uniform calls for a flexible "Blue" or fresh citrus-woody signature that handles coffee runs, casual offices, and evening plans alike.',
    outfit: {
      hasJacket: true,
      outerType: 'overshirt',
      jacket: 'olive',
      hasMidLayer: false,
      midType: 'none',
      midLayer: 'oatmeal',
      baseType: 'tshirt',
      top: 'cream',
      hasBelt: true,
      belt: 'chocolate',
      bottomsType: 'jeans',
      bottoms: 'indigo-denim',
      shoesType: 'sneakers',
      shoes: 'white',
      fabrics: {
        jacket: 'cotton',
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

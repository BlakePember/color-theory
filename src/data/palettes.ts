import { OutfitState } from './colors';

export type StyleVibe =
  | 'Smart Casual'
  | 'Earth Tones'
  | 'Minimalist'
  | 'Date Night'
  | 'Streetwear';

export interface CuratedPalette {
  id: string;
  name: string;
  vibe: StyleVibe;
  theoryTag: string;
  stylistNote: string;
  outfit: OutfitState;
}

export const STYLE_VIBES: StyleVibe[] = [
  'Smart Casual',
  'Earth Tones',
  'Minimalist',
  'Date Night',
  'Streetwear',
];

export const CURATED_PALETTES: CuratedPalette[] = [
  // Smart Casual
  {
    id: 'sc-camel-navy',
    name: 'Camel Topcoat & Navy',
    vibe: 'Smart Casual',
    theoryTag: 'Warm–Cool Complement',
    stylistNote:
      'Warm Camel outerwear lifts crisp White and cool Navy trousers, while Cognac shoes echo the coat.',
    outfit: {
      hasJacket: true,
      jacket: 'camel',
      outerType: 'overcoat',
      hasMidLayer: false,
      top: 'white',
      baseType: 'oxford',
      bottoms: 'navy',
      bottomsType: 'wool-trousers',
      shoes: 'cognac',
      shoesType: 'loafers',
    },
  },
  {
    id: 'sc-burgundy-charcoal',
    name: 'Burgundy Knit & Charcoal',
    vibe: 'Smart Casual',
    theoryTag: 'Neutral + Single Accent',
    stylistNote:
      'Cool Charcoal tailoring grounds rich Burgundy merino; crisp White leather low-tops keep it relaxed.',
    outfit: {
      hasJacket: false,
      jacket: 'charcoal',
      hasMidLayer: true,
      midLayer: 'burgundy',
      midType: 'crewneck',
      top: 'white',
      baseType: 'tshirt',
      bottoms: 'charcoal',
      bottomsType: 'wool-trousers',
      shoes: 'white',
      shoesType: 'sneakers',
    },
  },
  {
    id: 'sc-slate-stone',
    name: 'Slate Oxford & Stone Chino',
    vibe: 'Smart Casual',
    theoryTag: 'Soft Value Balance',
    stylistNote:
      'Muted Slate Blue pairs effortlessly with light Stone twill and rich Espresso suede loafers.',
    outfit: {
      hasJacket: false,
      jacket: 'navy',
      top: 'slate-blue',
      baseType: 'oxford',
      bottoms: 'stone',
      bottomsType: 'chinos',
      shoes: 'chocolate',
      shoesType: 'loafers',
    },
  },
  {
    id: 'sc-riviera-camp',
    name: 'Riviera Camp Collar & Linen',
    vibe: 'Smart Casual',
    theoryTag: 'Resort Statement + Neutral',
    stylistNote:
      'A Deep Teal Tropical camp-collar shirt shines effortlessly above solid Stone linen shorts and Walnut boat shoes.',
    outfit: {
      hasJacket: false,
      jacket: 'navy',
      hasMidLayer: false,
      top: 'teal',
      baseType: 'hawaiian',
      hasBelt: false,
      bottoms: 'stone',
      bottomsType: 'linen-shorts',
      shoes: 'walnut',
      shoesType: 'boat-shoes',
      patterns: {
        top: { type: 'tropical-floral', color: 'cream' },
      },
    },
  },

  // Earth Tones
  {
    id: 'et-olive-terracotta',
    name: 'Autumn Olive & Terracotta',
    vibe: 'Earth Tones',
    theoryTag: 'Warm Analogous',
    stylistNote:
      'Sun-baked Terracotta and muted Olive share golden warmth; Stone trousers prevent the look from turning too dark.',
    outfit: {
      hasJacket: true,
      jacket: 'olive',
      top: 'terracotta',
      bottoms: 'stone',
      shoes: 'chocolate',
    },
  },
  {
    id: 'et-desert-tonal',
    name: 'Desert Tonal Stack',
    vibe: 'Earth Tones',
    theoryTag: 'Tonal Light-to-Dark',
    stylistNote:
      'Four warm tones stepping cleanly from Cream to Camel, Khaki, and Espresso create effortless depth.',
    outfit: {
      hasJacket: true,
      jacket: 'camel',
      top: 'cream',
      bottoms: 'khaki',
      shoes: 'chocolate',
    },
  },
  {
    id: 'et-forest-oatmeal',
    name: 'Woodland Heritage',
    vibe: 'Earth Tones',
    theoryTag: 'Warm–Cool Earth',
    stylistNote:
      'Deep Forest Green outerwear over soft Oatmeal knitwear and Indigo denim feels rugged yet refined.',
    outfit: {
      hasJacket: true,
      jacket: 'forest-green',
      top: 'oatmeal',
      bottoms: 'indigo-denim',
      shoes: 'cognac',
    },
  },
  {
    id: 'et-rust-workwear',
    name: 'Burnt Rust & Heritage Boots',
    vibe: 'Earth Tones',
    theoryTag: 'Warm–Cool Complement',
    stylistNote:
      'Deep Burnt Rust turtleneck and Walnut lace-up work boots create rich autumn contrast against Mid-Wash Denim and an Olive overshirt.',
    outfit: {
      hasJacket: true,
      jacket: 'olive',
      outerType: 'overshirt',
      hasMidLayer: true,
      midLayer: 'rust',
      midType: 'turtleneck',
      top: 'cream',
      baseType: 'tshirt',
      hasBelt: true,
      belt: 'walnut',
      bottoms: 'mid-denim',
      bottomsType: 'jeans',
      shoes: 'walnut',
      shoesType: 'work-boots',
    },
  },

  // Minimalist
  {
    id: 'min-charcoal-chalk',
    name: 'Studio Charcoal & Chalk',
    vibe: 'Minimalist',
    theoryTag: 'Achromatic Contrast',
    stylistNote:
      'Zero hue distraction—pure light-to-dark tension between Pure White, Heather Gray, Charcoal, and Black.',
    outfit: {
      hasJacket: true,
      jacket: 'charcoal',
      top: 'white',
      bottoms: 'black',
      shoes: 'white',
    },
  },
  {
    id: 'min-cream-taupe',
    name: 'Soft Ecru & Stone',
    vibe: 'Minimalist',
    theoryTag: 'Low-Contrast Tonal',
    stylistNote:
      'Airy warm neutrals in Oatmeal, Cream, and Stone feel architectural and calm—anchored softly by Cream sneakers.',
    outfit: {
      hasJacket: true,
      jacket: 'oatmeal',
      top: 'cream',
      bottoms: 'stone',
      shoes: 'cream',
    },
  },
  {
    id: 'min-heather-black',
    name: 'Gallery Monochrome',
    vibe: 'Minimalist',
    theoryTag: '60–30–10 Neutral',
    stylistNote:
      'Heather Gray knitwear softens Jet Black tailoring for an uncluttered everyday uniform.',
    outfit: {
      hasJacket: false,
      jacket: 'black',
      top: 'heather-gray',
      bottoms: 'black',
      shoes: 'white',
    },
  },

  // Date Night
  {
    id: 'dn-midnight-oxblood',
    name: 'Midnight Navy & Oxblood',
    vibe: 'Date Night',
    theoryTag: 'Deep Jewel Contrast',
    stylistNote:
      'Dark Navy tailoring paired with a crisp Cream tee and deep Burgundy footwear reads sharp in low light.',
    outfit: {
      hasJacket: true,
      jacket: 'navy',
      outerType: 'blazer',
      top: 'cream',
      baseType: 'polo',
      bottoms: 'navy',
      bottomsType: 'wool-trousers',
      shoes: 'burgundy',
      shoesType: 'loafers',
    },
  },
  {
    id: 'dn-black-cream',
    name: 'Noir Blouson & Cream Knit',
    vibe: 'Date Night',
    theoryTag: 'High-Contrast Frame',
    stylistNote:
      'Soft Cream knitwear warms up a sharp Black jacket and Charcoal trousers without feeling stark.',
    outfit: {
      hasJacket: true,
      jacket: 'black',
      outerType: 'bomber',
      top: 'cream',
      baseType: 'tshirt',
      bottoms: 'charcoal',
      bottomsType: 'wool-trousers',
      shoes: 'black',
      shoesType: 'chelsea-boots',
    },
  },
  {
    id: 'dn-plum-charcoal',
    name: 'Evening Plum & Charcoal',
    vibe: 'Date Night',
    theoryTag: 'Cool Analogous Dark',
    stylistNote:
      'Deep Plum brings understated intrigue alongside Charcoal trousers and polished Black shoes.',
    outfit: {
      hasJacket: false,
      jacket: 'black',
      top: 'plum',
      bottoms: 'charcoal',
      shoes: 'black',
    },
  },

  // Streetwear
  {
    id: 'sw-olive-indigo',
    name: 'Chore Coat & Selvedge',
    vibe: 'Streetwear',
    theoryTag: 'Workwear Classics',
    stylistNote:
      'Olive outerwear and raw Indigo Denim act as rugged neutrals, letting a heavyweight White tee pop.',
    outfit: {
      hasJacket: true,
      jacket: 'olive',
      top: 'white',
      bottoms: 'indigo-denim',
      shoes: 'white',
    },
  },
  {
    id: 'sw-mustard-washed',
    name: 'Ochre Pop & Light Wash',
    vibe: 'Streetwear',
    theoryTag: 'Muted Complementary',
    stylistNote:
      'Warm Ochre/Mustard pops cleanly against cool Light Wash Denim and neutral Heather Gray layers.',
    outfit: {
      hasJacket: false,
      jacket: 'charcoal',
      top: 'mustard',
      bottoms: 'light-denim',
      shoes: 'cream',
    },
  },
  {
    id: 'sw-sage-black',
    name: 'Sage Overshirt & Utility Black',
    vibe: 'Streetwear',
    theoryTag: 'Cool Muted Accent',
    stylistNote:
      'Muted Sage adds modern color interest on top of crisp White and structured Jet Black bottoms.',
    outfit: {
      hasJacket: true,
      jacket: 'sage',
      top: 'white',
      bottoms: 'black',
      shoes: 'white',
    },
  },
];

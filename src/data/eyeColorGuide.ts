import { OutfitState } from './colors';
import { MannequinHairColorId, MannequinSkinToneId } from './mannequin';
import { EyeColorId, SkinUndertone } from './personalProfile';

export interface EyePopMethod {
  id: 'complementary' | 'tonal-echo';
  number: string;
  title: string;
  subtitle: string;
  explanation: string;
  examples: { eyeLabel: string; eyeHex: string; garmentId: string; pairNote: string }[];
}

export interface EyeColorCheatSheetCard {
  id: EyeColorId;
  title: string;
  tagline: string;
  whyItWorks: string;
  popColors: string[];
  echoColors: string[];
  recommendedFrame: string;
  mannequin: {
    skinTone: MannequinSkinToneId;
    hairColor: MannequinHairColorId;
    eyeColor: EyeColorId;
  };
  sampleUndertone: SkinUndertone;
  presetName: string;
  presetNote: string;
  outfit: OutfitState;
}

export interface FrameUndertoneRule {
  id: string;
  undertone: string;
  toneClass: 'warm' | 'cool' | 'neutral';
  bestFrames: string[];
  metalNote: string;
  tip: string;
}

export interface FaceShapeFrameGuide {
  id: 'round' | 'square' | 'oval' | 'heart';
  shapeLabel: string;
  goal: string;
  recommendedStyles: string;
  whyItWorks: string;
}

export interface PolarizedTintGuide {
  id: 'smoke' | 'warm-brown' | 'g15-green' | 'mirrored';
  label: string;
  formalityBadge: string;
  formalityTone: 'versatile' | 'earth' | 'classic' | 'casual-only';
  gradientCss: string;
  bestFor: string;
  stylePairing: string;
}

export const EYE_POP_METHODS: EyePopMethod[] = [
  {
    id: 'complementary',
    number: 'Method 01',
    title: 'Complementary Contrast (Color Wheel Opposite)',
    subtitle: 'Maximum iris brightness & contrast',
    explanation:
      'Place the opposite hue on the color wheel closest to your face—via a shirt, knit sweater, jacket lapel, scarf, or tie. Because opposite colors intensify each other side by side, your natural iris color appears noticeably brighter.',
    examples: [
      {
        eyeLabel: 'Blue',
        eyeHex: '#3E7CB1',
        garmentId: 'terracotta',
        pairNote: 'Orange / Rust opposite Blue',
      },
      {
        eyeLabel: 'Green',
        eyeHex: '#4A7F58',
        garmentId: 'burgundy',
        pairNote: 'Red / Plum opposite Green',
      },
      {
        eyeLabel: 'Amber',
        eyeHex: '#A96B24',
        garmentId: 'navy',
        pairNote: 'Deep Navy opposite Gold-Amber',
      },
    ],
  },
  {
    id: 'tonal-echo',
    number: 'Method 02',
    title: 'Tonal Echo (Same Color Family)',
    subtitle: 'Understated, effortless reinforcement',
    explanation:
      'Wear a deeper or muted shade from the same color family as your eyes near your collar. It quietly pulls the viewer’s eye back to your face without loud contrast—ideal for conservative business and minimalist outfits.',
    examples: [
      {
        eyeLabel: 'Blue',
        eyeHex: '#3E7CB1',
        garmentId: 'sky-blue',
        pairNote: 'Sky Blue & Navy echo Blue',
      },
      {
        eyeLabel: 'Hazel',
        eyeHex: '#7A6C3B',
        garmentId: 'olive',
        pairNote: 'Olive pulls green flecks in Hazel',
      },
      {
        eyeLabel: 'Gray',
        eyeHex: '#6C7E8E',
        garmentId: 'slate',
        pairNote: 'Slate & Charcoal clarify Gray',
      },
    ],
  },
];

export const EYE_COLOR_CHEAT_SHEET: EyeColorCheatSheetCard[] = [
  {
    id: 'blue',
    title: 'Blue Eyes',
    tagline: 'Ignite with warm earth-oranges; refine with crisp navy & sky blue.',
    whyItWorks:
      'Orange sits directly across from blue on the color wheel. Wearing wearable menswear oranges—Terracotta, Rust, Camel, Cognac, and Warm Brown—next to your face creates immediate complementary lift, while Navy and Sky Blue deliver a clean tonal echo.',
    popColors: ['terracotta', 'rust', 'camel', 'cognac', 'burnt-orange', 'walnut'],
    echoColors: ['navy', 'sky-blue', 'slate-blue', 'indigo-denim'],
    recommendedFrame: 'Tortoiseshell or Gold Wire for warmth; Navy/Matte Black for crisp contrast',
    mannequin: { skinTone: 'light', hairColor: 'light-brown', eyeColor: 'blue' },
    sampleUndertone: 'warm',
    presetName: 'Blue-Eye Pop: Terracotta & Indigo',
    presetNote:
      'Terracotta overshirt frames the face in warm orange-earth opposite blue, grounded by Cream and Raw Indigo denim.',
    outfit: {
      hasJacket: true,
      outerType: 'overshirt',
      jacket: 'terracotta',
      hasMidLayer: false,
      midType: 'none',
      midLayer: 'oatmeal',
      baseType: 'tshirt',
      top: 'cream',
      hasBelt: true,
      belt: 'cognac',
      bottomsType: 'jeans',
      bottoms: 'indigo-denim',
      shoesType: 'chelsea-boots',
      shoes: 'cognac',
      fabrics: { jacket: 'cotton', bottoms: 'denim', shoes: 'smooth-leather' },
      accessories: {
        beltStyle: 'casual-leather',
        beltMetal: 'gold',
        hardwareFinish: 'gold',
        watch: { type: 'leather-strap', strapColor: 'cognac', metal: 'gold' },
        eyewear: {
          style: 'clubmaster',
          lensMode: 'optical',
          frameFinish: 'tortoiseshell',
        },
      },
    },
  },
  {
    id: 'green',
    title: 'Green Eyes',
    tagline: 'Illuminate with burgundy, plum & mauve; ground with forest & olive.',
    whyItWorks:
      'Red and red-violet sit directly opposite green on the color wheel. Burgundy, Wine, Plum, Mauve, and Rust near the collar make green irises look noticeably more emerald, while Olive and Forest Green provide quiet earthy harmony.',
    popColors: ['burgundy', 'plum', 'aubergine', 'mauve', 'rust', 'dusty-rose'],
    echoColors: ['olive', 'forest-green', 'sage', 'pine'],
    recommendedFrame: 'Tortoiseshell, Gold Wire, or Matte Black to contrast emerald tones',
    mannequin: { skinTone: 'porcelain', hairColor: 'auburn', eyeColor: 'green' },
    sampleUndertone: 'cool',
    presetName: 'Green-Eye Pop: Burgundy Knit & Charcoal',
    presetNote:
      'A rich Burgundy crewneck over Crisp White frames Green eyes in red-wine contrast, balanced by Charcoal trousers.',
    outfit: {
      hasJacket: false,
      outerType: 'none',
      jacket: 'charcoal',
      hasMidLayer: true,
      midType: 'crewneck',
      midLayer: 'burgundy',
      baseType: 'oxford',
      top: 'white',
      hasBelt: true,
      belt: 'black',
      bottomsType: 'wool-trousers',
      bottoms: 'charcoal',
      shoesType: 'loafers',
      shoes: 'black',
      fabrics: { midLayer: 'knit', bottoms: 'wool-tweed', shoes: 'smooth-leather' },
      accessories: {
        beltStyle: 'dress-leather',
        beltMetal: 'silver',
        hardwareFinish: 'silver',
        watch: { type: 'leather-strap', strapColor: 'black', metal: 'silver' },
        eyewear: {
          style: 'round',
          lensMode: 'optical',
          frameFinish: 'silver-wire',
        },
      },
    },
  },
  {
    id: 'hazel',
    title: 'Hazel Eyes',
    tagline: 'Shift eyes greener with olive & burgundy, or warmer with gold & espresso.',
    whyItWorks:
      'Hazel eyes are chameleon-like—containing green, gold, and brown rings. Olive and Forest Green accentuate the green ring, Mustard/Gold brings out amber flecks, and Burgundy/Warm Browns amplify both simultaneously.',
    popColors: ['olive', 'forest-green', 'mustard', 'burgundy', 'espresso', 'camel'],
    echoColors: ['moss', 'warm-taupe', 'chestnut', 'ochre'],
    recommendedFrame: 'Tortoiseshell or Gold Wire echoes golden flecks naturally',
    mannequin: { skinTone: 'olive', hairColor: 'dark-brown', eyeColor: 'hazel' },
    sampleUndertone: 'warm',
    presetName: 'Hazel-Eye Pop: Forest Blazer & Oatmeal',
    presetNote:
      'Forest Green tailoring paired with warm Oatmeal knitwear and Espresso leather pulls both green and gold flecks forward.',
    outfit: {
      hasJacket: true,
      outerType: 'blazer',
      jacket: 'forest-green',
      hasMidLayer: true,
      midType: 'crewneck',
      midLayer: 'oatmeal',
      baseType: 'tshirt',
      top: 'cream',
      hasBelt: true,
      belt: 'espresso',
      bottomsType: 'chinos',
      bottoms: 'stone',
      shoesType: 'loafers',
      shoes: 'espresso',
      fabrics: { jacket: 'wool-tweed', midLayer: 'knit', shoes: 'suede' },
      accessories: {
        beltStyle: 'casual-leather',
        beltMetal: 'gold',
        hardwareFinish: 'gold',
        watch: { type: 'leather-strap', strapColor: 'espresso', metal: 'gold' },
        eyewear: {
          style: 'round',
          lensMode: 'optical',
          frameFinish: 'tortoiseshell',
        },
      },
    },
  },
  {
    id: 'brown',
    title: 'Brown Eyes',
    tagline: 'Create crisp vibrancy with cobalt, emerald, burgundy & warm cream.',
    whyItWorks:
      'Because brown is a deep, neutral-warm earth shade, almost every palette works—but rich jewel tones (Cobalt Blue, Emerald, Burgundy) and luminous neutrals (Cream, Camel, Olive) inject lively contrast so brown eyes look bright rather than flat.',
    popColors: ['cobalt', 'emerald', 'burgundy', 'cream', 'terracotta', 'olive'],
    echoColors: ['espresso', 'chocolate', 'cognac', 'camel'],
    recommendedFrame: 'Gold Wire, Tortoiseshell, Matte Black, or Crystal Acetate all flatter',
    mannequin: { skinTone: 'warm-brown', hairColor: 'black', eyeColor: 'brown' },
    sampleUndertone: 'warm',
    presetName: 'Brown-Eye Pop: Cobalt Shirt & Cream',
    presetNote:
      'Vibrant Cobalt Blue next to the collar paired with Camel outerwear and clean Cream chinos makes deep Brown eyes shine.',
    outfit: {
      hasJacket: true,
      outerType: 'blazer',
      jacket: 'camel',
      hasMidLayer: false,
      midType: 'none',
      midLayer: 'oatmeal',
      baseType: 'oxford',
      top: 'cobalt',
      hasBelt: true,
      belt: 'chocolate',
      bottomsType: 'chinos',
      bottoms: 'cream',
      shoesType: 'loafers',
      shoes: 'chocolate',
      fabrics: { jacket: 'wool-tweed', top: 'cotton', shoes: 'suede' },
      accessories: {
        beltStyle: 'dress-leather',
        beltMetal: 'gold',
        hardwareFinish: 'gold',
        watch: { type: 'metal-bracelet', strapColor: 'chocolate', metal: 'gold' },
        eyewear: {
          style: 'wayfarer',
          lensMode: 'optical',
          frameFinish: 'tortoiseshell',
        },
      },
    },
  },
  {
    id: 'amber',
    title: 'Amber Eyes',
    tagline: 'Make golden-honey eyes glow against deep navy, teal & forest green.',
    whyItWorks:
      'Amber eyes carry unmistakable golden-copper warmth. Cool, saturated darks—Deep Navy, Teal, and Forest Green—act as a jewel-box backdrop that makes honey tones luminous, while warm Espresso and Copper reinforce their depth.',
    popColors: ['navy', 'teal', 'forest-green', 'midnight-navy', 'espresso', 'copper'],
    echoColors: ['chocolate', 'cinnamon', 'cognac', 'chestnut'],
    recommendedFrame: 'Gold Wire or Tortoiseshell mirrors golden warmth; Gunmetal adds crisp contrast',
    mannequin: { skinTone: 'medium', hairColor: 'dark-brown', eyeColor: 'amber' },
    sampleUndertone: 'warm',
    presetName: 'Amber-Eye Pop: Deep Teal & Midnight Navy',
    presetNote:
      'Deep Teal knitwear layered beneath a Midnight Navy overcoat creates rich cool contrast around warm Amber eyes.',
    outfit: {
      hasJacket: true,
      outerType: 'overcoat',
      jacket: 'navy',
      hasMidLayer: true,
      midType: 'turtleneck',
      midLayer: 'teal',
      baseType: 'tshirt',
      top: 'white',
      hasBelt: true,
      belt: 'chocolate',
      bottomsType: 'wool-trousers',
      bottoms: 'charcoal',
      shoesType: 'chelsea-boots',
      shoes: 'chocolate',
      fabrics: { jacket: 'wool-tweed', midLayer: 'knit', bottoms: 'wool-tweed' },
      accessories: {
        beltStyle: 'dress-leather',
        beltMetal: 'gold',
        hardwareFinish: 'gold',
        watch: { type: 'leather-strap', strapColor: 'chocolate', metal: 'gold' },
        eyewear: {
          style: 'round',
          lensMode: 'optical',
          frameFinish: 'gold-wire',
        },
      },
    },
  },
  {
    id: 'gray',
    title: 'Gray / Blue-Gray Eyes',
    tagline: 'Clarify with slate, charcoal, icy blue & crisp deep navy.',
    whyItWorks:
      'Gray and blue-gray eyes are delicate and chameleon-like—loud warm oranges can wash them out, whereas cool tonal layers like Slate, Charcoal, Icy Blue, Deep Navy, and Silver frames bring out crisp, glassy clarity.',
    popColors: ['icy-blue', 'slate', 'charcoal', 'navy', 'steel-blue', 'dove-grey'],
    echoColors: ['pearl-grey', 'gunmetal', 'powder-blue', 'oxford-grey'],
    recommendedFrame: 'Silver Wire, Gunmetal, Crystal Acetate, or Matte Black',
    mannequin: { skinTone: 'porcelain', hairColor: 'gray', eyeColor: 'gray' },
    sampleUndertone: 'cool',
    presetName: 'Gray-Eye Clarity: Slate, Icy Blue & Silver',
    presetNote:
      'An Icy Blue shirt under Charcoal tailoring with Silver Wire optical frames reflects the crisp cool hue of Gray eyes.',
    outfit: {
      hasJacket: true,
      outerType: 'suit-jacket',
      jacket: 'charcoal',
      hasMidLayer: false,
      midType: 'none',
      midLayer: 'heather-gray',
      baseType: 'dress-shirt',
      top: 'icy-blue',
      hasBelt: true,
      belt: 'black',
      bottomsType: 'suit-trousers',
      bottoms: 'charcoal',
      shoesType: 'dress-shoes',
      shoes: 'black',
      fabrics: { jacket: 'wool-tweed', bottoms: 'wool-tweed', shoes: 'smooth-leather' },
      accessories: {
        neckwear: {
          type: 'necktie',
          color: 'navy',
          pattern: 'micro-dot',
          patternColor: 'white',
          knot: 'half-windsor',
        },
        beltStyle: 'dress-leather',
        beltMetal: 'silver',
        hardwareFinish: 'silver',
        watch: { type: 'metal-bracelet', strapColor: 'black', metal: 'silver' },
        eyewear: {
          style: 'rectangular',
          lensMode: 'optical',
          frameFinish: 'silver-wire',
        },
      },
    },
  },
];

export const FRAME_UNDERTONE_RULES: FrameUndertoneRule[] = [
  {
    id: 'warm-frames',
    undertone: 'Warm Undertone',
    toneClass: 'warm',
    bestFrames: ['Tortoiseshell', 'Gold Wire'],
    metalNote: 'Pair with Gold / Brass watch & buckle',
    tip: 'Amber-brown tortoiseshell and brushed gold blend naturally with golden or olive skin without harsh black lines.',
  },
  {
    id: 'cool-frames',
    undertone: 'Cool Undertone',
    toneClass: 'cool',
    bestFrames: ['Matte Black', 'Silver Wire', 'Gunmetal', 'Crystal'],
    metalNote: 'Pair with Silver / Steel watch & buckle',
    tip: 'Crisp black, cool silver wire, gunmetal, and crystal acetate mirror cool rosy or blue-based complexions cleanly.',
  },
  {
    id: 'neutral-frames',
    undertone: 'Neutral Undertone',
    toneClass: 'neutral',
    bestFrames: ['Crystal', 'Tortoiseshell', 'Gunmetal', 'Matte Black'],
    metalNote: 'Align wire metal to your Watch & Belt',
    tip: 'Both warm and cool frames work—let your outfit’s hardware finish (Silver vs. Gold) and formality guide your pick.',
  },
];

export const FACE_SHAPE_FRAME_GUIDES: FaceShapeFrameGuide[] = [
  {
    id: 'round',
    shapeLabel: 'Round / Softer Face',
    goal: 'Add crisp angular definition',
    recommendedStyles: 'Rectangular Optical, Wayfarer, Clubmaster',
    whyItWorks:
      'Straight browlines and crisp corners counterbalance soft cheeks and add structured visual length.',
  },
  {
    id: 'square',
    shapeLabel: 'Square / Angular Jaw',
    goal: 'Soften strong jawlines',
    recommendedStyles: 'Round / Panto, Aviator',
    whyItWorks:
      'Curved rims and teardrop silhouettes introduce contrast against a prominent jaw and broad forehead.',
  },
  {
    id: 'oval',
    shapeLabel: 'Oval / Balanced Face',
    goal: 'Preserve natural proportion',
    recommendedStyles: 'Wayfarer, Clubmaster, Round / Panto',
    whyItWorks:
      'Nearly any frame works—just match frame width cleanly to your temples so glasses never overhang.',
  },
  {
    id: 'heart',
    shapeLabel: 'Heart / Wider Forehead',
    goal: 'Keep upper brow light & airy',
    recommendedStyles: 'Slim Wire Aviator, Round Wire, Crystal Acetate',
    whyItWorks:
      'Lighter wire rims and translucent crystal acetate avoid adding extra top-heavy bulk across the brow.',
  },
];

export const POLARIZED_BEST_TIMES: { title: string; detail: string }[] = [
  {
    title: 'Driving & Highway Glare',
    detail: 'Cuts blinding reflections bouncing off wet asphalt, car hoods, and opposing windshields.',
  },
  {
    title: 'Beach, Lake & Water',
    detail: 'Strips white surface reflection off water so eyes relax and colors stay crisp.',
  },
  {
    title: 'Bright Summer Midday Sun',
    detail: 'Sharpens edge contrast and prevents squint-induced headaches during long stretches outdoors.',
  },
  {
    title: 'Travel, Golf & Outdoor Patios',
    detail: 'Eliminates harsh glass and concrete bounce light without needing pitch-dark tints.',
  },
];

export const POLARIZED_SKIP_WATCHOUTS: { title: string; detail: string }[] = [
  {
    title: 'LCD & Car Dashboard Screens',
    detail: 'Because LCDs and heads-up displays are polarized too, tilting your head can dim, rainbow, or black out GPS, phone, and dash screens.',
  },
  {
    title: 'Winter Driving & Skiing (Black Ice)',
    detail: 'Blocking horizontal sheen can disguise the wet mirror glint that warns you of black ice on roads or icy patches on slopes.',
  },
];

export const POLARIZED_TINT_CHEAT_SHEET: PolarizedTintGuide[] = [
  {
    id: 'smoke',
    label: 'Smoke / Dark Gray',
    formalityBadge: 'Most Versatile · Suit Ready',
    formalityTone: 'versatile',
    gradientCss: 'linear-gradient(135deg, #1D2126 0%, #3A424B 48%, #7E8A97 58%, #262C33 100%)',
    bestFor: 'True-to-life neutral color perception in bright sun with zero hue distortion.',
    stylePairing: 'Pairs cleanly with navy/charcoal suiting, black leather, and everyday smart casual.',
  },
  {
    id: 'warm-brown',
    label: 'Warm Brown / Amber',
    formalityBadge: 'High Contrast · Earth Tones',
    formalityTone: 'earth',
    gradientCss: 'linear-gradient(135deg, #3D2716 0%, #6D4627 46%, #BE8955 56%, #4B301B 100%)',
    bestFor: 'Filters blue haze to boost depth and road contrast—standout for driving and partly sunny days.',
    stylePairing: 'Natural match for Tortoiseshell or Gold frames, olive, camel, denim, and brown leather.',
  },
  {
    id: 'g15-green',
    label: 'G-15 Green',
    formalityBadge: 'Heritage Classic',
    formalityTone: 'classic',
    gradientCss: 'linear-gradient(135deg, #1E3027 0%, #335242 46%, #799E89 56%, #23382D 100%)',
    bestFor: 'Originally engineered for aviation—transmits natural colors evenly while cooling harsh brightness.',
    stylePairing: 'Iconic with Gold Wire Aviators, Matte Black Wayfarers, blazers, chinos, and smart casual.',
  },
  {
    id: 'mirrored',
    label: 'Mirrored Polarized (Blue / Gold)',
    formalityBadge: 'Outdoor Casual Only',
    formalityTone: 'casual-only',
    gradientCss: 'linear-gradient(135deg, #153F66 0%, #2C7DB8 38%, #9BE0FA 50%, #B9822F 68%, #613B12 100%)',
    bestFor: 'Reflective flash coating bounces extra sunlight away on boats, beaches, and bright outdoor days.',
    stylePairing: 'Keep strictly with tees, shorts, sneakers, and resort wear—avoid with suits or formal tailoring.',
  },
];

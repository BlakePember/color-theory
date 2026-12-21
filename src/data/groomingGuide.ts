import { OutfitState } from './colors';
import { MannequinFacialHairId } from './mannequin';

export type GroomingFilterId =
  | 'all'
  | 'face-shapes'
  | 'hairstyles'
  | 'facial-hair'
  | 'grooming-basics';

export type FaceShapeId =
  | 'oval'
  | 'square'
  | 'round'
  | 'oblong'
  | 'diamond'
  | 'heart';

export interface FaceShapeHaircutCard {
  id: FaceShapeId;
  shape: string;
  traits: string;
  goal: string;
  bestCuts: string[];
  avoid: string;
  beardPair: string;
}

export interface MensHairstyleCard {
  id: string;
  name: string;
  bestHairTypes: string;
  formalityVibe: string;
  bestProduct: string;
  productWhy: string;
  barberAsk: string;
  bestFaces: string;
}

export interface StylingProductItem {
  id: string;
  name: string;
  finish: string;
  hold: string;
  bestFor: string;
}

export interface FacialHairGuideRule {
  id: string;
  styleId: MannequinFacialHairId;
  title: string;
  jawlineRole: string;
  formality: string;
  maintenanceTip: string;
}

export interface GroomingChecklistItem {
  id: string;
  step: string;
  title: string;
  detail: string;
}

export interface GroomingOutfitPreset {
  id: string;
  title: string;
  groomingMatch: string;
  suggestedFacialHair: MannequinFacialHairId;
  summary: string;
  outfit: OutfitState;
}

export const GROOMING_FILTERS: { id: GroomingFilterId; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'face-shapes', label: 'Face Shapes' },
  { id: 'hairstyles', label: 'Hairstyles' },
  { id: 'facial-hair', label: 'Facial Hair' },
  { id: 'grooming-basics', label: 'Grooming Basics' },
];

export const FACE_SHAPE_HAIRCUTS: FaceShapeHaircutCard[] = [
  {
    id: 'oval',
    shape: 'Oval',
    traits: 'Balanced forehead, gently rounded jaw, slightly longer than wide',
    goal: 'Maintain natural symmetry without hiding the forehead in heavy bangs',
    bestCuts: ['Classic Side Part', 'Taper Fade & Quiff', 'Textured Crop', 'Buzz / Crew Cut'],
    avoid: 'Overly heavy straight-across fringes that shorten and crowd balanced proportions.',
    beardPair: 'Any style works — Light Stubble or Short Boxed Beard preserves natural balance.',
  },
  {
    id: 'square',
    shape: 'Square',
    traits: 'Strong angular jawline, wide cheekbones, straight hairline',
    goal: 'Celebrate masculine structure or add subtle textured softness up top',
    bestCuts: ['Crew Cut', 'Textured Crop', 'Classic Side Part', 'Slick Back'],
    avoid: 'Boxy, blunt square sides that double down on sharp 90-degree corners.',
    beardPair: 'Light Stubble or rounded Short Boxed Beard softens harsh jaw corners cleanly.',
  },
  {
    id: 'round',
    shape: 'Round',
    traits: 'Soft cheekbones, fuller jaw curve, similar length and width',
    goal: 'Create vertical height on top and keep sides tight to visually elongate the face',
    bestCuts: ['Taper Fade & Quiff', 'High-Volume Side Part', 'Textured Crop with Tight Sides'],
    avoid: 'Full fluffy sides or heavy flat fringes that emphasize horizontal width.',
    beardPair: 'Short Boxed Beard, Goatee, or tapered Full Beard adds length and sharpens the chin.',
  },
  {
    id: 'oblong',
    shape: 'Oblong / Rectangular',
    traits: 'Noticeably longer than wide with straight vertical cheek planes',
    goal: 'Add natural width at the temples and avoid extra vertical height on top',
    bestCuts: ['Medium Flow / Curtains', 'Classic Side Part (Scissor Sides)', 'Textured Crop'],
    avoid: 'High skin fades paired with tall pompadours or towering quiffs that exaggerate length.',
    beardPair: 'Light Stubble or fuller sides with a shorter chin keeps length in check.',
  },
  {
    id: 'diamond',
    shape: 'Diamond',
    traits: 'Prominent high cheekbones with narrower forehead and tapered chin',
    goal: 'Add textured width across the forehead and keep fullness behind the ears',
    bestCuts: ['Textured Crop / Fringe', 'Medium Flow / Curtains', 'Relaxed Side Part'],
    avoid: 'Ultra-tight high skin fades that make wide cheekbones jut out sharply.',
    beardPair: 'Short Boxed Beard or Full Beard adds welcoming weight to a narrower chin.',
  },
  {
    id: 'heart',
    shape: 'Heart',
    traits: 'Wider forehead and temples tapering down to a pointed chin',
    goal: 'Keep crown volume moderate and avoid tight fades that emphasize forehead width',
    bestCuts: ['Medium Flow / Curtains', 'Classic Side Part', 'Textured Crop (Soft Taper)'],
    avoid: 'Super-short clipped sides with wide top volume that create an inverted triangle.',
    beardPair: 'Light Stubble, Goatee, or Full Beard adds structured fullness along the lower jaw.',
  },
];

export const MENS_HAIRSTYLES: MensHairstyleCard[] = [
  {
    id: 'buzz-crew',
    name: 'Buzz / Crew Cut',
    bestHairTypes: 'Straight, Wavy, Coily & Receding Hairlines',
    formalityVibe: 'Casual → Business Formal',
    bestProduct: 'Matte Clay (optional tiny dab for crew cut)',
    productWhy: 'Zero grease, adds subtle definition at the front hairline without shine.',
    barberAsk: 'Low or mid skin/taper fade on the sides blended cleanly into a #4–#6 (or scissor-textured) top.',
    bestFaces: 'Oval, Square, Strong Jawlines',
  },
  {
    id: 'textured-crop',
    name: 'Textured Crop (French Crop)',
    bestHairTypes: 'Straight, Thick, Wavy & Curly',
    formalityVibe: 'Casual → Smart Casual',
    bestProduct: 'Matte Clay + Sea Salt Spray',
    productWhy: 'Sea Salt Spray builds airy grit; Matte Clay separates choppy layers cleanly.',
    barberAsk: 'Mid taper fade on sides with point-cut choppy texture on top and a short textured fringe.',
    bestFaces: 'Oval, Square, Diamond, Heart',
  },
  {
    id: 'side-part',
    name: 'Classic Side Part / Ivy League',
    bestHairTypes: 'Straight & Slightly Wavy',
    formalityVibe: 'Smart Casual → Black Tie',
    bestProduct: 'Water-Based Pomade or Matte Cream',
    productWhy: 'Pomade delivers crisp boardroom control & subtle luster; cream gives softer daily drape.',
    barberAsk: 'Scissor-tapered sides (no harsh skin line) with 2.5–3.5" on top combed neatly along your natural part.',
    bestFaces: 'Oval, Square, Oblong, Heart',
  },
  {
    id: 'taper-quiff',
    name: 'Taper Fade & Quiff',
    bestHairTypes: 'Straight, Thick & Wavy',
    formalityVibe: 'Smart Casual → Cocktail',
    bestProduct: 'Sea Salt Spray + Matte Clay',
    productWhy: 'Pre-style damp hair with Sea Salt Spray + blow-dryer for lift, then lock volume with Matte Clay.',
    barberAsk: 'Clean low or mid taper fade keeping the front 3–4" long enough to lift upward and slightly back.',
    bestFaces: 'Round, Oval, Square',
  },
  {
    id: 'slick-back',
    name: 'Slick Back',
    bestHairTypes: 'Straight to Medium-Wavy',
    formalityVibe: 'Smart Casual → Formal / Black Tie',
    bestProduct: 'Medium-Shine Pomade',
    productWhy: 'Provides sleek, combable hold that keeps long top strands unified without crunchy gel flakes.',
    barberAsk: '4–5"+ length on top swept back cleanly into neat tapered sides (avoid disconnected undercuts for formal wear).',
    bestFaces: 'Oval, Square, Diamond',
  },
  {
    id: 'medium-flow',
    name: 'Medium Flow / Curtains',
    bestHairTypes: 'Wavy, Medium-Thick & Loose Curls',
    formalityVibe: 'Casual → Creative Smart Casual',
    bestProduct: 'Curl / Styling Cream + Sea Salt Spray',
    productWhy: 'Light cream tames frizz and enhances natural wave movement without weighing hair down.',
    barberAsk: 'Scissor-only layered cut hitting mid-ear to collar with soft weight removal so hair falls back naturally.',
    bestFaces: 'Oblong, Diamond, Heart, Oval',
  },
];

export const STYLING_PRODUCTS_CHEAT_SHEET: StylingProductItem[] = [
  {
    id: 'matte-clay',
    name: 'Matte Clay',
    finish: 'Natural Matte (No Shine)',
    hold: 'Medium – High',
    bestFor: 'Textured Crops, Quiffs & thick hair needing lived-in grit and dry volume.',
  },
  {
    id: 'pomade',
    name: 'Pomade',
    finish: 'Classic Satin – Sleek Shine',
    hold: 'Medium – Firm',
    bestFor: 'Side Parts, Slick Backs & formal evening hair that stays neat and combable.',
  },
  {
    id: 'sea-salt',
    name: 'Sea Salt Spray',
    finish: 'Beachy Natural Matte',
    hold: 'Light (Pre-Styler)',
    bestFor: 'Fine or flat hair — mist onto damp hair before blow-drying to multiply volume and wave.',
  },
  {
    id: 'styling-cream',
    name: 'Curl / Styling Cream',
    finish: 'Soft Natural Sheen',
    hold: 'Light – Medium',
    bestFor: 'Medium Flow, Curtains, wavy and curly hair needing frizz control and touchable movement.',
  },
];

export const FACIAL_HAIR_GUIDE_RULES: FacialHairGuideRule[] = [
  {
    id: 'clean-shaven',
    styleId: 'clean-shaven',
    title: 'Clean Shaven',
    jawlineRole: 'Exposes bone structure cleanly and reads sharpest with high collars and formal suiting.',
    formality: 'Universal · Gold standard for Black Tie & White Tie',
    maintenanceTip: 'Shave after a warm shower with the grain first; follow with alcohol-free soothing balm.',
  },
  {
    id: 'light-stubble',
    styleId: 'light-stubble',
    title: 'Light Stubble (2–4 mm)',
    jawlineRole: 'Adds subtle masculine shadow and jawline definition without adding visual bulk.',
    formality: 'Casual → Business Casual',
    maintenanceTip: 'Trim every 2–3 days with a 2–3 mm guard and keep the neck strictly clean below the neckline.',
  },
  {
    id: 'mustache',
    styleId: 'mustache',
    title: 'Classic Mustache',
    jawlineRole: 'Draws balanced attention to the center of the face with retro heritage character.',
    formality: 'Casual → Creative Smart Casual',
    maintenanceTip: 'Trim overhanging hairs cleanly along the top edge of the upper lip so it always looks intentional.',
  },
  {
    id: 'goatee',
    styleId: 'goatee',
    title: 'Goatee / Chin Beard',
    jawlineRole: 'Adds subtle vertical chin length for rounder or heart-shaped faces while keeping cheeks open.',
    formality: 'Casual → Smart Casual',
    maintenanceTip: 'Keep width proportional to the corners of your mouth and taper edges gently into clean cheeks.',
  },
  {
    id: 'short-boxed-beard',
    styleId: 'short-boxed-beard',
    title: 'Short Boxed Beard (5–10 mm)',
    jawlineRole: 'Sculpts crisp jaw angles and bridges rugged texture with tailored blazers and suits.',
    formality: 'Smart Casual → Business Formal',
    maintenanceTip: 'Define tidy natural cheeklines, follow the two-finger neckline rule, and apply 2 drops of beard oil.',
  },
  {
    id: 'full-beard',
    styleId: 'full-beard',
    title: 'Full Beard (12 mm+)',
    jawlineRole: 'Elongates round faces and balances heavy autumn/winter textures (wool coats, boots, knits).',
    formality: 'Casual → Smart Casual (Requires crisp trim for suits)',
    maintenanceTip: 'Keep the sides slightly tighter than the chin so the face looks sculpted rather than puffy; brush daily with boar bristles.',
  },
];

export const SKINCARE_FOUNDATION_STEPS: GroomingChecklistItem[] = [
  {
    id: 'cleanser',
    step: 'Step 01',
    title: 'Gentle Facial Cleanser (AM & PM)',
    detail:
      'Skip harsh bar soap, which strips moisture and triggers excess oil. Use a mild pH-balanced gel or cream cleanser morning and night for calm, clear skin.',
  },
  {
    id: 'moisturizer',
    step: 'Step 02',
    title: 'Lightweight Moisturizer',
    detail:
      'Apply right after cleansing while skin is slightly damp to prevent dry flakes around the nose and beard—healthy hydrated skin makes every color near your collar look sharper.',
  },
  {
    id: 'spf',
    step: 'Step 03',
    title: 'Daily Broad-Spectrum SPF 30+',
    detail:
      'The single highest-ROI anti-aging habit in men’s grooming. Modern sheer/matte sunscreens absorb cleanly with zero white cast and protect skin tone clarity year-round.',
  },
];

export const DETAIL_MAINTENANCE_ITEMS: GroomingChecklistItem[] = [
  {
    id: 'nails',
    step: 'Hands',
    title: 'Clean, Evenly Trimmed Nails',
    detail:
      'People notice hands immediately during handshakes and dinners. Keep nails short, filed smoothly, and cuticles tidy.',
  },
  {
    id: 'stray-hairs',
    step: 'Face',
    title: 'Stray Brow, Ear & Nose Hair Check',
    detail:
      'Spend 60 seconds every Sunday clearing the space between eyebrows (never over-shape) and trimming stray nose/ear hairs.',
  },
  {
    id: 'lips',
    step: 'Finish',
    title: 'Matte Lip Balm & Fresh Breath',
    detail:
      'Use an unscented matte lip balm (no glossy shine) to prevent chapped lips, especially in dry winter air.',
  },
  {
    id: 'formality-sync',
    step: 'Cohesion',
    title: 'Align Grooming with Outfit Formality',
    detail:
      'A razor-sharp suit loses half its impact next to an untrimmed neckbeard. Keep lines crisper (clean shave or tight boxed beard + neat part) as your dress code rises.',
  },
];

export const GROOMING_OUTFIT_PRESETS: GroomingOutfitPreset[] = [
  {
    id: 'smart-casual-grooming',
    title: 'Smart Casual Texture & Beard',
    groomingMatch: 'Textured Crop / Quiff + Light Stubble or Short Boxed Beard',
    suggestedFacialHair: 'short-boxed-beard',
    summary:
      'An Olive overshirt over Cream knitwear and Indigo denim harmonizes naturally with neatly trimmed facial hair and matte-clay hair texture.',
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
      shoesType: 'chelsea-boots',
      shoes: 'chocolate',
      fabrics: { jacket: 'cotton', bottoms: 'denim', shoes: 'suede' },
      accessories: {
        beltStyle: 'casual-leather',
        beltMetal: 'gold',
        hardwareFinish: 'gold',
        watch: { type: 'leather-strap', strapColor: 'chocolate', metal: 'gold' },
      },
    },
  },
  {
    id: 'formal-sharp-grooming',
    title: 'Tailored Executive Finish',
    groomingMatch: 'Classic Side Part (Pomade) + Clean Shaven or Tight Boxed Beard',
    suggestedFacialHair: 'clean-shaven',
    summary:
      'Structured Navy suiting, a crisp White spread-collar shirt, and a Burgundy silk tie demand razor-clean necklines, combed hair, and polished details.',
    outfit: {
      hasJacket: true,
      outerType: 'suit-jacket',
      jacket: 'navy',
      hasMidLayer: false,
      midType: 'none',
      midLayer: 'charcoal',
      baseType: 'dress-shirt',
      top: 'white',
      hasBelt: true,
      belt: 'black',
      bottomsType: 'suit-trousers',
      bottoms: 'navy',
      shoesType: 'dress-shoes',
      shoes: 'black',
      fabrics: { jacket: 'wool-tweed', bottoms: 'wool-tweed', shoes: 'smooth-leather' },
      accessories: {
        neckwear: {
          type: 'necktie',
          color: 'burgundy',
          pattern: 'micro-dot',
          patternColor: 'white',
          knot: 'half-windsor',
        },
        beltStyle: 'dress-leather',
        beltMetal: 'silver',
        hardwareFinish: 'silver',
        watch: { type: 'metal-bracelet', strapColor: 'black', metal: 'silver' },
        pocketSquare: {
          enabled: true,
          color: 'white',
          pattern: 'bordered',
          patternColor: 'burgundy',
        },
      },
    },
  },
];

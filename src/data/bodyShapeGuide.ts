import { OutfitState } from './colors';
import { BodyShapeId } from './personalProfile';

export interface BodyShapeGuidePreset {
  bodyShape: BodyShapeId;
  presetTitle: string;
  presetRationale: string;
  outfit: OutfitState;
}

export const BODY_SHAPE_GUIDE_PRESETS: Record<BodyShapeId, BodyShapeGuidePreset> = {
  trapezoid: {
    bodyShape: 'trapezoid',
    presetTitle: 'Trapezoid · Tailored Smart-Casual Balance',
    presetRationale:
      'Regular-fit navy blazer over a crisp white OCBD, straight stone chinos, and quarter-break espresso loafers echo a naturally balanced shoulder-to-waist taper.',
    outfit: {
      hasJacket: true,
      jacket: 'navy',
      outerType: 'blazer',
      hasMidLayer: false,
      midLayer: 'oatmeal',
      midType: 'none',
      top: 'white',
      baseType: 'oxford',
      hasBelt: true,
      belt: 'chocolate',
      bottoms: 'stone',
      bottomsType: 'chinos',
      shoes: 'chocolate',
      shoesType: 'loafers',
      fits: { top: 'regular', bottoms: 'regular' },
      trouserBreak: 'quarter',
      fabrics: {
        jacket: 'wool-tweed',
        top: 'cotton',
        bottoms: 'cotton',
        shoes: 'suede',
      },
      accessories: {
        beltStyle: 'casual-leather',
        hardwareFinish: 'silver',
      },
    },
  },
  'inverted-triangle': {
    bodyShape: 'inverted-triangle',
    presetTitle: 'Inverted Triangle · Soft Top + Grounded Bottoms',
    presetRationale:
      'An unstructured dark knit polo keeps broad shoulders sleek without padding, while lighter relaxed stone chinos and quarter-break suede loafers balance the lower half.',
    outfit: {
      hasJacket: false,
      jacket: 'navy',
      outerType: 'none',
      hasMidLayer: false,
      midLayer: 'oatmeal',
      midType: 'none',
      top: 'navy',
      baseType: 'polo',
      hasBelt: true,
      belt: 'chocolate',
      bottoms: 'stone',
      bottomsType: 'chinos',
      shoes: 'chocolate',
      shoesType: 'loafers',
      fits: { top: 'regular', bottoms: 'relaxed' },
      trouserBreak: 'quarter',
      fabrics: {
        top: 'knit',
        bottoms: 'cotton',
        shoes: 'suede',
      },
      accessories: {
        beltStyle: 'casual-leather',
        hardwareFinish: 'silver',
      },
    },
  },
  rectangle: {
    bodyShape: 'rectangle',
    presetTitle: 'Rectangle · Structured Layer + Subtle Taper',
    presetRationale:
      'A crisp olive overshirt layered over an oatmeal tee adds clean shoulder dimension, anchored by slim-tapered raw indigo denim and espresso Chelsea boots.',
    outfit: {
      hasJacket: true,
      jacket: 'olive',
      outerType: 'overshirt',
      hasMidLayer: false,
      midLayer: 'oatmeal',
      midType: 'none',
      top: 'cream',
      baseType: 'tshirt',
      hasBelt: true,
      belt: 'chocolate',
      bottoms: 'indigo-denim',
      bottomsType: 'jeans',
      shoes: 'chocolate',
      shoesType: 'chelsea-boots',
      fits: { top: 'regular', bottoms: 'slim' },
      trouserBreak: 'quarter',
      fabrics: {
        jacket: 'cotton',
        top: 'cotton',
        bottoms: 'denim',
        shoes: 'smooth-leather',
      },
      accessories: {
        beltStyle: 'casual-leather',
        hardwareFinish: 'silver',
      },
    },
  },
  oval: {
    bodyShape: 'oval',
    presetTitle: 'Oval / Round · Vertical Column & Low-Contrast Flow',
    presetRationale:
      'An open dark charcoal overcoat creates two unbroken vertical lines over a tonal navy knit and straight charcoal trousers—lengthening the torso with zero harsh belt break.',
    outfit: {
      hasJacket: true,
      jacket: 'charcoal',
      outerType: 'overcoat',
      hasMidLayer: false,
      midLayer: 'charcoal',
      midType: 'none',
      top: 'navy',
      baseType: 'oxford',
      hasBelt: false,
      belt: 'black',
      bottoms: 'charcoal',
      bottomsType: 'wool-trousers',
      shoes: 'black',
      shoesType: 'chelsea-boots',
      fits: { top: 'regular', bottoms: 'regular' },
      trouserBreak: 'quarter',
      fabrics: {
        jacket: 'wool-tweed',
        top: 'cotton',
        bottoms: 'wool-tweed',
        shoes: 'smooth-leather',
      },
      accessories: {
        beltStyle: 'none',
        hardwareFinish: 'silver',
      },
    },
  },
  triangle: {
    bodyShape: 'triangle',
    presetTitle: 'Triangle · Defined Shoulders + Dark Straight Anchor',
    presetRationale:
      'A structured navy blazer with a crisp sky-blue button-down lifts visual focus to the shoulders and face, while dark charcoal straight trousers streamline the lower half.',
    outfit: {
      hasJacket: true,
      jacket: 'navy',
      outerType: 'blazer',
      hasMidLayer: false,
      midLayer: 'oatmeal',
      midType: 'none',
      top: 'sky-blue',
      baseType: 'oxford',
      hasBelt: true,
      belt: 'black',
      bottoms: 'charcoal',
      bottomsType: 'wool-trousers',
      shoes: 'black',
      shoesType: 'dress-shoes',
      fits: { top: 'regular', bottoms: 'regular' },
      trouserBreak: 'quarter',
      fabrics: {
        jacket: 'wool-tweed',
        top: 'cotton',
        bottoms: 'wool-tweed',
        shoes: 'smooth-leather',
      },
      accessories: {
        beltStyle: 'dress-leather',
        hardwareFinish: 'silver',
      },
    },
  },
};

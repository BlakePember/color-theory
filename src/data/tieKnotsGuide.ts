import { OutfitState } from './colors';
import { TieKnotType } from './accessories';

export type TieStepDiagramKind =
  | 'start-right-over-left'
  | 'start-inside-out'
  | 'wrap-behind-left'
  | 'wrap-behind-right'
  | 'up-left-loop'
  | 'down-right-loop'
  | 'cross-front-right'
  | 'cross-front-left'
  | 'up-center-behind'
  | 'tuck-down-front'
  | 'tighten-slim'
  | 'tighten-medium'
  | 'tighten-wide'
  | 'tighten-neat'
  | 'bow-drape'
  | 'bow-overhand'
  | 'bow-first-fold'
  | 'bow-drop-front'
  | 'bow-tuck-loop'
  | 'bow-finish';

export interface TieGuideStep {
  stepNumber: number;
  title: string;
  instruction: string;
  diagram: TieStepDiagramKind;
}

export interface TieKnotGuideItem {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  sizeSymmetry: string;
  bestCollars: string;
  bestOccasions: string;
  knotType?: TieKnotType;
  isBowTie?: boolean;
  summary: string;
  proTip: string;
  steps: TieGuideStep[];
  sandboxLabel: string;
  outfit: OutfitState;
}

export const TIE_KNOT_GUIDES: TieKnotGuideItem[] = [
  {
    id: 'knot-four-in-hand',
    number: '01',
    title: 'Four-in-Hand',
    subtitle: 'Slim, slightly asymmetrical, and effortlessly versatile.',
    difficulty: 'Beginner',
    sizeSymmetry: 'Slim · Slightly Asymmetric',
    bestCollars: 'Oxford button-down, narrow point, club collars & knit ties',
    bestOccasions: 'Smart casual, blazers, daily office & textured knits',
    knotType: 'four-in-hand',
    summary:
      'The single most useful knot in menswear. Compact and subtly tilted, it works with almost any tie fabric—especially thick wool or knit ties—and never crowds a narrow button-down collar.',
    proTip:
      'Pinch the blade just below the knot with your thumb and index finger as you tighten to lock in a crisp vertical dimple.',
    sandboxLabel: 'Four-in-Hand Knot (Oxford & Blazer)',
    steps: [
      {
        stepNumber: 1,
        title: 'Drape & cross wide over narrow',
        instruction:
          'Start with the wide end on your right, hanging ~12" lower than the narrow end. Cross the wide end over the narrow end to the left.',
        diagram: 'start-right-over-left',
      },
      {
        stepNumber: 2,
        title: 'Wrap behind to the right',
        instruction:
          'Bring the wide end cleanly behind the narrow end and out to the right side.',
        diagram: 'wrap-behind-right',
      },
      {
        stepNumber: 3,
        title: 'Pass across the front',
        instruction:
          'Wrap the wide end horizontally across the front of the knot from right to left, keeping a finger underneath to hold space.',
        diagram: 'cross-front-left',
      },
      {
        stepNumber: 4,
        title: 'Pull up through the neck loop',
        instruction:
          'Bring the wide end underneath and straight up through the neck opening from behind.',
        diagram: 'up-center-behind',
      },
      {
        stepNumber: 5,
        title: 'Tuck down & pinch a dimple',
        instruction:
          'Thread the wide end down through the front horizontal loop you held open. Slide the knot snug to the collar while pinching a clean dimple.',
        diagram: 'tighten-slim',
      },
    ],
    outfit: {
      hasJacket: true,
      jacket: 'navy',
      outerType: 'blazer',
      hasMidLayer: false,
      midType: 'none',
      top: 'sky-blue',
      baseType: 'oxford',
      hasBelt: true,
      belt: 'espresso',
      bottoms: 'stone',
      bottomsType: 'chinos',
      shoes: 'espresso',
      shoesType: 'loafers',
      accessories: {
        neckwear: {
          type: 'knit-tie',
          color: 'burgundy',
          pattern: 'solid',
          patternColor: 'white',
          knot: 'four-in-hand',
        },
        beltStyle: 'casual-leather',
        beltMetal: 'gold',
        hardwareFinish: 'gold',
        watch: { type: 'leather-strap', strapColor: 'espresso', metal: 'gold' },
        pocketSquare: {
          enabled: true,
          color: 'cream',
          pattern: 'bordered',
          patternColor: 'navy',
        },
      },
    },
  },
  {
    id: 'knot-half-windsor',
    number: '02',
    title: 'Half-Windsor',
    subtitle: 'Medium, symmetrical triangle built for business & weddings.',
    difficulty: 'Intermediate',
    sizeSymmetry: 'Medium · Symmetrical Triangle',
    bestCollars: 'Standard & semi-spread dress shirts',
    bestOccasions: 'Business formal, interviews, weddings & tailored suits',
    knotType: 'half-windsor',
    summary:
      'The Half-Windsor adds a single inner wrap over the Four-in-Hand, creating a clean, balanced triangular silhouette that sits squarely between medium and semi-spread collar points without feeling bulky.',
    proTip:
      'Use light-to-medium weight silk ties; pull the first diagonal pass tight before wrapping across the front so both shoulders of the triangle match.',
    sandboxLabel: 'Half-Windsor Knot (Navy Business Suit)',
    steps: [
      {
        stepNumber: 1,
        title: 'Cross wide over narrow',
        instruction:
          'Drape the wide end ~12" lower on the right. Cross the wide end over the narrow end to the left.',
        diagram: 'start-right-over-left',
      },
      {
        stepNumber: 2,
        title: 'Pass behind to the right',
        instruction:
          'Swing the wide end behind the narrow end so it emerges horizontally to the right.',
        diagram: 'wrap-behind-right',
      },
      {
        stepNumber: 3,
        title: 'Loop up & down on the right',
        instruction:
          'Bring the wide end up through the neck loop from the front and pull it down on the left, forming the symmetrical triangular base.',
        diagram: 'down-right-loop',
      },
      {
        stepNumber: 4,
        title: 'Wrap across the front',
        instruction:
          'Bring the wide end smoothly across the front of the knot from left to right.',
        diagram: 'cross-front-right',
      },
      {
        stepNumber: 5,
        title: 'Pull up through the neck loop',
        instruction:
          'Pass the wide end underneath and up through the center of the neck loop from behind.',
        diagram: 'up-center-behind',
      },
      {
        stepNumber: 6,
        title: 'Tuck down & center',
        instruction:
          'Slide the wide end down through the front loop, shape the triangle evenly on both sides, and tighten smoothly to the collar.',
        diagram: 'tighten-medium',
      },
    ],
    outfit: {
      hasJacket: true,
      jacket: 'navy',
      outerType: 'suit-jacket',
      hasMidLayer: false,
      midType: 'none',
      top: 'white',
      baseType: 'dress-shirt',
      hasBelt: true,
      belt: 'espresso',
      bottoms: 'navy',
      bottomsType: 'suit-trousers',
      shoes: 'espresso',
      shoesType: 'dress-shoes',
      accessories: {
        neckwear: {
          type: 'necktie',
          color: 'burgundy',
          pattern: 'repp-stripes',
          patternColor: 'navy',
          knot: 'half-windsor',
        },
        beltStyle: 'dress-leather',
        beltMetal: 'silver',
        hardwareFinish: 'silver',
        watch: { type: 'metal-bracelet', strapColor: 'charcoal', metal: 'silver' },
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
    id: 'knot-full-windsor',
    number: '03',
    title: 'Full Windsor',
    subtitle: 'Wide, authoritative symmetrical triangle for spread collars.',
    difficulty: 'Advanced',
    sizeSymmetry: 'Wide · Bold Symmetrical',
    bestCollars: 'Wide-spread & cutaway dress collars',
    bestOccasions: 'Black Tie Optional, formal presentations & power suiting',
    knotType: 'full-windsor',
    summary:
      'Wrapped symmetrically on both left and right sides, the Full Windsor commands attention and fills open wide-spread collars cleanly. Avoid pairing it with narrow button-down collars or thick knit ties.',
    proTip:
      'Because this double-wrapped knot uses extra fabric, start with the wide end ~14" below the narrow end so the tip still lands right at your belt buckle.',
    sandboxLabel: 'Full Windsor Knot (Spread Collar Power Suit)',
    steps: [
      {
        stepNumber: 1,
        title: 'Start long & cross wide over narrow',
        instruction:
          'Hang the wide end ~14" lower on the right. Cross the wide end over the narrow end to the left.',
        diagram: 'start-right-over-left',
      },
      {
        stepNumber: 2,
        title: 'Up through neck loop & down left',
        instruction:
          'Bring the wide end up through the neck loop from underneath, then drape it down to the left side.',
        diagram: 'up-left-loop',
      },
      {
        stepNumber: 3,
        title: 'Pass behind to the right',
        instruction:
          'Take the wide end behind the narrow end all the way across to the right side.',
        diagram: 'wrap-behind-right',
      },
      {
        stepNumber: 4,
        title: 'Loop over & down through right',
        instruction:
          'Bring the wide end up over the collar loop from the front and pull down to the right—now both wings of the triangle match.',
        diagram: 'down-right-loop',
      },
      {
        stepNumber: 5,
        title: 'Wrap cleanly across the front',
        instruction:
          'Bring the wide end horizontally across the front from right to left to create the broad face.',
        diagram: 'cross-front-left',
      },
      {
        stepNumber: 6,
        title: 'Up through the neck loop',
        instruction:
          'Pull the wide end underneath and straight up through the neck opening from behind.',
        diagram: 'up-center-behind',
      },
      {
        stepNumber: 7,
        title: 'Tuck down & tighten evenly',
        instruction:
          'Feed the wide end down through the front loop, form a deep center dimple, and cinch into the wide-spread collar.',
        diagram: 'tighten-wide',
      },
    ],
    outfit: {
      hasJacket: true,
      jacket: 'charcoal',
      outerType: 'double-breasted',
      hasMidLayer: false,
      midType: 'none',
      top: 'white',
      baseType: 'dress-shirt',
      hasBelt: true,
      belt: 'black',
      bottoms: 'charcoal',
      bottomsType: 'suit-trousers',
      shoes: 'black',
      shoesType: 'dress-shoes',
      accessories: {
        neckwear: {
          type: 'necktie',
          color: 'navy',
          pattern: 'micro-dot',
          patternColor: 'white',
          knot: 'full-windsor',
        },
        beltStyle: 'dress-leather',
        beltMetal: 'silver',
        hardwareFinish: 'silver',
        watch: { type: 'leather-strap', strapColor: 'black', metal: 'silver' },
        pocketSquare: {
          enabled: true,
          color: 'white',
          pattern: 'bordered',
          patternColor: 'navy',
        },
      },
    },
  },
  {
    id: 'knot-pratt',
    number: '04',
    title: 'Pratt (Shelby)',
    subtitle: 'Neat, compact, self-releasing symmetry for daily tailoring.',
    difficulty: 'Intermediate',
    sizeSymmetry: 'Medium-Neat · Symmetrical',
    bestCollars: 'Point, semi-spread & button-down collars',
    bestOccasions: 'Daily business suiting, modern slim ties & long torsos',
    knotType: 'pratt',
    summary:
      'Started inside-out (seam facing forward), the Pratt knot uses less fabric than a Half-Windsor while producing a crisp, symmetrical inverted triangle that unknots cleanly with one pull.',
    proTip:
      'Remember step 1: the back seam MUST face outward at the start so the final knot flips right-side out cleanly.',
    sandboxLabel: 'Pratt / Shelby Knot (Crisp Business Suit)',
    steps: [
      {
        stepNumber: 1,
        title: 'Start inside-out & cross under',
        instruction:
          'Drape the tie SEAM-SIDE OUT with the wide end on the right. Cross the wide end UNDER the narrow end to the left.',
        diagram: 'start-inside-out',
      },
      {
        stepNumber: 2,
        title: 'Pull up & over the neck loop',
        instruction:
          'Bring the wide end up and over the neck loop from the front, pulling it down to the left so the knot turns right-side out.',
        diagram: 'up-left-loop',
      },
      {
        stepNumber: 3,
        title: 'Wrap across the front to the right',
        instruction:
          'Bring the wide end smoothly across the front from left to right.',
        diagram: 'cross-front-right',
      },
      {
        stepNumber: 4,
        title: 'Pull up from behind',
        instruction:
          'Take the wide end underneath and pull straight up through the neck opening from behind.',
        diagram: 'up-center-behind',
      },
      {
        stepNumber: 5,
        title: 'Tuck down through front loop',
        instruction:
          'Guide the wide end straight down through the front horizontal loop.',
        diagram: 'tuck-down-front',
      },
      {
        stepNumber: 6,
        title: 'Tighten into a crisp compact triangle',
        instruction:
          'Hold the narrow end and slide the knot upward, adjusting the neat triangle so it sits snugly between your collar points.',
        diagram: 'tighten-neat',
      },
    ],
    outfit: {
      hasJacket: true,
      jacket: 'navy',
      outerType: 'suit-jacket',
      hasMidLayer: false,
      midType: 'none',
      top: 'sky-blue',
      baseType: 'dress-shirt',
      hasBelt: true,
      belt: 'black',
      bottoms: 'navy',
      bottomsType: 'suit-trousers',
      shoes: 'black',
      shoesType: 'dress-shoes',
      accessories: {
        neckwear: {
          type: 'necktie',
          color: 'forest-green',
          pattern: 'solid',
          patternColor: 'white',
          knot: 'pratt',
        },
        beltStyle: 'dress-leather',
        beltMetal: 'silver',
        hardwareFinish: 'silver',
        watch: { type: 'leather-strap', strapColor: 'black', metal: 'silver' },
        pocketSquare: {
          enabled: true,
          color: 'white',
          pattern: 'solid',
          patternColor: 'forest-green',
        },
      },
    },
  },
  {
    id: 'knot-bow-tie',
    number: '05',
    title: 'Self-Tie Bow Tie',
    subtitle: 'The same motion as tying a shoelace—essential for Black & White Tie.',
    difficulty: 'Advanced',
    sizeSymmetry: 'Structured Winged Butterfly',
    bestCollars: 'Wing-collar tuxedo shirts & classic spread dress collars',
    bestOccasions: 'Black Tie (black silk), White Tie (white piqué) & evening galas',
    isBowTie: true,
    summary:
      'A real hand-tied bow tie has organic dimension and soft dimpling that pre-tied clip-ons never replicate. Once you realize it uses the exact same loop-and-tuck as tying your shoes, it takes 30 seconds.',
    proTip:
      'Aim for the finished bow width to align roughly with the outer corners of your eyes—never wider than your face or collar tips.',
    sandboxLabel: 'Self-Tie Black Bow Tie (Black Tie Tuxedo)',
    steps: [
      {
        stepNumber: 1,
        title: 'Drape with right end 1.5" longer',
        instruction:
          'Adjust the neckband to your collar size. Drape around your neck with the right end hanging ~1.5" lower than the left.',
        diagram: 'bow-drape',
      },
      {
        stepNumber: 2,
        title: 'Tie a simple overhand base knot',
        instruction:
          'Cross the longer right end over the left, pull it up through the neck loop from underneath, and rest it gently over your shoulder.',
        diagram: 'bow-overhand',
      },
      {
        stepNumber: 3,
        title: 'Form the front bow shape',
        instruction:
          'Fold the shorter hanging end horizontally across your collar to create the front bow silhouette, pinching the center.',
        diagram: 'bow-first-fold',
      },
      {
        stepNumber: 4,
        title: 'Drop the long end straight down',
        instruction:
          'Bring the long end from your shoulder straight down over the center of the folded bow to form the center knot band.',
        diagram: 'bow-drop-front',
      },
      {
        stepNumber: 5,
        title: 'Fold & push through the back loop',
        instruction:
          'Pinch both sides of the front bow forward to reveal the small loop behind the knot. Fold the hanging end in half and push the folded edge halfway through that back loop.',
        diagram: 'bow-tuck-loop',
      },
      {
        stepNumber: 6,
        title: 'Tug opposite loops & level the wings',
        instruction:
          'Pull the folded loops (not the loose ends!) gently in opposite directions to tighten, then flatten and dimple both wings evenly.',
        diagram: 'bow-finish',
      },
    ],
    outfit: {
      hasJacket: true,
      jacket: 'black',
      outerType: 'tuxedo-jacket',
      hasMidLayer: true,
      midLayer: 'black',
      midType: 'cummerbund',
      top: 'white',
      baseType: 'tuxedo-shirt',
      hasBelt: false,
      belt: 'black',
      bottoms: 'black',
      bottomsType: 'tuxedo-trousers',
      shoes: 'black',
      shoesType: 'dress-shoes',
      accessories: {
        neckwear: {
          type: 'bow-tie',
          color: 'black',
          pattern: 'solid',
          patternColor: 'white',
        },
        beltStyle: 'none',
        beltMetal: 'silver',
        hardwareFinish: 'silver',
        watch: { type: 'leather-strap', strapColor: 'black', metal: 'silver' },
        pocketSquare: {
          enabled: true,
          color: 'white',
          pattern: 'solid',
          patternColor: 'black',
        },
      },
    },
  },
];

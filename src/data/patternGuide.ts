import { OutfitState } from './colors';
import { GarmentPatternType } from './patterns';

export interface PatternGuideExample {
  id: string;
  label: string;
  badge: string;
  verdict: 'do' | 'dont';
  caption: string;
  outfit: OutfitState;
  bridgeHighlight?: {
    patternSlotLabel: string;
    solidSlotLabel: string;
    bridgeColorId: string;
  };
  breakdown: {
    slot: string;
    garment: string;
    pattern: GarmentPatternType;
    primaryColorId: string;
    secondaryColorId?: string;
    role: string;
  }[];
}

export interface PatternGuideCard {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  summary: string;
  keyTakeaways: string[];
  showFormalitySpectrum?: boolean;
  examples: PatternGuideExample[];
}

export const PATTERN_FORMALITY_SPECTRUM: {
  type: GarmentPatternType;
  label: string;
  tier: string;
  percent: number;
  example: string;
}[] = [
  {
    type: 'tropical-floral',
    label: 'Tropical / Floral',
    tier: 'Resort Casual',
    percent: 10,
    example: 'Hawaiian camp-collar shirts, beach linen & solid shorts',
  },
  {
    type: 'plaid',
    label: 'Plaid / Flannel',
    tier: 'Casual',
    percent: 18,
    example: 'Weekend overshirts, brushed flannel',
  },
  {
    type: 'horizontal-stripes',
    label: 'Horizontal Stripes',
    tier: 'Casual',
    percent: 24,
    example: 'Breton tees, nautical knits',
  },
  {
    type: 'gingham',
    label: 'Gingham / Check',
    tier: 'Smart Casual',
    percent: 50,
    example: 'Crisp button-downs under blazers or chinos',
  },
  {
    type: 'micro-dot',
    label: 'Micro-Dot',
    tier: 'Smart Casual',
    percent: 62,
    example: 'Subtle dress shirts, evening shirting',
  },
  {
    type: 'vertical-stripes',
    label: 'Vertical Stripes',
    tier: 'Smart – Formal',
    percent: 78,
    example: 'University-stripe oxfords, chalk-stripe trousers',
  },
  {
    type: 'herringbone',
    label: 'Herringbone',
    tier: 'Tailored',
    percent: 90,
    example: 'Wool blazers, tailored overcoats, dress trousers',
  },
];

export const PATTERN_GUIDE_CARDS: PatternGuideCard[] = [
  {
    id: 'one-pattern-anchor',
    number: '01',
    title: 'The 1-Pattern Anchor',
    subtitle: 'Let one patterned statement piece lead; surround it with solids.',
    summary:
      'The easiest, highest-return way to wear prints is restricting visual texture to a single garment—like a Plaid Overshirt, Breton Striped Crewneck, or Gingham Oxford—while every other piece stays a quiet solid neutral.',
    keyTakeaways: [
      'One pattern immediately adds personality without risking visual clutter.',
      'Keep trousers, outerwear, and footwear solid so the eye has a clean focal point.',
      'Works across any formality level—from rugged flannel to tailored gingham.',
    ],
    examples: [
      {
        id: 'anchor-plaid-overshirt',
        label: 'Plaid Overshirt + Solids',
        badge: 'Effortless Casual',
        verdict: 'do',
        caption:
          'A Navy & Burgundy Plaid Overshirt drives the whole outfit while Cream, Indigo Denim, and Espresso keep it grounded.',
        outfit: {
          hasJacket: true,
          jacket: 'navy',
          outerType: 'overshirt',
          hasMidLayer: false,
          midType: 'none',
          top: 'cream',
          baseType: 'tshirt',
          hasBelt: true,
          belt: 'chocolate',
          bottoms: 'indigo-denim',
          bottomsType: 'jeans',
          shoes: 'chocolate',
          shoesType: 'chelsea-boots',
          patterns: {
            jacket: { type: 'plaid', color: 'burgundy' },
          },
        },
        breakdown: [
          {
            slot: 'Outer',
            garment: 'Overshirt',
            pattern: 'plaid',
            primaryColorId: 'navy',
            secondaryColorId: 'burgundy',
            role: 'Single statement print',
          },
          {
            slot: 'Base',
            garment: 'T-Shirt',
            pattern: 'solid',
            primaryColorId: 'cream',
            role: 'Quiet warm neutral core',
          },
          {
            slot: 'Bottoms',
            garment: 'Jeans',
            pattern: 'solid',
            primaryColorId: 'indigo-denim',
            role: 'Solid dark anchor',
          },
        ],
      },
      {
        id: 'anchor-breton-knit',
        label: 'Breton Stripe Knit',
        badge: 'Weekend Classic',
        verdict: 'do',
        caption:
          'Cream & Navy Horizontal Stripes on a Crewneck Sweater bring effortless French casual rhythm above solid Olive Chinos.',
        outfit: {
          hasJacket: false,
          jacket: 'navy',
          outerType: 'none',
          hasMidLayer: true,
          midLayer: 'cream',
          midType: 'crewneck',
          top: 'white',
          baseType: 'tshirt',
          hasBelt: true,
          belt: 'chocolate',
          bottoms: 'olive',
          bottomsType: 'chinos',
          shoes: 'white',
          shoesType: 'sneakers',
          patterns: {
            midLayer: { type: 'horizontal-stripes', color: 'navy' },
          },
        },
        breakdown: [
          {
            slot: 'Mid',
            garment: 'Crewneck Sweater',
            pattern: 'horizontal-stripes',
            primaryColorId: 'cream',
            secondaryColorId: 'navy',
            role: 'Bold Breton focal point',
          },
          {
            slot: 'Bottoms',
            garment: 'Chinos',
            pattern: 'solid',
            primaryColorId: 'olive',
            role: 'Solid earth neutral anchor',
          },
          {
            slot: 'Shoes',
            garment: 'Minimalist Sneakers',
            pattern: 'solid',
            primaryColorId: 'white',
            role: 'Crisp casual lift',
          },
        ],
      },
      {
        id: 'anchor-gingham-blazer',
        label: 'Gingham under Blazer',
        badge: 'Smart Casual',
        verdict: 'do',
        caption:
          'Framing a White & Navy Gingham Oxford inside a solid Navy Blazer keeps the check tidy and tailored.',
        outfit: {
          hasJacket: true,
          jacket: 'navy',
          outerType: 'blazer',
          hasMidLayer: false,
          midType: 'none',
          top: 'white',
          baseType: 'oxford',
          hasBelt: true,
          belt: 'chocolate',
          bottoms: 'stone',
          bottomsType: 'chinos',
          shoes: 'chocolate',
          shoesType: 'loafers',
          patterns: {
            top: { type: 'gingham', color: 'navy' },
          },
        },
        breakdown: [
          {
            slot: 'Base',
            garment: 'Oxford Button-Down',
            pattern: 'gingham',
            primaryColorId: 'white',
            secondaryColorId: 'navy',
            role: 'Crisp inner check print',
          },
          {
            slot: 'Outer',
            garment: 'Blazer',
            pattern: 'solid',
            primaryColorId: 'navy',
            role: 'Solid tailored frame',
          },
          {
            slot: 'Bottoms',
            garment: 'Chinos',
            pattern: 'solid',
            primaryColorId: 'stone',
            role: 'Light neutral contrast',
          },
        ],
      },
    ],
  },
  {
    id: 'vary-the-scale',
    number: '02',
    title: 'Vary the Scale',
    subtitle: 'Combine two patterns cleanly by pairing big + small or bold + subtle.',
    summary:
      'Mixing two patterns fails when both compete at the same spacing and boldness—causing visual vibration. Succeed effortlessly by pairing a large or medium print with a tight micro texture (like Herringbone or Micro-Dot) inside a shared color palette.',
    keyTakeaways: [
      'Big + Small: Pair a wide Plaid Overshirt with a fine Micro-Dot shirt.',
      'Structured + Subtle: Pair a Charcoal Herringbone Blazer with a fine Vertical-Striped Oxford.',
      'Avoid stacking two bold same-scale patterns (like Plaid + Horizontal Stripes) or 3+ patterns at once.',
    ],
    examples: [
      {
        id: 'scale-herringbone-stripe',
        label: 'DO: Herringbone + Fine Stripe',
        badge: 'Tailored Scale DO',
        verdict: 'do',
        caption:
          'Micro-scale Charcoal Herringbone reads almost like a textured solid, letting a crisp Chambray & White Striped Oxford stand out cleanly.',
        outfit: {
          hasJacket: true,
          jacket: 'charcoal',
          outerType: 'blazer',
          hasMidLayer: false,
          midType: 'none',
          top: 'white',
          baseType: 'oxford',
          hasBelt: true,
          belt: 'black',
          bottoms: 'navy',
          bottomsType: 'wool-trousers',
          shoes: 'black',
          shoesType: 'loafers',
          patterns: {
            jacket: { type: 'herringbone', color: 'heather-gray' },
            top: { type: 'vertical-stripes', color: 'sky-blue' },
          },
        },
        breakdown: [
          {
            slot: 'Outer',
            garment: 'Blazer',
            pattern: 'herringbone',
            primaryColorId: 'charcoal',
            secondaryColorId: 'heather-gray',
            role: 'Micro scale — subtle weave',
          },
          {
            slot: 'Base',
            garment: 'Oxford Button-Down',
            pattern: 'vertical-stripes',
            primaryColorId: 'white',
            secondaryColorId: 'sky-blue',
            role: 'Medium scale — crisp lines',
          },
          {
            slot: 'Bottoms',
            garment: 'Wool Trousers',
            pattern: 'solid',
            primaryColorId: 'navy',
            role: 'Solid grounding anchor',
          },
        ],
      },
      {
        id: 'scale-plaid-microdot',
        label: 'DO: Bold Plaid + Micro-Dot',
        badge: 'Casual Scale DO',
        verdict: 'do',
        caption:
          'A wide Olive & Navy Plaid Overshirt pairs smoothly over a tiny White & Navy Micro-Dot Oxford—differing scales plus shared Navy keep it calm.',
        outfit: {
          hasJacket: true,
          jacket: 'olive',
          outerType: 'overshirt',
          hasMidLayer: false,
          midType: 'none',
          top: 'white',
          baseType: 'oxford',
          hasBelt: true,
          belt: 'chocolate',
          bottoms: 'charcoal',
          bottomsType: 'chinos',
          shoes: 'chocolate',
          shoesType: 'chelsea-boots',
          patterns: {
            jacket: { type: 'plaid', color: 'navy' },
            top: { type: 'micro-dot', color: 'navy' },
          },
        },
        breakdown: [
          {
            slot: 'Outer',
            garment: 'Overshirt',
            pattern: 'plaid',
            primaryColorId: 'olive',
            secondaryColorId: 'navy',
            role: 'Bold scale — wide plaid',
          },
          {
            slot: 'Base',
            garment: 'Oxford Button-Down',
            pattern: 'micro-dot',
            primaryColorId: 'white',
            secondaryColorId: 'navy',
            role: 'Micro scale — echoes Navy',
          },
          {
            slot: 'Bottoms',
            garment: 'Chinos',
            pattern: 'solid',
            primaryColorId: 'charcoal',
            role: 'Quiet solid contrast',
          },
        ],
      },
      {
        id: 'scale-clash-dont',
        label: 'DON’T: Bold + Bold Clash',
        badge: 'Competing Scale DON’T',
        verdict: 'dont',
        caption:
          'Stacking a bold Plaid Overshirt over bold Horizontal Stripes (plus patterned trousers) creates competing rhythms with nowhere for the eye to rest.',
        outfit: {
          hasJacket: true,
          jacket: 'burgundy',
          outerType: 'overshirt',
          hasMidLayer: true,
          midLayer: 'cream',
          midType: 'crewneck',
          top: 'white',
          baseType: 'tshirt',
          hasBelt: true,
          belt: 'chocolate',
          bottoms: 'navy',
          bottomsType: 'chinos',
          shoes: 'chocolate',
          shoesType: 'sneakers',
          patterns: {
            jacket: { type: 'plaid', color: 'navy' },
            midLayer: { type: 'horizontal-stripes', color: 'navy' },
            bottoms: { type: 'plaid', color: 'charcoal' },
          },
        },
        breakdown: [
          {
            slot: 'Outer',
            garment: 'Overshirt',
            pattern: 'plaid',
            primaryColorId: 'burgundy',
            secondaryColorId: 'navy',
            role: 'Bold pattern #1',
          },
          {
            slot: 'Mid',
            garment: 'Crewneck Sweater',
            pattern: 'horizontal-stripes',
            primaryColorId: 'cream',
            secondaryColorId: 'navy',
            role: 'Competing bold pattern #2',
          },
          {
            slot: 'Bottoms',
            garment: 'Chinos',
            pattern: 'plaid',
            primaryColorId: 'navy',
            secondaryColorId: 'charcoal',
            role: 'Overloaded 3rd pattern',
          },
        ],
      },
    ],
  },
  {
    id: 'color-bridging',
    number: '03',
    title: 'Color Bridging',
    subtitle: 'Match a solid jacket or pant to the secondary color inside a print.',
    summary:
      'Every pattern contains at least two colors—a base and a secondary stripe, check, or dot. Pull that exact secondary color onto a solid blazer, cardigan, or trouser and the whole outfit clicks together as if it were custom-styled.',
    keyTakeaways: [
      'Spot the minor stripe or overcheck color inside your shirt first.',
      'Repeat that hue on a solid outer layer, sweater, or pant for effortless cohesion.',
      'Even bold accents (like Burgundy or Olive) feel natural when bridged from a print.',
    ],
    examples: [
      {
        id: 'bridge-navy-stripe',
        label: 'Navy Blazer Bridges Stripe',
        badge: 'Color Bridge DO',
        verdict: 'do',
        caption:
          'The solid Navy Blazer pulls directly from the Navy stripes inside the White Oxford—making the whole upper half feel unified.',
        outfit: {
          hasJacket: true,
          jacket: 'navy',
          outerType: 'blazer',
          hasMidLayer: false,
          midType: 'none',
          top: 'white',
          baseType: 'oxford',
          hasBelt: true,
          belt: 'chocolate',
          bottoms: 'stone',
          bottomsType: 'chinos',
          shoes: 'chocolate',
          shoesType: 'loafers',
          patterns: {
            top: { type: 'vertical-stripes', color: 'navy' },
          },
        },
        bridgeHighlight: {
          patternSlotLabel: 'White & Navy Striped Oxford',
          solidSlotLabel: 'Solid Navy Blazer',
          bridgeColorId: 'navy',
        },
        breakdown: [
          {
            slot: 'Base',
            garment: 'Oxford Button-Down',
            pattern: 'vertical-stripes',
            primaryColorId: 'white',
            secondaryColorId: 'navy',
            role: 'Secondary stripe = Navy',
          },
          {
            slot: 'Outer',
            garment: 'Blazer',
            pattern: 'solid',
            primaryColorId: 'navy',
            role: 'Solid bridge repeats Navy',
          },
          {
            slot: 'Bottoms',
            garment: 'Chinos',
            pattern: 'solid',
            primaryColorId: 'stone',
            role: 'Crisp warm neutral support',
          },
        ],
      },
      {
        id: 'bridge-olive-plaid',
        label: 'Olive Pants Bridge Plaid',
        badge: 'Earth Bridge DO',
        verdict: 'do',
        caption:
          'Cream & Olive Plaid on the shirt hands off directly to solid Olive Chinos, while an Espresso Chelsea Boot finishes the warm palette.',
        outfit: {
          hasJacket: false,
          jacket: 'olive',
          outerType: 'none',
          hasMidLayer: false,
          midType: 'none',
          top: 'cream',
          baseType: 'oxford',
          hasBelt: true,
          belt: 'chocolate',
          bottoms: 'olive',
          bottomsType: 'chinos',
          shoes: 'chocolate',
          shoesType: 'chelsea-boots',
          patterns: {
            top: { type: 'plaid', color: 'olive' },
          },
        },
        bridgeHighlight: {
          patternSlotLabel: 'Cream & Olive Plaid Oxford',
          solidSlotLabel: 'Solid Olive Chinos',
          bridgeColorId: 'olive',
        },
        breakdown: [
          {
            slot: 'Base',
            garment: 'Oxford Button-Down',
            pattern: 'plaid',
            primaryColorId: 'cream',
            secondaryColorId: 'olive',
            role: 'Secondary check = Olive',
          },
          {
            slot: 'Bottoms',
            garment: 'Chinos',
            pattern: 'solid',
            primaryColorId: 'olive',
            role: 'Solid bridge repeats Olive',
          },
          {
            slot: 'Shoes',
            garment: 'Chelsea Boots',
            pattern: 'solid',
            primaryColorId: 'chocolate',
            role: 'Warm leather anchor',
          },
        ],
      },
      {
        id: 'bridge-burgundy-knit',
        label: 'Burgundy Knit Bridges Check',
        badge: 'Accent Bridge DO',
        verdict: 'do',
        caption:
          'Pulling Burgundy out of a White & Burgundy Gingham Oxford into a solid Burgundy Cardigan turns a statement color into quiet harmony.',
        outfit: {
          hasJacket: false,
          jacket: 'charcoal',
          outerType: 'none',
          hasMidLayer: true,
          midLayer: 'burgundy',
          midType: 'cardigan',
          top: 'white',
          baseType: 'oxford',
          hasBelt: true,
          belt: 'black',
          bottoms: 'charcoal',
          bottomsType: 'wool-trousers',
          shoes: 'black',
          shoesType: 'loafers',
          patterns: {
            top: { type: 'gingham', color: 'burgundy' },
          },
        },
        bridgeHighlight: {
          patternSlotLabel: 'White & Burgundy Gingham',
          solidSlotLabel: 'Solid Burgundy Cardigan',
          bridgeColorId: 'burgundy',
        },
        breakdown: [
          {
            slot: 'Base',
            garment: 'Oxford Button-Down',
            pattern: 'gingham',
            primaryColorId: 'white',
            secondaryColorId: 'burgundy',
            role: 'Secondary check = Burgundy',
          },
          {
            slot: 'Mid',
            garment: 'Cardigan',
            pattern: 'solid',
            primaryColorId: 'burgundy',
            role: 'Solid knit bridges Burgundy',
          },
          {
            slot: 'Bottoms',
            garment: 'Wool Trousers',
            pattern: 'solid',
            primaryColorId: 'charcoal',
            role: 'Cool neutral grounding',
          },
        ],
      },
    ],
  },
  {
    id: 'pattern-formality',
    number: '04',
    title: 'Pattern Formality',
    subtitle: 'Match print dressiness to your shoes and silhouettes.',
    summary:
      'Just like garments, patterns carry their own dress code. Large open weaves and bold contrasts (Flannel Plaid, Horizontal Stripes) skew casual, while tight low-contrast weaves and crisp vertical lines (Herringbone, Fine Stripes, Micro-Dot) elevate straight into tailored wear.',
    keyTakeaways: [
      'Casual end: Plaid Flannel & Horizontal Breton Stripes belong with Jeans, Chinos, Boots, and Sneakers.',
      'Smart-casual middle: Gingham & Micro-Dot flex effortlessly between Blazers and relaxed Chinos.',
      'Tailored end: Herringbone & fine Vertical Stripes pair cleanly with Wool Trousers, Loafers, and Dress Shoes.',
    ],
    showFormalitySpectrum: true,
    examples: [
      {
        id: 'formality-tailored',
        label: 'Tailored: Herringbone + Stripes',
        badge: 'Formal DO',
        verdict: 'do',
        caption:
          'Charcoal Herringbone wool suiting over a crisp Vertical-Striped Oxford and Black Dress Shoes aligns every pattern in a tailored register.',
        outfit: {
          hasJacket: true,
          jacket: 'charcoal',
          outerType: 'blazer',
          hasMidLayer: false,
          midType: 'none',
          top: 'white',
          baseType: 'oxford',
          hasBelt: true,
          belt: 'black',
          bottoms: 'charcoal',
          bottomsType: 'wool-trousers',
          shoes: 'black',
          shoesType: 'dress-shoes',
          patterns: {
            jacket: { type: 'herringbone', color: 'heather-gray' },
            top: { type: 'vertical-stripes', color: 'slate-blue' },
          },
        },
        breakdown: [
          {
            slot: 'Outer',
            garment: 'Blazer',
            pattern: 'herringbone',
            primaryColorId: 'charcoal',
            secondaryColorId: 'heather-gray',
            role: 'Tailored wool weave (4.2/5)',
          },
          {
            slot: 'Base',
            garment: 'Oxford Button-Down',
            pattern: 'vertical-stripes',
            primaryColorId: 'white',
            secondaryColorId: 'slate-blue',
            role: 'Crisp dress stripe (3.8/5)',
          },
          {
            slot: 'Shoes',
            garment: 'Dress Shoes',
            pattern: 'solid',
            primaryColorId: 'black',
            role: 'Matches formal register',
          },
        ],
      },
      {
        id: 'formality-casual',
        label: 'Casual: Flannel Plaid + Denim',
        badge: 'Casual DO',
        verdict: 'do',
        caption:
          'Brushed Burgundy & Navy Plaid feels completely at home paired with Indigo Jeans and rugged Espresso Chelsea Boots.',
        outfit: {
          hasJacket: true,
          jacket: 'burgundy',
          outerType: 'overshirt',
          hasMidLayer: false,
          midType: 'none',
          top: 'cream',
          baseType: 'henley',
          hasBelt: true,
          belt: 'chocolate',
          bottoms: 'indigo-denim',
          bottomsType: 'jeans',
          shoes: 'chocolate',
          shoesType: 'chelsea-boots',
          patterns: {
            jacket: { type: 'plaid', color: 'navy' },
          },
        },
        breakdown: [
          {
            slot: 'Outer',
            garment: 'Overshirt',
            pattern: 'plaid',
            primaryColorId: 'burgundy',
            secondaryColorId: 'navy',
            role: 'Casual flannel heritage (1.8/5)',
          },
          {
            slot: 'Bottoms',
            garment: 'Jeans',
            pattern: 'solid',
            primaryColorId: 'indigo-denim',
            role: 'Matches rugged casual tone',
          },
          {
            slot: 'Shoes',
            garment: 'Chelsea Boots',
            pattern: 'solid',
            primaryColorId: 'chocolate',
            role: 'Sturdy smart-rugged finish',
          },
        ],
      },
      {
        id: 'formality-clash-dont',
        label: 'DON’T: Flannel Plaid + Suiting',
        badge: 'Formality Clash DON’T',
        verdict: 'dont',
        caption:
          'A bold casual Flannel Plaid clashes with pleated Wool Trousers, a formal Blazer, and polished Black Dress Shoes.',
        outfit: {
          hasJacket: true,
          jacket: 'navy',
          outerType: 'blazer',
          hasMidLayer: false,
          midType: 'none',
          top: 'burgundy',
          baseType: 'oxford',
          hasBelt: true,
          belt: 'black',
          bottoms: 'charcoal',
          bottomsType: 'wool-trousers',
          shoes: 'black',
          shoesType: 'dress-shoes',
          patterns: {
            top: { type: 'plaid', color: 'cream' },
          },
        },
        breakdown: [
          {
            slot: 'Base',
            garment: 'Oxford Button-Down',
            pattern: 'plaid',
            primaryColorId: 'burgundy',
            secondaryColorId: 'cream',
            role: 'Casual lumberjack check (1.8/5)',
          },
          {
            slot: 'Outer',
            garment: 'Blazer',
            pattern: 'solid',
            primaryColorId: 'navy',
            role: 'Formal tailored coat (4.5/5)',
          },
          {
            slot: 'Shoes',
            garment: 'Dress Shoes',
            pattern: 'solid',
            primaryColorId: 'black',
            role: 'Formal cap-toe oxford (4.8/5)',
          },
        ],
      },
    ],
  },
];

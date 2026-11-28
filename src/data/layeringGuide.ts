import { OutfitState } from './colors';

export interface LayeringExample {
  id: string;
  label: string;
  badge: string;
  verdict: 'do' | 'dont';
  caption: string;
  outfit: OutfitState;
  layerBreakdown: {
    tier: 'Outer' | 'Mid' | 'Base' | 'Bottoms' | 'Shoes';
    garment: string;
    role: string;
    colorId: string;
  }[];
}

export interface LayeringModule {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  summary: string;
  visualRuleChips: string[];
  examples: LayeringExample[];
}

export const LAYERING_MODULES: LayeringModule[] = [
  {
    id: 'value-contrast',
    number: '01',
    title: 'Value Contrast in Layers',
    subtitle: 'Light-to-Dark vs. Dark-to-Light framing creates instant depth.',
    summary:
      'Great layering isn’t just about stacking warm fabrics—it relies on stepping brightness from inside out. A bright Base Top peeking beneath a darker Mid or Outer layer frames your face cleanly, while reversing Dark-to-Light under a camel or stone coat creates sharp editorial tension.',
    visualRuleChips: [
      'Light-to-Dark: Bright shirt frames face, dark outerwear defines silhouette',
      'Dark-to-Light: Dark core elongates height beneath a light wool coat',
      'Avoid stacking 3 identical mid-dark shades that blur into one block',
    ],
    examples: [
      {
        id: 'vc-light-to-dark',
        label: 'Light → Mid → Dark (Classic)',
        badge: 'Face-Framing DO',
        verdict: 'do',
        caption:
          'A Pure White Oxford collar brightens the neckline, Heather Gray bridges the mid-tone, and a deep Navy Overcoat frames the entire silhouette.',
        outfit: {
          hasJacket: true,
          jacket: 'navy',
          outerType: 'overcoat',
          hasMidLayer: true,
          midLayer: 'heather-gray',
          midType: 'crewneck',
          top: 'white',
          baseType: 'oxford',
          hasBelt: true,
          belt: 'black',
          bottoms: 'charcoal',
          bottomsType: 'wool-trousers',
          shoes: 'black',
          shoesType: 'chelsea-boots',
        },
        layerBreakdown: [
          { tier: 'Base', garment: 'Oxford Button-Down', role: 'Lightest (97) — frames face', colorId: 'white' },
          { tier: 'Mid', garment: 'Crewneck Sweater', role: 'Mid Value (66) — soft bridge', colorId: 'heather-gray' },
          { tier: 'Outer', garment: 'Overcoat', role: 'Darkest (20) — structured frame', colorId: 'navy' },
          { tier: 'Bottoms', garment: 'Wool Trousers', role: 'Cool neutral anchor', colorId: 'charcoal' },
          { tier: 'Shoes', garment: 'Chelsea Boots', role: 'Matches black belt cleanly', colorId: 'black' },
        ],
      },
      {
        id: 'vc-dark-to-light',
        label: 'Dark → Mid → Light (Editorial)',
        badge: 'Reversal DO',
        verdict: 'do',
        caption:
          'Flipping the gradient puts a sleek dark column (Black Tee + Charcoal Cardigan + Black Wool Trousers) inside a luminous Camel Overcoat.',
        outfit: {
          hasJacket: true,
          jacket: 'camel',
          outerType: 'overcoat',
          hasMidLayer: true,
          midLayer: 'charcoal',
          midType: 'cardigan',
          top: 'black',
          baseType: 'tshirt',
          hasBelt: true,
          belt: 'black',
          bottoms: 'black',
          bottomsType: 'wool-trousers',
          shoes: 'black',
          shoesType: 'loafers',
        },
        layerBreakdown: [
          { tier: 'Base', garment: 'T-Shirt', role: 'Darkest core (11)', colorId: 'black' },
          { tier: 'Mid', garment: 'Cardigan', role: 'Step lighter (26) — texture', colorId: 'charcoal' },
          { tier: 'Outer', garment: 'Overcoat', role: 'Warm light outer frame (56)', colorId: 'camel' },
          { tier: 'Bottoms', garment: 'Wool Trousers', role: 'Unbroken dark vertical line', colorId: 'black' },
          { tier: 'Shoes', garment: 'Loafers', role: 'Sleek monochrome finish', colorId: 'black' },
        ],
      },
      {
        id: 'vc-flat-dont',
        label: 'Flat Identical Stack (Off)',
        badge: 'Flat DON’T',
        verdict: 'dont',
        caption:
          'Olive on Olive beneath Charcoal hides the neckline separation—every layer collapses into one flat mid-dark block.',
        outfit: {
          hasJacket: true,
          jacket: 'charcoal',
          outerType: 'overshirt',
          hasMidLayer: true,
          midLayer: 'olive',
          midType: 'crewneck',
          top: 'olive',
          baseType: 'tshirt',
          hasBelt: true,
          belt: 'black',
          bottoms: 'olive',
          bottomsType: 'chinos',
          shoes: 'black',
          shoesType: 'sneakers',
        },
        layerBreakdown: [
          { tier: 'Base', garment: 'T-Shirt', role: 'Blends directly into mid layer', colorId: 'olive' },
          { tier: 'Mid', garment: 'Crewneck Sweater', role: 'Matches pants like a uniform', colorId: 'olive' },
          { tier: 'Outer', garment: 'Overshirt', role: 'Close dark value, low contrast', colorId: 'charcoal' },
        ],
      },
    ],
  },
  {
    id: 'three-layer-formula',
    number: '02',
    title: 'The 3-Layer Formula',
    subtitle: 'Base (thin) → Mid (texture/insulation) → Outer (structure).',
    summary:
      'Every well-proportioned layered outfit builds from lightest fabric closest to the skin to heaviest structure on the outside. Thin breathable bases drape smoothly under textured knits, which sit cleanly inside structured jackets without bunching.',
    visualRuleChips: [
      'Layer 1 — Base: Thin cotton tee, oxford, or polo close to the body',
      'Layer 2 — Mid: Knit crewneck, cardigan, or quarter-zip adds visual texture',
      'Layer 3 — Outer: Blazer, overshirt, bomber, or overcoat locks in structure',
    ],
    examples: [
      {
        id: '3l-smart-casual',
        label: 'Tailored Smart Casual',
        badge: '3-Layer Classic',
        verdict: 'do',
        caption:
          'Crisp White Oxford (thin base) → Oatmeal Cardigan (warm V-neck texture) → Navy Blazer (tailored shoulder structure).',
        outfit: {
          hasJacket: true,
          jacket: 'navy',
          outerType: 'blazer',
          hasMidLayer: true,
          midLayer: 'oatmeal',
          midType: 'cardigan',
          top: 'white',
          baseType: 'oxford',
          hasBelt: true,
          belt: 'chocolate',
          bottoms: 'stone',
          bottomsType: 'chinos',
          shoes: 'chocolate',
          shoesType: 'loafers',
        },
        layerBreakdown: [
          { tier: 'Base', garment: 'Oxford Button-Down', role: 'Thin breathable cotton base', colorId: 'white' },
          { tier: 'Mid', garment: 'Cardigan', role: 'Soft V-neck knit insulation', colorId: 'oatmeal' },
          { tier: 'Outer', garment: 'Blazer', role: 'Structured notched-lapel frame', colorId: 'navy' },
          { tier: 'Bottoms', garment: 'Chinos', role: 'Clean smart-casual bridge', colorId: 'stone' },
          { tier: 'Shoes', garment: 'Loafers', role: 'Coordinated Espresso leather', colorId: 'chocolate' },
        ],
      },
      {
        id: '3l-workwear',
        label: 'Heritage Workwear Stack',
        badge: 'Rugged 3-Layer',
        verdict: 'do',
        caption:
          'Cream T-Shirt (breathable base) → Burgundy Crewneck (rich knit accent) → Olive Overshirt (structured canvas outer).',
        outfit: {
          hasJacket: true,
          jacket: 'olive',
          outerType: 'overshirt',
          hasMidLayer: true,
          midLayer: 'burgundy',
          midType: 'crewneck',
          top: 'cream',
          baseType: 'tshirt',
          hasBelt: true,
          belt: 'chocolate',
          bottoms: 'indigo-denim',
          bottomsType: 'jeans',
          shoes: 'chocolate',
          shoesType: 'chelsea-boots',
        },
        layerBreakdown: [
          { tier: 'Base', garment: 'T-Shirt', role: 'Light neck peek (Cream)', colorId: 'cream' },
          { tier: 'Mid', garment: 'Crewneck Sweater', role: 'Warm wool texture & wine accent', colorId: 'burgundy' },
          { tier: 'Outer', garment: 'Overshirt', role: 'Structured Olive utility layer', colorId: 'olive' },
          { tier: 'Bottoms', garment: 'Jeans', role: 'Raw Indigo anchor', colorId: 'indigo-denim' },
          { tier: 'Shoes', garment: 'Chelsea Boots', role: 'Rugged Espresso finish', colorId: 'chocolate' },
        ],
      },
      {
        id: '3l-weekend',
        label: 'Modern Street Minimal',
        badge: 'Casual 3-Layer',
        verdict: 'do',
        caption:
          'White T-Shirt → Heather Gray Quarter-Zip → Charcoal Bomber keeps everything relaxed, sleek, and monochrome.',
        outfit: {
          hasJacket: true,
          jacket: 'charcoal',
          outerType: 'bomber',
          hasMidLayer: true,
          midLayer: 'heather-gray',
          midType: 'quarter-zip',
          top: 'white',
          baseType: 'tshirt',
          hasBelt: true,
          belt: 'black',
          bottoms: 'black',
          bottomsType: 'jeans',
          shoes: 'white',
          shoesType: 'sneakers',
        },
        layerBreakdown: [
          { tier: 'Base', garment: 'T-Shirt', role: 'Crisp white inner V highlight', colorId: 'white' },
          { tier: 'Mid', garment: 'Quarter-Zip', role: 'Mid-gray standing collar depth', colorId: 'heather-gray' },
          { tier: 'Outer', garment: 'Bomber Jacket', role: 'Cropped structured outer shell', colorId: 'charcoal' },
          { tier: 'Bottoms', garment: 'Jeans', role: 'Dark grounding anchor', colorId: 'black' },
          { tier: 'Shoes', garment: 'Minimalist Sneakers', role: 'Echoes White tee cleanly', colorId: 'white' },
        ],
      },
    ],
  },
  {
    id: 'collar-neckline',
    number: '03',
    title: 'Collar & Neckline Pairing',
    subtitle: 'Visual dos and don’ts around the collar where eyes focus first.',
    summary:
      'Necklines are the focal point of any upper body. Pair structured collars with smooth outer frames—and never stack competing button plackets or chunky zippers right on top of each other.',
    visualRuleChips: [
      'DO: Crisp Oxford collar points tucked cleanly inside a Crewneck Sweater',
      'DO: Soft knit Polo collar framed by structured Blazer lapels',
      'DO: Clean Crewneck T-Shirt beneath an open Overshirt or Denim Jacket',
      'DON’T: Competing plackets (Henley or Polo stuffed under a Quarter-Zip)',
    ],
    examples: [
      {
        id: 'cn-oxford-crew',
        label: 'DO: Oxford + Crewneck',
        badge: 'Clean Framing DO',
        verdict: 'do',
        caption:
          'Chambray Blue Oxford collar tips sit neatly inside a deep Navy Crewneck—adding crisp contrast without collar bulk.',
        outfit: {
          hasJacket: false,
          jacket: 'navy',
          outerType: 'none',
          hasMidLayer: true,
          midLayer: 'navy',
          midType: 'crewneck',
          top: 'sky-blue',
          baseType: 'oxford',
          hasBelt: true,
          belt: 'chocolate',
          bottoms: 'khaki',
          bottomsType: 'chinos',
          shoes: 'chocolate',
          shoesType: 'loafers',
        },
        layerBreakdown: [
          { tier: 'Base', garment: 'Oxford Button-Down', role: 'Buttoned collar tips frame neck', colorId: 'sky-blue' },
          { tier: 'Mid', garment: 'Crewneck Sweater', role: 'Ribbed neck holds collar in place', colorId: 'navy' },
          { tier: 'Bottoms', garment: 'Chinos', role: 'Warm Khaki balance', colorId: 'khaki' },
          { tier: 'Shoes', garment: 'Loafers', role: 'Smart-casual leather match', colorId: 'chocolate' },
        ],
      },
      {
        id: 'cn-polo-blazer',
        label: 'DO: Polo + Blazer',
        badge: 'Smart-Casual DO',
        verdict: 'do',
        caption:
          'A Cream knit Polo softens a Charcoal Blazer—giving you a real collar to balance the notched lapels without needing a formal tie.',
        outfit: {
          hasJacket: true,
          jacket: 'charcoal',
          outerType: 'blazer',
          hasMidLayer: false,
          midType: 'none',
          top: 'cream',
          baseType: 'polo',
          hasBelt: true,
          belt: 'black',
          bottoms: 'charcoal',
          bottomsType: 'wool-trousers',
          shoes: 'black',
          shoesType: 'loafers',
        },
        layerBreakdown: [
          { tier: 'Base', garment: 'Polo', role: 'Soft collar complements lapels', colorId: 'cream' },
          { tier: 'Outer', garment: 'Blazer', role: 'Notched lapels frame chest cleanly', colorId: 'charcoal' },
          { tier: 'Bottoms', garment: 'Wool Trousers', role: 'Tailored monochrome continuity', colorId: 'charcoal' },
          { tier: 'Shoes', garment: 'Loafers', role: 'Relaxed tailoring polish', colorId: 'black' },
        ],
      },
      {
        id: 'cn-tee-overshirt',
        label: 'DO: T-Shirt + Overshirt',
        badge: 'Effortless DO',
        verdict: 'do',
        caption:
          'A clean White crewneck T-Shirt creates zero neckline friction beneath a collared Forest Green Overshirt.',
        outfit: {
          hasJacket: true,
          jacket: 'forest-green',
          outerType: 'overshirt',
          hasMidLayer: false,
          midType: 'none',
          top: 'white',
          baseType: 'tshirt',
          hasBelt: true,
          belt: 'chocolate',
          bottoms: 'indigo-denim',
          bottomsType: 'jeans',
          shoes: 'white',
          shoesType: 'sneakers',
        },
        layerBreakdown: [
          { tier: 'Base', garment: 'T-Shirt', role: 'Zero collar competition', colorId: 'white' },
          { tier: 'Outer', garment: 'Overshirt', role: 'Single clean shirt collar on top', colorId: 'forest-green' },
          { tier: 'Bottoms', garment: 'Jeans', role: 'Indigo denim anchor', colorId: 'indigo-denim' },
          { tier: 'Shoes', garment: 'Minimalist Sneakers', role: 'Crisp White visual repeat', colorId: 'white' },
        ],
      },
      {
        id: 'cn-clutter-dont',
        label: 'DON’T: Henley + 1/4-Zip + Blazer',
        badge: 'Collar Clutter DON’T',
        verdict: 'dont',
        caption:
          'A 3-button rugged Henley placket fighting a Quarter-Zip funnel collar inside a structured Blazer creates both neckline bulk and formality friction.',
        outfit: {
          hasJacket: true,
          jacket: 'navy',
          outerType: 'blazer',
          hasMidLayer: true,
          midLayer: 'slate-blue',
          midType: 'quarter-zip',
          top: 'cream',
          baseType: 'henley',
          hasBelt: true,
          belt: 'chocolate',
          bottoms: 'khaki',
          bottomsType: 'shorts',
          shoes: 'chocolate',
          shoesType: 'dress-shoes',
        },
        layerBreakdown: [
          { tier: 'Base', garment: 'Henley', role: '3-button placket clashes with zip', colorId: 'cream' },
          { tier: 'Mid', garment: 'Quarter-Zip', role: 'Competing funnel collar & zipper', colorId: 'slate-blue' },
          { tier: 'Outer', garment: 'Blazer', role: 'Formal lapels clash with rugged base', colorId: 'navy' },
          { tier: 'Bottoms', garment: 'Shorts', role: 'Jarring seasonal/formality clash', colorId: 'khaki' },
        ],
      },
    ],
  },
  {
    id: 'color-balance-layers',
    number: '04',
    title: 'Color Balance in Layers',
    subtitle: 'Anchor at least two layers in neutrals; save one for color.',
    summary:
      'More garments create more opportunities for color noise. The cleanest layered outfits obey a strict 2-to-1 ratio: keep at least two of your upper layers in quiet neutrals (White, Cream, Charcoal, Navy, Camel, Stone) and let just one piece carry the accent color.',
    visualRuleChips: [
      '2 Neutrals + 1 Statement Layer keeps 3-piece stacks effortlessly sharp',
      'Statement Mid Layer (e.g., Burgundy Knit) lets neutral outerwear frame the color',
      'Statement Outer Layer (e.g., Terracotta Overshirt) shines over Cream & Oatmeal',
    ],
    examples: [
      {
        id: 'cb-statement-mid',
        label: 'Statement Mid Layer',
        badge: '2 Neutrals + 1 Accent',
        verdict: 'do',
        caption:
          'White Oxford (Neutral) and Charcoal Overcoat (Neutral) act like a gallery frame around a single rich Burgundy Crewneck.',
        outfit: {
          hasJacket: true,
          jacket: 'charcoal',
          outerType: 'overcoat',
          hasMidLayer: true,
          midLayer: 'burgundy',
          midType: 'crewneck',
          top: 'white',
          baseType: 'oxford',
          hasBelt: true,
          belt: 'black',
          bottoms: 'charcoal',
          bottomsType: 'wool-trousers',
          shoes: 'black',
          shoesType: 'chelsea-boots',
        },
        layerBreakdown: [
          { tier: 'Base', garment: 'Oxford Button-Down', role: 'Neutral Layer #1 (White)', colorId: 'white' },
          { tier: 'Mid', garment: 'Crewneck Sweater', role: 'Single Statement Accent (Burgundy)', colorId: 'burgundy' },
          { tier: 'Outer', garment: 'Overcoat', role: 'Neutral Layer #2 (Charcoal)', colorId: 'charcoal' },
          { tier: 'Bottoms', garment: 'Wool Trousers', role: 'Repeats Charcoal cleanly', colorId: 'charcoal' },
        ],
      },
      {
        id: 'cb-statement-outer',
        label: 'Statement Outer Layer',
        badge: 'Warm Accent Frame',
        verdict: 'do',
        caption:
          'Stacking warm neutral Cream and Oatmeal inside lets a Terracotta Overshirt deliver rich color without overwhelming the eye.',
        outfit: {
          hasJacket: true,
          jacket: 'terracotta',
          outerType: 'overshirt',
          hasMidLayer: true,
          midLayer: 'oatmeal',
          midType: 'cardigan',
          top: 'cream',
          baseType: 'tshirt',
          hasBelt: true,
          belt: 'chocolate',
          bottoms: 'indigo-denim',
          bottomsType: 'jeans',
          shoes: 'chocolate',
          shoesType: 'chelsea-boots',
        },
        layerBreakdown: [
          { tier: 'Base', garment: 'T-Shirt', role: 'Neutral Layer #1 (Cream)', colorId: 'cream' },
          { tier: 'Mid', garment: 'Cardigan', role: 'Neutral Layer #2 (Oatmeal)', colorId: 'oatmeal' },
          { tier: 'Outer', garment: 'Overshirt', role: 'Single Statement Accent (Terracotta)', colorId: 'terracotta' },
          { tier: 'Bottoms', garment: 'Jeans', role: 'Complementary cool Indigo anchor', colorId: 'indigo-denim' },
        ],
      },
      {
        id: 'cb-overload-dont',
        label: '3 Statement Layers (Off)',
        badge: 'Too Busy DON’T',
        verdict: 'dont',
        caption:
          'Mustard Polo + Forest Cardigan + Terracotta Bomber puts three separate accents on top of each other—leaving zero neutral rest.',
        outfit: {
          hasJacket: true,
          jacket: 'terracotta',
          outerType: 'bomber',
          hasMidLayer: true,
          midLayer: 'forest-green',
          midType: 'cardigan',
          top: 'mustard',
          baseType: 'polo',
          hasBelt: true,
          belt: 'cognac',
          bottoms: 'indigo-denim',
          bottomsType: 'jeans',
          shoes: 'cognac',
          shoesType: 'loafers',
        },
        layerBreakdown: [
          { tier: 'Base', garment: 'Polo', role: 'Competing Accent #1 (Mustard)', colorId: 'mustard' },
          { tier: 'Mid', garment: 'Cardigan', role: 'Competing Accent #2 (Forest)', colorId: 'forest-green' },
          { tier: 'Outer', garment: 'Bomber Jacket', role: 'Competing Accent #3 (Terracotta)', colorId: 'terracotta' },
        ],
      },
    ],
  },
];

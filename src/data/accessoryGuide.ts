import { OutfitState } from './colors';

export interface AccessoryGuideExample {
  id: string;
  label: string;
  badge: string;
  verdict: 'do' | 'dont';
  caption: string;
  outfit: OutfitState;
  specs: {
    slot: string;
    detail: string;
    colorId: string;
    note: string;
  }[];
}

export interface AccessoryGuideCard {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  summary: string;
  keyTakeaways: string[];
  examples: AccessoryGuideExample[];
}

export const ACCESSORY_GUIDE_CARDS: AccessoryGuideCard[] = [
  {
    id: 'match-leathers',
    number: '01',
    title: 'Match Your Leathers',
    subtitle: 'Align leather shoes, belts, and watch straps in one color family.',
    summary:
      'Whenever you wear leather dress shoes, loafers, or boots, keep your leather belt and leather watch strap in the same tone family—Black with Black, or warm Dark Brown / Cognac together. With casual sneakers or braided belts, the rule relaxes cleanly.',
    keyTakeaways: [
      'Dress & Smart Casual: Dark Brown shoes + Dark Brown belt + Dark Brown leather watch strap feels effortless and sharp.',
      'Never pair stark Black leather shoes with a warm Brown/Cognac belt (or vice versa).',
      'Casual exception: Minimalist white sneakers and woven braided belts break free of strict leather matching.',
    ],
    examples: [
      {
        id: 'leather-aligned',
        label: 'DO: Full Dark Brown Alignment',
        badge: 'Leather Harmony DO',
        verdict: 'do',
        caption:
          'Espresso Loafers, Dark Brown Dress Belt, and Dark Brown Leather Watch create clean continuity from wrist to waist to floor.',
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
          accessories: {
            beltStyle: 'dress-leather',
            beltMetal: 'gold',
            hardwareFinish: 'gold',
            watch: { type: 'leather-strap', strapColor: 'chocolate', metal: 'gold' },
          },
        },
        specs: [
          { slot: 'Shoes', detail: 'Espresso Loafers', colorId: 'chocolate', note: 'Warm Dark Brown leather' },
          { slot: 'Belt', detail: 'Dark Brown Dress Belt', colorId: 'chocolate', note: 'Matches shoe family' },
          { slot: 'Watch', detail: 'Dark Brown Leather Strap', colorId: 'chocolate', note: 'Completes wrist-to-shoe line' },
        ],
      },
      {
        id: 'leather-relaxed',
        label: 'Relaxed: Sneakers + Braided',
        badge: 'Casual Exception',
        verdict: 'do',
        caption:
          'White Minimalist Sneakers, an Olive Braided Belt, and a Field Watch relax the leather rule completely for weekend wear.',
        outfit: {
          hasJacket: true,
          jacket: 'olive',
          outerType: 'overshirt',
          hasMidLayer: false,
          midType: 'none',
          top: 'cream',
          baseType: 'tshirt',
          hasBelt: true,
          belt: 'olive',
          bottoms: 'indigo-denim',
          bottomsType: 'jeans',
          shoes: 'white',
          shoesType: 'sneakers',
          accessories: {
            beltStyle: 'braided',
            beltMetal: 'silver',
            hardwareFinish: 'silver',
            watch: { type: 'field-canvas', strapColor: 'olive', metal: 'silver' },
          },
        },
        specs: [
          { slot: 'Shoes', detail: 'White Sneakers', colorId: 'white', note: 'Non-leather casual lift' },
          { slot: 'Belt', detail: 'Olive Braided Belt', colorId: 'olive', note: 'Woven texture relaxes rule' },
          { slot: 'Watch', detail: 'Olive Canvas Field Watch', colorId: 'olive', note: 'Echoes overshirt & belt' },
        ],
      },
      {
        id: 'leather-clash-dont',
        label: 'DON’T: Black Belt + Cognac Shoes',
        badge: 'Leather Clash DON’T',
        verdict: 'dont',
        caption:
          'A Black leather belt and Black watch strap clash visibly against warm Cognac loafers—breaking visual flow.',
        outfit: {
          hasJacket: true,
          jacket: 'navy',
          outerType: 'blazer',
          hasMidLayer: false,
          midType: 'none',
          top: 'white',
          baseType: 'oxford',
          hasBelt: true,
          belt: 'black',
          bottoms: 'stone',
          bottomsType: 'chinos',
          shoes: 'cognac',
          shoesType: 'loafers',
          accessories: {
            beltStyle: 'dress-leather',
            beltMetal: 'silver',
            hardwareFinish: 'silver',
            watch: { type: 'leather-strap', strapColor: 'black', metal: 'silver' },
          },
        },
        specs: [
          { slot: 'Shoes', detail: 'Cognac Loafers', colorId: 'cognac', note: 'Warm tan leather' },
          { slot: 'Belt', detail: 'Black Dress Belt', colorId: 'black', note: 'Clashes with warm shoes' },
          { slot: 'Watch', detail: 'Black Leather Strap', colorId: 'black', note: 'Conflicts with Cognac footwear' },
        ],
      },
    ],
  },
  {
    id: 'match-metals',
    number: '02',
    title: 'Match Your Metals',
    subtitle: 'Keep watch cases, bracelets, and belt buckles cohesive.',
    summary:
      'Small metallic details register subconsciously. Matching Silver/Steel watch hardware with a Silver belt buckle (or warm Gold/Brass with Gold/Brass) makes even simple outfits look considered. Cool neutrals pair naturally with Silver; warm earth tones glow with Gold.',
    keyTakeaways: [
      'Silver / Steel pairs cleanly with Black, Charcoal, Navy, Slate, and crisp White.',
      'Gold / Brass brings warmth out of Dark Brown, Cognac, Camel, Olive, and Cream.',
      'Avoid accidentally mixing a bright Silver watch beside a Gold belt buckle in tailored wear.',
    ],
    examples: [
      {
        id: 'metal-silver',
        label: 'DO: Crisp Silver / Steel',
        badge: 'Silver Cohesion DO',
        verdict: 'do',
        caption:
          'A Silver steel-bracelet watch and matching Silver buckle anchor cool Charcoal tailoring and Black leather seamlessly.',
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
          accessories: {
            beltStyle: 'dress-leather',
            beltMetal: 'silver',
            hardwareFinish: 'silver',
            watch: { type: 'metal-bracelet', strapColor: 'charcoal', metal: 'silver' },
          },
        },
        specs: [
          { slot: 'Watch', detail: 'Steel Metal Bracelet', colorId: 'heather-gray', note: 'Cool Silver/Steel finish' },
          { slot: 'Belt', detail: 'Black Belt · Silver Buckle', colorId: 'black', note: 'Exact metal match' },
          { slot: 'Palette', detail: 'Charcoal + White + Black', colorId: 'charcoal', note: 'Cool monochrome harmony' },
        ],
      },
      {
        id: 'metal-gold',
        label: 'DO: Warm Gold / Brass',
        badge: 'Gold Cohesion DO',
        verdict: 'do',
        caption:
          'Brushed Gold/Brass hardware across the watch case and Espresso belt buckle enhances warm Camel, Cream, and Navy.',
        outfit: {
          hasJacket: true,
          jacket: 'camel',
          outerType: 'overcoat',
          hasMidLayer: false,
          midType: 'none',
          top: 'cream',
          baseType: 'oxford',
          hasBelt: true,
          belt: 'chocolate',
          bottoms: 'navy',
          bottomsType: 'wool-trousers',
          shoes: 'chocolate',
          shoesType: 'loafers',
          accessories: {
            beltStyle: 'dress-leather',
            beltMetal: 'gold',
            hardwareFinish: 'gold',
            watch: { type: 'leather-strap', strapColor: 'chocolate', metal: 'gold' },
          },
        },
        specs: [
          { slot: 'Watch', detail: 'Gold Case · Espresso Strap', colorId: 'camel', note: 'Warm Gold/Brass finish' },
          { slot: 'Belt', detail: 'Espresso · Gold Buckle', colorId: 'chocolate', note: 'Matched metal & leather' },
          { slot: 'Outer', detail: 'Camel Overcoat', colorId: 'camel', note: 'Amplifies warm brass tones' },
        ],
      },
      {
        id: 'metal-mixed-dont',
        label: 'Caution: Silver Watch + Gold Buckle',
        badge: 'Mixed Metals',
        verdict: 'dont',
        caption:
          'Pairing a Silver steel watch with a Gold/Brass buckle creates subtle hardware friction—syncing both to one metal tightens the look.',
        outfit: {
          hasJacket: true,
          jacket: 'navy',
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
          accessories: {
            beltStyle: 'dress-leather',
            beltMetal: 'gold',
            hardwareFinish: 'silver',
            watch: { type: 'metal-bracelet', strapColor: 'charcoal', metal: 'silver' },
          },
        },
        specs: [
          { slot: 'Watch', detail: 'Silver Steel Bracelet', colorId: 'heather-gray', note: 'Cool Silver finish' },
          { slot: 'Belt', detail: 'Black Belt · Gold Buckle', colorId: 'camel', note: 'Clashing Gold hardware' },
          { slot: 'Fix', detail: 'Sync both to Silver', colorId: 'charcoal', note: 'One-click fix in Sandbox' },
        ],
      },
    ],
  },
  {
    id: 'tie-fundamentals',
    number: '03',
    title: 'Tie Fundamentals',
    subtitle: 'Darker than the shirt, matched formality, and clean pattern scale.',
    summary:
      'A tie frames your face—so keep it darker than your shirt (like Navy, Burgundy, or Forest over White or Chambray Blue). Choose silk ties for tailored dress codes and textured square-bottom Knit Ties for relaxed smart casual, and always wear ties over a collared button-down.',
    keyTakeaways: [
      'Darker-than-shirt rule: Dark tie over light shirt grounds the collar cleanly.',
      'Silk vs. Knit: Smooth Repp Silk ties elevate blazers & dress shoes; textured Knit Ties relax easily with chinos & cardigans.',
      'Never pair a tie with a T-Shirt, Polo, Henley, or Shorts.',
    ],
    examples: [
      {
        id: 'tie-knit-smart',
        label: 'DO: Textured Knit Tie',
        badge: 'Smart Casual DO',
        verdict: 'do',
        caption:
          'A deep Forest Green square-bottom Knit Tie over a Chambray Oxford and Navy Blazer bridges tailored polish with relaxed ease.',
        outfit: {
          hasJacket: true,
          jacket: 'navy',
          outerType: 'blazer',
          hasMidLayer: false,
          midType: 'none',
          top: 'sky-blue',
          baseType: 'oxford',
          hasBelt: true,
          belt: 'chocolate',
          bottoms: 'khaki',
          bottomsType: 'chinos',
          shoes: 'chocolate',
          shoesType: 'loafers',
          accessories: {
            neckwear: {
              type: 'knit-tie',
              color: 'forest-green',
              pattern: 'solid',
              patternColor: 'cream',
            },
            beltStyle: 'casual-leather',
            beltMetal: 'gold',
            hardwareFinish: 'gold',
            watch: { type: 'leather-strap', strapColor: 'chocolate', metal: 'gold' },
          },
        },
        specs: [
          { slot: 'Tie', detail: 'Forest Green Knit Tie', colorId: 'forest-green', note: 'Darker than Chambray shirt' },
          { slot: 'Shirt', detail: 'Chambray Oxford', colorId: 'sky-blue', note: 'Light collared foundation' },
          { slot: 'Bottoms', detail: 'Khaki Chinos', colorId: 'khaki', note: 'Matches relaxed knit texture' },
        ],
      },
      {
        id: 'tie-repp-striped-shirt',
        label: 'DO: Micro-Dot Tie + Striped Shirt',
        badge: 'Scale Rule DO',
        verdict: 'do',
        caption:
          'Pairing a fine Navy Micro-Dot silk necktie over a White & Sky-Blue Striped Oxford obeys both the darker-than-shirt and pattern scale rules.',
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
            top: { type: 'vertical-stripes', color: 'sky-blue' },
          },
          accessories: {
            neckwear: {
              type: 'necktie',
              color: 'navy',
              pattern: 'micro-dot',
              patternColor: 'white',
            },
            beltStyle: 'dress-leather',
            beltMetal: 'silver',
            hardwareFinish: 'silver',
            watch: { type: 'metal-bracelet', strapColor: 'charcoal', metal: 'silver' },
          },
        },
        specs: [
          { slot: 'Tie', detail: 'Navy Micro-Dot Silk Tie', colorId: 'navy', note: 'Micro scale, deep contrast' },
          { slot: 'Shirt', detail: 'White & Blue Striped Oxford', colorId: 'sky-blue', note: 'Medium vertical stripe' },
          { slot: 'Suiting', detail: 'Charcoal Blazer & Trousers', colorId: 'charcoal', note: 'Clean tailored frame' },
        ],
      },
      {
        id: 'tie-clash-dont',
        label: 'DON’T: Light Tie on Dark T-Shirt',
        badge: 'Tie Clash DON’T',
        verdict: 'dont',
        caption:
          'Wearing a light Cream silk necktie over a dark Charcoal T-Shirt breaks both collar formality and the darker-than-shirt contrast rule.',
        outfit: {
          hasJacket: true,
          jacket: 'navy',
          outerType: 'blazer',
          hasMidLayer: false,
          midType: 'none',
          top: 'charcoal',
          baseType: 'tshirt',
          hasBelt: true,
          belt: 'black',
          bottoms: 'charcoal',
          bottomsType: 'chinos',
          shoes: 'black',
          shoesType: 'loafers',
          accessories: {
            neckwear: {
              type: 'necktie',
              color: 'cream',
              pattern: 'solid',
              patternColor: 'navy',
            },
            beltStyle: 'dress-leather',
            beltMetal: 'silver',
            hardwareFinish: 'silver',
          },
        },
        specs: [
          { slot: 'Tie', detail: 'Cream Silk Tie (90)', colorId: 'cream', note: 'Lighter than Charcoal top (26)' },
          { slot: 'Base', detail: 'Charcoal T-Shirt', colorId: 'charcoal', note: 'Collarless tee clashes with tie' },
        ],
      },
    ],
  },
  {
    id: 'pocket-squares',
    number: '04',
    title: 'Pocket Squares',
    subtitle: 'Complement the outfit—never buy a matching tie-and-square set.',
    summary:
      'A pocket square should feel effortlessly chosen, not pre-packaged. Pull a secondary stripe or dot color from your tie, echo your shirt’s tone, or lean on timeless crisp White linen with a subtle contrast border.',
    keyTakeaways: [
      'Pull a minor secondary color from a patterned tie (e.g., Cream/White from a Burgundy & Cream repp tie).',
      'Crisp White linen (solid or subtly bordered) works with 100% of blazers and ties.',
      'Avoid exact matchy-matchy duplicates of your tie’s fabric, color, and pattern.',
    ],
    examples: [
      {
        id: 'ps-complement',
        label: 'DO: Echo Tie’s Secondary Color',
        badge: 'Complement DO',
        verdict: 'do',
        caption:
          'A crisp White pocket square with a Burgundy border subtly echoes the Burgundy Repp Tie without copying its solid navy stripe pattern.',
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
          bottoms: 'charcoal',
          bottomsType: 'wool-trousers',
          shoes: 'chocolate',
          shoesType: 'loafers',
          accessories: {
            neckwear: {
              type: 'necktie',
              color: 'burgundy',
              pattern: 'repp-stripes',
              patternColor: 'navy',
            },
            pocketSquare: {
              enabled: true,
              color: 'white',
              pattern: 'bordered',
              patternColor: 'burgundy',
            },
            beltStyle: 'dress-leather',
            beltMetal: 'gold',
            hardwareFinish: 'gold',
          },
        },
        specs: [
          { slot: 'Tie', detail: 'Burgundy & Navy Repp Tie', colorId: 'burgundy', note: 'Primary tailored focal point' },
          { slot: 'Square', detail: 'White · Burgundy Border', colorId: 'white', note: 'Echoes tie without copying' },
          { slot: 'Blazer', detail: 'Navy Blazer', colorId: 'navy', note: 'Bridges tie’s navy stripe' },
        ],
      },
      {
        id: 'ps-matchy-dont',
        label: 'DON’T: Exact Tie Duplicate',
        badge: 'Matchy-Matchy DON’T',
        verdict: 'dont',
        caption:
          'Duplicating the exact Burgundy solid fabric on both tie and pocket square looks overly rehearsed—swap the square to White or soft Chambray.',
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
          bottoms: 'charcoal',
          bottomsType: 'wool-trousers',
          shoes: 'chocolate',
          shoesType: 'loafers',
          accessories: {
            neckwear: {
              type: 'necktie',
              color: 'burgundy',
              pattern: 'solid',
              patternColor: 'navy',
            },
            pocketSquare: {
              enabled: true,
              color: 'burgundy',
              pattern: 'solid',
              patternColor: 'white',
            },
            beltStyle: 'dress-leather',
            beltMetal: 'gold',
            hardwareFinish: 'gold',
          },
        },
        specs: [
          { slot: 'Tie', detail: 'Solid Burgundy Tie', colorId: 'burgundy', note: 'Exact same color & pattern' },
          { slot: 'Square', detail: 'Solid Burgundy Square', colorId: 'burgundy', note: 'Looks like a boxed set' },
        ],
      },
    ],
  },
  {
    id: 'ten-percent-pop',
    number: '05',
    title: 'The 10% Pop',
    subtitle: 'Use ties, scarves, and pocket squares to add color to neutral outfits.',
    summary:
      'One of the easiest ways to wear richer colors like Burgundy, Terracotta, Forest Green, or Mustard is keeping every major garment neutral (Navy, Charcoal, Cream, White, Indigo) and letting a tie or scarf act as your exact 10% accent.',
    keyTakeaways: [
      '90% Neutral Canvas (Blazer, Shirt, Trousers, Shoes) + 10% Accessory Pop = instant polish.',
      'In cool weather, a Terracotta or Burgundy scarf instantly warms up a Charcoal or Navy overcoat.',
      'Accessories are low-commitment—swap one tie or scarf to transform the entire mood of a neutral uniform.',
    ],
    examples: [
      {
        id: 'pop-scarf',
        label: 'Terracotta Scarf over Neutrals',
        badge: '10% Accent DO',
        verdict: 'do',
        caption:
          'Charcoal Overcoat, Cream Crewneck, Indigo Jeans, and Espresso Boots stay 100% neutral—so a Terracotta Plaid Scarf delivers an effortless 10% warm glow.',
        outfit: {
          hasJacket: true,
          jacket: 'charcoal',
          outerType: 'overcoat',
          hasMidLayer: true,
          midLayer: 'cream',
          midType: 'crewneck',
          top: 'white',
          baseType: 'tshirt',
          hasBelt: true,
          belt: 'chocolate',
          bottoms: 'indigo-denim',
          bottomsType: 'jeans',
          shoes: 'chocolate',
          shoesType: 'chelsea-boots',
          accessories: {
            neckwear: {
              type: 'scarf',
              color: 'terracotta',
              pattern: 'plaid',
              patternColor: 'camel',
            },
            beltStyle: 'casual-leather',
            beltMetal: 'gold',
            hardwareFinish: 'gold',
            watch: { type: 'leather-strap', strapColor: 'chocolate', metal: 'gold' },
          },
        },
        specs: [
          { slot: '90% Base', detail: 'Charcoal + Cream + Indigo', colorId: 'charcoal', note: 'Quiet neutral foundation' },
          { slot: '10% Pop', detail: 'Terracotta Plaid Scarf', colorId: 'terracotta', note: 'Single warm focal point' },
          { slot: 'Leathers', detail: 'Espresso Boots, Belt & Watch', colorId: 'chocolate', note: 'Aligned warm hardware' },
        ],
      },
      {
        id: 'pop-burgundy-tie',
        label: 'Burgundy Tie on Navy & Stone',
        badge: 'Tailored 10% Pop',
        verdict: 'do',
        caption:
          'With Navy, Pure White, Stone, and Espresso all acting as classic neutrals, a Burgundy Repp Tie supplies refined executive contrast.',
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
          accessories: {
            neckwear: {
              type: 'necktie',
              color: 'burgundy',
              pattern: 'repp-stripes',
              patternColor: 'navy',
            },
            pocketSquare: {
              enabled: true,
              color: 'white',
              pattern: 'bordered',
              patternColor: 'burgundy',
            },
            beltStyle: 'dress-leather',
            beltMetal: 'gold',
            hardwareFinish: 'gold',
            watch: { type: 'leather-strap', strapColor: 'chocolate', metal: 'gold' },
          },
        },
        specs: [
          { slot: '90% Base', detail: 'Navy + White + Stone', colorId: 'navy', note: 'Timeless neutral tailoring' },
          { slot: '10% Pop', detail: 'Burgundy & Navy Repp Tie', colorId: 'burgundy', note: 'Refined accent center' },
          { slot: 'Finish', detail: 'White Bordered Pocket Sq', colorId: 'white', note: 'Echoes Burgundy softly' },
        ],
      },
    ],
  },
];

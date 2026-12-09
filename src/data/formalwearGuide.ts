import { OutfitState } from './colors';

export interface FormalwearComparisonRow {
  feature: string;
  suit: string;
  tuxedo: string;
}

export interface SuitColorSpec {
  colorId: string;
  name: string;
  formality: string;
  bestFor: string;
  shoesNote: string;
}

export interface DressCodeSpec {
  id: string;
  title: string;
  tier: string;
  summary: string;
  essentials: string;
  exampleId: string;
}

export interface FitRuleVisual {
  id: string;
  title: string;
  subtitle: string;
  points: { label: string; detail: string; state?: 'always' | 'sometimes' | 'never' }[];
}

export interface FormalwearGuideExample {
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

export interface FormalwearGuideCard {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  summary: string;
  keyTakeaways: string[];
  comparisonRows?: FormalwearComparisonRow[];
  suitColors?: SuitColorSpec[];
  dressCodes?: DressCodeSpec[];
  fitRules?: FitRuleVisual[];
  examples: FormalwearGuideExample[];
}

export const FORMALWEAR_GUIDE_CARDS: FormalwearGuideCard[] = [
  {
    id: 'suit-vs-tuxedo',
    number: '01',
    title: 'Suit vs. Tuxedo',
    subtitle: 'Satin details, neckwear, and footwear separate eveningwear from business tailoring.',
    summary:
      'The single defining feature of a tuxedo is satin: silk satin or grosgrain facing on the peak or shawl lapels, satin-covered buttons, and a matching satin stripe (galon) down each trouser leg. Suits use self-fabric everywhere, wear a belt or side tabs, and accept neckties and a wider range of leather shoes.',
    keyTakeaways: [
      'Tuxedo: Satin peak or shawl lapels, satin trouser stripe, white wing or spread tuxedo shirt, black silk bow tie, and black patent or wholecut oxfords.',
      'Suit: Matching wool lapels and trousers with no satin, dress shirt + silk necktie (or open collar), and black or dark brown dress shoes/loafers.',
      'Never wear a belt, brown leather shoes, or a casual cap with a tuxedo—use a cummerbund, waistcoat, or clean waist with side tabs.',
    ],
    comparisonRows: [
      {
        feature: 'Lapels & Trousers',
        suit: 'Self-fabric notch or peak lapels; clean trouser outseam',
        tuxedo: 'Satin peak or shawl lapels; satin side stripe (galon) on trousers',
      },
      {
        feature: 'Shirt & Waist',
        suit: 'Spread-collar dress shirt; dress belt or waist tabs',
        tuxedo: 'White pleated/marcella tuxedo shirt; cummerbund or low-cut vest (no belt)',
      },
      {
        feature: 'Neckwear',
        suit: 'Silk necktie, knit tie, or crisp open collar',
        tuxedo: 'Black silk self-tie bow tie (black-tie standard)',
      },
      {
        feature: 'Footwear',
        suit: 'Black, espresso, or burgundy oxfords, derbies, or loafers',
        tuxedo: 'Black patent leather oxfords, wholecuts, or velvet opera pumps',
      },
    ],
    examples: [
      {
        id: 'classic-black-tie-tuxedo',
        label: 'Classic Black Tie Tuxedo',
        badge: 'Black Tie Standard',
        verdict: 'do',
        caption:
          'Jet Black tuxedo jacket with satin peak lapels, matching satin-stripe tuxedo trousers, pleated white tuxedo shirt, black cummerbund, black bow tie, crisp white linen pocket square, and black dress oxfords—beltless.',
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
        specs: [
          { slot: 'Jacket', detail: 'Black Tuxedo Jacket', colorId: 'black', note: 'Satin peak lapels, no flaps' },
          { slot: 'Waist', detail: 'Black Satin Cummerbund', colorId: 'black', note: 'Beltless waist cover' },
          { slot: 'Shirt & Tie', detail: 'White Tux Shirt + Black Bow Tie', colorId: 'white', note: 'Wing collar & studs' },
          { slot: 'Shoes', detail: 'Black Patent / Wholecut Oxfords', colorId: 'black', note: 'Sleek mirror polish' },
        ],
      },
      {
        id: 'midnight-navy-tuxedo',
        label: 'Midnight Navy Tuxedo',
        badge: 'Black Tie Alternative',
        verdict: 'do',
        caption:
          'A deep Midnight Navy tuxedo with black satin facings and black bow tie actually reads richer than black under warm evening lighting—the classic James Bond exception to the Navy + Black rule.',
        outfit: {
          hasJacket: true,
          jacket: 'navy',
          outerType: 'tuxedo-jacket',
          hasMidLayer: true,
          midLayer: 'black',
          midType: 'cummerbund',
          top: 'white',
          baseType: 'tuxedo-shirt',
          hasBelt: false,
          belt: 'black',
          bottoms: 'navy',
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
              patternColor: 'navy',
            },
          },
        },
        specs: [
          { slot: 'Jacket', detail: 'Midnight Navy Tuxedo', colorId: 'navy', note: 'Richer depth under evening lights' },
          { slot: 'Trim', detail: 'Black Bow Tie & Cummerbund', colorId: 'black', note: 'Classic evening exception' },
          { slot: 'Shirt', detail: 'White Tuxedo Shirt', colorId: 'white', note: 'Crisp French cuffs' },
          { slot: 'Shoes', detail: 'Black Dress Oxfords', colorId: 'black', note: 'Always black for Black Tie' },
        ],
      },
      {
        id: 'charcoal-suit-contrast',
        label: 'Charcoal Business Suit',
        badge: 'Tailored Suit',
        verdict: 'do',
        caption:
          'Compare against a true Suit: matte Charcoal wool jacket and matching Suit Trousers, spread-collar White Dress Shirt, Burgundy silk necktie, black dress belt, and black cap-toe oxfords.',
        outfit: {
          hasJacket: true,
          jacket: 'charcoal',
          outerType: 'suit-jacket',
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
              color: 'burgundy',
              pattern: 'solid',
              patternColor: 'white',
            },
            beltStyle: 'dress-leather',
            beltMetal: 'silver',
            hardwareFinish: 'silver',
            watch: { type: 'leather-strap', strapColor: 'black', metal: 'silver' },
            pocketSquare: {
              enabled: true,
              color: 'white',
              pattern: 'bordered',
              patternColor: 'burgundy',
            },
          },
        },
        specs: [
          { slot: 'Suit', detail: 'Charcoal Jacket + Suit Trousers', colorId: 'charcoal', note: 'Matched self-fabric wool' },
          { slot: 'Shirt', detail: 'White Spread-Collar Dress Shirt', colorId: 'white', note: 'Sharp daytime tailoring' },
          { slot: 'Tie', detail: 'Burgundy Silk Necktie', colorId: 'burgundy', note: '10% refined color accent' },
          { slot: 'Leathers', detail: 'Black Belt + Black Oxfords', colorId: 'black', note: 'Aligned dark leather & silver' },
        ],
      },
    ],
  },
  {
    id: 'core-suit-colors',
    number: '02',
    title: 'Core Suit Colors & When to Wear Them',
    subtitle: 'Build from Navy and Charcoal first, then branch into Mid-Gray, Black, and Tan/Linen.',
    summary:
      'Color sets the occasion before cut or fabric even enters the room. If you own only two suits, make them Navy and Charcoal—together they cover 90% of interviews, weddings, and cocktail rooms. Add Mid-Gray for daytime business, Tan/Linen for summer ceremonies, and Black strictly for evening formality.',
    keyTakeaways: [
      'First two suits: Deep Navy (most versatile across brown & black shoes) and Charcoal Gray (crispest boardroom authority).',
      'Mid-Gray shines in daytime offices and pairs effortlessly with burgundy, navy, or forest ties.',
      'Save Jet Black suits for evening events, funerals, or minimalist black-tie-adjacent rooms—not midday sunny weddings.',
    ],
    suitColors: [
      {
        colorId: 'navy',
        name: 'Navy',
        formality: 'All-Occasion MVP',
        bestFor: 'Interviews, weddings, dinners, business',
        shoesNote: 'Dark Brown, Cognac, Burgundy, or Black',
      },
      {
        colorId: 'charcoal',
        name: 'Charcoal',
        formality: 'High Business',
        bestFor: 'Boardrooms, formal evenings, winter weddings',
        shoesNote: 'Black, Espresso, or Oxblood',
      },
      {
        colorId: 'heather-gray',
        name: 'Mid-Gray',
        formality: 'Daytime Sharp',
        bestFor: 'Spring/summer office, daytime receptions',
        shoesNote: 'Dark Brown, Cognac, or Black',
      },
      {
        colorId: 'black',
        name: 'Black',
        formality: 'Strict Evening',
        bestFor: 'After-6pm formal events, funerals, cocktail',
        shoesNote: 'Black leather only',
      },
      {
        colorId: 'khaki',
        name: 'Tan / Linen',
        formality: 'Warm-Weather',
        bestFor: 'Beach & garden weddings, resort tailoring',
        shoesNote: 'Cognac, Espresso, or Suede Loafers',
      },
    ],
    examples: [
      {
        id: 'navy-business-suit',
        label: 'Navy Business Suit',
        badge: '#1 Most Versatile',
        verdict: 'do',
        caption:
          'Deep Navy matched suit with a crisp White dress shirt, dark Burgundy tie, Espresso leather oxfords, and matching Espresso belt—the undisputed foundation of a menswear wardrobe.',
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
            },
            beltStyle: 'dress-leather',
            beltMetal: 'gold',
            hardwareFinish: 'gold',
            watch: { type: 'leather-strap', strapColor: 'espresso', metal: 'gold' },
            pocketSquare: {
              enabled: true,
              color: 'white',
              pattern: 'solid',
              patternColor: 'navy',
            },
          },
        },
        specs: [
          { slot: 'Suit', detail: 'Navy Jacket + Suit Trousers', colorId: 'navy', note: 'Works day to night' },
          { slot: 'Shirt', detail: 'White Dress Shirt', colorId: 'white', note: 'Maximum facial contrast' },
          { slot: 'Tie', detail: 'Burgundy Striped Silk Tie', colorId: 'burgundy', note: 'Rich classic accent' },
          { slot: 'Shoes', detail: 'Espresso Dress Oxfords', colorId: 'espresso', note: 'Warm pairing for Navy' },
        ],
      },
      {
        id: 'summer-tan-suit',
        label: 'Summer Tan Suit',
        badge: 'Warm-Weather Tailoring',
        verdict: 'do',
        caption:
          'Tan / Khaki summer suit worn with a crisp White dress shirt, Espresso loafers, matching woven/dress belt, and a Cream Panama Hat for garden weddings and coastal celebrations.',
        outfit: {
          hasJacket: true,
          jacket: 'khaki',
          outerType: 'suit-jacket',
          hasMidLayer: false,
          midType: 'none',
          top: 'white',
          baseType: 'dress-shirt',
          hasBelt: true,
          belt: 'chocolate',
          bottoms: 'khaki',
          bottomsType: 'suit-trousers',
          shoes: 'chocolate',
          shoesType: 'loafers',
          accessories: {
            neckwear: {
              type: 'none',
              color: 'navy',
              pattern: 'solid',
              patternColor: 'white',
            },
            beltStyle: 'dress-leather',
            beltMetal: 'gold',
            hardwareFinish: 'gold',
            watch: { type: 'leather-strap', strapColor: 'chocolate', metal: 'gold' },
            pocketSquare: {
              enabled: true,
              color: 'white',
              pattern: 'bordered',
              patternColor: 'navy',
            },
            headwear: { type: 'panama-hat', color: 'cream' },
          },
        },
        specs: [
          { slot: 'Suit', detail: 'Tan / Linen Suit Jacket & Trousers', colorId: 'khaki', note: 'Breathable warm-weather tone' },
          { slot: 'Shirt', detail: 'Open-Collar White Dress Shirt', colorId: 'white', note: 'Clean summer ease' },
          { slot: 'Shoes', detail: 'Dark Brown Loafers', colorId: 'chocolate', note: 'Relaxed elegance' },
          { slot: 'Hat', detail: 'Cream Straw Panama Hat', colorId: 'cream', note: 'Sun-ready resort finish' },
        ],
      },
      {
        id: 'mid-gray-double-breasted',
        label: 'Mid-Gray Double-Breasted',
        badge: 'Daytime Sharp',
        verdict: 'do',
        caption:
          'Mid-Gray Double-Breasted jacket paired with matching Pleated Dress Trousers, a Light Blue spread-collar dress shirt, Navy silk tie, and Black dress shoes.',
        outfit: {
          hasJacket: true,
          jacket: 'heather-gray',
          outerType: 'double-breasted',
          hasMidLayer: false,
          midType: 'none',
          top: 'light-blue',
          baseType: 'dress-shirt',
          hasBelt: true,
          belt: 'black',
          bottoms: 'heather-gray',
          bottomsType: 'pleated-dress',
          shoes: 'black',
          shoesType: 'dress-shoes',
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
            pocketSquare: {
              enabled: true,
              color: 'white',
              pattern: 'solid',
              patternColor: 'navy',
            },
          },
        },
        specs: [
          { slot: 'Jacket', detail: 'Mid-Gray Double-Breasted', colorId: 'heather-gray', note: 'Architectural peak lapels' },
          { slot: 'Trousers', detail: 'Matching Pleated Trousers', colorId: 'heather-gray', note: 'Classic tailored drape' },
          { slot: 'Shirt & Tie', detail: 'Light Blue Shirt + Navy Tie', colorId: 'light-blue', note: 'Crisp monochromatic blue' },
          { slot: 'Shoes', detail: 'Black Oxfords + Steel Watch', colorId: 'black', note: 'Cool-toned precision' },
        ],
      },
    ],
  },
  {
    id: 'dress-code-decoder',
    number: '03',
    title: 'Dress Code Decoder',
    subtitle: 'Translate wedding and event invitations without over- or under-dressing.',
    summary:
      'Every formal invitation maps cleanly onto four tiers. Black Tie expects a tuxedo; Black Tie Optional lets a dark suit stand beside tuxedos; Cocktail / Semi-Formal welcomes rich colors and sleek knitwear or ties; Business Formal demands crisp conservative suiting.',
    keyTakeaways: [
      'Black Tie: Tuxedo + white tuxedo shirt + black bow tie + black patent/wholecut shoes (beltless).',
      'Black Tie Optional: Tuxedo preferred, or a dark Charcoal/Navy suit with a crisp white shirt, dark silk tie, and black oxfords.',
      'Cocktail / Semi-Formal: Tailored suit (navy, charcoal, deep forest, or espresso) with tie optional or elevated turtleneck/knit.',
      'Business Formal: Matched Navy or Charcoal suit, white or pale blue dress shirt, conservative silk tie, and polished oxfords.',
    ],
    dressCodes: [
      {
        id: 'dc-black-tie',
        title: 'Black Tie',
        tier: 'Formal Evening',
        summary: 'Tuxedo is expected—satin lapels, white pleated shirt, black bow tie, black dress shoes.',
        essentials: 'Black/Midnight Tuxedo • Cummerbund • Bow Tie • No Belt',
        exampleId: 'decoder-black-tie',
      },
      {
        id: 'dc-black-tie-optional',
        title: 'Black Tie Optional',
        tier: 'Elevated Evening',
        summary: 'Tuxedo welcome, or your darkest, sharpest Charcoal/Navy suit with white shirt & black oxfords.',
        essentials: 'Dark Suit • White Dress Shirt • Dark Silk Tie • Black Oxfords',
        exampleId: 'decoder-bto',
      },
      {
        id: 'dc-cocktail',
        title: 'Cocktail / Semi-Formal',
        tier: 'Smart Evening',
        summary: 'Tailored suit with personality—try a sleek turtleneck or refined patterned tie & loafers.',
        essentials: 'Navy/Charcoal/Forest Suit • Knit or Open Shirt • Loafers/Oxfords',
        exampleId: 'decoder-cocktail',
      },
      {
        id: 'dc-business-formal',
        title: 'Business Formal',
        tier: 'Executive Day',
        summary: 'Conservative matched suiting in Navy or Charcoal with light dress shirt and structured tie.',
        essentials: 'Matched Navy/Charcoal Suit • Light Blue/White Shirt • Silk Tie',
        exampleId: 'decoder-business',
      },
    ],
    examples: [
      {
        id: 'decoder-black-tie',
        label: 'Black Tie',
        badge: 'Black Tie',
        verdict: 'do',
        caption:
          'Classic Black Tie: Jet Black tuxedo, white pleated tuxedo shirt, black waistcoat or cummerbund, black silk bow tie, white TV-fold pocket square, and black oxfords.',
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
        specs: [
          { slot: 'Dress Code', detail: 'Black Tie Tuxedo', colorId: 'black', note: 'Peak satin lapels + stripe' },
          { slot: 'Waist', detail: 'Black Cummerbund (No Belt)', colorId: 'black', note: 'Covers trouser waistband' },
          { slot: 'Neckwear', detail: 'Black Silk Bow Tie', colorId: 'black', note: 'Formal gold standard' },
          { slot: 'Shoes', detail: 'Black Dress Oxfords', colorId: 'black', note: 'High-shine formal leather' },
        ],
      },
      {
        id: 'decoder-bto',
        label: 'Black Tie Optional',
        badge: 'Black Tie Optional',
        verdict: 'do',
        caption:
          'Black Tie Optional without a tuxedo: razor-sharp Charcoal double-breasted or single-breasted suit, crisp White dress shirt, deep Navy or Black silk tie, white pocket square, and Black dress shoes.',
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
              color: 'black',
              pattern: 'solid',
              patternColor: 'white',
            },
            beltStyle: 'dress-leather',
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
        specs: [
          { slot: 'Suit', detail: 'Charcoal Double-Breasted Suit', colorId: 'charcoal', note: 'Tuxedo-adjacent gravitas' },
          { slot: 'Shirt', detail: 'White Spread-Collar Dress Shirt', colorId: 'white', note: 'Crisp evening white' },
          { slot: 'Tie', detail: 'Black Silk Tie + White Square', colorId: 'black', note: 'Monochrome elegance' },
          { slot: 'Shoes', detail: 'Black Oxfords + Black Belt', colorId: 'black', note: 'Evening leather match' },
        ],
      },
      {
        id: 'decoder-cocktail',
        label: 'Cocktail / Semi-Formal',
        badge: 'Cocktail Attire',
        verdict: 'do',
        caption:
          'Cocktail / Semi-Formal lets you swap the tie for a refined tonal Turtleneck under a deep Navy or Charcoal Suit—effortlessly sharp for lounges, rehearsal dinners, and gallery openings.',
        outfit: {
          hasJacket: true,
          jacket: 'navy',
          outerType: 'suit-jacket',
          hasMidLayer: true,
          midLayer: 'cream',
          midType: 'turtleneck',
          top: 'white',
          baseType: 'tshirt',
          hasBelt: true,
          belt: 'espresso',
          bottoms: 'navy',
          bottomsType: 'suit-trousers',
          shoes: 'espresso',
          shoesType: 'loafers',
          accessories: {
            beltStyle: 'dress-leather',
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
        specs: [
          { slot: 'Suit', detail: 'Navy Matched Suit', colorId: 'navy', note: 'Tailored evening silhouette' },
          { slot: 'Layer', detail: 'Cream Fine-Gauge Turtleneck', colorId: 'cream', note: 'Refined tie-free framing' },
          { slot: 'Square', detail: 'Cream Pocket Square w/ Navy Edge', colorId: 'cream', note: 'Echoes suit & knit' },
          { slot: 'Shoes', detail: 'Espresso Dress Loafers', colorId: 'espresso', note: 'Sleek cocktail finish' },
        ],
      },
      {
        id: 'decoder-business',
        label: 'Business Formal',
        badge: 'Business Formal',
        verdict: 'do',
        caption:
          'Boardroom-ready Business Formal: Navy matched suit, Light Blue spread-collar dress shirt, Burgundy striped necktie, matching Espresso belt & dress shoes.',
        outfit: {
          hasJacket: true,
          jacket: 'navy',
          outerType: 'suit-jacket',
          hasMidLayer: false,
          midType: 'none',
          top: 'light-blue',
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
        specs: [
          { slot: 'Suit', detail: 'Navy Suit Jacket + Suit Trousers', colorId: 'navy', note: 'Executive foundation' },
          { slot: 'Shirt', detail: 'Light Blue Dress Shirt', colorId: 'light-blue', note: 'Approachable contrast' },
          { slot: 'Tie', detail: 'Burgundy Regimental Silk Tie', colorId: 'burgundy', note: 'Darker than shirt' },
          { slot: 'Shoes', detail: 'Espresso Dress Oxfords', colorId: 'espresso', note: 'Polished leather match' },
        ],
      },
    ],
  },
  {
    id: 'buttoning-and-fit',
    number: '04',
    title: 'Buttoning & Fit Rules',
    subtitle: 'Master "Sometimes, Always, Never," trouser break, and shirt cuff reveal.',
    summary:
      'Even a $2,000 suit looks sloppy if the bottom button is fastened, trousers puddle over the laces, or sleeves swallow your shirt cuffs. Nail these three tailoring geometry rules and an off-the-rack suit immediately reads bespoke.',
    keyTakeaways: [
      'Jacket buttons: 2-button = Always top, Never bottom. 3-button = Sometimes top, Always middle, Never bottom. Always unbutton when sitting.',
      'Trouser break: Aim for a Slight Break (a single crisp crease resting on the top of the shoe) or No Break for modern slim tailoring.',
      'Sleeve cuff reveal: Show 1/4" to 1/2" of clean shirt cuff below the jacket sleeve—it frames your hands and adds crisp visual contrast.',
      'Never wear sneakers, casual baseball caps, or brown belts with a tuxedo; let tailoring proportions stay clean.',
    ],
    fitRules: [
      {
        id: 'button-rule',
        title: 'Jacket Button Rule',
        subtitle: 'Single-breasted & waistcoats',
        points: [
          { label: 'Top (3-Btn)', detail: 'Sometimes — optional on classic 3-button cuts', state: 'sometimes' },
          { label: 'Middle / Top (2-Btn)', detail: 'Always — fasten when standing; unbutton when seated', state: 'always' },
          { label: 'Bottom Button', detail: 'Never — leave open on jackets & waistcoats for clean drape', state: 'never' },
        ],
      },
      {
        id: 'trouser-break',
        title: 'Trouser Break',
        subtitle: 'Where hem meets the shoe',
        points: [
          { label: 'No Break', detail: 'Hem kisses shoe tongue cleanly — sharpest modern look' },
          { label: 'Slight Break', detail: 'One subtle front crease — timeless universal standard' },
          { label: 'Avoid Pooling', detail: 'Heavy accordion fabric over laces shortens your leg line' },
        ],
      },
      {
        id: 'cuff-shoulder',
        title: 'Cuff & Shoulder Fit',
        subtitle: 'The tailor’s non-negotiables',
        points: [
          { label: '1/4"–1/2" Cuff', detail: 'Crisp shirt cuff peeking past jacket sleeve frames the wrist' },
          { label: 'Shoulder Seam', detail: 'Ends squarely at your shoulder bone — no overhang or divots' },
          { label: 'Collar Hug', detail: 'Jacket collar rests flush on shirt collar with zero gap' },
        ],
      },
    ],
    examples: [
      {
        id: 'three-piece-navy-suit',
        label: '3-Piece Tailored Suit',
        badge: 'Tailoring Masterclass',
        verdict: 'do',
        caption:
          'A matched 3-piece Charcoal Suit with Waistcoat (bottom vest button left open!), White spread-collar dress shirt showing clean cuff reveal, Navy silk tie, and Black oxfords.',
        outfit: {
          hasJacket: true,
          jacket: 'charcoal',
          outerType: 'suit-jacket',
          hasMidLayer: true,
          midLayer: 'charcoal',
          midType: 'waistcoat',
          top: 'white',
          baseType: 'dress-shirt',
          hasBelt: false,
          belt: 'black',
          bottoms: 'charcoal',
          bottomsType: 'pleated-dress',
          shoes: 'black',
          shoesType: 'dress-shoes',
          accessories: {
            neckwear: {
              type: 'necktie',
              color: 'navy',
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
              pattern: 'bordered',
              patternColor: 'navy',
            },
          },
        },
        specs: [
          { slot: '3-Piece', detail: 'Charcoal Jacket + Waistcoat + Pleated Trousers', colorId: 'charcoal', note: 'Unified drape, leave bottom button open' },
          { slot: 'Waist', detail: 'Beltless under Waistcoat', colorId: 'charcoal', note: 'Eliminates buckle bulk' },
          { slot: 'Shirt & Tie', detail: 'White Dress Shirt + Navy Tie', colorId: 'white', note: '1/4"–1/2" cuff reveal' },
          { slot: 'Shoes', detail: 'Black Cap-Toe Oxfords', colorId: 'black', note: 'Slight break over vamp' },
        ],
      },
      {
        id: 'tuxedo-mistakes-dont',
        label: 'DON’T: Tuxedo Rule Breakers',
        badge: 'Formal Clash DON’T',
        verdict: 'dont',
        caption:
          'What NOT to do at Black Tie: pairing a Black Tuxedo Jacket with Cognac dress shoes, a visible leather belt, and a casual Baseball Cap breaks every eveningwear principle.',
        outfit: {
          hasJacket: true,
          jacket: 'black',
          outerType: 'tuxedo-jacket',
          hasMidLayer: false,
          midType: 'none',
          top: 'white',
          baseType: 'tuxedo-shirt',
          hasBelt: true,
          belt: 'cognac',
          bottoms: 'black',
          bottomsType: 'tuxedo-trousers',
          shoes: 'cognac',
          shoesType: 'dress-shoes',
          accessories: {
            neckwear: {
              type: 'necktie',
              color: 'burgundy',
              pattern: 'solid',
              patternColor: 'white',
            },
            beltStyle: 'dress-leather',
            beltMetal: 'gold',
            hardwareFinish: 'gold',
            headwear: { type: 'baseball-cap', color: 'navy' },
          },
        },
        specs: [
          { slot: 'Mistake 1', detail: 'Cognac Shoes + Belt on Tuxedo', colorId: 'cognac', note: 'Tuxedos require black shoes & no belt' },
          { slot: 'Mistake 2', detail: 'Baseball Cap with Formalwear', colorId: 'navy', note: 'Severe formality clash' },
          { slot: 'Mistake 3', detail: 'Necktie instead of Bow Tie', colorId: 'burgundy', note: 'Black bow tie is Black-Tie canon' },
        ],
      },
    ],
  },
];

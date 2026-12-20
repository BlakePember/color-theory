import { OutfitState } from './colors';

export interface FitGuideExample {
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

export interface FitGuideMetricRow {
  title: string;
  ratioOrSpec: string;
  detail: string;
  recommended?: boolean;
}

export interface FitGuideCard {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  summary: string;
  keyTakeaways: string[];
  visualTableTitle?: string;
  visualRows?: FitGuideMetricRow[];
  examples: FitGuideExample[];
}

export const FIT_GUIDE_CARDS: FitGuideCard[] = [
  {
    id: 'rule-of-thirds',
    number: '01',
    title: 'The Rule of Thirds',
    subtitle: 'Why 1/3 top + 2/3 bottoms visually elongates your legs versus a flat 50/50 split.',
    summary:
      'Cutting your silhouette directly in half (a long untucked shirt hanging low over low-rise pants) shortens your legs and makes the torso look boxy. Tucked shirts, cropped jackets (bombers, denim jackets, blousons), and mid-to-high-rise trousers shift the visual waist higher—creating a timeless 1/3 upper to 2/3 lower proportion.',
    keyTakeaways: [
      'Aim for roughly 1/3 upper body and 2/3 lower body—tucking your shirt or wearing a cropped jacket lifts the waistline cleanly.',
      'High-contrast belt + darker trousers anchors the waist line so your legs read longer.',
      'Avoid long untucked shirts that cover the zipper and split your frame 50/50.',
    ],
    visualTableTitle: 'Proportion Split Comparison',
    visualRows: [
      {
        title: '1/3 Top : 2/3 Bottoms (Tucked / Cropped)',
        ratioOrSpec: '33% / 67%',
        detail: 'Elongates leg line, sharpens shoulders, and creates athletic balance',
        recommended: true,
      },
      {
        title: '2/3 Top : 1/3 Bottoms (Long Overcoat)',
        ratioOrSpec: '67% / 33%',
        detail: 'Dramatic tailored coat drape—works cleanly over dark slim/straight legs',
        recommended: true,
      },
      {
        title: '50/50 Split (Long Untucked Top)',
        ratioOrSpec: '50% / 50%',
        detail: 'Visually shortens legs and flattens overall posture',
      },
    ],
    examples: [
      {
        id: 'rot-cropped-bomber',
        label: '1/3 Cropped Jacket',
        badge: 'Rule of Thirds DO',
        verdict: 'do',
        caption:
          'A cropped Olive Bomber over a tucked Cream Tee and high-rise Straight Charcoal Wool Trousers shifts the waist up—delivering an effortless 1/3 to 2/3 silhouette.',
        outfit: {
          hasJacket: true,
          jacket: 'olive',
          outerType: 'bomber',
          top: 'cream',
          baseType: 'tshirt',
          hasBelt: true,
          belt: 'chocolate',
          bottoms: 'charcoal',
          bottomsType: 'wool-trousers',
          shoes: 'chocolate',
          shoesType: 'loafers',
          fits: { top: 'slim', bottoms: 'relaxed' },
          fabrics: {
            jacket: 'suede',
            top: 'cotton',
            bottoms: 'wool-tweed',
            shoes: 'suede',
          },
          accessories: {
            beltStyle: 'casual-leather',
            beltMetal: 'gold',
            hardwareFinish: 'gold',
          },
        },
        specs: [
          { slot: 'Top 1/3', detail: 'Cropped Suede Bomber + Tucked Tee', colorId: 'olive', note: 'Hits cleanly at hip bone' },
          { slot: 'Bottom 2/3', detail: 'Relaxed Charcoal Wool Trousers', colorId: 'charcoal', note: 'Long uninterrupted leg line' },
          { slot: 'Anchor', detail: 'Espresso Belt + Suede Loafers', colorId: 'chocolate', note: 'Defines elevated waistline' },
        ],
      },
      {
        id: 'rot-tucked-oxford',
        label: 'Tucked Smart Casual',
        badge: 'Elevated Waist DO',
        verdict: 'do',
        caption:
          'Tucking a crisp Sky Blue Oxford into Straight Sand Chinos with a Walnut leather belt creates immediate visual height even without a jacket.',
        outfit: {
          hasJacket: false,
          jacket: 'navy',
          outerType: 'none',
          top: 'sky-blue',
          baseType: 'oxford',
          hasBelt: true,
          belt: 'walnut',
          bottoms: 'sand',
          bottomsType: 'pleated-dress',
          shoes: 'walnut',
          shoesType: 'loafers',
          fits: { top: 'slim', bottoms: 'regular' },
          fabrics: {
            top: 'cotton',
            bottoms: 'cotton',
            shoes: 'suede',
          },
          accessories: {
            beltStyle: 'casual-leather',
            beltMetal: 'gold',
            hardwareFinish: 'gold',
          },
        },
        specs: [
          { slot: 'Upper', detail: 'Slim Sky Blue Oxford (Tucked)', colorId: 'sky-blue', note: 'Clean chest & waist tuck' },
          { slot: 'Waist', detail: 'Walnut Leather Belt', colorId: 'walnut', note: 'Clear 1/3 break point' },
          { slot: 'Lower', detail: 'Straight Pleated Sand Trousers', colorId: 'sand', note: 'Clean 2/3 visual leg length' },
        ],
      },
    ],
  },
  {
    id: 'trouser-breaks',
    number: '02',
    title: 'Trouser Breaks',
    subtitle: 'No Break, Quarter/Half Break, and Full Break—how fabric meets your shoe.',
    summary:
      '“Break” describes the small horizontal crease where your trouser hem rests on the top of your shoe. Getting the break right is the fastest $20 tailoring upgrade in menswear: cleaner hems sharpen slim silhouettes, while a gentle break adds timeless drape to straight and relaxed trousers.',
    keyTakeaways: [
      'No Break: Hem kisses or hovers right at the top of the shoe—sharpest with slim chinos, loafers, and minimalist sneakers.',
      'Quarter / Half Break: One subtle soft dimple over the vamp—the universal gold standard for straight dress trousers and suits.',
      'Full Break: Fuller drape over the laces—reserve strictly for wide/relaxed trousers; never let slim pants accordion-pool at the ankle.',
    ],
    visualTableTitle: 'Trouser Break Reference',
    visualRows: [
      {
        title: 'No Break (Modern Clean)',
        ratioOrSpec: '0 creases',
        detail: 'Best on Slim / tapered hems paired with loafers, Chelsea boots, or low-top sneakers',
        recommended: true,
      },
      {
        title: 'Quarter / Half Break (Timeless Standard)',
        ratioOrSpec: '1 soft dimple',
        detail: 'Ideal for Straight / Regular suits, pleated dress pants, and oxfords',
        recommended: true,
      },
      {
        title: 'Full Break (Classic Wide Drape)',
        ratioOrSpec: 'Deep crease',
        detail: 'Works only on fuller Relaxed trousers with heavier wool or flannel weight',
      },
    ],
    examples: [
      {
        id: 'tb-quarter-break',
        label: 'Quarter Break Suit',
        badge: 'Universal Standard',
        verdict: 'do',
        caption:
          'Straight-fit Navy Suit Trousers tailored to a Quarter Break drop cleanly in one unbroken line onto Black Cap-Toe Dress Shoes.',
        outfit: {
          hasJacket: true,
          jacket: 'navy',
          outerType: 'suit-jacket',
          top: 'white',
          baseType: 'dress-shirt',
          hasBelt: true,
          belt: 'black',
          bottoms: 'navy',
          bottomsType: 'suit-trousers',
          shoes: 'black',
          shoesType: 'dress-shoes',
          fits: { top: 'regular', bottoms: 'regular' },
          fabrics: {
            jacket: 'wool-tweed',
            top: 'cotton',
            bottoms: 'wool-tweed',
            shoes: 'smooth-leather',
          },
          accessories: {
            neckwear: { type: 'necktie', color: 'burgundy', pattern: 'solid', patternColor: 'white' },
            beltStyle: 'dress-leather',
            beltMetal: 'silver',
            hardwareFinish: 'silver',
          },
        },
        specs: [
          { slot: 'Trousers', detail: 'Straight Navy Worsted Wool', colorId: 'navy', note: 'Single crisp crease on shoe vamp' },
          { slot: 'Footwear', detail: 'Black Smooth Leather Oxfords', colorId: 'black', note: 'Balanced sleek vamp profile' },
          { slot: 'Fit', detail: 'Straight / Regular Top & Bottoms', colorId: 'white', note: 'Timeless executive drape' },
        ],
      },
      {
        id: 'tb-no-break-loafers',
        label: 'No-Break Smart Casual',
        badge: 'Clean Ankle Line',
        verdict: 'do',
        caption:
          'Slim Stone Cotton Chinos hemmed to No Break showcase Espresso Suede Loafers cleanly without fabric bunching.',
        outfit: {
          hasJacket: true,
          jacket: 'forest-green',
          outerType: 'blazer',
          top: 'ecru',
          baseType: 'polo',
          hasBelt: true,
          belt: 'chocolate',
          bottoms: 'stone',
          bottomsType: 'chinos',
          shoes: 'chocolate',
          shoesType: 'loafers',
          fits: { top: 'slim', bottoms: 'slim' },
          fabrics: {
            jacket: 'cotton',
            top: 'knit',
            bottoms: 'cotton',
            shoes: 'suede',
          },
          accessories: {
            beltStyle: 'casual-leather',
            beltMetal: 'gold',
            hardwareFinish: 'gold',
          },
        },
        specs: [
          { slot: 'Hem', detail: 'Slim Stone Chinos (No Break)', colorId: 'stone', note: 'Kisses loafer tongue cleanly' },
          { slot: 'Shoes', detail: 'Espresso Suede Loafers', colorId: 'chocolate', note: 'Tactile smart-casual contrast' },
          { slot: 'Upper', detail: 'Slim Forest Blazer + Ecru Knit Polo', colorId: 'forest-green', note: 'Sharp modern proportion' },
        ],
      },
    ],
  },
  {
    id: 'silhouette-balance',
    number: '03',
    title: 'Silhouette Balance',
    subtitle: 'Pairing Slim, Straight, and Relaxed volumes intentionally.',
    summary:
      'Great outfits play with proportion contrast. Pairing a fitted/slim upper half with straight or relaxed trousers anchors your frame solidly and looks contemporary. Classic Straight + Straight works everywhere—while boxy Relaxed tops over ultra-slim legs feel top-heavy, and oversized-on-oversized can swallow your frame.',
    keyTakeaways: [
      'Fitted Top + Relaxed or Straight Pants: Modern editorial winner—broadens shoulders while letting trousers drape effortlessly.',
      'Straight Top + Straight Bottoms: Clean, timeless balance across smart casual and tailoring.',
      'Avoid Relaxed/Boxy Tops over ultra-Slim legs (creates a top-heavy triangle) or unstructured baggy-on-baggy without crisp layering.',
    ],
    visualTableTitle: 'Volume Pairing Matrix',
    visualRows: [
      {
        title: 'Slim Top + Relaxed / Straight Pants',
        ratioOrSpec: 'Modern Contrast',
        detail: 'Highlights upper frame while fuller trousers create confident movement',
        recommended: true,
      },
      {
        title: 'Straight Top + Straight Pants',
        ratioOrSpec: 'Classic Balance',
        detail: 'Clean parallel line from shoulder to hem—never goes out of style',
        recommended: true,
      },
      {
        title: 'Relaxed Top + Slim Pants',
        ratioOrSpec: 'Top-Heavy',
        detail: 'Boxy torso overwhelms tapered legs—switch bottoms to Straight or Relaxed',
      },
      {
        title: 'Relaxed Top + Relaxed Pants',
        ratioOrSpec: 'Baggy-on-Baggy',
        detail: 'Can drown your silhouette unless structured with crisp hems & contrast',
      },
    ],
    examples: [
      {
        id: 'sb-slim-top-relaxed-pants',
        label: 'DO: Fitted Top + Relaxed Pants',
        badge: 'Modern Proportion DO',
        verdict: 'do',
        caption:
          'A Slim Oatmeal Merino Knit paired with Relaxed Indigo Selvedge Denim and Espresso Suede Chukkas balances trim shoulders against generous leg drape.',
        outfit: {
          hasJacket: false,
          jacket: 'navy',
          outerType: 'none',
          hasMidLayer: true,
          midLayer: 'oatmeal',
          midType: 'turtleneck',
          top: 'white',
          baseType: 'tshirt',
          hasBelt: true,
          belt: 'chocolate',
          bottoms: 'indigo-denim',
          bottomsType: 'jeans',
          shoes: 'chocolate',
          shoesType: 'chukka-boots',
          fits: { top: 'slim', bottoms: 'relaxed' },
          fabrics: {
            midLayer: 'knit',
            top: 'cotton',
            bottoms: 'denim',
            shoes: 'suede',
          },
          accessories: {
            beltStyle: 'casual-leather',
            beltMetal: 'gold',
            hardwareFinish: 'gold',
          },
        },
        specs: [
          { slot: 'Top Fit', detail: 'Slim Oatmeal Knit Turtleneck', colorId: 'oatmeal', note: 'Trim torso frames shoulders' },
          { slot: 'Bottom Fit', detail: 'Relaxed Raw Indigo Denim', colorId: 'indigo-denim', note: 'Balanced modern leg drape' },
          { slot: 'Texture', detail: 'Knit + Denim + Suede Chukkas', colorId: 'chocolate', note: 'Rich heritage texture trio' },
        ],
      },
      {
        id: 'sb-baggy-clash-dont',
        label: 'DON’T: Top-Heavy / Mismatched',
        badge: 'Proportion Warning',
        verdict: 'dont',
        caption:
          'A bulky Relaxed Corduroy Overshirt over ultra-Slim Linen Shorts creates both a top-heavy volume clash and a winter-vs-summer fabric clash.',
        outfit: {
          hasJacket: true,
          jacket: 'camel',
          outerType: 'overshirt',
          top: 'white',
          baseType: 'tshirt',
          hasBelt: false,
          belt: 'chocolate',
          bottoms: 'navy',
          bottomsType: 'linen-shorts',
          shoes: 'white',
          shoesType: 'sneakers',
          fits: { top: 'relaxed', bottoms: 'slim' },
          fabrics: {
            jacket: 'corduroy',
            top: 'cotton',
            bottoms: 'linen',
            shoes: 'smooth-leather',
          },
        },
        specs: [
          { slot: 'Clash 1', detail: 'Relaxed Top over Slim Bottoms', colorId: 'camel', note: 'Top-heavy silhouette imbalance' },
          { slot: 'Clash 2', detail: 'Heavy Corduroy + Summer Linen', colorId: 'navy', note: 'Competing cold/warm textures' },
        ],
      },
    ],
  },
  {
    id: 'jacket-sleeve-rules',
    number: '04',
    title: 'Jacket & Sleeve Length Rules',
    subtitle: 'Shoulder seam precision, 1/4"–1/2" shirt cuff reveal, and seat coverage.',
    summary:
      'Color and fabric cannot rescue an ill-fitting jacket. Three tailoring checkpoints determine whether a blazer or suit reads bespoke: shoulders sit flat on your shoulder bone, sleeves stop cleanly to expose a thin crisp band of shirt cuff, and the jacket hem hits around mid-crotch to bisect your body evenly.',
    keyTakeaways: [
      'Shoulder Seam: Ends squarely at the edge of your shoulder bone—no overhang divots and no pulling across the upper back.',
      'Shirt Cuff Reveal: Show 1/4" to 1/2" of clean shirt cuff below the jacket sleeve to frame the wrist and add crisp brightness.',
      'Jacket Length: Standard blazers and suit jackets should just cover your seat (roughly where your fingers curl when arms hang naturally).',
    ],
    visualTableTitle: 'Tailoring Fit Checklist',
    visualRows: [
      {
        title: 'Shoulder Seam Alignment',
        ratioOrSpec: 'Flush on bone',
        detail: 'Hardest area to alter—always buy for shoulder fit first',
        recommended: true,
      },
      {
        title: 'Shirt Cuff Reveal',
        ratioOrSpec: '1/4" – 1/2"',
        detail: 'Crisp band of white or sky-blue cuff frames your hands & watch cleanly',
        recommended: true,
      },
      {
        title: 'Collar Hug',
        ratioOrSpec: '0" gap',
        detail: 'Jacket collar rests smoothly against your shirt collar with no gap behind the neck',
        recommended: true,
      },
    ],
    examples: [
      {
        id: 'js-charcoal-tailoring',
        label: 'Precision Tailored Blazer',
        badge: 'Tailor’s Blueprint',
        verdict: 'do',
        caption:
          'Straight-fit Charcoal Wool Blazer over a crisp White Dress Shirt (showing 1/2" cuff) and Straight Mid Gray Wool Trousers—balanced shoulder line, clean waist suppression, and zero collar gap.',
        outfit: {
          hasJacket: true,
          jacket: 'charcoal',
          outerType: 'blazer',
          top: 'white',
          baseType: 'dress-shirt',
          hasBelt: true,
          belt: 'black',
          bottoms: 'mid-gray',
          bottomsType: 'flat-front-dress',
          shoes: 'black',
          shoesType: 'loafers',
          fits: { top: 'regular', bottoms: 'regular' },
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
            watch: { type: 'leather-strap', strapColor: 'black', metal: 'silver' },
            pocketSquare: {
              enabled: true,
              color: 'white',
              pattern: 'bordered',
              patternColor: 'charcoal',
            },
          },
        },
        specs: [
          { slot: 'Shoulders', detail: 'Charcoal Wool Blazer', colorId: 'charcoal', note: 'Seam aligned flush on bone' },
          { slot: 'Cuffs', detail: 'White Cotton Dress Shirt', colorId: 'white', note: '1/4"–1/2" sleeve reveal' },
          { slot: 'Trousers', detail: 'Straight Mid Gray Dress Pants', colorId: 'mid-gray', note: 'Clean tonal gray ladder' },
        ],
      },
    ],
  },
];

import { OutfitState } from './colors';

export interface GuideExample {
  id: string;
  label: string;
  badge?: string;
  isClash?: boolean;
  caption: string;
  outfit: OutfitState;
  roles: { slot: 'jacket' | 'top' | 'bottoms' | 'shoes'; role: string }[];
}

export interface GuideRule {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  summary: string;
  keyTakeaways: string[];
  examples: GuideExample[];
}

export const GUIDE_RULES: GuideRule[] = [
  {
    id: 'neutral-foundation',
    number: '01',
    title: 'The Neutral Foundation',
    subtitle: 'Build on quiet anchors so every accent feels intentional.',
    summary:
      'True neutrals (White, Cream, Gray, Charcoal, Black, Stone) and wardrobe neutrals (Navy, Olive, Khaki, Indigo Denim) act as the visual canvas. When 2 to 3 garments are neutrals, almost any single rich color drops in effortlessly.',
    keyTakeaways: [
      'True neutrals pair with everything; Navy, Olive, and Indigo behave as honorary neutrals.',
      'Limit yourself to one statement color until your eye feels fluent.',
      'Neutral outfits never look boring when you mix Light + Dark values (e.g., Cream top over Charcoal trousers).',
    ],
    examples: [
      {
        id: 'neutral-pure',
        label: 'All-Neutral High Contrast',
        badge: 'Effortless',
        caption:
          'Navy, Pure White, Charcoal, and White low-tops rely on clean lightness contrast rather than bright pigments.',
        outfit: {
          hasJacket: true,
          jacket: 'navy',
          top: 'white',
          bottoms: 'charcoal',
          shoes: 'white',
        },
        roles: [
          { slot: 'jacket', role: 'Wardrobe Neutral Anchor' },
          { slot: 'top', role: 'Crisp Light Bridge' },
          { slot: 'bottoms', role: 'Cool True Neutral' },
          { slot: 'shoes', role: 'Echoes Top Brightness' },
        ],
      },
      {
        id: 'neutral-plus-one',
        label: 'Neutrals + One Accent',
        badge: 'Golden Formula',
        caption:
          'With Charcoal trousers and Cream underneath, a Burgundy knit becomes a focal point instead of visual noise.',
        outfit: {
          hasJacket: false,
          jacket: 'charcoal',
          top: 'burgundy',
          bottoms: 'charcoal',
          shoes: 'white',
        },
        roles: [
          { slot: 'top', role: 'Single Focal Accent' },
          { slot: 'bottoms', role: 'Grounding Neutral' },
          { slot: 'shoes', role: 'Clean Casual Lift' },
        ],
      },
      {
        id: 'neutral-olive',
        label: 'Olive as a Neutral',
        badge: 'Honorary Neutral',
        caption:
          'Muted Olive acts just like Khaki or Navy—grounding Cream, Indigo Denim, and Espresso leather seamlessly.',
        outfit: {
          hasJacket: true,
          jacket: 'olive',
          top: 'cream',
          bottoms: 'indigo-denim',
          shoes: 'chocolate',
        },
        roles: [
          { slot: 'jacket', role: 'Earth Neutral Layer' },
          { slot: 'top', role: 'Warm Neutral Base' },
          { slot: 'bottoms', role: 'Denim Anchor' },
          { slot: 'shoes', role: 'Rich Grounding Neutral' },
        ],
      },
    ],
  },
  {
    id: 'rule-60-30-10',
    number: '02',
    title: 'The 60–30–10 Rule',
    subtitle: 'Control visual proportions, not just which colors you pick.',
    summary:
      'Borrowed from interior and editorial styling: dedicate ~60% of the outfit to one dominant anchor, ~30% to a supporting secondary color, and ~10% to a smaller accent or contrasting highlight. Equal-weight color blocks fight for attention.',
    keyTakeaways: [
      '60% Dominant: Usually trousers + outerwear, or your largest neutral base.',
      '30% Secondary: Adds contrast and shape (a sweater, overshirt, or contrasting trousers).',
      '10% Accent: A peek of knitwear, cognac leather shoes, or a bold layer that finishes the look.',
    ],
    examples: [
      {
        id: '60-30-10-cognac',
        label: 'Navy + Cream + Cognac',
        badge: 'Classic 60/30/10',
        caption:
          'Navy jacket & trousers hold ~60–70% of the silhouette, Cream brightens the core (~20%), and Cognac shoes deliver a sharp 10% warm finish.',
        outfit: {
          hasJacket: true,
          jacket: 'navy',
          top: 'cream',
          bottoms: 'navy',
          shoes: 'cognac',
        },
        roles: [
          { slot: 'jacket', role: '60% Dominant Base' },
          { slot: 'top', role: '30% Secondary Contrast' },
          { slot: 'bottoms', role: '60% Dominant Base' },
          { slot: 'shoes', role: '10% Warm Accent' },
        ],
      },
      {
        id: '60-30-10-terracotta',
        label: 'Charcoal + Stone + Terracotta',
        badge: 'Accent Top',
        caption:
          'Charcoal jacket & shoes frame neutral Stone trousers while Terracotta peeks through the center at ~18% visual weight.',
        outfit: {
          hasJacket: true,
          jacket: 'charcoal',
          top: 'terracotta',
          bottoms: 'stone',
          shoes: 'charcoal',
        },
        roles: [
          { slot: 'jacket', role: 'Dominant Frame' },
          { slot: 'top', role: '10–20% Center Accent' },
          { slot: 'bottoms', role: '30% Light Support' },
          { slot: 'shoes', role: 'Repeats Jacket Anchor' },
        ],
      },
      {
        id: '60-30-10-broken',
        label: 'Competing Weights (Off)',
        badge: 'Too Busy',
        isClash: true,
        caption:
          'Four unrelated, mid-to-rich colors at equal visual strength leave the eye with nowhere to rest.',
        outfit: {
          hasJacket: true,
          jacket: 'mustard',
          top: 'dusty-rose',
          bottoms: 'forest-green',
          shoes: 'cognac',
        },
        roles: [
          { slot: 'jacket', role: 'Loud Accent #1' },
          { slot: 'top', role: 'Clashing Accent #2' },
          { slot: 'bottoms', role: 'Heavy Accent #3' },
          { slot: 'shoes', role: 'Competing Accent #4' },
        ],
      },
    ],
  },
  {
    id: 'tonal-monochrome',
    number: '03',
    title: 'Tonal & Monochrome',
    subtitle: 'Vary lightness within one color family for quiet luxury.',
    summary:
      'Pairing different shades of the same hue family creates an elongated, effortless silhouette. The secret is stepping across lightness values—never wearing identical mid-tones from head to toe unless you want a uniform.',
    keyTakeaways: [
      'Step across values: pair Very Light (Cream) → Mid (Camel) → Dark (Espresso).',
      'Texture replaces color contrast: combine wool, suede, denim, or heavyweight cotton.',
      'Avoid exact same-color top & pants in mid-tones (like Khaki on Khaki) without a darker or lighter break.',
    ],
    examples: [
      {
        id: 'tonal-sand',
        label: 'Warm Sand & Espresso',
        badge: 'Editorial Tonal',
        caption:
          'Every piece lives in the warm brown-tan family, stepping cleanly from Cream to Camel, Stone, and Espresso.',
        outfit: {
          hasJacket: true,
          jacket: 'camel',
          top: 'cream',
          bottoms: 'stone',
          shoes: 'chocolate',
        },
        roles: [
          { slot: 'jacket', role: 'Mid Warm Tone' },
          { slot: 'top', role: 'Lightest Highlight' },
          { slot: 'bottoms', role: 'Soft Light-Mid Bridge' },
          { slot: 'shoes', role: 'Darkest Grounding Shade' },
        ],
      },
      {
        id: 'tonal-blue',
        label: 'Blue Value Ladder',
        badge: 'Cool Tonal',
        caption:
          'Navy, Chambray Blue, and Indigo Denim sit in one cool hue family while crisp White shoes keep it airy.',
        outfit: {
          hasJacket: true,
          jacket: 'navy',
          top: 'sky-blue',
          bottoms: 'indigo-denim',
          shoes: 'white',
        },
        roles: [
          { slot: 'jacket', role: 'Deepest Blue' },
          { slot: 'top', role: 'Airy Light Blue' },
          { slot: 'bottoms', role: 'Mid-Dark Denim Blue' },
          { slot: 'shoes', role: 'Crisp Neutral Lift' },
        ],
      },
      {
        id: 'tonal-gray',
        label: 'Charcoal & Chalk Gray',
        badge: 'Minimalist',
        caption:
          'Pure achromatic layering from Charcoal down through Heather Gray and Jet Black feels sharp and architectural.',
        outfit: {
          hasJacket: true,
          jacket: 'charcoal',
          top: 'white',
          bottoms: 'heather-gray',
          shoes: 'black',
        },
        roles: [
          { slot: 'jacket', role: 'Dark Neutral' },
          { slot: 'top', role: 'Bright Anchor' },
          { slot: 'bottoms', role: 'Mid-Light Gray' },
          { slot: 'shoes', role: 'Deepest Anchor' },
        ],
      },
    ],
  },
  {
    id: 'warm-vs-cool',
    number: '04',
    title: 'Warm vs. Cool Undertones',
    subtitle: 'Why some creams, browns, and blacks clash side by side.',
    summary:
      'Garment dyes carry subtle temperature—warm yellow/red undertones (Cream, Camel, Olive, Terracotta, Espresso) vs. cool blue/slate undertones (Pure White, Charcoal, Slate Blue, Forest, Jet Black). Keeping undertones aligned—or separating them deliberately—prevents muddy mismatches.',
    keyTakeaways: [
      'Pure White right next to Cream makes Cream look yellowed; separate them or commit to one white.',
      'Espresso Brown or Cognac leather clashes directly against Jet Black—pair brown leather with Navy, Indigo, Charcoal, or Olive instead.',
      'Cool Navy & Indigo are special bridges: they act as cool opposites that flatter warm Camel and Terracotta.',
    ],
    examples: [
      {
        id: 'undertone-warm',
        label: 'Warm Earth Alignment',
        badge: 'Cohesive Warm',
        caption:
          'Olive, Oatmeal, Khaki, and Espresso share golden-earth undertones so every transition looks organic and sunlit.',
        outfit: {
          hasJacket: true,
          jacket: 'olive',
          top: 'oatmeal',
          bottoms: 'khaki',
          shoes: 'chocolate',
        },
        roles: [
          { slot: 'jacket', role: 'Warm Earth Green' },
          { slot: 'top', role: 'Warm Soft Neutral' },
          { slot: 'bottoms', role: 'Warm Golden Tan' },
          { slot: 'shoes', role: 'Warm Deep Brown' },
        ],
      },
      {
        id: 'undertone-cool',
        label: 'Cool Slate Alignment',
        badge: 'Cohesive Cool',
        caption:
          'Charcoal, Slate Blue, Light Wash Denim, and Pure White stay firmly cool-toned for a clean, crisp finish.',
        outfit: {
          hasJacket: true,
          jacket: 'charcoal',
          top: 'slate-blue',
          bottoms: 'light-denim',
          shoes: 'white',
        },
        roles: [
          { slot: 'jacket', role: 'Cool Dark Neutral' },
          { slot: 'top', role: 'Cool Muted Blue' },
          { slot: 'bottoms', role: 'Cool Washed Blue' },
          { slot: 'shoes', role: 'Crisp Optic White' },
        ],
      },
      {
        id: 'undertone-clash',
        label: 'Temperature Clash (Off)',
        badge: 'Clashing',
        isClash: true,
        caption:
          'Stark Pure White directly against warm Cream looks dingy, and Espresso Brown clashes harshly beside Jet Black.',
        outfit: {
          hasJacket: true,
          jacket: 'white',
          top: 'cream',
          bottoms: 'black',
          shoes: 'cognac',
        },
        roles: [
          { slot: 'jacket', role: 'Stark Cool White' },
          { slot: 'top', role: 'Yellow-Tinted Cream' },
          { slot: 'bottoms', role: 'Stark Jet Black' },
          { slot: 'shoes', role: 'Warm Orange-Tan Leather' },
        ],
      },
    ],
  },
  {
    id: 'analogous-complementary',
    number: '05',
    title: 'Analogous & Complementary',
    subtitle: 'Use muted color-wheel tension the way menswear actually does.',
    summary:
      'In real clothing, raw saturated opposites look cartoonish—but muted, fabric-dyed versions are timeless. Analogous neighbors (Navy + Forest Green, or Olive + Camel) feel rich and understated; muted complements (Olive + Burgundy, Indigo + Terracotta) create effortless magnetism.',
    keyTakeaways: [
      'Analogous (neighbors on the wheel): Navy + Forest Green or Terracotta + Camel feel calm, deep, and editorial.',
      'Muted Complementary (opposites softened by dye): Olive + Burgundy (green/red) and Indigo + Terracotta (blue/orange) look vibrant without shouting.',
      'Always keep at least one piece neutral (Cream, White, Charcoal) to let complementary colors breathe.',
    ],
    examples: [
      {
        id: 'comp-indigo-terracotta',
        label: 'Complementary: Indigo & Terracotta',
        badge: 'Blue + Rust',
        caption:
          'Blue and orange sit opposite on the color wheel. Muted into Indigo Denim and Terracotta knitwear, they make each other glow.',
        outfit: {
          hasJacket: false,
          jacket: 'indigo-denim',
          top: 'terracotta',
          bottoms: 'indigo-denim',
          shoes: 'cream',
        },
        roles: [
          { slot: 'top', role: 'Muted Warm Orange' },
          { slot: 'bottoms', role: 'Deep Cool Blue Opposite' },
          { slot: 'shoes', role: 'Warm Neutral Rest' },
        ],
      },
      {
        id: 'comp-olive-burgundy',
        label: 'Complementary: Olive & Burgundy',
        badge: 'Green + Wine',
        caption:
          'Deep red and muted green are classic autumn complements—never holiday-loud because both tones are earthy and low-saturation.',
        outfit: {
          hasJacket: true,
          jacket: 'olive',
          top: 'burgundy',
          bottoms: 'stone',
          shoes: 'chocolate',
        },
        roles: [
          { slot: 'jacket', role: 'Muted Earth Green' },
          { slot: 'top', role: 'Deep Wine Red Opposite' },
          { slot: 'bottoms', role: 'Neutral Breathing Room' },
          { slot: 'shoes', role: 'Warm Anchor' },
        ],
      },
      {
        id: 'analogous-navy-forest',
        label: 'Analogous: Navy & Forest',
        badge: 'Cool Neighbors',
        caption:
          'Blue and green sit side-by-side on the wheel. A Cream inner tee creates crisp separation so the deep tones never muddle.',
        outfit: {
          hasJacket: true,
          jacket: 'forest-green',
          top: 'cream',
          bottoms: 'navy',
          shoes: 'chocolate',
        },
        roles: [
          { slot: 'jacket', role: 'Deep Analogous Green' },
          { slot: 'top', role: 'Light Value Divider' },
          { slot: 'bottoms', role: 'Deep Analogous Blue' },
          { slot: 'shoes', role: 'Heritage Brown Finish' },
        ],
      },
    ],
  },
];

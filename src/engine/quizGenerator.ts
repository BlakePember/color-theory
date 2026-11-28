import { OutfitState } from '../data/colors';

export type QuizMode = 'mix' | 'rate' | 'pick';

export interface RateQuestion {
  id: string;
  kind: 'rate';
  prompt: string;
  outfit: OutfitState;
  correctAnswer: 'works' | 'swap';
  explanation: string;
  betterSwapNote?: string;
}

export interface PickQuestion {
  id: string;
  kind: 'pick';
  prompt: string;
  missingSlot: 'top' | 'bottoms' | 'shoes';
  baseOutfit: OutfitState;
  options: {
    colorId: string;
    isCorrect: boolean;
    feedback: string;
  }[];
  explanation: string;
}

export type QuizQuestion = RateQuestion | PickQuestion;

const RATE_BANK: Omit<RateQuestion, 'id' | 'kind'>[] = [
  {
    prompt: 'Does this 3-piece color combo work, or does it need a swap?',
    outfit: { hasJacket: false, jacket: 'navy', top: 'burgundy', bottoms: 'charcoal', shoes: 'white' },
    correctAnswer: 'works',
    explanation:
      'Charcoal and Pure White act as cool neutral anchors, letting deep Burgundy shine as a single clean focal point.',
  },
  {
    prompt: 'Evaluate this pairing: effortless balance or competing tones?',
    outfit: { hasJacket: false, jacket: 'navy', top: 'terracotta', bottoms: 'indigo-denim', shoes: 'cream' },
    correctAnswer: 'works',
    explanation:
      'Terracotta and Indigo Denim are muted blue-and-orange complements, softly grounded by warm Cream sneakers.',
  },
  {
    prompt: 'Check the undertones and contrast—does this combo work?',
    outfit: { hasJacket: false, jacket: 'black', top: 'navy', bottoms: 'black', shoes: 'cognac' },
    correctAnswer: 'swap',
    explanation:
      'Navy and Jet Black collide in darkness while warm Cognac shoes jar harshly against stark Black pants.',
    betterSwapNote: 'Swap Black bottoms to Stone or Charcoal, or switch shoes to crisp White.',
  },
  {
    prompt: 'Rate this earth-toned look:',
    outfit: { hasJacket: false, jacket: 'olive', top: 'cream', bottoms: 'olive', shoes: 'chocolate' },
    correctAnswer: 'works',
    explanation:
      'Cream, Olive, and Espresso share warm earth undertones with crisp light-to-dark value separation.',
  },
  {
    prompt: 'Would you keep this palette or swap a piece?',
    outfit: { hasJacket: false, jacket: 'charcoal', top: 'mustard', bottoms: 'forest-green', shoes: 'dusty-rose' },
    correctAnswer: 'swap',
    explanation:
      'Three separate accent colors (Mustard, Forest Green, and Dusty Rose) compete without any neutral anchor.',
    betterSwapNote: 'Anchor the look with White or Cream sneakers and Indigo or Stone bottoms.',
  },
  {
    prompt: 'Does this soft neutral stack hold together?',
    outfit: { hasJacket: false, jacket: 'camel', top: 'oatmeal', bottoms: 'stone', shoes: 'chocolate' },
    correctAnswer: 'works',
    explanation:
      'Stepping cleanly from Oatmeal to Stone and Espresso creates a calm tonal ladder within one warm neutral family.',
  },
  {
    prompt: 'Check the adjacent whites and contrast here:',
    outfit: { hasJacket: false, jacket: 'white', top: 'cream', bottoms: 'white', shoes: 'cognac' },
    correctAnswer: 'swap',
    explanation:
      'Warm Cream sitting directly above Pure White makes the Cream top read dingy instead of intentional.',
    betterSwapNote: 'Swap Pure White bottoms to Khaki, Stone, or Indigo Denim.',
  },
  {
    prompt: 'Rate this understated cool-toned pairing:',
    outfit: { hasJacket: false, jacket: 'navy', top: 'slate-blue', bottoms: 'charcoal', shoes: 'white' },
    correctAnswer: 'works',
    explanation:
      'Cool Slate Blue and Charcoal share crisp undertones while White low-tops lift the bottom half.',
  },
  {
    prompt: 'Keep as-is, or does this combination need a swap?',
    outfit: { hasJacket: false, jacket: 'black', top: 'terracotta', bottoms: 'khaki', shoes: 'black' },
    correctAnswer: 'swap',
    explanation:
      'Stark Jet Black footwear clashes against warm Khaki and Terracotta—warm Espresso or Cream shoes harmonize much better.',
    betterSwapNote: 'Swap Jet Black shoes to Espresso Brown or Cream.',
  },
  {
    prompt: 'How does this dark evening combo hold up?',
    outfit: { hasJacket: false, jacket: 'black', top: 'plum', bottoms: 'charcoal', shoes: 'black' },
    correctAnswer: 'works',
    explanation:
      'Deep Plum pairs seamlessly with cool Charcoal and Black for subtle, moody monochrome contrast.',
  },
  {
    prompt: 'Look closely at the top and bottoms here:',
    outfit: { hasJacket: false, jacket: 'navy', top: 'khaki', bottoms: 'khaki', shoes: 'stone' },
    correctAnswer: 'swap',
    explanation:
      'Identical Khaki on both top and bottoms with flat mid-tone Stone shoes creates a washed-out uniform effect.',
    betterSwapNote: 'Swap the top to Cream, Navy, or Olive to restore clear value separation.',
  },
  {
    prompt: 'Does this smart casual combo work?',
    outfit: { hasJacket: false, jacket: 'navy', top: 'sky-blue', bottoms: 'navy', shoes: 'cognac' },
    correctAnswer: 'works',
    explanation:
      'Light Chambray Blue and Navy create a clean tonal blue base while Cognac leather adds a sharp 10% warm complement.',
  },
  {
    prompt: 'Check the color balance on this bold pairing:',
    outfit: { hasJacket: false, jacket: 'olive', top: 'dusty-rose', bottoms: 'olive', shoes: 'mustard' },
    correctAnswer: 'swap',
    explanation:
      'Dusty Rose and Mustard clash in temperature and compete for attention—keep only one accent piece.',
    betterSwapNote: 'Swap Mustard shoes to crisp White or Cream to ground the Dusty Rose.',
  },
  {
    prompt: 'Rate this relaxed weekend combination:',
    outfit: { hasJacket: false, jacket: 'charcoal', top: 'forest-green', bottoms: 'stone', shoes: 'cream' },
    correctAnswer: 'works',
    explanation:
      'Deep Forest Green stands out effortlessly against light Stone trousers and soft Cream footwear.',
  },
  {
    prompt: 'Evaluate these dark layers together:',
    outfit: { hasJacket: false, jacket: 'black', top: 'chocolate', bottoms: 'black', shoes: 'navy' },
    correctAnswer: 'swap',
    explanation:
      'Mixing three competing darks (Espresso, Jet Black, and Navy) without any light break creates a muddy clash.',
    betterSwapNote: 'Switch Jet Black bottoms to Stone or Oatmeal, or swap the top to Cream.',
  },
  {
    prompt: 'Does this warm-cool pairing feel balanced?',
    outfit: { hasJacket: false, jacket: 'navy', top: 'camel', bottoms: 'indigo-denim', shoes: 'white' },
    correctAnswer: 'works',
    explanation:
      'Warm Camel and cool Indigo Denim form a classic complementary contrast finished cleanly by White shoes.',
  },
];

const PICK_BANK: Omit<PickQuestion, 'id' | 'kind'>[] = [
  {
    prompt: 'Pick the best matching shoes for a Navy knit and Khaki chinos:',
    missingSlot: 'shoes',
    baseOutfit: { hasJacket: false, jacket: 'navy', top: 'navy', bottoms: 'khaki', shoes: 'chocolate' },
    options: [
      {
        colorId: 'chocolate',
        isCorrect: true,
        feedback: 'Espresso Brown echoes Khaki’s warm undertone and grounds Navy cleanly.',
      },
      {
        colorId: 'black',
        isCorrect: false,
        feedback: 'Jet Black shoes feel stark against warm Khaki and compete darkly with Navy.',
      },
      {
        colorId: 'mustard',
        isCorrect: false,
        feedback: 'Mustard shoes blend awkwardly into Khaki while pulling loud focus downward.',
      },
    ],
    explanation:
      'Espresso Brown leather shares Khaki’s warm undertone while forming a classic warm–cool balance with Navy.',
  },
  {
    prompt: 'Choose the cleanest bottoms to balance a Terracotta sweater and Cream sneakers:',
    missingSlot: 'bottoms',
    baseOutfit: { hasJacket: false, jacket: 'olive', top: 'terracotta', bottoms: 'indigo-denim', shoes: 'cream' },
    options: [
      {
        colorId: 'indigo-denim',
        isCorrect: true,
        feedback: 'Indigo Denim creates muted blue-and-orange complementary contrast with Terracotta.',
      },
      {
        colorId: 'dusty-rose',
        isCorrect: false,
        feedback: 'Cool Dusty Rose clashes awkwardly with warm orange-red Terracotta.',
      },
      {
        colorId: 'white',
        isCorrect: false,
        feedback: 'Pure White bottoms right above warm Cream sneakers create a dingy white-on-cream clash.',
      },
    ],
    explanation:
      'Indigo Denim anchors warm Terracotta with timeless blue–orange complementary contrast while Cream shoes keep it relaxed.',
  },
  {
    prompt: 'Which bottoms work best with a Burgundy top and White low-tops?',
    missingSlot: 'bottoms',
    baseOutfit: { hasJacket: false, jacket: 'charcoal', top: 'burgundy', bottoms: 'charcoal', shoes: 'white' },
    options: [
      {
        colorId: 'charcoal',
        isCorrect: true,
        feedback: 'Charcoal acts as a cool true neutral so deep Burgundy reads sharp and intentional.',
      },
      {
        colorId: 'terracotta',
        isCorrect: false,
        feedback: 'Warm rust-orange Terracotta fights directly with cool wine-toned Burgundy.',
      },
      {
        colorId: 'burgundy',
        isCorrect: false,
        feedback: 'Matching identical Burgundy top and bottoms looks heavy and uniform-like.',
      },
    ],
    explanation:
      'Charcoal’s cool neutrality lets Burgundy act as a single refined accent while White shoes lift the silhouette.',
  },
  {
    prompt: 'Pick the best footwear for a Black tee and Jet Black trousers:',
    missingSlot: 'shoes',
    baseOutfit: { hasJacket: false, jacket: 'black', top: 'black', bottoms: 'black', shoes: 'white' },
    options: [
      {
        colorId: 'white',
        isCorrect: true,
        feedback: 'Crisp White sneakers add high-contrast minimalist polish without breaking the monochrome palette.',
      },
      {
        colorId: 'cognac',
        isCorrect: false,
        feedback: 'Warm orange-tan Cognac shoes clash starkly against solid Jet Black trousers.',
      },
      {
        colorId: 'chocolate',
        isCorrect: false,
        feedback: 'Dark Espresso Brown beside Jet Black reads like an accidental low-contrast mismatch.',
      },
    ],
    explanation:
      'Pure White creates crisp, deliberate contrast against Jet Black—unlike warm browns that clash with stark black.',
  },
  {
    prompt: 'Select the best top to pair with Olive fatigue pants and Espresso boots:',
    missingSlot: 'top',
    baseOutfit: { hasJacket: false, jacket: 'olive', top: 'cream', bottoms: 'olive', shoes: 'chocolate' },
    options: [
      {
        colorId: 'cream',
        isCorrect: true,
        feedback: 'Warm Cream brightens the upper half while matching the golden earth undertones of Olive and Espresso.',
      },
      {
        colorId: 'black',
        isCorrect: false,
        feedback: 'Jet Black feels harsh next to warm Espresso boots and leaves the entire outfit too dark.',
      },
      {
        colorId: 'dusty-rose',
        isCorrect: false,
        feedback: 'Cool Dusty Rose introduces temperature friction against warm Olive and Espresso.',
      },
    ],
    explanation:
      'Cream adds vital light contrast up top while staying completely aligned with Olive and Espresso’s warm earth undertones.',
  },
  {
    prompt: 'Pick the best shoes for Charcoal tailored trousers and a Camel knit:',
    missingSlot: 'shoes',
    baseOutfit: { hasJacket: false, jacket: 'charcoal', top: 'camel', bottoms: 'charcoal', shoes: 'chocolate' },
    options: [
      {
        colorId: 'chocolate',
        isCorrect: true,
        feedback: 'Espresso Brown ties back to the warm Camel knit while sitting effortlessly beneath Charcoal.',
      },
      {
        colorId: 'sky-blue',
        isCorrect: false,
        feedback: 'Light Chambray footwear introduces an unanchored cool accent at the feet.',
      },
      {
        colorId: 'mustard',
        isCorrect: false,
        feedback: 'Mustard shoes look too loud and fight with Camel instead of grounding the look.',
      },
    ],
    explanation:
      'Espresso Brown echoes the Camel knit’s warmth (subtle color repetition) and grounds Charcoal without harshness.',
  },
  {
    prompt: 'Choose the cleanest bottoms for a Forest Green sweater and Cream sneakers:',
    missingSlot: 'bottoms',
    baseOutfit: { hasJacket: false, jacket: 'forest-green', top: 'forest-green', bottoms: 'stone', shoes: 'cream' },
    options: [
      {
        colorId: 'stone',
        isCorrect: true,
        feedback: 'Light Stone breaks up dark Forest Green and transitions smoothly into warm Cream sneakers.',
      },
      {
        colorId: 'black',
        isCorrect: false,
        feedback: 'Jet Black makes the upper and lower halves overly dark and heavy against warm Cream shoes.',
      },
      {
        colorId: 'plum',
        isCorrect: false,
        feedback: 'Deep Plum adds a second heavy dark accent, leaving no neutral anchor.',
      },
    ],
    explanation:
      'Light Stone creates clean value contrast below dark Forest Green and bridges naturally into soft Cream shoes.',
  },
  {
    prompt: 'Which top completes Light Wash Denim and Pure White sneakers cleanly?',
    missingSlot: 'top',
    baseOutfit: { hasJacket: false, jacket: 'navy', top: 'navy', bottoms: 'light-denim', shoes: 'white' },
    options: [
      {
        colorId: 'navy',
        isCorrect: true,
        feedback: 'Deep Navy builds a crisp cool-tonal blue ladder with Light Wash Denim and Pure White.',
      },
      {
        colorId: 'chocolate',
        isCorrect: false,
        feedback: 'Heavy warm Espresso feels slightly discordant with crisp icy Light Wash Denim and optic White.',
      },
      {
        colorId: 'khaki',
        isCorrect: false,
        feedback: 'Mid-light Khaki matches the denim’s lightness too closely, flattening out the outfit.',
      },
    ],
    explanation:
      'Navy anchors airy Light Wash Denim inside one cool tonal blue family with strong dark-to-light contrast.',
  },
  {
    prompt: 'Pick the best shoes for Indigo Denim and a Cream crewneck:',
    missingSlot: 'shoes',
    baseOutfit: { hasJacket: false, jacket: 'navy', top: 'cream', bottoms: 'indigo-denim', shoes: 'cognac' },
    options: [
      {
        colorId: 'cognac',
        isCorrect: true,
        feedback: 'Warm Cognac leather complements cool Indigo Denim and harmonizes with warm Cream.',
      },
      {
        colorId: 'plum',
        isCorrect: false,
        feedback: 'Deep Plum introduces an unrelated cool dark tone that feels muddled under Indigo.',
      },
      {
        colorId: 'navy',
        isCorrect: false,
        feedback: 'Navy shoes blur straight into dark Indigo cuffs with no visual grounding.',
      },
    ],
    explanation:
      'Cognac leather delivers a classic 10% warm complementary accent against cool Indigo Denim while echoing Cream’s warmth.',
  },
  {
    prompt: 'Choose the best bottoms for a Sage shirt and White sneakers:',
    missingSlot: 'bottoms',
    baseOutfit: { hasJacket: false, jacket: 'charcoal', top: 'sage', bottoms: 'charcoal', shoes: 'white' },
    options: [
      {
        colorId: 'charcoal',
        isCorrect: true,
        feedback: 'Cool Charcoal grounds muted Sage cleanly and gives White sneakers crisp separation.',
      },
      {
        colorId: 'mustard',
        isCorrect: false,
        feedback: 'Warm Ochre/Mustard fights muted cool Sage and creates two competing mid-tone accents.',
      },
      {
        colorId: 'terracotta',
        isCorrect: false,
        feedback: 'Bright warm Terracotta overwhelms soft cool Sage without a dark anchor.',
      },
    ],
    explanation:
      'Charcoal matches Sage’s cool undertone and adds much-needed dark contrast between a mid-tone top and White shoes.',
  },
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function buildQuizDeck(mode: QuizMode): QuizQuestion[] {
  const rates: RateQuestion[] = RATE_BANK.map((q, idx) => ({
    ...q,
    id: `rate-${idx}`,
    kind: 'rate',
  }));

  const picks: PickQuestion[] = PICK_BANK.map((q, idx) => ({
    ...q,
    id: `pick-${idx}`,
    kind: 'pick',
    options: shuffle(q.options),
  }));

  if (mode === 'rate') return shuffle(rates);
  if (mode === 'pick') return shuffle(picks);

  // Interleave shuffled rate and pick questions for engaging variety
  const sRates = shuffle(rates);
  const sPicks = shuffle(picks);
  const mixed: QuizQuestion[] = [];
  const maxLen = Math.max(sRates.length, sPicks.length);
  for (let i = 0; i < maxLen; i++) {
    if (sRates[i]) mixed.push(sRates[i]);
    if (sPicks[i]) mixed.push(sPicks[i]);
  }
  return mixed;
}

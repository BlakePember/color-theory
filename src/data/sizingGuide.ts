export type SizingFilterId = 'all' | 'how-to-measure' | 'size-charts' | 'my-sizes';

export const SIZING_GUIDE_FILTERS: { id: SizingFilterId; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'how-to-measure', label: 'How to Measure' },
  { id: 'size-charts', label: 'Size Charts' },
  { id: 'my-sizes', label: 'My Predicted Sizes' },
];

export type MeasureDiagramId =
  | 'neck'
  | 'chest'
  | 'sleeve'
  | 'waist'
  | 'inseam'
  | 'shoulders';

export interface MeasureStepCard {
  id: MeasureDiagramId;
  number: string;
  title: string;
  usedFor: string;
  summary: string;
  steps: string[];
  proTip: string;
  watchOut: string;
}

export const HOW_TO_MEASURE_CARDS: MeasureStepCard[] = [
  {
    id: 'neck',
    number: '01',
    title: 'Neck',
    usedFor: 'Dress shirts, OCBDs & collar comfort',
    summary:
      'Wrap a flexible cloth tape around the base of your neck where a dress collar naturally rests, leaving one finger of breathing room.',
    steps: [
      'Stand tall looking straight ahead (do not tilt your chin up or down).',
      'Wrap the tape around the lower base of your neck, just below the Adam’s apple.',
      'Slide one index finger comfortably between your skin and the tape, then read the number.',
    ],
    proTip:
      'If you fall between half-inches (e.g., 15.75"), round UP to 16" so you can button the collar cleanly with a tie.',
    watchOut:
      'Pulling the tape tight with zero slack guarantees a choking collar after the shirt’s first wash.',
  },
  {
    id: 'chest',
    number: '02',
    title: 'Chest',
    usedFor: 'Suits, blazers, jackets, sweaters & tees',
    summary:
      'Measure horizontally around the fullest part of your chest with the tape kept level under your arms during a relaxed exhale.',
    steps: [
      'Stand naturally with your arms relaxed at your sides — do not puff your chest out.',
      'Wrap the tape high under your armpits, across the fullest part of the pectorals, and straight over the shoulder blades.',
      'Check in a mirror that the tape stays completely parallel to the floor all the way around.',
    ],
    proTip:
      'Your chest measurement in inches is your direct suit jacket baseline (e.g., a 40" chest typically wears a 40R blazer).',
    watchOut:
      'Letting the tape droop down across your mid-back artificially shrinks the reading by 1–2 inches.',
  },
  {
    id: 'sleeve',
    number: '03',
    title: 'Sleeve Length',
    usedFor: 'Dress shirts, tailored jackets & overcoats',
    summary:
      'Measure from the center back of your neck, across your shoulder point, and down a slightly bent arm to the wrist bone.',
    steps: [
      'Place the tape start at the center bone at the base of the back of your neck (a partner makes this much easier).',
      'Run the tape straight across the top of your shoulder to the outer shoulder bone edge.',
      'With your elbow bent slightly (~15–20°, hand on hip), continue down the outside of the arm to the wrist bone.',
    ],
    proTip:
      'Dress shirts sell in 2-inch brackets (32–33", 34–35", 36–37"). If you wear a watch, add ¼" on your watch wrist or pick the upper end.',
    watchOut:
      'Measuring with a dead-straight arm makes cuffs ride awkwardly up your forearm the moment you bend your elbows.',
  },
  {
    id: 'waist',
    number: '04',
    title: 'Waist (Natural vs. Trouser)',
    usedFor: 'High-rise tailored trousers vs. everyday jeans & chinos',
    summary:
      'Know both waistlines: your Natural Waist sits just above the navel for suits/high-rise pants, while your Trouser Waist sits lower where casual pants rest.',
    steps: [
      'Natural Waist: Bend slightly to one side to find your natural torso crease (roughly 1" above the navel) and measure level.',
      'Trouser Waist: Stand relaxed and measure around the exact waistband line where you wear your jeans or chinos.',
      'Keep one finger inside the tape and exhale normally — never suck your stomach in.',
    ],
    proTip:
      'Record BOTH numbers: use Trouser Waist for denim/chinos (minus ~1.5" for vanity sizing) and Natural Waist for tailored suiting.',
    watchOut:
      'Confusing your tagged jean size (e.g., "32") with your actual tape waist (~33.5–34") is the #1 cause of online trouser returns.',
  },
  {
    id: 'inseam',
    number: '05',
    title: 'Inseam',
    usedFor: 'Trousers, chinos, denim & dialing in trouser break',
    summary:
      'Measure straight down the inside of your leg from the crotch seam to your preferred ankle break — or measure your best-fitting pair flat.',
    steps: [
      'Easiest & most accurate method: Lay a pair of pants with your favorite hem length flat on a table.',
      'Smooth the inner leg flat without stretching the fabric.',
      'Measure straight from the center crotch seam intersection all the way down to the bottom edge of the cuff.',
    ],
    proTip:
      'Subtract ~0.5–1" for crisp No Break chinos/loafers, or keep your full length for Quarter-to-Half Break dress trousers.',
    watchOut:
      'Never measure your own inseam while bending over to look down — posture shifts the reading by 1–2 inches.',
  },
  {
    id: 'shoulders',
    number: '06',
    title: 'Shoulders',
    usedFor: 'Blazers, overcoats, leather jackets & crisp shirt seams',
    summary:
      'Measure straight across your upper back from the outer edge of one shoulder bone (acromion) to the other.',
    steps: [
      'Stand relaxed with shoulders dropped naturally (not hunched forward or pinched back).',
      'Locate the bony tip at the very top-outer corner of each shoulder where the arm joins the torso.',
      'Measure across the upper back from tip to tip, following the natural slight curve of the shoulders.',
    ],
    proTip:
      'Because jacket shoulders are nearly impossible to tailor later, compare this number against a brand’s garment shoulder spec before buying online.',
    watchOut:
      'Too narrow creates vertical shoulder divots; more than ½" too wide makes the sleeves droop past your natural frame.',
  },
];

export interface TopsSizeRow {
  size: 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL';
  chestIn: string;
  chestCm: string;
  waistIn: string;
  waistCm: string;
  neckIn: string;
}

export const TOPS_SIZE_CHART: TopsSizeRow[] = [
  { size: 'XS', chestIn: '33–35"', chestCm: '84–89 cm', waistIn: '27–29"', waistCm: '69–74 cm', neckIn: '14–14.5"' },
  { size: 'S', chestIn: '35–38"', chestCm: '89–97 cm', waistIn: '29–31"', waistCm: '74–79 cm', neckIn: '14.5–15"' },
  { size: 'M', chestIn: '38–41"', chestCm: '97–104 cm', waistIn: '31–34"', waistCm: '79–86 cm', neckIn: '15.5–16"' },
  { size: 'L', chestIn: '41–44"', chestCm: '104–112 cm', waistIn: '34–37"', waistCm: '86–94 cm', neckIn: '16–16.5"' },
  { size: 'XL', chestIn: '44–47"', chestCm: '112–119 cm', waistIn: '37–40"', waistCm: '94–102 cm', neckIn: '17–17.5"' },
  { size: 'XXL', chestIn: '47–50"', chestCm: '119–127 cm', waistIn: '40–44"', waistCm: '102–112 cm', neckIn: '18–18.5"' },
];

export interface SuitSizeRow {
  usSize: string;
  euSize: string;
  chestIn: string;
  chestCm: string;
  drop6Waist: string;
  alphaRef: string;
}

export const SUIT_SIZE_CHART: SuitSizeRow[] = [
  { usSize: '36', euSize: '46', chestIn: '35–36.5"', chestCm: '89–93 cm', drop6Waist: '30"', alphaRef: 'XS / S' },
  { usSize: '38', euSize: '48', chestIn: '37–38.5"', chestCm: '94–98 cm', drop6Waist: '32"', alphaRef: 'S / M' },
  { usSize: '40', euSize: '50', chestIn: '39–40.5"', chestCm: '99–103 cm', drop6Waist: '34"', alphaRef: 'M' },
  { usSize: '42', euSize: '52', chestIn: '41–42.5"', chestCm: '104–108 cm', drop6Waist: '36"', alphaRef: 'L' },
  { usSize: '44', euSize: '54', chestIn: '43–44.5"', chestCm: '109–113 cm', drop6Waist: '38"', alphaRef: 'XL' },
  { usSize: '46', euSize: '56', chestIn: '45–46.5"', chestCm: '114–118 cm', drop6Waist: '40"', alphaRef: 'XL / XXL' },
  { usSize: '48', euSize: '58', chestIn: '47–48.5"', chestCm: '119–123 cm', drop6Waist: '42"', alphaRef: 'XXL' },
];

export const SUIT_LENGTH_GUIDE: {
  code: 'S' | 'R' | 'L' | 'XL';
  label: string;
  heightUs: string;
  heightMetric: string;
  note: string;
}[] = [
  {
    code: 'S',
    label: 'Short',
    heightUs: "Under 5'7\"",
    heightMetric: '< 170 cm',
    note: 'Shorter jacket body (~28.5–29") & sleeve (~24") so legs stay elongated',
  },
  {
    code: 'R',
    label: 'Regular',
    heightUs: "5'7\" – 5'11\"",
    heightMetric: '170 – 181 cm',
    note: 'Standard classic proportion covering the seat cleanly',
  },
  {
    code: 'L',
    label: 'Long',
    heightUs: "6'0\" – 6'3\"",
    heightMetric: '182 – 191 cm',
    note: '+1.25–1.5" jacket length & longer sleeves for taller builds',
  },
  {
    code: 'XL',
    label: 'Extra Long',
    heightUs: "6'4\"+",
    heightMetric: '193+ cm',
    note: 'Extended torso & sleeve drop so jacket hem still covers the seat',
  },
];

export interface DressShirtSizeRow {
  neckIn: string;
  neckCm: string;
  standardSleeves: string;
  alphaRef: string;
  chestFit: string;
}

export const DRESS_SHIRT_SIZE_CHART: DressShirtSizeRow[] = [
  { neckIn: '14.5"', neckCm: '37 cm', standardSleeves: '32–33"', alphaRef: 'XS / S', chestFit: '34–36"' },
  { neckIn: '15"', neckCm: '38 cm', standardSleeves: '32–33" / 34–35"', alphaRef: 'S', chestFit: '36–38"' },
  { neckIn: '15.5"', neckCm: '39–40 cm', standardSleeves: '32–33" / 34–35"', alphaRef: 'M', chestFit: '38–40"' },
  { neckIn: '16"', neckCm: '41 cm', standardSleeves: '34–35" / 36–37"', alphaRef: 'M / L', chestFit: '40–42"' },
  { neckIn: '16.5"', neckCm: '42 cm', standardSleeves: '34–35" / 36–37"', alphaRef: 'L', chestFit: '42–44"' },
  { neckIn: '17"', neckCm: '43 cm', standardSleeves: '34–35" / 36–37"', alphaRef: 'XL', chestFit: '44–46"' },
  { neckIn: '17.5"', neckCm: '44–45 cm', standardSleeves: '36–37" / 37–38"', alphaRef: 'XL / XXL', chestFit: '46–48"' },
  { neckIn: '18"', neckCm: '46 cm', standardSleeves: '36–37" / 37–38"', alphaRef: 'XXL', chestFit: '48–50"' },
];

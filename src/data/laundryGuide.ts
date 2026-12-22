export type LaundryFilterId =
  | 'all'
  | 'symbols'
  | 'by-garment'
  | 'dry-cleaning'
  | 'stain-triage';

export const LAUNDRY_FILTERS: { id: LaundryFilterId; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'symbols', label: 'Care Symbols' },
  { id: 'by-garment', label: 'By Garment' },
  { id: 'dry-cleaning', label: 'Dry Cleaning' },
  { id: 'stain-triage', label: 'Stain Triage' },
];

export type CareSymbolId =
  | 'wash-cold'
  | 'wash-warm'
  | 'wash-gentle'
  | 'hand-wash'
  | 'do-not-wash'
  | 'tumble-low'
  | 'do-not-tumble'
  | 'line-dry'
  | 'dry-flat'
  | 'iron-low'
  | 'iron-med'
  | 'iron-high'
  | 'do-not-iron'
  | 'steam-safe'
  | 'bleach-non-chlorine'
  | 'do-not-bleach'
  | 'dry-clean-any'
  | 'dry-clean-p'
  | 'dry-clean-f'
  | 'do-not-dry-clean';

export type CareSymbolGroupId =
  | 'washing'
  | 'drying'
  | 'ironing'
  | 'bleaching'
  | 'dry-cleaning';

export interface CareSymbolItem {
  id: CareSymbolId;
  group: CareSymbolGroupId;
  name: string;
  shortMeaning: string;
  tip: string;
  caution?: boolean;
}

export const CARE_SYMBOL_GROUPS: {
  id: CareSymbolGroupId;
  title: string;
  subtitle: string;
}[] = [
  {
    id: 'washing',
    title: 'Washing (Washtub)',
    subtitle: 'Temperature dots or °C inside; underline bars mean gentler spin.',
  },
  {
    id: 'drying',
    title: 'Drying (Square)',
    subtitle: 'Circle inside = tumble dryer; lines inside = natural air drying.',
  },
  {
    id: 'ironing',
    title: 'Ironing & Steaming',
    subtitle: 'Dots indicate soleplate heat; steaming is safer for tailored wool.',
  },
  {
    id: 'bleaching',
    title: 'Bleaching (Triangle)',
    subtitle: 'Open or striped triangles permit brightening; crossed means none.',
  },
  {
    id: 'dry-cleaning',
    title: 'Dry Cleaning (Circle)',
    subtitle: 'Letters tell the cleaner which professional solvent is safe.',
  },
];

export const CARE_SYMBOLS: CareSymbolItem[] = [
  // Washing
  {
    id: 'wash-cold',
    group: 'washing',
    name: 'Machine Wash Cold (30°C)',
    shortMeaning: '85°F / 30°C max · 1 dot',
    tip: 'Safest default for darks, denim, cotton tees, and color retention.',
  },
  {
    id: 'wash-warm',
    group: 'washing',
    name: 'Machine Wash Warm (40°C)',
    shortMeaning: '105°F / 40°C max · 2 dots',
    tip: 'Good for white undershirts, OCBDs, and heavier cotton chinos.',
  },
  {
    id: 'wash-gentle',
    group: 'washing',
    name: 'Gentle / Delicate Cycle',
    shortMeaning: 'Single underline · Low agitation',
    tip: 'Reduced spin speed prevents twisting dress shirts and fine knits (double bar = extra delicate).',
  },
  {
    id: 'hand-wash',
    group: 'washing',
    name: 'Hand Wash Only',
    shortMeaning: 'Cool basin soak · No wringing',
    tip: 'Essential for cashmere, merino sweaters, silk knits, and delicate collars.',
  },
  {
    id: 'do-not-wash',
    group: 'washing',
    name: 'Do Not Wash',
    shortMeaning: 'No water immersion',
    tip: 'Structured wool suits, canvases, leather, and suede must never hit a washer.',
    caution: true,
  },

  // Drying
  {
    id: 'tumble-low',
    group: 'drying',
    name: 'Tumble Dry Low',
    shortMeaning: 'Low heat · 1 center dot',
    tip: 'Use low heat and pull garments slightly damp to prevent shrinkage.',
  },
  {
    id: 'do-not-tumble',
    group: 'drying',
    name: 'Do Not Tumble Dry',
    shortMeaning: 'Air dry only',
    tip: 'Dryer heat destroys wool, linen drape, raw denim length, and elastane stretch.',
    caution: true,
  },
  {
    id: 'line-dry',
    group: 'drying',
    name: 'Hang / Line Dry',
    shortMeaning: 'Drip or hanger dry',
    tip: 'Ideal for woven shirts, chinos, and jeans—use wide hangers to protect shoulders.',
  },
  {
    id: 'dry-flat',
    group: 'drying',
    name: 'Dry Flat',
    shortMeaning: 'Horizontal bar · Knits essential',
    tip: 'Reshape wet sweaters on a towel or mesh rack so gravity never stretches the neckline.',
  },

  // Ironing & Steaming
  {
    id: 'iron-low',
    group: 'ironing',
    name: 'Iron Low (110°C)',
    shortMeaning: '1 dot · Cool soleplate',
    tip: 'Safe for synthetics, silk, acrylic, and delicate blends (use a pressing cloth).',
  },
  {
    id: 'iron-med',
    group: 'ironing',
    name: 'Iron Medium (150°C)',
    shortMeaning: '2 dots · Moderate heat',
    tip: 'Best for wool trousers (with damp pressing cloth) and cotton/poly blends.',
  },
  {
    id: 'iron-high',
    group: 'ironing',
    name: 'Iron High (200°C)',
    shortMeaning: '3 dots · High heat + steam',
    tip: 'Crushes stubborn creases in 100% cotton OCBDs, poplin dress shirts, and heavy linen.',
  },
  {
    id: 'do-not-iron',
    group: 'ironing',
    name: 'Do Not Iron',
    shortMeaning: 'No direct hot plate',
    tip: 'Protects technical shells, waxed cotton, corduroy pile, and brushed cashmere.',
    caution: true,
  },
  {
    id: 'steam-safe',
    group: 'ironing',
    name: 'Steam Safe',
    shortMeaning: 'Vertical fabric steamer OK',
    tip: 'Quickest way to relax wrinkles on tailored suits, blazers, and merino without scorching.',
  },

  // Bleaching
  {
    id: 'bleach-non-chlorine',
    group: 'bleaching',
    name: 'Non-Chlorine Bleach Only',
    shortMeaning: 'Oxygen whitener safe',
    tip: 'Use color-safe oxygen bleach (OxiClean) to brighten whites without yellowing fibers.',
  },
  {
    id: 'do-not-bleach',
    group: 'bleaching',
    name: 'Do Not Bleach',
    shortMeaning: 'No chlorine or harsh whiteners',
    tip: 'Chlorine weakens wool, silk, spandex, and strips dye unevenly from dark fabrics.',
    caution: true,
  },

  // Dry Cleaning
  {
    id: 'dry-clean-any',
    group: 'dry-cleaning',
    name: 'Dry Clean Only',
    shortMeaning: 'Professional solvent cleaning',
    tip: 'Standard mark for structured tailoring, lined coats, and silk neckties.',
  },
  {
    id: 'dry-clean-p',
    group: 'dry-cleaning',
    name: 'Dry Clean — Mild Solvent (P)',
    shortMeaning: 'Perchloroethylene or hydrocarbon',
    tip: 'Most common tailoring tag—safe at standard dry cleaners; still clean sparingly.',
  },
  {
    id: 'dry-clean-f',
    group: 'dry-cleaning',
    name: 'Dry Clean — Gentle Solvent (F)',
    shortMeaning: 'Hydrocarbon solvent only',
    tip: 'Extra-gentle solvent required for sensitive dyes, coated fabrics, and delicate trims.',
  },
  {
    id: 'do-not-dry-clean',
    group: 'dry-cleaning',
    name: 'Do Not Dry Clean',
    shortMeaning: 'Solvents damage fabric',
    tip: 'Solvents dissolve polyurethane coatings, bonded seams, and certain rubberized prints.',
    caution: true,
  },
];

export interface GarmentCareCard {
  id: string;
  garment: string;
  methodBadge: string;
  methodTone: 'dry-clean' | 'cold-wash' | 'hand-wash' | 'specialty';
  frequency: string;
  dryingRule: string;
  summary: string;
  steps: string[];
  watchOut: string;
}

export const GARMENT_CARE_CARDS: GarmentCareCard[] = [
  {
    id: 'suits-blazers',
    garment: 'Suits & Blazers',
    methodBadge: 'Dry Clean Sparingly',
    methodTone: 'dry-clean',
    frequency: '1–2x per season (or visible spill)',
    dryingRule: 'Air 24 hrs on contoured wood hanger',
    summary:
      'Over-cleaning strips natural wool oils and wears down internal canvas structure. Maintenance between wears keeps tailoring looking sharp for a decade.',
    steps: [
      'Brush lapels, shoulders, and seat downwards with a soft horsehair garment brush after wear to lift dust before it settles.',
      'Hang on a wide, contoured wooden hanger and air out in an open room for 24 hours so creases release naturally.',
      'Use a vertical garment steamer lightly (keep nozzle 1–2 inches away) to relax wrinkles without pressing shine onto wool.',
    ],
    watchOut:
      'Never dry clean a suit after every wear—and always dry clean matching suit jacket and trousers together so the dye ages evenly.',
  },
  {
    id: 'dress-shirts-ocbds',
    garment: 'Dress Shirts & OCBDs',
    methodBadge: 'Cold Gentle Wash',
    methodTone: 'cold-wash',
    frequency: 'Every 1–2 wears',
    dryingRule: 'Hang dry · Press slightly damp',
    summary:
      'Skipping commercial shirt-laundry presses prevents cracked mother-of-pearl buttons and frayed collars while keeping cotton crisp.',
    steps: [
      'Unbutton completely—including collar points, cuffs, and sleeve gauntlet buttons—so spin cycles never pull thread shanks.',
      'Pre-treat the inner collar fold and underarms with a dab of gentle liquid detergent, then wash cold (30°C) on Gentle.',
      'Shake briskly, hang dry on a shaped hanger, and steam or iron on medium-high while still slightly damp.',
    ],
    watchOut:
      'Skip heavy dry-cleaner starch—it stiffens cotton fibers so they snap prematurely along the collar fold and cuff edges.',
  },
  {
    id: 'denim',
    garment: 'Denim (Raw & Washed Jeans)',
    methodBadge: 'Cold Inside-Out Wash',
    methodTone: 'cold-wash',
    frequency: 'Every 5–10 wears',
    dryingRule: 'Hang dry · Never high heat',
    summary:
      'Frequent hot washes strip indigo dye fast, dull natural whiskers, and cook any elastane stretch fibers out of the knees.',
    steps: [
      'Air out jeans on a hook overnight between wears and spot-clean minor marks with a damp cloth.',
      'When ready to wash, zip up, button, and turn completely inside-out to protect the outer twill face from marbling.',
      'Wash cold on a gentle cycle with dark-safe liquid detergent, then smooth seams and hang dry by the belt loops.',
    ],
    watchOut:
      'Never toss quality denim into a high-heat tumble dryer—it shrinks inseams up to an inch and creates warped leg twist.',
  },
  {
    id: 'knitwear',
    garment: 'Knitwear (Wool, Merino & Cashmere)',
    methodBadge: 'Hand Wash Cold / Dry Clean',
    methodTone: 'hand-wash',
    frequency: 'Every 4–6 wears (with undershirt)',
    dryingRule: 'Towel-roll press · Dry flat',
    summary:
      'Natural wool and cashmere are naturally odor-resistant; wearing a breathable cotton tee underneath cuts wash frequency in half.',
    steps: [
      'Soak 10–15 minutes in cool water with a capful of pH-neutral wool/cashmere wash (never standard enzyme detergent).',
      'Gently squeeze suds through the knit without agitating, rinse cool, then roll flat inside a clean bath towel to press out water.',
      'Lay flat on a dry towel or mesh rack, patting shoulders and sleeves back to shape; de-pill gently with a cashmere comb once dry.',
    ],
    watchOut:
      'Never hang wet (or dry!) sweaters on coat hangers—water weight stretches shoulders permanently; always fold knits on shelves.',
  },
  {
    id: 'cotton-stretch',
    garment: 'Everyday Cotton & Stretch Blends',
    methodBadge: 'Cold Wash · Low/Air Dry',
    methodTone: 'cold-wash',
    frequency: 'Every 1–3 wears',
    dryingRule: 'Hang dry or Tumble Low',
    summary:
      'Chinos, tees, polos, and stretch trousers last twice as long when you wash cold and cut out high-heat dryer cycles.',
    steps: [
      'Separate darks (navy, black, burgundy) from crisp whites and creams so light shades stay bright instead of dingy.',
      'Wash cold (30°C) inside-out—modern cold-water enzymes clean sweat and oils just as cleanly as hot water without fading dye.',
      'Pull chinos and tees out slightly damp, smooth seams by hand, and hang dry (or tumble dry low for 10 min only).',
    ],
    watchOut:
      'High dryer heat breaks down Spandex / Elastane fibers inside 98/2 stretch chinos and tees, causing wavy hems and baggy knees.',
  },
  {
    id: 'footwear-leather',
    garment: 'Footwear, Suede & Leather Goods',
    methodBadge: 'Brush, Tree & Condition',
    methodTone: 'specialty',
    frequency: 'Trees daily · Condition 1–2 mo',
    dryingRule: 'Room-temp air dry only',
    summary:
      'Leather is skin—moisture without rest rots linings and deepens toe creases, while basic cedar trees and brushing double shoe lifespan.',
    steps: [
      'Slip unvarnished cedar shoe trees into leather dress shoes, loafers, and boots right after wearing to pull out sweat and hold shape.',
      'Wipe minimalist leather sneakers with a damp microfiber cloth after outings; apply a thin coat of cream conditioner to smooth leather every 1–2 months.',
      'For suede loafers or chukkas, apply a breathable water-repellent protector spray before first wear and lift nap with a crepe/suede brush.',
    ],
    watchOut:
      'Never dry soaked leather shoes beside a radiator or heater—rapid heat cracks calfskin permanently; stuff with newspaper and air dry 24–48 hrs.',
  },
];

export interface DryCleanDecisionRow {
  category: string;
  verdict: 'Dry Clean' | 'Home Cold Wash' | 'Spot & Steam';
  why: string;
  cadence: string;
}

export const DRY_CLEAN_DECISION_TABLE: DryCleanDecisionRow[] = [
  {
    category: 'Structured Wool Suits, Tuxedos & Blazers',
    verdict: 'Dry Clean',
    why: 'Water shrinks wool shell and warps internal horsehair/fused chest canvas.',
    cadence: '1–2x / season (steam & brush between)',
  },
  {
    category: 'Silk Neckties, Bow Ties & Pocket Squares',
    verdict: 'Spot & Steam',
    why: 'Water rings stain silk; dry cleaners often flatten the rolled hand-stitched edge.',
    cadence: 'Specialist tie cleaner only if stained',
  },
  {
    category: 'Overcoats & Wool/Cashmere Topcoats',
    verdict: 'Dry Clean',
    why: 'Heavy lining and structured shoulders require solvent cleaning once a year.',
    cadence: 'End of winter before summer storage',
  },
  {
    category: '100% Cotton Dress Shirts, OCBDs & Chinos',
    verdict: 'Home Cold Wash',
    why: 'Water-soluble sweat cleans far better in a gentle cold wash than dry-cleaning solvent.',
    cadence: 'Every 1–3 wears · Hang dry',
  },
  {
    category: 'Merino & Cashmere Sweaters',
    verdict: 'Home Cold Wash',
    why: 'Cool basin hand-wash leaves cashmere softer than dry-cleaning chemicals.',
    cadence: 'Every 4–6 wears · Dry flat',
  },
  {
    category: 'Linen Shirts & Unstructured Linen Trousers',
    verdict: 'Home Cold Wash',
    why: 'Linen softens beautifully in cold gentle water; hang dry and steam damp.',
    cadence: 'Every 1–2 wears · Never hot dryer',
  },
];

export interface StainTriageItem {
  id: string;
  stain: string;
  firstMove: string;
  solution: string;
  neverDo: string;
}

export const STAIN_TRIAGE_ITEMS: StainTriageItem[] = [
  {
    id: 'oil-grease',
    stain: 'Oil, Grease & Food Dressing',
    firstMove: 'Blot excess gently with a clean napkin, then coat spot with clear dish soap or baking soda.',
    solution: 'Work 1 drop of clear dish soap gently with fingertips, wait 10 minutes, and rinse cold.',
    neverDo: 'Never wash warm or tumble dry before the oil spot is 100% gone—heat locks grease permanently.',
  },
  {
    id: 'sweat-collar',
    stain: 'Sweat & Yellow Collar / Pit Rings',
    firstMove: 'Flush with cold water promptly before salt and aluminum antiperspirant oxidize.',
    solution: 'Pre-soak 30 minutes in cool water with oxygen bleach (or 1:1 baking soda + water paste).',
    neverDo: 'Never use chlorine bleach—it reacts chemically with sweat proteins and makes yellow stains darker.',
  },
  {
    id: 'blood',
    stain: 'Blood',
    firstMove: 'Rinse immediately under cold running water from the backside of the fabric.',
    solution: 'Blot with cold salt water or dab 3% hydrogen peroxide on crisp white cotton.',
    neverDo: 'Never use warm or hot water—heat immediately cooks blood proteins into the weave.',
  },
  {
    id: 'wine-coffee',
    stain: 'Red Wine, Coffee & Tea',
    firstMove: 'Blot straight down with a clean white cloth or paper towel to lift liquid.',
    solution: 'Flush from the reverse side with cold water (or club soda), then dab mild liquid detergent.',
    neverDo: 'Never rub in circles—rubbing shreds cotton/wool nap and doubles the stain diameter.',
  },
  {
    id: 'ink',
    stain: 'Ballpoint Pen Ink',
    firstMove: 'Place folded paper towels directly beneath the stained layer so ink won’t bleed through.',
    solution: 'Dab gently with rubbing alcohol (isopropyl) on a cotton swab, moving to clean towel spots as ink transfers.',
    neverDo: 'Never soak the whole shirt before lifting ink—loose dye will spread across the fabric.',
  },
];

export const LONGEVITY_GOLDEN_RULES: { title: string; detail: string }[] = [
  {
    title: 'Always Blot — Never Rub',
    detail: 'Pressing straight down lifts pigment into a clean towel; scrubbing pushes stains deeper and pills fabric.',
  },
  {
    title: 'Never Heat-Dry a Stain',
    detail: 'Inspect treated garments in bright light before drying—dryer heat permanently bakes leftover stains into fibers.',
  },
  {
    title: 'Fold Knits, Hang Structured Jackets',
    detail: 'Always fold sweaters on shelves to prevent shoulder bumps, and support suits/coats on wide contoured wood hangers.',
  },
  {
    title: 'Give Wool & Leather 24 Hours of Rest',
    detail: 'Rotating shoes and tailored trousers every other day lets moisture evaporate so fibers bounce back cleanly.',
  },
];

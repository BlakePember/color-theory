export type FittingRoomFilterId =
  | 'all'
  | 'walk-away'
  | 'tailor-fixes'
  | 'checklist';

export const FITTING_ROOM_FILTERS: { id: FittingRoomFilterId; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'walk-away', label: 'Must Fit Off the Rack' },
  { id: 'tailor-fixes', label: 'Easy Tailor Fixes' },
  { id: 'checklist', label: 'Interactive Checklist' },
];

export interface WalkAwayRule {
  id: string;
  title: string;
  garmentScope: string;
  verdictBadge: string;
  mirrorTest: string;
  whyWalkAway: string;
  quickTip: string;
}

export const WALK_AWAY_RULES: WalkAwayRule[] = [
  {
    id: 'jacket-shoulders',
    title: 'Jacket Shoulders',
    garmentScope: 'Suits, Blazers & Coats',
    verdictBadge: 'Walk Away · Unfixable',
    mirrorTest:
      'Stand sideways and lean gently against the fitting room wall. The shoulder seam should sit right at the edge of your shoulder bone—no overhanging pad hitting the wall first, and no vertical dent ("shoulder divot") below the seam.',
    whyWalkAway:
      'Rebuilding a jacket’s shoulder structure requires dismantling the sleeves, canvas, and armholes—often costing $150–$250+ and rarely looking right.',
    quickTip:
      'Size the jacket to your shoulders first; the waist and sleeves can always be tailored later.',
  },
  {
    id: 'collar-gap',
    title: 'Collar Gap',
    garmentScope: 'Suits & Blazers',
    verdictBadge: 'Walk Away · High Risk',
    mirrorTest:
      'Fasten the top button, move your arms naturally, and check the mirror from a three-quarter angle. The jacket collar should hug your shirt collar smoothly with zero hollow gap at the back or sides of your neck.',
    whyWalkAway:
      'A persistent collar gap means the jacket’s chest balance or shoulder slope doesn’t match your posture—fixing it is expensive and unpredictable.',
    quickTip:
      'If the collar pulls away when you stand naturally, try a different cut or brand block.',
  },
  {
    id: 'jacket-length-stance',
    title: 'Jacket Length & Button Stance',
    garmentScope: 'Suits & Blazers',
    verdictBadge: 'Walk Away · Structural',
    mirrorTest:
      'With arms relaxed, the jacket hem should roughly cover your seat (near your thumb knuckle). Button the top button (or middle on 3-button): fabric should drape smoothly with zero tight "X" pulling crease.',
    whyWalkAway:
      'Shortening a jacket by more than ½ inch throws off pocket placement and proportions; a bad button stance or tight chest can’t be let out cleanly.',
    quickTip:
      'Short jackets make your torso look boxy—check Short (S), Regular (R), and Long (L) sizes before compromising.',
  },
  {
    id: 'trouser-rise-seat',
    title: 'Trouser Rise & Seat',
    garmentScope: 'Trousers, Chinos & Jeans',
    verdictBadge: 'Walk Away · Hard to Recut',
    mirrorTest:
      'Sit down in the fitting room, stand back up, and check the front and rear. The crotch and seat should sit cleanly with zero tight horizontal pulling ("whiskers"), pinching, or sagging extra fabric beneath the seat.',
    whyWalkAway:
      'While waistbands and legs are easy to alter, recutting the rise height or seat curve changes the entire trouser architecture.',
    quickTip:
      'Buy for a clean fit through the seat, thighs, and rise—then let a tailor dial in the waist and hem.',
  },
];

export interface TailorFixCard {
  id: string;
  title: string;
  difficultyBadge: 'Easy / $' | 'Moderate / $$';
  typicalCost: string;
  whatItFixes: string;
  watchOut: string;
  proTip: string;
}

export const EASY_TAILOR_FIXES: TailorFixCard[] = [
  {
    id: 'trouser-hem-break',
    title: 'Trouser Hem & Break',
    difficultyBadge: 'Easy / $',
    typicalCost: '$15 – $25',
    whatItFixes:
      'Shortens excess pant length to hit an exact No Break, Quarter Break, or Half Break—or adds a clean 1.5"–1.75" tailored turn-up cuff.',
    watchOut:
      'Never hem trousers barefoot or in sneakers if you plan to wear them with loafers or oxfords.',
    proTip:
      'Bring the actual shoes you’ll wear most with those pants to the tailor fitting.',
  },
  {
    id: 'jacket-sleeve-length',
    title: 'Jacket Sleeve Length',
    difficultyBadge: 'Easy / $',
    typicalCost: '$25 – $45',
    whatItFixes:
      'Dials sleeves to end cleanly at the wrist bone so ¼–½ inch of crisp dress shirt cuff peeks out when your arms hang naturally.',
    watchOut:
      'Easy ONLY on standard non-functional buttons. Functional "surgeon’s cuffs" must be shortened from the shoulder—turning an easy fix into a $120+ Moderate/Hard job.',
    proTip:
      'Check if the sleeve buttonholes are sewn shut before buying a jacket whose sleeves need shortening by over ½ inch.',
  },
  {
    id: 'waist-suppression-tapering',
    title: 'Waist Suppression & Tapering',
    difficultyBadge: 'Moderate / $$',
    typicalCost: '$35 – $65',
    whatItFixes:
      'Takes in a boxy blazer waist along the side/center seams for an athletic V-taper, or slims down wide trouser legs below the knee for a sharper line.',
    watchOut:
      'Don’t over-taper trousers past the point where fabric catches on your calves when walking or standing up.',
    proTip:
      'Subtle waist suppression on an off-the-rack jacket is the single highest-ROI upgrade in menswear.',
  },
  {
    id: 'shirt-darts-sides',
    title: 'Shirt Darts & Side Seams',
    difficultyBadge: 'Easy / $',
    typicalCost: '$20 – $35',
    whatItFixes:
      'Removes billowing "muffin-top" fabric around the lower torso and back when a dress shirt or OCBD is tucked into tailored trousers.',
    watchOut:
      'Make sure the collar and shoulders fit properly first—darts only clean up torso drape.',
    proTip:
      'Ask for two clean vertical back darts if the chest fits well and only the lower waist billows.',
  },
];

export type ChecklistGroupId = 'jackets' | 'shirts' | 'trousers';

export interface FittingChecklistItem {
  id: string;
  group: ChecklistGroupId;
  label: string;
  cue: string;
  critical?: boolean;
}

export const FITTING_CHECKLIST_GROUPS: {
  id: ChecklistGroupId;
  title: string;
  subtitle: string;
}[] = [
  {
    id: 'jackets',
    title: 'Jackets & Suits',
    subtitle: 'Check shoulders & collar first before evaluating sleeves or waist',
  },
  {
    id: 'shirts',
    title: 'Dress Shirts & OCBDs',
    subtitle: 'Test buttoned collar comfort, shoulder seam & tucked drape',
  },
  {
    id: 'trousers',
    title: 'Trousers & Chinos',
    subtitle: 'Always sit, walk & check pocket flare in the mirror',
  },
];

export const FITTING_CHECKLIST_ITEMS: FittingChecklistItem[] = [
  // Jackets & Suits
  {
    id: 'jk-shoulders',
    group: 'jackets',
    label: 'Shoulder seams end right at shoulder bone',
    cue: 'Zero overhang and zero shoulder divot against a wall',
    critical: true,
  },
  {
    id: 'jk-collar',
    group: 'jackets',
    label: 'Zero collar gap at back of neck',
    cue: 'Jacket collar hugs shirt collar smoothly when arms move',
    critical: true,
  },
  {
    id: 'jk-button',
    group: 'jackets',
    label: 'Top button fastens flat with no "X" crease',
    cue: 'Space for a flat fist between chest and fastened button',
    critical: true,
  },
  {
    id: 'jk-length',
    group: 'jackets',
    label: 'Jacket hem covers seat proportionally',
    cue: 'Roughly aligns with thumb knuckle when arms hang straight',
    critical: true,
  },
  {
    id: 'jk-sleeves',
    group: 'jackets',
    label: 'Sleeves show ¼–½" shirt cuff (or non-working buttons)',
    cue: 'Confirm buttons aren’t functional if shortening > ½ inch',
  },
  {
    id: 'jk-lapels',
    group: 'jackets',
    label: 'Lapels lie flat against chest',
    cue: 'No bowing outward when buttoned (bowing = chest too tight)',
  },

  // Dress Shirts
  {
    id: 'sh-collar',
    group: 'shirts',
    label: 'Two fingers fit inside buttoned collar',
    cue: 'Snug enough for a tie without pinching your neck',
    critical: true,
  },
  {
    id: 'sh-shoulders',
    group: 'shirts',
    label: 'Shoulder seams sit cleanly at shoulder joint',
    cue: 'Not pulled up onto the collarbone or drooping down the arm',
    critical: true,
  },
  {
    id: 'sh-sleeves',
    group: 'shirts',
    label: 'Cuffs hit wrist bone (base of thumb)',
    cue: 'Unbuttoned cuff shouldn’t swallow your palm; slight bend ease when reaching',
  },
  {
    id: 'sh-placket',
    group: 'shirts',
    label: 'Chest buttons lie flat without gaping',
    cue: 'Check sitting down—no horizontal strain between buttons',
  },
  {
    id: 'sh-tuck',
    group: 'shirts',
    label: 'Clean waist drape when tucked (or easy $25 dart fix)',
    cue: 'No excessive billowing around waistband',
  },

  // Trousers
  {
    id: 'tr-rise',
    group: 'trousers',
    label: 'Clean crotch & seat with zero pulling or sag',
    cue: 'No horizontal front whiskers or diaper-like extra seat fabric',
    critical: true,
  },
  {
    id: 'tr-waist',
    group: 'trousers',
    label: 'Waistband stays up comfortably without a belt',
    cue: 'No deep pinching; up to 1.5" easy to take in/let out',
  },
  {
    id: 'tr-pockets',
    group: 'trousers',
    label: 'Side pockets lie completely flat',
    cue: 'Flaring or gaping pockets mean hips/thighs are too tight',
    critical: true,
  },
  {
    id: 'tr-thigh',
    group: 'trousers',
    label: 'Pinch ~1 inch of ease on the side of the thigh',
    cue: 'Allows smooth sitting and clean vertical crease drape',
  },
  {
    id: 'tr-hem',
    group: 'trousers',
    label: 'Enough length for your target break',
    cue: 'Longer is fine ($20 hem); too short cannot be saved',
  },
];

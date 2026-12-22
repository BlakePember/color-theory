export type FoldingFilterId =
  | 'all'
  | 'everyday-folding'
  | 'ironing-steaming'
  | 'travel-packing';

export const FOLDING_FILTERS: { id: FoldingFilterId; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'everyday-folding', label: 'Everyday Folding' },
  { id: 'ironing-steaming', label: 'Ironing & Steaming' },
  { id: 'travel-packing', label: 'Travel & Suit Packing' },
];

export const ALWAYS_FOLD_ITEMS: { item: string; why: string }[] = [
  {
    item: 'Knitwear (Wool, Merino, Cashmere & Cotton Sweaters)',
    why: 'Gravity stretches damp or dry knit yarns permanently and leaves sharp shoulder hanger bumps.',
  },
  {
    item: 'Heavyweight Tees & Hoodies',
    why: 'Heavy jersey stretches out at the collar and shoulders on hangers; folds compactly in drawers.',
  },
  {
    item: 'Casual Denim & Jeans',
    why: 'Heavy twill holds its own shape—stacking folded saves closet rod space for tailoring.',
  },
];

export const ALWAYS_HANG_ITEMS: { item: string; why: string }[] = [
  {
    item: 'Suits, Blazers & Sport Coats',
    why: 'Use wide, contoured wooden hangers that mirror shoulder padding so chest canvas never collapses.',
  },
  {
    item: 'Dress Shirts & OCBDs',
    why: 'Fasten the top collar button (and every second button) so the placket stays straight and wrinkle-free.',
  },
  {
    item: 'Dress Trousers & Wool Pants',
    why: 'Clamp upright by the hem (gravity pulls creases out) or fold along the center crease over a felted bar.',
  },
  {
    item: 'Overcoats & Structured Outerwear',
    why: 'Heavy lined wool coats need broad shoulder support and breathing room between wears.',
  },
];

export type FoldDiagramId = 'tshirt' | 'sweater' | 'trousers' | 'dress-shirt';

export interface EverydayFoldCard {
  id: FoldDiagramId;
  title: string;
  badge: string;
  bestMethod: string;
  steps: string[];
  proTip: string;
}

export const EVERYDAY_FOLD_CARDS: EverydayFoldCard[] = [
  {
    id: 'tshirt',
    title: 'T-Shirts & Polos',
    badge: 'Flat Retail or File Fold',
    bestMethod: 'Drawers & shelves',
    steps: [
      'Lay face-down on a flat surface and smooth out shoulder seams and the hem with your palms.',
      'Fold both outer thirds inward toward the center spine, letting each sleeve fold neatly straight back along the side edge.',
      'Fold the bottom hem up to the collar for a crisp flat retail rectangle—or fold into thirds so it stands upright in a drawer (file fold).',
    ],
    proTip: 'File-folding tees upright lets you see every color at once without toppling the stack.',
  },
  {
    id: 'sweater',
    title: 'Sweaters & Knitwear',
    badge: 'Zero Shoulder Stretch',
    bestMethod: 'Shelf storage (never hang)',
    steps: [
      'Lay face-down on a clean flat surface and gently pat the collar, cuffs, and ribbed hem square.',
      'Fold both sleeves diagonally inward across the back so they lie flat without bunching at the armpits.',
      'Fold the sweater once in half horizontally from hem to collar so the knit rests smoothly in a low stack.',
    ],
    proTip: 'Keep knitwear stacks 3–4 sweaters tall max so the bottom cashmere or merino piece never gets crushed.',
  },
  {
    id: 'trousers',
    title: 'Trousers & Chinos',
    badge: 'Crease-Aligned',
    bestMethod: 'Shelves or luggage',
    steps: [
      'Fasten the button and zip the fly completely so the waistband lies flat.',
      'Hold by the cuffs and align the front and back creases (matching inseam to outseam) so the legs sit cleanly one atop the other.',
      'Lay flat, smooth from waistband to ankle, then fold once in half (or neatly into thirds for shelves and packing cubes).',
    ],
    proTip: 'Always empty front and rear pockets before folding so coins or receipts never press permanent marks.',
  },
  {
    id: 'dress-shirt',
    title: 'Dress Shirts & OCBDs',
    badge: 'Crisp Placket Fold',
    bestMethod: 'Travel & shelf stacks',
    steps: [
      'Fasten the top button and every other button down the front, then lay the shirt face-down and smooth flat.',
      'Fold one side in roughly a third of the width, then angle the sleeve cleanly straight down parallel to the folded edge; repeat on the other side.',
      'Fold the bottom hem up 3–4 inches, then fold the lower half cleanly up to meet the collar base so the collar stays crisp and upright.',
    ],
    proTip: 'Remove collar stays before ironing, then slip them back in before folding for travel so points stay razor-sharp.',
  },
];

export interface CoreIronTechniqueItem {
  id: string;
  title: string;
  tag: string;
  detail: string;
}

export const CORE_IRONING_TECHNIQUES: CoreIronTechniqueItem[] = [
  {
    id: 'prep',
    title: 'Prep First (Distilled Water & Damp Fabric)',
    tag: 'Setup',
    detail:
      'Always check the care tag, fill the iron with distilled water (prevents mineral spots and scale buildup), remove collar stays, and press garments while slightly damp—or mist lightly with a spray bottle so heat relaxes creases twice as fast.',
  },
  {
    id: 'strokes',
    title: 'Long Straight Strokes Along the Grain',
    tag: 'Motion',
    detail:
      'Glide steadily in long, straight passes parallel to the weave—never iron in circles, which stretches fibers diagonally out of shape. Keep the soleplate moving constantly so it never leaves a scorch mark.',
  },
  {
    id: 'buttons',
    title: 'Work Around Buttons—Never Over Them',
    tag: 'Precision',
    detail:
      'Angle the narrow pointed tip of the iron carefully between and around each button. Pressing directly over plastic or mother-of-pearl buttons melts resin, cracks shell, and embosses glossy rings through the placket.',
  },
  {
    id: 'shine',
    title: 'Prevent "Iron Sheen" on Dark Fabrics',
    tag: 'Protection',
    detail:
      'High direct heat flattens dark cotton twill, navy chinos, and wool blends into an irreversible glossy shine. Iron dark garments inside-out or place a thin damp cotton pressing cloth (or clean white handkerchief) between the iron and fabric.',
  },
  {
    id: 'cool-set',
    title: 'Let It Set (5–10 Minutes on a Hanger)',
    tag: 'Finish',
    detail:
      'Hang freshly pressed shirts and trousers immediately and let the steam dissipate for 5–10 minutes before putting them on—wearing a still-warm garment locks fresh elbow and lap creases back in instantly.',
  },
];

export interface FabricHeatRow {
  fabric: string;
  setting: string;
  dots: string;
  steamRule: string;
  watchOut: string;
}

export const FABRIC_HEAT_TABLE: FabricHeatRow[] = [
  {
    fabric: 'Linen & Heavy Cotton',
    setting: 'High (200°C)',
    dots: '•••',
    steamRule: 'Heavy steam + damp fabric',
    watchOut: 'Iron dark linen inside-out to keep its matte slub finish.',
  },
  {
    fabric: 'Cotton Poplin / Oxford',
    setting: 'Medium-High (175°C)',
    dots: '••–•••',
    steamRule: 'Steady steam + light mist',
    watchOut: 'Always remove plastic collar stays before pressing the collar.',
  },
  {
    fabric: 'Wool & Wool Blends',
    setting: 'Low-Medium (140°C)',
    dots: '••',
    steamRule: 'Damp pressing cloth required',
    watchOut: 'Never place a bare hot plate on worsted wool—it creates permanent shine.',
  },
  {
    fabric: 'Silk & Viscose / Rayon',
    setting: 'Low (110°C)',
    dots: '•',
    steamRule: 'Dry low heat · Inside-out',
    watchOut: 'Skip direct water spray on silk—droplets can leave stubborn water rings.',
  },
  {
    fabric: 'Synthetics (Poly / Nylon / Elastane)',
    setting: 'Lowest / Steam Only',
    dots: '•',
    steamRule: 'Vertical steamer preferred',
    watchOut: 'Excess heat melts synthetic fibers and ruins stretch recovery immediately.',
  },
];

export const IRON_SHIRT_STEPS: { step: number; area: string; instruction: string }[] = [
  {
    step: 1,
    area: 'Collar',
    instruction:
      'Lay the collar completely flat. Press the underside first, then the top—working from the outer tips inward toward the center so fabric never bunches into tiny corner creases.',
  },
  {
    step: 2,
    area: 'Yoke (Shoulders)',
    instruction:
      'Drape one shoulder panel at a time snugly over the narrow rounded nose of the ironing board and glide smoothly across the upper back yoke.',
  },
  {
    step: 3,
    area: 'Cuffs',
    instruction:
      'Unbutton every cuff and sleeve-gauntlet button completely. Press the inside face first, then flip and press the outside cleanly around the buttons.',
  },
  {
    step: 4,
    area: 'Sleeves',
    instruction:
      'Lay one sleeve flat aligned along the underarm seam, smooth both layers flat with your hand, and press from shoulder toward the cuff—stop just short of the top fold unless you want a sharp military crease.',
  },
  {
    step: 5,
    area: 'Front Placket & Panels',
    instruction:
      'Lay the button side flat and use the iron tip carefully between and around each button; then press the buttonhole panel smoothly from shoulder seam to hem.',
  },
  {
    step: 6,
    area: 'Back & Hang Immediately',
    instruction:
      'Drape the back panel across the board, press smoothly in straight vertical passes from the yoke down to the tail (avoiding pleats if box-pleated), and hang immediately to cool.',
  },
];

export const IRON_TROUSERS_STEPS: { step: number; area: string; instruction: string }[] = [
  {
    step: 1,
    area: 'Waistband & Pocket Bags',
    instruction:
      'Slip the waistband over the narrow nose of the ironing board. Pull the front pocket bags completely out and press them flat first so crumpled pocket fabric never leaves a boxy ridge across the front thigh.',
  },
  {
    step: 2,
    area: 'Legs & Center Crease',
    instruction:
      'Match the inseam and outseam cleanly together along each leg, lay flat on the board, and press from the hem upward toward the thigh (flip and repeat on both sides). Place a damp pressing cloth over wool dress trousers to lock in a crisp crease without iron sheen.',
  },
];

export interface TravelFoldMethod {
  id: string;
  name: string;
  bestForBadge: string;
  summary: string;
  howTo: string;
}

export const TRAVEL_FOLD_METHODS: TravelFoldMethod[] = [
  {
    id: 'ranger-roll',
    name: 'Ranger Roll (Tight Roll)',
    bestForBadge: 'Best for Tees, Underwear, Socks & Gym Gear',
    summary:
      'Compresses casual knits into tight self-locking cylinders that save huge carry-on volume and never unroll inside a backpack or weekender.',
    howTo:
      'Cuff the bottom 3 inches of a tee inside-out, fold both sides in to form a narrow strip, roll tightly from the collar down, then flip the bottom cuff back over the cylinder to lock it.',
  },
  {
    id: 'file-fold',
    name: 'File Folding (Packing Cubes)',
    bestForBadge: 'Best for Polos, Chinos & Knitwear',
    summary:
      'Stands folded garments upright side-by-side inside a compression packing cube so you can grab any piece without digging through layers.',
    howTo:
      'Fold each garment into a uniform narrow rectangle matching your cube’s height and stand them spine-up like books in a library row.',
  },
  {
    id: 'bundle-wrap',
    name: 'Bundle Wrapping',
    bestForBadge: 'Best for Dress Shirts & Tailored Trousers',
    summary:
      'Wraps structured shirts and trousers smoothly around a soft central pillow (such as a pouch of tees or socks), replacing sharp 180° folds with gentle curves.',
    howTo:
      'Layer jackets, shirts, and trousers flat in a cross pattern, set your soft core pouch in the center, and fold sleeves, tails, and pant legs snugly over the core one layer at a time.',
  },
];

export const SUIT_PACK_STEPS: { step: number; title: string; detail: string }[] = [
  {
    step: 1,
    title: 'Pop One Shoulder Inside-Out',
    detail:
      'Hold the jacket upright by the shoulders (or lay flat) and gently invert one shoulder completely inside-out while keeping the sleeve tucked straight inside.',
  },
  {
    step: 2,
    title: 'Tuck Shoulder Into Shoulder',
    detail:
      'Slide the right-side-out shoulder neatly into the inverted shoulder so the lapel edges align and the smooth interior lining faces outward—shielding the outer wool from abrasion.',
  },
  {
    step: 3,
    title: 'Align & Soft-Fold in Half',
    detail:
      'Smooth both sleeves and the lapels flat along the length of the jacket, then fold once gently in half horizontally (place a rolled sweater or tee right across the fold to eliminate hard creases).',
  },
  {
    step: 4,
    title: 'Bag & Lay Flat on Top',
    detail:
      'Slip the folded jacket into a breathable garment folder or dry-cleaner plastic sleeve (reduces friction) and rest it flat on the very top layer of your carry-on.',
  },
];

export const TRAVEL_PACKING_HACKS: {
  id: string;
  title: string;
  tag: string;
  detail: string;
}[] = [
  {
    id: 'collar-belt',
    title: 'Rolled Belt Inside Dress Shirt Collar',
    tag: 'Dress Shirts',
    detail:
      'Keep your collar stays inserted, button the top collar button, and coil a rolled leather belt neatly inside the neck ring so luggage pressure never flattens or creases the collar band.',
  },
  {
    id: 'shoe-stuff',
    title: 'Stuff Dress Shoes & Pack Heel-to-Toe',
    tag: 'Dress Shoes',
    detail:
      'Stuff rolled socks or underwear inside dress shoes and loafers (or insert lightweight travel shoe trees) to hold toe shape, slip into cotton shoe bags, and pack heel-to-toe at the bottom near the suitcase wheels.',
  },
  {
    id: 'hotel-shower',
    title: '10-Minute Hotel Shower Steam Hack',
    tag: 'Hotel Arrival',
    detail:
      'Unpack and hang suits and shirts the moment you check in. If you forgot a travel steamer, hang wrinkled pieces on the bathroom door hook and run a hot shower for 10 minutes with the door closed to relax travel creases naturally.',
  },
];

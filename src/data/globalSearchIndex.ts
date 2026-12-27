import { ACCESSORY_GUIDE_CARDS } from './accessoryGuide';
import { ClosetItem, getClosetGarmentLabel } from './closet';
import { getColor } from './colors';
import {
  EYE_COLOR_CHEAT_SHEET,
  POLARIZED_TINT_CHEAT_SHEET,
} from './eyeColorGuide';
import { FABRIC_MATERIALS, SMART_TAG_BLENDS } from './fabricsGuide';
import { FIT_GUIDE_CARDS } from './fitGuide';
import {
  EASY_TAILOR_FIXES,
  FittingRoomFilterId,
  WALK_AWAY_RULES,
} from './fittingRoomGuide';
import {
  CORE_IRONING_TECHNIQUES,
  EVERYDAY_FOLD_CARDS,
  FoldingFilterId,
} from './foldingGuide';
import { FORMALWEAR_GUIDE_CARDS } from './formalwearGuide';
import {
  CONCENTRATION_LEVELS,
  SEASONAL_SCENT_PROFILES,
} from './fragrancesGuide';
import {
  FACE_SHAPE_HAIRCUTS,
  FACIAL_HAIR_GUIDE_RULES,
  MENS_HAIRSTYLES,
} from './groomingGuide';
import { GUIDE_RULES } from './guideRules';
import {
  GARMENT_CARE_CARDS,
  LaundryFilterId,
  STAIN_TRIAGE_ITEMS,
} from './laundryGuide';
import { LAYERING_MODULES } from './layeringGuide';
import { PATTERN_GUIDE_CARDS } from './patternGuide';
import { BODY_SHAPES } from './personalProfile';
import { SavedOutfit } from './savedOutfits';
import { HOW_TO_MEASURE_CARDS, SizingFilterId } from './sizingGuide';
import { TIE_KNOT_GUIDES } from './tieKnotsGuide';
import { SKIN_UNDERTONE_GUIDES } from './undertonesGuide';
import {
  STRAP_HARDWARE_RULES,
  WATCH_STYLE_CARDS,
  WatchesFilterId,
} from './watchesGuide';
import type { GuideSection } from '../components/GuideTab';

export type SearchResultGroup =
  | 'Saved Outfits'
  | 'My Closet'
  | 'Style Guide · Tailoring & Details'
  | 'Style Guide · Foundations'
  | 'Style Guide · Personal Style'
  | 'Style Guide · Care'
  | 'Tools & Studio';

export type GlobalSearchTarget =
  | {
      kind: 'guide';
      section: GuideSection;
      foldingFilter?: FoldingFilterId;
      fittingRoomFilter?: FittingRoomFilterId;
      watchesFilter?: WatchesFilterId;
      laundryFilter?: LaundryFilterId;
      sizingFilter?: SizingFilterId;
      anchorId?: string;
    }
  | {
      kind: 'tab';
      tab: 'sandbox' | 'colors' | 'quiz';
      sandboxView?: 'builder' | 'saved' | 'closet' | 'trip';
      openPersonalize?: boolean;
    }
  | {
      kind: 'saved-outfit';
      outfit: SavedOutfit;
    }
  | {
      kind: 'closet-item';
      item: ClosetItem;
    };

export interface GlobalSearchItem {
  id: string;
  title: string;
  snippet: string;
  group: SearchResultGroup;
  categoryBadge: string;
  keywords: string[];
  swatchHex?: string;
  target: GlobalSearchTarget;
}

export const POPULAR_SEARCH_CHIPS: string[] = [
  'Black Tie',
  'Collar Gap',
  'Dive Watch',
  'Suit Fold',
  'Stain Triage',
  'Green Eyes',
];

function buildStaticSearchIndex(): GlobalSearchItem[] {
  const items: GlobalSearchItem[] = [];

  // --- STYLE GUIDE: FOUNDATIONS ---
  for (const rule of GUIDE_RULES) {
    items.push({
      id: `guide-color-${rule.id}`,
      title: rule.title,
      snippet: rule.subtitle,
      group: 'Style Guide · Foundations',
      categoryBadge: 'Style Guide · Foundations',
      keywords: ['color theory', 'matching', 'rules', rule.title, rule.subtitle, rule.summary],
      target: { kind: 'guide', section: 'color' },
    });
  }

  for (const mod of LAYERING_MODULES) {
    items.push({
      id: `guide-layer-${mod.id}`,
      title: mod.title,
      snippet: mod.subtitle,
      group: 'Style Guide · Foundations',
      categoryBadge: 'Style Guide · Foundations',
      keywords: ['layering', '3-layer', 'collars', 'value contrast', mod.title, mod.subtitle, mod.summary],
      target: { kind: 'guide', section: 'layering' },
    });
  }

  for (const pat of PATTERN_GUIDE_CARDS) {
    items.push({
      id: `guide-pat-${pat.id}`,
      title: pat.title,
      snippet: pat.subtitle,
      group: 'Style Guide · Foundations',
      categoryBadge: 'Style Guide · Foundations',
      keywords: [
        'patterns',
        'plaid',
        'stripes',
        'gingham',
        'herringbone',
        'scale rule',
        pat.title,
        pat.subtitle,
        pat.summary,
      ],
      target: { kind: 'guide', section: 'patterns' },
    });
  }

  for (const fit of FIT_GUIDE_CARDS) {
    items.push({
      id: `guide-fit-${fit.id}`,
      title: fit.title,
      snippet: fit.subtitle,
      group: 'Style Guide · Foundations',
      categoryBadge: 'Style Guide · Foundations',
      keywords: [
        'fits',
        'proportions',
        'trouser break',
        'rule of thirds',
        'sleeve length',
        fit.title,
        fit.subtitle,
        fit.summary,
      ],
      target: { kind: 'guide', section: 'fits' },
    });
  }

  for (const shape of BODY_SHAPES) {
    items.push({
      id: `guide-body-${shape.id}`,
      title: `${shape.label} Body Shape`,
      snippet: shape.goal,
      group: 'Style Guide · Foundations',
      categoryBadge: 'Style Guide · Foundations',
      keywords: [
        'body shape',
        'build',
        'silhouette',
        'proportions',
        shape.label,
        shape.proportionSummary,
        shape.goal,
      ],
      target: { kind: 'guide', section: 'fits', anchorId: 'body-shapes-module' },
    });
  }

  // Sizing & Measurements Guide
  items.push({
    id: 'guide-sizing-my-sizes',
    title: 'Sizing & Measurements — My Predicted Sizes',
    snippet: 'View your live Tape-Verified or Height/Weight size predictions for Tops, Dress Shirts, Suits, Trousers & Shoes.',
    group: 'Style Guide · Foundations',
    categoryBadge: 'Style Guide · Foundations',
    keywords: [
      'sizing',
      'measurements',
      'my predicted sizes',
      'size predictor',
      'my measurements',
      'tape verified',
      'suit size',
      'shoe size',
    ],
    target: {
      kind: 'guide',
      section: 'sizing',
      sizingFilter: 'my-sizes',
      anchorId: 'sizing-my-predicted-sizes',
    },
  });

  for (const mcard of HOW_TO_MEASURE_CARDS) {
    items.push({
      id: `guide-measure-${mcard.id}`,
      title: `How to Measure Your ${mcard.title}`,
      snippet: mcard.summary,
      group: 'Style Guide · Foundations',
      categoryBadge: 'Style Guide · Foundations',
      keywords: [
        'sizing',
        'measurements',
        'how to measure',
        `measure ${mcard.id}`,
        mcard.id,
        mcard.title,
        mcard.usedFor,
        mcard.proTip,
      ],
      target: {
        kind: 'guide',
        section: 'sizing',
        sizingFilter: 'how-to-measure',
        anchorId: `measure-${mcard.id}`,
      },
    });
  }

  items.push(
    {
      id: 'guide-sizing-vanity',
      title: 'Vanity Sizing & Online Shopping Garment Chart Tip',
      snippet: 'Why a tagged "32" jean waist often measures 33.5–34" actual inches and how to compare saved tape specs.',
      group: 'Style Guide · Foundations',
      categoryBadge: 'Style Guide · Foundations',
      keywords: [
        'vanity sizing',
        '32 waist',
        'online shopping',
        'garment chart',
        'denim waist',
        'sizing',
        'measurements',
      ],
      target: {
        kind: 'guide',
        section: 'sizing',
        sizingFilter: 'size-charts',
        anchorId: 'sizing-vanity-tip',
      },
    },
    {
      id: 'guide-sizing-suit-chart',
      title: 'Suit & Blazer Size Chart (36–48 & S / R / L / XL)',
      snippet: 'US/UK vs. EU jacket chest numbers, Drop-6 trouser waist, and Short/Regular/Long/XL height cutoffs.',
      group: 'Style Guide · Foundations',
      categoryBadge: 'Style Guide · Foundations',
      keywords: [
        'suit size',
        'blazer size',
        '40r',
        '38r',
        '42l',
        'short regular long',
        'drop 6',
        'size chart',
        'sizing',
      ],
      target: {
        kind: 'guide',
        section: 'sizing',
        sizingFilter: 'size-charts',
        anchorId: 'chart-suits',
      },
    },
    {
      id: 'guide-sizing-tops-shirt-chart',
      title: 'Tops (XS–XXL) & Dress Shirt (Neck / Sleeve) Size Charts',
      snippet: 'Universal body chest/waist ranges for tees/knits plus neck-to-sleeve dress shirt pairings.',
      group: 'Style Guide · Foundations',
      categoryBadge: 'Style Guide · Foundations',
      keywords: [
        'tops size chart',
        'dress shirt size',
        'neck sleeve',
        'xs s m l xl xxl',
        'size chart',
        'sizing',
      ],
      target: {
        kind: 'guide',
        section: 'sizing',
        sizingFilter: 'size-charts',
        anchorId: 'chart-tops',
      },
    },
    {
      id: 'guide-sizing-footwear-chart',
      title: 'Footwear Shoe Size Conversion Chart (US / UK / EU / CM)',
      snippet: 'Instant men’s shoe conversion table from US 7–14 across UK, EU, and foot length in centimeters.',
      group: 'Style Guide · Foundations',
      categoryBadge: 'Style Guide · Foundations',
      keywords: [
        'shoe size',
        'footwear size',
        'us uk eu cm',
        'shoe conversion',
        'brannock',
        'sizing',
      ],
      target: {
        kind: 'guide',
        section: 'sizing',
        sizingFilter: 'size-charts',
        anchorId: 'chart-footwear',
      },
    }
  );

  for (const fab of FABRIC_MATERIALS) {
    items.push({
      id: `guide-fab-${fab.id}`,
      title: fab.subLabel ? `${fab.name} (${fab.subLabel})` : fab.name,
      snippet: fab.description,
      group: 'Style Guide · Foundations',
      categoryBadge: 'Style Guide · Foundations',
      keywords: [
        'fabrics',
        'materials',
        'tags',
        fab.name,
        fab.subLabel ?? '',
        fab.seasonality,
        fab.formality,
        ...fab.bestFor,
      ],
      swatchHex: fab.swatchHex,
      target: { kind: 'guide', section: 'fabrics' },
    });
  }

  for (const blend of SMART_TAG_BLENDS) {
    items.push({
      id: `guide-blend-${blend.id}`,
      title: `${blend.tagRatio} — ${blend.nickname}`,
      snippet: blend.whyItWorks,
      group: 'Style Guide · Foundations',
      categoryBadge: 'Style Guide · Foundations',
      keywords: ['fabric blend', 'clothing tag', 'spandex', 'elastane', blend.tagRatio, blend.nickname, blend.garments],
      target: { kind: 'guide', section: 'fabrics' },
    });
  }

  // --- STYLE GUIDE: TAILORING & DETAILS ---
  for (const card of FORMALWEAR_GUIDE_CARDS) {
    items.push({
      id: `guide-formal-${card.id}`,
      title: card.title,
      snippet: card.subtitle,
      group: 'Style Guide · Tailoring & Details',
      categoryBadge: 'Style Guide · Tailoring & Details',
      keywords: [
        'dress codes',
        'formalwear',
        'suits',
        'tuxedo',
        'black tie',
        'white tie',
        'cocktail',
        'business formal',
        'buttoning',
        card.title,
        card.subtitle,
        card.summary,
      ],
      target: { kind: 'guide', section: 'formalwear' },
    });

    if (card.dressCodes) {
      for (const tier of card.dressCodes) {
        items.push({
          id: `guide-dresscode-${tier.id}`,
          title: `${tier.title} Dress Code`,
          snippet: tier.summary,
          group: 'Style Guide · Tailoring & Details',
          categoryBadge: 'Style Guide · Tailoring & Details',
          keywords: [
            'dress code',
            'formal attire',
            tier.title,
            tier.tier,
            tier.jacket,
            tier.neckwear,
            tier.footwear,
          ],
          target: { kind: 'guide', section: 'formalwear' },
        });
      }
    }
  }

  // Fitting Room & Tailor's Checklist
  items.push({
    id: 'guide-fitting-checklist-overview',
    title: "Fitting Room & Tailor's Interactive Checklist",
    snippet: 'Tap-to-check mirror guide for Jackets, Suits, Dress Shirts & Trousers before buying.',
    group: 'Style Guide · Tailoring & Details',
    categoryBadge: 'Style Guide · Tailoring & Details',
    keywords: [
      'fitting room',
      'tailor checklist',
      'alterations',
      'mirror check',
      'buying a suit',
      'must fit off the rack',
    ],
    target: {
      kind: 'guide',
      section: 'fitting-room',
      fittingRoomFilter: 'checklist',
      anchorId: 'fitting-interactive-checklist',
    },
  });

  for (const rule of WALK_AWAY_RULES) {
    items.push({
      id: `guide-walkaway-${rule.id}`,
      title: `${rule.title} (Must Fit Off the Rack)`,
      snippet: rule.mirrorTest,
      group: 'Style Guide · Tailoring & Details',
      categoryBadge: 'Style Guide · Tailoring & Details',
      keywords: [
        'fitting room',
        'walk away',
        'tailor',
        'alteration',
        rule.title,
        rule.garmentScope,
        rule.whyWalkAway,
      ],
      target: {
        kind: 'guide',
        section: 'fitting-room',
        fittingRoomFilter: 'walk-away',
        anchorId: `fitting-${rule.id}`,
      },
    });
  }

  for (const fix of EASY_TAILOR_FIXES) {
    items.push({
      id: `guide-tailorfix-${fix.id}`,
      title: `${fix.title} (${fix.difficultyBadge})`,
      snippet: fix.whatItFixes,
      group: 'Style Guide · Tailoring & Details',
      categoryBadge: 'Style Guide · Tailoring & Details',
      keywords: [
        'tailor fix',
        'alterations',
        'hem',
        'surgeon cuffs',
        'darts',
        'waist suppression',
        fix.title,
        fix.whatItFixes,
        fix.watchOut,
      ],
      target: {
        kind: 'guide',
        section: 'fitting-room',
        fittingRoomFilter: 'tailor-fixes',
        anchorId: `fitting-${fix.id}`,
      },
    });
  }

  // Watches & Straps
  for (const w of WATCH_STYLE_CARDS) {
    items.push({
      id: `guide-watch-${w.id}`,
      title: `${w.name} — Watches & Straps`,
      snippet: `${w.formalityBadge} · ${w.bestPairings}`,
      group: 'Style Guide · Tailoring & Details',
      categoryBadge: 'Style Guide · Tailoring & Details',
      keywords: [
        'watches',
        'watch',
        'straps',
        w.name,
        w.formalityBadge,
        w.bestPairings,
        w.strapPairing,
      ],
      target: {
        kind: 'guide',
        section: 'watches',
        watchesFilter: 'styles',
        anchorId: `watch-style-${w.id}`,
      },
    });
  }

  items.push({
    id: 'guide-watch-sizing',
    title: 'Watch Case Size vs. Wrist Size & Lug-to-Lug Rule',
    snippet: '36–38mm for small wrists, 38–40mm average, 40–42mm+ larger — lugs should never overhang.',
    group: 'Style Guide · Tailoring & Details',
    categoryBadge: 'Style Guide · Tailoring & Details',
    keywords: [
      'watch size',
      'wrist size',
      'lug to lug',
      '36mm',
      '38mm',
      '40mm',
      '42mm',
      'proportions',
    ],
    target: {
      kind: 'guide',
      section: 'watches',
      watchesFilter: 'sizing',
      anchorId: 'watches-sizing',
    },
  });

  for (const srule of STRAP_HARDWARE_RULES) {
    items.push({
      id: `guide-watchstrap-${srule.id}`,
      title: srule.title,
      snippet: srule.summary,
      group: 'Style Guide · Tailoring & Details',
      categoryBadge: 'Style Guide · Tailoring & Details',
      keywords: ['watch strap', 'metals', 'leather match', 'nato', 'canvas', srule.title, srule.tag],
      target: {
        kind: 'guide',
        section: 'watches',
        watchesFilter: 'straps-metals',
        anchorId: 'watches-straps-metals',
      },
    });
  }

  for (const acc of ACCESSORY_GUIDE_CARDS) {
    items.push({
      id: `guide-acc-${acc.id}`,
      title: acc.title,
      snippet: acc.subtitle,
      group: 'Style Guide · Tailoring & Details',
      categoryBadge: 'Style Guide · Tailoring & Details',
      keywords: ['accessories', 'leather rule', 'metal rule', 'pocket square', 'belt', acc.title, acc.subtitle],
      target: { kind: 'guide', section: 'accessories' },
    });
  }

  for (const knot of TIE_KNOT_GUIDES) {
    items.push({
      id: `guide-knot-${knot.id}`,
      title: `How to Tie a ${knot.title}`,
      snippet: `${knot.difficulty} · ${knot.sizeSymmetry} — Best for ${knot.bestCollars}`,
      group: 'Style Guide · Tailoring & Details',
      categoryBadge: 'Style Guide · Tailoring & Details',
      keywords: ['tie knot', 'how to tie a tie', 'necktie', 'bow tie', knot.title, knot.bestCollars],
      target: { kind: 'guide', section: 'knots' },
    });
  }

  // --- STYLE GUIDE: PERSONAL STYLE ---
  for (const ut of SKIN_UNDERTONE_GUIDES) {
    items.push({
      id: `guide-undertone-${ut.id}`,
      title: `${ut.title} — Undertones Guide`,
      snippet: ut.summary,
      group: 'Style Guide · Personal Style',
      categoryBadge: 'Style Guide · Personal Style',
      keywords: ['undertones', 'skin tone', 'vein test', 'silver vs gold', ut.title, ut.summary, ut.hardware],
      target: { kind: 'guide', section: 'undertones' },
    });
  }

  for (const eye of EYE_COLOR_CHEAT_SHEET) {
    items.push({
      id: `guide-eye-${eye.id}`,
      title: `Make ${eye.title} Pop`,
      snippet: eye.tagline,
      group: 'Style Guide · Personal Style',
      categoryBadge: 'Style Guide · Personal Style',
      keywords: [
        'eye color',
        'eyes pop',
        'eyewear',
        'glasses',
        eye.title,
        eye.tagline,
        eye.whyItWorks,
        eye.recommendedFrame,
      ],
      target: { kind: 'guide', section: 'eyewear' },
    });
  }

  items.push({
    id: 'guide-polarized-lenses',
    title: 'Polarized vs. Non-Polarized Sunglasses & Lens Tints',
    snippet: 'Glare reduction, LCD screen & black-ice watch-outs, plus Smoke, G-15, Amber & Mirrored tints.',
    group: 'Style Guide · Personal Style',
    categoryBadge: 'Style Guide · Personal Style',
    keywords: [
      'polarized',
      'sunglasses',
      'lens tint',
      'g-15',
      'smoke',
      'mirrored',
      'glare',
      ...POLARIZED_TINT_CHEAT_SHEET.map((t) => t.label),
    ],
    target: { kind: 'guide', section: 'eyewear' },
  });

  for (const frag of SEASONAL_SCENT_PROFILES) {
    items.push({
      id: `guide-frag-${frag.id}`,
      title: `${frag.season} Fragrances (${frag.subtitle})`,
      snippet: `${frag.bestTemp} · Key notes: ${frag.keyNotes.slice(0, 4).join(', ')}`,
      group: 'Style Guide · Personal Style',
      categoryBadge: 'Style Guide · Personal Style',
      keywords: ['fragrance', 'cologne', 'perfume', 'scent', frag.season, frag.vibe, ...frag.keyNotes],
      target: { kind: 'guide', section: 'fragrances' },
    });
  }

  items.push({
    id: 'guide-frag-concentrations',
    title: 'Fragrance Concentrations (EDC, EDT, EDP, Parfum, Elixir)',
    snippet: 'Compare oil percentage, longevity, projection, and the 3-tier note pyramid.',
    group: 'Style Guide · Personal Style',
    categoryBadge: 'Style Guide · Personal Style',
    keywords: [
      'fragrance',
      'note pyramid',
      'top heart base',
      'sprays',
      ...CONCENTRATION_LEVELS.map((c) => `${c.abbr} ${c.name}`),
    ],
    target: { kind: 'guide', section: 'fragrances' },
  });

  for (const face of FACE_SHAPE_HAIRCUTS) {
    items.push({
      id: `guide-groom-face-${face.id}`,
      title: `${face.shape} Face Shape Haircuts`,
      snippet: face.goal,
      group: 'Style Guide · Personal Style',
      categoryBadge: 'Style Guide · Personal Style',
      keywords: ['hair', 'haircut', 'grooming', 'face shape', face.shape, ...face.bestCuts],
      target: { kind: 'guide', section: 'grooming' },
    });
  }

  for (const hair of MENS_HAIRSTYLES) {
    items.push({
      id: `guide-groom-hair-${hair.id}`,
      title: `${hair.name} — Hairstyle & Product Guide`,
      snippet: `${hair.bestHairTypes} · Best product: ${hair.bestProduct}`,
      group: 'Style Guide · Personal Style',
      categoryBadge: 'Style Guide · Personal Style',
      keywords: ['hairstyle', 'grooming', 'matte clay', 'pomade', hair.name, hair.bestProduct],
      target: { kind: 'guide', section: 'grooming' },
    });
  }

  for (const beard of FACIAL_HAIR_GUIDE_RULES) {
    items.push({
      id: `guide-groom-beard-${beard.id}`,
      title: `${beard.title} & Beard Neckline Rule`,
      snippet: beard.jawlineRole,
      group: 'Style Guide · Personal Style',
      categoryBadge: 'Style Guide · Personal Style',
      keywords: ['beard', 'mustache', 'stubble', 'neckline rule', 'grooming', 'skincare', 'spf', beard.title],
      target: { kind: 'guide', section: 'grooming' },
    });
  }

  // --- STYLE GUIDE: CARE ---
  items.push({
    id: 'guide-laundry-symbols',
    title: 'Laundry Tag Care Symbols Cheat Sheet',
    snippet: 'Decode machine wash cold, hand wash, dry flat, iron heat dots, bleach & dry clean only symbols.',
    group: 'Style Guide · Care',
    categoryBadge: 'Style Guide · Care',
    keywords: ['laundry', 'care symbols', 'wash tag', 'dry flat', 'dry clean only', 'tumble dry'],
    target: { kind: 'guide', section: 'laundry', laundryFilter: 'symbols' },
  });

  for (const care of GARMENT_CARE_CARDS) {
    items.push({
      id: `guide-care-${care.id}`,
      title: `${care.garment} — Wash vs. Dry Clean`,
      snippet: `${care.methodBadge} · ${care.frequency}`,
      group: 'Style Guide · Care',
      categoryBadge: 'Style Guide · Care',
      keywords: ['laundry', 'dry clean', 'wash', 'care', care.garment, care.methodBadge, care.summary],
      target: { kind: 'guide', section: 'laundry', laundryFilter: 'by-garment' },
    });
  }

  for (const stain of STAIN_TRIAGE_ITEMS) {
    items.push({
      id: `guide-stain-${stain.id}`,
      title: `Stain Triage: ${stain.stain}`,
      snippet: stain.firstMove,
      group: 'Style Guide · Care',
      categoryBadge: 'Style Guide · Care',
      keywords: [
        'stain triage',
        'stain removal',
        'laundry',
        stain.stain,
        stain.firstMove,
        stain.solution,
      ],
      target: { kind: 'guide', section: 'laundry', laundryFilter: 'stain-triage' },
    });
  }

  for (const fold of EVERYDAY_FOLD_CARDS) {
    items.push({
      id: `guide-fold-${fold.id}`,
      title: `How to Fold ${fold.title}`,
      snippet: `${fold.badge} · ${fold.bestMethod}`,
      group: 'Style Guide · Care',
      categoryBadge: 'Style Guide · Care',
      keywords: ['folding', 'fold vs hang', 'packing', fold.title, fold.badge, fold.bestMethod],
      target: { kind: 'guide', section: 'folding', foldingFilter: 'everyday-folding' },
    });
  }

  items.push({
    id: 'guide-ironing-shirt',
    title: 'How to Iron a Dress Shirt, Steaming & Preventing Iron Sheen',
    snippet: 'Step-by-step ironing order (collar → yoke → cuffs → sleeves → front → back) and fabric heat table.',
    group: 'Style Guide · Care',
    categoryBadge: 'Style Guide · Care',
    keywords: [
      'ironing',
      'steamer',
      'iron sheen',
      'dress shirt',
      'heat settings',
      ...CORE_IRONING_TECHNIQUES.map((t) => t.title),
    ],
    target: { kind: 'guide', section: 'folding', foldingFilter: 'ironing-steaming' },
  });

  items.push({
    id: 'guide-suit-fold-packing',
    title: 'Inside-Out Suit Jacket Fold & Travel Packing Guide',
    snippet: 'Fold a suit jacket inside-out shoulder-to-shoulder for carry-on luggage with zero shoulder crushing.',
    group: 'Style Guide · Care',
    categoryBadge: 'Style Guide · Care',
    keywords: [
      'suit fold',
      'pack a suit',
      'travel packing',
      'carry-on',
      'ranger roll',
      'bundle wrapping',
      'wrinkle free',
    ],
    target: { kind: 'guide', section: 'folding', foldingFilter: 'travel-packing' },
  });

  // --- TOOLS & STUDIO SHORTCUTS ---
  items.push(
    {
      id: 'tool-color-wheel',
      title: 'Interactive Color Wheel & Curated Palettes',
      snippet: 'Explore Primary/Secondary/Tertiary harmonies and ready-to-wear menswear palettes.',
      group: 'Tools & Studio',
      categoryBadge: 'Colors Tab',
      keywords: ['color wheel', 'complementary', 'analogous', 'triadic', 'palettes', 'vibes'],
      target: { kind: 'tab', tab: 'colors' },
    },
    {
      id: 'tool-quiz',
      title: 'Train Your Eye — Interactive Style Quiz',
      snippet: 'Practice Color Theory, Layering, Patterns, Accessories & Formalwear with live streak tracking.',
      group: 'Tools & Studio',
      categoryBadge: 'Quiz Tab',
      keywords: ['quiz', 'train your eye', 'practice', 'streak', 'test'],
      target: { kind: 'tab', tab: 'quiz' },
    },
    {
      id: 'tool-trip-planner',
      title: 'Trip Packing Planner',
      snippet: 'Schedule day-by-day capsule outfits and generate a deduplicated packing checklist.',
      group: 'Tools & Studio',
      categoryBadge: 'Sandbox · Workspace',
      keywords: ['trip planner', 'packing list', 'travel', 'capsule wardrobe', 'vacation'],
      target: { kind: 'tab', tab: 'sandbox', sandboxView: 'trip' },
    },
    {
      id: 'tool-closet-gap',
      title: 'My Closet & Closet Gap Analyzer',
      snippet: 'Log pieces you own and discover the highest-leverage wardrobe staples to buy next.',
      group: 'Tools & Studio',
      categoryBadge: 'Sandbox · Workspace',
      keywords: ['my closet', 'gap analyzer', 'what should i buy next', 'wardrobe staples'],
      target: { kind: 'tab', tab: 'sandbox', sandboxView: 'closet' },
    },
    {
      id: 'tool-personalize-measurements',
      title: 'Personalize Profile, Dirty Blonde Mannequin & My Measurements',
      snippet: 'Customize skin tone, Dirty Blonde & hair colors, facial hair, eye color, body shape, and enter measurements for live size predictions.',
      group: 'Tools & Studio',
      categoryBadge: 'Sandbox · Personalize',
      swatchHex: '#9E8458',
      keywords: [
        'dirty blonde',
        'hair color',
        'mannequin',
        'personalize',
        'my measurements',
        'size predictor',
        'height weight',
        'measure chest',
        'inseam',
        'shoe size',
      ],
      target: {
        kind: 'tab',
        tab: 'sandbox',
        sandboxView: 'builder',
        openPersonalize: true,
      },
    }
  );

  return items;
}

export const STATIC_GLOBAL_SEARCH_ITEMS: GlobalSearchItem[] =
  buildStaticSearchIndex();

function buildDynamicUserItems(
  savedOutfits: SavedOutfit[],
  closetItems: ClosetItem[]
): GlobalSearchItem[] {
  const userItems: GlobalSearchItem[] = [];

  for (const fit of savedOutfits) {
    const topCol = getColor(fit.outfit.top);
    const botCol = getColor(fit.outfit.bottoms);
    const outerCol = fit.outfit.hasJacket ? getColor(fit.outfit.jacket) : null;
    userItems.push({
      id: `user-saved-${fit.id}`,
      title: fit.name,
      snippet: `${fit.occasion ? `${fit.occasion} · ` : ''}${fit.analysis.verdict} (${fit.analysis.score}/100) · ${[
        outerCol?.shortName,
        topCol.shortName,
        botCol.shortName,
      ]
        .filter(Boolean)
        .join(' / ')}`,
      group: 'Saved Outfits',
      categoryBadge: 'Saved Outfits',
      swatchHex: outerCol?.hex ?? topCol.hex,
      keywords: [
        'saved outfit',
        fit.name,
        fit.occasion ?? '',
        fit.analysis.verdict,
        fit.analysis.harmonyType,
        topCol.name,
        botCol.name,
        outerCol?.name ?? '',
      ],
      target: { kind: 'saved-outfit', outfit: fit },
    });
  }

  for (const piece of closetItems) {
    const col = getColor(piece.color);
    const typeLabel = getClosetGarmentLabel(piece.slot, piece.garmentType);
    userItems.push({
      id: `user-closet-${piece.id}`,
      title: piece.nickname,
      snippet: `${col.shortName} ${typeLabel}${piece.fabric ? ` · ${piece.fabric}` : ''}${
        piece.fit ? ` · ${piece.fit}` : ''
      }`,
      group: 'My Closet',
      categoryBadge: 'My Closet',
      swatchHex: col.hex,
      keywords: [
        'my closet',
        piece.nickname,
        piece.slot,
        typeLabel,
        col.name,
        col.shortName,
        piece.fabric ?? '',
        piece.pattern ?? '',
      ],
      target: { kind: 'closet-item', item: piece },
    });
  }

  return userItems;
}

export function searchGlobalCatalog(
  rawQuery: string,
  savedOutfits: SavedOutfit[],
  closetItems: ClosetItem[],
  maxResults = 18
): GlobalSearchItem[] {
  const query = rawQuery.trim().toLowerCase();
  const userItems = buildDynamicUserItems(savedOutfits, closetItems);
  const allItems = [...userItems, ...STATIC_GLOBAL_SEARCH_ITEMS];

  if (!query) {
    // Curated default overview when search input is empty
    const quickFeaturedIds = new Set([
      'guide-fitting-checklist-overview',
      'guide-watch-dive',
      'guide-dresscode-black-tie',
      'guide-suit-fold-packing',
      'guide-stain-oil-grease',
      'guide-eye-green',
      'tool-closet-gap',
      'tool-trip-planner',
    ]);
    const featured = [
      ...userItems.slice(0, 4),
      ...STATIC_GLOBAL_SEARCH_ITEMS.filter((i) => quickFeaturedIds.has(i.id)),
    ];
    return featured.slice(0, 10);
  }

  const tokens = query.split(/\s+/).filter(Boolean);
  const scored: { item: GlobalSearchItem; score: number }[] = [];

  for (const item of allItems) {
    const titleLower = item.title.toLowerCase();
    const snippetLower = item.snippet.toLowerCase();
    const kwLower = item.keywords.join(' ').toLowerCase();
    const haystack = `${titleLower} ${snippetLower} ${kwLower} ${item.group.toLowerCase()}`;

    // Every whitespace token must appear somewhere in haystack
    if (!tokens.every((tok) => haystack.includes(tok))) continue;

    let score = 0;
    if (titleLower === query) score += 120;
    else if (titleLower.startsWith(query)) score += 95;
    else if (titleLower.includes(query)) score += 75;

    if (kwLower.includes(query)) score += 45;
    if (snippetLower.includes(query)) score += 25;

    for (const tok of tokens) {
      if (titleLower.includes(tok)) score += 22;
      else if (kwLower.includes(tok)) score += 12;
      else score += 6;
    }

    // Slight boost so user's personal Saved Outfits / Closet items surface prominently when matched
    if (item.group === 'Saved Outfits' || item.group === 'My Closet') {
      score += 10;
    }

    scored.push({ item, score });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, maxResults).map((s) => s.item);
}

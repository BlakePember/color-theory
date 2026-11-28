import { OutfitState, getColor, getDefaultBeltColor } from './colors';

export type WheelTier = 'primary' | 'secondary' | 'tertiary';
export type WheelFilter = 'all' | WheelTier;
export type HarmonyRuleId =
  | 'complementary'
  | 'analogous'
  | 'triadic'
  | 'split-complementary'
  | 'monochromatic';

export interface WheelSegment {
  index: number;
  name: string;
  shortName: string;
  tier: WheelTier;
  /** Pure RYB wheel pigment hex (calibrated for neutral studio display) */
  wheelHex: string;
  /** Real-world wearable menswear shade ID from GARMENT_COLORS */
  menswearColorId: string;
  /** Secondary light/dark tonal siblings for Monochromatic mode */
  monoLadder: [string, string, string]; // [light, mid, dark]
  menswearNote: string;
}

export const WHEEL_SEGMENTS: WheelSegment[] = [
  {
    index: 0,
    name: 'Red',
    shortName: 'Red',
    tier: 'primary',
    wheelHex: '#C63B3B',
    menswearColorId: 'burgundy',
    monoLadder: ['cream', 'dusty-rose', 'burgundy'],
    menswearNote: 'Lowers saturation into deep Burgundy or Oxblood knitwear and leather.',
  },
  {
    index: 1,
    name: 'Red-Orange',
    shortName: 'Red-Orange',
    tier: 'tertiary',
    wheelHex: '#D65B38',
    menswearColorId: 'terracotta',
    monoLadder: ['oatmeal', 'terracotta', 'chocolate'],
    menswearNote: 'Translates to sun-baked Terracotta and earthy rust overshirts.',
  },
  {
    index: 2,
    name: 'Orange',
    shortName: 'Orange',
    tier: 'secondary',
    wheelHex: '#DE7F33',
    menswearColorId: 'cognac',
    monoLadder: ['cream', 'camel', 'cognac'],
    menswearNote: 'Softens into timeless Cognac leather boots, belts, and suede.',
  },
  {
    index: 3,
    name: 'Yellow-Orange',
    shortName: 'Yel-Orange',
    tier: 'tertiary',
    wheelHex: '#DDA23A',
    menswearColorId: 'camel',
    monoLadder: ['cream', 'khaki', 'camel'],
    menswearNote: 'Becomes warm Camel wool overcoats, cashmere knits, and tan suede.',
  },
  {
    index: 4,
    name: 'Yellow',
    shortName: 'Yellow',
    tier: 'primary',
    wheelHex: '#D7BA46',
    menswearColorId: 'mustard',
    monoLadder: ['cream', 'khaki', 'mustard'],
    menswearNote: 'Deepens into wearable Ochre/Mustard knits and sandy Khaki chinos.',
  },
  {
    index: 5,
    name: 'Yellow-Green',
    shortName: 'Yel-Green',
    tier: 'tertiary',
    wheelHex: '#8FA342',
    menswearColorId: 'olive',
    monoLadder: ['oatmeal', 'sage', 'olive'],
    menswearNote: 'The ultimate menswear earth neutral: Olive fatigue trousers and chore coats.',
  },
  {
    index: 6,
    name: 'Green',
    shortName: 'Green',
    tier: 'secondary',
    wheelHex: '#3B7C54',
    menswearColorId: 'forest-green',
    monoLadder: ['cream', 'sage', 'forest-green'],
    menswearNote: 'Mutes into rich Forest Green waxed outerwear and brushed wool.',
  },
  {
    index: 7,
    name: 'Blue-Green',
    shortName: 'Blue-Green',
    tier: 'tertiary',
    wheelHex: '#337B7B',
    menswearColorId: 'sage',
    monoLadder: ['white', 'sage', 'forest-green'],
    menswearNote: 'Softens into dusty Sage and slate-pine linen shirts and bombers.',
  },
  {
    index: 8,
    name: 'Blue',
    shortName: 'Blue',
    tier: 'primary',
    wheelHex: '#2E5E9E',
    menswearColorId: 'navy',
    monoLadder: ['sky-blue', 'indigo-denim', 'navy'],
    menswearNote: 'The cornerstone of personal style: Navy blazers, raw Indigo, and Chambray.',
  },
  {
    index: 9,
    name: 'Blue-Violet',
    shortName: 'Blue-Violet',
    tier: 'tertiary',
    wheelHex: '#4E4F8E',
    menswearColorId: 'slate-blue',
    monoLadder: ['sky-blue', 'slate-blue', 'navy'],
    menswearNote: 'Translates to cool Slate Blue oxfords and deep indigo denim.',
  },
  {
    index: 10,
    name: 'Violet',
    shortName: 'Violet',
    tier: 'secondary',
    wheelHex: '#6F447E',
    menswearColorId: 'plum',
    monoLadder: ['heather-gray', 'dusty-rose', 'plum'],
    menswearNote: 'Deepens into understated evening Plum sweaters and brushed wool.',
  },
  {
    index: 11,
    name: 'Red-Violet',
    shortName: 'Red-Violet',
    tier: 'tertiary',
    wheelHex: '#9C4264',
    menswearColorId: 'dusty-rose',
    monoLadder: ['cream', 'dusty-rose', 'burgundy'],
    menswearNote: 'Mutes into garment-dyed Dusty Rose tees and deep burgundy knits.',
  },
];

export const WHEEL_TIER_INFO: Record<
  WheelFilter,
  { label: string; count: number; title: string; description: string }
> = {
  all: {
    label: 'All Hues',
    count: 12,
    title: 'The 12-Part Artist & Style Color Wheel',
    description:
      'Built on traditional RYB pigment geometry—the exact color relationships fashion stylists use. Click any wedge to explore harmonic matches translated into real fabrics.',
  },
  primary: {
    label: 'Primary',
    count: 3,
    title: 'Primary Colors (Red, Yellow, Blue)',
    description:
      'The three foundational pigments that cannot be mixed from others. In menswear, raw primaries feel loud—so tailors darken and mute them into Burgundy, Ochre/Khaki, and Navy.',
  },
  secondary: {
    label: 'Secondary',
    count: 3,
    title: 'Secondary Colors (Orange, Green, Violet)',
    description:
      'Created by mixing two adjacent primaries equally. In real fabrics, secondary hues become rich heritage staples: Cognac leather, Forest Green outerwear, and Deep Plum knitwear.',
  },
  tertiary: {
    label: 'Tertiary',
    count: 6,
    title: 'Tertiary Colors (6 In-Between Bridges)',
    description:
      'Mixed from a primary and its neighboring secondary (Red-Orange, Yellow-Orange, Yellow-Green, Blue-Green, Blue-Violet, Red-Violet). Tertiaries power modern earth-tone wardrobes: Terracotta, Camel, Olive, Sage, Slate, and Dusty Rose.',
  },
};

export interface HarmonyRuleMeta {
  id: HarmonyRuleId;
  label: string;
  shortLabel: string;
  formula: string;
  whyItWorks: string;
  getMatchedIndices: (baseIndex: number) => number[];
}

export const HARMONY_RULES: HarmonyRuleMeta[] = [
  {
    id: 'complementary',
    label: 'Complementary',
    shortLabel: 'Complementary',
    formula: 'Opposite across the wheel (180°)',
    whyItWorks:
      'Opposites create maximum visual energy because one hue is warm and the other is cool. In clothing, muting both tones (like Burgundy + Olive, or Navy + Cognac/Terracotta) keeps the contrast refined instead of loud.',
    getMatchedIndices: (i) => [i, (i + 6) % 12],
  },
  {
    id: 'analogous',
    label: 'Analogous',
    shortLabel: 'Analogous',
    formula: 'Three adjacent neighbors (±30°)',
    whyItWorks:
      'Neighbors share an underlying parent pigment, so transitions feel quiet, rich, and organic. Anchor the trio with a crisp neutral base (White, Cream, or Charcoal) to keep layers distinct.',
    getMatchedIndices: (i) => [(i + 11) % 12, i, (i + 1) % 12],
  },
  {
    id: 'triadic',
    label: 'Triadic',
    shortLabel: 'Triadic',
    formula: 'Equilateral triangle (120° apart)',
    whyItWorks:
      'Three evenly spaced hues deliver lively, balanced contrast. To wear a triad effortlessly, follow the 60–30–10 rule: let one dark muted shade dominate (like Navy), use the second softly, and keep the third as a small accent.',
    getMatchedIndices: (i) => [i, (i + 4) % 12, (i + 8) % 12],
  },
  {
    id: 'split-complementary',
    label: 'Split-Complementary',
    shortLabel: 'Split-Comp',
    formula: 'Base hue + two neighbors of its opposite',
    whyItWorks:
      'Delivers nearly all the vibrancy of a direct complement with less tension—making it much easier to wear daily. One color anchors the silhouette while the two opposite neighbors add subtle richness.',
    getMatchedIndices: (i) => [i, (i + 5) % 12, (i + 7) % 12],
  },
  {
    id: 'monochromatic',
    label: 'Monochromatic',
    shortLabel: 'Monochrome',
    formula: 'Light, mid & dark values of one hue',
    whyItWorks:
      'Sticking to a single hue family removes all color friction and elongates your silhouette. Stepping across light, mid, and dark values (e.g., Chambray → Indigo → Navy) adds depth without adding extra colors.',
    getMatchedIndices: (i) => [i],
  },
];

/**
 * Translates any selected wheel segment + harmony rule into a genuinely wearable,
 * neutral-anchored real-world menswear outfit ready to preview or load into Sandbox.
 */
export function buildWearableOutfitFromWheel(
  baseIndex: number,
  ruleId: HarmonyRuleId
): {
  outfit: OutfitState;
  translationSummary: string;
  label: string;
} {
  const base = WHEEL_SEGMENTS[baseIndex];
  const rule = HARMONY_RULES.find((r) => r.id === ruleId) ?? HARMONY_RULES[0];
  const matched = rule.getMatchedIndices(baseIndex).map((idx) => WHEEL_SEGMENTS[idx]);

  const primaryGarment = getColor(base.menswearColorId);
  const neutralLight = primaryGarment.undertone === 'warm' ? 'cream' : 'white';
  const neutralBottoms = primaryGarment.undertone === 'warm' ? 'stone' : 'charcoal';
  const neutralShoes = primaryGarment.undertone === 'warm' ? 'chocolate' : 'white';

  if (ruleId === 'monochromatic') {
    const [light, mid, dark] = base.monoLadder;
    const isBlueFamily = base.index === 8 || base.index === 9;
    const outfit: OutfitState = {
      hasJacket: true,
      jacket: dark,
      outerType: isBlueFamily ? 'blazer' : 'overshirt',
      hasMidLayer: false,
      midType: 'none',
      top: light,
      baseType: isBlueFamily ? 'oxford' : 'tshirt',
      hasBelt: true,
      belt: primaryGarment.undertone === 'warm' ? 'chocolate' : 'black',
      bottoms: mid === light ? neutralBottoms : mid,
      bottomsType: isBlueFamily ? 'jeans' : 'chinos',
      shoes: primaryGarment.undertone === 'warm' ? 'chocolate' : 'white',
      shoesType: isBlueFamily ? 'loafers' : 'sneakers',
    };
    return {
      outfit,
      label: `Monochrome ${base.name} (${getColor(dark).shortName} / ${getColor(mid).shortName})`,
      translationSummary: `Pure ${base.name} translates across light-to-dark fabric values: ${getColor(light).shortName}, ${getColor(mid).shortName}, and ${getColor(dark).shortName}.`,
    };
  }

  if (ruleId === 'complementary') {
    const partner = matched[1];
    const c1 = getColor(base.menswearColorId);
    const c2 = getColor(partner.menswearColorId);

    // Put darker / grounding shade on outer layer or bottoms, brighter shade on mid/top or shoes
    const c1AsOuter = c1.commonSlots.includes('jacket');
    const c2AsBottoms = c2.commonSlots.includes('bottoms');
    const c2AsShoes = c2.id === 'cognac' || c2.id === 'burgundy';

    let outfit: OutfitState;
    if (c2AsShoes) {
      outfit = {
        hasJacket: true,
        jacket: c1AsOuter ? c1.id : 'navy',
        outerType: c1.id === 'navy' ? 'blazer' : 'overshirt',
        hasMidLayer: false,
        midType: 'none',
        top: neutralLight,
        baseType: 'oxford',
        hasBelt: true,
        belt: c2.id,
        bottoms: c1.commonSlots.includes('bottoms') ? c1.id : neutralBottoms,
        bottomsType: c1.id === 'indigo-denim' ? 'jeans' : 'chinos',
        shoes: c2.id,
        shoesType: 'loafers',
      };
    } else if (c2AsBottoms) {
      outfit = {
        hasJacket: true,
        jacket: c2.id,
        outerType: 'overshirt',
        hasMidLayer: true,
        midLayer: c1.id,
        midType: 'crewneck',
        top: neutralLight,
        baseType: 'tshirt',
        hasBelt: true,
        belt: neutralShoes === 'white' ? 'black' : 'chocolate',
        bottoms: neutralBottoms,
        bottomsType: 'chinos',
        shoes: neutralShoes,
        shoesType: neutralShoes === 'white' ? 'sneakers' : 'loafers',
      };
    } else {
      outfit = {
        hasJacket: true,
        jacket: c1AsOuter ? c1.id : 'charcoal',
        outerType: 'overshirt',
        hasMidLayer: false,
        midType: 'none',
        top: c2.id,
        baseType: 'tshirt',
        hasBelt: true,
        belt: 'chocolate',
        bottoms: neutralBottoms,
        bottomsType: 'chinos',
        shoes: neutralShoes,
        shoesType: neutralShoes === 'white' ? 'sneakers' : 'chelsea-boots',
      };
    }

    return {
      outfit,
      label: `Complementary: ${c1.shortName} & ${c2.shortName}`,
      translationSummary: `${base.name} + ${partner.name} on the color wheel translates cleanly to ${c1.name} paired with ${c2.name}, buffered by neutral ${getColor(neutralBottoms).shortName}.`,
    };
  }

  if (ruleId === 'analogous') {
    const left = matched[0];
    const right = matched[2];
    const cBase = getColor(base.menswearColorId);
    const cLeft = getColor(left.menswearColorId);
    const cRight = getColor(right.menswearColorId);

    // Prefer neighbor sharing undertone (or a wardrobe neutral) for smooth wearable layering
    const preferredNeighbor =
      cRight.undertone === cBase.undertone && cRight.commonSlots.includes('jacket')
        ? cRight
        : cLeft.undertone === cBase.undertone && cLeft.commonSlots.includes('jacket')
        ? cLeft
        : cRight.neutralTier !== 'accent'
        ? cRight
        : cLeft;

    const outerColor =
      preferredNeighbor.id === cBase.id || !preferredNeighbor.commonSlots.includes('jacket')
        ? cBase.undertone === 'warm'
          ? 'olive'
          : 'navy'
        : preferredNeighbor.id;

    const outfit: OutfitState = {
      hasJacket: true,
      jacket: outerColor,
      outerType: 'overshirt',
      hasMidLayer: true,
      midLayer: cBase.id,
      midType: 'crewneck',
      top: neutralLight,
      baseType: 'tshirt',
      hasBelt: true,
      belt: cBase.undertone === 'warm' ? 'chocolate' : 'black',
      bottoms: neutralBottoms,
      bottomsType: 'chinos',
      shoes: neutralShoes,
      shoesType: neutralShoes === 'white' ? 'sneakers' : 'chelsea-boots',
    };

    return {
      outfit,
      label: `Analogous: ${cBase.shortName} & ${getColor(outerColor).shortName}`,
      translationSummary: `Neighboring hues (${left.shortName}, ${base.shortName}, ${right.shortName}) soften into layered ${getColor(outerColor).shortName} and ${cBase.shortName} over ${getColor(neutralLight).shortName}.`,
    };
  }

  // Triadic & Split-Complementary: prefer a wardrobe neutral (Navy, Olive, Camel) as the 60% anchor!
  const triadColors = matched.map((m) => getColor(m.menswearColorId));
  const darkAnchor =
    triadColors.find((c) => c.neutralTier !== 'accent' && c.commonSlots.includes('jacket')) ??
    triadColors.find((c) => c.value <= 36 && c.commonSlots.includes('jacket')) ??
    getColor('navy');
  const midAccent =
    triadColors.find(
      (c) => c.id !== darkAnchor.id && c.commonSlots.includes('top')
    ) ?? primaryGarment;
  const thirdColor = triadColors.find(
    (c) => c.id !== darkAnchor.id && c.id !== midAccent.id
  );
  const bottomsChoice =
    thirdColor && thirdColor.neutralTier !== 'accent' && thirdColor.commonSlots.includes('bottoms')
      ? thirdColor.id
      : neutralBottoms;
  const chosenShoes =
    thirdColor && thirdColor.id === 'cognac'
      ? 'cognac'
      : neutralShoes;

  const outfit: OutfitState = {
    hasJacket: true,
    jacket: darkAnchor.id,
    outerType: darkAnchor.id === 'navy' ? 'blazer' : 'overshirt',
    hasMidLayer: false,
    midType: 'none',
    top: midAccent.id,
    baseType: 'polo',
    hasBelt: true,
    belt: getDefaultBeltColor({
      hasJacket: true,
      jacket: darkAnchor.id,
      top: midAccent.id,
      bottoms: bottomsChoice,
      shoes: chosenShoes,
    }),
    bottoms: bottomsChoice,
    bottomsType: 'chinos',
    shoes: chosenShoes,
    shoesType: chosenShoes === 'white' ? 'sneakers' : 'loafers',
  };

  return {
    outfit,
    label: `${rule.shortLabel}: ${darkAnchor.shortName} + ${midAccent.shortName}`,
    translationSummary: `In real outfits, ${rule.label.toLowerCase()} palettes follow 60–30–10: ${darkAnchor.shortName} anchors the silhouette, ${midAccent.shortName} adds focal color, and ${getColor(bottomsChoice).shortName} bottoms keep everything balanced.`,
  };
}

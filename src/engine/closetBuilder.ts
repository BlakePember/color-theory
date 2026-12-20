import {
  BaseGarmentType,
  BottomsGarmentType,
  GarmentPatternType,
  MidGarmentType,
  OuterGarmentType,
  OutfitState,
  PatternSlot,
  ShoesGarmentType,
  SlotPattern,
  getColor,
} from '../data/colors';
import {
  BeltStyleType,
  NeckwearPatternType,
  NeckwearType,
  getLeatherFamily,
} from '../data/accessories';
import { ClosetItem } from '../data/closet';
import { PersonalStyleProfile } from '../data/personalProfile';
import { isDrawstringShorts, isLeatherShoeType } from '../data/garments';
import { analyzeOutfit } from './matchAnalyzer';

export interface ClosetOutfitResult {
  outfit: OutfitState;
  score: number;
  verdict: string;
  harmonyType: string;
  pieceNames: string[];
}

export interface ClosetBuildResponse {
  missingCoreSlots: ('Top' | 'Bottoms' | 'Shoes')[];
  outfits: ClosetOutfitResult[];
}

/**
 * Generates analyzer-approved outfits using ONLY items saved in the user's My Closet.
 */
export function buildOutfitsFromCloset(
  items: ClosetItem[],
  profile?: PersonalStyleProfile | null
): ClosetBuildResponse {
  const tops = items.filter((i) => i.slot === 'top');
  const bottoms = items.filter((i) => i.slot === 'bottoms');
  const shoes = items.filter((i) => i.slot === 'shoes');

  const missingCoreSlots: ('Top' | 'Bottoms' | 'Shoes')[] = [];
  if (tops.length === 0) missingCoreSlots.push('Top');
  if (bottoms.length === 0) missingCoreSlots.push('Bottoms');
  if (shoes.length === 0) missingCoreSlots.push('Shoes');

  if (missingCoreSlots.length > 0) {
    return { missingCoreSlots, outfits: [] };
  }

  const jackets = items.filter((i) => i.slot === 'jacket');
  const mids = items.filter((i) => i.slot === 'midLayer');
  const belts = items.filter((i) => i.slot === 'belt');
  const ties = items.filter((i) => i.slot === 'neckwear');

  // Keep search fast even with large closets by sampling balanced pools
  const cap = <T,>(arr: T[], max: number) => arr.slice(0, max);
  const outerChoices: (ClosetItem | null)[] = [null, ...cap(jackets, 5)];
  const midChoices: (ClosetItem | null)[] = [null, ...cap(mids, 3)];
  const topChoices = cap(tops, 6);
  const bottomsChoices = cap(bottoms, 6);
  const shoeChoices = cap(shoes, 5);

  const pickBestOwnedBelt = (shoe: ClosetItem, bottom: ClosetItem): ClosetItem | null => {
    if (belts.length === 0) return null;
    if (isDrawstringShorts(bottom.garmentType as BottomsGarmentType)) return null;
    if (bottom.garmentType === 'tuxedo-trousers') return null;

    const shoeFam = getLeatherFamily(shoe.color);
    if (isLeatherShoeType(shoe.garmentType as ShoesGarmentType) && shoeFam !== 'non-leather') {
      const exactFam = belts.find((b) => getLeatherFamily(b.color) === shoeFam);
      if (exactFam) return exactFam;
    }
    return belts[0];
  };

  const candidates: ClosetOutfitResult[] = [];

  for (const outer of outerChoices) {
    for (const mid of midChoices) {
      for (const top of topChoices) {
        for (const bottom of bottomsChoices) {
          for (const shoe of shoeChoices) {
            const belt = pickBestOwnedBelt(shoe, bottom);

            const patterns: Partial<Record<PatternSlot, SlotPattern>> = {};
            if (outer?.pattern && outer.pattern !== 'solid' && outer.patternColor) {
              patterns.jacket = { type: outer.pattern as GarmentPatternType, color: outer.patternColor };
            }
            if (mid?.pattern && mid.pattern !== 'solid' && mid.patternColor) {
              patterns.midLayer = { type: mid.pattern as GarmentPatternType, color: mid.patternColor };
            }
            if (top.pattern && top.pattern !== 'solid' && top.patternColor) {
              patterns.top = { type: top.pattern as GarmentPatternType, color: top.patternColor };
            }
            if (bottom.pattern && bottom.pattern !== 'solid' && bottom.patternColor) {
              patterns.bottoms = { type: bottom.pattern as GarmentPatternType, color: bottom.patternColor };
            }

            const fabrics: OutfitState['fabrics'] = {};
            if (outer?.fabric) fabrics.jacket = outer.fabric;
            if (mid?.fabric) fabrics.midLayer = mid.fabric;
            if (top.fabric) fabrics.top = top.fabric;
            if (bottom.fabric) fabrics.bottoms = bottom.fabric;
            if (shoe.fabric) fabrics.shoes = shoe.fabric;
            if (belt?.fabric) fabrics.belt = belt.fabric;

            const topFit = outer?.fit ?? mid?.fit ?? top.fit ?? 'regular';
            const bottomFit = bottom.fit ?? 'regular';

            // Optionally attach an owned tie when wearing collared dress/oxford shirt + tailored outer
            let chosenTie: ClosetItem | null = null;
            if (
              ties.length > 0 &&
              outer &&
              (outer.garmentType === 'blazer' || outer.garmentType === 'suit-jacket') &&
              (top.garmentType === 'oxford' || top.garmentType === 'dress-shirt') &&
              !mid
            ) {
              const topVal = getColor(top.color).value;
              chosenTie =
                ties.find((t) => getColor(t.color).value < topVal - 15) ?? null;
            }

            const beltWarm = belt ? getColor(belt.color).undertone === 'warm' : false;
            const metal = beltWarm ? 'gold' : 'silver';

            const outfit: OutfitState = {
              hasJacket: Boolean(outer),
              jacket: outer ? outer.color : 'navy',
              outerType: outer ? (outer.garmentType as OuterGarmentType) : 'none',
              hasMidLayer: Boolean(mid),
              midLayer: mid ? mid.color : 'oatmeal',
              midType: mid ? (mid.garmentType as MidGarmentType) : 'none',
              top: top.color,
              baseType: top.garmentType as BaseGarmentType,
              hasBelt: Boolean(belt),
              belt: belt ? belt.color : 'chocolate',
              bottoms: bottom.color,
              bottomsType: bottom.garmentType as BottomsGarmentType,
              shoes: shoe.color,
              shoesType: shoe.garmentType as ShoesGarmentType,
              patterns,
              fits: { top: topFit, bottoms: bottomFit },
              fabrics,
              accessories: {
                beltStyle: belt ? (belt.garmentType as BeltStyleType) : 'none',
                beltMetal: metal,
                hardwareFinish: metal,
                neckwear: chosenTie
                  ? {
                      type: chosenTie.garmentType as NeckwearType,
                      color: chosenTie.color,
                      pattern: (chosenTie.pattern as NeckwearPatternType) ?? 'solid',
                      patternColor: chosenTie.patternColor ?? 'white',
                    }
                  : { type: 'none', color: 'burgundy', pattern: 'solid', patternColor: 'white' },
              },
            };

            const analysis = analyzeOutfit(outfit, profile);
            const pieceNames = [
              ...(outer ? [outer.nickname] : []),
              ...(mid ? [mid.nickname] : []),
              top.nickname,
              bottom.nickname,
              shoe.nickname,
              ...(chosenTie ? [chosenTie.nickname] : []),
            ];

            candidates.push({
              outfit,
              score: analysis.score,
              verdict: analysis.verdict,
              harmonyType: analysis.harmonyType,
              pieceNames,
            });
          }
        }
      }
    }
  }

  candidates.sort((a, b) => b.score - a.score);

  const approved = candidates.filter((c) => c.score >= 78);
  const source = approved.length > 0 ? approved : candidates;

  // Pick diverse combinations so clicking "Build from My Closet" cycles distinct fits
  const diverse: ClosetOutfitResult[] = [];
  const seenSig = new Set<string>();
  for (const item of source) {
    const key = item.pieceNames.slice(0, 3).join('|');
    if (!seenSig.has(key)) {
      seenSig.add(key);
      diverse.push(item);
      if (diverse.length >= 16) break;
    }
  }

  return {
    missingCoreSlots: [],
    outfits: diverse.length > 0 ? diverse : source.slice(0, 8),
  };
}

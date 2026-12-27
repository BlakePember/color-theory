import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Award,
  BookOpen,
  Check,
  ChevronDown,
  ClipboardCheck,
  Droplets,
  Eye,
  Grid2x2,
  Layers,
  Link2,
  Luggage,
  Ruler,
  Scissors,
  ShieldCheck,
  Shirt,
  Sparkles,
  Sun,
  Tag,
  Watch,
  X,
} from 'lucide-react';
import { OutfitState, SLOT_LABELS, getColor } from '../data/colors';
import { ACCESSORY_GUIDE_CARDS } from '../data/accessoryGuide';
import { FIT_GUIDE_CARDS } from '../data/fitGuide';
import { FORMALWEAR_GUIDE_CARDS } from '../data/formalwearGuide';
import { GUIDE_RULES } from '../data/guideRules';
import {
  PATTERN_FORMALITY_SPECTRUM,
  PATTERN_GUIDE_CARDS,
} from '../data/patternGuide';
import { getPatternMeta } from '../data/patterns';
import { analyzeOutfit } from '../engine/matchAnalyzer';
import { EyeColorGuide } from './EyeColorGuide';
import { BodyShapesGuide } from './BodyShapesGuide';
import { FabricsGuide } from './FabricsGuide';
import { FittingRoomGuide } from './FittingRoomGuide';
import { FoldingIroningGuide } from './FoldingIroningGuide';
import { FragrancesGuide } from './FragrancesGuide';
import { HairGroomingGuide } from './HairGroomingGuide';
import { LaundryCareGuide } from './LaundryCareGuide';
import { LayeringTab } from './LayeringTab';
import { OutfitSilhouette } from './OutfitSilhouette';
import { SizingGuide } from './SizingGuide';
import { TieKnotsGuide } from './TieKnotsGuide';
import { UndertonesGuide } from './UndertonesGuide';
import { WatchesGuide } from './WatchesGuide';
import { FittingRoomFilterId } from '../data/fittingRoomGuide';
import { FoldingFilterId } from '../data/foldingGuide';
import { LaundryFilterId } from '../data/laundryGuide';
import { SizingFilterId } from '../data/sizingGuide';
import { WatchesFilterId } from '../data/watchesGuide';

export type GuideSection =
  | 'color'
  | 'undertones'
  | 'eyewear'
  | 'layering'
  | 'patterns'
  | 'fabrics'
  | 'laundry'
  | 'folding'
  | 'fragrances'
  | 'grooming'
  | 'accessories'
  | 'knots'
  | 'formalwear'
  | 'fitting-room'
  | 'watches'
  | 'fits'
  | 'sizing';

export type GuideCategoryId = 'foundations' | 'tailoring' | 'personal' | 'care';

export interface GuideTopicItem {
  id: GuideSection;
  label: string;
  shortLabel: string;
  icon: typeof BookOpen;
}

export interface GuideCategoryGroup {
  id: GuideCategoryId;
  label: string;
  shortLabel: string;
  icon: typeof Layers;
  topics: GuideTopicItem[];
}

export const GUIDE_CATEGORY_GROUPS: GuideCategoryGroup[] = [
  {
    id: 'foundations',
    label: 'Foundations',
    shortLabel: 'Foundations',
    icon: Layers,
    topics: [
      { id: 'color', label: 'Color (5)', shortLabel: 'Color', icon: BookOpen },
      { id: 'layering', label: 'Layering (4)', shortLabel: 'Layering', icon: Layers },
      { id: 'patterns', label: 'Patterns (4)', shortLabel: 'Patterns', icon: Grid2x2 },
      { id: 'fits', label: 'Fits & Proportions (4)', shortLabel: 'Fits & Proportions', icon: Ruler },
      { id: 'sizing', label: 'Sizing & Measurements', shortLabel: 'Sizing & Measurements', icon: Ruler },
      { id: 'fabrics', label: 'Fabrics & Materials', shortLabel: 'Fabrics', icon: Tag },
    ],
  },
  {
    id: 'tailoring',
    label: 'Tailoring & Details',
    shortLabel: 'Tailoring',
    icon: Award,
    topics: [
      { id: 'formalwear', label: 'Dress Codes & Suits (4)', shortLabel: 'Suits & Dress Codes', icon: Award },
      { id: 'fitting-room', label: "Fitting Room & Tailor's Checklist", shortLabel: 'Fitting Room', icon: ClipboardCheck },
      { id: 'watches', label: 'Watches & Straps', shortLabel: 'Watches & Straps', icon: Watch },
      { id: 'accessories', label: 'Accessories (5)', shortLabel: 'Accessories', icon: Sparkles },
      { id: 'knots', label: 'Tie Knots (5)', shortLabel: 'Tie Knots', icon: Link2 },
    ],
  },
  {
    id: 'personal',
    label: 'Personal Style',
    shortLabel: 'Personal Style',
    icon: Eye,
    topics: [
      { id: 'undertones', label: 'Undertones', shortLabel: 'Undertones', icon: Sun },
      { id: 'eyewear', label: 'Eye Color & Eyewear', shortLabel: 'Eye Color & Eyewear', icon: Eye },
      { id: 'fragrances', label: 'Fragrances', shortLabel: 'Fragrances', icon: Droplets },
      { id: 'grooming', label: 'Hair & Grooming', shortLabel: 'Hair & Grooming', icon: Scissors },
    ],
  },
  {
    id: 'care',
    label: 'Care',
    shortLabel: 'Care',
    icon: ShieldCheck,
    topics: [
      { id: 'laundry', label: 'Laundry & Care', shortLabel: 'Laundry & Care', icon: Shirt },
      { id: 'folding', label: 'Folding & Ironing', shortLabel: 'Folding & Ironing', icon: Luggage },
    ],
  },
];

export function getCategoryForSection(section: GuideSection): GuideCategoryGroup {
  return (
    GUIDE_CATEGORY_GROUPS.find((g) => g.topics.some((t) => t.id === section)) ??
    GUIDE_CATEGORY_GROUPS[0]
  );
}

interface GuideTabProps {
  section: GuideSection;
  onChangeSection: (next: GuideSection) => void;
  onLoadInSandbox: (outfit: OutfitState, label: string) => void;
  onOpenPersonalizeInSandbox?: () => void;
  foldingInitialFilter?: FoldingFilterId;
  fittingRoomInitialFilter?: FittingRoomFilterId;
  watchesInitialFilter?: WatchesFilterId;
  laundryInitialFilter?: LaundryFilterId;
  sizingInitialFilter?: SizingFilterId;
  jumpAnchorId?: string | null;
  onClearJumpAnchor?: () => void;
}

export function GuideTab({
  section,
  onChangeSection,
  onLoadInSandbox,
  onOpenPersonalizeInSandbox,
  foldingInitialFilter = 'all',
  fittingRoomInitialFilter = 'all',
  watchesInitialFilter = 'all',
  laundryInitialFilter = 'all',
  sizingInitialFilter = 'all',
  jumpAnchorId = null,
  onClearJumpAnchor,
}: GuideTabProps) {
  const setSection = onChangeSection;
  const activeCategory = getCategoryForSection(section);
  const lastTopicByCatRef = useRef<Partial<Record<GuideCategoryId, GuideSection>>>({});
  const subTabButtonRefs = useRef<Partial<Record<GuideSection, HTMLButtonElement | null>>>({});

  useEffect(() => {
    lastTopicByCatRef.current[activeCategory.id] = section;
    const btn = subTabButtonRefs.current[section];
    if (btn && typeof btn.scrollIntoView === 'function') {
      btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [section, activeCategory.id]);

  useEffect(() => {
    if (!jumpAnchorId || typeof document === 'undefined') return;
    const timer = window.setTimeout(() => {
      const target = document.getElementById(jumpAnchorId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      onClearJumpAnchor?.();
    }, 80);
    return () => window.clearTimeout(timer);
  }, [jumpAnchorId, section, onClearJumpAnchor]);

  const handleSelectCategory = (cat: GuideCategoryGroup) => {
    const remembered = lastTopicByCatRef.current[cat.id];
    const target =
      remembered && cat.topics.some((t) => t.id === remembered)
        ? remembered
        : cat.topics[0].id;
    setSection(target);
  };

  // Color Rules state
  const [selectedRuleId, setSelectedRuleId] = useState<string>(GUIDE_RULES[0].id);
  const [exampleIdxByRule, setExampleIdxByRule] = useState<Record<string, number>>({});

  // Patterns 101 state
  const [selectedPatternCardId, setSelectedPatternCardId] = useState<string>(
    PATTERN_GUIDE_CARDS[0].id
  );
  const [exampleIdxByPatternCard, setExampleIdxByPatternCard] = useState<
    Record<string, number>
  >({});

  // Accessories 101 state
  const [selectedAccCardId, setSelectedAccCardId] = useState<string>(
    ACCESSORY_GUIDE_CARDS[0].id
  );
  const [exampleIdxByAccCard, setExampleIdxByAccCard] = useState<
    Record<string, number>
  >({});

  // Formalwear & Dress Codes (Suits & Tuxedos) state
  const [selectedFormalCardId, setSelectedFormalCardId] = useState<string>(
    FORMALWEAR_GUIDE_CARDS[0].id
  );
  const [exampleIdxByFormalCard, setExampleIdxByFormalCard] = useState<
    Record<string, number>
  >({});

  // Fits & Proportions state
  const [selectedFitCardId, setSelectedFitCardId] = useState<string>(
    FIT_GUIDE_CARDS[0].id
  );
  const [exampleIdxByFitCard, setExampleIdxByFitCard] = useState<
    Record<string, number>
  >({});

  const activeRule =
    GUIDE_RULES.find((r) => r.id === selectedRuleId) ?? GUIDE_RULES[0];
  const activeExampleIdx = exampleIdxByRule[activeRule.id] ?? 0;
  const activeExample =
    activeRule.examples[activeExampleIdx] ?? activeRule.examples[0];

  const activePatternCard =
    PATTERN_GUIDE_CARDS.find((c) => c.id === selectedPatternCardId) ??
    PATTERN_GUIDE_CARDS[0];
  const activePatternExIdx = exampleIdxByPatternCard[activePatternCard.id] ?? 0;
  const activePatternExample =
    activePatternCard.examples[activePatternExIdx] ??
    activePatternCard.examples[0];

  const activeAccCard =
    ACCESSORY_GUIDE_CARDS.find((c) => c.id === selectedAccCardId) ??
    ACCESSORY_GUIDE_CARDS[0];
  const activeAccExIdx = exampleIdxByAccCard[activeAccCard.id] ?? 0;
  const activeAccExample =
    activeAccCard.examples[activeAccExIdx] ?? activeAccCard.examples[0];

  const activeFormalCard =
    FORMALWEAR_GUIDE_CARDS.find((c) => c.id === selectedFormalCardId) ??
    FORMALWEAR_GUIDE_CARDS[0];
  const activeFormalExIdx = exampleIdxByFormalCard[activeFormalCard.id] ?? 0;
  const activeFormalExample =
    activeFormalCard.examples[activeFormalExIdx] ?? activeFormalCard.examples[0];

  const activeFitCard =
    FIT_GUIDE_CARDS.find((c) => c.id === selectedFitCardId) ?? FIT_GUIDE_CARDS[0];
  const activeFitExIdx = exampleIdxByFitCard[activeFitCard.id] ?? 0;
  const activeFitExample =
    activeFitCard.examples[activeFitExIdx] ?? activeFitCard.examples[0];

  const liveColorAnalysis = useMemo(
    () => analyzeOutfit(activeExample.outfit),
    [activeExample]
  );

  const livePatternAnalysis = useMemo(
    () => analyzeOutfit(activePatternExample.outfit),
    [activePatternExample]
  );

  const liveAccAnalysis = useMemo(
    () => analyzeOutfit(activeAccExample.outfit),
    [activeAccExample]
  );

  const liveFormalAnalysis = useMemo(
    () => analyzeOutfit(activeFormalExample.outfit),
    [activeFormalExample]
  );

  const liveFitAnalysis = useMemo(
    () => analyzeOutfit(activeFitExample.outfit),
    [activeFitExample]
  );

  return (
    <div className="space-y-6">
      {/* Header + 6-Module Sub-Section Switcher (stacked cleanly so title never squishes) */}
      <div className="flex flex-col gap-4 border-b border-[#E2E0D8] pb-5">
        <div className="max-w-3xl">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7A7770]">
            03 / Style Guide —{' '}
            {section === 'color'
              ? 'Color Theory'
              : section === 'undertones'
              ? 'Undertones & Skin Tone'
              : section === 'eyewear'
              ? 'Eye Color & Eyewear'
              : section === 'layering'
              ? 'Layering Theory'
              : section === 'patterns'
              ? 'Pattern Mixing 101'
              : section === 'fabrics'
              ? 'Fabrics & Materials'
              : section === 'laundry'
              ? 'Laundry & Garment Care'
              : section === 'folding'
              ? 'Folding, Ironing & Travel Packing'
              : section === 'fragrances'
              ? 'Fragrances & Seasonality'
              : section === 'grooming'
              ? 'Hair & Grooming'
              : section === 'accessories'
              ? 'Accessories 101'
              : section === 'knots'
              ? 'How to Tie a Tie'
              : section === 'fitting-room'
              ? "Fitting Room & Tailor's Checklist"
              : section === 'watches'
              ? 'Watches & Straps'
              : section === 'fits'
              ? 'Fits & Proportions'
              : section === 'sizing'
              ? 'Sizing & Measurements'
              : 'Dress Codes & Formalwear'}
          </p>
          <h1 className="mt-1 font-serif text-3xl leading-[1.12] tracking-[-0.01em] text-[#1A1A19] sm:text-4xl">
            {section === 'color'
              ? 'Five practical rules behind every effortless outfit.'
              : section === 'undertones'
              ? 'Undertones: warm vs. cool neutrals, matching & skin tone.'
              : section === 'eyewear'
              ? 'How to make your eye color pop & choose flattering eyewear.'
              : section === 'layering'
              ? 'How to stack texture, collars, and lightness values.'
              : section === 'patterns'
              ? 'Pattern Mixing 101: plaid, stripes, checks & weaves.'
              : section === 'fabrics'
              ? 'Fabrics & Materials: natural fibers, synthetics & reading tags.'
              : section === 'laundry'
              ? 'Laundry & Garment Care: tag symbols, dry cleaning & stain triage.'
              : section === 'folding'
              ? 'Folding, Ironing & Travel Packing: crisp shirts, safe knits & wrinkle-free suits.'
              : section === 'fragrances'
              ? 'Fragrances & Seasonality: notes, concentrations & outfit pairings.'
              : section === 'grooming'
              ? 'Hair & Grooming: face shapes, cuts, beards & daily skincare.'
              : section === 'accessories'
              ? 'Accessories 101: leathers, metals, ties & pocket squares.'
              : section === 'knots'
              ? 'How to Tie a Tie: five essential knots, step by step.'
              : section === 'fitting-room'
              ? "Fitting Room & Tailor's Checklist: know when to walk away vs. alter."
              : section === 'watches'
              ? 'Watches & Straps: styles, wrist sizing & metal/leather pairing.'
              : section === 'fits'
              ? 'Fits & Proportions: Rule of Thirds, breaks & silhouette balance.'
              : section === 'sizing'
              ? 'Sizing & Measurements: how to measure, universal charts & your predicted sizes.'
              : 'Dress Codes & Suits: White Tie to Smart Casual, decoded.'}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#5E5C56]">
            {section === 'color'
              ? 'Click any color principle below to inspect its live garment palette, compare harmonious versus clashing combinations, and open any example in the Sandbox.'
              : section === 'undertones'
              ? 'See how hidden warm and cool temperatures live inside everyday neutrals, learn when to align vs. contrast undertones, and find the shades & metals that flatter your skin.'
              : section === 'eyewear'
              ? 'Use complementary contrast or tonal echoes near your collar to brighten Blue, Green, Hazel, Brown, Amber, or Gray eyes—and match eyewear frames to your undertone, hardware, and face shape.'
              : section === 'layering'
              ? 'Explore the four mechanics behind cohesive layered outfits—from value framing and the 3-layer formula to collar dos & don’ts—then load any exact formula straight into the Sandbox.'
              : section === 'patterns'
              ? 'Master single-pattern anchoring, the Scale Rule for two prints, color bridging, and where classic menswear patterns sit from casual to formal.'
              : section === 'fabrics'
              ? 'Learn how cotton, linen, wool, cashmere, silk, leather, and performance synthetics behave across seasons—decode blend ratios on clothing tags, compare performance, and load texture-balanced fits.'
              : section === 'laundry'
              ? 'Decode universal clothing care label symbols, learn exactly what to dry clean versus wash cold at home, keep knitwear and footwear sharp, and stop common stains before they set.'
              : section === 'folding'
              ? 'Master what to fold versus hang, learn the proper ironing sequence and fabric heat settings without causing iron sheen, and pack a suit jacket inside-out with zero wrinkles.'
              : section === 'fragrances'
              ? 'Understand how heat and cold transform scent projection, master the note pyramid, oil concentrations, and core scent families, and pair the right fragrance to every outfit.'
              : section === 'grooming'
              ? 'Pair haircuts and facial hair to your face shape, pick the right styling product, master the two-finger beard neckline rule, and lock in a clean 3-step skincare foundation.'
              : section === 'accessories'
              ? 'Dial in the finishing details—matching leathers and watch hardware, tie contrast and formality, complementary pocket squares, and the 10% accent pop.'
              : section === 'knots'
              ? 'Follow illustrated step-by-step instructions for Four-in-Hand, Half-Windsor, Full Windsor, Pratt (Shelby), and the Self-Tie Bow Tie—then test each knot live in the Sandbox.'
              : section === 'fitting-room'
              ? 'Pull this guide up right inside the fitting room—spot structural dealbreakers like collar gap and shoulder divots immediately, separate cheap high-ROI tailor fixes, and tap through the live mirror checklist.'
              : section === 'watches'
              ? 'Decode Dress, Dive, Field, Chronograph, and Smartwatch formality, find your ideal millimeter case and lug-to-lug fit, align straps with leathers and metals, and test curated pairings in the Sandbox.'
              : section === 'fits'
              ? 'See how proportion transforms any outfit—from 1/3 vs. 2/3 leg elongation and trouser breaks to pairing slim vs. relaxed volumes and nailing jacket sleeve length.'
              : section === 'sizing'
              ? 'Learn the six essential tailor tape points with visual diagrams, decode universal menswear charts and vanity sizing, and view your live predicted sizes across tops, shirts, suits, trousers, and shoes.'
              : 'Compare every dress code tier from White Tie and Black Tie down to Business Casual and Smart Casual, learn Suit vs. Tuxedo rules, and load any preset into the Sandbox.'}
          </p>
        </div>

        {/* Organized 4-Category Style Guide Navigation (Mobile Jump-to-Topic + Scrollable Strip; Desktop 2-Row Hierarchy) */}
        <div className="space-y-2.5">
          {/* MOBILE UX: Full-width Jump to Topic dropdown + Active Category horizontal pill strip */}
          <div className="space-y-2.5 md:hidden">
            <div className="relative">
              <div className="mb-1 flex items-center justify-between gap-2">
                <label
                  htmlFor="guide-jump-topic"
                  className="font-mono text-[10px] uppercase tracking-[0.11em] text-[#7A7770]"
                >
                  Jump to Topic
                </label>
                <span className="font-mono text-[10px] font-medium uppercase tracking-[0.11em] text-[#5E5C56]">
                  {activeCategory.label}
                </span>
              </div>
              <div className="relative">
                <select
                  id="guide-jump-topic"
                  aria-label="Jump to Style Guide topic"
                  value={section}
                  onChange={(e) => setSection(e.target.value as GuideSection)}
                  className="min-h-[42px] w-full appearance-none rounded-xl border border-[#D4D1C7] bg-white py-2.5 pr-10 pl-3.5 text-sm font-medium text-[#1A1A19] shadow-[0_1px_2px_rgba(26,26,25,0.04)] outline-none transition focus:border-[#1A1A19]"
                >
                  {GUIDE_CATEGORY_GROUPS.map((group) => (
                    <optgroup key={group.id} label={group.label}>
                      {group.topics.map((topic) => (
                        <option key={topic.id} value={topic.id}>
                          {topic.label}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#5E5C56]"
                  aria-hidden="true"
                />
              </div>
            </div>

            {/* Active Category Single-Row Scrollable Pill Strip */}
            <div className="relative min-w-0">
              <div
                role="tablist"
                aria-label={`${activeCategory.label} sub-guides`}
                className="scrollbar-none flex flex-nowrap items-center gap-2 overflow-x-auto snap-x px-1 py-1 whitespace-nowrap after:w-5 after:shrink-0 after:content-['']"
              >
                {activeCategory.topics.map((topic) => {
                  const Icon = topic.icon;
                  const active = section === topic.id;
                  return (
                    <button
                      key={`mob-${topic.id}`}
                      ref={(el) => {
                        subTabButtonRefs.current[topic.id] = el;
                      }}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={(e) => {
                        setSection(topic.id);
                        e.currentTarget.scrollIntoView({
                          behavior: 'smooth',
                          inline: 'center',
                          block: 'nearest',
                        });
                      }}
                      className={`inline-flex min-h-[38px] shrink-0 snap-start items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition ${
                        active
                          ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                          : 'border-[#DFDDD5] bg-white text-[#57554F] hover:border-[#BDB9AE] hover:text-[#1A1A19]'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      <span>{topic.label}</span>
                    </button>
                  );
                })}
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 right-0 bottom-0 w-7 bg-gradient-to-l from-[#F5F4F0] to-transparent"
              />
            </div>
          </div>

          {/* DESKTOP UX: Clean 2-Row Hierarchy (4 Category Tabs -> Active Category Sub-Tabs) */}
          <div className="hidden space-y-2 md:block">
            {/* Row 1: 4 Logical Category Tabs */}
            <div
              role="tablist"
              aria-label="Style Guide categories"
              className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[#DCDAD1] bg-[#ECEAE4]/85 p-1"
            >
              {GUIDE_CATEGORY_GROUPS.map((group) => {
                const Icon = group.icon;
                const active = activeCategory.id === group.id;
                return (
                  <button
                    key={group.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleSelectCategory(group)}
                    className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                      active
                        ? 'border border-[#E2E0D8] bg-white text-[#1A1A19] shadow-[0_1px_2px_rgba(26,26,25,0.06)]'
                        : 'border border-transparent text-[#66645E] hover:text-[#1A1A19]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span>{group.label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 font-mono text-[9.5px] leading-none ${
                        active
                          ? 'bg-[#1A1A19] text-[#F5F4F0]'
                          : 'bg-white/75 text-[#6E6B64]'
                      }`}
                    >
                      {group.topics.length}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Row 2: Active Category Sub-Guide Pills */}
            <div
              role="tablist"
              aria-label={`${activeCategory.label} topics`}
              className="flex flex-wrap items-center gap-1.5"
            >
              {activeCategory.topics.map((topic) => {
                const Icon = topic.icon;
                const active = section === topic.id;
                return (
                  <button
                    key={topic.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSection(topic.id)}
                    className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                      active
                        ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                        : 'border-[#DFDDD5] bg-white text-[#57554F] hover:border-[#BDB9AE] hover:text-[#1A1A19]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span>{topic.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ================================================================
          SECTION U: UNDERTONES & SKIN TONE GUIDE
         ================================================================ */}
      {section === 'undertones' && (
        <UndertonesGuide
          onLoadInSandbox={onLoadInSandbox}
          onOpenPersonalizeInSandbox={onOpenPersonalizeInSandbox}
        />
      )}

      {/* ================================================================
          SECTION E: EYE COLOR POP & EYEWEAR GUIDE
         ================================================================ */}
      {section === 'eyewear' && (
        <EyeColorGuide
          onLoadInSandbox={onLoadInSandbox}
          onOpenPersonalizeInSandbox={onOpenPersonalizeInSandbox}
        />
      )}

      {/* ================================================================
          SECTION SZ: SIZING & MEASUREMENTS GUIDE
         ================================================================ */}
      {section === 'sizing' && (
        <SizingGuide
          initialFilter={sizingInitialFilter}
          onOpenPersonalizeInSandbox={onOpenPersonalizeInSandbox}
        />
      )}

      {/* ================================================================
          SECTION F: FABRICS & MATERIALS GUIDE
         ================================================================ */}
      {section === 'fabrics' && (
        <FabricsGuide onLoadInSandbox={onLoadInSandbox} />
      )}

      {/* ================================================================
          SECTION LC: LAUNDRY & GARMENT CARE GUIDE
         ================================================================ */}
      {section === 'laundry' && (
        <LaundryCareGuide initialFilter={laundryInitialFilter} />
      )}

      {/* ================================================================
          SECTION FI: FOLDING, IRONING & TRAVEL PACKING GUIDE
         ================================================================ */}
      {section === 'folding' && (
        <FoldingIroningGuide initialFilter={foldingInitialFilter} />
      )}

      {/* ================================================================
          SECTION FR: FITTING ROOM & TAILOR'S CHECKLIST
         ================================================================ */}
      {section === 'fitting-room' && (
        <FittingRoomGuide initialFilter={fittingRoomInitialFilter} />
      )}

      {/* ================================================================
          SECTION WS: WATCHES & STRAPS GUIDE
         ================================================================ */}
      {section === 'watches' && (
        <WatchesGuide
          onLoadInSandbox={onLoadInSandbox}
          initialFilter={watchesInitialFilter}
        />
      )}

      {/* ================================================================
          SECTION FR: FRAGRANCES & SEASONALITY GUIDE
         ================================================================ */}
      {section === 'fragrances' && (
        <FragrancesGuide onLoadInSandbox={onLoadInSandbox} />
      )}

      {/* ================================================================
          SECTION G: HAIR & GROOMING GUIDE
         ================================================================ */}
      {section === 'grooming' && (
        <HairGroomingGuide onLoadInSandbox={onLoadInSandbox} />
      )}

      {/* ================================================================
          SECTION L: LAYERING THEORY (4 MODULES)
         ================================================================ */}
      {section === 'layering' && (
        <LayeringTab embedded onLoadInSandbox={onLoadInSandbox} />
      )}

      {/* ================================================================
          SECTION K: HOW TO TIE A TIE (5 KNOTS WITH SVG STEP DIAGRAMS)
         ================================================================ */}
      {section === 'knots' && (
        <TieKnotsGuide onLoadInSandbox={onLoadInSandbox} />
      )}

      {/* ================================================================
          SECTION A: COLOR RULES (5)
         ================================================================ */}
      {section === 'color' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            {GUIDE_RULES.map((rule) => {
              const isSelected = rule.id === activeRule.id;
              const previewOutfit = rule.examples[0].outfit;
              const previewSwatches = previewOutfit.hasJacket
                ? [
                    previewOutfit.jacket,
                    previewOutfit.top,
                    previewOutfit.bottoms,
                    previewOutfit.shoes,
                  ]
                : [previewOutfit.top, previewOutfit.bottoms, previewOutfit.shoes];

              return (
                <div
                  key={rule.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedRuleId(rule.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedRuleId(rule.id);
                    }
                  }}
                  className={`cursor-pointer rounded-2xl border p-5 transition-all ${
                    isSelected
                      ? 'border-[#1A1A19] bg-white shadow-[0_4px_16px_rgba(26,26,25,0.06)]'
                      : 'border-[#E2E0D8] bg-white/75 hover:border-[#BDB9AE] hover:bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`font-mono text-[11px] tracking-[0.12em] ${
                            isSelected ? 'font-semibold text-[#1A1A19]' : 'text-[#8A8780]'
                          }`}
                        >
                          RULE {rule.number}
                        </span>
                        {isSelected && (
                          <span className="rounded-full bg-[#1A1A19] px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-[#F5F4F0]">
                            Previewing
                          </span>
                        )}
                      </div>
                      <h2 className="font-serif text-2xl text-[#1A1A19]">{rule.title}</h2>
                      <p className="text-xs font-medium text-[#5E5C56]">{rule.subtitle}</p>
                    </div>

                    <div className="flex shrink-0 -space-x-1.5 pt-1">
                      {previewSwatches.map((colorId, i) => (
                        <span
                          key={`${rule.id}-${colorId}-${i}`}
                          className="h-6 w-6 rounded-full border-2 border-white shadow-xs"
                          style={{ backgroundColor: getColor(colorId).hex }}
                          title={getColor(colorId).name}
                        />
                      ))}
                    </div>
                  </div>

                  {isSelected && (
                    <div className="mt-4 space-y-3 border-t border-[#ECEAE4] pt-4">
                      <p className="text-sm leading-relaxed text-[#3F3E3A]">
                        {rule.summary}
                      </p>
                      <ul className="space-y-1.5">
                        {rule.keyTakeaways.map((tip, i) => (
                          <li
                            key={i}
                            className="flex items-start gap-2 text-xs leading-relaxed text-[#57554F]"
                          >
                            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3B6241]" />
                            <span>{tip}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-5">
            <div className="sticky top-24 rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7A7770]">
                  Live Example Studio
                </span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                    activeExample.isClash
                      ? 'border-[#E4C3C6] bg-[#F6E8E8] text-[#7D2B32]'
                      : 'border-[#C9D8C5] bg-[#E9EFE7] text-[#28472D]'
                  }`}
                >
                  {activeExample.badge ?? liveColorAnalysis.verdict} •{' '}
                  {liveColorAnalysis.score}
                </span>
              </div>

              <h3 className="mt-2 font-serif text-2xl text-[#1A1A19]">
                {activeRule.title}
              </h3>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {activeRule.examples.map((ex, idx) => {
                  const active = idx === activeExampleIdx;
                  return (
                    <button
                      key={ex.id}
                      type="button"
                      onClick={() =>
                        setExampleIdxByRule((prev) => ({
                          ...prev,
                          [activeRule.id]: idx,
                        }))
                      }
                      className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                        active
                          ? 'bg-[#1A1A19] text-[#F5F4F0]'
                          : 'border border-[#E2E0D8] bg-[#FAF9F6] text-[#5E5C56] hover:border-[#BDB9AE] hover:text-[#1A1A19]'
                      }`}
                    >
                      {ex.label}
                    </button>
                  );
                })}
              </div>

              <div className="blueprint-grid relative mt-4 flex flex-col items-center rounded-xl border border-[#DFDDD5] px-4 py-5">
                <span className="pointer-events-none absolute top-2 left-2 h-2 w-2 border-t border-l border-[#C7C4B9]" />
                <span className="pointer-events-none absolute top-2 right-2 h-2 w-2 border-t border-r border-[#C7C4B9]" />
                <span className="pointer-events-none absolute bottom-2 left-2 h-2 w-2 border-b border-l border-[#C7C4B9]" />
                <span className="pointer-events-none absolute bottom-2 right-2 h-2 w-2 border-b border-r border-[#C7C4B9]" />
                <OutfitSilhouette outfit={activeExample.outfit} size="md" />
              </div>

              <p className="mt-4 text-xs leading-relaxed text-[#464540]">
                {activeExample.caption}
              </p>

              <div className="mt-4 space-y-2 border-t border-[#ECEAE4] pt-4">
                {activeExample.roles.map((item) => {
                  const color = getColor(activeExample.outfit[item.slot]);
                  return (
                    <div
                      key={item.slot}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="h-4 w-4 rounded-full border border-black/15"
                          style={{ backgroundColor: color.hex }}
                        />
                        <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#7A7770]">
                          {SLOT_LABELS[item.slot].split(' ')[0]}
                        </span>
                        <span className="font-medium text-[#1A1A19]">
                          {color.shortName}
                        </span>
                      </div>
                      <span className="text-right text-[11px] text-[#5E5C56]">
                        {item.role}
                      </span>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() =>
                  onLoadInSandbox(
                    activeExample.outfit,
                    `${activeRule.title}: ${activeExample.label}`
                  )
                }
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1A1A19] px-4 py-2.5 text-xs font-medium text-[#F5F4F0] transition hover:bg-[#333330]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Load in Sandbox</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================
          SECTION B: PATTERN MIXING 101 (4)
         ================================================================ */}
      {section === 'patterns' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* 4 Concise Visual Pattern Cards */}
          <div className="space-y-3 lg:col-span-7">
            {PATTERN_GUIDE_CARDS.map((card) => {
              const isSelected = card.id === activePatternCard.id;
              return (
                <div
                  key={card.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedPatternCardId(card.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedPatternCardId(card.id);
                    }
                  }}
                  className={`cursor-pointer rounded-2xl border p-5 transition-all ${
                    isSelected
                      ? 'border-[#1A1A19] bg-white shadow-[0_4px_16px_rgba(26,26,25,0.06)]'
                      : 'border-[#E2E0D8] bg-white/75 hover:border-[#BDB9AE] hover:bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`font-mono text-[11px] tracking-[0.12em] ${
                            isSelected ? 'font-semibold text-[#1A1A19]' : 'text-[#8A8780]'
                          }`}
                        >
                          PATTERN {card.number}
                        </span>
                        {isSelected && (
                          <span className="rounded-full bg-[#1A1A19] px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-[#F5F4F0]">
                            Previewing
                          </span>
                        )}
                      </div>
                      <h2 className="font-serif text-2xl text-[#1A1A19]">{card.title}</h2>
                      <p className="text-xs font-medium text-[#5E5C56]">
                        {card.subtitle}
                      </p>
                    </div>

                    <span className="rounded-lg border border-[#E6E4DD] bg-[#FAF9F6] px-2.5 py-1 font-mono text-[10px] text-[#66645E]">
                      {card.examples.length} Looks
                    </span>
                  </div>

                  {isSelected && (
                    <div className="mt-4 space-y-3 border-t border-[#ECEAE4] pt-4">
                      <p className="text-sm leading-relaxed text-[#3F3E3A]">
                        {card.summary}
                      </p>

                      <ul className="space-y-1.5">
                        {card.keyTakeaways.map((tip, i) => {
                          const isDont = tip.startsWith('Avoid');
                          return (
                            <li
                              key={i}
                              className="flex items-start gap-2 text-xs leading-relaxed text-[#57554F]"
                            >
                              {isDont ? (
                                <X className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A13B43]" />
                              ) : (
                                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3B6241]" />
                              )}
                              <span>{tip}</span>
                            </li>
                          );
                        })}
                      </ul>

                      {/* Visual Casual-to-Formal Pattern Spectrum inside Card 04 */}
                      {card.showFormalitySpectrum && (
                        <div className="mt-4 rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-4">
                          <div className="mb-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
                            <span>Casual</span>
                            <span>Pattern Formality Spectrum</span>
                            <span>Tailored / Formal</span>
                          </div>
                          <div className="space-y-2.5">
                            {PATTERN_FORMALITY_SPECTRUM.map((row) => (
                              <div key={row.type} className="space-y-1">
                                <div className="flex items-center justify-between text-xs">
                                  <span className="font-semibold text-[#1A1A19]">
                                    {row.label}
                                  </span>
                                  <span className="text-[11px] text-[#66645E]">
                                    {row.tier} — {row.example}
                                  </span>
                                </div>
                                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E6E4DD]">
                                  <div
                                    className="h-full rounded-full bg-[#1A1A19]"
                                    style={{ width: `${row.percent}%` }}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Sticky Live Pattern Studio */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#7A7770]">
                  <Grid2x2 className="h-3.5 w-3.5" />
                  <span>Live Pattern Studio</span>
                </span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                    activePatternExample.verdict === 'dont'
                      ? 'border-[#E4C3C6] bg-[#F6E8E8] text-[#7D2B32]'
                      : 'border-[#C9D8C5] bg-[#E9EFE7] text-[#28472D]'
                  }`}
                >
                  {activePatternExample.badge} • {livePatternAnalysis.score}
                </span>
              </div>

              <h3 className="mt-2 font-serif text-2xl text-[#1A1A19]">
                {activePatternCard.title}
              </h3>

              {/* Example Switcher Pills */}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {activePatternCard.examples.map((ex, idx) => {
                  const active = idx === activePatternExIdx;
                  return (
                    <button
                      key={ex.id}
                      type="button"
                      onClick={() =>
                        setExampleIdxByPatternCard((prev) => ({
                          ...prev,
                          [activePatternCard.id]: idx,
                        }))
                      }
                      className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                        active
                          ? 'bg-[#1A1A19] text-[#F5F4F0]'
                          : 'border border-[#E2E0D8] bg-[#FAF9F6] text-[#5E5C56] hover:border-[#BDB9AE] hover:text-[#1A1A19]'
                      }`}
                    >
                      {ex.label}
                    </button>
                  );
                })}
              </div>

              {/* Live SVG Preview with Rendered Patterns */}
              <div className="blueprint-grid relative mt-4 flex flex-col items-center rounded-xl border border-[#DFDDD5] px-4 py-5">
                <span className="pointer-events-none absolute top-2 left-2 h-2 w-2 border-t border-l border-[#C7C4B9]" />
                <span className="pointer-events-none absolute top-2 right-2 h-2 w-2 border-t border-r border-[#C7C4B9]" />
                <span className="pointer-events-none absolute bottom-2 left-2 h-2 w-2 border-b border-l border-[#C7C4B9]" />
                <span className="pointer-events-none absolute bottom-2 right-2 h-2 w-2 border-b border-r border-[#C7C4B9]" />
                <OutfitSilhouette outfit={activePatternExample.outfit} size="md" />
              </div>

              {/* Color Bridge Visual Callout (when present) */}
              {activePatternExample.bridgeHighlight && (
                <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-[#DCE5DA] bg-[#F5F9F4] px-3.5 py-2.5 text-xs text-[#28472D]">
                  <Link2 className="h-4 w-4 shrink-0 text-[#3B6241]" />
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-semibold">Bridge Color:</span>
                    <span
                      className="inline-block h-3 w-3 rounded-full border border-black/20"
                      style={{
                        backgroundColor: getColor(
                          activePatternExample.bridgeHighlight.bridgeColorId
                        ).hex,
                      }}
                    />
                    <span>
                      <strong>
                        {getColor(activePatternExample.bridgeHighlight.bridgeColorId).shortName}
                      </strong>{' '}
                      links {activePatternExample.bridgeHighlight.patternSlotLabel} →{' '}
                      {activePatternExample.bridgeHighlight.solidSlotLabel}
                    </span>
                  </div>
                </div>
              )}

              <p className="mt-3.5 text-xs leading-relaxed text-[#464540]">
                {activePatternExample.caption}
              </p>

              {/* Pattern & Garment Breakdown */}
              <div className="mt-4 space-y-2 border-t border-[#ECEAE4] pt-4">
                {activePatternExample.breakdown.map((row, idx) => {
                  const pColor = getColor(row.primaryColorId);
                  const sColor = row.secondaryColorId
                    ? getColor(row.secondaryColorId)
                    : null;
                  return (
                    <div
                      key={`${row.slot}-${idx}`}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="flex shrink-0 -space-x-1">
                          <span
                            className="h-3.5 w-3.5 rounded-full border border-black/15"
                            style={{ backgroundColor: pColor.hex }}
                          />
                          {sColor && (
                            <span
                              className="h-3.5 w-3.5 rounded-full border border-white ring-1 ring-black/15"
                              style={{ backgroundColor: sColor.hex }}
                            />
                          )}
                        </span>
                        <span className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#7A7770]">
                          {row.slot}
                        </span>
                        <span className="truncate font-medium text-[#1A1A19]">
                          {row.pattern === 'solid'
                            ? `${pColor.shortName} ${row.garment}`
                            : `${getPatternMeta(row.pattern).shortLabel} ${row.garment}`}
                        </span>
                      </div>
                      <span className="shrink-0 text-right text-[11px] text-[#5E5C56]">
                        {row.role}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Load in Sandbox Button */}
              <button
                type="button"
                onClick={() =>
                  onLoadInSandbox(
                    activePatternExample.outfit,
                    `${activePatternCard.title}: ${activePatternExample.label}`
                  )
                }
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1A1A19] px-4 py-2.5 text-xs font-medium text-[#F5F4F0] transition hover:bg-[#333330]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Load in Sandbox</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================
          SECTION C: ACCESSORIES 101 (5)
         ================================================================ */}
      {section === 'accessories' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* 5 Visual Accessory Cards */}
          <div className="space-y-3 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DFDDD5] bg-white px-4 py-3 text-xs">
              <div className="flex items-center gap-2 text-[#464540]">
                <Sparkles className="h-3.5 w-3.5 text-[#556041]" />
                <span>
                  Looking for step-by-step knot folding diagrams?
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSection('knots')}
                className="inline-flex items-center gap-1 rounded-full bg-[#1A1A19] px-3 py-1 text-[11px] font-medium text-[#F5F4F0] transition hover:bg-[#333330]"
              >
                <span>Open Tie Knots Guide</span>
                <ArrowUpRight className="h-3 w-3" />
              </button>
            </div>
            {ACCESSORY_GUIDE_CARDS.map((card) => {
              const isSelected = card.id === activeAccCard.id;
              return (
                <div
                  key={card.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedAccCardId(card.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedAccCardId(card.id);
                    }
                  }}
                  className={`cursor-pointer rounded-2xl border p-5 transition-all ${
                    isSelected
                      ? 'border-[#1A1A19] bg-white shadow-[0_4px_16px_rgba(26,26,25,0.06)]'
                      : 'border-[#E2E0D8] bg-white/75 hover:border-[#BDB9AE] hover:bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`font-mono text-[11px] tracking-[0.12em] ${
                            isSelected ? 'font-semibold text-[#1A1A19]' : 'text-[#8A8780]'
                          }`}
                        >
                          ACCESSORY {card.number}
                        </span>
                        {isSelected && (
                          <span className="rounded-full bg-[#1A1A19] px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-[#F5F4F0]">
                            Previewing
                          </span>
                        )}
                      </div>
                      <h2 className="font-serif text-2xl text-[#1A1A19]">{card.title}</h2>
                      <p className="text-xs font-medium text-[#5E5C56]">
                        {card.subtitle}
                      </p>
                    </div>

                    <span className="rounded-lg border border-[#E6E4DD] bg-[#FAF9F6] px-2.5 py-1 font-mono text-[10px] text-[#66645E]">
                      {card.examples.length} Looks
                    </span>
                  </div>

                  {isSelected && (
                    <div className="mt-4 space-y-3 border-t border-[#ECEAE4] pt-4">
                      <p className="text-sm leading-relaxed text-[#3F3E3A]">
                        {card.summary}
                      </p>
                      <ul className="space-y-1.5">
                        {card.keyTakeaways.map((tip, i) => {
                          const isDont =
                            tip.startsWith('Never') || tip.startsWith('Avoid');
                          return (
                            <li
                              key={i}
                              className="flex items-start gap-2 text-xs leading-relaxed text-[#57554F]"
                            >
                              {isDont ? (
                                <X className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A13B43]" />
                              ) : (
                                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3B6241]" />
                              )}
                              <span>{tip}</span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Sticky Live Accessories Studio */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#7A7770]">
                  <Watch className="h-3.5 w-3.5" />
                  <span>Live Accessories Studio</span>
                </span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                    activeAccExample.verdict === 'dont'
                      ? 'border-[#E4C3C6] bg-[#F6E8E8] text-[#7D2B32]'
                      : 'border-[#C9D8C5] bg-[#E9EFE7] text-[#28472D]'
                  }`}
                >
                  {activeAccExample.badge} • {liveAccAnalysis.score}
                </span>
              </div>

              <h3 className="mt-2 font-serif text-2xl text-[#1A1A19]">
                {activeAccCard.title}
              </h3>

              {/* Example Switcher Pills */}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {activeAccCard.examples.map((ex, idx) => {
                  const active = idx === activeAccExIdx;
                  return (
                    <button
                      key={ex.id}
                      type="button"
                      onClick={() =>
                        setExampleIdxByAccCard((prev) => ({
                          ...prev,
                          [activeAccCard.id]: idx,
                        }))
                      }
                      className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                        active
                          ? 'bg-[#1A1A19] text-[#F5F4F0]'
                          : 'border border-[#E2E0D8] bg-[#FAF9F6] text-[#5E5C56] hover:border-[#BDB9AE] hover:text-[#1A1A19]'
                      }`}
                    >
                      {ex.label}
                    </button>
                  );
                })}
              </div>

              {/* Live SVG Preview with Rendered Ties, Pocket Square, Belt & Watch Badge */}
              <div className="blueprint-grid relative mt-4 flex flex-col items-center rounded-xl border border-[#DFDDD5] px-4 py-5">
                <span className="pointer-events-none absolute top-2 left-2 h-2 w-2 border-t border-l border-[#C7C4B9]" />
                <span className="pointer-events-none absolute top-2 right-2 h-2 w-2 border-t border-r border-[#C7C4B9]" />
                <span className="pointer-events-none absolute bottom-2 left-2 h-2 w-2 border-b border-l border-[#C7C4B9]" />
                <span className="pointer-events-none absolute bottom-2 right-2 h-2 w-2 border-b border-r border-[#C7C4B9]" />
                <OutfitSilhouette outfit={activeAccExample.outfit} size="md" />
              </div>

              <p className="mt-3.5 text-xs leading-relaxed text-[#464540]">
                {activeAccExample.caption}
              </p>

              {/* Accessory Spec Breakdown */}
              <div className="mt-4 space-y-2 border-t border-[#ECEAE4] pt-4">
                {activeAccExample.specs.map((row, idx) => {
                  const col = getColor(row.colorId);
                  return (
                    <div
                      key={`${row.slot}-${idx}`}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15"
                          style={{ backgroundColor: col.hex }}
                        />
                        <span className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#7A7770]">
                          {row.slot}
                        </span>
                        <span className="truncate font-medium text-[#1A1A19]">
                          {row.detail}
                        </span>
                      </div>
                      <span className="shrink-0 text-right text-[11px] text-[#5E5C56]">
                        {row.note}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Load in Sandbox CTA */}
              <button
                type="button"
                onClick={() =>
                  onLoadInSandbox(
                    activeAccExample.outfit,
                    `${activeAccCard.title}: ${activeAccExample.label}`
                  )
                }
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1A1A19] px-4 py-2.5 text-xs font-medium text-[#F5F4F0] transition hover:bg-[#333330]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Load in Sandbox</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================
          SECTION D: SUITS & TUXEDOS — FORMALWEAR & DRESS CODES (4)
         ================================================================ */}
      {section === 'formalwear' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* 4 Visual Formalwear & Dress Code Cards */}
          <div className="space-y-3 lg:col-span-7">
            {FORMALWEAR_GUIDE_CARDS.map((card) => {
              const isSelected = card.id === activeFormalCard.id;
              return (
                <div
                  key={card.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedFormalCardId(card.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedFormalCardId(card.id);
                    }
                  }}
                  className={`cursor-pointer rounded-2xl border p-5 transition-all ${
                    isSelected
                      ? 'border-[#1A1A19] bg-white shadow-[0_4px_16px_rgba(26,26,25,0.06)]'
                      : 'border-[#E2E0D8] bg-white/75 hover:border-[#BDB9AE] hover:bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`font-mono text-[11px] tracking-[0.12em] ${
                            isSelected ? 'font-semibold text-[#1A1A19]' : 'text-[#8A8780]'
                          }`}
                        >
                          FORMALWEAR {card.number}
                        </span>
                        {isSelected && (
                          <span className="rounded-full bg-[#1A1A19] px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-[#F5F4F0]">
                            Previewing
                          </span>
                        )}
                      </div>
                      <h2 className="font-serif text-2xl text-[#1A1A19]">{card.title}</h2>
                      <p className="text-xs font-medium text-[#5E5C56]">
                        {card.subtitle}
                      </p>
                    </div>

                    <span className="rounded-lg border border-[#E6E4DD] bg-[#FAF9F6] px-2.5 py-1 font-mono text-[10px] text-[#66645E]">
                      {card.examples.length} Looks
                    </span>
                  </div>

                  {isSelected && (
                    <div className="mt-4 space-y-4 border-t border-[#ECEAE4] pt-4">
                      <p className="text-sm leading-relaxed text-[#3F3E3A]">
                        {card.summary}
                      </p>

                      {/* Card 01: Suit vs. Tuxedo Comparison Table */}
                      {card.comparisonRows && (
                        <div className="overflow-hidden rounded-xl border border-[#E6E4DD] bg-[#FAF9F6]">
                          <div className="grid grid-cols-12 border-b border-[#E6E4DD] bg-[#F2F0EA] px-3 py-2 font-mono text-[9.5px] uppercase tracking-[0.09em] text-[#66645E]">
                            <span className="col-span-3">Detail</span>
                            <span className="col-span-4">Suit</span>
                            <span className="col-span-5">Tuxedo</span>
                          </div>
                          <div className="divide-y divide-[#ECEAE4]">
                            {card.comparisonRows.map((row) => (
                              <div
                                key={row.feature}
                                className="grid grid-cols-12 gap-2 px-3 py-2.5 text-xs"
                              >
                                <span className="col-span-3 font-semibold text-[#1A1A19]">
                                  {row.feature}
                                </span>
                                <span className="col-span-4 leading-snug text-[#55534D]">
                                  {row.suit}
                                </span>
                                <span className="col-span-5 leading-snug text-[#1A1A19]">
                                  {row.tuxedo}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Card 02: Core Suit Colors Visual Cards */}
                      {card.suitColors && (
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {card.suitColors.map((spec) => {
                            const swatch = getColor(spec.colorId);
                            return (
                              <div
                                key={spec.colorId}
                                className="flex items-start gap-2.5 rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-3"
                              >
                                <span
                                  className="mt-0.5 h-6 w-6 shrink-0 rounded-full border border-black/15 shadow-xs"
                                  style={{ backgroundColor: swatch.hex }}
                                />
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center justify-between gap-1.5">
                                    <span className="text-xs font-semibold text-[#1A1A19]">
                                      {spec.name}
                                    </span>
                                    <span className="rounded-full border border-[#E2E0D8] bg-white px-2 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.06em] text-[#5E5C56]">
                                      {spec.formality}
                                    </span>
                                  </div>
                                  <p className="mt-1 text-[11px] leading-snug text-[#464540]">
                                    {spec.bestFor}
                                  </p>
                                  <p className="mt-0.5 font-mono text-[10px] text-[#7A7770]">
                                    Shoes: {spec.shoesNote}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Card 01: Complete Formal-to-Casual Dress Code Comparison Table + Interactive Cards */}
                      {card.dressCodes && (
                        <div className="space-y-4">
                          {/* Quick Scannable Comparison Matrix (Jacket, Shirt, Neckwear, Footwear) */}
                          <div className="overflow-x-auto rounded-xl border border-[#E6E4DD] bg-[#FAF9F6]">
                            <table className="w-full min-w-[540px] border-collapse text-left text-[11px]">
                              <thead>
                                <tr className="border-b border-[#E6E4DD] bg-[#F2F0EA] font-mono text-[9px] uppercase tracking-[0.09em] text-[#66645E]">
                                  <th className="px-3 py-2 font-medium">Level</th>
                                  <th className="px-2.5 py-2 font-medium">Jacket</th>
                                  <th className="px-2.5 py-2 font-medium">Shirt</th>
                                  <th className="px-2.5 py-2 font-medium">Neckwear</th>
                                  <th className="px-2.5 py-2 font-medium">Footwear</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-[#ECEAE4]">
                                {card.dressCodes.map((dc) => {
                                  const exIdx = card.examples.findIndex(
                                    (e) => e.id === dc.exampleId
                                  );
                                  const isPreviewed =
                                    exIdx >= 0 &&
                                    activeFormalExample.id === card.examples[exIdx].id;
                                  return (
                                    <tr
                                      key={`tbl-${dc.id}`}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        if (exIdx >= 0) {
                                          setExampleIdxByFormalCard((prev) => ({
                                            ...prev,
                                            [card.id]: exIdx,
                                          }));
                                        }
                                      }}
                                      className={`cursor-pointer transition ${
                                        isPreviewed
                                          ? 'bg-white font-medium text-[#1A1A19]'
                                          : 'text-[#464540] hover:bg-white/70'
                                      }`}
                                    >
                                      <td className="px-3 py-2 font-semibold text-[#1A1A19]">
                                        <span className="mr-1.5 font-mono text-[9.5px] text-[#7A7770]">
                                          0{dc.rank}
                                        </span>
                                        {dc.title.replace(' (Ultra-Formal)', '')}
                                      </td>
                                      <td className="px-2.5 py-2 leading-snug">{dc.jacket}</td>
                                      <td className="px-2.5 py-2 leading-snug">{dc.shirt}</td>
                                      <td className="px-2.5 py-2 leading-snug">{dc.neckwear}</td>
                                      <td className="px-2.5 py-2 leading-snug">{dc.footwear}</td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>

                          {/* Ranked Dress Code Cards with Preview & Load in Sandbox */}
                          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                            {card.dressCodes.map((dc) => {
                              const exIdx = card.examples.findIndex(
                                (e) => e.id === dc.exampleId
                              );
                              const matchedExample =
                                exIdx >= 0 ? card.examples[exIdx] : card.examples[0];
                              const isPreviewed =
                                activeFormalExample.id === matchedExample.id;
                              return (
                                <div
                                  key={dc.id}
                                  className={`flex flex-col justify-between rounded-xl border p-3.5 transition ${
                                    isPreviewed
                                      ? 'border-[#1A1A19] bg-[#FAF9F6]'
                                      : 'border-[#E6E4DD] bg-[#FAF9F6]/70'
                                  }`}
                                >
                                  <div>
                                    <div className="flex items-center justify-between gap-2">
                                      <h3 className="text-xs font-semibold text-[#1A1A19]">
                                        {dc.rank}. {dc.title}
                                      </h3>
                                      <span className="shrink-0 rounded-full border border-[#DCDAD1] bg-white px-2 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.06em] text-[#5E5C56]">
                                        {dc.tier}
                                      </span>
                                    </div>
                                    <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#464540]">
                                      {dc.summary}
                                    </p>
                                    <p className="mt-1.5 font-mono text-[9.5px] text-[#7A7770]">
                                      {dc.essentials}
                                    </p>
                                  </div>

                                  <div className="mt-3 flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        if (exIdx >= 0) {
                                          setExampleIdxByFormalCard((prev) => ({
                                            ...prev,
                                            [card.id]: exIdx,
                                          }));
                                        }
                                      }}
                                      className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                                        isPreviewed
                                          ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                                          : 'border-[#DCDAD1] bg-white text-[#464540] hover:border-[#1A1A19]'
                                      }`}
                                    >
                                      {isPreviewed ? 'Previewing' : 'Preview'}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        onLoadInSandbox(
                                          matchedExample.outfit,
                                          `${dc.title} Dress Code`
                                        );
                                      }}
                                      className="inline-flex items-center gap-1 rounded-lg border border-[#1A1A19] bg-white px-2.5 py-1 text-[11px] font-medium text-[#1A1A19] transition hover:bg-[#1A1A19] hover:text-[#F5F4F0]"
                                    >
                                      <span>Load in Sandbox</span>
                                      <ArrowUpRight className="h-3 w-3" />
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Card 04: Buttoning & Fit Rules Visual Spec Grid */}
                      {card.fitRules && (
                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                          {card.fitRules.map((block) => (
                            <div
                              key={block.id}
                              className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-3"
                            >
                              <div className="text-xs font-semibold text-[#1A1A19]">
                                {block.title}
                              </div>
                              <div className="font-mono text-[9.5px] text-[#7A7770]">
                                {block.subtitle}
                              </div>
                              <div className="mt-2.5 space-y-2">
                                {block.points.map((pt) => (
                                  <div key={pt.label} className="text-[11px] leading-snug">
                                    <div className="flex items-center gap-1.5">
                                      {pt.state && (
                                        <span
                                          className={`inline-block h-2 w-2 rounded-full ${
                                            pt.state === 'always'
                                              ? 'bg-[#3B6241]'
                                              : pt.state === 'sometimes'
                                              ? 'bg-[#C48E3F]'
                                              : 'bg-[#A13B43]'
                                          }`}
                                        />
                                      )}
                                      <span className="font-semibold text-[#1A1A19]">
                                        {pt.label}
                                      </span>
                                    </div>
                                    <p className="mt-0.5 text-[#57554F]">{pt.detail}</p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      <ul className="space-y-1.5">
                        {card.keyTakeaways.map((tip, i) => {
                          const isDont =
                            tip.startsWith('Never') || tip.startsWith('Avoid');
                          return (
                            <li
                              key={i}
                              className="flex items-start gap-2 text-xs leading-relaxed text-[#57554F]"
                            >
                              {isDont ? (
                                <X className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A13B43]" />
                              ) : (
                                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3B6241]" />
                              )}
                              <span>{tip}</span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Sticky Live Formalwear Studio */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#7A7770]">
                  <Award className="h-3.5 w-3.5" />
                  <span>Live Formalwear Studio</span>
                </span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                    activeFormalExample.verdict === 'dont'
                      ? 'border-[#E4C3C6] bg-[#F6E8E8] text-[#7D2B32]'
                      : 'border-[#C9D8C5] bg-[#E9EFE7] text-[#28472D]'
                  }`}
                >
                  {activeFormalExample.badge} • {liveFormalAnalysis.score}
                </span>
              </div>

              <h3 className="mt-2 font-serif text-2xl text-[#1A1A19]">
                {activeFormalCard.title}
              </h3>

              {/* Example Switcher Pills */}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {activeFormalCard.examples.map((ex, idx) => {
                  const active = idx === activeFormalExIdx;
                  return (
                    <button
                      key={ex.id}
                      type="button"
                      onClick={() =>
                        setExampleIdxByFormalCard((prev) => ({
                          ...prev,
                          [activeFormalCard.id]: idx,
                        }))
                      }
                      className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                        active
                          ? 'bg-[#1A1A19] text-[#F5F4F0]'
                          : 'border border-[#E2E0D8] bg-[#FAF9F6] text-[#5E5C56] hover:border-[#BDB9AE] hover:text-[#1A1A19]'
                      }`}
                    >
                      {ex.label}
                    </button>
                  );
                })}
              </div>

              {/* Live SVG Preview */}
              <div className="blueprint-grid relative mt-4 flex flex-col items-center rounded-xl border border-[#DFDDD5] px-4 py-5">
                <span className="pointer-events-none absolute top-2 left-2 h-2 w-2 border-t border-l border-[#C7C4B9]" />
                <span className="pointer-events-none absolute top-2 right-2 h-2 w-2 border-t border-r border-[#C7C4B9]" />
                <span className="pointer-events-none absolute bottom-2 left-2 h-2 w-2 border-b border-l border-[#C7C4B9]" />
                <span className="pointer-events-none absolute bottom-2 right-2 h-2 w-2 border-b border-r border-[#C7C4B9]" />
                <OutfitSilhouette outfit={activeFormalExample.outfit} size="md" />
              </div>

              <p className="mt-3.5 text-xs leading-relaxed text-[#464540]">
                {activeFormalExample.caption}
              </p>

              {/* Tailoring Spec Breakdown */}
              <div className="mt-4 space-y-2 border-t border-[#ECEAE4] pt-4">
                {activeFormalExample.specs.map((row, idx) => {
                  const col = getColor(row.colorId);
                  return (
                    <div
                      key={`${row.slot}-${idx}`}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15"
                          style={{ backgroundColor: col.hex }}
                        />
                        <span className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#7A7770]">
                          {row.slot}
                        </span>
                        <span className="truncate font-medium text-[#1A1A19]">
                          {row.detail}
                        </span>
                      </div>
                      <span className="shrink-0 text-right text-[11px] text-[#5E5C56]">
                        {row.note}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Load in Sandbox CTA */}
              <button
                type="button"
                onClick={() =>
                  onLoadInSandbox(
                    activeFormalExample.outfit,
                    `${activeFormalCard.title}: ${activeFormalExample.label}`
                  )
                }
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1A1A19] px-4 py-2.5 text-xs font-medium text-[#F5F4F0] transition hover:bg-[#333330]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Load in Sandbox</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================
          SECTION E: FITS & PROPORTIONS (4) + BODY SHAPES (5)
         ================================================================ */}
      {section === 'fits' && (
        <div className="space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E2E0D8] bg-white px-4 py-2.5">
            <span className="text-xs text-[#5E5C56]">
              Explore core fit rules below, or jump straight to{' '}
              <strong className="font-semibold text-[#1A1A19]">
                Body Shapes &amp; Dressing for Your Build
              </strong>{' '}
              (5 silhouettes).
            </span>
            <a
              href="#body-shapes-module"
              className="inline-flex items-center gap-1 rounded-full border border-[#1A1A19] bg-[#FAF9F6] px-3 py-1 text-[11px] font-medium text-[#1A1A19] transition hover:bg-[#1A1A19] hover:text-[#F5F4F0]"
            >
              <span>Body Shapes (5)</span>
              <ChevronDown className="h-3 w-3" />
            </a>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            {FIT_GUIDE_CARDS.map((card) => {
              const isSelected = card.id === activeFitCard.id;
              return (
                <div
                  key={card.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedFitCardId(card.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedFitCardId(card.id);
                    }
                  }}
                  className={`cursor-pointer rounded-2xl border p-5 transition-all ${
                    isSelected
                      ? 'border-[#1A1A19] bg-white shadow-[0_4px_16px_rgba(26,26,25,0.06)]'
                      : 'border-[#E2E0D8] bg-white/75 hover:border-[#BDB9AE] hover:bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`font-mono text-[11px] tracking-[0.12em] ${
                            isSelected ? 'font-semibold text-[#1A1A19]' : 'text-[#8A8780]'
                          }`}
                        >
                          PROPORTION {card.number}
                        </span>
                        {isSelected && (
                          <span className="rounded-full bg-[#1A1A19] px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-[#F5F4F0]">
                            Previewing
                          </span>
                        )}
                      </div>
                      <h2 className="font-serif text-2xl text-[#1A1A19]">{card.title}</h2>
                      <p className="text-xs font-medium text-[#5E5C56]">
                        {card.subtitle}
                      </p>
                    </div>

                    <span className="rounded-lg border border-[#E6E4DD] bg-[#FAF9F6] px-2.5 py-1 font-mono text-[10px] text-[#66645E]">
                      {card.examples.length} {card.examples.length === 1 ? 'Preset' : 'Presets'}
                    </span>
                  </div>

                  {isSelected && (
                    <div className="mt-4 space-y-3 border-t border-[#ECEAE4] pt-4">
                      <p className="text-sm leading-relaxed text-[#3F3E3A]">
                        {card.summary}
                      </p>
                      <ul className="space-y-1.5">
                        {card.keyTakeaways.map((tip, i) => {
                          const isDont = tip.startsWith('Avoid');
                          return (
                            <li
                              key={i}
                              className="flex items-start gap-2 text-xs leading-relaxed text-[#57554F]"
                            >
                              {isDont ? (
                                <X className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A13B43]" />
                              ) : (
                                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3B6241]" />
                              )}
                              <span>{tip}</span>
                            </li>
                          );
                        })}
                      </ul>

                      {card.visualRows && card.visualRows.length > 0 && (
                        <div className="mt-3 rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-3.5">
                          <div className="mb-2.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
                            {card.visualTableTitle}
                          </div>
                          <div className="space-y-2">
                            {card.visualRows.map((row) => (
                              <div
                                key={row.title}
                                className="flex flex-col justify-between gap-1 rounded-lg border border-[#ECEAE4] bg-white px-3 py-2 sm:flex-row sm:items-center"
                              >
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    <span className="text-xs font-semibold text-[#1A1A19]">
                                      {row.title}
                                    </span>
                                    {row.recommended && (
                                      <span className="rounded-full bg-[#E9EFE7] px-1.5 py-0.5 font-mono text-[8.5px] uppercase text-[#28472D]">
                                        Recommended
                                      </span>
                                    )}
                                  </div>
                                  <p className="mt-0.5 text-[11px] text-[#66645E]">
                                    {row.detail}
                                  </p>
                                </div>
                                <span className="shrink-0 font-mono text-[10.5px] font-semibold text-[#1A1A19]">
                                  {row.ratioOrSpec}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Sticky Live Proportion Studio */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#7A7770]">
                  <Ruler className="h-3.5 w-3.5" />
                  <span>Live Fit Studio</span>
                </span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                    activeFitExample.verdict === 'dont'
                      ? 'border-[#E4C3C6] bg-[#F6E8E8] text-[#7D2B32]'
                      : 'border-[#C9D8C5] bg-[#E9EFE7] text-[#28472D]'
                  }`}
                >
                  {activeFitExample.badge} • {liveFitAnalysis.score}
                </span>
              </div>

              <h3 className="mt-2 font-serif text-2xl text-[#1A1A19]">
                {activeFitCard.title}
              </h3>

              {activeFitCard.examples.length > 1 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {activeFitCard.examples.map((ex, idx) => {
                    const active = idx === activeFitExIdx;
                    return (
                      <button
                        key={ex.id}
                        type="button"
                        onClick={() =>
                          setExampleIdxByFitCard((prev) => ({
                            ...prev,
                            [activeFitCard.id]: idx,
                          }))
                        }
                        className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                          active
                            ? 'bg-[#1A1A19] text-[#F5F4F0]'
                            : 'border border-[#E2E0D8] bg-[#FAF9F6] text-[#5E5C56] hover:border-[#BDB9AE] hover:text-[#1A1A19]'
                        }`}
                      >
                        {ex.label}
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="blueprint-grid relative mt-4 flex flex-col items-center rounded-xl border border-[#DFDDD5] px-4 py-5">
                <span className="pointer-events-none absolute top-2 left-2 h-2 w-2 border-t border-l border-[#C7C4B9]" />
                <span className="pointer-events-none absolute top-2 right-2 h-2 w-2 border-t border-r border-[#C7C4B9]" />
                <span className="pointer-events-none absolute bottom-2 left-2 h-2 w-2 border-b border-l border-[#C7C4B9]" />
                <span className="pointer-events-none absolute bottom-2 right-2 h-2 w-2 border-b border-r border-[#C7C4B9]" />
                <OutfitSilhouette outfit={activeFitExample.outfit} size="md" />
              </div>

              <p className="mt-3.5 text-xs leading-relaxed text-[#464540]">
                {activeFitExample.caption}
              </p>

              <div className="mt-4 space-y-2 border-t border-[#ECEAE4] pt-4">
                {activeFitExample.specs.map((row, idx) => {
                  const col = getColor(row.colorId);
                  return (
                    <div
                      key={`${row.slot}-${idx}`}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15"
                          style={{ backgroundColor: col.hex }}
                        />
                        <span className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#7A7770]">
                          {row.slot}
                        </span>
                        <span className="truncate font-medium text-[#1A1A19]">
                          {row.detail}
                        </span>
                      </div>
                      <span className="shrink-0 text-right text-[11px] text-[#5E5C56]">
                        {row.note}
                      </span>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() =>
                  onLoadInSandbox(
                    activeFitExample.outfit,
                    `${activeFitCard.title}: ${activeFitExample.label}`
                  )
                }
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1A1A19] px-4 py-2.5 text-xs font-medium text-[#F5F4F0] transition hover:bg-[#333330]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Load in Sandbox</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          </div>

          <BodyShapesGuide onLoadInSandbox={onLoadInSandbox} />
        </div>
      )}
    </div>
  );
}

import { useId, useMemo, useState } from 'react';
import { ArrowUpRight, Check, Sparkles } from 'lucide-react';
import { OutfitState } from '../data/colors';
import {
  TIE_KNOT_GUIDES,
  TieStepDiagramKind,
} from '../data/tieKnotsGuide';
import { analyzeOutfit } from '../engine/matchAnalyzer';
import { OutfitSilhouette } from './OutfitSilhouette';

interface TieKnotsGuideProps {
  onLoadInSandbox: (outfit: OutfitState, label: string) => void;
}

/**
 * High-contrast, textbook-clear 180x200 SVG instructional diagram for every tie-folding step.
 * - Wide End: Rich Navy (#1E3A5F) with crisp dark outline (#0F2138, strokeWidth=2)
 * - Narrow End: Warm Tan (#D6C7B2) with subtle diagonal hatch pattern & crisp border
 * - Strict Z-Order with white halo gaps (stroke="#FFFFFF") so over vs. under is unmistakable
 * - Bold Terracotta/Amber (#D97706) motion arrows: SOLID = front/over move, DASHED = behind/under move
 */
function TieStepDiagram({ kind }: { kind: TieStepDiagramKind }) {
  const uid = useId().replace(/:/g, '');
  const hatchId = `narrow-hatch-${uid}`;
  const arrowId = `arrow-amber-${uid}`;

  const wideFill = '#1E3A5F';
  const wideStroke = '#0F2138';
  const wideInsideFill = '#4E6B8F';
  const narrowFill = `url(#${hatchId})`;
  const narrowStroke = '#6E6252';
  const arrowColor = '#D97706';

  /** Renders a tie segment with a white depth halo underneath so overlapping passes clearly show over vs. under */
  const renderPass = (
    d: string,
    fill: string,
    stroke: string,
    opts?: { dashArray?: string; haloWidth?: number }
  ) => (
    <>
      <path
        d={d}
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={opts?.haloWidth ?? 6}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d={d}
        fill={fill}
        stroke={stroke}
        strokeWidth="2"
        strokeLinejoin="round"
        strokeDasharray={opts?.dashArray}
      />
    </>
  );

  /** Renders a bold directional arrow (solid = front/over, dashed = behind/under) with a white readability casing */
  const renderArrow = (d: string, behind = false) => (
    <>
      <path
        d={d}
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeOpacity="0.9"
      />
      <path
        d={d}
        fill="none"
        stroke={arrowColor}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={behind ? '7 5' : undefined}
        markerEnd={`url(#${arrowId})`}
      />
    </>
  );

  return (
    <svg
      viewBox="0 0 180 200"
      className="mx-auto block h-auto w-full max-w-[184px] rounded-xl border border-[#E6E4DD] bg-white"
      role="img"
      aria-label={`Diagram illustrating ${kind.replace(/-/g, ' ')}`}
    >
      <defs>
        {/* Diagonal hatch pattern for Narrow End so Wide vs. Narrow is instantly clear */}
        <pattern
          id={hatchId}
          width="8"
          height="8"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="8" height="8" fill="#D6C7B2" />
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="8"
            stroke="#BCA98E"
            strokeWidth="2.2"
          />
        </pattern>

        {/* Bold Amber Arrowhead Marker */}
        <marker
          id={arrowId}
          viewBox="0 0 12 12"
          refX="8.5"
          refY="6"
          markerWidth="6.5"
          markerHeight="6.5"
          orient="auto-start-reverse"
        >
          <path
            d="M 1.5 1.5 L 10.5 6 L 1.5 10.5 L 3.8 6 Z"
            fill={arrowColor}
          />
        </marker>
      </defs>

      {/* Subtle blueprint card framing dots */}
      <rect x="0" y="0" width="180" height="200" fill="#FFFFFF" />

      {/* Clean White Shirt Collar Reference at Top */}
      <g>
        {/* Soft collar neck opening shadow */}
        <path
          d="M 52 24 Q 90 36 128 24 L 122 44 Q 90 52 58 44 Z"
          fill="#F1F5F9"
          stroke="#CBD5E1"
          strokeWidth="1.2"
        />
        {/* Left & Right White Collar Wings */}
        <path
          d="M 32 18 Q 58 28 84 44 L 44 62 L 22 34 Z"
          fill="#FFFFFF"
          stroke="#64748B"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M 148 18 Q 122 28 96 44 L 136 62 L 158 34 Z"
          fill="#FFFFFF"
          stroke="#64748B"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Neckband arc */}
        <path
          d="M 46 22 Q 90 34 134 22"
          fill="none"
          stroke="#94A3B8"
          strokeWidth="1.5"
        />
        {/* Shirt top button anchor */}
        <circle cx="90" cy="46" r="3" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.3" />
      </g>

      {/* ================= STEP 1: START RIGHT OVER LEFT ================= */}
      {kind === 'start-right-over-left' && (
        <>
          {/* UNDER: Narrow end hanging left-to-right */}
          {renderPass(
            'M 75 43 L 87 43 L 122 152 L 111 163 L 101 151 Z',
            narrowFill,
            narrowStroke
          )}
          {/* OVER: Wide end crossing boldly right-to-left */}
          {renderPass(
            'M 94 42 L 112 45 L 70 175 L 54 186 L 44 169 Z',
            wideFill,
            wideStroke
          )}
          {/* Front/over motion arrow (right -> left) */}
          {renderArrow('M 134 86 Q 98 76 62 100', false)}
          <text x="128" y="176" fontSize="9.5" fill="#6E6252" fontFamily="monospace" fontWeight="600">NARROW</text>
          <text x="16" y="190" fontSize="9.5" fill="#1E3A5F" fontFamily="monospace" fontWeight="700">WIDE</text>
        </>
      )}

      {/* ================= STEP 1 (PRATT): INSIDE-OUT UNDER NARROW ================= */}
      {kind === 'start-inside-out' && (
        <>
          {/* UNDER: Wide end (seam-side out!) passing behind narrow to left */}
          {renderPass(
            'M 93 42 L 112 46 L 69 175 L 53 186 L 43 169 Z',
            wideInsideFill,
            wideStroke
          )}
          {/* Visible dashed seam running down inside-out wide blade */}
          <path
            d="M 101 48 L 57 177"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.6"
            strokeDasharray="4 4"
          />
          {/* OVER: Narrow end sitting cleanly on top */}
          {renderPass(
            'M 74 43 L 88 43 L 122 152 L 111 163 L 100 151 Z',
            narrowFill,
            narrowStroke
          )}
          {/* Behind/under motion arrow */}
          {renderArrow('M 134 86 Q 98 106 58 108', true)}
          <rect x="14" y="168" width="66" height="17" rx="4" fill="#FAF9F6" stroke="#CBD5E1" strokeWidth="1" />
          <text x="20" y="180" fontSize="8.5" fill="#1E3A5F" fontFamily="monospace" fontWeight="700">SEAM OUT</text>
        </>
      )}

      {/* ================= WRAP BEHIND TO RIGHT ================= */}
      {kind === 'wrap-behind-right' && (
        <>
          {/* BEHIND: Wide end emerging from behind narrow toward the right */}
          {renderPass(
            'M 76 74 L 94 74 L 146 138 L 136 156 L 118 148 L 80 96 Z',
            wideFill,
            wideStroke
          )}
          {/* MIDDLE: Narrow end hanging straight down center */}
          {renderPass(
            'M 83 54 L 97 54 L 102 174 L 90 185 L 78 174 Z',
            narrowFill,
            narrowStroke
          )}
          {/* FRONT: Base crossover at collar */}
          {renderPass(
            'M 75 43 L 105 43 L 99 74 L 81 74 Z',
            wideFill,
            wideStroke
          )}
          {/* Dashed BEHIND arrow wrapping left -> behind -> right */}
          {renderArrow('M 42 104 Q 88 122 142 106', true)}
        </>
      )}

      {/* ================= UP & DOWN LEFT NECK LOOP ================= */}
      {kind === 'up-left-loop' && (
        <>
          {/* Narrow end hanging straight down center */}
          {renderPass(
            'M 84 62 L 96 62 L 101 174 L 90 185 L 79 174 Z',
            narrowFill,
            narrowStroke
          )}
          {/* Collar knot base */}
          {renderPass(
            'M 76 44 L 104 44 L 99 72 L 81 72 Z',
            wideFill,
            wideStroke
          )}
          {/* Wide end looping up through neck opening and draping down left */}
          {renderPass(
            'M 82 44 C 52 46 38 78 36 146 L 54 156 L 64 140 C 64 94 72 70 88 60 Z',
            wideFill,
            wideStroke
          )}
          {/* Solid front arrow curving up over collar and down left */}
          {renderArrow('M 84 62 C 74 22 46 28 46 92', false)}
        </>
      )}

      {/* ================= UP & DOWN RIGHT NECK LOOP ================= */}
      {kind === 'down-right-loop' && (
        <>
          {/* Narrow end hanging straight down center */}
          {renderPass(
            'M 84 64 L 96 64 L 101 174 L 90 185 L 79 174 Z',
            narrowFill,
            narrowStroke
          )}
          {/* Collar knot triangle base */}
          {renderPass(
            'M 72 44 L 108 44 L 99 74 L 81 74 Z',
            wideFill,
            wideStroke
          )}
          {/* Wide end looping over collar and dropping down right side */}
          {renderPass(
            'M 98 44 C 128 46 142 78 144 146 L 126 156 L 116 140 C 116 94 108 70 92 60 Z',
            wideFill,
            wideStroke
          )}
          {/* Solid front arrow curving up over collar and down right */}
          {renderArrow('M 96 62 C 106 22 134 28 134 92', false)}
        </>
      )}

      {/* ================= WRAP ACROSS FRONT (RIGHT -> LEFT) ================= */}
      {kind === 'cross-front-left' && (
        <>
          {/* UNDER: Narrow end straight down center */}
          {renderPass(
            'M 84 62 L 96 62 L 101 174 L 90 185 L 79 174 Z',
            narrowFill,
            narrowStroke
          )}
          {/* Collar base */}
          {renderPass(
            'M 74 44 L 106 44 L 100 68 L 80 68 Z',
            wideFill,
            wideStroke
          )}
          {/* OVER: Wide horizontal front wrap sweeping right -> left */}
          {renderPass(
            'M 122 58 L 54 64 L 38 142 L 56 154 L 74 86 L 124 80 Z',
            wideFill,
            wideStroke,
            { haloWidth: 7.5 }
          )}
          {/* Bold solid front arrow right -> left */}
          {renderArrow('M 142 106 L 58 106', false)}
        </>
      )}

      {/* ================= WRAP ACROSS FRONT (LEFT -> RIGHT) ================= */}
      {kind === 'cross-front-right' && (
        <>
          {/* UNDER: Narrow end straight down center */}
          {renderPass(
            'M 84 62 L 96 62 L 101 174 L 90 185 L 79 174 Z',
            narrowFill,
            narrowStroke
          )}
          {/* Collar base */}
          {renderPass(
            'M 74 44 L 106 44 L 100 68 L 80 68 Z',
            wideFill,
            wideStroke
          )}
          {/* OVER: Wide horizontal front wrap sweeping left -> right */}
          {renderPass(
            'M 58 58 L 126 64 L 142 142 L 124 154 L 106 86 L 56 80 Z',
            wideFill,
            wideStroke,
            { haloWidth: 7.5 }
          )}
          {/* Bold solid front arrow left -> right */}
          {renderArrow('M 38 106 L 122 106', false)}
        </>
      )}

      {/* ================= PULL UP THROUGH NECK LOOP FROM BEHIND ================= */}
      {kind === 'up-center-behind' && (
        <>
          {/* UNDER: Narrow end center */}
          {renderPass(
            'M 84 78 L 96 78 L 101 174 L 90 185 L 79 174 Z',
            narrowFill,
            narrowStroke
          )}
          {/* Wide end emerging straight UP behind the knot through collar opening */}
          {renderPass(
            'M 77 10 L 103 10 L 98 54 L 82 54 Z',
            wideInsideFill,
            wideStroke
          )}
          {/* OVER: Horizontal front knot wrap (wide end passes BEHIND this!) */}
          {renderPass(
            'M 68 48 L 112 48 L 104 82 L 76 82 Z',
            wideFill,
            wideStroke,
            { haloWidth: 7.5 }
          )}
          {/* Dashed behind arrow rising straight up behind knot */}
          {renderArrow('M 90 132 L 90 18', true)}
        </>
      )}

      {/* ================= TUCK DOWN THROUGH FRONT LOOP ================= */}
      {kind === 'tuck-down-front' && (
        <>
          {/* UNDER: Narrow end tucked neatly behind */}
          {renderPass(
            'M 85 84 L 95 84 L 99 172 L 90 182 L 81 172 Z',
            narrowFill,
            narrowStroke
          )}
          {/* Top emerging bend dropping into front loop */}
          {renderPass(
            'M 78 36 Q 90 22 102 36 L 99 54 L 81 54 Z',
            wideFill,
            wideStroke
          )}
          {/* Front horizontal knot band */}
          {renderPass(
            'M 68 50 L 112 50 L 104 80 L 76 80 Z',
            wideFill,
            wideStroke,
            { haloWidth: 7 }
          )}
          {/* Wide blade emerging downward out of bottom of knot loop */}
          {renderPass(
            'M 78 80 L 102 80 L 109 162 L 90 179 L 71 162 Z',
            wideFill,
            wideStroke
          )}
          {/* Solid downward tuck arrow */}
          {renderArrow('M 90 46 L 90 140', false)}
        </>
      )}

      {/* ================= FINISH: SLIM FOUR-IN-HAND ================= */}
      {kind === 'tighten-slim' && (
        <>
          {/* Wide hanging blade */}
          {renderPass(
            'M 81 80 L 99 80 L 108 172 L 90 190 L 72 172 Z',
            wideFill,
            wideStroke
          )}
          {/* Slim, slightly asymmetrical Four-in-Hand knot */}
          {renderPass(
            'M 77 44 L 105 46 L 99 84 L 82 82 Z',
            wideFill,
            wideStroke,
            { haloWidth: 7 }
          )}
          {/* Crisp dimple fold */}
          <path d="M 90 85 L 90 112" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.8" />
          {/* Gentle tighten upward arrow on knot */}
          {renderArrow('M 128 112 L 128 60', false)}
          <text x="115" y="130" fontSize="8.5" fill="#D97706" fontFamily="monospace" fontWeight="700">SLIDE UP</text>
        </>
      )}

      {/* ================= FINISH: MEDIUM HALF-WINDSOR ================= */}
      {kind === 'tighten-medium' && (
        <>
          {renderPass(
            'M 80 80 L 100 80 L 109 172 L 90 190 L 71 172 Z',
            wideFill,
            wideStroke
          )}
          {/* Balanced symmetrical Half-Windsor triangle */}
          {renderPass(
            'M 69 44 L 111 44 L 101 83 L 79 83 Z',
            wideFill,
            wideStroke,
            { haloWidth: 7 }
          )}
          <path d="M 90 84 L 90 112" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeOpacity="0.85" />
          {renderArrow('M 132 112 L 132 60', false)}
          <text x="117" y="130" fontSize="8.5" fill="#D97706" fontFamily="monospace" fontWeight="700">CENTER</text>
        </>
      )}

      {/* ================= FINISH: WIDE FULL WINDSOR ================= */}
      {kind === 'tighten-wide' && (
        <>
          {renderPass(
            'M 79 82 L 101 82 L 110 172 L 90 190 L 70 172 Z',
            wideFill,
            wideStroke
          )}
          {/* Wide authoritative symmetrical Full Windsor triangle */}
          {renderPass(
            'M 58 43 L 122 43 L 103 84 L 77 84 Z',
            wideFill,
            wideStroke,
            { haloWidth: 7.5 }
          )}
          {/* Deep twin dimple highlight */}
          <path
            d="M 86 85 Q 90 98 90 114 M 94 85 Q 90 98 90 114"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeOpacity="0.85"
          />
          {renderArrow('M 138 112 L 138 60', false)}
          <text x="124" y="130" fontSize="8.5" fill="#D97706" fontFamily="monospace" fontWeight="700">CINCH</text>
        </>
      )}

      {/* ================= FINISH: NEAT PRATT / SHELBY ================= */}
      {kind === 'tighten-neat' && (
        <>
          {renderPass(
            'M 81 78 L 99 78 L 108 172 L 90 190 L 72 172 Z',
            wideFill,
            wideStroke
          )}
          {/* Compact tidy Pratt triangle */}
          {renderPass(
            'M 71 45 L 109 45 L 99 79 L 81 79 Z',
            wideFill,
            wideStroke,
            { haloWidth: 7 }
          )}
          <path d="M 90 80 L 90 108" stroke="#FFFFFF" strokeWidth="2.1" strokeLinecap="round" strokeOpacity="0.85" />
          {renderArrow('M 132 110 L 132 60', false)}
          <text x="116" y="128" fontSize="8.5" fill="#D97706" fontFamily="monospace" fontWeight="700">SNUG</text>
        </>
      )}

      {/* ================= BOW TIE STEP 1: DRAPE +1.5" LONGER ================= */}
      {kind === 'bow-drape' && (
        <>
          {/* Left shorter end */}
          {renderPass(
            'M 62 46 L 75 46 L 77 124 Q 68 134 58 124 Z',
            narrowFill,
            narrowStroke
          )}
          {/* Right 1.5" longer end */}
          {renderPass(
            'M 105 46 L 118 46 L 122 154 Q 112 166 102 154 Z',
            wideFill,
            wideStroke
          )}
          {/* Reference measurement bracket */}
          <path d="M 132 128 L 140 128 L 140 158 L 132 158" fill="none" stroke={arrowColor} strokeWidth="2.2" />
          <text x="143" y="147" fontSize="9.5" fill={arrowColor} fontFamily="monospace" fontWeight="700">+1.5&quot;</text>
        </>
      )}

      {/* ================= BOW TIE STEP 2: OVERHAND BASE KNOT ================= */}
      {kind === 'bow-overhand' && (
        <>
          {/* Shorter end dropping left */}
          {renderPass(
            'M 80 62 L 94 62 L 76 150 Q 65 156 58 144 Z',
            narrowFill,
            narrowStroke
          )}
          {/* Long end crossing over and looping UP over right shoulder */}
          {renderPass(
            'M 78 52 L 102 52 L 138 22 L 152 34 L 106 72 L 80 70 Z',
            wideFill,
            wideStroke,
            { haloWidth: 7 }
          )}
          {renderArrow('M 104 78 Q 130 62 142 36', false)}
        </>
      )}

      {/* ================= BOW TIE STEP 3: FOLD FRONT BOW WING ================= */}
      {kind === 'bow-first-fold' && (
        <>
          {/* Long end still resting upward */}
          {renderPass(
            'M 83 24 L 97 24 L 100 68 L 80 68 Z',
            wideFill,
            wideStroke
          )}
          {/* Shorter end folded horizontally into first bow silhouette */}
          {renderPass(
            'M 42 74 Q 34 88 42 102 L 90 92 L 138 102 Q 146 88 138 74 L 90 84 Z',
            narrowFill,
            narrowStroke,
            { haloWidth: 7 }
          )}
          {/* Pinch center dot & folding arrow */}
          <circle cx="90" cy="88" r="5" fill={arrowColor} stroke="#FFFFFF" strokeWidth="1.8" />
          {renderArrow('M 52 132 Q 62 112 78 100', false)}
        </>
      )}

      {/* ================= BOW TIE STEP 4: DROP LONG END OVER CENTER ================= */}
      {kind === 'bow-drop-front' && (
        <>
          {/* Front horizontal folded wing */}
          {renderPass(
            'M 40 72 Q 32 88 40 104 L 90 93 L 140 104 Q 148 88 140 72 L 90 83 Z',
            narrowFill,
            narrowStroke
          )}
          {/* Long end dropping straight down over center band */}
          {renderPass(
            'M 80 48 L 100 48 L 102 152 Q 90 164 78 152 Z',
            wideFill,
            wideStroke,
            { haloWidth: 7.5 }
          )}
          {renderArrow('M 90 58 L 90 136', false)}
        </>
      )}

      {/* ================= BOW TIE STEP 5: FOLD & TUCK THROUGH BACK LOOP ================= */}
      {kind === 'bow-tuck-loop' && (
        <>
          {/* Left wing */}
          {renderPass(
            'M 36 72 Q 28 88 36 104 L 84 93 L 84 83 Z',
            narrowFill,
            narrowStroke
          )}
          {/* Right folded loop being pushed behind center knot */}
          {renderPass(
            'M 144 72 Q 152 88 144 104 L 96 93 L 96 83 Z',
            wideInsideFill,
            wideStroke
          )}
          {/* Center knot band on top */}
          {renderPass(
            'M 81 72 L 99 72 Q 102 88 99 104 L 81 104 Q 78 88 81 72 Z',
            wideFill,
            wideStroke,
            { haloWidth: 7 }
          )}
          {/* Dashed behind arrow pushing folded end through back loop */}
          {renderArrow('M 96 146 Q 130 138 118 98', true)}
        </>
      )}

      {/* ================= BOW TIE STEP 6: FINISH & LEVEL WINGS ================= */}
      {kind === 'bow-finish' && (
        <>
          {/* Crisp symmetrical finished butterfly bow tie */}
          {renderPass(
            'M 81 80 L 36 62 Q 26 74 26 88 Q 26 102 36 114 L 81 96 Z',
            wideFill,
            wideStroke
          )}
          {renderPass(
            'M 99 80 L 144 62 Q 154 74 154 88 Q 154 102 144 114 L 99 96 Z',
            wideFill,
            wideStroke
          )}
          {/* Center band */}
          {renderPass(
            'M 80 73 L 100 73 Q 103 88 100 103 L 80 103 Q 77 88 80 73 Z',
            wideFill,
            wideStroke,
            { haloWidth: 6.5 }
          )}
          {/* Subtle wing crease details */}
          <path d="M 38 88 L 68 88 M 112 88 L 142 88" stroke="#FFFFFF" strokeWidth="1.6" strokeOpacity="0.55" strokeLinecap="round" />
          {/* Opposite tug arrows */}
          {renderArrow('M 64 136 L 30 136', false)}
          {renderArrow('M 116 136 L 150 136', false)}
          <text x="58" y="160" fontSize="8.5" fill="#D97706" fontFamily="monospace" fontWeight="700">TUG LOOPS</text>
        </>
      )}
    </svg>
  );
}

function difficultyBadgeClass(diff: 'Beginner' | 'Intermediate' | 'Advanced'): string {
  switch (diff) {
    case 'Beginner':
      return 'border-[#C9D8C5] bg-[#E9EFE7] text-[#28472D]';
    case 'Intermediate':
      return 'border-[#CBD7E1] bg-[#EDF1F4] text-[#284257]';
    case 'Advanced':
      return 'border-[#E7D0B1] bg-[#F8EFE2] text-[#7A4D1D]';
  }
}

export function TieKnotsGuide({ onLoadInSandbox }: TieKnotsGuideProps) {
  const [selectedId, setSelectedId] = useState<string>(TIE_KNOT_GUIDES[0].id);

  const activeKnot =
    TIE_KNOT_GUIDES.find((k) => k.id === selectedId) ?? TIE_KNOT_GUIDES[0];

  const liveAnalysis = useMemo(
    () => analyzeOutfit(activeKnot.outfit),
    [activeKnot]
  );

  return (
    <div className="space-y-6">
      {/* 5-Knot Selector Bar across top so step diagrams get generous full-width room */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
        {TIE_KNOT_GUIDES.map((knot) => {
          const isSelected = knot.id === activeKnot.id;
          return (
            <button
              key={knot.id}
              type="button"
              onClick={() => setSelectedId(knot.id)}
              className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition-all ${
                isSelected
                  ? 'border-[#1A1A19] bg-white ring-1 ring-[#1A1A19] shadow-[0_4px_14px_rgba(26,26,25,0.06)]'
                  : 'border-[#E2E0D8] bg-white/80 hover:border-[#BDB9AE] hover:bg-white'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-1.5">
                <span className="font-mono text-[10px] tracking-[0.11em] text-[#7A7770]">
                  {knot.number}
                </span>
                <span
                  className={`rounded-full border px-2 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.06em] ${difficultyBadgeClass(
                    knot.difficulty
                  )}`}
                >
                  {knot.difficulty}
                </span>
              </div>
              <span className="mt-1.5 font-serif text-lg leading-snug text-[#1A1A19]">
                {knot.title}
              </span>
              <span className="mt-0.5 font-mono text-[9.5px] text-[#66645E]">
                {knot.sizeSymmetry}
              </span>
            </button>
          );
        })}
      </div>

      {/* Visual Diagram Legend + Generous Step-by-Step Cards Grid (2-3 cols desktop, 1-2 mobile) */}
      <div className="rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-6">
        <div className="flex flex-col justify-between gap-3 border-b border-[#ECEAE4] pb-4 md:flex-row md:items-end">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#7A7770]">
                KNOT {activeKnot.number} · {activeKnot.steps.length} STEPS
              </span>
              <span
                className={`rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.06em] ${difficultyBadgeClass(
                  activeKnot.difficulty
                )}`}
              >
                {activeKnot.difficulty}
              </span>
              <span className="rounded-full border border-[#E2E0D8] bg-[#FAF9F6] px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.05em] text-[#5E5C56]">
                {activeKnot.sizeSymmetry}
              </span>
            </div>
            <h2 className="mt-1.5 font-serif text-3xl text-[#1A1A19]">
              How to Tie a {activeKnot.title}
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[#55534D]">
              {activeKnot.summary}
            </p>
          </div>

          {/* 4-Item Diagram Color & Motion Legend */}
          <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] px-3.5 py-2.5 text-[11px] font-medium text-[#3F3E3A]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3.5 w-3.5 rounded-[4px] border-2 border-[#0F2138] bg-[#1E3A5F]" />
              <span>Wide End</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-3.5 w-3.5 rounded-[4px] border border-[#6E6252]"
                style={{
                  backgroundColor: '#D6C7B2',
                  backgroundImage:
                    'repeating-linear-gradient(135deg, #BCA98E 0px, #BCA98E 1.5px, transparent 1.5px, transparent 4px)',
                }}
              />
              <span>Narrow End</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <svg viewBox="0 0 22 10" className="h-2.5 w-5" aria-hidden="true">
                <line x1="1" y1="5" x2="16" y2="5" stroke="#D97706" strokeWidth="2.4" strokeLinecap="round" />
                <path d="M13 1.5 L20 5 L13 8.5 Z" fill="#D97706" />
              </svg>
              <span>Front Move</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <svg viewBox="0 0 22 10" className="h-2.5 w-5" aria-hidden="true">
                <line x1="1" y1="5" x2="15" y2="5" stroke="#D97706" strokeWidth="2.4" strokeDasharray="3.5 2.5" strokeLinecap="round" />
                <path d="M13 1.5 L20 5 L13 8.5 Z" fill="#D97706" />
              </svg>
              <span>Behind Move</span>
            </span>
          </div>
        </div>

        {/* Responsive Large Step Cards Grid (1 col mobile, 2 cols tablet, 3 cols desktop) */}
        <ol className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {activeKnot.steps.map((step) => (
            <li
              key={step.stepNumber}
              className="flex flex-col rounded-2xl border border-[#E6E4DD] bg-[#FAF9F6]/70 p-4 transition hover:border-[#BDB9AE] hover:bg-[#FAF9F6]"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#1A1A19]">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#1A1A19] text-[10px] text-[#F5F4F0]">
                    {step.stepNumber}
                  </span>
                  <span>Step {step.stepNumber}</span>
                </span>
              </div>

              <TieStepDiagram kind={step.diagram} />

              <h3 className="mt-3.5 text-sm font-semibold text-[#1A1A19]">
                {step.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#55534D]">
                {step.instruction}
              </p>
            </li>
          ))}
        </ol>
      </div>

      {/* Bottom Pairing Specs + Live Outfit Preview & "Try in Sandbox" */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="flex flex-col justify-between space-y-4 rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-6 lg:col-span-7">
          <div className="space-y-4">
            <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#7A7770]">
              Collar, Fabric &amp; Occasion Pairing
            </span>
            <h3 className="font-serif text-2xl text-[#1A1A19]">
              When to wear the {activeKnot.title}
            </h3>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-3.5">
                <span className="font-mono text-[9.5px] uppercase tracking-[0.09em] text-[#7A7770]">
                  Best Collar Pairing
                </span>
                <p className="mt-1 text-xs font-medium leading-relaxed text-[#1A1A19]">
                  {activeKnot.bestCollars}
                </p>
              </div>
              <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-3.5">
                <span className="font-mono text-[9.5px] uppercase tracking-[0.09em] text-[#7A7770]">
                  Best Occasions
                </span>
                <p className="mt-1 text-xs font-medium leading-relaxed text-[#1A1A19]">
                  {activeKnot.bestOccasions}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-[#DCE5DA] bg-[#F4F8F3] px-4 py-3 text-xs leading-relaxed text-[#28472D]">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6241]" />
              <span>
                <strong className="font-semibold">Tailor&apos;s Tip:</strong>{' '}
                {activeKnot.proTip}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onLoadInSandbox(activeKnot.outfit, activeKnot.sandboxLabel)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1A1A19] px-4 py-3 text-xs font-medium text-[#F5F4F0] transition hover:bg-[#333330]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Try {activeKnot.title} in Sandbox</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-6 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#7A7770]">
              Live Knot Preview
            </span>
            <span className="rounded-full border border-[#C9D8C5] bg-[#E9EFE7] px-2.5 py-0.5 text-[11px] font-medium text-[#28472D]">
              {liveAnalysis.verdict} · {liveAnalysis.score}
            </span>
          </div>

          <div className="blueprint-grid relative mt-3 flex flex-col items-center rounded-xl border border-[#DFDDD5] px-4 py-5">
            <span className="pointer-events-none absolute top-2 left-2 h-2 w-2 border-t border-l border-[#C7C4B9]" />
            <span className="pointer-events-none absolute top-2 right-2 h-2 w-2 border-t border-r border-[#C7C4B9]" />
            <span className="pointer-events-none absolute bottom-2 left-2 h-2 w-2 border-b border-l border-[#C7C4B9]" />
            <span className="pointer-events-none absolute bottom-2 right-2 h-2 w-2 border-b border-r border-[#C7C4B9]" />
            <OutfitSilhouette outfit={activeKnot.outfit} size="md" />
          </div>
        </div>
      </div>
    </div>
  );
}

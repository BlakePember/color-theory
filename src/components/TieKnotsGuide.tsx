import { useMemo, useState } from 'react';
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

/** Crisp minimalist inline SVG diagrams illustrating each tie-folding step */
function TieStepDiagram({ kind }: { kind: TieStepDiagramKind }) {
  const wide = '#5A252E'; // Rich Burgundy wide blade
  const wideLight = '#7A3842';
  const narrow = '#D7D2C6'; // Muted warm narrow blade
  const collar = '#9E9A8F';
  const arrow = '#1A1A19';

  return (
    <svg
      viewBox="0 0 80 80"
      className="h-16 w-16 shrink-0 rounded-xl border border-[#E6E4DD] bg-white p-1"
      aria-hidden="true"
    >
      {/* Subtle Shirt Collar Reference */}
      <path
        d="M14 14 Q40 24 66 14 L58 28 L40 22 L22 28 Z"
        fill="#FAF9F6"
        stroke={collar}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />

      {kind === 'start-right-over-left' && (
        <>
          {/* Narrow end descending left-to-right */}
          <path d="M35 22 L52 62 L46 66 L31 24 Z" fill={narrow} stroke="#8A867C" strokeWidth="0.9" />
          {/* Wide end crossing over to left */}
          <path d="M46 22 L27 65 L20 60 L39 21 Z" fill={wide} stroke="#361319" strokeWidth="0.9" />
          {/* Arrow showing right -> left cross */}
          <path d="M55 38 Q42 32 28 40" fill="none" stroke={arrow} strokeWidth="1.5" strokeLinecap="round" />
          <path d="M32 36 L27 40.5 L33 43" fill="none" stroke={arrow} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}

      {kind === 'start-inside-out' && (
        <>
          {/* Wide end seam-side out (dashed seam) passing UNDER narrow */}
          <path d="M46 22 L26 64 L19 59 L39 21 Z" fill={wideLight} stroke="#361319" strokeWidth="0.9" strokeDasharray="2 1.5" />
          {/* Narrow end over top */}
          <path d="M35 22 L53 62 L47 66 L31 24 Z" fill={narrow} stroke="#8A867C" strokeWidth="0.9" />
          <text x="17" y="75" fontSize="6.5" fill="#66645E" fontFamily="monospace">SEAM OUT</text>
        </>
      )}

      {kind === 'wrap-behind-right' && (
        <>
          {/* Knot center */}
          <path d="M35 23 L45 23 L43 34 L37 34 Z" fill={wide} stroke="#361319" strokeWidth="0.9" />
          {/* Narrow hanging center */}
          <path d="M38 34 L42 34 L44 68 L40 72 L36 68 Z" fill={narrow} stroke="#8A867C" strokeWidth="0.9" />
          {/* Wide emerging behind to right */}
          <path d="M42 29 L62 46 L56 54 L41 35 Z" fill={wide} stroke="#361319" strokeWidth="0.9" />
          <path d="M26 42 Q40 48 56 42" fill="none" stroke={arrow} strokeWidth="1.5" strokeDasharray="2.5 2" strokeLinecap="round" />
          <path d="M52 38 L57 42 L52 46" fill="none" stroke={arrow} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}

      {kind === 'up-left-loop' && (
        <>
          <path d="M38 28 L42 28 L44 68 L40 72 L36 68 Z" fill={narrow} stroke="#8A867C" strokeWidth="0.9" />
          <path d="M34 22 L44 22 L41 34 L34 33 Z" fill={wide} stroke="#361319" strokeWidth="0.9" />
          {/* Wide end looping up & down on left */}
          <path d="M36 22 Q24 26 22 56 L29 58 Q31 36 39 27 Z" fill={wide} stroke="#361319" strokeWidth="0.9" />
          <path d="M37 32 Q29 14 23 36" fill="none" stroke={arrow} strokeWidth="1.5" strokeLinecap="round" />
          <path d="M20 32 L23 37 L27 33" fill="none" stroke={arrow} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}

      {kind === 'down-right-loop' && (
        <>
          <path d="M38 32 L42 32 L44 68 L40 72 L36 68 Z" fill={narrow} stroke="#8A867C" strokeWidth="0.9" />
          <path d="M33 22 L47 22 L43 34 L37 34 Z" fill={wide} stroke="#361319" strokeWidth="0.9" />
          {/* Wide end coming down right side */}
          <path d="M44 22 Q56 27 58 56 L51 58 Q49 36 42 28 Z" fill={wide} stroke="#361319" strokeWidth="0.9" />
          <path d="M43 30 Q51 14 57 36" fill="none" stroke={arrow} strokeWidth="1.5" strokeLinecap="round" />
          <path d="M53 33 L57 37 L60 32" fill="none" stroke={arrow} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}

      {kind === 'cross-front-left' && (
        <>
          <path d="M38 32 L42 32 L44 68 L40 72 L36 68 Z" fill={narrow} stroke="#8A867C" strokeWidth="0.9" />
          {/* Horizontal front band crossing R -> L */}
          <path d="M56 26 L22 31 L24 41 L54 35 Z" fill={wide} stroke="#361319" strokeWidth="0.95" />
          <path d="M57 46 L25 46" fill="none" stroke={arrow} strokeWidth="1.5" strokeLinecap="round" />
          <path d="M30 42 L24 46 L30 50" fill="none" stroke={arrow} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}

      {kind === 'cross-front-right' && (
        <>
          <path d="M38 32 L42 32 L44 68 L40 72 L36 68 Z" fill={narrow} stroke="#8A867C" strokeWidth="0.9" />
          {/* Horizontal front band crossing L -> R */}
          <path d="M24 26 L58 31 L56 41 L26 35 Z" fill={wide} stroke="#361319" strokeWidth="0.95" />
          <path d="M23 46 L55 46" fill="none" stroke={arrow} strokeWidth="1.5" strokeLinecap="round" />
          <path d="M50 42 L56 46 L50 50" fill="none" stroke={arrow} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}

      {kind === 'up-center-behind' && (
        <>
          <path d="M38 34 L42 34 L44 68 L40 72 L36 68 Z" fill={narrow} stroke="#8A867C" strokeWidth="0.9" />
          {/* Wide end emerging straight up above neck loop */}
          <path d="M35 6 L45 6 L43 26 L37 26 Z" fill={wideLight} stroke="#361319" strokeWidth="0.9" />
          {/* Front loop band */}
          <path d="M31 24 L49 24 L46 36 L34 36 Z" fill={wide} stroke="#361319" strokeWidth="0.95" />
          <path d="M40 52 L40 12" fill="none" stroke={arrow} strokeWidth="1.5" strokeDasharray="2.5 1.8" strokeLinecap="round" />
          <path d="M36 16 L40 10 L44 16" fill="none" stroke={arrow} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}

      {kind === 'tuck-down-front' && (
        <>
          <path d="M33 23 L47 23 L44 35 L36 35 Z" fill={wide} stroke="#361319" strokeWidth="0.95" />
          {/* Blade threading down through loop */}
          <path d="M36 35 L44 35 L47 64 L40 72 L33 64 Z" fill={wideLight} stroke="#361319" strokeWidth="0.9" />
          <path d="M40 20 L40 58" fill="none" stroke={arrow} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M36 53 L40 59 L44 53" fill="none" stroke={arrow} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}

      {kind === 'tighten-slim' && (
        <>
          <path d="M36.5 36 L43.5 36 L46 66 L40 74 L34 66 Z" fill={wide} stroke="#361319" strokeWidth="0.95" />
          {/* Slim slightly asymmetric Four-in-Hand */}
          <path d="M35.5 22 L45.2 22.8 L43.2 37.5 L36.8 36.8 Z" fill={wide} stroke="#361319" strokeWidth="1" strokeLinejoin="round" />
          <line x1="40" y1="38" x2="40" y2="48" stroke="#FAF9F6" strokeWidth="1.1" strokeOpacity="0.85" />
        </>
      )}

      {kind === 'tighten-medium' && (
        <>
          <path d="M36 36 L44 36 L47 66 L40 74 L33 66 Z" fill={wide} stroke="#361319" strokeWidth="0.95" />
          {/* Symmetrical Half-Windsor */}
          <path d="M32 22 L48 22 L43.8 37 L36.2 37 Z" fill={wide} stroke="#361319" strokeWidth="1" strokeLinejoin="round" />
          <line x1="40" y1="38" x2="40" y2="48" stroke="#FAF9F6" strokeWidth="1.2" strokeOpacity="0.85" />
        </>
      )}

      {kind === 'tighten-wide' && (
        <>
          <path d="M35.5 37 L44.5 37 L47.5 66 L40 74 L32.5 66 Z" fill={wide} stroke="#361319" strokeWidth="0.95" />
          {/* Wide symmetrical Full Windsor */}
          <path d="M28 21.5 L52 21.5 L44.5 37.5 L35.5 37.5 Z" fill={wide} stroke="#361319" strokeWidth="1.05" strokeLinejoin="round" />
          <path d="M38.5 38.5 Q40 45 40 50 M41.5 38.5 Q40 45 40 50" fill="none" stroke="#FAF9F6" strokeWidth="1" strokeOpacity="0.85" />
        </>
      )}

      {kind === 'tighten-neat' && (
        <>
          <path d="M36.5 35 L43.5 35 L46.5 66 L40 74 L33.5 66 Z" fill={wide} stroke="#361319" strokeWidth="0.95" />
          {/* Compact neat Pratt / Shelby */}
          <path d="M33 22.5 L47 22.5 L43 35.5 L37 35.5 Z" fill={wide} stroke="#361319" strokeWidth="1" strokeLinejoin="round" />
          <line x1="40" y1="36.5" x2="40" y2="46" stroke="#FAF9F6" strokeWidth="1.15" strokeOpacity="0.85" />
        </>
      )}

      {kind === 'bow-drape' && (
        <>
          {/* Left shorter end */}
          <path d="M28 22 L33 22 L34 52 Q30 56 26 52 Z" fill={narrow} stroke="#8A867C" strokeWidth="0.9" />
          {/* Right 1.5" longer end */}
          <path d="M47 22 L52 22 L54 64 Q50 69 46 64 Z" fill={wide} stroke="#361319" strokeWidth="0.95" />
          <text x="45" y="75" fontSize="6.5" fill="#1A1A19" fontFamily="monospace">+1.5"</text>
        </>
      )}

      {kind === 'bow-overhand' && (
        <>
          <path d="M35 26 L45 26 L43 35 L37 35 Z" fill={wide} stroke="#361319" strokeWidth="0.9" />
          <path d="M36 35 L42 35 L36 62 L29 59 Z" fill={narrow} stroke="#8A867C" strokeWidth="0.9" />
          <path d="M41 25 L54 11 L60 15 L45 30 Z" fill={wide} stroke="#361319" strokeWidth="0.95" />
          <path d="M46 32 Q55 24 58 17" fill="none" stroke={arrow} strokeWidth="1.4" strokeLinecap="round" />
        </>
      )}

      {kind === 'bow-first-fold' && (
        <>
          {/* Front horizontal bow wing folded */}
          <path d="M21 34 Q18 40 21 46 L40 42 L59 46 Q62 40 59 34 L40 38 Z" fill={narrow} stroke="#8A867C" strokeWidth="1" />
          {/* Long end still resting up */}
          <path d="M38 22 L43 22 L45 36 L37 36 Z" fill={wide} stroke="#361319" strokeWidth="0.9" />
          <circle cx="40" cy="40" r="2.2" fill={arrow} />
        </>
      )}

      {kind === 'bow-drop-front' && (
        <>
          <path d="M20 33 Q17 39 20 45 L40 41 L60 45 Q63 39 60 33 L40 37 Z" fill={narrow} stroke="#8A867C" strokeWidth="1" />
          {/* Center drop strap */}
          <path d="M36.5 23 L43.5 23 L44 62 Q40 66 36 62 Z" fill={wide} stroke="#361319" strokeWidth="0.95" />
          <path d="M40 44 L40 59" fill="none" stroke="#FAF9F6" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M37 55 L40 59.5 L43 55" fill="none" stroke="#FAF9F6" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}

      {kind === 'bow-tuck-loop' && (
        <>
          <path d="M20 33 Q17 39 20 45 L38 41 L38 37 Z" fill={narrow} stroke="#8A867C" strokeWidth="0.95" />
          <path d="M60 33 Q63 39 60 45 L42 41 L42 37 Z" fill={wideLight} stroke="#361319" strokeWidth="0.95" />
          <rect x="36.5" y="34" width="7" height="10" rx="1.8" fill={wide} stroke="#361319" strokeWidth="0.95" />
          <path d="M44 57 Q53 54 50 43" fill="none" stroke={arrow} strokeWidth="1.5" strokeDasharray="2.2 1.8" strokeLinecap="round" />
          <path d="M47 46 L50 42 L53 46" fill="none" stroke={arrow} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}

      {kind === 'bow-finish' && (
        <>
          {/* Crisp finished self-tie bow tie */}
          <path d="M36 37 L18 30 Q14 35 14 41 Q14 47 18 52 L36 45 Z" fill={wide} stroke="#361319" strokeWidth="1.05" strokeLinejoin="round" />
          <path d="M44 37 L62 30 Q66 35 66 41 Q66 47 62 52 L44 45 Z" fill={wide} stroke="#361319" strokeWidth="1.05" strokeLinejoin="round" />
          <rect x="35.5" y="34.5" width="9" height="13" rx="2" fill={wideLight} stroke="#361319" strokeWidth="1.05" />
          <path d="M18 41 L31 41 M49 41 L62 41" stroke="#FAF9F6" strokeWidth="0.9" strokeOpacity="0.6" />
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
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* LEFT (7 cols): Expandable Knot Cards with Numbered Step-by-Step SVG Diagrams */}
      <div className="space-y-3 lg:col-span-7">
        {TIE_KNOT_GUIDES.map((knot) => {
          const isSelected = knot.id === activeKnot.id;
          return (
            <div
              key={knot.id}
              role="button"
              tabIndex={0}
              onClick={() => setSelectedId(knot.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelectedId(knot.id);
                }
              }}
              className={`cursor-pointer rounded-2xl border p-5 transition-all ${
                isSelected
                  ? 'border-[#1A1A19] bg-white shadow-[0_4px_16px_rgba(26,26,25,0.06)]'
                  : 'border-[#E2E0D8] bg-white/75 hover:border-[#BDB9AE] hover:bg-white'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`font-mono text-[11px] tracking-[0.12em] ${
                        isSelected ? 'font-semibold text-[#1A1A19]' : 'text-[#8A8780]'
                      }`}
                    >
                      KNOT {knot.number}
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.06em] ${difficultyBadgeClass(
                        knot.difficulty
                      )}`}
                    >
                      {knot.difficulty}
                    </span>
                    <span className="rounded-full border border-[#E2E0D8] bg-[#FAF9F6] px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.05em] text-[#5E5C56]">
                      {knot.sizeSymmetry}
                    </span>
                  </div>
                  <h2 className="font-serif text-2xl text-[#1A1A19]">{knot.title}</h2>
                  <p className="text-xs font-medium text-[#5E5C56]">{knot.subtitle}</p>
                </div>

                <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.09em] text-[#7A7770]">
                  {knot.steps.length} steps
                </span>
              </div>

              {isSelected && (
                <div className="mt-4 space-y-4 border-t border-[#ECEAE4] pt-4">
                  <p className="text-sm leading-relaxed text-[#3F3E3A]">
                    {knot.summary}
                  </p>

                  {/* Collar & Occasion Specs */}
                  <div className="grid grid-cols-1 gap-2 rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-3 text-xs sm:grid-cols-2">
                    <div>
                      <span className="font-mono text-[9.5px] uppercase tracking-[0.09em] text-[#7A7770]">
                        Best Collar Pairing
                      </span>
                      <p className="mt-0.5 font-medium text-[#1A1A19]">
                        {knot.bestCollars}
                      </p>
                    </div>
                    <div>
                      <span className="font-mono text-[9.5px] uppercase tracking-[0.09em] text-[#7A7770]">
                        Best Occasion
                      </span>
                      <p className="mt-0.5 font-medium text-[#1A1A19]">
                        {knot.bestOccasions}
                      </p>
                    </div>
                  </div>

                  {/* Step-by-Step Illustrated Tying Instructions */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] uppercase tracking-[0.11em] text-[#7A7770]">
                        Step-by-Step Tying Guide
                      </span>
                      <span className="inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.06em] text-[#7A7770]">
                        <span className="inline-flex items-center gap-1">
                          <span className="h-2 w-2 rounded-full bg-[#5A252E]" />
                          Wide End
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <span className="h-2 w-2 rounded-full bg-[#D7D2C6] border border-[#8A867C]" />
                          Narrow End
                        </span>
                      </span>
                    </div>

                    <ol className="space-y-2">
                      {knot.steps.map((step) => (
                        <li
                          key={step.stepNumber}
                          className="flex items-start gap-3 rounded-xl border border-[#ECEAE4] bg-[#FAF9F6]/70 p-3"
                        >
                          <TieStepDiagram kind={step.diagram} />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1A1A19] font-mono text-[10px] font-semibold text-[#F5F4F0]">
                                {step.stepNumber}
                              </span>
                              <h3 className="text-xs font-semibold text-[#1A1A19]">
                                {step.title}
                              </h3>
                            </div>
                            <p className="mt-1 text-xs leading-relaxed text-[#55534D]">
                              {step.instruction}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ol>
                  </div>

                  {/* Pro Stylist Dimple / Length Tip */}
                  <div className="flex items-start gap-2 rounded-xl border border-[#DCE5DA] bg-[#F4F8F3] px-3.5 py-2.5 text-xs text-[#28472D]">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3B6241]" />
                    <span>
                      <strong className="font-semibold">Tailor&apos;s Tip:</strong>{' '}
                      {knot.proTip}
                    </span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* RIGHT (5 cols): Sticky Live Tie Knot Studio + "Try in Sandbox" */}
      <div className="lg:col-span-5">
        <div className="sticky top-24 rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#7A7770]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Live Knot Preview</span>
            </span>
            <span className="rounded-full border border-[#C9D8C5] bg-[#E9EFE7] px-2.5 py-0.5 text-[11px] font-medium text-[#28472D]">
              {liveAnalysis.verdict} · {liveAnalysis.score}
            </span>
          </div>

          <h3 className="mt-2 font-serif text-2xl text-[#1A1A19]">
            {activeKnot.title}
          </h3>
          <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.09em] text-[#7A7770]">
            {activeKnot.difficulty} · {activeKnot.sizeSymmetry}
          </p>

          {/* Live Outfit Preview with Active Tie Knot Geometry */}
          <div className="blueprint-grid relative mt-4 flex flex-col items-center rounded-xl border border-[#DFDDD5] px-4 py-5">
            <span className="pointer-events-none absolute top-2 left-2 h-2 w-2 border-t border-l border-[#C7C4B9]" />
            <span className="pointer-events-none absolute top-2 right-2 h-2 w-2 border-t border-r border-[#C7C4B9]" />
            <span className="pointer-events-none absolute bottom-2 left-2 h-2 w-2 border-b border-l border-[#C7C4B9]" />
            <span className="pointer-events-none absolute bottom-2 right-2 h-2 w-2 border-b border-r border-[#C7C4B9]" />
            <OutfitSilhouette outfit={activeKnot.outfit} size="md" />
          </div>

          <div className="mt-4 space-y-2 rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#7A7770]">
                Collar Match
              </span>
              <span className="text-right font-medium text-[#1A1A19]">
                {activeKnot.bestCollars}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-[#EAE8E1] pt-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#7A7770]">
                Occasion
              </span>
              <span className="text-right font-medium text-[#1A1A19]">
                {activeKnot.bestOccasions}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onLoadInSandbox(activeKnot.outfit, activeKnot.sandboxLabel)}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1A1A19] px-4 py-2.5 text-xs font-medium text-[#F5F4F0] transition hover:bg-[#333330]"
          >
            <span>Try in Sandbox</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

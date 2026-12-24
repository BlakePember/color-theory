import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Eye,
  Glasses,
  Sparkles,
  Sun,
  UserCheck,
} from 'lucide-react';
import { OutfitState, getColor } from '../data/colors';
import {
  EYE_COLOR_CHEAT_SHEET,
  EYE_POP_METHODS,
  FACE_SHAPE_FRAME_GUIDES,
  FRAME_UNDERTONE_RULES,
  FaceShapeFrameGuide,
  POLARIZED_BEST_TIMES,
  POLARIZED_SKIP_WATCHOUTS,
  POLARIZED_TINT_CHEAT_SHEET,
} from '../data/eyeColorGuide';
import { updateMannequinConfig, updateSyncedEyeColor } from '../data/mannequin';
import { getEyeColorMeta } from '../data/personalProfile';
import { analyzeOutfit } from '../engine/matchAnalyzer';
import { OutfitSilhouette } from './OutfitSilhouette';

interface EyeColorGuideProps {
  onLoadInSandbox: (outfit: OutfitState, label: string) => void;
  onOpenPersonalizeInSandbox?: () => void;
}

function FaceShapeBalanceSvg({ shape }: { shape: FaceShapeFrameGuide['id'] }) {
  return (
    <svg viewBox="0 0 68 62" className="h-14 w-16 shrink-0" aria-hidden="true">
      {/* Face outline */}
      {shape === 'round' && (
        <>
          <circle cx="34" cy="31" r="20" fill="#FAF9F6" stroke="#C5C1B7" strokeWidth="1.4" />
          {/* Angular rectangular frames */}
          <rect x="17" y="24" width="14" height="9.5" rx="1.6" fill="rgba(26,26,25,0.08)" stroke="#1A1A19" strokeWidth="1.6" />
          <rect x="37" y="24" width="14" height="9.5" rx="1.6" fill="rgba(26,26,25,0.08)" stroke="#1A1A19" strokeWidth="1.6" />
          <line x1="31" y1="28.2" x2="37" y2="28.2" stroke="#1A1A19" strokeWidth="1.5" />
        </>
      )}
      {shape === 'square' && (
        <>
          <rect x="15" y="11" width="38" height="40" rx="8" fill="#FAF9F6" stroke="#C5C1B7" strokeWidth="1.4" />
          {/* Soft rounded panto frames */}
          <circle cx="24" cy="28.5" r="7" fill="rgba(26,26,25,0.08)" stroke="#1A1A19" strokeWidth="1.6" />
          <circle cx="44" cy="28.5" r="7" fill="rgba(26,26,25,0.08)" stroke="#1A1A19" strokeWidth="1.6" />
          <path d="M31 27.5 Q34 25 37 27.5" fill="none" stroke="#1A1A19" strokeWidth="1.4" />
        </>
      )}
      {shape === 'oval' && (
        <>
          <ellipse cx="34" cy="31" rx="17.5" ry="22" fill="#FAF9F6" stroke="#C5C1B7" strokeWidth="1.4" />
          {/* Classic balanced Wayfarer/Clubmaster */}
          <path d="M16 25 L31 25.5 L30 32.5 Q29.5 34.5 23.5 34.5 Q17.5 34.5 17 32 Z" fill="rgba(26,26,25,0.08)" stroke="#1A1A19" strokeWidth="1.6" />
          <path d="M52 25 L37 25.5 L38 32.5 Q38.5 34.5 44.5 34.5 Q50.5 34.5 51 32 Z" fill="rgba(26,26,25,0.08)" stroke="#1A1A19" strokeWidth="1.6" />
          <line x1="31" y1="26.5" x2="37" y2="26.5" stroke="#1A1A19" strokeWidth="1.6" />
        </>
      )}
      {shape === 'heart' && (
        <>
          <path d="M16 20 Q16 10 34 10 Q52 10 52 20 Q52 38 34 52 Q16 38 16 20 Z" fill="#FAF9F6" stroke="#C5C1B7" strokeWidth="1.4" />
          {/* Slim wire aviator */}
          <line x1="20" y1="23.5" x2="48" y2="23.5" stroke="#8C6D2E" strokeWidth="1.2" />
          <path d="M18 25.5 Q24 24.5 31 26.5 Q31.5 33 27 35.5 Q21.5 36.5 18.5 32.5 Z" fill="rgba(204,166,86,0.12)" stroke="#8C6D2E" strokeWidth="1.35" />
          <path d="M50 25.5 Q44 24.5 37 26.5 Q36.5 33 41 35.5 Q46.5 36.5 49.5 32.5 Z" fill="rgba(204,166,86,0.12)" stroke="#8C6D2E" strokeWidth="1.35" />
        </>
      )}
    </svg>
  );
}

function PolarizationFilterSvg() {
  return (
    <svg
      viewBox="0 0 280 96"
      className="h-auto w-full max-w-[300px] shrink-0"
      role="img"
      aria-label="How polarization works: vertical polarizing lens filter passes useful vertical light while blocking harsh horizontal glare"
      data-eyewear-diagram="polarization"
    >
      <rect x="1" y="1" width="278" height="94" rx="12" fill="#FAF9F6" stroke="#E2E0D8" strokeWidth="1" />

      {/* Left: Incoming Light + Glare */}
      <text x="14" y="18" fill="#7A7770" fontSize="7.5" fontWeight="600" fontFamily="ui-monospace, Menlo, monospace">
        DIRECT + HORIZONTAL GLARE
      </text>
      {/* Useful vertical wave */}
      <path
        d="M16 48 Q24 32 32 48 T48 48 T64 48 T80 48 T96 48"
        fill="none"
        stroke="#28472D"
        strokeWidth="1.9"
      />
      {/* Harsh horizontal glare line (dashed amber/red) */}
      <line x1="16" y1="68" x2="112" y2="68" stroke="#B4742C" strokeWidth="2.2" strokeDasharray="4 2.5" />
      <text x="16" y="82" fill="#7A4D1D" fontSize="7" fontFamily="ui-monospace, Menlo, monospace">
        Road / water glare
      </text>

      {/* Center: Polarized Lens with Vertical Filter Slits */}
      <g transform="translate(116, 18)">
        <rect x="0" y="6" width="38" height="58" rx="10" fill="#1F3228" fillOpacity="0.14" stroke="#1A1A19" strokeWidth="1.6" />
        <line x1="8" y1="11" x2="8" y2="59" stroke="#1A1A19" strokeWidth="1.1" strokeOpacity="0.55" />
        <line x1="15" y1="11" x2="15" y2="59" stroke="#1A1A19" strokeWidth="1.1" strokeOpacity="0.55" />
        <line x1="23" y1="11" x2="23" y2="59" stroke="#1A1A19" strokeWidth="1.1" strokeOpacity="0.55" />
        <line x1="30" y1="11" x2="30" y2="59" stroke="#1A1A19" strokeWidth="1.1" strokeOpacity="0.55" />
        <text x="19" y="74" textAnchor="middle" fill="#1A1A19" fontSize="7" fontWeight="700" fontFamily="ui-monospace, Menlo, monospace">
          VERTICAL FILTER
        </text>
      </g>

      {/* Blocked X on horizontal glare */}
      <path d="M111 63 L121 73 M121 63 L111 73" stroke="#A13B43" strokeWidth="2.1" strokeLinecap="round" />

      {/* Right: Clean Filtered Light to Eye */}
      <text x="170" y="18" fill="#28472D" fontSize="7.5" fontWeight="700" fontFamily="ui-monospace, Menlo, monospace">
        CRISP CONTRAST
      </text>
      <path
        d="M160 48 Q168 34 176 48 T192 48 T208 48 T224 48"
        fill="none"
        stroke="#28472D"
        strokeWidth="2"
      />
      <text x="170" y="72" fill="#A13B43" fontSize="7" fontWeight="600" fontFamily="ui-monospace, Menlo, monospace">
        Glare blocked
      </text>

      {/* Minimalist Eye Outline on right */}
      <g transform="translate(236, 48)">
        <path d="M-4 0 Q10 -12 24 0 Q10 12 -4 0 Z" fill="#FFFFFF" stroke="#1A1A19" strokeWidth="1.5" />
        <circle cx="10" cy="0" r="4.5" fill="#3E7CB1" />
        <circle cx="10" cy="0" r="1.8" fill="#1A1A19" />
      </g>
    </svg>
  );
}

export function EyeColorGuide({
  onLoadInSandbox,
  onOpenPersonalizeInSandbox,
}: EyeColorGuideProps) {
  const [selectedEyeId, setSelectedEyeId] = useState(EYE_COLOR_CHEAT_SHEET[0].id);
  const [previewLensMode, setPreviewLensMode] = useState<'optical' | 'sunglasses'>(
    'optical'
  );

  const activeCard =
    EYE_COLOR_CHEAT_SHEET.find((c) => c.id === selectedEyeId) ??
    EYE_COLOR_CHEAT_SHEET[0];
  const activeEyeMeta = getEyeColorMeta(activeCard.id);

  const previewOutfit = useMemo<OutfitState>(() => {
    const baseAcc = activeCard.outfit.accessories ?? {};
    return {
      ...activeCard.outfit,
      accessories: {
        ...baseAcc,
        eyewear: baseAcc.eyewear
          ? {
              ...baseAcc.eyewear,
              lensMode: previewLensMode,
              polarized: previewLensMode === 'sunglasses',
              lensTint:
                baseAcc.eyewear.frameFinish === 'tortoiseshell' ||
                baseAcc.eyewear.frameFinish === 'gold-wire'
                  ? 'warm-brown'
                  : 'g15-green',
            }
          : {
              style: 'wayfarer',
              lensMode: previewLensMode,
              frameFinish: 'tortoiseshell',
              polarized: previewLensMode === 'sunglasses',
              lensTint: 'warm-brown',
            },
      },
    };
  }, [activeCard, previewLensMode]);

  const liveAnalysis = useMemo(
    () =>
      analyzeOutfit(previewOutfit, {
        enabled: true,
        undertone: activeCard.sampleUndertone,
        contrast: 'medium',
        eyeColor: activeCard.id,
        bodyShape: 'trapezoid',
      }),
    [previewOutfit, activeCard]
  );

  const handleLoadPreset = (card: typeof activeCard) => {
    updateSyncedEyeColor(card.id, { enablePersonalize: true, enableMannequin: true });
    updateMannequinConfig({
      enabled: true,
      skinTone: card.mannequin.skinTone,
      hairColor: card.mannequin.hairColor,
      eyeColor: card.id,
    });
    onLoadInSandbox(card.outfit, card.presetName);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* LEFT (7 cols): Educational Modules */}
      <div className="space-y-5 lg:col-span-7">
        {/* MODULE 01: Two Ways to Make Your Eyes Pop */}
        <section className="rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#7A7770]">
              01 · Two Ways to Make Eyes Pop
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E6E4DD] bg-[#FAF9F6] px-2.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.06em] text-[#5E5C56]">
              <Eye className="h-3 w-3 text-[#3E7CB1]" />
              <span>Face-Framing Color Theory</span>
            </span>
          </div>

          <h2 className="mt-1.5 font-serif text-2xl text-[#1A1A19]">
            Colors worn closest to your face act like a frame for your eyes.
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[#464540]">
            You don’t need a bright outfit from head to toe—just placing the right hue on
            your <strong className="font-semibold text-[#1A1A19]">shirt, sweater, jacket collar, scarf, or tie</strong>{' '}
            makes your iris look noticeably clearer. Every eye color responds to two simple
            mechanisms:
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {EYE_POP_METHODS.map((method) => (
              <div
                key={method.id}
                className="flex flex-col rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-4"
              >
                <span className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-[#7A7770]">
                  {method.number}
                </span>
                <h3 className="mt-1 text-sm font-semibold text-[#1A1A19]">
                  {method.title}
                </h3>
                <p className="mt-0.5 text-[11px] font-medium text-[#3B6241]">
                  {method.subtitle}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#464540]">
                  {method.explanation}
                </p>
                <div className="mt-3 space-y-1.5 border-t border-[#E6E4DD] pt-2.5">
                  {method.examples.map((ex) => {
                    const g = getColor(ex.garmentId);
                    return (
                      <div
                        key={`${method.id}-${ex.eyeLabel}`}
                        className="flex items-center gap-2 text-[11px] text-[#464540]"
                      >
                        <span
                          className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/20"
                          style={{ backgroundColor: ex.eyeHex }}
                          title={`${ex.eyeLabel} Eyes`}
                        />
                        <span className="font-mono text-[9.5px] text-[#8A8780]">+</span>
                        <span
                          className="h-3.5 w-3.5 shrink-0 rounded-md border border-black/15"
                          style={{ backgroundColor: g.hex }}
                          title={g.name}
                        />
                        <span className="truncate font-medium text-[#1A1A19]">
                          {ex.pairNote}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* MODULE 02: Visual Cheat Sheet by Eye Color (All 6) */}
        <section className="rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#7A7770]">
              02 · Visual Cheat Sheet by Eye Color
            </span>
            <span className="text-[11px] text-[#66645E]">
              Click any card to inspect live on the Mannequin
            </span>
          </div>

          <h2 className="mt-1.5 font-serif text-2xl text-[#1A1A19]">
            Best pop shades &amp; tonal echoes for every eye color.
          </h2>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {EYE_COLOR_CHEAT_SHEET.map((card) => {
              const meta = getEyeColorMeta(card.id);
              const selected = card.id === activeCard.id;
              return (
                <div
                  key={card.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedEyeId(card.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedEyeId(card.id);
                    }
                  }}
                  className={`flex cursor-pointer flex-col justify-between rounded-xl border p-4 transition-all ${
                    selected
                      ? 'border-[#1A1A19] bg-white ring-1 ring-[#1A1A19] shadow-[0_4px_14px_rgba(26,26,25,0.06)]'
                      : 'border-[#E6E4DD] bg-[#FAF9F6]/70 hover:border-[#BDB9AE] hover:bg-white'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        {/* Mini Editorial Iris Emblem */}
                        <span
                          className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-black/25 shadow-inner"
                          style={{
                            background: `radial-gradient(circle at 38% 36%, ${meta.fleckHex} 0%, ${meta.hex} 58%, ${meta.ringHex} 100%)`,
                          }}
                        >
                          <span className="h-2.5 w-2.5 rounded-full bg-[#181716]" />
                          <span className="absolute top-1.5 left-1.5 h-1 w-1 rounded-full bg-white/90" />
                        </span>
                        <div>
                          <h3 className="text-sm font-semibold text-[#1A1A19]">
                            {card.title}
                          </h3>
                          <p className="text-[11px] leading-snug text-[#5E5C56]">
                            {card.tagline}
                          </p>
                        </div>
                      </div>
                    </div>

                    <p className="mt-2.5 text-xs leading-relaxed text-[#464540]">
                      {card.whyItWorks}
                    </p>

                    {/* Best Pop Colors */}
                    <div className="mt-3">
                      <span className="font-mono text-[9px] uppercase tracking-[0.09em] text-[#7A7770]">
                        Best Pop Colors
                      </span>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {card.popColors.map((cid) => {
                          const c = getColor(cid);
                          return (
                            <span
                              key={`pop-${card.id}-${cid}`}
                              title={c.name}
                              className="inline-flex items-center gap-1 rounded-full border border-[#E2E0D8] bg-white px-2 py-0.5 text-[10.5px] font-medium text-[#2C2C2A]"
                            >
                              <span
                                className="h-2.5 w-2.5 rounded-full border border-black/15"
                                style={{ backgroundColor: c.hex }}
                              />
                              <span>{c.shortName}</span>
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    {/* Tonal Echo Colors */}
                    <div className="mt-2.5">
                      <span className="font-mono text-[9px] uppercase tracking-[0.09em] text-[#7A7770]">
                        Tonal Echo Colors
                      </span>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {card.echoColors.map((cid) => {
                          const c = getColor(cid);
                          return (
                            <span
                              key={`echo-${card.id}-${cid}`}
                              title={c.name}
                              className="inline-flex items-center gap-1 rounded-full border border-[#ECEAE4] bg-[#FAF9F6] px-2 py-0.5 text-[10.5px] text-[#57554F]"
                            >
                              <span
                                className="h-2.5 w-2.5 rounded-full border border-black/15"
                                style={{ backgroundColor: c.hex }}
                              />
                              <span>{c.shortName}</span>
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-[#ECEAE4] pt-2.5">
                    <span className="truncate text-[10.5px] text-[#66645E]">
                      {card.presetName}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleLoadPreset(card);
                      }}
                      className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#1A1A19] px-2.5 py-1 text-[10.5px] font-medium text-[#F5F4F0] transition hover:bg-[#333330]"
                    >
                      <span>Load in Sandbox</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* MODULE 03: Eyewear Styling Basics (Undertone/Metals + Face Shape Balance) */}
        <section className="rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#7A7770]">
              03 · Eyewear Styling Basics
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E6E4DD] bg-[#FAF9F6] px-2.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.06em] text-[#5E5C56]">
              <Glasses className="h-3 w-3 text-[#464540]" />
              <span>Frames, Metals &amp; Face Shape</span>
            </span>
          </div>

          <h2 className="mt-1.5 font-serif text-2xl text-[#1A1A19]">
            Match frame tone to your undertone &amp; contrast your face shape.
          </h2>

          {/* Frame Tone vs. Skin Undertone & Hardware */}
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {FRAME_UNDERTONE_RULES.map((rule) => (
              <div
                key={rule.id}
                className={`rounded-xl border p-3.5 ${
                  rule.toneClass === 'warm'
                    ? 'border-[#EADBC8] bg-[#FDF9F3]'
                    : rule.toneClass === 'cool'
                    ? 'border-[#CFDCE8] bg-[#F4F8FB]'
                    : 'border-[#E2E0D8] bg-[#FAF9F6]'
                }`}
              >
                <div className="text-xs font-semibold text-[#1A1A19]">
                  {rule.undertone}
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {rule.bestFrames.map((f) => (
                    <span
                      key={f}
                      className="rounded-full border border-black/10 bg-white/90 px-2 py-0.5 text-[10px] font-medium text-[#2C2C2A]"
                    >
                      {f}
                    </span>
                  ))}
                </div>
                <p className="mt-2 text-[11px] leading-relaxed text-[#464540]">
                  {rule.tip}
                </p>
                <div className="mt-2 flex items-center gap-1 font-mono text-[9.5px] uppercase tracking-[0.06em] text-[#5E5C56]">
                  <Check className="h-3 w-3 shrink-0 text-[#3B6241]" />
                  <span>{rule.metalNote}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Balancing Face Shape (Opposites Create Harmony) */}
          <div className="mt-5 border-t border-[#ECEAE4] pt-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
                The Contrast Rule for Face Shapes
              </span>
              <span className="text-[11px] text-[#66645E]">
                Angular frames sharpen soft features · Rounded frames soften sharp jaws
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {FACE_SHAPE_FRAME_GUIDES.map((guide) => (
                <div
                  key={guide.id}
                  className="flex items-start gap-3 rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3.5"
                >
                  <FaceShapeBalanceSvg shape={guide.id} />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-[#1A1A19]">
                      {guide.shapeLabel}
                    </div>
                    <div className="mt-0.5 text-[11px] font-medium text-[#28472D]">
                      Best: {guide.recommendedStyles}
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-[#57554F]">
                      {guide.whyItWorks}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* MODULE 04: Polarized vs. Non-Polarized Lenses */}
        <section className="rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#7A7770]">
              04 · Polarized vs. Non-Polarized Lenses
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E6E4DD] bg-[#FAF9F6] px-2.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.06em] text-[#5E5C56]">
              <Sun className="h-3 w-3 text-[#B4742C]" />
              <span>Glare Control &amp; Tint Styling</span>
            </span>
          </div>

          <h2 className="mt-1.5 font-serif text-2xl text-[#1A1A19]">
            How polarization works, when to wear it, and which tint fits your outfit.
          </h2>

          {/* How Polarization Works + Visual Diagram */}
          <div className="mt-4 flex flex-col gap-4 rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-4 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#28472D]">
                How Polarization Works
              </div>
              <p className="text-xs leading-relaxed text-[#464540]">
                Sunlight scatters in every direction, but glare bouncing off flat surfaces—roads,
                water, snow, and glass—travels primarily as harsh{' '}
                <strong className="font-semibold text-[#1A1A19]">horizontal light waves</strong>.
                Polarized lenses contain an invisible vertical chemical filter that blocks that
                horizontal glare while letting clean vertical light pass through, sharpening
                contrast and reducing eye fatigue.
              </p>
            </div>
            <PolarizationFilterSvg />
          </div>

          {/* Best Times to Wear vs. When to Skip Watch-Outs */}
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-[#C9D8C5] bg-[#F3F8F2] p-4">
              <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#28472D]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Best Times to Wear Polarized</span>
              </div>
              <ul className="mt-2.5 space-y-2">
                {POLARIZED_BEST_TIMES.map((item) => (
                  <li key={item.title} className="text-xs leading-relaxed text-[#2F4D34]">
                    <strong className="font-semibold text-[#1A1A19]">{item.title}:</strong>{' '}
                    {item.detail}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-[#EAD8BF] bg-[#FDF9F3] p-4">
              <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#7A4D1D]">
                <AlertTriangle className="h-3.5 w-3.5" />
                <span>When to Skip Polarized (Watch-Outs)</span>
              </div>
              <ul className="mt-2.5 space-y-2.5">
                {POLARIZED_SKIP_WATCHOUTS.map((item) => (
                  <li key={item.title} className="text-xs leading-relaxed text-[#6E4518]">
                    <strong className="font-semibold text-[#1A1A19]">{item.title}:</strong>{' '}
                    {item.detail}
                  </li>
                ))}
              </ul>
              <p className="mt-3 rounded-lg border border-[#EAD8BF] bg-white/80 px-2.5 py-1.5 text-[11px] text-[#7A4D1D]">
                <strong className="font-semibold">Rule of Thumb:</strong> Non-polarized UV400
                lenses still block 100% of UV rays—keep a non-polarized pair for winter driving or
                heavy dashboard/cockpit screen viewing.
              </p>
            </div>
          </div>

          {/* Tint & Style Pairing Cheat Sheet */}
          <div className="mt-5 border-t border-[#ECEAE4] pt-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
                Tint &amp; Style Pairing Cheat Sheet
              </span>
              <span className="text-[11px] text-[#66645E]">
                Test all 5 polarized &amp; matte tints live in Sandbox → Accessories → Eyewear
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {POLARIZED_TINT_CHEAT_SHEET.map((tint) => (
                <div
                  key={tint.id}
                  className="flex flex-col justify-between rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3.5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-5 w-5 shrink-0 rounded-full border border-black/25 shadow-inner"
                          style={{ background: tint.gradientCss }}
                        />
                        <span className="text-xs font-semibold text-[#1A1A19]">
                          {tint.label}
                        </span>
                      </div>
                      <span
                        className={`rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.05em] ${
                          tint.formalityTone === 'casual-only'
                            ? 'border-[#EAD8BF] bg-[#FDF9F3] text-[#7A4D1D]'
                            : 'border-[#C9D8C5] bg-[#E9EFE7] text-[#28472D]'
                        }`}
                      >
                        {tint.formalityBadge}
                      </span>
                    </div>
                    <p className="mt-2 text-[11.5px] leading-relaxed text-[#464540]">
                      {tint.bestFor}
                    </p>
                  </div>
                  <p className="mt-2 border-t border-[#E6E4DD] pt-2 text-[11px] leading-relaxed text-[#5E5C56]">
                    <strong className="font-semibold text-[#1A1A19]">Style Pairing:</strong>{' '}
                    {tint.stylePairing}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* RIGHT (5 cols, sticky): Live Mannequin Eye-Color & Eyewear Preview */}
      <div className="lg:col-span-5">
        <div className="sticky top-20 rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7A7770]">
                Live Mannequin Preview
              </span>
              <h3 className="mt-0.5 font-serif text-xl text-[#1A1A19]">
                {activeCard.presetName}
              </h3>
            </div>

            {/* Quick Clear Optical vs. Sunglasses Toggle */}
            <div className="inline-flex rounded-lg border border-[#DCDAD1] bg-[#FAF9F6] p-0.5">
              <button
                type="button"
                onClick={() => setPreviewLensMode('optical')}
                className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10.5px] font-medium transition ${
                  previewLensMode === 'optical'
                    ? 'bg-[#1A1A19] text-[#F5F4F0]'
                    : 'text-[#5E5C56] hover:text-[#1A1A19]'
                }`}
              >
                <Eye className="h-3 w-3" />
                <span>Optical</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewLensMode('sunglasses')}
                className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10.5px] font-medium transition ${
                  previewLensMode === 'sunglasses'
                    ? 'bg-[#1A1A19] text-[#F5F4F0]'
                    : 'text-[#5E5C56] hover:text-[#1A1A19]'
                }`}
              >
                <Sun className="h-3 w-3" />
                <span>Sun</span>
              </button>
            </div>
          </div>

          <p className="mt-1.5 text-xs leading-relaxed text-[#5E5C56]">
            {activeCard.presetNote}
          </p>

          {/* Studio Blueprint Preview with Active Mannequin + Eye Color + Eyewear */}
          <div className="blueprint-grid relative mt-4 flex flex-col items-center justify-center rounded-xl border border-[#DFDDD5] px-4 py-6">
            <OutfitSilhouette
              outfit={previewOutfit}
              mannequin={{
                enabled: true,
                skinTone: activeCard.mannequin.skinTone,
                hairColor: activeCard.mannequin.hairColor,
                eyeColor: activeCard.id,
                facialHair: 'clean-shaven',
              }}
              size="md"
              showLabels
            />
          </div>

          {/* Live Match Analyzer Eye-Color Pop Readout */}
          {liveAnalysis.personalFit && (
            <div className="mt-4 rounded-xl border border-[#C9D8C5] bg-[#F3F8F2] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.09em] text-[#28472D]">
                  <span
                    className="h-3 w-3 rounded-full border border-black/25"
                    style={{ backgroundColor: activeEyeMeta.hex }}
                  />
                  <span>{activeEyeMeta.label} Eyes · Analyzer Verdict</span>
                </span>
                <span className="rounded-full bg-white px-2 py-0.5 font-mono text-[9.5px] font-semibold text-[#28472D]">
                  {liveAnalysis.score}/100
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#2F4D34]">
                {liveAnalysis.personalFit.eyeColorNote}
              </p>
              <p className="mt-1 text-[11px] text-[#4C6650]">
                <strong className="font-semibold">Frame Pairing:</strong>{' '}
                {activeCard.recommendedFrame}.
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="mt-4 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => handleLoadPreset(activeCard)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1A1A19] px-4 py-2.5 text-xs font-medium text-[#F5F4F0] transition hover:bg-[#333330]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Load in Sandbox ({activeCard.title} Active)</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>

            {onOpenPersonalizeInSandbox && (
              <button
                type="button"
                onClick={onOpenPersonalizeInSandbox}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#DCDAD1] bg-[#FAF9F6] px-4 py-2 text-xs font-medium text-[#464540] transition hover:border-[#1A1A19] hover:bg-white hover:text-[#1A1A19]"
              >
                <UserCheck className="h-3.5 w-3.5" />
                <span>Set Your Own Eye Color in Sandbox Personalize Bar</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

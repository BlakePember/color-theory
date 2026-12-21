import { useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Scissors,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { OutfitState } from '../data/colors';
import {
  DETAIL_MAINTENANCE_ITEMS,
  FACE_SHAPE_HAIRCUTS,
  FACIAL_HAIR_GUIDE_RULES,
  FaceShapeId,
  GROOMING_FILTERS,
  GROOMING_OUTFIT_PRESETS,
  GroomingFilterId,
  MENS_HAIRSTYLES,
  SKINCARE_FOUNDATION_STEPS,
  STYLING_PRODUCTS_CHEAT_SHEET,
} from '../data/groomingGuide';
import {
  MANNEQUIN_FACIAL_HAIR_STYLES,
  MANNEQUIN_HAIR_COLORS,
  MannequinFacialHairId,
  MannequinHairColorId,
  getFacialHairMeta,
  updateMannequinConfig,
} from '../data/mannequin';
import { OutfitSilhouette } from './OutfitSilhouette';

interface HairGroomingGuideProps {
  onLoadInSandbox: (outfit: OutfitState, label: string) => void;
}

function FaceShapeDiagramSvg({ shape }: { shape: FaceShapeId }) {
  return (
    <svg viewBox="0 0 60 66" className="h-14 w-13 shrink-0" aria-hidden="true">
      <rect x="2" y="2" width="56" height="62" rx="10" fill="#FAF9F6" stroke="#E2E0D8" strokeWidth="1" />
      {shape === 'oval' && (
        <>
          <ellipse cx="30" cy="35" rx="15" ry="20" fill="#FFFFFF" stroke="#1A1A19" strokeWidth="1.4" />
          <path d="M15 26 Q30 10 45 26 Q36 20 22 22 Z" fill="#1A1A19" opacity="0.85" />
        </>
      )}
      {shape === 'square' && (
        <>
          <rect x="14" y="16" width="32" height="38" rx="6" fill="#FFFFFF" stroke="#1A1A19" strokeWidth="1.4" />
          <path d="M14 24 Q30 11 46 24 Q36 19 20 21 Z" fill="#1A1A19" opacity="0.85" />
        </>
      )}
      {shape === 'round' && (
        <>
          <circle cx="30" cy="36" r="17" fill="#FFFFFF" stroke="#1A1A19" strokeWidth="1.4" />
          {/* Elevated quiff top + tight sides */}
          <path d="M16 25 Q22 8 36 10 Q45 12 44 25 Q34 19 16 25 Z" fill="#1A1A19" opacity="0.85" />
          <path d="M30 8 L30 13" stroke="#3B6241" strokeWidth="1.2" strokeLinecap="round" />
        </>
      )}
      {shape === 'oblong' && (
        <>
          <rect x="17" y="13" width="26" height="43" rx="11" fill="#FFFFFF" stroke="#1A1A19" strokeWidth="1.4" />
          {/* Fuller soft temple sides, low top */}
          <path d="M13 30 Q14 14 30 13 Q46 14 47 30 Q43 22 30 22 Q17 22 13 30 Z" fill="#1A1A19" opacity="0.85" />
        </>
      )}
      {shape === 'diamond' && (
        <>
          <path
            d="M30 14 L46 34 L30 56 L14 34 Z"
            fill="#FFFFFF"
            stroke="#1A1A19"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Textured width at forehead */}
          <path d="M16 26 Q20 12 30 12 Q40 12 44 26 Q34 22 16 26 Z" fill="#1A1A19" opacity="0.85" />
        </>
      )}
      {shape === 'heart' && (
        <>
          <path
            d="M14 26 Q14 14 30 14 Q46 14 46 26 Q46 42 30 56 Q14 42 14 26 Z"
            fill="#FFFFFF"
            stroke="#1A1A19"
            strokeWidth="1.4"
          />
          <path d="M14 25 Q22 11 38 13 Q46 15 46 25 Q35 20 14 25 Z" fill="#1A1A19" opacity="0.85" />
        </>
      )}
    </svg>
  );
}

function NecklineRuleSvg() {
  return (
    <svg
      viewBox="0 0 260 116"
      className="w-full max-w-[280px] shrink-0"
      role="img"
      aria-label="Beard neckline rule diagram: trim two fingers above Adam's apple curving naturally behind jaw, never straight up along the jawbone"
    >
      {/* Left: Correct Two-Finger Curve */}
      <g transform="translate(0, 0)">
        <rect x="2" y="2" width="122" height="112" rx="10" fill="#F3F8F2" stroke="#C9D8C5" strokeWidth="1" />
        <text x="63" y="16" textAnchor="middle" fill="#28472D" fontSize="8" fontWeight="700" fontFamily="ui-monospace, Menlo, monospace">
          DO: 2 FINGERS ABOVE
        </text>
        {/* Minimal side-profile jaw + neck */}
        <path
          d="M36 28 C36 22, 68 22, 74 34 L77 52 L73 61 Q66 64 56 64 L54 90 L36 90 Z"
          fill="#E9CCB4"
          stroke="#9E7657"
          strokeWidth="1.2"
        />
        {/* Clean natural beard ending cleanly under jaw */}
        <path
          d="M48 48 L75 48 L73 61 Q66 65 54 68 L48 64 Z"
          fill="#3B2920"
          opacity="0.88"
        />
        {/* Crisp curved neckline guide */}
        <path d="M48 65 Q56 71 68 65" fill="none" stroke="#28472D" strokeWidth="1.8" strokeDasharray="3 1.5" />
        {/* Adam's apple reference dot */}
        <circle cx="57" cy="79" r="2.2" fill="#28472D" />
        <text x="89" y="81" textAnchor="middle" fill="#28472D" fontSize="7" fontFamily="ui-monospace, Menlo, monospace">
          Adam&apos;s Apple
        </text>
        <text x="63" y="104" textAnchor="middle" fill="#2F4D34" fontSize="7.5">
          Natural shadow under jaw
        </text>
      </g>

      {/* Right: Wrong Jawbone Line */}
      <g transform="translate(136, 0)">
        <rect x="2" y="2" width="122" height="112" rx="10" fill="#FCF7F7" stroke="#E8CDD0" strokeWidth="1" />
        <text x="63" y="16" textAnchor="middle" fill="#8F343C" fontSize="8" fontWeight="700" fontFamily="ui-monospace, Menlo, monospace">
          DON&apos;T: ON JAWBONE
        </text>
        <path
          d="M36 28 C36 22, 68 22, 74 34 L77 52 L73 61 Q66 64 56 64 L54 90 L36 90 Z"
          fill="#E9CCB4"
          stroke="#9E7657"
          strokeWidth="1.2"
        />
        {/* Over-shaved too high along jawbone */}
        <path
          d="M52 48 L75 48 L74 56 L54 56 Z"
          fill="#3B2920"
          opacity="0.88"
        />
        <line x1="48" y1="56.5" x2="78" y2="56.5" stroke="#A63F46" strokeWidth="1.8" strokeDasharray="3 1.5" />
        <text x="63" y="104" textAnchor="middle" fill="#7D2B32" fontSize="7.5">
          Too high — creates chin shelf
        </text>
      </g>
    </svg>
  );
}

export function HairGroomingGuide({ onLoadInSandbox }: HairGroomingGuideProps) {
  const [activeFilter, setActiveFilter] = useState<GroomingFilterId>('all');
  const [previewFacialHair, setPreviewFacialHair] =
    useState<MannequinFacialHairId>('short-boxed-beard');
  const [previewHairColor, setPreviewHairColor] =
    useState<MannequinHairColorId>('dark-brown');
  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    GROOMING_OUTFIT_PRESETS[0].id
  );

  const activePreset =
    GROOMING_OUTFIT_PRESETS.find((p) => p.id === selectedPresetId) ??
    GROOMING_OUTFIT_PRESETS[0];

  const showFaceShapes = activeFilter === 'all' || activeFilter === 'face-shapes';
  const showHairstyles = activeFilter === 'all' || activeFilter === 'hairstyles';
  const showFacialHair = activeFilter === 'all' || activeFilter === 'facial-hair';
  const showBasics = activeFilter === 'all' || activeFilter === 'grooming-basics';

  const handleApplyToSandbox = () => {
    updateMannequinConfig({
      enabled: true,
      hairColor: previewHairColor,
      facialHair: previewFacialHair,
    });
    onLoadInSandbox(
      activePreset.outfit,
      `${activePreset.title} (${getFacialHairMeta(previewFacialHair).label})`
    );
  };

  return (
    <div className="space-y-6">
      {/* Filter Pill Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E2E0D8] bg-white px-4 py-3 shadow-[0_1px_2px_rgba(26,26,25,0.02)]">
        <div className="flex flex-wrap items-center gap-1.5">
          {GROOMING_FILTERS.map((f) => {
            const active = activeFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setActiveFilter(f.id)}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                    : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#57554F] hover:border-[#BDB9AE] hover:bg-white hover:text-[#1A1A19]'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
          6 Face Shapes · 6 Cuts · 6 Facial Hair Styles · Daily Routine
        </span>
      </div>

      {/* Main 12-Col Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LEFT (7 cols): Educational Modules */}
        <div className="space-y-6 lg:col-span-7">
          {/* MODULE 01: Face Shape & Haircut Pairing */}
          {showFaceShapes && (
            <section className="rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#7A7770]">
                  01 · Face Shape &amp; Haircut Pairing
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E6E4DD] bg-[#FAF9F6] px-2.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.06em] text-[#5E5C56]">
                  <Scissors className="h-3 w-3 text-[#464540]" />
                  <span>Proportion Balance</span>
                </span>
              </div>

              <h2 className="mt-1.5 font-serif text-2xl text-[#1A1A19]">
                Choose a cut that balances your bone structure.
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#5E5C56]">
                Great haircuts work on the same rule as great tailoring—proportion. Use
                volume, side taper, and fringe placement to gently bring any face shape
                toward balanced oval harmony:
              </p>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {FACE_SHAPE_HAIRCUTS.map((card) => (
                  <article
                    key={card.id}
                    className="flex flex-col rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-3.5"
                  >
                    <div className="flex items-start gap-3">
                      <FaceShapeDiagramSvg shape={card.id} />
                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm font-semibold text-[#1A1A19]">
                          {card.shape} Face
                        </h3>
                        <p className="mt-0.5 text-[11px] leading-snug text-[#5E5C56]">
                          {card.traits}
                        </p>
                      </div>
                    </div>

                    <p className="mt-2.5 text-xs leading-relaxed text-[#2F4D34]">
                      <strong className="font-semibold text-[#1A1A19]">Goal:</strong>{' '}
                      {card.goal}.
                    </p>

                    <div className="mt-2 flex flex-wrap gap-1">
                      {card.bestCuts.map((cut) => (
                        <span
                          key={`${card.id}-${cut}`}
                          className="rounded-md border border-[#E2E0D8] bg-white px-2 py-0.5 text-[10.5px] font-medium text-[#1A1A19]"
                        >
                          {cut}
                        </span>
                      ))}
                    </div>

                    <div className="mt-2.5 space-y-1 border-t border-[#E6E4DD] pt-2 text-[11px] leading-snug">
                      <p className="text-[#7A3528]">
                        <strong className="font-semibold">Skip:</strong> {card.avoid}
                      </p>
                      <p className="text-[#464540]">
                        <strong className="font-semibold text-[#1A1A19]">
                          Facial Hair:
                        </strong>{' '}
                        {card.beardPair}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* MODULE 02: Essential Men's Hairstyles & Styling Products */}
          {showHairstyles && (
            <section className="rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#7A7770]">
                  02 · Essential Men&apos;s Hairstyles &amp; Products
                </span>
                <span className="text-[11px] text-[#66645E]">
                  Match hair texture, dress code &amp; styling product
                </span>
              </div>

              <h2 className="mt-1.5 font-serif text-2xl text-[#1A1A19]">
                Six timeless cuts &amp; what to ask your barber.
              </h2>

              <div className="mt-4 space-y-3">
                {MENS_HAIRSTYLES.map((style) => (
                  <article
                    key={style.id}
                    className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-4"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-serif text-lg text-[#1A1A19]">
                        {style.name}
                      </h3>
                      <span className="rounded-full border border-[#E2E0D8] bg-white px-2.5 py-0.5 font-mono text-[9.5px] font-medium text-[#3D3C38]">
                        {style.formalityVibe}
                      </span>
                    </div>

                    <div className="mt-2 flex flex-wrap gap-1.5 text-[11px]">
                      <span className="rounded-md border border-[#E2E0D8] bg-white px-2 py-0.5 text-[#464540]">
                        <strong className="font-semibold text-[#1A1A19]">
                          Hair Type:
                        </strong>{' '}
                        {style.bestHairTypes}
                      </span>
                      <span className="rounded-md border border-[#C9D8C5] bg-[#E9EFE7] px-2 py-0.5 text-[#28472D]">
                        <strong className="font-semibold">Best Product:</strong>{' '}
                        {style.bestProduct}
                      </span>
                    </div>

                    <p className="mt-2 text-xs leading-relaxed text-[#464540]">
                      <strong className="font-semibold text-[#1A1A19]">
                        Barber Ask:
                      </strong>{' '}
                      {style.barberAsk}
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-[#5E5C56]">
                      {style.productWhy} ·{' '}
                      <strong className="font-medium text-[#1A1A19]">
                        Best Faces:
                      </strong>{' '}
                      {style.bestFaces}.
                    </p>
                  </article>
                ))}
              </div>

              {/* 4-Product Quick Reference Strip */}
              <div className="mt-5 border-t border-[#ECEAE4] pt-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
                  Styling Product Quick Reference
                </span>
                <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {STYLING_PRODUCTS_CHEAT_SHEET.map((prod) => (
                    <div
                      key={prod.id}
                      className="rounded-xl border border-[#ECEAE4] bg-white p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#1A1A19]">
                          {prod.name}
                        </span>
                        <span className="font-mono text-[9.5px] text-[#7A7770]">
                          {prod.hold} Hold
                        </span>
                      </div>
                      <div className="mt-0.5 text-[10.5px] font-medium text-[#28472D]">
                        {prod.finish}
                      </div>
                      <p className="mt-1 text-[11px] leading-snug text-[#57554F]">
                        {prod.bestFor}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* MODULE 03: Facial Hair & Grooming Rules */}
          {showFacialHair && (
            <section className="rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#7A7770]">
                  03 · Facial Hair &amp; Grooming Rules
                </span>
                <span className="text-[11px] text-[#66645E]">
                  Click any style to preview on the Mannequin
                </span>
              </div>

              <h2 className="mt-1.5 font-serif text-2xl text-[#1A1A19]">
                Frame your jawline &amp; master the Neckline Rule.
              </h2>

              {/* The Neckline Rule + Cheekline/Maintenance Callout */}
              <div className="mt-4 rounded-xl border border-[#E2E0D8] bg-[#FAF9F6] p-4">
                <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
                  <NecklineRuleSvg />
                  <div className="min-w-0 flex-1 space-y-2.5 text-xs">
                    <div>
                      <span className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-[#28472D]">
                        The Golden Neckline Rule
                      </span>
                      <p className="mt-1 leading-relaxed text-[#464540]">
                        Place <strong className="font-semibold text-[#1A1A19]">two fingers above your Adam&apos;s apple</strong>{' '}
                        and shave everything below a smooth U-curve running naturally
                        behind your jaw ears. Never shave straight up along the jawbone—it
                        creates an artificial double-chin line whenever you tilt your head.
                      </p>
                    </div>
                    <div className="border-t border-[#E6E4DD] pt-2">
                      <span className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-[#7A7770]">
                        Cheekline &amp; Daily Upkeep
                      </span>
                      <ul className="mt-1 space-y-1 text-[11px] leading-relaxed text-[#57554F]">
                        <li className="flex items-start gap-1.5">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3B6241]" />
                          <span>
                            Keep your natural cheekline tidy by clearing stray upper-cheek
                            hairs without carving an overly low horizontal line.
                          </span>
                        </li>
                        <li className="flex items-start gap-1.5">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3B6241]" />
                          <span>
                            Trim stray mustache hairs cleanly along the top of the upper
                            lip so eating and speaking look spotless.
                          </span>
                        </li>
                        <li className="flex items-start gap-1.5">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3B6241]" />
                          <span>
                            Massage 2–3 drops of unscented beard oil into damp skin
                            underneath to stop dryness, itch, and dandruff flakes.
                          </span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              {/* 6 Interactive Facial Hair Style Breakdown Cards */}
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {FACIAL_HAIR_GUIDE_RULES.map((rule) => {
                  const selected = previewFacialHair === rule.styleId;
                  return (
                    <button
                      key={rule.id}
                      type="button"
                      onClick={() => setPreviewFacialHair(rule.styleId)}
                      className={`rounded-xl border p-3.5 text-left transition ${
                        selected
                          ? 'border-[#1A1A19] bg-white ring-1 ring-[#1A1A19]'
                          : 'border-[#E6E4DD] bg-[#FAF9F6] hover:border-[#BDB9AE] hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#1A1A19]">
                          {rule.title}
                        </span>
                        {selected && (
                          <span className="rounded-full bg-[#1A1A19] px-2 py-0.5 font-mono text-[8.5px] uppercase text-[#F5F4F0]">
                            Previewing
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-[11px] leading-snug text-[#464540]">
                        {rule.jawlineRole}
                      </p>
                      <div className="mt-1.5 font-mono text-[9.5px] text-[#28472D]">
                        {rule.formality}
                      </div>
                      <p className="mt-1 text-[10.5px] leading-snug text-[#66645E]">
                        {rule.maintenanceTip}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* MODULE 04: Daily Grooming & Skincare Foundation */}
          {showBasics && (
            <section className="rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#7A7770]">
                  04 · Daily Grooming &amp; Skincare Foundation
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#C9D8C5] bg-[#E9EFE7] px-2.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.06em] text-[#28472D]">
                  <ShieldCheck className="h-3 w-3" />
                  <span>3-Minute Daily Baseline</span>
                </span>
              </div>

              <h2 className="mt-1.5 font-serif text-2xl text-[#1A1A19]">
                Clean grooming is the multiplier behind every outfit.
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#5E5C56]">
                Even a simple white T-shirt and jeans looks effortlessly sharp when your
                hair, skin, and small details are dialed in. Skip complicated 10-step
                routines—nail these core fundamentals consistently:
              </p>

              {/* Core 3-Step Skincare Foundation */}
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {SKINCARE_FOUNDATION_STEPS.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-[#DCE5DA] bg-[#F5F9F4] p-3.5"
                  >
                    <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.09em] text-[#28472D]">
                      {item.step}
                    </span>
                    <h3 className="mt-1 text-xs font-semibold text-[#1A1A19]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-[#2F4D34]">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>

              {/* Detail Maintenance & Formality Cohesion */}
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {DETAIL_MAINTENANCE_ITEMS.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start gap-2.5 rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3"
                  >
                    <UserCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#464540]" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-[#7A7770]">
                          {item.step}
                        </span>
                        <span className="text-xs font-semibold text-[#1A1A19]">
                          {item.title}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-[#57554F]">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#EAD8BF] bg-[#FDF9F3] p-3 text-[11px] leading-relaxed text-[#6E4518]">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B4742C]" />
                <span>
                  <strong className="font-semibold">Rule of Thumb:</strong> Keep hair
                  lines, beard necklines, and nails sharpest on formal days—great grooming
                  is quiet polish that makes tailoring look twice as expensive.
                </span>
              </div>
            </section>
          )}
        </div>

        {/* RIGHT (5 cols, sticky): Live Proportional Mannequin Facial Hair & Formality Lab */}
        <div className="lg:col-span-5">
          <div className="sticky top-20 rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7A7770]">
                Interactive Grooming Preview
              </span>
              <span className="rounded-full border border-[#E6E4DD] bg-[#FAF9F6] px-2 py-0.5 font-mono text-[9.5px] font-medium text-[#464540]">
                {getFacialHairMeta(previewFacialHair).label}
              </span>
            </div>

            <h3 className="mt-1 font-serif text-xl text-[#1A1A19]">
              Test Facial Hair &amp; Dress Code Balance
            </h3>

            {/* Outfit Formality Switcher */}
            <div className="mt-3 grid grid-cols-2 gap-1.5">
              {GROOMING_OUTFIT_PRESETS.map((preset) => {
                const active = preset.id === activePreset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setSelectedPresetId(preset.id);
                      setPreviewFacialHair(preset.suggestedFacialHair);
                    }}
                    className={`rounded-xl border px-2.5 py-2 text-left transition ${
                      active
                        ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                        : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#1A1A19] hover:border-[#BDB9AE] hover:bg-white'
                    }`}
                  >
                    <div className="text-[11.5px] font-semibold">{preset.title}</div>
                    <div
                      className={`mt-0.5 truncate text-[10px] ${
                        active ? 'text-[#CFCBC2]' : 'text-[#66645E]'
                      }`}
                    >
                      {preset.groomingMatch}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Live Proportional Mannequin Canvas */}
            <div className="blueprint-grid relative mt-4 flex flex-col items-center justify-center rounded-xl border border-[#DFDDD5] px-4 py-6">
              <OutfitSilhouette
                outfit={activePreset.outfit}
                mannequin={{
                  enabled: true,
                  skinTone: 'olive',
                  hairColor: previewHairColor,
                  eyeColor: 'brown',
                  facialHair: previewFacialHair,
                }}
                size="md"
                showLabels
              />
            </div>

            {/* Quick Facial Hair & Hair Color Controls */}
            <div className="mt-4 space-y-3 rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3.5">
              <div>
                <span className="font-mono text-[9.5px] uppercase tracking-[0.09em] text-[#7A7770]">
                  Facial Hair Style
                </span>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {MANNEQUIN_FACIAL_HAIR_STYLES.map((fh) => {
                    const active = previewFacialHair === fh.id;
                    return (
                      <button
                        key={`guide-fh-${fh.id}`}
                        type="button"
                        onClick={() => setPreviewFacialHair(fh.id)}
                        className={`rounded-md border px-2 py-1 text-[10.5px] font-medium transition ${
                          active
                            ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                            : 'border-[#E2E0D8] bg-white text-[#464540] hover:border-[#BDB9AE]'
                        }`}
                      >
                        {fh.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E6E4DD] pt-2.5">
                <span className="font-mono text-[9.5px] uppercase tracking-[0.09em] text-[#7A7770]">
                  Hair &amp; Beard Tint
                </span>
                <div className="flex items-center gap-1.5">
                  {MANNEQUIN_HAIR_COLORS.map((hair) => {
                    const active = previewHairColor === hair.id;
                    return (
                      <button
                        key={`guide-hair-${hair.id}`}
                        type="button"
                        title={hair.label}
                        onClick={() => setPreviewHairColor(hair.id)}
                        className={`relative flex h-5 w-5 items-center justify-center rounded-full border transition-transform hover:scale-110 ${
                          active
                            ? 'border-[#1A1A19] ring-2 ring-[#1A1A19] ring-offset-1'
                            : 'border-[#1A1A19]/20'
                        }`}
                        style={{ backgroundColor: hair.hex ?? '#FFFFFF' }}
                      >
                        {hair.hex === null && (
                          <span className="h-[1.5px] w-3.5 -rotate-45 rounded-full bg-[#7A7770]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-[#464540]">
              {activePreset.summary}
            </p>

            <button
              type="button"
              onClick={handleApplyToSandbox}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1A1A19] px-4 py-2.5 text-xs font-medium text-[#F5F4F0] transition hover:bg-[#333330]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Apply Grooming &amp; Load in Sandbox</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

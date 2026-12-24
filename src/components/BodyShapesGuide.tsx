import { AlertTriangle, ArrowUpRight, CheckCircle2, Ruler } from 'lucide-react';
import { BODY_SHAPES, BodyShapeId } from '../data/personalProfile';
import { BODY_SHAPE_GUIDE_PRESETS } from '../data/bodyShapeGuide';
import { updateSyncedBodyShape } from '../data/mannequin';
import { OutfitState, getColor } from '../data/colors';

interface BodyShapesGuideProps {
  onLoadInSandbox: (outfit: OutfitState, label: string) => void;
}

function BodyShapeDiagram({ shape }: { shape: BodyShapeId }) {
  // Editorial anatomical silhouette + blueprint geometric proportion overlay (viewBox 0 0 116 156)
  const geom: Record<
    BodyShapeId,
    {
      torsoPath: string;
      legPath: string;
      guideShape: string;
      shoulderSpan: [number, number];
      waistSpan: [number, number];
      caption: string;
    }
  > = {
    trapezoid: {
      torsoPath:
        'M49 32 L67 32 L85 41 Q89 43 88 49 L82 84 Q79 89 75 90 L41 90 Q37 89 34 84 L28 49 Q27 43 31 41 Z',
      legPath:
        'M41 90 L75 90 L76 144 Q76 147 72 147 L63 147 Q60 147 60 143 L58 108 L56 143 Q56 147 53 147 L44 147 Q40 147 40 144 Z',
      guideShape: 'M30 42 L86 42 L76 89 L40 89 Z',
      shoulderSpan: [30, 86],
      waistSpan: [40, 76],
      caption: 'Shoulders > Waist',
    },
    'inverted-triangle': {
      torsoPath:
        'M49 32 L67 32 L92 40 Q96 42 94 49 L80 85 Q77 89 72 90 L44 90 Q39 89 36 85 L22 49 Q20 42 24 40 Z',
      legPath:
        'M44 90 L72 90 L71 144 Q71 147 68 147 L62 147 Q60 147 59.5 143 L58 108 L56.5 143 Q56 147 54 147 L48 147 Q45 147 45 144 Z',
      guideShape: 'M23 41 L93 41 L58 93 Z',
      shoulderSpan: [23, 93],
      waistSpan: [44, 72],
      caption: 'Broad V-Taper',
    },
    rectangle: {
      torsoPath:
        'M49 32 L67 32 L80 41 Q83 43 82 49 L80 86 Q80 90 76 90 L40 90 Q36 90 36 86 L34 49 Q33 43 36 41 Z',
      legPath:
        'M40 90 L76 90 L75 144 Q75 147 71 147 L63 147 Q60 147 60 143 L58 108 L56 143 Q56 147 53 147 L45 147 Q41 147 41 144 Z',
      guideShape: 'M35 42 L81 42 L81 90 L35 90 Z',
      shoulderSpan: [35, 81],
      waistSpan: [36, 80],
      caption: 'Shoulders ≈ Waist',
    },
    oval: {
      torsoPath:
        'M49 32 L67 32 L81 42 Q89 52 89 67 Q89 83 78 90 L38 90 Q27 83 27 67 Q27 52 35 42 Z',
      legPath:
        'M40 90 L76 90 L74 144 Q74 147 70 147 L63 147 Q60 147 60 143 L58 108 L56 143 Q56 147 53 147 L46 147 Q42 147 42 144 Z',
      guideShape: 'M58 38 C79 38 90 50 90 66 C90 83 79 94 58 94 C37 94 26 83 26 66 C26 50 37 38 58 38 Z',
      shoulderSpan: [36, 80],
      waistSpan: [28, 88],
      caption: 'Fuller Midsection',
    },
    triangle: {
      torsoPath:
        'M50 32 L66 32 L76 41 Q79 44 80 51 L86 85 Q87 90 81 90 L35 90 Q29 90 30 85 L36 51 Q37 44 40 41 Z',
      legPath:
        'M35 90 L81 90 L79 144 Q79 147 74 147 L64 147 Q60 147 60 143 L58 109 L56 143 Q56 147 52 147 L42 147 Q37 147 37 144 Z',
      guideShape: 'M58 37 L86 90 L30 90 Z',
      shoulderSpan: [39, 77],
      waistSpan: [31, 85],
      caption: 'Hips > Shoulders',
    },
  };

  const g = geom[shape];

  return (
    <svg
      viewBox="0 0 116 156"
      data-body-shape-diagram={shape}
      className="h-36 w-28 shrink-0"
      role="img"
      aria-label={`${shape} menswear body shape silhouette diagram`}
    >
      {/* Subtle architectural center plumb line */}
      <line
        x1="58"
        y1="8"
        x2="58"
        y2="149"
        stroke="#D8D5CC"
        strokeWidth="0.9"
        strokeDasharray="2.5 2.5"
      />
      {/* Head & Neck */}
      <ellipse
        cx="58"
        cy="19"
        rx="9.5"
        ry="11"
        fill="#E9E6DE"
        stroke="#6E6B64"
        strokeWidth="1.25"
      />
      <rect
        x="53.5"
        y="28.5"
        width="9"
        height="6"
        rx="2"
        fill="#E9E6DE"
      />
      {/* Silhouette Torso & Legs */}
      <path
        d={g.legPath}
        fill="#EAE7DF"
        stroke="#6E6B64"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d={g.torsoPath}
        fill="#DEDAD0"
        stroke="#464540"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      {/* Blueprint Geometric Reference Overlay */}
      <path
        d={g.guideShape}
        fill="#2C4A63"
        fillOpacity="0.1"
        stroke="#2C4A63"
        strokeWidth="1.35"
        strokeDasharray="3.5 2.5"
        strokeLinejoin="round"
      />
      {/* Shoulder & Waist Dimension Ticks */}
      <line
        x1={g.shoulderSpan[0]}
        y1="42"
        x2={g.shoulderSpan[1]}
        y2="42"
        stroke="#1A1A19"
        strokeWidth="1.15"
        strokeLinecap="round"
        opacity="0.55"
      />
      <circle cx={g.shoulderSpan[0]} cy="42" r="2" fill="#1A1A19" opacity="0.65" />
      <circle cx={g.shoulderSpan[1]} cy="42" r="2" fill="#1A1A19" opacity="0.65" />

      <line
        x1={g.waistSpan[0]}
        y1="86"
        x2={g.waistSpan[1]}
        y2="86"
        stroke="#8F6A3A"
        strokeWidth="1.15"
        strokeLinecap="round"
        opacity="0.7"
      />
      <circle cx={g.waistSpan[0]} cy="86" r="1.8" fill="#8F6A3A" opacity="0.8" />
      <circle cx={g.waistSpan[1]} cy="86" r="1.8" fill="#8F6A3A" opacity="0.8" />
    </svg>
  );
}

export function BodyShapesGuide({ onLoadInSandbox }: BodyShapesGuideProps) {
  return (
    <section
      id="body-shapes-module"
      data-testid="body-shapes-guide"
      className="space-y-5 border-t border-[#E2E0D8] pt-8"
    >
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#7A7770]">
            <Ruler className="h-3.5 w-3.5" />
            <span>Body Shapes &amp; Dressing for Your Build</span>
          </p>
          <h2 className="mt-1 font-serif text-2xl leading-tight text-[#1A1A19] sm:text-3xl">
            Tailor proportions to your natural frame.
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#5E5C56]">
            Great style isn&apos;t about hiding your build—it&apos;s about using shoulder
            structure, vertical contrast, and trouser taper to create clean visual balance. Load
            any build below to activate it directly on the Studio Mannequin &amp; Match Analyzer.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {BODY_SHAPES.map((shape) => {
          const preset = BODY_SHAPE_GUIDE_PRESETS[shape.id];
          const swatchIds = [
            ...(preset.outfit.hasJacket ? [preset.outfit.jacket] : []),
            preset.outfit.top,
            preset.outfit.bottoms,
            preset.outfit.shoes,
          ];

          const handleLoadShape = () => {
            updateSyncedBodyShape(shape.id, {
              enablePersonalize: true,
              enableMannequin: true,
            });
            onLoadInSandbox(preset.outfit, preset.presetTitle);
          };

          return (
            <article
              key={shape.id}
              data-body-shape-card={shape.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)]"
            >
              <div className="space-y-4">
                {/* Header + Blueprint Silhouette Diagram */}
                <div className="flex items-start gap-4">
                  <div className="blueprint-grid flex flex-col items-center justify-center rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] px-2 py-2">
                    <BodyShapeDiagram shape={shape.id} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7A7770]">
                      Build Profile
                    </span>
                    <h3 className="mt-0.5 font-serif text-2xl leading-tight text-[#1A1A19]">
                      {shape.label}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#5E5C56]">
                      {shape.proportionSummary}
                    </p>

                    <div className="mt-3 rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] px-3 py-2 text-xs leading-relaxed text-[#1A1A19]">
                      <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-[#7A7770]">
                        Goal:{' '}
                      </span>
                      {shape.goal}
                    </div>
                  </div>
                </div>

                {/* Best vs Watch-Outs */}
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#D4E2D5] bg-[#F5FAF5] p-3">
                    <div className="flex items-center gap-1.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-[#28472D]">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      <span>Best Cuts &amp; Styling</span>
                    </div>
                    <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#344A37]">
                      {shape.best.map((point) => (
                        <li key={point} className="flex items-start gap-1.5">
                          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#3B6241]" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-[#E9D7BC] bg-[#FDF9F2] p-3">
                    <div className="flex items-center gap-1.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-[#7A4D1D]">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                      <span>Watch-Outs</span>
                    </div>
                    <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#5E472D]">
                      {shape.watchOut.map((point) => (
                        <li key={point} className="flex items-start gap-1.5">
                          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#B97A32]" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Preset Bar + Load in Sandbox CTA */}
              <div className="flex flex-col justify-between gap-3 border-t border-[#ECEAE4] pt-3.5 sm:flex-row sm:items-center">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    {swatchIds.map((cid, i) => {
                      const col = getColor(cid);
                      return (
                        <span
                          key={`${shape.id}-sw-${i}`}
                          className="h-4 w-4 rounded-full border border-black/15"
                          style={{ backgroundColor: col.hex }}
                          title={col.name}
                        />
                      );
                    })}
                    <span className="ml-1 truncate text-xs font-semibold text-[#1A1A19]">
                      {preset.presetTitle}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#66645E]">
                    {preset.presetRationale}
                  </p>
                </div>

                <button
                  type="button"
                  data-load-body-shape={shape.id}
                  onClick={handleLoadShape}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#1A1A19] px-4 py-2 text-xs font-medium text-[#F5F4F0] transition hover:bg-[#333330]"
                >
                  <span>Load in Sandbox</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

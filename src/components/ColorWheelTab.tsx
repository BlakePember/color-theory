import { useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight, Sparkles } from 'lucide-react';
import { OutfitState, getColor } from '../data/colors';
import {
  HARMONY_RULES,
  HarmonyRuleId,
  WHEEL_SEGMENTS,
  WHEEL_TIER_INFO,
  WheelFilter,
  buildWearableOutfitFromWheel,
} from '../data/colorWheel';
import { OutfitSilhouette } from './OutfitSilhouette';

interface ColorWheelTabProps {
  onLoadInSandbox: (outfit: OutfitState, label: string) => void;
}

const CX = 210;
const CY = 210;
const OUTER_R = 136;
const INNER_R = 68;
const NODE_R = 102;
const LABEL_R = 152;

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeDonutWedge(
  cx: number,
  cy: number,
  innerR: number,
  outerR: number,
  startDeg: number,
  endDeg: number
) {
  const p1 = polarToCartesian(cx, cy, outerR, startDeg);
  const p2 = polarToCartesian(cx, cy, outerR, endDeg);
  const p3 = polarToCartesian(cx, cy, innerR, endDeg);
  const p4 = polarToCartesian(cx, cy, innerR, startDeg);
  return [
    `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
    `A ${outerR} ${outerR} 0 0 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
    `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
    `A ${innerR} ${innerR} 0 0 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

const FILTER_OPTIONS: WheelFilter[] = ['all', 'primary', 'secondary', 'tertiary'];

export function ColorWheelTab({ onLoadInSandbox }: ColorWheelTabProps) {
  const [tierFilter, setTierFilter] = useState<WheelFilter>('all');
  const [selectedIndex, setSelectedIndex] = useState<number>(0); // Red -> Burgundy + Olive classic demo!
  const [harmonyId, setHarmonyId] = useState<HarmonyRuleId>('complementary');

  const activeRule =
    HARMONY_RULES.find((r) => r.id === harmonyId) ?? HARMONY_RULES[0];
  const matchedIndices = useMemo(
    () => activeRule.getMatchedIndices(selectedIndex),
    [activeRule, selectedIndex]
  );
  const matchedSet = useMemo(() => new Set(matchedIndices), [matchedIndices]);

  const wearable = useMemo(
    () => buildWearableOutfitFromWheel(selectedIndex, harmonyId),
    [selectedIndex, harmonyId]
  );

  const selectedSegment = WHEEL_SEGMENTS[selectedIndex];
  const tierInfo = WHEEL_TIER_INFO[tierFilter];

  // Center coordinates for harmonic connecting geometry
  const nodePoints = matchedIndices.map((idx) => {
    const centerAngle = idx * 30;
    return {
      idx,
      ...polarToCartesian(CX, CY, NODE_R, centerAngle),
    };
  });

  // For monochromatic mode, draw radial value dots stepping inward
  const monoPoints =
    harmonyId === 'monochromatic'
      ? [
          {
            r: 122,
            colorId: selectedSegment.monoLadder[2], // dark
            ...polarToCartesian(CX, CY, 122, selectedIndex * 30),
          },
          {
            r: 102,
            colorId: selectedSegment.monoLadder[1], // mid
            ...polarToCartesian(CX, CY, 102, selectedIndex * 30),
          },
          {
            r: 82,
            colorId: selectedSegment.monoLadder[0], // light
            ...polarToCartesian(CX, CY, 82, selectedIndex * 30),
          },
        ]
      : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E2E0D8] pb-5 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7A7770]">
            02 / Interactive Color Wheel
          </p>
          <h1 className="mt-1 font-serif text-3xl tracking-[-0.01em] text-[#1A1A19] sm:text-4xl">
            From color wheel geometry to wearable menswear.
          </h1>
        </div>

        {/* Tier Highlight Filter Pills */}
        <div className="flex flex-wrap gap-1.5">
          {FILTER_OPTIONS.map((f) => {
            const info = WHEEL_TIER_INFO[f];
            const active = tierFilter === f;
            return (
              <button
                key={f}
                type="button"
                onClick={() => setTierFilter(f)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'bg-[#1A1A19] text-[#F5F4F0]'
                    : 'border border-[#E2E0D8] bg-white text-[#5E5C56] hover:border-[#BDB9AE] hover:text-[#1A1A19]'
                }`}
              >
                {info.label} ({info.count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Tier Explanation Banner */}
      <div className="flex flex-col justify-between gap-2 rounded-2xl border border-[#E2E0D8] bg-white px-5 py-4 sm:flex-row sm:items-center">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7A7770]">
            {tierFilter === 'all' ? 'Color Structure' : `${tierInfo.label} Highlight Active`}
          </div>
          <h2 className="mt-0.5 text-sm font-semibold text-[#1A1A19]">
            {tierInfo.title}
          </h2>
          <p className="mt-1 max-w-3xl text-xs leading-relaxed text-[#5E5C56]">
            {tierInfo.description}
          </p>
        </div>
      </div>

      {/* Main 12-Col Interactive Wheel + Translation Studio */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LEFT (7 cols): 12-Segment SVG Color Wheel + Harmony Selector */}
        <div className="rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7A7770]">
              Click any wedge to set anchor hue
            </span>
            <span className="rounded-full border border-[#E6E4DD] bg-[#FAF9F6] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-[#464540]">
              Selected: {selectedSegment.name} ({selectedSegment.tier})
            </span>
          </div>

          {/* 5 Harmony Rule Selector Pills */}
          <div className="mt-4 flex flex-wrap gap-1.5">
            {HARMONY_RULES.map((rule) => {
              const active = rule.id === harmonyId;
              return (
                <button
                  key={rule.id}
                  type="button"
                  onClick={() => setHarmonyId(rule.id)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                      : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#464540] hover:border-[#BDB9AE] hover:bg-white'
                  }`}
                >
                  {rule.label}
                </button>
              );
            })}
          </div>

          {/* 12-Segment SVG Wheel */}
          <div className="blueprint-grid relative mt-5 flex flex-col items-center justify-center rounded-xl border border-[#DFDDD5] px-2 py-4 sm:px-4 sm:py-5">
            <span className="pointer-events-none absolute top-2.5 left-2.5 h-2.5 w-2.5 border-t border-l border-[#C7C4B9]" />
            <span className="pointer-events-none absolute top-2.5 right-2.5 h-2.5 w-2.5 border-t border-r border-[#C7C4B9]" />
            <span className="pointer-events-none absolute bottom-2.5 left-2.5 h-2.5 w-2.5 border-b border-l border-[#C7C4B9]" />
            <span className="pointer-events-none absolute bottom-2.5 right-2.5 h-2.5 w-2.5 border-b border-r border-[#C7C4B9]" />
            <svg
              viewBox="0 0 420 420"
              className="w-full max-w-[400px] overflow-visible select-none"
              role="img"
              aria-label={`Interactive 12-segment color wheel highlighting ${selectedSegment.name} with ${activeRule.label} harmony`}
            >
              {/* Subtle outer technical ring */}
              <circle
                cx={CX}
                cy={CY}
                r={OUTER_R + 4}
                fill="none"
                stroke="#DFDDD5"
                strokeWidth="1"
              />

              {/* 12 Interactive Wedges */}
              {WHEEL_SEGMENTS.map((seg) => {
                const startDeg = seg.index * 30 - 15;
                const endDeg = seg.index * 30 + 15;
                const pathD = describeDonutWedge(
                  CX,
                  CY,
                  INNER_R,
                  OUTER_R,
                  startDeg,
                  endDeg
                );
                const matchesTier = tierFilter === 'all' || seg.tier === tierFilter;
                const isSelected = seg.index === selectedIndex;
                const isHarmonic = matchedSet.has(seg.index);
                const labelPos = polarToCartesian(CX, CY, LABEL_R, seg.index * 30);
                const labelAnchor =
                  labelPos.x > CX + 14
                    ? 'start'
                    : labelPos.x < CX - 14
                    ? 'end'
                    : 'middle';

                // Opacity emphasizes filtered tier while keeping harmony readable
                const wedgeOpacity = matchesTier ? 1 : isHarmonic ? 0.45 : 0.16;

                return (
                  <g
                    key={seg.index}
                    onClick={() => setSelectedIndex(seg.index)}
                    className="cursor-pointer"
                  >
                    <path
                      d={pathD}
                      fill={seg.wheelHex}
                      opacity={wedgeOpacity}
                      stroke={isSelected ? '#1A1A19' : '#F5F4F0'}
                      strokeWidth={isSelected ? 2.8 : 2}
                      style={{ transition: 'opacity 200ms ease, stroke-width 150ms ease' }}
                    />

                    {/* Tier subtle dot marker */}
                    {tierFilter !== 'all' && matchesTier && (
                      <circle
                        cx={polarToCartesian(CX, CY, OUTER_R - 11, seg.index * 30).x}
                        cy={polarToCartesian(CX, CY, OUTER_R - 11, seg.index * 30).y}
                        r="3"
                        fill="#FFFFFF"
                        fillOpacity="0.9"
                        pointerEvents="none"
                      />
                    )}

                    {/* Outer label cleanly anchored away from wheel edge */}
                    <text
                      x={labelPos.x}
                      y={labelPos.y}
                      textAnchor={labelAnchor}
                      dominantBaseline="middle"
                      className={`font-mono text-[8.5px] uppercase tracking-[0.04em] transition-opacity ${
                        isSelected
                          ? 'fill-[#1A1A19] font-semibold'
                          : isHarmonic || matchesTier
                          ? 'fill-[#57554F]'
                          : 'fill-[#A8A49B]'
                      }`}
                    >
                      {seg.shortName}
                    </text>
                  </g>
                );
              })}

              {/* Soft inner backdrop circle */}
              <circle
                cx={CX}
                cy={CY}
                r={INNER_R - 4}
                fill="#FFFFFF"
                stroke="#E2E0D8"
                strokeWidth="1.2"
              />

              {/* Geometric Harmony Connecting Lines */}
              {harmonyId !== 'monochromatic' && nodePoints.length >= 2 && (
                <g pointerEvents="none">
                  {harmonyId === 'complementary' && (
                    <line
                      x1={nodePoints[0].x}
                      y1={nodePoints[0].y}
                      x2={nodePoints[1].x}
                      y2={nodePoints[1].y}
                      stroke="#1A1A19"
                      strokeWidth="2.2"
                      strokeDasharray="4 3"
                    />
                  )}

                  {harmonyId === 'analogous' && (
                    <polyline
                      points={nodePoints.map((p) => `${p.x},${p.y}`).join(' ')}
                      fill="none"
                      stroke="#1A1A19"
                      strokeWidth="2.2"
                      strokeLinejoin="round"
                    />
                  )}

                  {(harmonyId === 'triadic' ||
                    harmonyId === 'split-complementary') && (
                    <polygon
                      points={nodePoints.map((p) => `${p.x},${p.y}`).join(' ')}
                      fill="#1A1A19"
                      fillOpacity="0.06"
                      stroke="#1A1A19"
                      strokeWidth="2"
                      strokeLinejoin="round"
                    />
                  )}

                  {/* Anchor Dots on Matched Wedges */}
                  {nodePoints.map((pt) => {
                    const isBase = pt.idx === selectedIndex;
                    return (
                      <g key={pt.idx}>
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={isBase ? 8.5 : 6.5}
                          fill={isBase ? '#1A1A19' : '#FFFFFF'}
                          stroke={isBase ? '#FFFFFF' : '#1A1A19'}
                          strokeWidth="2.2"
                        />
                      </g>
                    );
                  })}
                </g>
              )}

              {/* Monochromatic Value Nodes Stepping Inward */}
              {harmonyId === 'monochromatic' && monoPoints.length === 3 && (
                <g pointerEvents="none">
                  <line
                    x1={monoPoints[0].x}
                    y1={monoPoints[0].y}
                    x2={monoPoints[2].x}
                    y2={monoPoints[2].y}
                    stroke="#1A1A19"
                    strokeWidth="2"
                  />
                  {monoPoints.map((pt, i) => (
                    <circle
                      key={i}
                      cx={pt.x}
                      cy={pt.y}
                      r={i === 1 ? 8 : 6.5}
                      fill={getColor(pt.colorId).hex}
                      stroke="#1A1A19"
                      strokeWidth="2"
                    />
                  ))}
                </g>
              )}

              {/* Center Readout Badge (sits cleanly above diameter lines so text is always legible) */}
              <g pointerEvents="none">
                <circle
                  cx={CX}
                  cy={CY}
                  r={46}
                  fill="#FFFFFF"
                  stroke="#ECEAE4"
                  strokeWidth="1"
                />
                <text
                  x={CX}
                  y={CY - 8}
                  textAnchor="middle"
                  className="fill-[#7A7770] font-mono text-[8px] uppercase tracking-[0.11em]"
                >
                  {activeRule.shortLabel}
                </text>
                <text
                  x={CX}
                  y={CY + 10}
                  textAnchor="middle"
                  className="fill-[#1A1A19] font-serif text-[18px]"
                >
                  {selectedSegment.shortName}
                </text>
              </g>
            </svg>
          </div>

          {/* Why This Relationship Works */}
          <div className="mt-5 rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#1A1A19]">
                Why {activeRule.label} Works
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#7A7770]">
                {activeRule.formula}
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#4F4D47]">
              {activeRule.whyItWorks}
            </p>
          </div>
        </div>

        {/* RIGHT (5 cols): Real-World Menswear Translation + Live Preview */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7A7770]">
                Wearable Menswear Translation
              </span>
              <span className="rounded-full border border-[#E6E4DD] bg-[#FAF9F6] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-[#464540]">
                Wheel → Fabric
              </span>
            </div>

            {/* Pure Wheel Hue -> Muted Garment Swatches */}
            <div className="mt-4 space-y-2.5">
              {harmonyId === 'monochromatic' ? (
                selectedSegment.monoLadder.map((colorId, idx) => {
                  const gColor = getColor(colorId);
                  const stepLabel = idx === 0 ? 'Light Value' : idx === 1 ? 'Mid Value' : 'Dark Value';
                  return (
                    <div
                      key={`${colorId}-${idx}`}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] px-3.5 py-2.5"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className="h-5 w-5 rounded-full border border-black/15"
                          style={{ backgroundColor: gColor.hex }}
                        />
                        <div>
                          <div className="text-xs font-semibold text-[#1A1A19]">
                            {gColor.name}
                          </div>
                          <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#7A7770]">
                            {stepLabel}
                          </div>
                        </div>
                      </div>
                      <span className="text-[11px] text-[#5E5C56]">{gColor.undertone}</span>
                    </div>
                  );
                })
              ) : (
                matchedIndices.map((idx) => {
                  const seg = WHEEL_SEGMENTS[idx];
                  const garment = getColor(seg.menswearColorId);
                  return (
                    <div
                      key={seg.index}
                      className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] px-3.5 py-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs">
                          <span
                            className="h-4 w-4 rounded-full border border-black/15"
                            style={{ backgroundColor: seg.wheelHex }}
                            title={`Wheel ${seg.name}`}
                          />
                          <span className="font-medium text-[#57554F]">{seg.name}</span>
                          <ArrowRight className="h-3 w-3 text-[#8A8780]" />
                          <span
                            className="h-4 w-4 rounded-full border border-black/15"
                            style={{ backgroundColor: garment.hex }}
                            title={garment.name}
                          />
                          <span className="font-semibold text-[#1A1A19]">
                            {garment.name}
                          </span>
                        </div>
                        <span className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#8A8780]">
                          {seg.tier}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-[#66645E]">
                        {seg.menswearNote}
                      </p>
                    </div>
                  );
                })
              )}
            </div>

            {/* Live Translated Outfit Preview */}
            <div className="mt-5 rounded-xl border border-[#ECEAE4] bg-[#F5F4F0] px-4 py-5">
              <OutfitSilhouette outfit={wearable.outfit} size="md" />
            </div>

            <p className="mt-3.5 text-xs leading-relaxed text-[#4F4D47]">
              {wearable.translationSummary}
            </p>

            {/* Load in Sandbox Button */}
            <button
              type="button"
              onClick={() => onLoadInSandbox(wearable.outfit, wearable.label)}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1A1A19] px-4 py-2.5 text-xs font-medium text-[#F5F4F0] transition hover:bg-[#333330]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Load in Sandbox</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

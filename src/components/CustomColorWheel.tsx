import { useEffect, useMemo, useRef, useState } from 'react';
import { BookmarkPlus, Check, SlidersHorizontal, Sparkles, Tag } from 'lucide-react';
import {
  GarmentSlot,
  findMutedMenswearAlternatives,
  findNearestFashionShade,
  getColor,
} from '../data/colors';
import {
  classifySaturation,
  hexToHsl,
  hslToHex,
  hslToRgb,
  muteHexForMenswear,
  normalizeHex,
} from '../data/colorMath';
import { saveCustomColor } from '../data/savedColors';

interface CustomColorWheelProps {
  selectedColorId: string;
  slot?: GarmentSlot;
  onSelect: (colorId: string) => void;
}

const WHEEL_SIZE = 148;
const WHEEL_RADIUS = WHEEL_SIZE / 2;

export function CustomColorWheel({
  selectedColorId,
  slot,
  onSelect,
}: CustomColorWheelProps) {
  const selected = getColor(selectedColorId);
  const initialHsl = useMemo(() => hexToHsl(selected.hex), [selected.hex]);

  const [hue, setHue] = useState(initialHsl.h);
  const [sat, setSat] = useState(initialHsl.s);
  const [light, setLight] = useState(initialHsl.l);
  const [hexDraft, setHexDraft] = useState(selected.hex);
  const [saveName, setSaveName] = useState(
    () => findNearestFashionShade(selected.hex).shade.name
  );
  const [hasCustomNameEdit, setHasCustomNameEdit] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const draggingRef = useRef(false);

  // Sync local sliders when user picks a different swatch or switches garment slots
  useEffect(() => {
    const nextHsl = hexToHsl(selected.hex);
    setHue((prev) => (nextHsl.s === 0 ? prev : nextHsl.h));
    setSat(nextHsl.s);
    setLight(nextHsl.l);
    setHexDraft(selected.hex);
  }, [selected.hex]);

  const activeHex = useMemo(() => hslToHex(hue, sat, light), [hue, sat, light]);
  const nearestShade = useMemo(
    () => findNearestFashionShade(activeHex),
    [activeHex]
  );

  // Keep Save Color name pre-filled with the nearest fashion shade until manually edited
  useEffect(() => {
    if (!hasCustomNameEdit) {
      setSaveName(nearestShade.shade.name);
    }
  }, [nearestShade.shade.name, hasCustomNameEdit]);

  const nearestUndertoneLabel =
    nearestShade.shade.undertone.charAt(0).toUpperCase() +
    nearestShade.shade.undertone.slice(1);

  const satLevel = useMemo(
    () => classifySaturation({ h: hue, s: sat, l: light }),
    [hue, sat, light]
  );

  const mutedAlts = useMemo(() => {
    if (satLevel !== 'neon' && satLevel !== 'high-sat') return [];
    return findMutedMenswearAlternatives(activeHex, slot, 3);
  }, [activeHex, satLevel, slot]);

  // Paint crisp 2x-DPR HSL color wheel reflecting current lightness
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = 2;
    const pxSize = WHEEL_SIZE * dpr;
    if (canvas.width !== pxSize || canvas.height !== pxSize) {
      canvas.width = pxSize;
      canvas.height = pxSize;
    }

    const img = ctx.createImageData(pxSize, pxSize);
    const data = img.data;
    const cx = pxSize / 2;
    const cy = pxSize / 2;
    const maxR = pxSize / 2 - 2;
    // Keep wheel visually legible even at extreme dark/light slider positions
    const renderL = Math.max(16, Math.min(86, light));

    for (let y = 0; y < pxSize; y++) {
      for (let x = 0; x < pxSize; x++) {
        const dx = x - cx;
        const dy = y - cy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const idx = (y * pxSize + x) * 4;

        if (dist > maxR + 1) {
          data[idx + 3] = 0;
          continue;
        }

        const clampedDist = Math.min(dist, maxR);
        const hDeg = ((Math.atan2(dy, dx) * 180) / Math.PI + 360) % 360;
        const sPct = (clampedDist / maxR) * 100;
        const { r, g, b } = hslToRgb(hDeg, sPct, renderL);

        // Soft anti-aliased edge
        const alpha = dist > maxR - 1 ? Math.max(0, Math.min(255, (maxR + 1 - dist) * 128)) : 255;

        data[idx] = r;
        data[idx + 1] = g;
        data[idx + 2] = b;
        data[idx + 3] = alpha;
      }
    }

    ctx.putImageData(img, 0, 0);

    // Subtle menswear muted-zone reference circle (~52% saturation)
    ctx.beginPath();
    ctx.arc(cx, cy, maxR * 0.52, 0, Math.PI * 2);
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle =
      renderL > 55 ? 'rgba(26, 26, 25, 0.25)' : 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.setLineDash([]);
  }, [light]);

  const commitHsl = (nextH: number, nextS: number, nextL: number) => {
    const hClamped = ((Math.round(nextH) % 360) + 360) % 360;
    const sClamped = Math.max(0, Math.min(100, Math.round(nextS)));
    const lClamped = Math.max(6, Math.min(96, Math.round(nextL)));
    setHue(hClamped);
    setSat(sClamped);
    setLight(lClamped);
    const hex = hslToHex(hClamped, sClamped, lClamped);
    setHexDraft(hex);
    onSelect(hex);
  };

  const pickFromPointer = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width / 2 - 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.min(Math.hypot(dx, dy), maxR);
    const nextHue = ((Math.atan2(dy, dx) * 180) / Math.PI + 360) % 360;
    const nextSat = (dist / maxR) * 100;
    commitHsl(nextHue, nextSat, light);
  };

  // Reticle coordinates on the wheel
  const rad = (hue * Math.PI) / 180;
  const reticleR = (sat / 100) * (WHEEL_RADIUS - 3);
  const reticleX = WHEEL_RADIUS + Math.cos(rad) * reticleR;
  const reticleY = WHEEL_RADIUS + Math.sin(rad) * reticleR;

  const badgeMeta =
    satLevel === 'neon'
      ? {
          label: 'Neon / Over-Saturated',
          cls: 'border-[#E4C3C6] bg-[#F6E8E8] text-[#7D2B32]',
        }
      : satLevel === 'high-sat'
      ? {
          label: 'High Saturation',
          cls: 'border-[#E7D0B1] bg-[#F8EFE2] text-[#7A4D1D]',
        }
      : satLevel === 'vibrant'
      ? {
          label: 'Vibrant Accent',
          cls: 'border-[#CBD7E1] bg-[#EDF1F4] text-[#284257]',
        }
      : {
          label: satLevel === 'neutral' ? 'Neutral Tone' : 'Muted / Menswear-Ready',
          cls: 'border-[#C9D8C5] bg-[#E9EFE7] text-[#28472D]',
        };

  return (
    <div className="rounded-xl border border-[#DFDDD5] bg-[#FAF9F6] p-3.5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <SlidersHorizontal className="h-3.5 w-3.5 text-[#7A7770]" />
          <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#5E5C56]">
            Full-Spectrum HSL Wheel
          </span>
        </div>
        <span
          className={`rounded-full border px-2 py-0.5 font-mono text-[9.5px] font-medium uppercase tracking-[0.06em] ${badgeMeta.cls}`}
        >
          {badgeMeta.label}
        </span>
      </div>

      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
        {/* Interactive 2D Hue-Saturation Wheel */}
        <div className="flex shrink-0 flex-col items-center gap-1.5">
          <div
            className="relative touch-none select-none rounded-full shadow-[0_2px_8px_rgba(26,26,25,0.08)] ring-1 ring-black/10"
            style={{ width: WHEEL_SIZE, height: WHEEL_SIZE }}
          >
            <canvas
              ref={canvasRef}
              onPointerDown={(e) => {
                draggingRef.current = true;
                e.currentTarget.setPointerCapture(e.pointerId);
                pickFromPointer(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (!draggingRef.current) return;
                pickFromPointer(e.clientX, e.clientY);
              }}
              onPointerUp={(e) => {
                draggingRef.current = false;
                if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                  e.currentTarget.releasePointerCapture(e.pointerId);
                }
              }}
              onPointerCancel={() => {
                draggingRef.current = false;
              }}
              style={{ width: WHEEL_SIZE, height: WHEEL_SIZE }}
              className="block cursor-crosshair rounded-full"
              aria-label="Interactive HSL Color Wheel — drag to select any hue and saturation"
            />

            {/* Reticle dot */}
            <div
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1.5px_#1A1A19,0_2px_4px_rgba(0,0,0,0.25)]"
              style={{
                left: reticleX,
                top: reticleY,
                width: 14,
                height: 14,
                backgroundColor: activeHex,
              }}
            />
          </div>
          <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-[#8A8780]">
            Dashed ring = muted zone
          </span>
        </div>

        {/* Sliders + Hex & Live HSL Readout */}
        <div className="w-full min-w-0 flex-1 space-y-2.5">
          {/* Hue Slider */}
          <div className="space-y-1">
            <div className="flex items-center justify-between font-mono text-[10px] text-[#5E5C56]">
              <span>HUE</span>
              <span>{hue}°</span>
            </div>
            <input
              type="range"
              min={0}
              max={359}
              value={hue}
              onChange={(e) => commitHsl(Number(e.target.value), sat, light)}
              className="h-2.5 w-full cursor-pointer appearance-none rounded-full border border-black/10 accent-[#1A1A19]"
              style={{
                background:
                  'linear-gradient(to right, #ff3b30, #ff9500, #ffcc00, #34c759, #00c7be, #007aff, #af52de, #ff2d55, #ff3b30)',
              }}
              aria-label="Custom color hue"
            />
          </div>

          {/* Saturation Slider */}
          <div className="space-y-1">
            <div className="flex items-center justify-between font-mono text-[10px] text-[#5E5C56]">
              <span>SATURATION</span>
              <span>{sat}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={sat}
              onChange={(e) => commitHsl(hue, Number(e.target.value), light)}
              className="h-2.5 w-full cursor-pointer appearance-none rounded-full border border-black/10 accent-[#1A1A19]"
              style={{
                background: `linear-gradient(to right, ${hslToHex(hue, 0, light)}, ${hslToHex(hue, 100, light)})`,
              }}
              aria-label="Custom color saturation"
            />
          </div>

          {/* Lightness Slider */}
          <div className="space-y-1">
            <div className="flex items-center justify-between font-mono text-[10px] text-[#5E5C56]">
              <span>LIGHTNESS</span>
              <span>{light}%</span>
            </div>
            <input
              type="range"
              min={8}
              max={96}
              value={light}
              onChange={(e) => commitHsl(hue, sat, Number(e.target.value))}
              className="h-2.5 w-full cursor-pointer appearance-none rounded-full border border-black/10 accent-[#1A1A19]"
              style={{
                background: `linear-gradient(to right, ${hslToHex(hue, sat, 8)}, ${hslToHex(hue, sat, 50)}, ${hslToHex(hue, sat, 95)})`,
              }}
              aria-label="Custom color lightness"
            />
          </div>

          {/* Hex Input + Mute Action */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <label className="inline-flex items-center gap-2 rounded-lg border border-[#DFDDD5] bg-white px-2.5 py-1">
              <span
                className="h-4 w-4 shrink-0 rounded-md border border-black/15"
                style={{ backgroundColor: activeHex }}
              />
              <span className="font-mono text-[10px] uppercase text-[#8A8780]">HEX</span>
              <input
                type="text"
                value={hexDraft}
                maxLength={7}
                onChange={(e) => {
                  const val = e.target.value.toUpperCase();
                  setHexDraft(val);
                  const norm = normalizeHex(val);
                  if (norm) {
                    const parsed = hexToHsl(norm);
                    setHue(parsed.h);
                    setSat(parsed.s);
                    setLight(parsed.l);
                    onSelect(norm);
                  }
                }}
                onBlur={() => setHexDraft(activeHex)}
                className="w-[66px] bg-transparent font-mono text-xs font-medium text-[#1A1A19] focus:outline-none"
                aria-label="Custom hex color code"
              />
            </label>

            {(satLevel === 'neon' || satLevel === 'high-sat') && (
              <button
                type="button"
                onClick={() => {
                  const muted = muteHexForMenswear(activeHex);
                  const mHsl = hexToHsl(muted);
                  commitHsl(mHsl.h, mHsl.s, mHsl.l);
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#1A1A19] px-2.5 py-1 text-[11px] font-medium text-[#F5F4F0] transition hover:bg-[#333330]"
              >
                <Sparkles className="h-3 w-3" />
                <span>Mute for Menswear</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Live Fabric Shade Identifier Badge */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E2E0D8] bg-white px-3 py-2">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Tag className="h-3.5 w-3.5 shrink-0 text-[#7A7770]" />
          <span
            className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15"
            style={{ backgroundColor: nearestShade.shade.hex }}
          />
          <span className="text-[#5E5C56]">
            Nearest Shade:{' '}
            <strong className="font-semibold text-[#1A1A19]">
              {nearestShade.shade.name}
            </strong>{' '}
            ·{' '}
            <span className="font-medium text-[#3F3E39]">
              {nearestShade.familyLabel}
            </span>{' '}
            ·{' '}
            <span
              className={`inline-flex rounded-full border px-1.5 py-[0.5px] font-mono text-[9.5px] font-medium ${
                nearestShade.shade.undertone === 'warm'
                  ? 'border-[#E6CEB2] bg-[#FAF0E3] text-[#7D4B1A]'
                  : nearestShade.shade.undertone === 'cool'
                  ? 'border-[#C7D5E2] bg-[#EDF2F7] text-[#264663]'
                  : 'border-[#DCDAD1] bg-[#F1F0EB] text-[#55534D]'
              }`}
            >
              {nearestUndertoneLabel}
            </span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => onSelect(nearestShade.shade.id)}
          className="shrink-0 rounded-full border border-[#DCDAD1] bg-[#FAF9F6] px-2.5 py-0.5 text-[10.5px] font-medium text-[#1A1A19] transition hover:border-[#1A1A19] hover:bg-white"
        >
          Use Exact Shade
        </button>
      </div>

      {/* Save Custom Color to localStorage (pre-filled with nearest fashion shade name) */}
      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#EAE8E1] pt-3">
        <input
          type="text"
          value={saveName}
          maxLength={32}
          placeholder={`e.g. ${nearestShade.shade.name}`}
          onChange={(e) => {
            setSaveName(e.target.value);
            setHasCustomNameEdit(e.target.value.trim().length > 0);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              const finalName = saveName.trim() || nearestShade.shade.name;
              const saved = saveCustomColor(activeHex, finalName);
              if (saved) {
                onSelect(saved.hex);
                setHasCustomNameEdit(false);
                setJustSaved(true);
                window.setTimeout(() => setJustSaved(false), 1600);
              }
            }
          }}
          className="min-w-[160px] flex-1 rounded-lg border border-[#DFDDD5] bg-white px-2.5 py-1.5 text-xs text-[#1A1A19] placeholder:text-[#9A978E] focus:border-[#1A1A19] focus:outline-none"
          aria-label="Name for saved custom color"
        />
        <button
          type="button"
          onClick={() => {
            const finalName = saveName.trim() || nearestShade.shade.name;
            const saved = saveCustomColor(activeHex, finalName);
            if (saved) {
              onSelect(saved.hex);
              setHasCustomNameEdit(false);
              setJustSaved(true);
              window.setTimeout(() => setJustSaved(false), 1600);
            }
          }}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
            justSaved
              ? 'border-[#C9D8C5] bg-[#E9EFE7] text-[#28472D]'
              : 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0] hover:bg-[#333330]'
          }`}
        >
          {justSaved ? (
            <>
              <Check className="h-3.5 w-3.5" />
              <span>Saved</span>
            </>
          ) : (
            <>
              <BookmarkPlus className="h-3.5 w-3.5" />
              <span>Save Color</span>
            </>
          )}
        </button>
      </div>

      {/* Muted menswear swatch suggestions whenever a neon / loud tone is dialed in */}
      {mutedAlts.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#EAE8E1] pt-2.5">
          <span className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#7A7770]">
            Wearable alternatives:
          </span>
          {mutedAlts.map((alt) => (
            <button
              key={alt.id}
              type="button"
              onClick={() => onSelect(alt.id)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DFDDD5] bg-white px-2.5 py-1 text-[11px] font-medium text-[#1A1A19] transition hover:border-[#1A1A19]"
            >
              <span
                className="h-2.5 w-2.5 rounded-full border border-black/15"
                style={{ backgroundColor: alt.hex }}
              />
              <span>{alt.shortName}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  ClipboardPaste,
  ExternalLink,
  Link2,
  Pipette,
  Plus,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import {
  FabricType,
  GarmentFitType,
  GarmentPatternType,
  getColor,
} from '../data/colors';
import {
  BELT_STYLES,
  HAT_TYPES,
  NECKWEAR_PATTERNS,
  NECKWEAR_TYPES,
  NeckwearPatternType,
  getDefaultNeckwearPatternColor,
} from '../data/accessories';
import {
  CLOSET_SLOT_META,
  ClosetItem,
  ClosetSlot,
  sanitizeStoreUrl,
  suggestClosetNickname,
} from '../data/closet';
import { GARMENT_FABRICS, GARMENT_FITS } from '../data/fitsAndFabrics';
import {
  BASE_GARMENT_TYPES,
  BOTTOMS_GARMENT_TYPES,
  MID_GARMENT_TYPES,
  OUTER_GARMENT_TYPES,
  SHOES_GARMENT_TYPES,
} from '../data/garments';
import { GARMENT_PATTERNS, getDefaultPatternColor } from '../data/patterns';
import {
  ExtractedGarmentColor,
  analyzeUploadedImageFile,
  parseStoreProductUrl,
  samplePixelHexFromCanvas,
} from '../utils/pieceImporter';
import { ColorSwatchPicker } from './ColorSwatchPicker';

export interface ImportedPiecePayload {
  slot: ClosetSlot;
  garmentType: string;
  color: string;
  pattern?: GarmentPatternType | NeckwearPatternType;
  patternColor?: string;
  fit?: GarmentFitType;
  fabric?: FabricType;
  nickname: string;
  thumbnailDataUrl?: string;
  storeUrl?: string;
}

interface ImportPieceModalProps {
  initialTab?: 'photo' | 'url';
  initialSlot?: ClosetSlot;
  onSaveToCloset: (piece: ImportedPiecePayload) => void;
  onLoadInSandbox: (piece: ImportedPiecePayload, alsoSaveToCloset: boolean) => void;
  onClose: () => void;
}

function getTypeOptionsForSlot(slot: ClosetSlot): { id: string; label: string }[] {
  switch (slot) {
    case 'jacket':
      return OUTER_GARMENT_TYPES.filter((o) => o.id !== 'none').map((o) => ({
        id: o.id,
        label: o.label,
      }));
    case 'midLayer':
      return MID_GARMENT_TYPES.filter((m) => m.id !== 'none').map((m) => ({
        id: m.id,
        label: m.label,
      }));
    case 'top':
      return BASE_GARMENT_TYPES.map((b) => ({ id: b.id, label: b.label }));
    case 'bottoms':
      return BOTTOMS_GARMENT_TYPES.map((b) => ({ id: b.id, label: b.label }));
    case 'shoes':
      return SHOES_GARMENT_TYPES.map((s) => ({ id: s.id, label: s.label }));
    case 'belt':
      return BELT_STYLES.filter((b) => b.id !== 'none').map((b) => ({
        id: b.id,
        label: b.label,
      }));
    case 'neckwear':
      return NECKWEAR_TYPES.filter((n) => n.id !== 'none').map((n) => ({
        id: n.id,
        label: n.label,
      }));
    case 'headwear':
      return HAT_TYPES.filter((h) => h.id !== 'none').map((h) => ({
        id: h.id,
        label: h.label,
      }));
  }
}

export function ImportPieceModal({
  initialTab = 'photo',
  initialSlot = 'top',
  onSaveToCloset,
  onLoadInSandbox,
  onClose,
}: ImportPieceModalProps) {
  const [activeTab, setActiveTab] = useState<'photo' | 'url'>(initialTab);

  // Photo & Eyedropper state
  const [processingPhoto, setProcessingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [thumbnailDataUrl, setThumbnailDataUrl] = useState<string | undefined>(
    undefined
  );
  const [previewDisplayUrl, setPreviewDisplayUrl] = useState<string | null>(null);
  const [extractedColors, setExtractedColors] = useState<ExtractedGarmentColor[]>(
    []
  );
  const [eyedropperSample, setEyedropperSample] = useState<{
    nx: number;
    ny: number;
    result: ExtractedGarmentColor;
  } | null>(null);
  const [useExactSampledHex, setUseExactSampledHex] = useState(false);

  const sampleCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  // Store URL state
  const [storeUrlInput, setStoreUrlInput] = useState('');
  const [detectedHost, setDetectedHost] = useState<string | null>(null);
  const [detectedUrlTags, setDetectedUrlTags] = useState<string[]>([]);
  const [urlError, setUrlError] = useState<string | null>(null);

  // Confirm Details Form state
  const [slot, setSlot] = useState<ClosetSlot>(initialSlot);
  const [garmentType, setGarmentType] = useState<string>(
    () => getTypeOptionsForSlot(initialSlot)[0]?.id ?? 'oxford'
  );
  const [color, setColor] = useState<string>('navy');
  const [pattern, setPattern] = useState<string>('solid');
  const [fabric, setFabric] = useState<FabricType>('cotton');
  const [fit, setFit] = useState<GarmentFitType>('regular');
  const [nickname, setNickname] = useState<string>('');
  const [hasManualNickname, setHasManualNickname] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);

  const autoSuggestedName = useMemo(
    () => suggestClosetNickname(slot, garmentType, color),
    [slot, garmentType, color]
  );

  // Keep nickname smartly pre-filled unless user explicitly typed a custom name
  const displayNickname = hasManualNickname ? nickname : autoSuggestedName;

  const activeColorMeta = useMemo(() => getColor(color), [color]);
  const typeOptions = useMemo(() => getTypeOptionsForSlot(slot), [slot]);

  const slotSupportsFit =
    slot === 'jacket' ||
    slot === 'midLayer' ||
    slot === 'top' ||
    slot === 'bottoms';
  const slotSupportsPattern = slotSupportsFit || slot === 'neckwear';
  const slotSupportsFabric = slot !== 'neckwear' && slot !== 'headwear';
  const isDenimGarment =
    garmentType === 'jeans' ||
    garmentType === 'denim-shorts' ||
    garmentType === 'denim-jacket';

  const handleSlotChange = (nextSlot: ClosetSlot) => {
    setSlot(nextSlot);
    const opts = getTypeOptionsForSlot(nextSlot);
    setGarmentType(opts[0]?.id ?? 'oxford');
    setPattern('solid');
  };

  const handleImageBlob = useCallback(async (blob: Blob) => {
    setProcessingPhoto(true);
    setPhotoError(null);
    setEyedropperSample(null);
    setUseExactSampledHex(false);
    try {
      const result = await analyzeUploadedImageFile(blob);
      sampleCanvasRef.current = result.previewCanvas;
      setPreviewDisplayUrl(result.previewCanvas.toDataURL('image/jpeg', 0.85));
      setThumbnailDataUrl(result.thumbnailDataUrl);
      setExtractedColors(result.extractedColors);
      if (result.extractedColors.length > 0) {
        setColor(result.extractedColors[0].nearestShade.id);
      }
      setActiveTab('photo');
    } catch {
      setPhotoError(
        'Could not read that image. Try a JPG, PNG, or WebP photo or paste a screenshot.'
      );
    } finally {
      setProcessingPhoto(false);
    }
  }, []);

  // Keyboard Escape + Clipboard Image Paste (Ctrl+V / Cmd+V)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (item.type.startsWith('image/')) {
          const blob = item.getAsFile();
          if (blob) {
            e.preventDefault();
            void handleImageBlob(blob);
            return;
          }
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('paste', onPaste);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('paste', onPaste);
    };
  }, [handleImageBlob, onClose]);

  const handlePhotoClickEyedropper = (
    e: React.MouseEvent<HTMLImageElement>
  ) => {
    const canvas = sampleCanvasRef.current;
    if (!canvas) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    const sampled = samplePixelHexFromCanvas(canvas, nx, ny);
    if (!sampled) return;
    setEyedropperSample({ nx, ny, result: sampled });
    setColor(useExactSampledHex ? sampled.rawHex : sampled.nearestShade.id);
  };

  const handleAnalyzeUrl = (rawOverride?: string) => {
    const target = rawOverride ?? storeUrlInput;
    const parsed = parseStoreProductUrl(target);
    if (!parsed) {
      setUrlError(
        'Enter a valid product URL (e.g., https://www.jcrew.com/p/mens-olive-linen-oxford-shirt).'
      );
      setDetectedHost(null);
      setDetectedUrlTags([]);
      return;
    }
    setUrlError(null);
    setStoreUrlInput(parsed.sanitizedUrl);
    setDetectedHost(parsed.storeHost);
    setDetectedUrlTags(parsed.detectedTags);
    setSlot(parsed.slot);
    setGarmentType(parsed.garmentType);
    // Keep photo-extracted color if user already uploaded a photo and URL didn't explicitly contain a color
    setColor(parsed.colorId);
    setFabric(parsed.fabric);
    setPattern(parsed.pattern);
    setFit(parsed.fit);
    setHasManualNickname(false);
    setNickname(parsed.nickname);
  };

  const buildPayload = (): ImportedPiecePayload => {
    const patColor =
      pattern === 'solid'
        ? undefined
        : slot === 'neckwear'
        ? getDefaultNeckwearPatternColor(color)
        : getDefaultPatternColor(color, pattern as GarmentPatternType);

    return {
      slot,
      garmentType,
      color,
      pattern: slotSupportsPattern
        ? (pattern as GarmentPatternType | NeckwearPatternType)
        : undefined,
      patternColor: patColor,
      fit: slotSupportsFit ? fit : undefined,
      fabric: slotSupportsFabric ? fabric : undefined,
      nickname: displayNickname.trim() || autoSuggestedName,
      thumbnailDataUrl,
      storeUrl: sanitizeStoreUrl(storeUrlInput),
    };
  };

  const approxThumbKb = thumbnailDataUrl
    ? Math.max(1, Math.round((thumbnailDataUrl.length * 3) / 4 / 1024))
    : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1A19]/40 px-3 py-4 backdrop-blur-[2px] sm:px-4 sm:py-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="import-piece-dialog-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#D8D5CC] bg-white shadow-[0_22px_60px_rgba(26,26,25,0.22)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#ECEAE4] px-5 py-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.13em] text-[#7A7770]">
              Scan / Import Real-Life Garment
            </p>
            <h2
              id="import-piece-dialog-title"
              className="mt-0.5 font-serif text-2xl leading-tight text-[#1A1A19]"
            >
              Import Piece to Wardrobe or Sandbox
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close import modal"
            className="rounded-lg p-1.5 text-[#7A7770] transition hover:bg-[#ECEAE4] hover:text-[#1A1A19]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          {/* 2 Clean Source Tabs */}
          <div
            className="grid grid-cols-2 gap-1.5 rounded-xl border border-[#DCDAD1] bg-[#ECEAE4]/85 p-1"
            role="tablist"
            aria-label="Import source tabs"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'photo'}
              onClick={() => setActiveTab('photo')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition ${
                activeTab === 'photo'
                  ? 'border border-[#E2E0D8] bg-white text-[#1A1A19] shadow-[0_1px_2px_rgba(26,26,25,0.06)]'
                  : 'border border-transparent text-[#66645E] hover:text-[#1A1A19]'
              }`}
            >
              <Camera className="h-3.5 w-3.5" />
              <span>Upload / Take Photo</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'url'}
              onClick={() => setActiveTab('url')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition ${
                activeTab === 'url'
                  ? 'border border-[#E2E0D8] bg-white text-[#1A1A19] shadow-[0_1px_2px_rgba(26,26,25,0.06)]'
                  : 'border border-transparent text-[#66645E] hover:text-[#1A1A19]'
              }`}
            >
              <Link2 className="h-3.5 w-3.5" />
              <span>Store Link (URL)</span>
            </button>
          </div>

          {/* ==============================================================
              TAB 1: UPLOAD / TAKE PHOTO + CLIPBOARD PASTE + EYEDROPPER
             ============================================================== */}
          {activeTab === 'photo' && (
            <div className="space-y-3">
              {/* Hidden file & mobile environment camera inputs */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleImageBlob(file);
                  e.target.value = '';
                }}
              />
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleImageBlob(file);
                  e.target.value = '';
                }}
              />

              {!previewDisplayUrl ? (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    const file = e.dataTransfer.files?.[0];
                    if (file && file.type.startsWith('image/')) {
                      void handleImageBlob(file);
                    }
                  }}
                  className={`blueprint-grid flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-5 py-7 text-center transition ${
                    isDragging
                      ? 'border-[#1A1A19] bg-[#FAF9F6]'
                      : 'border-[#CFCBC0] bg-[#FAF9F6]/70'
                  }`}
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#DFDDD5] bg-white text-[#1A1A19] shadow-xs">
                    <Upload className="h-5 w-5" />
                  </div>
                  <p className="mt-3 text-sm font-semibold text-[#1A1A19]">
                    {processingPhoto
                      ? 'Extracting dominant garment tones…'
                      : 'Drop a clothing photo, take a picture, or paste a screenshot'}
                  </p>
                  <p className="mt-1 max-w-md text-xs text-[#66645E]">
                    Automatically samples the central garment area to identify the closest
                    fashion shade—plus click anywhere on the photo to eyedropper an exact
                    pixel.
                  </p>

                  <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#1A1A19] px-4 py-2 text-xs font-medium text-[#F5F4F0] transition hover:bg-[#333330]"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      <span>Upload Photo</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => cameraInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#1A1A19] bg-white px-4 py-2 text-xs font-medium text-[#1A1A19] transition hover:bg-[#1A1A19] hover:text-[#F5F4F0]"
                    >
                      <Camera className="h-3.5 w-3.5" />
                      <span>Take Photo</span>
                    </button>
                  </div>

                  <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#E2E0D8] bg-white px-3 py-1 font-mono text-[10px] text-[#66645E]">
                    <ClipboardPaste className="h-3 w-3" />
                    <span>Tip: Press Ctrl+V / ⌘V anywhere to paste a store screenshot</span>
                  </div>
                </div>
              ) : (
                <div className="space-y-3 rounded-2xl border border-[#E2E0D8] bg-[#FAF9F6] p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.09em] text-[#5E5C56]">
                      <Pipette className="h-3.5 w-3.5 text-[#1A1A19]" />
                      <span>Click anywhere on photo to sample exact pixel</span>
                    </span>
                    <div className="flex items-center gap-2">
                      {approxThumbKb !== null && (
                        <span className="font-mono text-[9.5px] text-[#8A8780]">
                          Thumb ~{approxThumbKb} KB
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="rounded-full border border-[#DCDAD1] bg-white px-2.5 py-1 text-[10.5px] font-medium text-[#464540] hover:border-[#1A1A19] hover:text-[#1A1A19]"
                      >
                        Replace
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPreviewDisplayUrl(null);
                          setThumbnailDataUrl(undefined);
                          setExtractedColors([]);
                          setEyedropperSample(null);
                          sampleCanvasRef.current = null;
                        }}
                        className="text-[10.5px] font-medium text-[#8A8780] hover:text-[#9B363E]"
                      >
                        Remove
                      </button>
                    </div>
                  </div>

                  {/* Interactive Eyedropper Photo Stage */}
                  <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
                    <div className="relative mx-auto inline-block shrink-0 overflow-hidden rounded-xl border border-[#DCDAD1] bg-white shadow-xs">
                      <img
                        src={previewDisplayUrl}
                        alt="Uploaded clothing piece — click to eyedropper sample color"
                        onClick={handlePhotoClickEyedropper}
                        className="block max-h-[210px] w-auto max-w-[240px] cursor-crosshair select-none object-contain"
                      />
                      {/* Eyedropper Reticle Marker */}
                      {eyedropperSample && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_2px_#1A1A19]"
                          style={{
                            left: `${eyedropperSample.nx * 100}%`,
                            top: `${eyedropperSample.ny * 100}%`,
                            width: 16,
                            height: 16,
                            backgroundColor: eyedropperSample.result.rawHex,
                          }}
                        />
                      )}
                    </div>

                    {/* Extracted Dominant Colors + Eyedropper Readout */}
                    <div className="w-full min-w-0 flex-1 space-y-3">
                      {extractedColors.length > 0 && (
                        <div>
                          <span className="block font-mono text-[9.5px] uppercase tracking-[0.1em] text-[#7A7770]">
                            Detected Dominant Shades (Central 40%)
                          </span>
                          <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                            {extractedColors.map((ext, idx) => {
                              const isPicked =
                                color === ext.nearestShade.id ||
                                color.toUpperCase() === ext.rawHex;
                              return (
                                <button
                                  key={`${ext.rawHex}-${idx}`}
                                  type="button"
                                  onClick={() => {
                                    setColor(
                                      useExactSampledHex
                                        ? ext.rawHex
                                        : ext.nearestShade.id
                                    );
                                  }}
                                  className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left transition ${
                                    isPicked
                                      ? 'border-[#1A1A19] bg-white ring-1 ring-[#1A1A19]'
                                      : 'border-[#E2E0D8] bg-white hover:border-[#9A968B]'
                                  }`}
                                >
                                  <span
                                    className="h-6 w-6 shrink-0 rounded-lg border border-black/15"
                                    style={{ backgroundColor: ext.rawHex }}
                                  />
                                  <div className="min-w-0 flex-1">
                                    <div className="truncate text-[11px] font-semibold text-[#1A1A19]">
                                      {ext.nearestShade.shortName}
                                    </div>
                                    <div className="font-mono text-[9px] text-[#7A7770]">
                                      {ext.rawHex} · {ext.sharePct}%
                                    </div>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {eyedropperSample && (
                        <div className="rounded-xl border border-[#DFDDD5] bg-white p-2.5 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#5E5C56]">
                              <Pipette className="h-3 w-3" />
                              <span>Eyedropper Sample</span>
                            </span>
                            <span className="font-mono text-[10px] text-[#7A7770]">
                              {eyedropperSample.result.rawHex}
                            </span>
                          </div>
                          <div className="mt-1.5 flex items-center gap-2">
                            <span
                              className="h-5 w-5 shrink-0 rounded-md border border-black/15"
                              style={{
                                backgroundColor: eyedropperSample.result.rawHex,
                              }}
                            />
                            <span className="text-[11.5px] text-[#1A1A19]">
                              Nearest Shade:{' '}
                              <strong className="font-semibold">
                                {eyedropperSample.result.nearestShade.name}
                              </strong>{' '}
                              · {eyedropperSample.result.familyLabel}
                            </span>
                          </div>
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setUseExactSampledHex(false);
                                setColor(eyedropperSample.result.nearestShade.id);
                              }}
                              className={`rounded-full border px-2.5 py-0.5 text-[10.5px] font-medium transition ${
                                !useExactSampledHex
                                  ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                                  : 'border-[#DCDAD1] bg-[#FAF9F6] text-[#464540]'
                              }`}
                            >
                              Use {eyedropperSample.result.nearestShade.shortName}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setUseExactSampledHex(true);
                                setColor(eyedropperSample.result.rawHex);
                              }}
                              className={`rounded-full border px-2.5 py-0.5 text-[10.5px] font-medium transition ${
                                useExactSampledHex
                                  ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                                  : 'border-[#DCDAD1] bg-[#FAF9F6] text-[#464540]'
                              }`}
                            >
                              Use Exact {eyedropperSample.result.rawHex}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {photoError && (
                <p className="rounded-lg border border-[#E4C3C6] bg-[#FCF7F7] px-3 py-2 text-xs text-[#7D2B32]">
                  {photoError}
                </p>
              )}
            </div>
          )}

          {/* ==============================================================
              TAB 2: STORE LINK (URL) KEYWORD PARSER
             ============================================================== */}
          {activeTab === 'url' && (
            <div className="space-y-3 rounded-2xl border border-[#E2E0D8] bg-[#FAF9F6] p-4">
              <div>
                <label
                  htmlFor="import-store-url"
                  className="block font-mono text-[10px] uppercase tracking-[0.11em] text-[#66645E]"
                >
                  Retailer Product URL
                </label>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  <input
                    id="import-store-url"
                    type="url"
                    value={storeUrlInput}
                    onChange={(e) => {
                      setStoreUrlInput(e.target.value);
                      setUrlError(null);
                    }}
                    onPaste={(e) => {
                      const pasted = e.clipboardData.getData('text');
                      if (pasted && (pasted.includes('.') || pasted.startsWith('http'))) {
                        window.setTimeout(() => handleAnalyzeUrl(pasted), 20);
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAnalyzeUrl();
                      }
                    }}
                    placeholder="https://www.jcrew.com/p/mens/olive-linen-oxford-shirt..."
                    className="min-w-[200px] flex-1 rounded-xl border border-[#D8D5CC] bg-white px-3 py-2 text-xs text-[#1A1A19] placeholder:text-[#9A968D] focus:border-[#1A1A19] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleAnalyzeUrl()}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#1A1A19] px-4 py-2 text-xs font-medium text-[#F5F4F0] transition hover:bg-[#333330]"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Analyze Link</span>
                  </button>
                </div>
                <p className="mt-1.5 text-[11px] text-[#66645E]">
                  Parses the URL slug for garment keywords (e.g., <em>oxford</em>,{' '}
                  <em>chino</em>, <em>blazer</em>, <em>indigo</em>, <em>olive</em>,{' '}
                  <em>linen</em>, <em>plaid</em>) and saves a clickable &ldquo;View in
                  Store&rdquo; link on your piece.
                </p>
              </div>

              {urlError && (
                <p className="rounded-lg border border-[#E4C3C6] bg-[#FCF7F7] px-3 py-2 text-xs text-[#7D2B32]">
                  {urlError}
                </p>
              )}

              {detectedHost && (
                <div className="rounded-xl border border-[#C9D8C5] bg-[#F3F8F2] p-3 text-xs text-[#28472D]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <Check className="h-3.5 w-3.5" />
                      <span>Parsed product from {detectedHost}</span>
                    </span>
                    <a
                      href={sanitizeStoreUrl(storeUrlInput)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-medium underline underline-offset-2"
                    >
                      <span>View in Store</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                  {detectedUrlTags.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {detectedUrlTags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-[#C9D8C5] bg-white px-2.5 py-0.5 font-mono text-[10px] text-[#28472D]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ==============================================================
              COMPACT PRE-FILLED CONFIRM DETAILS FORM
             ============================================================== */}
          <div className="space-y-3.5 rounded-2xl border border-[#E2E0D8] bg-white p-4">
            <div className="flex items-center justify-between gap-2 border-b border-[#ECEAE4] pb-2.5">
              <span className="font-mono text-[10px] uppercase tracking-[0.11em] text-[#7A7770]">
                Confirm Piece Details
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1A1A19]">
                <span
                  className="h-3.5 w-3.5 rounded-full border border-black/15"
                  style={{ backgroundColor: activeColorMeta.hex }}
                />
                <span>{activeColorMeta.name}</span>
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {/* Nickname */}
              <div className="sm:col-span-2">
                <label
                  htmlFor="import-nickname"
                  className="block font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]"
                >
                  Nickname
                </label>
                <input
                  id="import-nickname"
                  type="text"
                  maxLength={48}
                  value={displayNickname}
                  onChange={(e) => {
                    setNickname(e.target.value);
                    setHasManualNickname(e.target.value.trim().length > 0);
                  }}
                  placeholder={`e.g. ${autoSuggestedName}`}
                  className="mt-1 w-full rounded-xl border border-[#D8D5CC] bg-[#FAF9F6] px-3 py-2 text-xs font-medium text-[#1A1A19] focus:border-[#1A1A19] focus:bg-white focus:outline-none"
                />
              </div>

              {/* Slot */}
              <div>
                <label
                  htmlFor="import-slot"
                  className="block font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]"
                >
                  Garment Slot
                </label>
                <select
                  id="import-slot"
                  value={slot}
                  onChange={(e) => handleSlotChange(e.target.value as ClosetSlot)}
                  className="mt-1 w-full rounded-xl border border-[#D8D5CC] bg-[#FAF9F6] px-3 py-2 text-xs font-medium text-[#1A1A19] focus:border-[#1A1A19] focus:bg-white focus:outline-none"
                >
                  {CLOSET_SLOT_META.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Garment Type */}
              <div>
                <label
                  htmlFor="import-type"
                  className="block font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]"
                >
                  Garment Type
                </label>
                <select
                  id="import-type"
                  value={garmentType}
                  onChange={(e) => setGarmentType(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#D8D5CC] bg-[#FAF9F6] px-3 py-2 text-xs font-medium text-[#1A1A19] focus:border-[#1A1A19] focus:bg-white focus:outline-none"
                >
                  {typeOptions.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Pattern */}
              {slotSupportsPattern && (
                <div>
                  <label
                    htmlFor="import-pattern"
                    className="block font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]"
                  >
                    Pattern
                  </label>
                  <select
                    id="import-pattern"
                    value={pattern}
                    onChange={(e) => setPattern(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#D8D5CC] bg-[#FAF9F6] px-3 py-2 text-xs font-medium text-[#1A1A19] focus:border-[#1A1A19] focus:bg-white focus:outline-none"
                  >
                    {(slot === 'neckwear' ? NECKWEAR_PATTERNS : GARMENT_PATTERNS).map(
                      (p) => (
                        <option key={p.id} value={p.id}>
                          {p.label}
                        </option>
                      )
                    )}
                  </select>
                </div>
              )}

              {/* Fabric */}
              {slotSupportsFabric && (
                <div>
                  <label
                    htmlFor="import-fabric"
                    className="block font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]"
                  >
                    Fabric / Texture
                  </label>
                  <select
                    id="import-fabric"
                    value={fabric}
                    onChange={(e) => setFabric(e.target.value as FabricType)}
                    className="mt-1 w-full rounded-xl border border-[#D8D5CC] bg-[#FAF9F6] px-3 py-2 text-xs font-medium text-[#1A1A19] focus:border-[#1A1A19] focus:bg-white focus:outline-none"
                  >
                    {GARMENT_FABRICS.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Fit */}
              {slotSupportsFit && (
                <div>
                  <span className="block font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
                    Fit
                  </span>
                  <div className="mt-1 flex gap-1.5">
                    {GARMENT_FITS.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setFit(f.id)}
                        className={`flex-1 rounded-lg border px-2 py-1.5 text-xs font-medium transition ${
                          fit === f.id
                            ? 'border-[#1A1A19] bg-[#1A1A19] text-[#F5F4F0]'
                            : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#57554F] hover:border-[#BDB9AE]'
                        }`}
                      >
                        {f.shortLabel}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Optional Store URL (editable even when importing from photo) */}
              <div className={slotSupportsFit ? '' : 'sm:col-span-2'}>
                <label
                  htmlFor="import-optional-url"
                  className="block font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]"
                >
                  Store Link <span className="text-[#9A968D]">(Optional)</span>
                </label>
                <input
                  id="import-optional-url"
                  type="url"
                  value={storeUrlInput}
                  onChange={(e) => setStoreUrlInput(e.target.value)}
                  placeholder="https://store.com/product..."
                  className="mt-1 w-full rounded-xl border border-[#D8D5CC] bg-[#FAF9F6] px-3 py-2 text-xs text-[#1A1A19] placeholder:text-[#9A968D] focus:border-[#1A1A19] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {/* Expandable Full Color Swatch Override */}
            <div className="border-t border-[#ECEAE4] pt-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs">
                  <span
                    className="h-5 w-5 shrink-0 rounded-md border border-black/15"
                    style={{ backgroundColor: activeColorMeta.hex }}
                  />
                  <span className="font-medium text-[#1A1A19]">
                    {activeColorMeta.name}
                  </span>
                  <span className="font-mono text-[10px] text-[#8A8780]">
                    {activeColorMeta.hex} · {activeColorMeta.undertone}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowColorPicker((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-full border border-[#DCDAD1] bg-[#FAF9F6] px-2.5 py-1 text-[11px] font-medium text-[#1A1A19] transition hover:border-[#1A1A19]"
                >
                  <span>{showColorPicker ? 'Hide Palette' : 'Fine-Tune Color'}</span>
                  {showColorPicker ? (
                    <ChevronUp className="h-3 w-3" />
                  ) : (
                    <ChevronDown className="h-3 w-3" />
                  )}
                </button>
              </div>

              {showColorPicker && (
                <div className="mt-3">
                  <ColorSwatchPicker
                    selectedColorId={color}
                    onSelect={(cid) => {
                      setColor(cid);
                      setUseExactSampledHex(cid.startsWith('#'));
                    }}
                    isDenimGarment={isDenimGarment}
                    compact
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sticky Modal Footer: Add to My Closet, Load in Sandbox, or Save & Load Both */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#ECEAE4] bg-[#FAF9F6] px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-[#DCDAD1] bg-white px-3.5 py-2 text-xs font-medium text-[#5E5C56] transition hover:border-[#1A1A19] hover:text-[#1A1A19]"
          >
            Cancel
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onSaveToCloset(buildPayload())}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#1A1A19] bg-white px-3.5 py-2 text-xs font-medium text-[#1A1A19] transition hover:bg-[#1A1A19] hover:text-[#F5F4F0]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add to My Closet</span>
            </button>

            <button
              type="button"
              onClick={() => onLoadInSandbox(buildPayload(), false)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D8D5CC] bg-white px-3.5 py-2 text-xs font-medium text-[#1A1A19] transition hover:border-[#1A1A19]"
            >
              <span>Load in Sandbox</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => onLoadInSandbox(buildPayload(), true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1A1A19] px-4 py-2 text-xs font-medium text-[#F5F4F0] transition hover:bg-[#333330]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Save &amp; Load in Sandbox</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Helper to turn an ImportedPiecePayload into a temporary ClosetItem for immediate Sandbox loading */
export function importedPayloadToClosetItem(
  payload: ImportedPiecePayload
): ClosetItem {
  return {
    id: `temp-import-${Date.now()}`,
    slot: payload.slot,
    garmentType: payload.garmentType,
    color: payload.color,
    pattern: payload.pattern,
    patternColor: payload.patternColor,
    fit: payload.fit,
    fabric: payload.fabric,
    nickname: payload.nickname,
    thumbnailDataUrl: payload.thumbnailDataUrl,
    storeUrl: payload.storeUrl,
    createdAt: Date.now(),
  };
}

import {
  OutfitState,
  getColor,
  getDefaultBeltColor,
  getDefaultMidColor,
  getSlotFabric,
  getSlotPattern,
  resolveGarmentTypes,
  resolveOutfitFits,
  resolveTrouserBreak,
} from '../data/colors';
import {
  getEyewearFrameMeta,
  getEyewearLensTintMeta,
  getEyewearStyleMeta,
  getHatMeta,
  getMetalMeta,
  getNeckwearMeta,
  getSockPatternMeta,
  getSockStyleMeta,
  resolveAccessories,
} from '../data/accessories';
import {
  getBaseMeta,
  getBottomsMeta,
  getMidMeta,
  getOuterMeta,
  getShoesMeta,
  isShortsType,
} from '../data/garments';
import {
  getFabricMeta,
  getFitMeta,
  getTrouserBreakMeta,
} from '../data/fitsAndFabrics';
import { getPatternMeta } from '../data/patterns';
import { MannequinConfig, getSkinToneMeta } from '../data/mannequin';
import { getBodyShapeMeta } from '../data/personalProfile';
import { MatchAnalysis, VerdictTone } from '../engine/matchAnalyzer';

function verdictPalette(tone: VerdictTone) {
  switch (tone) {
    case 'great':
      return { bg: '#E9EFE7', border: '#C9D8C5', text: '#28472D', bar: '#3D6143' };
    case 'good':
      return { bg: '#EDF1F4', border: '#CBD7E1', text: '#284257', bar: '#466882' };
    case 'caution':
      return { bg: '#F8EFE2', border: '#E7D0B1', text: '#7A4D1D', bar: '#B97A32' };
    case 'clash':
      return { bg: '#F6E8E8', border: '#E4C3C6', text: '#7D2B32', bar: '#A63F46' };
  }
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 3
): number {
  const words = text.split(/\s+/);
  let line = '';
  let currentY = y;
  let lineCount = 0;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      lineCount++;
      if (lineCount >= maxLines) {
        ctx.fillText(`${line.slice(0, Math.max(0, line.length - 1))}…`, x, currentY);
        return currentY + lineHeight;
      }
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

function serializeSilhouetteSvg(svgEl: SVGSVGElement): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const clone = svgEl.cloneNode(true) as SVGSVGElement;
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    const vb = clone.getAttribute('viewBox') ?? '0 0 280 432';
    const parts = vb.split(/\s+/).map(Number);
    const vbW = parts[2] || 280;
    const vbH = parts[3] || 432;
    clone.setAttribute('width', String(vbW * 2));
    clone.setAttribute('height', String(vbH * 2));

    // Inline basic SVG text styles so Tailwind classes render crisply in standalone SVG image
    const styleEl = document.createElementNS('http://www.w3.org/2000/svg', 'style');
    styleEl.textContent = `
      text { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; fill: #5E5C56; }
    `;
    clone.insertBefore(styleEl, clone.firstChild);

    const xml = new XMLSerializer().serializeToString(clone);
    const encoded = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;

    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = encoded;
  });
}

export async function exportOutfitFitCardPng(
  svgEl: SVGSVGElement,
  outfit: OutfitState,
  analysis: MatchAnalysis,
  title?: string,
  mannequin?: MannequinConfig
): Promise<void> {
  const W = 1280;
  const H = 860;
  const dpr = 2;

  const canvas = document.createElement('canvas');
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');
  ctx.scale(dpr, dpr);

  // 1. Neutral Off-White Editorial Canvas Background
  ctx.fillStyle = '#F5F4F0';
  ctx.fillRect(0, 0, W, H);

  // Outer blueprint border frame
  drawRoundedRect(ctx, 24, 24, W - 48, H - 48, 22);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#DCDAD1';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // 2. Top Editorial Header (Men's Style Blueprint / BAP Fashion)
  ctx.fillStyle = '#1A1A19';
  drawRoundedRect(ctx, 56, 48, 42, 42, 10);
  ctx.fill();
  ctx.strokeStyle = '#F5F4F0';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(65, 57, 24, 24);
  ctx.fillStyle = '#F5F4F0';
  ctx.font = '600 11px ui-monospace, Menlo, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('MSB', 77, 73);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#1A1A19';
  ctx.font = '600 28px Georgia, "Times New Roman", serif';
  ctx.fillText("Men's Style Blueprint", 112, 68);

  ctx.fillStyle = '#75726B';
  ctx.font = '500 11px ui-monospace, Menlo, monospace';
  ctx.fillText(
    'BAP FASHION  //  COLOR, LAYERING, FITS & TEXTURE SPEC CARD',
    112,
    88
  );

  // Right header tag
  ctx.textAlign = 'right';
  ctx.fillStyle = '#7A7770';
  ctx.font = '500 11px ui-monospace, Menlo, monospace';
  ctx.fillText('FASHION.BLAKEPEMBER.NET', W - 56, 66);
  if (title) {
    ctx.fillStyle = '#1A1A19';
    ctx.font = '600 13px system-ui, -apple-system, sans-serif';
    ctx.fillText(title.slice(0, 42), W - 56, 86);
  }
  ctx.textAlign = 'left';

  // Header divider
  ctx.strokeStyle = '#ECEAE4';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(56, 108);
  ctx.lineTo(W - 56, 108);
  ctx.stroke();

  // 3. Left Blueprint Showcase Box containing Live SVG Silhouette
  const boxX = 56;
  const boxY = 132;
  const boxW = 470;
  const boxH = 664;

  drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 16);
  ctx.fillStyle = '#FAF9F6';
  ctx.fill();
  ctx.strokeStyle = '#DFDDD5';
  ctx.lineWidth = 1.25;
  ctx.stroke();

  // Subtle blueprint grid lines inside showcase box
  ctx.save();
  drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 16);
  ctx.clip();
  ctx.strokeStyle = 'rgba(26, 26, 25, 0.045)';
  ctx.lineWidth = 1;
  for (let gx = boxX + 24; gx < boxX + boxW; gx += 24) {
    ctx.beginPath();
    ctx.moveTo(gx, boxY);
    ctx.lineTo(gx, boxY + boxH);
    ctx.stroke();
  }
  for (let gy = boxY + 24; gy < boxY + boxH; gy += 24) {
    ctx.beginPath();
    ctx.moveTo(boxX, gy);
    ctx.lineTo(boxX + boxW, gy);
    ctx.stroke();
  }
  ctx.restore();

  // Draw live serialized SVG cleanly scaled inside box
  const svgImg = await serializeSilhouetteSvg(svgEl);
  const padX = 28;
  const padTop = 26;
  const padBottom = 64;
  const availW = boxW - padX * 2;
  const availH = boxH - padTop - padBottom;
  const aspect = svgImg.width / svgImg.height;
  let drawW = availW;
  let drawH = drawW / aspect;
  if (drawH > availH) {
    drawH = availH;
    drawW = drawH * aspect;
  }
  const drawX = boxX + (boxW - drawW) / 2;
  const drawY = boxY + padTop + (availH - drawH) / 2;
  ctx.drawImage(svgImg, drawX, drawY, drawW, drawH);

  // Fit proportions (+ optional Mannequin skin tone & body shape) footer pill inside left box
  const fits = resolveOutfitFits(outfit);
  const typesForFooter = resolveGarmentTypes(outfit);
  const breakSuffix = !isShortsType(typesForFooter.bottomsType)
    ? ` · ${getTrouserBreakMeta(resolveTrouserBreak(outfit)).shortLabel.toUpperCase()}`
    : '';
  const mannequinSuffix = mannequin?.enabled
    ? `  •  ${getSkinToneMeta(mannequin.skinTone).shortLabel.toUpperCase()} / ${getBodyShapeMeta(
        mannequin.bodyShape
      ).shortLabel.toUpperCase()}`
    : '';
  const fitText = `TOP: ${getFitMeta(fits.top).shortLabel.toUpperCase()}  •  BOT: ${getFitMeta(
    fits.bottoms
  ).shortLabel.toUpperCase()}${breakSuffix}${mannequinSuffix}`;
  drawRoundedRect(ctx, boxX + 18, boxY + boxH - 46, boxW - 36, 28, 14);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#DFDDD5';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = '#57554F';
  ctx.font = '600 9.5px ui-monospace, Menlo, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(fitText, boxX + boxW / 2, boxY + boxH - 28.5);
  ctx.textAlign = 'left';

  // 4. Right Editorial Spec Column
  const colX = 558;
  const colW = W - colX - 56;
  let curY = 132;

  // Match Analyzer Verdict Card
  const vp = verdictPalette(analysis.verdictTone);
  drawRoundedRect(ctx, colX, curY, colW, 152, 16);
  ctx.fillStyle = '#FAF9F6';
  ctx.fill();
  ctx.strokeStyle = '#E2E0D8';
  ctx.lineWidth = 1.25;
  ctx.stroke();

  ctx.fillStyle = '#7A7770';
  ctx.font = '600 10.5px ui-monospace, Menlo, monospace';
  ctx.fillText('MATCH ANALYZER VERDICT', colX + 22, curY + 26);

  // Verdict badge pill
  ctx.font = '600 13px system-ui, -apple-system, sans-serif';
  const badgeText = analysis.verdict;
  const badgeW = ctx.measureText(badgeText).width + 26;
  drawRoundedRect(ctx, colX + 22, curY + 38, badgeW, 28, 14);
  ctx.fillStyle = vp.bg;
  ctx.fill();
  ctx.strokeStyle = vp.border;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = vp.text;
  ctx.fillText(badgeText, colX + 35, curY + 57);

  // Harmony pill next to verdict
  const harmText = analysis.harmonyType.toUpperCase();
  ctx.font = '500 10.5px ui-monospace, Menlo, monospace';
  const harmW = ctx.measureText(harmText).width + 20;
  drawRoundedRect(ctx, colX + 30 + badgeW, curY + 41, harmW, 22, 11);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#DFDDD5';
  ctx.stroke();
  ctx.fillStyle = '#57554F';
  ctx.fillText(harmText, colX + 40 + badgeW, curY + 55.5);

  // Big editorial score on right
  ctx.textAlign = 'right';
  ctx.fillStyle = vp.text;
  ctx.font = '700 44px Georgia, "Times New Roman", serif';
  ctx.fillText(String(analysis.score), colX + colW - 22, curY + 66);
  ctx.fillStyle = '#8A8780';
  ctx.font = '500 10.5px ui-monospace, Menlo, monospace';
  ctx.fillText('/ 100', colX + colW - 22, curY + 83);
  ctx.textAlign = 'left';

  // Score bar
  drawRoundedRect(ctx, colX + 22, curY + 78, colW - 118, 6, 3);
  ctx.fillStyle = '#E6E4DD';
  ctx.fill();
  drawRoundedRect(
    ctx,
    colX + 22,
    curY + 78,
    Math.max(12, ((colW - 118) * analysis.score) / 100),
    6,
    3
  );
  ctx.fillStyle = vp.bar;
  ctx.fill();

  // Summary line
  ctx.fillStyle = '#464540';
  ctx.font = '400 13px system-ui, -apple-system, sans-serif';
  wrapText(ctx, analysis.summary, colX + 22, curY + 106, colW - 44, 19, 2);

  curY += 172;

  // Color Swatches with Names & Hex Codes
  const types = resolveGarmentTypes(outfit);
  const acc = resolveAccessories(outfit);
  const swatchItems: { role: string; name: string; hex: string }[] = [];
  if (types.outerType !== 'none') {
    const c = getColor(outfit.jacket);
    swatchItems.push({ role: 'OUTER', name: c.shortName, hex: c.hex });
  }
  if (types.midType !== 'none') {
    const c = getColor(outfit.midLayer ?? getDefaultMidColor(outfit));
    swatchItems.push({ role: 'MID', name: c.shortName, hex: c.hex });
  }
  {
    const c = getColor(outfit.top);
    swatchItems.push({ role: 'TOP', name: c.shortName, hex: c.hex });
  }
  {
    const c = getColor(outfit.bottoms);
    swatchItems.push({ role: 'BOTTOMS', name: c.shortName, hex: c.hex });
  }
  {
    const c = getColor(outfit.shoes);
    swatchItems.push({ role: 'SHOES', name: c.shortName, hex: c.hex });
  }
  if (acc.neckwear.type !== 'none') {
    const c = getColor(acc.neckwear.color);
    swatchItems.push({ role: 'NECK', name: c.shortName, hex: c.hex });
  } else if (acc.beltStyle !== 'none') {
    const c = getColor(outfit.belt ?? getDefaultBeltColor(outfit));
    swatchItems.push({ role: 'BELT', name: c.shortName, hex: c.hex });
  }

  ctx.fillStyle = '#7A7770';
  ctx.font = '600 10.5px ui-monospace, Menlo, monospace';
  ctx.fillText('COLOR PALETTE & HEX CODES', colX, curY + 12);
  curY += 24;

  const shownSwatches = swatchItems.slice(0, 6);
  const gap = 10;
  const swW = (colW - gap * (shownSwatches.length - 1)) / shownSwatches.length;

  shownSwatches.forEach((sw, i) => {
    const sx = colX + i * (swW + gap);
    drawRoundedRect(ctx, sx, curY, swW, 88, 12);
    ctx.fillStyle = '#FAF9F6';
    ctx.fill();
    ctx.strokeStyle = '#E6E4DD';
    ctx.lineWidth = 1;
    ctx.stroke();

    drawRoundedRect(ctx, sx + 8, curY + 8, swW - 16, 36, 7);
    ctx.fillStyle = sw.hex;
    ctx.fill();
    ctx.strokeStyle = 'rgba(26,26,25,0.14)';
    ctx.stroke();

    ctx.fillStyle = '#1A1A19';
    ctx.font = '600 11.5px system-ui, -apple-system, sans-serif';
    ctx.fillText(sw.name.slice(0, 12), sx + 9, curY + 61);

    ctx.fillStyle = '#7A7770';
    ctx.font = '500 9.5px ui-monospace, Menlo, monospace';
    ctx.fillText(sw.hex.toUpperCase(), sx + 9, curY + 76);
  });

  curY += 110;

  // Garment, Texture & Accessory Spec Breakdown
  ctx.fillStyle = '#7A7770';
  ctx.font = '600 10.5px ui-monospace, Menlo, monospace';
  ctx.fillText('GARMENT, FIT & FABRIC BREAKDOWN', colX, curY + 10);
  curY += 22;

  const specRows: { label: string; value: string; hex: string }[] = [];
  if (types.outerType !== 'none') {
    const pat = getSlotPattern(outfit, 'jacket');
    const c = getColor(outfit.jacket);
    specRows.push({
      label: 'Outer',
      hex: c.hex,
      value: `${c.shortName} ${getOuterMeta(types.outerType).label} · ${getFabricMeta(
        getSlotFabric(outfit, 'jacket')
      ).shortLabel}${pat.type !== 'solid' ? ` · ${getPatternMeta(pat.type).shortLabel}` : ''}`,
    });
  }
  if (types.midType !== 'none') {
    const pat = getSlotPattern(outfit, 'midLayer');
    const c = getColor(outfit.midLayer ?? getDefaultMidColor(outfit));
    specRows.push({
      label: 'Mid Layer',
      hex: c.hex,
      value: `${c.shortName} ${getMidMeta(types.midType).label} · ${getFabricMeta(
        getSlotFabric(outfit, 'midLayer')
      ).shortLabel}${pat.type !== 'solid' ? ` · ${getPatternMeta(pat.type).shortLabel}` : ''}`,
    });
  }
  {
    const pat = getSlotPattern(outfit, 'top');
    const c = getColor(outfit.top);
    specRows.push({
      label: 'Base Top',
      hex: c.hex,
      value: `${c.shortName} ${getBaseMeta(types.baseType).label} (${getFitMeta(
        fits.top
      ).shortLabel}) · ${getFabricMeta(getSlotFabric(outfit, 'top')).shortLabel}${
        pat.type !== 'solid' ? ` · ${getPatternMeta(pat.type).shortLabel}` : ''
      }`,
    });
  }
  {
    const pat = getSlotPattern(outfit, 'bottoms');
    const c = getColor(outfit.bottoms);
    const breakLabel = !isShortsType(types.bottomsType)
      ? ` · ${getTrouserBreakMeta(resolveTrouserBreak(outfit)).shortLabel}`
      : '';
    specRows.push({
      label: 'Bottoms',
      hex: c.hex,
      value: `${c.shortName} ${getBottomsMeta(types.bottomsType).label} (${getFitMeta(
        fits.bottoms
      ).shortLabel}${breakLabel}) · ${getFabricMeta(getSlotFabric(outfit, 'bottoms')).shortLabel}${
        pat.type !== 'solid' ? ` · ${getPatternMeta(pat.type).shortLabel}` : ''
      }`,
    });
  }
  {
    const c = getColor(outfit.shoes);
    specRows.push({
      label: 'Footwear',
      hex: c.hex,
      value: `${c.shortName} ${getShoesMeta(types.shoesType).label} · ${getFabricMeta(
        getSlotFabric(outfit, 'shoes')
      ).shortLabel}`,
    });
  }

  const accParts: string[] = [];
  if (acc.neckwear.type !== 'none') {
    accParts.push(
      `${getColor(acc.neckwear.color).shortName} ${getNeckwearMeta(acc.neckwear.type).shortLabel}`
    );
  }
  if (acc.beltStyle !== 'none') {
    accParts.push(
      `${getColor(outfit.belt ?? getDefaultBeltColor(outfit)).shortName} Belt (${
        getMetalMeta(acc.beltMetal).shortLabel
      })`
    );
  }
  if (acc.watch.type !== 'none') {
    accParts.push(`${getMetalMeta(acc.watch.metal).shortLabel} Watch`);
  }
  if (acc.headwear.type !== 'none') {
    accParts.push(
      `${getColor(acc.headwear.color).shortName} ${getHatMeta(acc.headwear.type).shortLabel}`
    );
  }
  if (acc.eyewear.style !== 'none') {
    const tintLabel =
      acc.eyewear.lensMode === 'sunglasses'
        ? `${getEyewearLensTintMeta(acc.eyewear.lensTint).shortLabel}${
            acc.eyewear.polarized ? ' Polarized' : ''
          } Sunglasses`
        : 'Optical';
    accParts.push(
      `${getEyewearFrameMeta(acc.eyewear.frameFinish).shortLabel} ${
        getEyewearStyleMeta(acc.eyewear.style).shortLabel
      } ${tintLabel}`
    );
  }
  if (acc.socks.style !== 'no-show') {
    const sockPat =
      acc.socks.pattern !== 'solid'
        ? `${getSockPatternMeta(acc.socks.pattern).shortLabel} `
        : '';
    accParts.push(
      `${getColor(acc.socks.color).shortName} ${sockPat}${
        getSockStyleMeta(acc.socks.style).shortLabel
      } Socks`
    );
  }
  if (accParts.length > 0) {
    specRows.push({
      label: 'Details',
      hex: '#1A1A19',
      value: accParts.join('  ·  '),
    });
  }

  specRows.slice(0, 6).forEach((row) => {
    drawRoundedRect(ctx, colX, curY, colW, 38, 10);
    ctx.fillStyle = '#FAF9F6';
    ctx.fill();
    ctx.strokeStyle = '#ECEAE4';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(colX + 18, curY + 19, 6.5, 0, Math.PI * 2);
    ctx.fillStyle = row.hex;
    ctx.fill();
    ctx.strokeStyle = 'rgba(26,26,25,0.18)';
    ctx.stroke();

    ctx.fillStyle = '#7A7770';
    ctx.font = '600 10px ui-monospace, Menlo, monospace';
    ctx.fillText(row.label.toUpperCase(), colX + 34, curY + 23);

    ctx.fillStyle = '#1A1A19';
    ctx.font = '500 12.5px system-ui, -apple-system, sans-serif';
    ctx.fillText(row.value.slice(0, 68), colX + 116, curY + 23);

    curY += 44;
  });

  // Personal Fit Footer Note (if enabled)
  if (analysis.personalFit && curY < H - 92) {
    curY += 6;
    drawRoundedRect(ctx, colX, curY, colW, 66, 12);
    ctx.fillStyle = '#F3F8F2';
    ctx.fill();
    ctx.strokeStyle = '#C9D8C5';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = '#28472D';
    ctx.font = '600 10.5px ui-monospace, Menlo, monospace';
    ctx.fillText(`PERSONAL FIT  //  ${analysis.personalFit.headline.toUpperCase()}`, colX + 16, curY + 22);

    ctx.fillStyle = '#2F4D34';
    ctx.font = '400 11.5px system-ui, -apple-system, sans-serif';
    wrapText(ctx, analysis.personalFit.contrastNote, colX + 16, curY + 40, colW - 32, 16, 2);
  }

  // Export & trigger PNG download
  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  const slug = (title || 'fit-card')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  link.download = `mens-style-blueprint-${slug || 'fit'}.png`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

import * as THREE from 'three';
import { CollectedStamp, Destination, UserProfile } from '../types/paskal';
import { formatIndonesianDate, formatShortStampDate } from './stampHelpers';

function seededRand(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Generates procedural deep ink-navy / blue-black leather cover albedo & bump textures
 * strictly harmonized with the 4-color passport palette.
 */
export function createLeatherCoverTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const w = 1024;
  const h = 1400;
  const scale = 1.5;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = Math.round(w * scale);
  colorCanvas.height = Math.round(h * scale);
  const ctx = colorCanvas.getContext('2d')!;
  ctx.scale(scale, scale);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = Math.round(w * scale);
  bumpCanvas.height = Math.round(h * scale);
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.scale(scale, scale);

  // Deep ink-navy to blue-black leather base
  const baseGrad = ctx.createRadialGradient(w * 0.45, h * 0.4, 80, w * 0.5, h * 0.5, w * 0.85);
  baseGrad.addColorStop(0, '#1E324F');
  baseGrad.addColorStop(0.68, '#142339');
  baseGrad.addColorStop(1, '#0F1A2A');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, w, h);

  // Organic pebble grain
  const rand = seededRand(4091);
  for (let i = 0; i < 11000; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 1 + rand() * 3.2;
    const light = rand() > 0.5;
    ctx.fillStyle = light ? 'rgba(244, 236, 220, 0.035)' : 'rgba(8, 14, 24, 0.16)';
    ctx.beginPath();
    ctx.ellipse(x, y, r * 1.2, r * 0.85, rand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();

    bCtx.fillStyle = light ? 'rgba(215, 215, 215, 0.16)' : 'rgba(45, 45, 45, 0.16)';
    bCtx.beginPath();
    bCtx.ellipse(x, y, r * 1.1, r * 0.85, 0, 0, Math.PI * 2);
    bCtx.fill();
  }

  // Spine crease & worn edge highlight
  const spineGrad = ctx.createLinearGradient(0, 0, 74, 0);
  spineGrad.addColorStop(0, 'rgba(6, 10, 18, 0.65)');
  spineGrad.addColorStop(0.45, 'rgba(244, 236, 220, 0.08)');
  spineGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = spineGrad;
  ctx.fillRect(0, 0, 74, h);

  // Warm parchment-cream blind/foil border & typography
  const foilCream = '#EADEC7';
  const foilShadow = 'rgba(6, 10, 18, 0.72)';

  ctx.strokeStyle = 'rgba(6, 10, 18, 0.55)';
  ctx.lineWidth = 6;
  ctx.strokeRect(72, 72, w - 144, h - 144);

  ctx.strokeStyle = foilCream;
  ctx.lineWidth = 3.5;
  ctx.strokeRect(94, 94, w - 188, h - 188);

  ctx.strokeStyle = 'rgba(234, 222, 199, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(108, 108, w - 216, h - 216);

  bCtx.strokeStyle = '#E0E0E0';
  bCtx.lineWidth = 5;
  bCtx.strokeRect(94, 94, w - 188, h - 188);

  // Top Header
  ctx.textAlign = 'center';
  ctx.fillStyle = foilShadow;
  ctx.font = '600 22px "Helvetica Neue", Helvetica, Arial, sans-serif';
  ctx.fillText('REPUBLIK KOTA JAKARTA', w / 2 + 2, 204);
  ctx.fillStyle = foilCream;
  ctx.fillText('REPUBLIK KOTA JAKARTA', w / 2, 202);

  // Top label directly above brand title: PASPOR LOKAL
  ctx.save();
  if ('letterSpacing' in ctx) ctx.letterSpacing = '6px';
  ctx.fillStyle = foilShadow;
  ctx.font = '500 21px "Helvetica Neue", Helvetica, Arial, sans-serif';
  ctx.fillText('PASPOR LOKAL', w / 2 + 2, 314);
  ctx.fillStyle = foilCream;
  ctx.fillText('PASPOR LOKAL', w / 2, 312);
  ctx.restore();

  // Hero Brand Title: PasKal (Fraunces 600)
  ctx.save();
  if ('letterSpacing' in ctx) ctx.letterSpacing = '4px';
  ctx.fillStyle = foilShadow;
  ctx.font = '600 86px "Fraunces", Georgia, serif';
  ctx.fillText('PasKal', w / 2 + 3, 405);
  ctx.fillStyle = foilCream;
  ctx.fillText('PasKal', w / 2, 402);
  ctx.restore();

  bCtx.save();
  if ('letterSpacing' in bCtx) bCtx.letterSpacing = '4px';
  bCtx.textAlign = 'center';
  bCtx.fillStyle = '#F0F0F0';
  bCtx.font = '600 86px "Fraunces", Georgia, serif';
  bCtx.fillText('PasKal', w / 2, 402);
  bCtx.restore();

  // Decorative Heritage Compass & Monas Emblem in Center
  const cx = w / 2;
  const cy = 690;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = foilCream;
  ctx.fillStyle = foilCream;

  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 148, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 130, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8;
    const r1 = i % 2 === 0 ? 112 : 120;
    const r2 = 130;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
    ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.moveTo(0, -96);
  ctx.lineTo(14, -64);
  ctx.lineTo(9, 44);
  ctx.lineTo(44, 58);
  ctx.lineTo(44, 72);
  ctx.lineTo(-44, 72);
  ctx.lineTo(-44, 58);
  ctx.lineTo(-9, 44);
  ctx.lineTo(-14, -64);
  ctx.closePath();
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-88, 0);
  ctx.lineTo(-34, 0);
  ctx.moveTo(34, 0);
  ctx.lineTo(88, 0);
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, -102, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  bCtx.save();
  bCtx.translate(cx, cy);
  bCtx.strokeStyle = '#EAEAEA';
  bCtx.lineWidth = 5;
  bCtx.beginPath();
  bCtx.arc(0, 0, 148, 0, Math.PI * 2);
  bCtx.stroke();
  bCtx.restore();

  // Lower Edition Subtitle below emblem
  ctx.fillStyle = foilShadow;
  ctx.font = '600 36px "Fraunces", Georgia, serif';
  ctx.fillText('JAKARTA', w / 2 + 2, 998);
  ctx.fillStyle = foilCream;
  ctx.fillText('JAKARTA', w / 2, 996);

  bCtx.fillStyle = '#EAEAEA';
  bCtx.font = '600 36px "Fraunces", Georgia, serif';
  bCtx.fillText('JAKARTA', w / 2, 996);

  ctx.fillStyle = 'rgba(234, 222, 199, 0.85)';
  ctx.font = '500 20px "Helvetica Neue", Helvetica, Arial, sans-serif';
  ctx.fillText('CATATAN PERJALANAN KOTA', w / 2, 1110);

  // Heritage seal icon at bottom
  ctx.strokeStyle = foilCream;
  ctx.lineWidth = 3;
  ctx.strokeRect(w / 2 - 34, 1185, 68, 42);
  ctx.beginPath();
  ctx.arc(w / 2, 1206, 11, 0, Math.PI * 2);
  ctx.stroke();

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 16;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = 4;

  return { map, bumpMap };
}

/**
 * Generates plain back ink-navy/blue-black leather cover texture matching the front.
 */
export function createBackLeatherTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 700;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#122036';
  ctx.fillRect(0, 0, w, h);

  const rand = seededRand(8812);
  for (let i = 0; i < 3200; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 1 + rand() * 2;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(244, 236, 220, 0.04)' : 'rgba(8, 14, 24, 0.14)';
    ctx.fillRect(x, y, r, r);
  }

  ctx.strokeStyle = 'rgba(234, 222, 199, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(36, 36, w - 72, h - 72);

  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(234, 222, 199, 0.65)';
  ctx.font = '500 13px "Helvetica Neue", Helvetica, Arial, sans-serif';
  ctx.fillText('SETIAP TEMPAT PUNYA CERITA', w / 2, h - 78);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a vintage security guilloche endpaper texture in parchment & ink navy.
 */
export function createEndpaperTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 700;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#EAE0CC';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(30, 50, 79, 0.15)';
  ctx.lineWidth = 1;

  for (let y = 0; y < h; y += 18) {
    ctx.beginPath();
    for (let x = 0; x <= w; x += 8) {
      const wave = Math.sin(x * 0.04 + y * 0.05) * 6;
      if (x === 0) ctx.moveTo(x, y + wave);
      else ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(158, 42, 43, 0.25)';
  ctx.strokeRect(24, 24, w - 48, h - 48);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Draws an authentic imperfect rubber stamp impression onto a 2D canvas
 * without artificial database prefixes.
 */
export function drawStampOnCanvas(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  destination: Destination,
  collected: CollectedStamp,
  alphaScale: number = 1
) {
  const { stampConfig } = destination;
  const inkHex = stampConfig.color === 'red' ? '#9E2A2B' : '#1E324F';
  const inkRgb = stampConfig.color === 'red' ? '158, 42, 43' : '30, 50, 79';
  const angleRad = (collected.rotationDeg * Math.PI) / 180;
  const dateLabel = formatShortStampDate(collected.collectedAt);

  ctx.save();
  ctx.translate(cx + collected.offsetX, cy + collected.offsetY);
  ctx.rotate(angleRad);
  ctx.globalAlpha = Math.max(0, Math.min(1, collected.inkOpacity * alphaScale));

  ctx.strokeStyle = inkHex;
  ctx.fillStyle = inkHex;

  if (stampConfig.shape === 'circle') {
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, 108, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.arc(0, 0, 96, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.beginPath();
    ctx.arc(0, 0, 62, 0, Math.PI * 2);
    ctx.stroke();
  } else if (stampConfig.shape === 'oval') {
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 126, 86, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 114, 74, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (stampConfig.shape === 'octagon') {
    const drawOct = (rad: number) => {
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + Math.PI / 8;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    };
    ctx.lineWidth = 5;
    drawOct(112);
    ctx.lineWidth = 2;
    drawOct(98);
  } else {
    ctx.lineWidth = 5;
    ctx.strokeRect(-124, -82, 248, 164);
    ctx.lineWidth = 2;
    ctx.strokeRect(-114, -72, 228, 144);
  }

  // Stamp text & date (no system code prefix, pure Fraunces + Helvetica Neue)
  ctx.textAlign = 'center';
  ctx.font = '700 13px "Helvetica Neue", Helvetica, Arial, sans-serif';
  ctx.fillText(`${destination.category.toUpperCase()} · ${destination.yearEstablished}`, 0, -44);

  ctx.font = '600 22px "Fraunces", Georgia, serif';
  const shortName =
    destination.name.length > 18
      ? destination.name.replace('Kawasan Kuliner ', '').replace(' (Monumen Nasional)', '')
      : destination.name;
  ctx.fillText(shortName.toUpperCase(), 0, -4);

  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-72, 14);
  ctx.lineTo(72, 14);
  ctx.stroke();

  ctx.font = '700 17px "Helvetica Neue", Helvetica, Arial, sans-serif';
  ctx.fillText(dateLabel, 0, 40);

  ctx.font = '500 11px "Helvetica Neue", Helvetica, Arial, sans-serif';
  ctx.fillText(stampConfig.motto.slice(0, 26), 0, 62);

  // Subtle distressed ink speckling
  const rand = seededRand(destination.id.charCodeAt(0) * 131 + 17);
  for (let i = 0; i < 160; i++) {
    const sx = (rand() - 0.5) * 230;
    const sy = (rand() - 0.5) * 180;
    ctx.fillStyle = rand() > 0.4 ? `rgba(244, 236, 220, 0.35)` : `rgba(${inkRgb}, 0.18)`;
    ctx.fillRect(sx, sy, 2.2, 2.2);
  }

  ctx.restore();
}

function drawPaperBase(ctx: CanvasRenderingContext2D, w: number, h: number, pageNumber: number, isLeft: boolean) {
  const grad = ctx.createLinearGradient(isLeft ? w : 0, 0, isLeft ? 0 : w, 0);
  grad.addColorStop(0, '#C8B899'); // Spine crease shadow
  grad.addColorStop(0.1, '#DFD2B8');
  grad.addColorStop(0.92, '#E5DAC2');
  grad.addColorStop(1, '#D5C6AA');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Paper fibers & subtle aging spots
  const rand = seededRand(pageNumber * 997);
  for (let i = 0; i < 2400; i++) {
    const x = rand() * w;
    const y = rand() * h;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(15, 26, 42, 0.038)' : 'rgba(255, 255, 255, 0.08)';
    ctx.fillRect(x, y, 2, 1);
  }

  // Faint archival ink/tea corner smudge
  const smudge = ctx.createRadialGradient(isLeft ? 110 : w - 110, 140, 8, isLeft ? 110 : w - 110, 140, 95);
  smudge.addColorStop(0, 'rgba(158, 42, 43, 0.03)');
  smudge.addColorStop(1, 'rgba(158, 42, 43, 0)');
  ctx.fillStyle = smudge;
  ctx.fillRect(0, 0, w, h);

  // Security border frame
  ctx.strokeStyle = 'rgba(30, 50, 79, 0.36)';
  ctx.lineWidth = 2;
  ctx.strokeRect(44, 44, w - 88, h - 88);

  // Faint watermark compass in center
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.strokeStyle = 'rgba(30, 50, 79, 0.09)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, 175, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 145, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Header & Page Number
  ctx.fillStyle = 'rgba(15, 26, 42, 0.85)';
  ctx.font = '600 16px "Helvetica Neue", Helvetica, Arial, sans-serif';
  ctx.textAlign = isLeft ? 'left' : 'right';
  ctx.fillText(`HALAMAN ${String(pageNumber).padStart(2, '0')}`, isLeft ? 68 : w - 68, 86);

  ctx.textAlign = isLeft ? 'right' : 'left';
  ctx.fillText('PASPOR LOKAL · JAKARTA', isLeft ? w - 68 : 68, 86);

  ctx.strokeStyle = 'rgba(30, 50, 79, 0.34)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(68, 102);
  ctx.lineTo(w - 68, 102);
  ctx.stroke();
}

/**
 * Renders the Passport Identity Page (Page 1, left side of Spread 0) at 2x resolution
 */
export function renderIdentityPageCanvas(
  profile: UserProfile,
  totalStamps: number,
  totalDestinations: number
): HTMLCanvasElement {
  const w = 768;
  const h = 1024;
  const scale = 2;
  const canvas = document.createElement('canvas');
  canvas.width = w * scale;
  canvas.height = h * scale;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(scale, scale);

  drawPaperBase(ctx, w, h, 1, true);

  ctx.save();
  ctx.textAlign = 'left';
  if ('letterSpacing' in ctx) ctx.letterSpacing = '4.5px';
  ctx.fillStyle = '#9E2A2B';
  ctx.font = '600 15px "Helvetica Neue", Helvetica, Arial, sans-serif';
  ctx.fillText('PASPOR LOKAL', 68, 148);
  ctx.restore();

  ctx.save();
  ctx.textAlign = 'left';
  if ('letterSpacing' in ctx) ctx.letterSpacing = '1.5px';
  ctx.fillStyle = '#0F1A2A';
  ctx.font = '600 38px "Fraunces", Georgia, serif';
  ctx.fillText('PasKal', 68, 196);
  ctx.restore();

  // Traditional Stamp/Portrait Document Frame
  ctx.strokeStyle = '#1E324F';
  ctx.lineWidth = 2.2;
  ctx.strokeRect(68, 240, 170, 210);
  ctx.fillStyle = '#E5DAC3';
  ctx.fillRect(72, 244, 162, 202);

  const initials = profile.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
  ctx.textAlign = 'center';
  ctx.fillStyle = '#0F1A2A';
  ctx.font = '600 62px "Fraunces", Georgia, serif';
  ctx.fillText(initials || 'PK', 153, 366);

  ctx.font = '600 11px "Helvetica Neue", Helvetica, Arial, sans-serif';
  ctx.fillStyle = '#9E2A2B';
  ctx.fillText('PEMEGANG RESMI', 153, 422);

  // Dotted Field Lines
  ctx.textAlign = 'left';
  const fields: Array<[string, string, number]> = [
    ['NAMA LENGKAP', profile.name.toUpperCase(), 266],
    ['NOMOR PASPOR', profile.passportNumber, 340],
    ['DOMISILI ASAL', profile.originCity.toUpperCase(), 414],
  ];

  for (const [label, value, y] of fields) {
    ctx.fillStyle = '#1E324F';
    ctx.font = '600 12px "Helvetica Neue", Helvetica, Arial, sans-serif';
    ctx.fillText(label, 272, y);

    ctx.fillStyle = '#0F1A2A';
    ctx.font = '600 22px "Helvetica Neue", Helvetica, Arial, sans-serif';
    ctx.fillText(value.slice(0, 22), 272, y + 30);

    // Dotted writing line
    ctx.save();
    ctx.strokeStyle = 'rgba(30, 50, 79, 0.38)';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.moveTo(272, y + 40);
    ctx.lineTo(w - 68, y + 40);
    ctx.stroke();
    ctx.restore();
  }

  // Divider
  ctx.strokeStyle = 'rgba(30, 50, 79, 0.28)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(68, 496);
  ctx.lineTo(w - 68, 496);
  ctx.stroke();

  // Issuance & Stamp Count Ledger Box
  ctx.fillStyle = '#E3D8C2';
  ctx.fillRect(68, 524, w - 136, 134);
  ctx.strokeStyle = 'rgba(30, 50, 79, 0.34)';
  ctx.strokeRect(68, 524, w - 136, 134);

  ctx.fillStyle = '#1E324F';
  ctx.font = '600 13px "Helvetica Neue", Helvetica, Arial, sans-serif';
  ctx.fillText('CAP TERKUMPUL', 96, 562);
  ctx.fillText('TANGGAL TERBIT', 410, 562);

  ctx.fillStyle = '#9E2A2B';
  ctx.font = '600 42px "Fraunces", Georgia, serif';
  ctx.fillText(`${totalStamps} / ${totalDestinations}`, 96, 620);

  ctx.fillStyle = '#0F1A2A';
  ctx.font = '600 21px "Helvetica Neue", Helvetica, Arial, sans-serif';
  ctx.fillText(formatIndonesianDate(profile.issuedAt), 410, 612);

  // Handwritten Signature Section (Caveat)
  ctx.fillStyle = '#1E324F';
  ctx.font = '600 12px "Helvetica Neue", Helvetica, Arial, sans-serif';
  ctx.fillText('TANDA TANGAN PEMEGANG', 68, 708);

  ctx.save();
  ctx.translate(76, 766);
  ctx.rotate(-0.03);
  ctx.fillStyle = '#1E324F';
  ctx.font = '500 46px "Caveat", cursive';
  ctx.fillText(profile.name, 0, 0);
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = 'rgba(30, 50, 79, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(68, 782);
  ctx.lineTo(430, 782);
  ctx.stroke();
  ctx.restore();

  // Official mini verification seal overlapping corner
  ctx.save();
  ctx.translate(604, 770);
  ctx.rotate(-0.16);
  ctx.strokeStyle = 'rgba(158, 42, 43, 0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 54, 0, Math.PI * 2);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(158, 42, 43, 0.92)';
  ctx.font = '700 13px "Helvetica Neue", Helvetica, Arial, sans-serif';
  ctx.fillText('DISAHKAN', 0, -4);
  ctx.fillText('JAKARTA', 0, 14);
  ctx.restore();

  // Handwritten archival motto at bottom
  ctx.fillStyle = 'rgba(15, 26, 42, 0.86)';
  ctx.font = '500 28px "Caveat", cursive';
  ctx.fillText('Setiap tempat punya cerita. Setiap perjalanan punya cap.', 68, 882);

  ctx.fillStyle = 'rgba(30, 50, 79, 0.72)';
  ctx.font = '500 14px "Helvetica Neue", Helvetica, Arial, sans-serif';
  ctx.fillText(`DOKUMEN PERJALANAN RESMI · ${profile.passportNumber}`, 68, 932);

  return canvas;
}

/**
 * Renders a Stamp Page holding 2 destination slots (Page 2..6) at 2x resolution.
 */
export function renderStampPageCanvas(
  pageNumber: number,
  isLeft: boolean,
  slots: Destination[],
  collectedStamps: CollectedStamp[]
): HTMLCanvasElement {
  const w = 768;
  const h = 1024;
  const scale = 2;
  const canvas = document.createElement('canvas');
  canvas.width = w * scale;
  canvas.height = h * scale;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(scale, scale);

  drawPaperBase(ctx, w, h, pageNumber, isLeft);

  const slotCentersY = [345, 725];

  slots.forEach((dest, idx) => {
    const cy = slotCentersY[idx] ?? 520;
    const cx = w / 2;
    const stamp = collectedStamps.find((s) => s.destinationId === dest.id);

    ctx.save();
    ctx.strokeStyle = stamp ? 'rgba(30, 50, 79, 0.35)' : 'rgba(30, 50, 79, 0.56)';
    ctx.lineWidth = 2.2;
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(92, cy - 150, w - 184, 300);
    ctx.setLineDash([]);

    // Natural caption header (no database code prefixes)
    ctx.textAlign = 'left';
    ctx.fillStyle = '#0F1A2A';
    ctx.font = '600 14px "Helvetica Neue", Helvetica, Arial, sans-serif';
    ctx.fillText(`${dest.category.toUpperCase()} · SEJAK ${dest.yearEstablished}`, 114, cy - 118);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#1E324F';
    ctx.font = '500 13px "Helvetica Neue", Helvetica, Arial, sans-serif';
    ctx.fillText(dest.area.toUpperCase(), w - 114, cy - 118);

    if (stamp) {
      drawStampOnCanvas(ctx, cx, cy + 10, dest, stamp, 1);
      if (dest.marginNote) {
        ctx.save();
        ctx.translate(120, cy + 128);
        ctx.rotate(-0.02);
        ctx.textAlign = 'left';
        ctx.fillStyle = '#1E324F';
        ctx.font = '500 23px "Caveat", cursive';
        ctx.fillText(dest.marginNote, 0, 0);
        ctx.restore();
      }
    } else {
      ctx.textAlign = 'center';
      ctx.fillStyle = '#0F1A2A';
      ctx.font = '600 28px "Fraunces", Georgia, serif';
      ctx.fillText(dest.name, cx, cy - 4);

      ctx.font = '500 15px "Helvetica Neue", Helvetica, Arial, sans-serif';
      ctx.fillStyle = '#1E324F';
      ctx.fillText('Ruang Cap Kosong — Kunjungi lokasi untuk mengecap', cx, cy + 32);

      ctx.strokeStyle = 'rgba(30, 50, 79, 0.48)';
      ctx.lineWidth = 1.75;
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.arc(cx, cy + 6, 86, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  });

  return canvas;
}

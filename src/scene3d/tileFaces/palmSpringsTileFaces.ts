import type { Tile } from '../../types/mahjong';
import {
  BAM_LAYOUTS,
  CHINESE_NUMS,
  CX,
  CY,
  DOT_LAYOUTS,
  FACE_H,
  FACE_W,
  drawCornerIndex,
  getTileIndexLabel,
} from './shared';

const PS_WHITE = '#ffffff';
const PS_AQUA_TINT = '#e4f6f4';
const PS_TEAL = '#007d85';
const PS_CORAL = '#e0351a';
const PS_FLAMINGO = '#dc1f64';
const PS_LIME = '#0d8c47';
const PS_SUN = '#e69908';
const PS_NAVY = '#091d2e';

const PS_SANS = '900 96px "Segoe UI", "Helvetica Neue", Arial, sans-serif';

export function drawPalmSpringsTileFace(ctx: CanvasRenderingContext2D, tile: Tile): void {
  const bg = ctx.createLinearGradient(0, 0, 0, FACE_H);
  bg.addColorStop(0, PS_WHITE);
  bg.addColorStop(1, PS_AQUA_TINT);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, FACE_W, FACE_H);

  // Geometric Aqua + Coral outer poolside frame & atomic diamond corner pips
  ctx.strokeStyle = PS_TEAL;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.roundRect(22, 22, FACE_W - 44, FACE_H - 44, 28);
  ctx.stroke();

  ctx.strokeStyle = PS_CORAL;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(35, 35, FACE_W - 70, FACE_H - 70, 20);
  ctx.stroke();

  for (const [dx, dy] of [
    [FACE_W - 48, 48],
    [48, FACE_H - 48],
    [FACE_W - 48, FACE_H - 48],
  ]) {
    ctx.fillStyle = PS_SUN;
    ctx.beginPath();
    ctx.moveTo(dx, dy - 12);
    ctx.lineTo(dx + 12, dy);
    ctx.lineTo(dx, dy + 12);
    ctx.lineTo(dx - 12, dy);
    ctx.closePath();
    ctx.fill();
  }

  const label = getTileIndexLabel(tile);
  const idxColor =
    tile.type === 'suit'
      ? tile.suit === 'bams'
        ? PS_LIME
        : tile.suit === 'craks'
          ? PS_CORAL
          : PS_TEAL
      : tile.type === 'wind'
        ? tile.wind === 'east'
          ? PS_CORAL
          : PS_NAVY
        : tile.type === 'dragon'
          ? tile.dragon === 'red'
            ? PS_CORAL
            : tile.dragon === 'green'
              ? PS_LIME
              : PS_TEAL
          : PS_FLAMINGO;

  drawCornerIndex(ctx, label, {
    color: idxColor,
    haloColor: 'rgba(255, 255, 255, 0.96)',
    font: PS_SANS,
  });

  if (tile.type === 'suit') {
    if (tile.suit === 'bams') drawPSBams(ctx, tile.value);
    else if (tile.suit === 'craks') drawPSCraks(ctx, tile.value);
    else drawPSDots(ctx, tile.value);
  } else if (tile.type === 'wind') {
    drawPSWind(ctx, tile.wind);
  } else if (tile.type === 'dragon') {
    drawPSDragon(ctx, tile.dragon);
  } else if (tile.type === 'flower') {
    drawPSFlower(ctx, tile.value);
  } else {
    drawPSJoker(ctx);
  }
}

function drawCandyCaneBamboo(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  h: number,
  colorA: string,
  colorB: string,
): void {
  const w = Math.max(24, Math.min(34, h * 0.2));
  ctx.save();
  ctx.translate(x, y);

  ctx.fillStyle = 'rgba(17, 42, 61, 0.12)';
  ctx.beginPath();
  ctx.roundRect(-w / 2 + 5, -h / 2 + 5, w, h, w / 2);
  ctx.fill();

  const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
  g.addColorStop(0, colorA);
  g.addColorStop(0.5, colorB);
  g.addColorStop(1, colorA);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, w / 2);
  ctx.fill();

  for (const ny of [-h * 0.42, 0, h * 0.42]) {
    ctx.fillStyle = PS_WHITE;
    ctx.beginPath();
    ctx.roundRect(-w * 0.68, ny - 5, w * 1.36, 10, 5);
    ctx.fill();
    ctx.strokeStyle = colorA;
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.restore();
}

function drawPSBams(ctx: CanvasRenderingContext2D, value: number): void {
  if (value === 1) {
    // Pink Poolside Flamingo in Aqua Splash Ripple wearing tiny gold sunglasses
    ctx.save();
    ctx.translate(CX, CY + 6);

    // Aqua pool ripples
    ctx.strokeStyle = PS_TEAL;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(0, 148, 128, 28, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#9be7e4';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(0, 148, 86, 17, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Standing leg + bent knee leg
    ctx.strokeStyle = PS_SUN;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-10, 38);
    ctx.lineTo(-10, 144);
    ctx.moveTo(14, 34);
    ctx.lineTo(54, 78);
    ctx.lineTo(-4, 104);
    ctx.stroke();

    // Flamingo body
    ctx.fillStyle = PS_FLAMINGO;
    ctx.beginPath();
    ctx.ellipse(-8, 12, 74, 48, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // Brighter coral wing highlight
    ctx.fillStyle = '#ff8bb3';
    ctx.beginPath();
    ctx.ellipse(-20, 10, 48, 28, -0.25, 0, Math.PI * 2);
    ctx.fill();

    // S-curved neck + head
    ctx.strokeStyle = PS_FLAMINGO;
    ctx.lineWidth = 24;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(42, -6);
    ctx.bezierCurveTo(88, -32, -8, -110, 32, -144);
    ctx.stroke();

    ctx.fillStyle = PS_FLAMINGO;
    ctx.beginPath();
    ctx.arc(36, -146, 26, 0, Math.PI * 2);
    ctx.fill();

    // Curved two-tone flamingo beak
    ctx.fillStyle = PS_WHITE;
    ctx.beginPath();
    ctx.moveTo(56, -150);
    ctx.quadraticCurveTo(96, -144, 88, -114);
    ctx.quadraticCurveTo(70, -124, 52, -134);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = PS_NAVY;
    ctx.beginPath();
    ctx.moveTo(76, -134);
    ctx.quadraticCurveTo(94, -128, 88, -110);
    ctx.quadraticCurveTo(74, -116, 70, -126);
    ctx.closePath();
    ctx.fill();

    // Tiny retro gold sunglasses!
    ctx.fillStyle = PS_SUN;
    ctx.beginPath();
    ctx.roundRect(24, -156, 26, 13, 4);
    ctx.fill();
    ctx.fillStyle = PS_NAVY;
    ctx.fillRect(28, -153, 18, 8);

    ctx.restore();
    return;
  }

  const stalkH = value >= 7 ? 124 : 162;
  for (const pip of BAM_LAYOUTS[value]) {
    const colorA = pip.accent ? PS_CORAL : pip.group === 2 ? PS_TEAL : PS_LIME;
    const colorB = pip.accent ? '#ff9d8c' : pip.group === 2 ? '#6ee6e2' : '#74eb9f';
    drawCandyCaneBamboo(ctx, CX + pip.dx, CY + pip.dy, stalkH, colorA, colorB);
  }
}

function drawPSCraks(ctx: CanvasRenderingContext2D, value: number): void {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = PS_NAVY;
  ctx.font = '800 176px "Noto Serif SC", "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(CHINESE_NUMS[value], CX, 228);

  // Atomic 4-point starburst divider
  ctx.fillStyle = PS_SUN;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const r = i % 2 === 0 ? 34 : 11;
    const px = CX + Math.cos(a) * r;
    const py = 354 + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = PS_TEAL;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(CX - 115, 354);
  ctx.lineTo(CX - 44, 354);
  ctx.moveTo(CX + 44, 354);
  ctx.lineTo(CX + 115, 354);
  ctx.stroke();

  ctx.fillStyle = PS_CORAL;
  ctx.font = '800 198px "Noto Serif SC", "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText('萬', CX, 506);
  ctx.restore();
}

function drawCitrusWheel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  rindColor: string,
  pulpColor: string,
): void {
  ctx.save();
  ctx.translate(x, y);

  // Rind
  ctx.fillStyle = rindColor;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  // Crisp white pith ring
  ctx.fillStyle = PS_WHITE;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.84, 0, Math.PI * 2);
  ctx.fill();

  // 8 juicy citrus wedge slices
  const wedges = 8;
  ctx.fillStyle = pulpColor;
  for (let i = 0; i < wedges; i++) {
    const a0 = (i * Math.PI * 2) / wedges + 0.08;
    const a1 = ((i + 1) * Math.PI * 2) / wedges - 0.08;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, r * 0.74, a0, a1);
    ctx.closePath();
    ctx.fill();
  }

  // Center white hub dot
  ctx.fillStyle = PS_WHITE;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPSDots(ctx: CanvasRenderingContext2D, value: number): void {
  if (value === 1) {
    // Giant Pink Grapefruit Citrus Sunburst
    ctx.save();
    ctx.strokeStyle = PS_SUN;
    ctx.lineWidth = 6;
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI * 2) / 16;
      ctx.beginPath();
      ctx.moveTo(CX + Math.cos(a) * 144, CY + Math.sin(a) * 144);
      ctx.lineTo(CX + Math.cos(a) * 172, CY + Math.sin(a) * 172);
      ctx.stroke();
    }
    ctx.restore();
    drawCitrusWheel(ctx, CX, CY, 140, PS_CORAL, PS_FLAMINGO);
    return;
  }

  const spec = DOT_LAYOUTS[value];
  for (const pip of spec.pts) {
    const rind = pip.accent ? PS_CORAL : pip.group === 1 ? PS_LIME : PS_TEAL;
    const pulp = pip.accent ? PS_SUN : pip.group === 1 ? '#64e397' : '#5edfd9';
    drawCitrusWheel(ctx, CX + pip.dx, CY + pip.dy, spec.r, rind, pulp);
  }
}

function drawPSWind(ctx: CanvasRenderingContext2D, wind: string): void {
  const letter = wind[0]?.toUpperCase() ?? 'E';
  const mainCol = wind === 'east' ? PS_CORAL : PS_NAVY;
  const accentCol = wind === 'east' ? PS_FLAMINGO : PS_TEAL;
  const dirAngles: Record<string, number> = {
    north: -Math.PI / 2,
    east: 0,
    south: Math.PI / 2,
    west: Math.PI,
  };
  const angle = dirAngles[wind] ?? 0;

  ctx.save();
  ctx.translate(CX, CY + 12);

  // Retro desert-breeze speed waves streaming in the wind's direction
  ctx.save();
  ctx.rotate(angle);
  ctx.strokeStyle = 'rgba(0, 125, 133, 0.24)';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  for (const wy of [-84, 84]) {
    ctx.beginPath();
    ctx.moveTo(-162, wy);
    ctx.quadraticCurveTo(-80, wy - 20, 0, wy);
    ctx.quadraticCurveTo(70, wy + 18, 126, wy - 8);
    ctx.stroke();
  }
  ctx.restore();

  // Mid-century atomic starburst spokes
  ctx.strokeStyle = PS_SUN;
  ctx.lineWidth = 5;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 108, Math.sin(a) * 108);
    ctx.lineTo(Math.cos(a) * 144, Math.sin(a) * 144);
    ctx.stroke();
  }

  // Mid-century atomic diamond ring
  ctx.strokeStyle = PS_TEAL;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(0, -152);
  ctx.lineTo(152, 0);
  ctx.lineTo(0, 152);
  ctx.lineTo(-152, 0);
  ctx.closePath();
  ctx.stroke();

  // Bold mid-century boomerang directional arrow pointing in this wind's cardinal direction
  ctx.save();
  ctx.rotate(angle);
  ctx.fillStyle = accentCol;
  ctx.beginPath();
  ctx.moveTo(106, -32);
  ctx.lineTo(202, 0);
  ctx.lineTo(106, 32);
  ctx.lineTo(132, 0);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = PS_SUN;
  ctx.beginPath();
  ctx.moveTo(118, -14);
  ctx.lineTo(174, 0);
  ctx.lineTo(118, 14);
  ctx.lineTo(132, 0);
  ctx.closePath();
  ctx.fill();

  // Atomic dot on tail side
  ctx.fillStyle = PS_SUN;
  ctx.beginPath();
  ctx.arc(-158, 0, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Crisp white mod circle badge behind the big letter
  ctx.fillStyle = PS_WHITE;
  ctx.beginPath();
  ctx.arc(0, 0, 108, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = accentCol;
  ctx.lineWidth = 7;
  ctx.stroke();

  // Retro mod geometric N / E / S / W with coral/aqua offset drop shadow
  ctx.font = '900 176px "Segoe UI", "Helvetica Neue", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PS_SUN;
  ctx.fillText(letter, 7, 13);
  ctx.fillStyle = mainCol;
  ctx.fillText(letter, 0, 6);
  ctx.restore();
}

function drawPSDragon(ctx: CanvasRenderingContext2D, dragon: string): void {
  ctx.save();
  if (dragon === 'white') {
    // Open Palm Springs American-style Aqua & Coral Breeze-Block Soap Frame (clean empty interior)
    const x = CX - 134;
    const y = CY - 184;
    const w = 268;
    const h = 368;

    ctx.strokeStyle = PS_TEAL;
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 30);
    ctx.stroke();

    ctx.strokeStyle = PS_CORAL;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(x + 24, y + 24, w - 48, h - 48, 18);
    ctx.stroke();

    // Retro mid-century starburst diamonds at the 4 frame midpoints
    ctx.fillStyle = PS_SUN;
    for (const [dx, dy] of [
      [CX, y + 12],
      [CX, y + h - 12],
      [x + 12, CY],
      [x + w - 12, CY],
    ]) {
      ctx.beginPath();
      ctx.moveTo(dx, dy - 12);
      ctx.lineTo(dx + 10, dy);
      ctx.lineTo(dx, dy + 12);
      ctx.lineTo(dx - 10, dy);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  // Playful Mid-Century Mod Coiled Resort Dragon (Coral Red vs. Tropical Lime)
  const isRed = dragon === 'red';
  const mainCol = isRed ? PS_CORAL : PS_LIME;
  const trimCol = isRed ? PS_FLAMINGO : PS_TEAL;
  const pearlCol = isRed ? PS_TEAL : PS_FLAMINGO;

  ctx.translate(CX, CY + 16);

  // Retro sunburst halo behind the mod dragon
  ctx.fillStyle = isRed ? 'rgba(224, 53, 26, 0.09)' : 'rgba(13, 140, 71, 0.09)';
  ctx.beginPath();
  ctx.arc(0, -10, 162, 0, Math.PI * 2);
  ctx.fill();

  // Retro striped resort beach-pearl in upper-right bend
  const px = 90;
  const py = -96;
  ctx.fillStyle = PS_SUN;
  ctx.beginPath();
  ctx.arc(px, py, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = pearlCol;
  ctx.beginPath();
  ctx.arc(px, py, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PS_WHITE;
  ctx.beginPath();
  ctx.arc(px - 7, py - 7, 7, 0, Math.PI * 2);
  ctx.fill();

  // Mod geometric S-coil dragon body
  const pts: Array<[number, number]> = [
    [-46, -110],
    [-114, -70],
    [-118, -4],
    [-54, 34],
    [46, 40],
    [114, 86],
    [82, 152],
    [-20, 166],
    [-116, 154],
  ];

  const traceBody = () => {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) {
      ctx.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
    }
    ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
  };

  // Sunny-gold retro scalloped fin triangles along the coils
  ctx.fillStyle = PS_SUN;
  for (let i = 1; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[i + 1];
    const tx = x2 - x0;
    const ty = y2 - y0;
    const len = Math.hypot(tx, ty) || 1;
    const nx = -ty / len;
    const ny = tx / len;
    ctx.beginPath();
    ctx.moveTo(x1 + nx * 24 - (tx / len) * 14, y1 + ny * 24 - (ty / len) * 14);
    ctx.lineTo(x1 + nx * 50, y1 + ny * 50);
    ctx.lineTo(x1 + nx * 24 + (tx / len) * 14, y1 + ny * 24 + (ty / len) * 14);
    ctx.closePath();
    ctx.fill();
  }

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = trimCol;
  ctx.lineWidth = 64;
  traceBody();
  ctx.stroke();

  ctx.strokeStyle = mainCol;
  ctx.lineWidth = 50;
  traceBody();
  ctx.stroke();

  // Retro polka-dot / dashed belly stripes
  ctx.strokeStyle = PS_WHITE;
  ctx.lineWidth = 10;
  ctx.setLineDash([4, 22]);
  traceBody();
  ctx.stroke();
  ctx.setLineDash([]);

  // Mod spade tail
  ctx.fillStyle = PS_SUN;
  ctx.beginPath();
  ctx.moveTo(-116, 154);
  ctx.lineTo(-162, 126);
  ctx.lineTo(-144, 160);
  ctx.lineTo(-164, 186);
  ctx.closePath();
  ctx.fill();

  // Stylized mid-century dragon head facing the pearl
  ctx.save();
  ctx.translate(-30, -124);
  // Sweeping sun-gold horns
  ctx.strokeStyle = PS_SUN;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-18, -30);
  ctx.lineTo(-76, -68);
  ctx.moveTo(2, -34);
  ctx.lineTo(-42, -82);
  ctx.stroke();

  // Geometric snout + jaw
  ctx.fillStyle = mainCol;
  ctx.strokeStyle = trimCol;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(-42, -38, 114, 52, 24);
  ctx.fill();
  ctx.stroke();

  // Cheeky mod smile / teeth
  ctx.fillStyle = PS_WHITE;
  ctx.beginPath();
  ctx.moveTo(22, 12);
  ctx.lineTo(34, 26);
  ctx.lineTo(44, 12);
  ctx.lineTo(54, 24);
  ctx.lineTo(64, 12);
  ctx.closePath();
  ctx.fill();

  // Big bright mod eye
  ctx.fillStyle = PS_WHITE;
  ctx.beginPath();
  ctx.arc(8, -14, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PS_NAVY;
  ctx.beginPath();
  ctx.arc(12, -14, 7, 0, Math.PI * 2);
  ctx.fill();

  // Curled gold whisker
  ctx.strokeStyle = PS_SUN;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(64, -4);
  ctx.quadraticCurveTo(96, -18, 108, 6);
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

function drawPSFlower(ctx: CanvasRenderingContext2D, value: number): void {
  ctx.save();
  ctx.translate(CX, CY - 8);

  // Palm frond backdrop
  ctx.fillStyle = PS_LIME;
  for (const ang of [-0.6, 0.6]) {
    ctx.save();
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.ellipse(0, 74, 24, 90, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Retro hibiscus petals
  const petals = 5;
  const col = value % 2 === 0 ? PS_FLAMINGO : PS_CORAL;
  for (let i = 0; i < petals; i++) {
    const a = (i * Math.PI * 2) / petals - Math.PI / 2;
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(0, -68, 44, 62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.fillStyle = PS_SUN;
  ctx.beginPath();
  ctx.arc(0, -6, 30, 0, Math.PI * 2);
  ctx.fill();

  // Sunshine resort badge
  ctx.fillStyle = PS_TEAL;
  ctx.beginPath();
  ctx.roundRect(-84, 128, 168, 56, 28);
  ctx.fill();
  ctx.fillStyle = PS_WHITE;
  ctx.font = '800 32px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(value <= 4 ? `FLOWER ${value}` : `SEASON ${value - 4}`, 0, 157);
  ctx.restore();
}

function drawPSJoker(ctx: CanvasRenderingContext2D): void {
  ctx.save();
  ctx.translate(CX, CY - 16);

  // Sunburst halo
  ctx.fillStyle = 'rgba(246, 177, 40, 0.18)';
  ctx.beginPath();
  ctx.arc(0, -24, 148, 0, Math.PI * 2);
  ctx.fill();

  // Iconic Resort Cat-Eye Sunglasses Frame (White Acrylic + Dark Teal Lenses + Palm Reflection)
  ctx.fillStyle = PS_WHITE;
  ctx.strokeStyle = PS_CORAL;
  ctx.lineWidth = 7;

  // Left & Right cat-eye wings
  ctx.beginPath();
  ctx.moveTo(-168, -62);
  ctx.quadraticCurveTo(-82, -88, -22, -46);
  ctx.lineTo(22, -46);
  ctx.quadraticCurveTo(82, -88, 168, -62);
  ctx.quadraticCurveTo(154, 24, 92, 32);
  ctx.quadraticCurveTo(32, 34, 18, -20);
  ctx.lineTo(-18, -20);
  ctx.quadraticCurveTo(-32, 34, -92, 32);
  ctx.quadraticCurveTo(-154, 24, -168, -62);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Lenses reflecting golden resort gradient
  for (const dir of [-1, 1]) {
    const lx = dir * 82;
    const lensGrad = ctx.createLinearGradient(lx, -58, lx, 20);
    lensGrad.addColorStop(0, PS_TEAL);
    lensGrad.addColorStop(0.65, '#0b4f6c');
    lensGrad.addColorStop(1, PS_SUN);
    ctx.fillStyle = lensGrad;
    ctx.beginPath();
    ctx.ellipse(lx, -18, 52, 36, dir * 0.14, 0, Math.PI * 2);
    ctx.fill();

    // Glossy white sun glint stripe
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(lx - 26, -34);
    ctx.lineTo(lx - 6, -42);
    ctx.stroke();
  }

  // Tangerine-coral JOKER banner
  ctx.fillStyle = PS_CORAL;
  ctx.beginPath();
  ctx.roundRect(-152, 92, 304, 76, 38);
  ctx.fill();
  ctx.strokeStyle = PS_WHITE;
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.fillStyle = PS_WHITE;
  ctx.font = '900 44px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('JOKER', 0, 131);
  ctx.restore();
}

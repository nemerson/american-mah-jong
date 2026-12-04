import type { Tile } from '../../types/mahjong';
import {
  BAM_LAYOUTS,
  CHINESE_NUMS,
  CX,
  CY,
  DOT_LAYOUTS,
  FACE_H,
  FACE_W,
  FLOWER_KANJI,
  drawCornerIndex,
  getTileIndexLabel,
} from './shared';

const SB_PARCHMENT_TOP = '#fcf4de';
const SB_PARCHMENT_BOT = '#e5cf9f';
const SB_INK = '#17120d';
const SB_INDIGO = '#173256';
const SB_VERMILION = '#a61c10';
const SB_MOSS = '#195226';
const SB_GOLD = '#b27a18';

const SB_SERIF = '900 96px Georgia, "Palatino Linotype", serif';

export function drawStorybookTileFace(ctx: CanvasRenderingContext2D, tile: Tile): void {
  const bg = ctx.createLinearGradient(0, 0, 0, FACE_H);
  bg.addColorStop(0, SB_PARCHMENT_TOP);
  bg.addColorStop(1, SB_PARCHMENT_BOT);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, FACE_W, FACE_H);

  // Subtle woodblock paper fibers
  ctx.strokeStyle = 'rgba(130, 88, 36, 0.08)';
  ctx.lineWidth = 2;
  for (let y = 30; y < FACE_H; y += 26) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(FACE_W, y + 4);
    ctx.stroke();
  }

  // Carved double woodcut border + seigaiha wave corners
  ctx.strokeStyle = SB_INK;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.roundRect(20, 20, FACE_W - 40, FACE_H - 40, 24);
  ctx.stroke();

  ctx.strokeStyle = SB_GOLD;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(33, 33, FACE_W - 66, FACE_H - 66, 16);
  ctx.stroke();

  for (const [cx, cy] of [
    [FACE_W - 42, 42],
    [42, FACE_H - 42],
    [FACE_W - 42, FACE_H - 42],
  ]) {
    for (const rad of [24, 14]) {
      ctx.strokeStyle = 'rgba(43, 71, 107, 0.45)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  const label = getTileIndexLabel(tile);
  const idxColor =
    tile.type === 'suit'
      ? tile.suit === 'bams'
        ? SB_MOSS
        : tile.suit === 'craks'
          ? SB_VERMILION
          : SB_INDIGO
      : tile.type === 'wind'
        ? tile.wind === 'east'
          ? SB_VERMILION
          : SB_INK
        : tile.type === 'dragon'
          ? tile.dragon === 'red'
            ? SB_VERMILION
            : tile.dragon === 'green'
              ? SB_MOSS
              : SB_INDIGO
          : SB_VERMILION;

  drawCornerIndex(ctx, label, {
    color: idxColor,
    haloColor: 'rgba(252, 244, 222, 0.96)',
    font: SB_SERIF,
  });

  if (tile.type === 'suit') {
    if (tile.suit === 'bams') drawSBBams(ctx, tile.value);
    else if (tile.suit === 'craks') drawSBCraks(ctx, tile.value);
    else drawSBDots(ctx, tile.value);
  } else if (tile.type === 'wind') {
    drawSBWind(ctx, tile.wind);
  } else if (tile.type === 'dragon') {
    drawSBDragon(ctx, tile.dragon);
  } else if (tile.type === 'flower') {
    drawSBFlower(ctx, tile.value);
  } else {
    drawSBJoker(ctx);
  }
}

function drawWoodcutBamboo(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  h: number,
  fill: string,
): void {
  const w = Math.max(24, Math.min(34, h * 0.2));
  ctx.save();
  ctx.translate(x, y);

  ctx.fillStyle = fill;
  ctx.strokeStyle = SB_INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 8);
  ctx.fill();
  ctx.stroke();

  // Woodblock vertical highlight flute
  ctx.strokeStyle = 'rgba(255, 248, 224, 0.48)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-w * 0.16, -h * 0.42);
  ctx.lineTo(-w * 0.16, h * 0.42);
  ctx.stroke();

  for (const ny of [-h * 0.42, 0, h * 0.42]) {
    ctx.fillStyle = SB_GOLD;
    ctx.strokeStyle = SB_INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-w * 0.68, ny - 5, w * 1.36, 10, 4);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawSBBams(ctx: CanvasRenderingContext2D, value: number): void {
  if (value === 1) {
    // Ukiyo-e Flying Red-Crowned Crane across Golden Harvest Moon
    ctx.save();
    ctx.translate(CX, CY);

    // Harvest sun/moon disc
    ctx.fillStyle = SB_GOLD;
    ctx.beginPath();
    ctx.arc(0, -14, 118, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = SB_INK;
    ctx.lineWidth = 4;
    ctx.stroke();

    // Sweeping spread wings
    ctx.fillStyle = '#fffdf6';
    ctx.strokeStyle = SB_INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-12, 12);
    ctx.quadraticCurveTo(-110, -110, -158, -58);
    ctx.quadraticCurveTo(-116, 16, -24, 42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(14, 4);
    ctx.quadraticCurveTo(96, -128, 152, -76);
    ctx.quadraticCurveTo(118, 8, 28, 34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Black wingtip plumes
    ctx.fillStyle = SB_INK;
    ctx.beginPath();
    ctx.ellipse(-116, -24, 24, 10, 0.5, 0, Math.PI * 2);
    ctx.ellipse(110, -40, 24, 10, -0.5, 0, Math.PI * 2);
    ctx.fill();

    // Crane torso & trailing black tail/legs
    ctx.fillStyle = '#fffdf6';
    ctx.beginPath();
    ctx.ellipse(-8, 24, 48, 26, -0.32, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = SB_INK;
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.strokeStyle = SB_INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-48, 42);
    ctx.lineTo(-128, 120);
    ctx.moveTo(-38, 52);
    ctx.lineTo(-108, 134);
    ctx.stroke();

    // Graceful neck & red crown
    ctx.strokeStyle = '#fffdf6';
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(28, 8);
    ctx.quadraticCurveTo(86, -42, 74, -104);
    ctx.stroke();
    ctx.strokeStyle = SB_INK;
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = '#fffdf6';
    ctx.beginPath();
    ctx.arc(76, -108, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = SB_VERMILION;
    ctx.beginPath();
    ctx.arc(74, -120, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = SB_GOLD;
    ctx.beginPath();
    ctx.moveTo(92, -112);
    ctx.lineTo(132, -102);
    ctx.lineTo(92, -96);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
    return;
  }

  const stalkH = value >= 7 ? 124 : 162;
  for (const pip of BAM_LAYOUTS[value]) {
    const fill = pip.accent ? SB_VERMILION : pip.group === 2 ? SB_INDIGO : SB_MOSS;
    drawWoodcutBamboo(ctx, CX + pip.dx, CY + pip.dy, stalkH, fill);
  }
}

function drawSBCraks(ctx: CanvasRenderingContext2D, value: number): void {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = SB_INK;
  ctx.font = '800 176px "Noto Serif SC", "PingFang SC", "Microsoft YaHei", serif';
  ctx.fillText(CHINESE_NUMS[value], CX, 228);

  // Carved indigo wave divider
  ctx.strokeStyle = SB_INDIGO;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(CX - 118, 354);
  ctx.bezierCurveTo(CX - 56, 322, CX + 56, 386, CX + 118, 354);
  ctx.stroke();

  ctx.fillStyle = SB_VERMILION;
  ctx.font = '800 198px "Noto Serif SC", "PingFang SC", "Microsoft YaHei", serif';
  ctx.fillText('萬', CX, 506);
  ctx.restore();
}

function drawWoodcutEddyDot(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  colorA: string,
  colorB: string,
): void {
  ctx.save();
  ctx.translate(x, y);

  ctx.fillStyle = colorA;
  ctx.strokeStyle = SB_INK;
  ctx.lineWidth = Math.max(3, r * 0.08);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Concentric woodblock swirl rings
  ctx.strokeStyle = SB_PARCHMENT_TOP;
  ctx.lineWidth = Math.max(3, r * 0.11);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.64, 0.2, Math.PI * 1.65);
  ctx.stroke();

  ctx.fillStyle = colorB;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = SB_INK;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.restore();
}

function drawSBDots(ctx: CanvasRenderingContext2D, value: number): void {
  if (value === 1) {
    // Twin Yin-Yang Koi circling in a carved indigo lotus pond
    ctx.save();
    ctx.translate(CX, CY);
    ctx.fillStyle = SB_INDIGO;
    ctx.strokeStyle = SB_INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, 146, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(252, 244, 222, 0.35)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 122, 0, Math.PI * 2);
    ctx.stroke();

    for (const [rot, bodyColor] of [
      [0, SB_VERMILION],
      [Math.PI, SB_GOLD],
    ] as Array<[number, string]>) {
      ctx.save();
      ctx.rotate(rot);
      ctx.fillStyle = bodyColor;
      ctx.strokeStyle = SB_INK;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(0, -58, 56, 26, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Tail fin
      ctx.beginPath();
      ctx.moveTo(-46, -54);
      ctx.lineTo(-86, -82);
      ctx.lineTo(-76, -34);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Eye
      ctx.fillStyle = SB_INK;
      ctx.beginPath();
      ctx.arc(36, -62, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    return;
  }

  const spec = DOT_LAYOUTS[value];
  for (const pip of spec.pts) {
    const cA = pip.accent ? SB_VERMILION : pip.group === 1 ? SB_MOSS : SB_INDIGO;
    const cB = pip.accent ? SB_GOLD : SB_PARCHMENT_TOP;
    drawWoodcutEddyDot(ctx, CX + pip.dx, CY + pip.dy, spec.r, cA, cB);
  }
}

function drawSBWind(ctx: CanvasRenderingContext2D, wind: string): void {
  const letter = wind[0]?.toUpperCase() ?? 'E';
  const mainCol = wind === 'east' ? SB_VERMILION : SB_INDIGO;
  const dirAngles: Record<string, number> = {
    north: -Math.PI / 2,
    east: 0,
    south: Math.PI / 2,
    west: Math.PI,
  };
  const angle = dirAngles[wind] ?? 0;

  ctx.save();
  ctx.translate(CX, CY + 12);

  // Swirling woodcut wind-eddy clouds drifting along the wind direction
  ctx.save();
  ctx.rotate(angle);
  ctx.strokeStyle = 'rgba(23, 50, 86, 0.25)';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  for (const wy of [-78, 78]) {
    ctx.beginPath();
    ctx.moveTo(-160, wy);
    ctx.bezierCurveTo(-90, wy - 28, -10, wy + 28, 76, wy - 10);
    ctx.stroke();
    // Woodblock curl eddy
    ctx.beginPath();
    ctx.arc(92, wy - 10, 14, 0, Math.PI * 1.6);
    ctx.stroke();
  }
  ctx.restore();

  // Carved octagonal timber crest
  ctx.strokeStyle = SB_INK;
  ctx.lineWidth = 8;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + Math.PI / 8;
    const px = Math.cos(a) * 150;
    const py = Math.sin(a) * 150;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();

  // Carved woodblock directional spearhead pointing in this wind's direction
  ctx.save();
  ctx.rotate(angle);
  ctx.fillStyle = mainCol;
  ctx.strokeStyle = SB_INK;
  ctx.lineWidth = 5;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(108, -28);
  ctx.lineTo(204, 0);
  ctx.lineTo(108, 28);
  ctx.lineTo(128, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Gold woodcut feather fletching on the opposite tail
  ctx.fillStyle = SB_GOLD;
  ctx.beginPath();
  ctx.moveTo(-124, 0);
  ctx.lineTo(-168, -20);
  ctx.lineTo(-152, 0);
  ctx.lineTo(-168, 20);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Warm parchment carved inner medallion
  ctx.fillStyle = SB_PARCHMENT_TOP;
  ctx.beginPath();
  ctx.arc(0, 0, 108, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = SB_INK;
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.strokeStyle = SB_GOLD;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 96, 0, Math.PI * 2);
  ctx.stroke();

  // Bold carved serif N / E / S / W
  ctx.font = '900 176px Georgia, "Palatino Linotype", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = SB_INK;
  ctx.fillText(letter, 4, 10);
  ctx.fillStyle = mainCol;
  ctx.fillText(letter, 0, 6);
  ctx.restore();
}

function drawSBDragon(ctx: CanvasRenderingContext2D, dragon: string): void {
  ctx.save();
  if (dragon === 'white') {
    // Open Woodblock Wave-Carved American Soap Frame (clean empty parchment center)
    const x = CX - 134;
    const y = CY - 184;
    const w = 268;
    const h = 368;

    ctx.strokeStyle = SB_INK;
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 20);
    ctx.stroke();

    ctx.strokeStyle = SB_INDIGO;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.roundRect(x + 20, y + 20, w - 40, h - 40, 12);
    ctx.stroke();

    ctx.strokeStyle = SB_GOLD;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(x + 34, y + 34, w - 68, h - 68, 8);
    ctx.stroke();

    // Carved timber joinery notches
    ctx.strokeStyle = SB_INK;
    ctx.lineWidth = 6;
    for (const my of [CY - 66, CY + 66]) {
      ctx.beginPath();
      ctx.moveTo(x + 4, my);
      ctx.lineTo(x + 22, my);
      ctx.moveTo(x + w - 22, my);
      ctx.lineTo(x + w - 4, my);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // Ukiyo-e Woodblock Folk Dragon (Vermilion vs. Moss Green, bold black ink outlines)
  const isRed = dragon === 'red';
  const fillCol = isRed ? SB_VERMILION : SB_MOSS;
  const pearlCol = isRed ? SB_GOLD : SB_VERMILION;

  ctx.translate(CX, CY + 14);

  // Carved moon-pearl in upper-right coil
  const px = 92;
  const py = -96;
  ctx.fillStyle = pearlCol;
  ctx.strokeStyle = SB_INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(px, py, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Woodcut rays around pearl
  ctx.strokeStyle = SB_GOLD;
  ctx.lineWidth = 4;
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    ctx.beginPath();
    ctx.moveTo(px + Math.cos(a) * 34, py + Math.sin(a) * 34);
    ctx.lineTo(px + Math.cos(a) * 48, py + Math.sin(a) * 48);
    ctx.stroke();
  }

  // Bold ukiyo-e dragon body coil
  const pts: Array<[number, number]> = [
    [-44, -108],
    [-112, -72],
    [-120, -10],
    [-64, 34],
    [34, 42],
    [110, 82],
    [94, 144],
    [10, 168],
    [-98, 164],
    [-142, 134],
  ];

  const trace = () => {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) {
      ctx.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
    }
    ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
  };

  // Carved gold flame dorsal spikes with ink outline
  ctx.fillStyle = SB_GOLD;
  ctx.strokeStyle = SB_INK;
  ctx.lineWidth = 4;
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
    ctx.moveTo(x1 + nx * 24 - (tx / len) * 12, y1 + ny * 24 - (ty / len) * 12);
    ctx.lineTo(x1 + nx * 52, y1 + ny * 52);
    ctx.lineTo(x1 + nx * 24 + (tx / len) * 12, y1 + ny * 24 + (ty / len) * 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = SB_INK;
  ctx.lineWidth = 68;
  trace();
  ctx.stroke();

  ctx.strokeStyle = fillCol;
  ctx.lineWidth = 52;
  trace();
  ctx.stroke();

  // Carved woodcut belly ribbing
  ctx.strokeStyle = SB_GOLD;
  ctx.lineWidth = 10;
  ctx.setLineDash([10, 16]);
  trace();
  ctx.stroke();
  ctx.setLineDash([]);

  // Forked woodblock cloud-tail
  ctx.fillStyle = SB_GOLD;
  ctx.strokeStyle = SB_INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-136, 136);
  ctx.lineTo(-172, 102);
  ctx.lineTo(-150, 142);
  ctx.lineTo(-170, 174);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Fierce carved woodblock dragon head
  ctx.save();
  ctx.translate(-32, -124);
  // Antlers
  ctx.strokeStyle = SB_INK;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-14, -30);
  ctx.lineTo(-82, -68);
  ctx.moveTo(4, -34);
  ctx.lineTo(-48, -86);
  ctx.stroke();
  ctx.strokeStyle = SB_GOLD;
  ctx.lineWidth = 5;
  ctx.stroke();

  // Snout
  ctx.fillStyle = fillCol;
  ctx.strokeStyle = SB_INK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-42, -26);
  ctx.lineTo(24, -42);
  ctx.lineTo(74, -18);
  ctx.lineTo(66, 10);
  ctx.lineTo(14, 6);
  ctx.lineTo(-38, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Lower jaw & fangs
  ctx.fillStyle = SB_INK;
  ctx.beginPath();
  ctx.moveTo(-8, 12);
  ctx.lineTo(58, 28);
  ctx.lineTo(44, 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = SB_PARCHMENT_TOP;
  ctx.beginPath();
  ctx.moveTo(42, 6);
  ctx.lineTo(50, 18);
  ctx.lineTo(56, 6);
  ctx.closePath();
  ctx.fill();

  // Woodcut eye
  ctx.fillStyle = SB_GOLD;
  ctx.strokeStyle = SB_INK;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.ellipse(10, -18, 12, 8, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = SB_INK;
  ctx.beginPath();
  ctx.arc(13, -18, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Flowing woodcut whiskers
  ctx.strokeStyle = SB_INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(60, -6);
  ctx.bezierCurveTo(90, -24, 96, 12, 120, 2);
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

function drawSBFlower(ctx: CanvasRenderingContext2D, value: number): void {
  ctx.save();
  ctx.translate(CX, CY);

  // Carved folk blossom & pine bough
  ctx.strokeStyle = SB_INK;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(0, 16);
  ctx.quadraticCurveTo(20, 88, -12, 158);
  ctx.stroke();

  const petals = value <= 4 ? 6 : 8;
  const col = value % 2 === 0 ? SB_GOLD : SB_VERMILION;
  for (let i = 0; i < petals; i++) {
    const a = (i * Math.PI * 2) / petals;
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = col;
    ctx.strokeStyle = SB_INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(0, -68, 30, 50, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.fillStyle = SB_INDIGO;
  ctx.beginPath();
  ctx.arc(0, -14, 28, 0, Math.PI * 2);
  ctx.fill();

  // Vermilion block chop
  ctx.fillStyle = SB_VERMILION;
  ctx.strokeStyle = SB_INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(72, 114, 68, 68, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = SB_PARCHMENT_TOP;
  ctx.font = '800 44px "Noto Serif SC", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(FLOWER_KANJI[value] ?? String(value), 106, 149);
  ctx.restore();
}

function drawSBJoker(ctx: CanvasRenderingContext2D): void {
  ctx.save();
  ctx.translate(CX, CY - 16);

  // Storybook Kitsune Fox Mask!
  ctx.fillStyle = '#fffdf8';
  ctx.strokeStyle = SB_INK;
  ctx.lineWidth = 7;

  // Mask face silhouette + tall pricked fox ears
  ctx.beginPath();
  ctx.moveTo(-98, -56);
  ctx.lineTo(-124, -172); // left ear tip
  ctx.lineTo(-42, -96);
  ctx.quadraticCurveTo(0, -104, 42, -96);
  ctx.lineTo(124, -172); // right ear tip
  ctx.lineTo(98, -56);
  ctx.quadraticCurveTo(128, 12, 0, 88);
  ctx.quadraticCurveTo(-128, 12, -98, -56);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner vermilion ear markings
  for (const dir of [-1, 1]) {
    ctx.fillStyle = SB_VERMILION;
    ctx.beginPath();
    ctx.moveTo(dir * 96, -78);
    ctx.lineTo(dir * 112, -144);
    ctx.lineTo(dir * 58, -94);
    ctx.closePath();
    ctx.fill();

    // Fox whisker cheek stripes
    ctx.strokeStyle = SB_VERMILION;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(dir * 52, 8);
    ctx.quadraticCurveTo(dir * 74, 18, dir * 88, 12);
    ctx.moveTo(dir * 48, 22);
    ctx.quadraticCurveTo(dir * 68, 32, dir * 80, 26);
    ctx.stroke();

    // Clever slanted kitsune eyes
    ctx.fillStyle = SB_INK;
    ctx.beginPath();
    ctx.ellipse(dir * 42, -26, 22, 10, dir * -0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Gold forehead crescent & vermilion nose dot
  ctx.fillStyle = SB_GOLD;
  ctx.beginPath();
  ctx.arc(0, -64, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = SB_INK;
  ctx.beginPath();
  ctx.arc(0, 52, 10, 0, Math.PI * 2);
  ctx.fill();

  // Indigo Woodblock JOKER Banner
  ctx.fillStyle = SB_INDIGO;
  ctx.strokeStyle = SB_INK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(-152, 110, 304, 72, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = SB_PARCHMENT_TOP;
  ctx.font = '800 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('JOKER', 0, 147);
  ctx.restore();
}

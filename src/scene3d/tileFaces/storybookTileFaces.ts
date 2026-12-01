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
  WIND_CHARS,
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
  ctx.save();
  ctx.translate(CX, CY);

  // Carved octagonal woodblock crest
  ctx.strokeStyle = SB_INK;
  ctx.lineWidth = 7;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + Math.PI / 8;
    const px = Math.cos(a) * 158;
    const py = Math.sin(a) * 158;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();

  ctx.fillStyle = wind === 'east' ? SB_VERMILION : SB_INK;
  ctx.font = '800 208px "Noto Serif SC", "PingFang SC", "Microsoft YaHei", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(WIND_CHARS[wind] ?? '東', 0, 8);
  ctx.restore();
}

function drawSBDragon(ctx: CanvasRenderingContext2D, dragon: string): void {
  ctx.save();
  if (dragon === 'white') {
    // Indigo & Gold Woodblock Wave Frame Soap
    ctx.strokeStyle = SB_INK;
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.roundRect(CX - 122, CY - 170, 244, 340, 22);
    ctx.stroke();

    ctx.strokeStyle = SB_INDIGO;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.roundRect(CX - 102, CY - 150, 204, 300, 14);
    ctx.stroke();

    ctx.strokeStyle = SB_GOLD;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(CX - 86, CY - 134, 172, 268, 10);
    ctx.stroke();

    ctx.fillStyle = SB_VERMILION;
    ctx.beginPath();
    ctx.arc(CX, CY, 22, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const color = dragon === 'red' ? SB_VERMILION : SB_MOSS;
    const ch = dragon === 'red' ? '中' : '發';
    ctx.strokeStyle = SB_GOLD;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(CX, CY, 150, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.font = '800 226px "Noto Serif SC", "PingFang SC", "Microsoft YaHei", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ch, CX, CY + 8);
  }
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

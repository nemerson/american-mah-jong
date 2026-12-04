import type { Tile } from '../types/mahjong';

export const CHINOISERIE_W = 512;
export const CHINOISERIE_H = 680;

const C_BG_TOP = '#fffdf8';
const C_BG_BOT = '#efe2c9';
const C_COBALT = '#0d366b';
const C_COBALT_LIGHT = '#1f5696';
const C_JADE = '#0a5738';
const C_JADE_LIGHT = '#1c7c56';
const C_CRIMSON = '#b8182a';
const C_PEONY = '#c93855';
const C_PEONY_SOFT = '#ea889b';
const C_GOLD = '#b5801e';
const C_GOLD_BRIGHT = '#d9a73b';
const C_BARK = '#5c3b1f';

const CHINESE_NUMS = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
const FLOWER_KANJI = ['', '梅', '蘭', '竹', '菊', '春', '夏', '秋', '冬'];

export function drawChinoiserieTileFace(ctx: CanvasRenderingContext2D, tile: Tile): void {
  const grad = ctx.createLinearGradient(0, 0, 0, CHINOISERIE_H);
  grad.addColorStop(0, C_BG_TOP);
  grad.addColorStop(1, C_BG_BOT);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CHINOISERIE_W, CHINOISERIE_H);

  // Subtle porcelain glaze sheen
  const sheen = ctx.createRadialGradient(170, 140, 20, 256, 340, 420);
  sheen.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
  sheen.addColorStop(1, 'rgba(232, 218, 190, 0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, CHINOISERIE_W, CHINOISERIE_H);

  // Canton Ming outer cobalt line & antique gold inner hairline
  ctx.strokeStyle = 'rgba(24, 73, 124, 0.32)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(22, 22, CHINOISERIE_W - 44, CHINOISERIE_H - 44, 28);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(199, 155, 62, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(32, 32, CHINOISERIE_W - 64, CHINOISERIE_H - 64, 20);
  ctx.stroke();

  drawCantonCorners(ctx);

  if (tile.type === 'suit') {
    const idxColor =
      tile.suit === 'bams' ? C_JADE : tile.suit === 'craks' ? C_CRIMSON : C_COBALT;
    drawChinoiserieIndex(ctx, String(tile.value), idxColor);
    if (tile.suit === 'bams') {
      drawChinoiserieBams(ctx, tile.value);
    } else if (tile.suit === 'craks') {
      drawChinoiserieCraks(ctx, tile.value);
    } else {
      drawChinoiserieDots(ctx, tile.value);
    }
  } else if (tile.type === 'wind') {
    const color = tile.wind === 'east' ? C_CRIMSON : C_COBALT;
    drawChinoiserieIndex(ctx, tile.wind[0].toUpperCase(), color);
    drawChinoiserieWind(ctx, tile.wind);
  } else if (tile.type === 'dragon') {
    if (tile.dragon !== 'white') {
      const label = tile.dragon === 'red' ? 'R' : 'G';
      const color = tile.dragon === 'red' ? C_CRIMSON : C_JADE;
      drawChinoiserieIndex(ctx, label, color);
    }
    drawChinoiserieDragon(ctx, tile.dragon);
  } else if (tile.type === 'flower') {
    drawChinoiserieIndex(ctx, `F${tile.value}`, C_CRIMSON);
    drawChinoiserieFlower(ctx, tile.value);
  } else {
    drawChinoiserieIndex(ctx, 'J', C_CRIMSON);
    drawChinoiserieJoker(ctx);
  }
}

function drawCantonCorners(ctx: CanvasRenderingContext2D): void {
  const corners: Array<[number, number, number, number]> = [
    [32, 32, 1, 1],
    [CHINOISERIE_W - 32, 32, -1, 1],
    [32, CHINOISERIE_H - 32, 1, -1],
    [CHINOISERIE_W - 32, CHINOISERIE_H - 32, -1, -1],
  ];
  for (const [cx, cy, sx, sy] of corners) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(sx, sy);

    // Bracket curl lines (skip upper-left inside zone lightly so corner index breathes)
    ctx.strokeStyle = 'rgba(24, 73, 124, 0.42)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(26, 8);
    ctx.lineTo(54, 8);
    ctx.lineTo(54, 22);
    ctx.lineTo(40, 22);
    ctx.moveTo(8, 26);
    ctx.lineTo(8, 54);
    ctx.lineTo(22, 54);
    ctx.lineTo(22, 40);
    ctx.stroke();

    ctx.fillStyle = C_GOLD;
    ctx.beginPath();
    ctx.arc(16, 16, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawChinoiserieIndex(ctx: CanvasRenderingContext2D, label: string, color: string): void {
  ctx.save();
  ctx.font = '900 96px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(255, 253, 248, 0.96)';
  ctx.lineWidth = 14;
  ctx.strokeText(label, 34, 24);
  ctx.fillStyle = color;
  ctx.fillText(label, 34, 24);
  ctx.restore();
}

function drawJadeBambooCane(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  h: number,
  isAccent: boolean,
  leafDir = 0,
): void {
  const baseColor = isAccent ? C_CRIMSON : C_JADE;
  const hiColor = isAccent ? '#ef7e8c' : '#58b38d';
  const w = Math.max(24, Math.min(34, h * 0.19));

  ctx.save();
  ctx.translate(x, y);

  // Drop shadow
  ctx.fillStyle = 'rgba(25, 42, 34, 0.14)';
  ctx.beginPath();
  ctx.roundRect(-w / 2 + 4, -h / 2 + 4, w, h, w / 2);
  ctx.fill();

  // Graduated stalk body
  const stalkGrad = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
  stalkGrad.addColorStop(0, baseColor);
  stalkGrad.addColorStop(0.42, hiColor);
  stalkGrad.addColorStop(1, baseColor);
  ctx.fillStyle = stalkGrad;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, w / 2);
  ctx.fill();

  // Three golden bamboo node collars
  for (const ny of [-h * 0.43, 0, h * 0.43]) {
    ctx.fillStyle = C_BG_TOP;
    ctx.beginPath();
    ctx.roundRect(-w * 0.72, ny - 5.5, w * 1.44, 11, 5.5);
    ctx.fill();
    ctx.strokeStyle = isAccent ? C_GOLD : baseColor;
    ctx.lineWidth = 3.2;
    ctx.stroke();
  }

  // Optional Chinoiserie bamboo leaf sprig
  if (leafDir !== 0) {
    ctx.fillStyle = isAccent ? C_PEONY : C_JADE_LIGHT;
    ctx.save();
    ctx.translate(leafDir * (w * 0.55), -h * 0.08);
    ctx.rotate(leafDir * 0.55);
    ctx.beginPath();
    ctx.ellipse(leafDir * 14, -6, 17, 6.5, leafDir * -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

function drawChinoiserieBams(ctx: CanvasRenderingContext2D, value: number): void {
  const cx = CHINOISERIE_W / 2;
  const cy = CHINOISERIE_H / 2 + 26;

  if (value === 1) {
    ctx.save();
    ctx.translate(cx, cy - 4);

    // Gnarled gold-bark plum branch
    ctx.strokeStyle = C_BARK;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-148, 128);
    ctx.quadraticCurveTo(-20, 88, 146, 118);
    ctx.moveTo(46, 100);
    ctx.quadraticCurveTo(106, 26, 134, -56);
    ctx.stroke();

    // Three pink plum blossoms on the branch
    const blossoms: Array<[number, number, number]> = [
      [126, -42, 24],
      [-104, 108, 22],
      [98, 48, 18],
    ];
    for (const [bx, by, br] of blossoms) {
      for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
        ctx.fillStyle = i % 2 === 0 ? C_PEONY : C_PEONY_SOFT;
        ctx.beginPath();
        ctx.arc(bx + Math.cos(a) * br * 0.56, by + Math.sin(a) * br * 0.56, br * 0.44, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = C_GOLD_BRIGHT;
      ctx.beginPath();
      ctx.arc(bx, by, br * 0.25, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sweeping emerald + cobalt songbird tail plumes
    ctx.fillStyle = C_JADE;
    ctx.beginPath();
    ctx.moveTo(-28, 34);
    ctx.lineTo(-132, 162);
    ctx.lineTo(-92, 174);
    ctx.lineTo(-4, 52);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = C_COBALT;
    ctx.beginPath();
    ctx.moveTo(-16, 42);
    ctx.lineTo(-88, 182);
    ctx.lineTo(-50, 182);
    ctx.lineTo(14, 58);
    ctx.closePath();
    ctx.fill();

    // Body
    ctx.fillStyle = C_JADE_LIGHT;
    ctx.beginPath();
    ctx.ellipse(-6, 4, 68, 92, -0.36, 0, Math.PI * 2);
    ctx.fill();

    // Peony coral breast
    ctx.fillStyle = C_PEONY;
    ctx.beginPath();
    ctx.ellipse(18, 18, 38, 56, -0.34, 0, Math.PI * 2);
    ctx.fill();

    // Wing cobalt & gold feathers
    ctx.fillStyle = C_COBALT;
    ctx.beginPath();
    ctx.ellipse(-38, -2, 34, 62, 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C_GOLD_BRIGHT;
    ctx.beginPath();
    ctx.ellipse(-34, -8, 16, 38, 0.22, 0, Math.PI * 2);
    ctx.fill();

    // Songbird head + crown crest
    ctx.fillStyle = C_COBALT;
    ctx.beginPath();
    ctx.arc(28, -86, 44, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = C_PEONY;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(10, -124);
    ctx.quadraticCurveTo(-18, -168, -44, -154);
    ctx.moveTo(26, -128);
    ctx.quadraticCurveTo(10, -176, -14, -170);
    ctx.stroke();

    // Beak & eye
    ctx.fillStyle = C_GOLD_BRIGHT;
    ctx.beginPath();
    ctx.moveTo(64, -96);
    ctx.lineTo(116, -80);
    ctx.lineTo(64, -64);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(42, -92, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.arc(45, -92, 5.5, 0, Math.PI * 2);
    ctx.fill();

    // Legs clutching branch
    ctx.strokeStyle = C_GOLD;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-10, 76);
    ctx.lineTo(-10, 102);
    ctx.moveTo(28, 74);
    ctx.lineTo(28, 98);
    ctx.stroke();

    ctx.restore();
    return;
  }

  const layouts: Record<number, Array<[number, number, boolean, number]>> = {
    2: [[0, -110, false, 1], [0, 110, false, -1]],
    3: [[0, -112, false, 1], [-80, 104, false, -1], [80, 104, false, 1]],
    4: [[-78, -108, false, -1], [78, -108, false, 1], [-78, 108, false, -1], [78, 108, false, 1]],
    5: [[-94, -112, false, -1], [94, -112, false, 1], [0, 0, true, 0], [-94, 112, false, -1], [94, 112, false, 1]],
    6: [[-96, -112, false, -1], [0, -112, false, 0], [96, -112, false, 1], [-96, 112, false, -1], [0, 112, false, 0], [96, 112, false, 1]],
    7: [[0, -146, true, 1], [-94, -4, false, -1], [0, -4, false, 0], [94, -4, false, 1], [-94, 146, false, -1], [0, 146, false, 0], [94, 146, false, 1]],
    8: [[-102, -124, false, -1], [0, -124, false, 0], [102, -124, false, 1], [-52, 4, true, 0], [52, 4, true, 0], [-102, 132, false, -1], [0, 132, false, 0], [102, 132, false, 1]],
    9: [[-106, -144, false, -1], [0, -144, true, 0], [106, -144, false, 1], [-106, 6, false, -1], [0, 6, true, 0], [106, 6, false, 1], [-106, 156, false, -1], [0, 156, true, 0], [106, 156, false, 1]],
  };

  const stalkH = value >= 7 ? 124 : 162;
  for (const [dx, dy, accent, leaf] of layouts[value]) {
    drawJadeBambooCane(ctx, cx + dx, cy + 14 + dy, stalkH, accent, leaf);
  }
}

function drawChinoiserieCraks(ctx: CanvasRenderingContext2D, value: number): void {
  const cx = CHINOISERIE_W / 2;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Top Ming Cobalt Chinese Numeral
  ctx.fillStyle = C_COBALT;
  ctx.font = '800 176px "Noto Serif SC", "PingFang SC", "Microsoft YaHei", serif';
  ctx.fillText(CHINESE_NUMS[value], cx, 228);

  // Golden cloud-scroll divider
  ctx.strokeStyle = C_GOLD;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(cx - 108, 354);
  ctx.quadraticCurveTo(cx - 48, 338, cx, 354);
  ctx.quadraticCurveTo(cx + 48, 370, cx + 108, 354);
  ctx.stroke();

  ctx.fillStyle = C_GOLD;
  ctx.beginPath();
  ctx.arc(cx, 354, 8, 0, Math.PI * 2);
  ctx.fill();

  // Bottom Cinnabar 萬 Character
  ctx.fillStyle = C_CRIMSON;
  ctx.font = '800 198px "Noto Serif SC", "PingFang SC", "Microsoft YaHei", serif';
  ctx.fillText('萬', cx, 506);
  ctx.restore();
}

function drawMingRosette(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  ringColor: string,
  petalColor: string,
  petals = 8,
): void {
  ctx.save();
  ctx.translate(x, y);

  // Scalloped outer Ming porcelain ring
  ctx.fillStyle = ringColor;
  for (let i = 0; i < petals; i++) {
    const a = (i * Math.PI * 2) / petals;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72, r * 0.34, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.86, 0, Math.PI * 2);
  ctx.fill();

  // White glazed inner channel
  ctx.fillStyle = C_BG_TOP;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.66, 0, Math.PI * 2);
  ctx.fill();

  // Inner Famille Rose or Cobalt petals
  ctx.fillStyle = petalColor;
  for (let i = 0; i < petals; i++) {
    const a = (i * Math.PI * 2) / petals + Math.PI / petals;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * r * 0.3, Math.sin(a) * r * 0.3, r * 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Burnished gold stamen dot
  ctx.fillStyle = C_GOLD_BRIGHT;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawChinoiserieDots(ctx: CanvasRenderingContext2D, value: number): void {
  const cx = CHINOISERIE_W / 2;
  const cy = CHINOISERIE_H / 2 + 24;

  if (value === 1) {
    // Grand Imperial Peony & Blue-and-White Lotus Medallion
    ctx.save();
    ctx.strokeStyle = C_GOLD;
    ctx.lineWidth = 5;
    ctx.setLineDash([12, 12]);
    ctx.beginPath();
    ctx.arc(cx, cy, 166, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    drawMingRosette(ctx, cx, cy, 146, C_COBALT, C_PEONY, 12);
    return;
  }

  const layouts: Record<number, { r: number; pts: Array<[number, number, string, string]> }> = {
    2: {
      r: 74,
      pts: [[0, -108, C_COBALT, C_PEONY], [0, 108, C_JADE, C_PEONY]],
    },
    3: {
      r: 62,
      pts: [[-92, -124, C_COBALT, C_PEONY], [0, 0, C_CRIMSON, C_GOLD], [92, 124, C_JADE, C_COBALT_LIGHT]],
    },
    4: {
      r: 64,
      pts: [
        [-88, -106, C_COBALT, C_PEONY],
        [88, -106, C_JADE, C_PEONY],
        [-88, 106, C_JADE, C_PEONY],
        [88, 106, C_COBALT, C_PEONY],
      ],
    },
    5: {
      r: 54,
      pts: [
        [-98, -124, C_COBALT, C_PEONY],
        [98, -124, C_JADE, C_PEONY],
        [0, 0, C_CRIMSON, C_GOLD],
        [-98, 124, C_JADE, C_PEONY],
        [98, 124, C_COBALT, C_PEONY],
      ],
    },
    6: {
      r: 54,
      pts: [
        [-84, -138, C_JADE, C_PEONY],
        [84, -138, C_JADE, C_PEONY],
        [-84, 6, C_CRIMSON, C_GOLD],
        [84, 6, C_CRIMSON, C_GOLD],
        [-84, 142, C_COBALT, C_PEONY],
        [84, 142, C_COBALT, C_PEONY],
      ],
    },
    7: {
      r: 45,
      pts: [
        [-86, -130, C_JADE, C_PEONY],
        [0, -102, C_JADE, C_PEONY],
        [86, -74, C_JADE, C_PEONY],
        [-78, 42, C_CRIMSON, C_GOLD],
        [78, 42, C_CRIMSON, C_GOLD],
        [-78, 158, C_COBALT, C_PEONY],
        [78, 158, C_COBALT, C_PEONY],
      ],
    },
    8: {
      r: 41,
      pts: [
        [-78, -138, C_COBALT, C_PEONY],
        [78, -138, C_COBALT, C_PEONY],
        [-78, -32, C_COBALT, C_PEONY],
        [78, -32, C_COBALT, C_PEONY],
        [-78, 72, C_COBALT, C_PEONY],
        [78, 72, C_COBALT, C_PEONY],
        [-78, 176, C_COBALT, C_PEONY],
        [78, 176, C_COBALT, C_PEONY],
      ],
    },
    9: {
      r: 41,
      pts: [
        [-106, -122, C_JADE, C_PEONY],
        [0, -122, C_JADE, C_PEONY],
        [106, -122, C_JADE, C_PEONY],
        [-106, 20, C_CRIMSON, C_GOLD],
        [0, 20, C_CRIMSON, C_GOLD],
        [106, 20, C_CRIMSON, C_GOLD],
        [-106, 162, C_COBALT, C_PEONY],
        [0, 162, C_COBALT, C_PEONY],
        [106, 162, C_COBALT, C_PEONY],
      ],
    },
  };

  const spec = layouts[value];
  for (const [dx, dy, ring, petal] of spec.pts) {
    drawMingRosette(ctx, cx + dx, cy + dy, spec.r, ring, petal, 8);
  }
}

function drawChinoiserieWind(ctx: CanvasRenderingContext2D, wind: string): void {
  const cx = CHINOISERIE_W / 2;
  const cy = CHINOISERIE_H / 2 + 30;
  const letter = wind[0]?.toUpperCase() ?? 'E';
  const mainColor = wind === 'east' ? C_CRIMSON : C_COBALT;
  const softColor = wind === 'east' ? C_PEONY : C_COBALT_LIGHT;
  const dirAngles: Record<string, number> = {
    north: -Math.PI / 2,
    east: 0,
    south: Math.PI / 2,
    west: Math.PI,
  };
  const angle = dirAngles[wind] ?? 0;

  ctx.save();
  ctx.translate(cx, cy);

  // Swirling Ming porcelain wind-gust ribbons behind the compass, streaming from the active direction
  ctx.save();
  ctx.rotate(angle);
  ctx.strokeStyle = wind === 'east' ? 'rgba(184, 24, 42, 0.22)' : 'rgba(13, 54, 107, 0.22)';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  for (const offsetY of [-72, 72]) {
    ctx.beginPath();
    ctx.moveTo(-170, offsetY);
    ctx.bezierCurveTo(-110, offsetY - 26, -30, offsetY + 26, 60, offsetY - 12);
    ctx.bezierCurveTo(105, offsetY - 28, 138, offsetY - 4, 118, offsetY + 18);
    ctx.stroke();
  }
  ctx.restore();

  // Outer compass-rose ring & subtle diagonal star points
  ctx.strokeStyle = 'rgba(13, 54, 107, 0.35)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 0, 146, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(181, 128, 30, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, 134, 0, Math.PI * 2);
  ctx.stroke();

  // 4 diagonal compass rose star points
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + (i * Math.PI) / 2;
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = 'rgba(181, 128, 30, 0.45)';
    ctx.beginPath();
    ctx.moveTo(102, -10);
    ctx.lineTo(148, 0);
    ctx.lineTo(102, 10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Quiet diamond ticks on the 3 non-active cardinal points
  for (const [, a] of Object.entries(dirAngles)) {
    if (Math.abs(a - angle) < 0.01) continue;
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = 'rgba(13, 54, 107, 0.45)';
    ctx.beginPath();
    ctx.moveTo(126, 0);
    ctx.lineTo(146, -11);
    ctx.lineTo(164, 0);
    ctx.lineTo(146, 11);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Bold split-faceted directional pointer arrow pointing in this wind's cardinal direction
  ctx.save();
  ctx.rotate(angle);
  // Top facet (main ink)
  ctx.fillStyle = mainColor;
  ctx.beginPath();
  ctx.moveTo(106, -24);
  ctx.lineTo(206, 0);
  ctx.lineTo(126, 0);
  ctx.closePath();
  ctx.fill();
  // Bottom facet (bright gold)
  ctx.fillStyle = C_GOLD_BRIGHT;
  ctx.beginPath();
  ctx.moveTo(106, 24);
  ctx.lineTo(206, 0);
  ctx.lineTo(126, 0);
  ctx.closePath();
  ctx.fill();
  // Crisp outline around arrow
  ctx.strokeStyle = mainColor;
  ctx.lineWidth = 3.5;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(106, -24);
  ctx.lineTo(206, 0);
  ctx.lineTo(106, 24);
  ctx.lineTo(126, 0);
  ctx.closePath();
  ctx.stroke();

  // Small gilded tail fletching on the opposite side to reinforce directionality
  ctx.fillStyle = softColor;
  ctx.beginPath();
  ctx.moveTo(-124, 0);
  ctx.lineTo(-162, -16);
  ctx.lineTo(-150, 0);
  ctx.lineTo(-162, 16);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Porcelain center medallion behind the big letter
  const medGrad = ctx.createRadialGradient(-20, -24, 12, 0, 0, 112);
  medGrad.addColorStop(0, '#fffefb');
  medGrad.addColorStop(1, '#f4e9d4');
  ctx.fillStyle = medGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 110, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = mainColor;
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.strokeStyle = C_GOLD;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, 99, 0, Math.PI * 2);
  ctx.stroke();

  // Big bold serif directional letter (N / E / S / W)
  ctx.font = '900 176px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(181, 128, 30, 0.28)';
  ctx.fillText(letter, 4, 10);
  ctx.fillStyle = mainColor;
  ctx.fillText(letter, 0, 6);

  ctx.restore();
}

function drawChinoiserieDragon(ctx: CanvasRenderingContext2D, dragon: string): void {
  const cx = CHINOISERIE_W / 2;
  const cy = CHINOISERIE_H / 2 + 18;
  ctx.save();

  if (dragon === 'white') {
    // Classic American Mah Jongg open Ming Blue-and-White Porcelain Soap frame
    // Clean empty porcelain center with ornate cobalt key-scroll border
    const x = cx - 134;
    const y = cy - 188;
    const w = 268;
    const h = 376;

    // Outer heavy cobalt border
    ctx.strokeStyle = C_COBALT;
    ctx.lineWidth = 18;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 24);
    ctx.stroke();

    // Inner cobalt key-scroll decorative frame
    ctx.strokeStyle = C_COBALT_LIGHT;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(x + 22, y + 22, w - 44, h - 44, 14);
    ctx.stroke();

    // Delicate antique gold inner hairline
    ctx.strokeStyle = C_GOLD;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(x + 34, y + 34, w - 68, h - 68, 10);
    ctx.stroke();

    // Traditional porcelain key-fret brackets at the 4 corners & side midpoints
    ctx.strokeStyle = C_COBALT;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    // Side bars bridging outer and inner frame
    for (const my of [cy - 68, cy + 68]) {
      ctx.beginPath();
      ctx.moveTo(x + 4, my);
      ctx.lineTo(x + 22, my);
      ctx.moveTo(x + w - 22, my);
      ctx.lineTo(x + w - 4, my);
      ctx.stroke();
    }
    // Top & bottom midpoint brackets
    ctx.beginPath();
    ctx.moveTo(cx - 28, y + 4);
    ctx.lineTo(cx - 28, y + 22);
    ctx.moveTo(cx + 28, y + 4);
    ctx.lineTo(cx + 28, y + 22);
    ctx.moveTo(cx - 28, y + h - 22);
    ctx.lineTo(cx - 28, y + h - 4);
    ctx.moveTo(cx + 28, y + h - 22);
    ctx.lineTo(cx + 28, y + h - 4);
    ctx.stroke();

    ctx.restore();
    return;
  }

  // Painted Imperial Coiled Porcelain Dragon (Red or Green)
  const isRed = dragon === 'red';
  const bodyDeep = isRed ? '#9e1120' : '#084c30';
  const bodyMain = isRed ? C_CRIMSON : C_JADE;
  const bodyBright = isRed ? '#df3442' : '#1b8c5a';
  const pearlMain = isRed ? '#1b9968' : '#d63344';
  const pearlGlow = isRed ? 'rgba(27, 153, 104, 0.25)' : 'rgba(214, 51, 68, 0.24)';

  ctx.translate(cx, cy + 16);

  // Soft Ming cloud-scroll backdrop behind the dragon
  ctx.fillStyle = isRed ? 'rgba(184, 24, 42, 0.08)' : 'rgba(10, 87, 56, 0.08)';
  ctx.beginPath();
  ctx.ellipse(-60, -70, 95, 50, -0.3, 0, Math.PI * 2);
  ctx.ellipse(55, 40, 105, 58, 0.2, 0, Math.PI * 2);
  ctx.ellipse(-30, 130, 90, 42, -0.1, 0, Math.PI * 2);
  ctx.fill();

  // Flaming Pearl of Wisdom in the upper-right coil
  const px = 86;
  const py = -94;
  ctx.fillStyle = pearlGlow;
  ctx.beginPath();
  ctx.arc(px, py, 44, 0, Math.PI * 2);
  ctx.fill();

  // Golden flame wisps rising from the pearl
  ctx.strokeStyle = C_GOLD_BRIGHT;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (const [fx, fy, tx, ty] of [
    [px - 18, py - 24, px - 30, py - 54],
    [px, py - 28, px + 6, py - 62],
    [px + 18, py - 22, px + 36, py - 48],
  ]) {
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.quadraticCurveTo((fx + tx) / 2 - 8, (fy + ty) / 2, tx, ty);
    ctx.stroke();
  }

  const pearlGrad = ctx.createRadialGradient(px - 8, py - 8, 4, px, py, 26);
  pearlGrad.addColorStop(0, '#fff7d6');
  pearlGrad.addColorStop(0.45, pearlMain);
  pearlGrad.addColorStop(1, isRed ? '#0a5738' : '#8f1120');
  ctx.fillStyle = pearlGrad;
  ctx.beginPath();
  ctx.arc(px, py, 25, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = C_GOLD_BRIGHT;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Serpentine S-coiled dragon spine curve (from neck down to tail tip)
  const spinePts: Array<[number, number, number]> = [
    // [x, y, radius]
    [-52, -108, 28],
    [-108, -74, 32],
    [-124, -18, 34],
    [-86, 26, 33],
    [-14, 34, 32],
    [62, 42, 31],
    [114, 78, 28],
    [102, 134, 24],
    [42, 162, 20],
    [-34, 158, 16],
    [-98, 174, 11],
    [-138, 152, 6],
  ];

  // 1. Gold serrated dorsal ridge spikes along the outer spine
  ctx.fillStyle = C_GOLD_BRIGHT;
  for (let i = 1; i < spinePts.length - 1; i++) {
    const [x0, y0] = spinePts[i - 1];
    const [x1, y1, r] = spinePts[i];
    const [x2, y2] = spinePts[i + 1];
    const tx = x2 - x0;
    const ty = y2 - y0;
    const len = Math.hypot(tx, ty) || 1;
    const nx = -ty / len;
    const ny = tx / len;
    ctx.beginPath();
    ctx.moveTo(x1 + nx * (r * 0.7) - (tx / len) * 10, y1 + ny * (r * 0.7) - (ty / len) * 10);
    ctx.lineTo(x1 + nx * (r + 18), y1 + ny * (r + 18));
    ctx.lineTo(x1 + nx * (r * 0.7) + (tx / len) * 10, y1 + ny * (r * 0.7) + (ty / len) * 10);
    ctx.closePath();
    ctx.fill();
  }

  // 2. Main muscular dragon body stroke (deep outline -> vibrant fill -> gold belly highlight)
  const traceSpine = () => {
    ctx.beginPath();
    ctx.moveTo(spinePts[0][0], spinePts[0][1]);
    for (let i = 1; i < spinePts.length - 1; i++) {
      const [x1, y1] = spinePts[i];
      const [x2, y2] = spinePts[i + 1];
      ctx.quadraticCurveTo(x1, y1, (x1 + x2) / 2, (y1 + y2) / 2);
    }
    const last = spinePts[spinePts.length - 1];
    ctx.lineTo(last[0], last[1]);
  };

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = bodyDeep;
  ctx.lineWidth = 64;
  traceSpine();
  ctx.stroke();

  ctx.strokeStyle = bodyMain;
  ctx.lineWidth = 52;
  traceSpine();
  ctx.stroke();

  ctx.strokeStyle = bodyBright;
  ctx.lineWidth = 30;
  traceSpine();
  ctx.stroke();

  // Golden belly scales along the curve
  ctx.strokeStyle = C_GOLD_BRIGHT;
  ctx.lineWidth = 10;
  ctx.setLineDash([12, 14]);
  traceSpine();
  ctx.stroke();
  ctx.setLineDash([]);

  // Tapered forked tail flame tuft at bottom-left
  ctx.fillStyle = C_GOLD_BRIGHT;
  ctx.beginPath();
  ctx.moveTo(-132, 154);
  ctx.quadraticCurveTo(-168, 140, -166, 114);
  ctx.quadraticCurveTo(-146, 134, -138, 144);
  ctx.quadraticCurveTo(-168, 166, -148, 192);
  ctx.quadraticCurveTo(-140, 170, -126, 162);
  ctx.closePath();
  ctx.fill();

  // Two 3-clawed imperial dragon legs reaching toward the pearl & lower coil
  const drawClawLeg = (sx: number, sy: number, ex: number, ey: number) => {
    ctx.strokeStyle = bodyDeep;
    ctx.lineWidth = 16;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo((sx + ex) / 2, sy - 16, ex, ey);
    ctx.stroke();

    ctx.strokeStyle = bodyBright;
    ctx.lineWidth = 9;
    ctx.stroke();

    // 3 gold talons
    ctx.strokeStyle = C_GOLD_BRIGHT;
    ctx.lineWidth = 4.5;
    for (const a of [-0.45, 0, 0.45]) {
      const baseAngle = Math.atan2(ey - sy, ex - sx) + a;
      ctx.beginPath();
      ctx.moveTo(ex, ey);
      ctx.lineTo(ex + Math.cos(baseAngle) * 18, ey + Math.sin(baseAngle) * 18);
      ctx.stroke();
    }
  };
  drawClawLeg(-18, -8, 42, -52);   // upper foreleg reaching toward the pearl
  drawClawLeg(64, 96, 14, 112);    // lower leg gripping the coil

  // Expressive Ming Dragon Head at upper-left/center facing right toward the pearl
  ctx.save();
  ctx.translate(-34, -124);

  // Flowing golden mane tufts behind the head
  ctx.fillStyle = C_GOLD_BRIGHT;
  for (const [mx, my, ang] of [
    [-46, -12, -2.6],
    [-54, 10, -3.0],
    [-40, 32, 2.7],
  ]) {
    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.quadraticCurveTo(28, -14, 42, 0);
    ctx.quadraticCurveTo(24, 12, 0, 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Sweeping gold dragon antlers/horns
  ctx.strokeStyle = C_GOLD_BRIGHT;
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-18, -32);
  ctx.bezierCurveTo(-48, -68, -88, -76, -106, -54);
  ctx.moveTo(-58, -58);
  ctx.lineTo(-74, -84);
  ctx.moveTo(-2, -36);
  ctx.bezierCurveTo(-22, -74, -52, -90, -76, -82);
  ctx.stroke();

  // Upper snout & skull
  ctx.fillStyle = bodyMain;
  ctx.strokeStyle = bodyDeep;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-42, -24);
  ctx.bezierCurveTo(-20, -48, 22, -46, 56, -26);
  ctx.bezierCurveTo(78, -22, 84, -4, 68, 6);
  ctx.lineTo(14, 4);
  ctx.bezierCurveTo(-10, 12, -32, 8, -42, -24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Open lower jaw
  ctx.fillStyle = bodyDeep;
  ctx.beginPath();
  ctx.moveTo(-14, 10);
  ctx.quadraticCurveTo(28, 36, 62, 22);
  ctx.quadraticCurveTo(44, 10, 10, 8);
  ctx.closePath();
  ctx.fill();

  // White fangs
  ctx.fillStyle = '#fffdf8';
  ctx.beginPath();
  ctx.moveTo(46, 4);
  ctx.lineTo(52, 16);
  ctx.lineTo(58, 4);
  ctx.closePath();
  ctx.fill();

  // Fierce golden-rimmed eye
  ctx.fillStyle = '#fffdf8';
  ctx.beginPath();
  ctx.ellipse(8, -18, 12, 8, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = C_GOLD_BRIGHT;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#1b1410';
  ctx.beginPath();
  ctx.arc(11, -18, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Long curling Ming dragon whiskers
  ctx.strokeStyle = C_GOLD_BRIGHT;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(58, -8);
  ctx.bezierCurveTo(88, -22, 92, 12, 118, 4);
  ctx.moveTo(52, 2);
  ctx.bezierCurveTo(78, 16, 70, 46, 98, 42);
  ctx.stroke();

  ctx.restore();
  ctx.restore();
}

function drawChinoiserieFlower(ctx: CanvasRenderingContext2D, value: number): void {
  const cx = CHINOISERIE_W / 2;
  const cy = CHINOISERIE_H / 2 + 10;
  ctx.save();
  ctx.translate(cx, cy);

  // Curved jade stem & twin leaves
  ctx.strokeStyle = C_JADE;
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 18);
  ctx.quadraticCurveTo(22, 92, -16, 168);
  ctx.stroke();

  ctx.fillStyle = C_JADE_LIGHT;
  ctx.beginPath();
  ctx.ellipse(48, 96, 44, 18, -0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-46, 114, 40, 17, 0.45, 0, Math.PI * 2);
  ctx.fill();

  const bloomPrimary =
    value % 3 === 0 ? C_GOLD : value % 2 === 0 ? C_CRIMSON : C_PEONY;
  const bloomSecondary = value <= 4 ? C_PEONY_SOFT : C_COBALT_LIGHT;
  const petalCount = value <= 4 ? 5 : 8;

  for (let i = 0; i < petalCount; i++) {
    const angle = (i * Math.PI * 2) / petalCount - Math.PI / 2;
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = i % 2 === 0 ? bloomPrimary : bloomSecondary;
    ctx.beginPath();
    ctx.ellipse(0, -68, 34, 52, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.fillStyle = C_GOLD_BRIGHT;
  ctx.beginPath();
  ctx.arc(0, -18, 32, 0, Math.PI * 2);
  ctx.fill();

  // Vermilion square artist chop seal in lower-right
  ctx.fillStyle = C_CRIMSON;
  ctx.beginPath();
  ctx.roundRect(72, 118, 66, 66, 10);
  ctx.fill();
  ctx.fillStyle = C_BG_TOP;
  ctx.font = '700 44px "Noto Serif SC", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(FLOWER_KANJI[value] ?? String(value), 105, 152);

  ctx.restore();
}

function drawChinoiserieJoker(ctx: CanvasRenderingContext2D): void {
  const cx = CHINOISERIE_W / 2;
  const pivotY = 420;
  ctx.save();

  // Golden lotus crest crowning top of silk fan
  ctx.fillStyle = C_GOLD;
  ctx.beginPath();
  ctx.arc(cx, 134, 16, 0, Math.PI * 2);
  ctx.fill();

  // Open Chinoiserie silk pleated folding fan (150-deg sweep centered upward)
  const pleats = 9;
  const startAng = -Math.PI * 0.92;
  const endAng = -Math.PI * 0.08;
  const span = endAng - startAng;
  const step = span / pleats;
  const outerR = 205;
  const innerR = 68;
  const pleatColors = [
    C_JADE_LIGHT,
    C_PEONY_SOFT,
    C_COBALT_LIGHT,
    C_BG_TOP,
    C_PEONY,
    C_BG_TOP,
    C_COBALT_LIGHT,
    C_PEONY_SOFT,
    C_JADE_LIGHT,
  ];

  for (let i = 0; i < pleats; i++) {
    const a0 = startAng + i * step;
    const a1 = a0 + step;
    ctx.fillStyle = pleatColors[i % pleatColors.length];
    ctx.beginPath();
    ctx.arc(cx, pivotY, outerR, a0, a1);
    ctx.arc(cx, pivotY, innerR, a1, a0, true);
    ctx.closePath();
    ctx.fill();

    // Fine gold rib line
    ctx.strokeStyle = C_GOLD;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a0) * 18, pivotY + Math.sin(a0) * 18);
    ctx.lineTo(cx + Math.cos(a0) * outerR, pivotY + Math.sin(a0) * outerR);
    ctx.stroke();
  }

  // Outer fan arc border in antique gold
  ctx.strokeStyle = C_GOLD;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, pivotY, outerR, startAng, endAng);
  ctx.stroke();

  // Last rib closing edge
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx + Math.cos(endAng) * 18, pivotY + Math.sin(endAng) * 18);
  ctx.lineTo(cx + Math.cos(endAng) * outerR, pivotY + Math.sin(endAng) * outerR);
  ctx.stroke();

  // Painted plum blossom sprays on fan silk
  for (const [bx, by] of [
    [cx - 72, pivotY - 122],
    [cx + 68, pivotY - 118],
    [cx, pivotY - 144],
  ]) {
    ctx.fillStyle = C_CRIMSON;
    ctx.beginPath();
    ctx.arc(bx, by, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C_GOLD_BRIGHT;
    ctx.beginPath();
    ctx.arc(bx, by, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Twin hanging coral silk tassels below pivot
  ctx.strokeStyle = C_CRIMSON;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, pivotY + 6);
  ctx.quadraticCurveTo(cx - 24, pivotY + 42, cx - 28, pivotY + 72);
  ctx.moveTo(cx, pivotY + 6);
  ctx.quadraticCurveTo(cx + 22, pivotY + 44, cx + 26, pivotY + 72);
  ctx.stroke();

  // Carved golden fan pivot stud
  ctx.fillStyle = C_GOLD;
  ctx.beginPath();
  ctx.arc(cx, pivotY, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C_CRIMSON;
  ctx.beginPath();
  ctx.arc(cx, pivotY, 7, 0, Math.PI * 2);
  ctx.fill();

  // Cinnabar & gold bottom banner reading JOKER
  ctx.fillStyle = C_CRIMSON;
  ctx.beginPath();
  ctx.roundRect(cx - 154, 514, 308, 72, 18);
  ctx.fill();
  ctx.strokeStyle = C_GOLD_BRIGHT;
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 46px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('JOKER', cx, 552);

  ctx.restore();
}

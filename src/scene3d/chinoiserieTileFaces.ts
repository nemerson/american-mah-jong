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
const WIND_CHARS: Record<string, string> = {
  north: '北',
  east: '東',
  south: '南',
  west: '西',
};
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
    const label = tile.dragon === 'red' ? 'R' : tile.dragon === 'green' ? 'G' : '0';
    const color =
      tile.dragon === 'red' ? C_CRIMSON : tile.dragon === 'green' ? C_JADE : C_COBALT;
    drawChinoiserieIndex(ctx, label, color);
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
  const cy = CHINOISERIE_H / 2 + 24;
  ctx.save();

  // Ming Blue-and-White Quatrefoil / Double Medallion
  ctx.strokeStyle = C_COBALT;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, 154, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = C_GOLD;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 140, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    ctx.fillStyle = C_COBALT_LIGHT;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * 154, cy + Math.sin(a) * 154, 9, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = wind === 'east' ? C_CRIMSON : C_COBALT;
  ctx.font = '700 212px "Noto Serif SC", "PingFang SC", "Microsoft YaHei", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(WIND_CHARS[wind] ?? '東', cx, cy + 8);
  ctx.restore();
}

function drawChinoiserieDragon(ctx: CanvasRenderingContext2D, dragon: string): void {
  const cx = CHINOISERIE_W / 2;
  const cy = CHINOISERIE_H / 2 + 22;
  ctx.save();

  if (dragon === 'white') {
    // Classic Ming Blue-and-White Porcelain Key-Scroll Soap Frame
    ctx.strokeStyle = C_COBALT;
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.roundRect(cx - 122, cy - 170, 244, 340, 34);
    ctx.stroke();

    ctx.strokeStyle = C_GOLD;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(cx - 98, cy - 146, 196, 292, 22);
    ctx.stroke();

    ctx.strokeStyle = C_COBALT_LIGHT;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(cx - 82, cy - 130, 164, 260, 16);
    ctx.stroke();

    // Inner lotus bud corners
    for (const [bx, by] of [
      [cx - 58, cy - 104],
      [cx + 58, cy - 104],
      [cx - 58, cy + 104],
      [cx + 58, cy + 104],
    ]) {
      ctx.fillStyle = C_COBALT;
      ctx.beginPath();
      ctx.arc(bx, by, 10, 0, Math.PI * 2);
      ctx.fill();
    }

    drawMingRosette(ctx, cx, cy, 34, C_COBALT, C_PEONY, 6);
  } else {
    const color = dragon === 'red' ? C_CRIMSON : C_JADE;
    const ch = dragon === 'red' ? '中' : '發';

    ctx.strokeStyle = C_GOLD;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 152, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.font = '700 226px "Noto Serif SC", "PingFang SC", "Microsoft YaHei", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ch, cx, cy + 8);
  }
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

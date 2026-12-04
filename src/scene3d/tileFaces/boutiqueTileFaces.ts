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

export type BoutiqueSetId =
  | 'ivory'
  | 'bakelite'
  | 'jade'
  | 'onyx'
  | 'rose'
  | 'neon'
  | 'watercolor';

interface BoutiqueTheme {
  id: BoutiqueSetId;
  bgTop: string;
  bgBot: string;
  borderOuter: string;
  borderInner: string;
  inkPrimary: string;
  inkBam: string;
  inkCrak: string;
  inkDot: string;
  inkAccent: string;
  inkGold: string;
  font: string;
  halo?: string;
  glow?: string;
}

const BOUTIQUE_THEMES: Record<BoutiqueSetId, BoutiqueTheme> = {
  ivory: {
    id: 'ivory',
    bgTop: '#fffdf7',
    bgBot: '#ecdcc0',
    borderOuter: 'rgba(115, 92, 60, 0.42)',
    borderInner: 'rgba(170, 126, 40, 0.5)',
    inkPrimary: '#111b2b',
    inkBam: '#0b5431',
    inkCrak: '#ab1818',
    inkDot: '#12386b',
    inkAccent: '#b87214',
    inkGold: '#a87518',
    font: '900 94px Georgia, "Times New Roman", serif',
    halo: 'rgba(255, 253, 247, 0.96)',
  },
  bakelite: {
    id: 'bakelite',
    bgTop: '#f3cb70',
    bgBot: '#d18f28',
    borderOuter: '#3b1e0a',
    borderInner: '#6b3a10',
    inkPrimary: '#241105',
    inkBam: '#0d4724',
    inkCrak: '#8a140b',
    inkDot: '#102b52',
    inkAccent: '#6b3708',
    inkGold: '#ffefc0',
    font: '900 94px "Trebuchet MS", "Arial Narrow", sans-serif',
    halo: 'rgba(243, 203, 112, 0.92)',
  },
  jade: {
    id: 'jade',
    bgTop: '#dcf0d7',
    bgBot: '#afd0ac',
    borderOuter: '#1b472b',
    borderInner: 'rgba(255, 255, 255, 0.65)',
    inkPrimary: '#0c2617',
    inkBam: '#0b4a26',
    inkCrak: '#8c1717',
    inkDot: '#0f4252',
    inkAccent: '#785818',
    inkGold: '#b3892c',
    font: '900 94px Georgia, serif',
    halo: 'rgba(220, 240, 215, 0.94)',
  },
  onyx: {
    id: 'onyx',
    bgTop: '#242730',
    bgBot: '#111318',
    borderOuter: '#d9b258',
    borderInner: 'rgba(232, 200, 120, 0.55)',
    inkPrimary: '#f7e9be',
    inkBam: '#4be096',
    inkCrak: '#ff5d52',
    inkDot: '#5cd0ff',
    inkAccent: '#f0c456',
    inkGold: '#f4ce6a',
    font: '900 94px Georgia, "Times New Roman", serif',
    halo: 'rgba(17, 19, 24, 0.96)',
  },
  rose: {
    id: 'rose',
    bgTop: '#fae6ea',
    bgBot: '#e8bec8',
    borderOuter: '#8f2e49',
    borderInner: '#ad6b42',
    inkPrimary: '#3f1222',
    inkBam: '#1f5e42',
    inkCrak: '#9c193f',
    inkDot: '#2f4078',
    inkAccent: '#ab6339',
    inkGold: '#b8794b',
    font: '800 92px Georgia, "Palatino Linotype", serif',
    halo: 'rgba(250, 230, 234, 0.94)',
  },
  neon: {
    id: 'neon',
    bgTop: '#161328',
    bgBot: '#090713',
    borderOuter: '#35e8ff',
    borderInner: '#ff3fb4',
    inkPrimary: '#f0f9ff',
    inkBam: '#3effa8',
    inkCrak: '#ff3fb4',
    inkDot: '#35e8ff',
    inkAccent: '#ffe24a',
    inkGold: '#ffe24a',
    font: '900 94px "Segoe UI", system-ui, sans-serif',
    glow: '#35e8ff',
  },
  watercolor: {
    id: 'watercolor',
    bgTop: '#fffcf6',
    bgBot: '#ede4d5',
    borderOuter: 'rgba(72, 118, 124, 0.45)',
    borderInner: 'rgba(182, 86, 118, 0.45)',
    inkPrimary: '#243542',
    inkBam: '#25704f',
    inkCrak: '#b53147',
    inkDot: '#2c6094',
    inkAccent: '#cc7431',
    inkGold: '#ba892e',
    font: '800 92px Georgia, "Palatino Linotype", serif',
    halo: 'rgba(255, 252, 246, 0.94)',
  },
};

export function drawBoutiqueTileFace(
  ctx: CanvasRenderingContext2D,
  tile: Tile,
  id: BoutiqueSetId,
): void {
  const th = BOUTIQUE_THEMES[id];
  drawSurfaceAndBorder(ctx, th);

  const label = getTileIndexLabel(tile);
  const idxColor =
    tile.type === 'suit'
      ? tile.suit === 'bams'
        ? th.inkBam
        : tile.suit === 'craks'
          ? th.inkCrak
          : th.inkDot
      : tile.type === 'wind'
        ? tile.wind === 'east'
          ? th.inkCrak
          : th.inkPrimary
        : tile.type === 'dragon'
          ? tile.dragon === 'red'
            ? th.inkCrak
            : tile.dragon === 'green'
              ? th.inkBam
              : th.inkDot
          : th.inkCrak;

  drawCornerIndex(ctx, label, {
    color: idxColor,
    haloColor: th.halo,
    glowColor: th.id === 'neon' ? idxColor : undefined,
    font: th.font,
  });

  if (tile.type === 'suit') {
    if (tile.suit === 'bams') drawBoutiqueBams(ctx, tile.value, th);
    else if (tile.suit === 'craks') drawBoutiqueCraks(ctx, tile.value, th);
    else drawBoutiqueDots(ctx, tile.value, th);
  } else if (tile.type === 'wind') {
    drawBoutiqueWind(ctx, tile.wind, th);
  } else if (tile.type === 'dragon') {
    drawBoutiqueDragon(ctx, tile.dragon, th);
  } else if (tile.type === 'flower') {
    drawBoutiqueFlower(ctx, tile.value, th);
  } else {
    drawBoutiqueJoker(ctx, th);
  }
}

function drawSurfaceAndBorder(ctx: CanvasRenderingContext2D, th: BoutiqueTheme): void {
  const bg = ctx.createLinearGradient(0, 0, 0, FACE_H);
  bg.addColorStop(0, th.bgTop);
  bg.addColorStop(1, th.bgBot);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, FACE_W, FACE_H);

  // Set-unique substrate texture & border geometry
  if (th.id === 'bakelite') {
    // Warm amber phenolic resin marbling swirls
    ctx.strokeStyle = 'rgba(130, 68, 12, 0.14)';
    ctx.lineWidth = 18;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 90 + i * 95);
      ctx.bezierCurveTo(160, 40 + i * 90, 350, 150 + i * 90, FACE_W, 75 + i * 95);
      ctx.stroke();
    }
    // Stepped Art Deco corner brackets
    ctx.strokeStyle = th.borderOuter;
    ctx.lineWidth = 7;
    ctx.strokeRect(22, 22, FACE_W - 44, FACE_H - 44);
    ctx.strokeStyle = th.inkGold;
    ctx.lineWidth = 3;
    ctx.strokeRect(34, 34, FACE_W - 68, FACE_H - 68);
  } else if (th.id === 'jade') {
    // Mottled mineral stone translucency pockets
    for (let i = 0; i < 8; i++) {
      const gx = ((i * 137) % 380) + 64;
      const gy = ((i * 199) % 520) + 80;
      const rad = ctx.createRadialGradient(gx, gy, 10, gx, gy, 130);
      rad.addColorStop(0, i % 2 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(22, 82, 48, 0.1)');
      rad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, FACE_W, FACE_H);
    }
    ctx.strokeStyle = th.borderOuter;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(22, 22, FACE_W - 44, FACE_H - 44, 24);
    ctx.stroke();
    ctx.strokeStyle = th.borderInner;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(25, 25, FACE_W - 50, FACE_H - 50, 22);
    ctx.stroke();
  } else if (th.id === 'onyx') {
    // Obsidian gloss + 24K Gold leaf corner diamond inlay
    ctx.strokeStyle = th.borderOuter;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(24, 24, FACE_W - 48, FACE_H - 48, 22);
    ctx.stroke();
    ctx.strokeStyle = th.borderInner;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(34, 34, FACE_W - 68, FACE_H - 68, 16);
    ctx.stroke();
    ctx.fillStyle = th.inkGold;
    for (const [x, y] of [
      [FACE_W - 44, 44],
      [44, FACE_H - 44],
      [FACE_W - 44, FACE_H - 44],
    ]) {
      ctx.beginPath();
      ctx.moveTo(x, y - 9);
      ctx.lineTo(x + 9, y);
      ctx.lineTo(x, y + 9);
      ctx.lineTo(x - 9, y);
      ctx.closePath();
      ctx.fill();
    }
  } else if (th.id === 'rose') {
    // Delicate crystalline rose quartz veins & rose-gold hairline frame
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(20, 180);
    ctx.bezierCurveTo(180, 240, 310, 140, FACE_W - 20, 220);
    ctx.moveTo(20, 490);
    ctx.bezierCurveTo(210, 420, 340, 520, FACE_W - 20, 450);
    ctx.stroke();

    ctx.strokeStyle = th.borderInner;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(26, 26, FACE_W - 52, FACE_H - 52, 26);
    ctx.stroke();
  } else if (th.id === 'neon') {
    // Dark synthwave cyber grid + double-pass neon cyan tube border
    ctx.strokeStyle = 'rgba(53, 232, 255, 0.1)';
    ctx.lineWidth = 1.5;
    for (let x = 40; x < FACE_W; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 24);
      ctx.lineTo(x, FACE_H - 24);
      ctx.stroke();
    }
    for (let y = 40; y < FACE_H; y += 48) {
      ctx.beginPath();
      ctx.moveTo(24, y);
      ctx.lineTo(FACE_W - 24, y);
      ctx.stroke();
    }
    drawNeonStroke(ctx, th.borderOuter, 6, () => {
      ctx.beginPath();
      ctx.roundRect(22, 22, FACE_W - 44, FACE_H - 44, 24);
    });
  } else if (th.id === 'watercolor') {
    // Soft wet-on-wet pastel washes near corners
    for (const [wx, wy, col] of [
      [420, 90, 'rgba(220, 115, 142, 0.14)'],
      [90, 580, 'rgba(82, 128, 173, 0.14)'],
      [410, 570, 'rgba(69, 138, 108, 0.14)'],
    ] as Array<[number, number, string]>) {
      const wash = ctx.createRadialGradient(wx, wy, 10, wx, wy, 150);
      wash.addColorStop(0, col);
      wash.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, FACE_W, FACE_H);
    }
    ctx.strokeStyle = th.borderOuter;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(26, 26, FACE_W - 52, FACE_H - 52, 26);
    ctx.stroke();
  } else {
    // Ivory traditional double recessed border
    ctx.strokeStyle = th.borderOuter;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.roundRect(22, 22, FACE_W - 44, FACE_H - 44, 24);
    ctx.stroke();
    ctx.strokeStyle = th.borderInner;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(32, 32, FACE_W - 64, FACE_H - 64, 16);
    ctx.stroke();
  }
}

function drawNeonStroke(
  ctx: CanvasRenderingContext2D,
  color: string,
  width: number,
  buildPath: () => void,
): void {
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = 18;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  buildPath();
  ctx.stroke();

  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = Math.max(1.8, width * 0.34);
  buildPath();
  ctx.stroke();
  ctx.restore();
}

function drawBoutiqueStalk(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  h: number,
  color: string,
  th: BoutiqueTheme,
): void {
  const w = th.id === 'rose' ? 18 : Math.max(24, Math.min(34, h * 0.19));
  ctx.save();
  ctx.translate(x, y);

  if (th.id === 'neon') {
    // Glowing segmented plasma laser rod with twin circuit collar nodes
    drawNeonStroke(ctx, color, 5.5, () => {
      ctx.beginPath();
      ctx.roundRect(-w * 0.44, -h / 2, w * 0.88, h, w * 0.44);
    });
    drawNeonStroke(ctx, th.inkGold, 3.5, () => {
      ctx.beginPath();
      for (const ny of [-h * 0.28, h * 0.28]) {
        ctx.moveTo(-w * 0.72, ny);
        ctx.lineTo(w * 0.72, ny);
      }
      ctx.moveTo(0, -h * 0.38);
      ctx.lineTo(0, h * 0.38);
    });
    ctx.restore();
    return;
  }

  if (th.id === 'rose') {
    // Copperplate botanical reed with twin curling leaves & rosebud center node
    ctx.strokeStyle = color;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, w / 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.45);
    ctx.lineTo(0, h * 0.45);
    ctx.strokeStyle = th.inkGold;
    ctx.lineWidth = 2;
    ctx.stroke();
    // Delicate side leaf shoots
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-w * 0.5, -h * 0.18);
    ctx.quadraticCurveTo(-w * 1.45, -h * 0.34, -w * 0.85, -h * 0.44);
    ctx.moveTo(w * 0.5, h * 0.18);
    ctx.quadraticCurveTo(w * 1.45, h * 0.02, w * 0.85, -h * 0.08);
    ctx.stroke();
    // Tiny rosebud node at center
    ctx.fillStyle = th.inkCrak;
    ctx.beginPath();
    ctx.arc(0, 0, w * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = th.inkGold;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (th.id === 'bakelite') {
    // Stepped fluted 1930s Art Deco column with chevron brass bands
    const bw = w * 1.05;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-bw * 0.58, -h / 2);
    ctx.lineTo(bw * 0.58, -h / 2);
    ctx.lineTo(bw * 0.44, -h * 0.36);
    ctx.lineTo(bw * 0.44, h * 0.36);
    ctx.lineTo(bw * 0.58, h / 2);
    ctx.lineTo(-bw * 0.58, h / 2);
    ctx.lineTo(-bw * 0.44, h * 0.36);
    ctx.lineTo(-bw * 0.44, -h * 0.36);
    ctx.closePath();
    ctx.fill();

    // Vertical Deco fluting
    ctx.strokeStyle = th.inkGold;
    ctx.lineWidth = 2.6;
    for (const fx of [-bw * 0.16, bw * 0.16]) {
      ctx.beginPath();
      ctx.moveTo(fx, -h * 0.34);
      ctx.lineTo(fx, h * 0.34);
      ctx.stroke();
    }
    // Stepped Deco chevron collar at center
    ctx.fillStyle = th.inkGold;
    ctx.beginPath();
    ctx.moveTo(-bw * 0.68, 0);
    ctx.lineTo(0, -10);
    ctx.lineTo(bw * 0.68, 0);
    ctx.lineTo(0, 10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = th.borderOuter;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (th.id === 'jade') {
    // Carved stone celadon bamboo with relief bevel highlight & knotted stone joints
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.beginPath();
    ctx.roundRect(-w / 2 - 3, -h / 2 - 3, w, h, w * 0.45);
    ctx.fill();
    ctx.fillStyle = 'rgba(12, 38, 23, 0.22)';
    ctx.beginPath();
    ctx.roundRect(-w / 2 + 3, -h / 2 + 3, w, h, w * 0.45);
    ctx.fill();

    const jg = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
    jg.addColorStop(0, color);
    jg.addColorStop(0.35, 'rgba(255,255,255,0.3)');
    jg.addColorStop(0.55, color);
    jg.addColorStop(1, color);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, w * 0.45);
    ctx.fill();
    ctx.fillStyle = jg;
    ctx.fill();

    // Carved stone ruyi notch collars
    for (const ny of [-h * 0.38, 0, h * 0.38]) {
      ctx.fillStyle = th.bgTop;
      ctx.beginPath();
      ctx.ellipse(0, ny, w * 0.72, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (th.id === 'onyx') {
    // Lacquered obsidian-and-gem stalk with 24K gold wire rim & faceted diamond nodes
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(-w * 0.44, -h / 2, w * 0.88, h, w * 0.44);
    ctx.fill();
    ctx.strokeStyle = th.inkGold;
    ctx.lineWidth = 3.5;
    ctx.stroke();

    // Gold vertical filigree spine
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.42);
    ctx.lineTo(0, h * 0.42);
    ctx.lineWidth = 2;
    ctx.stroke();

    for (const ny of [-h * 0.38, 0, h * 0.38]) {
      ctx.fillStyle = th.inkGold;
      ctx.beginPath();
      ctx.moveTo(0, ny - 8);
      ctx.lineTo(w * 0.68, ny);
      ctx.lineTo(0, ny + 8);
      ctx.lineTo(-w * 0.68, ny);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (th.id === 'watercolor') {
    // Expressive sumi-wash bamboo brush strokes with wet-edge darker pigment & painted leaf
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(-w * 0.56, -h / 2 - 2, w * 1.12, h + 4, w * 0.55);
    ctx.fill();

    ctx.globalAlpha = 0.86;
    // Two organic brush segments with a dry-brush gap at the center joint
    for (const [y0, y1] of [
      [-h / 2, -5],
      [5, h / 2],
    ]) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(-w * 0.44, y0 + 6);
      ctx.quadraticCurveTo(-w * 0.34, (y0 + y1) / 2, -w * 0.46, y1 - 4);
      ctx.lineTo(w * 0.46, y1 - 4);
      ctx.quadraticCurveTo(w * 0.34, (y0 + y1) / 2, w * 0.44, y0 + 6);
      ctx.closePath();
      ctx.fill();
    }
    // Painted dark-ink joint crescent
    ctx.strokeStyle = th.inkPrimary;
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-w * 0.64, -2);
    ctx.quadraticCurveTo(0, 5, w * 0.64, -2);
    ctx.stroke();
    // Soft painted bamboo leaf
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.ellipse(w * 0.62, -h * 0.14, 14, 5, -0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // Classic Ivory: carved heirloom hourglass bamboo with crisp twin side shoots
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-w * 0.54, -h / 2);
  ctx.lineTo(w * 0.54, -h / 2);
  ctx.quadraticCurveTo(w * 0.34, -h * 0.22, w * 0.52, 0);
  ctx.quadraticCurveTo(w * 0.34, h * 0.22, w * 0.54, h / 2);
  ctx.lineTo(-w * 0.54, h / 2);
  ctx.quadraticCurveTo(-w * 0.34, h * 0.22, -w * 0.52, 0);
  ctx.quadraticCurveTo(-w * 0.34, -h * 0.22, -w * 0.54, -h / 2);
  ctx.closePath();
  ctx.fill();

  // Crisp ivory sheen flute
  ctx.strokeStyle = th.bgTop;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -h * 0.34);
  ctx.lineTo(0, -10);
  ctx.moveTo(0, 10);
  ctx.lineTo(0, h * 0.34);
  ctx.stroke();

  // Classic carved twin collar rings
  for (const ny of [-h * 0.44, 0, h * 0.44]) {
    ctx.fillStyle = th.bgTop;
    ctx.beginPath();
    ctx.roundRect(-w * 0.72, ny - 5, w * 1.44, 10, 5);
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.restore();
}

function drawBoutiqueBams(
  ctx: CanvasRenderingContext2D,
  value: number,
  th: BoutiqueTheme,
): void {
  if (value === 1) {
    drawBoutiqueOneBam(ctx, th);
    return;
  }
  const stalkH = value >= 7 ? 124 : 162;
  for (const pip of BAM_LAYOUTS[value]) {
    const color = pip.accent
      ? th.inkCrak
      : pip.group === 2
        ? th.inkDot
        : th.inkBam;
    drawBoutiqueStalk(ctx, CX + pip.dx, CY + pip.dy, stalkH, color, th);
  }
}

function drawBoutiqueOneBam(ctx: CanvasRenderingContext2D, th: BoutiqueTheme): void {
  ctx.save();
  ctx.translate(CX, CY);

  if (th.id === 'neon') {
    // Cyber-Phoenix in Glowing Cyan + Magenta + Gold Tubes
    drawNeonStroke(ctx, th.inkBam, 6, () => {
      ctx.beginPath();
      ctx.moveTo(-128, 104);
      ctx.lineTo(-42, 74);
      ctx.lineTo(42, 74);
      ctx.lineTo(128, 104);
    });
    // Swept angular neon wings
    drawNeonStroke(ctx, th.inkDot, 5.5, () => {
      ctx.beginPath();
      ctx.moveTo(-12, 16);
      ctx.lineTo(-132, -74);
      ctx.lineTo(-94, 4);
      ctx.lineTo(-116, 42);
      ctx.lineTo(-22, 48);
      ctx.closePath();
    });
    // Core torso & head
    drawNeonStroke(ctx, th.inkCrak, 5.5, () => {
      ctx.beginPath();
      ctx.moveTo(-22, 62);
      ctx.lineTo(-10, -48);
      ctx.lineTo(28, -96);
      ctx.lineTo(88, -82);
      ctx.lineTo(46, -54);
      ctx.lineTo(48, 36);
      ctx.closePath();
    });
    // Cyber visor & crest
    drawNeonStroke(ctx, th.inkGold, 4, () => {
      ctx.beginPath();
      ctx.moveTo(16, -104);
      ctx.lineTo(-8, -146);
      ctx.moveTo(32, -104);
      ctx.lineTo(36, -144);
      ctx.moveTo(22, -80);
      ctx.lineTo(48, -80);
    });
    ctx.restore();
    return;
  }

  if (th.id === 'rose') {
    // Fine-line Botanical Hummingbird hovering at a rosebud branch
    ctx.strokeStyle = th.inkBam;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-128, 118);
    ctx.quadraticCurveTo(0, 68, 122, -42);
    ctx.stroke();

    // Rosebud bloom at branch tip
    ctx.strokeStyle = th.inkCrak;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(118, -56, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(118, -56, 10, 0, Math.PI * 2);
    ctx.stroke();

    // Hummingbird body & sweeping twin wings
    ctx.strokeStyle = th.inkCrak;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.ellipse(-18, 4, 34, 58, 0.42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = th.inkGold;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-26, -24);
    ctx.quadraticCurveTo(-132, -124, -122, -28);
    ctx.quadraticCurveTo(-84, 6, -24, 10);
    ctx.stroke();
    // Tail feathers
    ctx.beginPath();
    ctx.moveTo(-42, 48);
    ctx.lineTo(-96, 118);
    ctx.moveTo(-30, 56);
    ctx.lineTo(-68, 126);
    ctx.stroke();
    // Head & long needle beak sipping the rose
    ctx.strokeStyle = th.inkBam;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(16, -54, 24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(38, -58);
    ctx.lineTo(100, -58);
    ctx.stroke();
    ctx.fillStyle = th.inkPrimary;
    ctx.beginPath();
    ctx.arc(24, -58, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (th.id === 'bakelite') {
    // 1930s Art Deco Geometric Sunbird with stepped fan wings & sunburst tail
    // Radiating Deco sunburst tail behind body
    for (let i = -3; i <= 3; i++) {
      const a = -0.35 + i * 0.22;
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = i % 2 === 0 ? th.inkCrak : th.inkDot;
      ctx.beginPath();
      ctx.moveTo(0, 18);
      ctx.lineTo(-16, 136);
      ctx.lineTo(16, 136);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    // Stepped Deco plinth perch
    ctx.fillStyle = th.borderOuter;
    ctx.fillRect(-118, 106, 236, 16);
    ctx.fillStyle = th.inkGold;
    ctx.fillRect(-94, 96, 188, 10);

    // Angular Deco bird body
    ctx.fillStyle = th.inkBam;
    ctx.beginPath();
    ctx.moveTo(-42, 74);
    ctx.lineTo(-66, -12);
    ctx.lineTo(-12, -74);
    ctx.lineTo(52, -32);
    ctx.lineTo(44, 74);
    ctx.closePath();
    ctx.fill();

    // Stepped gold wing chevrons
    ctx.fillStyle = th.inkGold;
    for (let s = 0; s < 3; s++) {
      ctx.fillRect(-52 + s * 10, -24 + s * 22, 62 - s * 10, 11);
    }

    // Geometric head + sharp beak + Deco crown
    ctx.fillStyle = th.inkDot;
    ctx.beginPath();
    ctx.arc(24, -84, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = th.inkGold;
    ctx.beginPath();
    ctx.moveTo(52, -96);
    ctx.lineTo(110, -82);
    ctx.lineTo(52, -68);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = th.inkCrak;
    ctx.beginPath();
    ctx.moveTo(4, -112);
    ctx.lineTo(24, -152);
    ctx.lineTo(44, -112);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = th.inkGold;
    ctx.beginPath();
    ctx.arc(34, -88, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (th.id === 'jade') {
    // Carved Imperial Jade Relief Phoenix with S-curved ribbon tail & cloud scroll
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-124, 116);
    ctx.bezierCurveTo(-50, 80, 50, 140, 124, 102);
    ctx.stroke();
    ctx.strokeStyle = th.inkBam;
    ctx.lineWidth = 7;
    ctx.stroke();

    // Flowing S-curved jade phoenix tail ribbons
    for (const [off, col] of [
      [-24, th.inkBam],
      [0, th.inkDot],
      [24, th.inkGold],
    ] as Array<[number, string]>) {
      ctx.strokeStyle = col;
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-24, 42);
      ctx.bezierCurveTo(-116 + off, 70, -132 + off, -26, -64 + off, -108);
      ctx.stroke();
    }

    // Carved oval torso with celadon relief rim
    ctx.fillStyle = th.inkBam;
    ctx.beginPath();
    ctx.ellipse(4, 12, 54, 70, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Wing spiral motif
    ctx.strokeStyle = th.inkGold;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(-2, 16, 26, 0.3, Math.PI * 1.65);
    ctx.stroke();

    // Graceful neck, head, crest & beak
    ctx.fillStyle = th.inkDot;
    ctx.beginPath();
    ctx.arc(34, -84, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = th.inkCrak;
    ctx.beginPath();
    ctx.moveTo(22, -114);
    ctx.quadraticCurveTo(-8, -148, 38, -138);
    ctx.quadraticCurveTo(64, -124, 48, -108);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = th.inkGold;
    ctx.beginPath();
    ctx.moveTo(64, -90);
    ctx.lineTo(112, -76);
    ctx.lineTo(62, -66);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = th.bgTop;
    ctx.beginPath();
    ctx.arc(44, -88, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (th.id === 'onyx') {
    // 24K Gold-Leaf Imperial Firebird on Obsidian
    // Sweeping gold-rimmed spread wings
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1);
      ctx.fillStyle = th.inkCrak;
      ctx.beginPath();
      ctx.moveTo(10, -10);
      ctx.quadraticCurveTo(118, -108, 146, -18);
      ctx.quadraticCurveTo(108, 42, 22, 42);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = th.inkGold;
      ctx.lineWidth = 4.5;
      ctx.stroke();
      // Gold feather ribs
      for (const fy of [-36, -10, 14]) {
        ctx.beginPath();
        ctx.moveTo(24, fy + 16);
        ctx.lineTo(116, fy - 12);
        ctx.lineWidth = 2.6;
        ctx.stroke();
      }
      ctx.restore();
    }

    // Diamond-tailed plume
    ctx.fillStyle = th.inkBam;
    ctx.beginPath();
    ctx.moveTo(0, 34);
    ctx.lineTo(42, 134);
    ctx.lineTo(0, 114);
    ctx.lineTo(-42, 134);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = th.inkGold;
    ctx.lineWidth = 4;
    ctx.stroke();

    // Central emerald-gold torso & crowned head
    ctx.fillStyle = th.inkDot;
    ctx.beginPath();
    ctx.ellipse(0, 4, 38, 62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = th.inkGold;
    ctx.lineWidth = 4.5;
    ctx.stroke();

    ctx.fillStyle = th.inkGold;
    ctx.beginPath();
    ctx.arc(0, -82, 30, 0, Math.PI * 2);
    ctx.fill();
    // 3-prong imperial crown
    ctx.beginPath();
    ctx.moveTo(-24, -106);
    ctx.lineTo(-34, -142);
    ctx.lineTo(-6, -118);
    ctx.lineTo(0, -152);
    ctx.lineTo(6, -118);
    ctx.lineTo(34, -142);
    ctx.lineTo(24, -106);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = th.bgBot;
    ctx.beginPath();
    ctx.arc(-10, -84, 5, 0, Math.PI * 2);
    ctx.arc(10, -84, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (th.id === 'watercolor') {
    // Soft Painted Watercolor Bluebird on a Sumi Blossom Twig
    ctx.strokeStyle = th.inkPrimary;
    ctx.globalAlpha = 0.72;
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-134, 112);
    ctx.quadraticCurveTo(0, 74, 134, 96);
    ctx.stroke();

    // Soft blush & sky-blue watercolor washes for body
    ctx.globalAlpha = 0.82;
    ctx.fillStyle = th.inkDot;
    ctx.beginPath();
    ctx.ellipse(-10, 12, 68, 56, -0.25, 0, Math.PI * 2);
    ctx.fill();

    // Warm rose-wash breast
    ctx.globalAlpha = 0.75;
    ctx.fillStyle = th.inkCrak;
    ctx.beginPath();
    ctx.ellipse(18, 28, 42, 34, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Swept painted tail & wing wash
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = th.inkBam;
    ctx.beginPath();
    ctx.ellipse(-86, 48, 44, 20, -0.45, 0, Math.PI * 2);
    ctx.fill();

    // Head & beak
    ctx.fillStyle = th.inkDot;
    ctx.beginPath();
    ctx.arc(38, -56, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = th.inkGold;
    ctx.beginPath();
    ctx.moveTo(68, -62);
    ctx.lineTo(114, -50);
    ctx.lineTo(68, -40);
    ctx.closePath();
    ctx.fill();

    // Painted blossom accents on twig
    for (const [bx, by] of [
      [-94, 94],
      [96, 86],
    ]) {
      ctx.fillStyle = th.inkAccent;
      ctx.globalAlpha = 0.78;
      ctx.beginPath();
      ctx.arc(bx, by, 14, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    ctx.fillStyle = th.inkPrimary;
    ctx.beginPath();
    ctx.arc(48, -60, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // Classic Ivory: Traditional Heirloom Peacock with Fanned Eye-Feather Tail
  ctx.strokeStyle = th.inkBam;
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-128, 118);
  ctx.quadraticCurveTo(0, 92, 128, 118);
  ctx.stroke();

  // Fanned peacock tail with 5 eye-spot plumes
  for (let i = -2; i <= 2; i++) {
    const ang = -0.35 + i * 0.28;
    ctx.save();
    ctx.rotate(ang);
    ctx.fillStyle = th.inkBam;
    ctx.beginPath();
    ctx.ellipse(0, -82, 20, 74, 0, 0, Math.PI * 2);
    ctx.fill();
    // Peacock eye-spot
    ctx.fillStyle = th.inkGold;
    ctx.beginPath();
    ctx.ellipse(0, -126, 13, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = th.inkDot;
    ctx.beginPath();
    ctx.ellipse(0, -128, 7, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Sculpted peacock body & crimson wing
  ctx.fillStyle = th.inkDot;
  ctx.beginPath();
  ctx.ellipse(8, 34, 48, 60, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = th.inkCrak;
  ctx.beginPath();
  ctx.ellipse(-6, 36, 26, 38, -0.35, 0, Math.PI * 2);
  ctx.fill();

  // Slender neck, head, beaded crest & beak
  ctx.strokeStyle = th.inkDot;
  ctx.lineWidth = 24;
  ctx.beginPath();
  ctx.moveTo(22, -14);
  ctx.quadraticCurveTo(36, -54, 28, -82);
  ctx.stroke();

  ctx.fillStyle = th.inkDot;
  ctx.beginPath();
  ctx.arc(28, -88, 28, 0, Math.PI * 2);
  ctx.fill();
  // 3 beaded crest plumes
  ctx.strokeStyle = th.inkGold;
  ctx.lineWidth = 3.5;
  for (const [cx, cy] of [
    [10, -138],
    [26, -146],
    [42, -136],
  ]) {
    ctx.beginPath();
    ctx.moveTo(26, -112);
    ctx.lineTo(cx, cy);
    ctx.stroke();
    ctx.fillStyle = th.inkGold;
    ctx.beginPath();
    ctx.arc(cx, cy, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = th.inkGold;
  ctx.beginPath();
  ctx.moveTo(52, -94);
  ctx.lineTo(96, -82);
  ctx.lineTo(52, -74);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(36, -90, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(38, -90, 3.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawBoutiqueCraks(
  ctx: CanvasRenderingContext2D,
  value: number,
  th: BoutiqueTheme,
): void {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (th.id === 'neon') {
    // Double-pass glowing synthwave neon-outlined numeral + hot-magenta 萬 + circuit bar
    ctx.font = '900 176px "Segoe UI", "Microsoft YaHei", sans-serif';
    ctx.shadowColor = th.inkDot;
    ctx.shadowBlur = 20;
    ctx.strokeStyle = th.inkDot;
    ctx.lineWidth = 9;
    ctx.strokeText(CHINESE_NUMS[value], CX, 224);
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(CHINESE_NUMS[value], CX, 224);

    // Circuit-trace divider
    drawNeonStroke(ctx, th.inkGold, 4, () => {
      ctx.beginPath();
      ctx.moveTo(CX - 118, 354);
      ctx.lineTo(CX - 28, 354);
      ctx.lineTo(CX - 14, 342);
      ctx.lineTo(CX + 14, 366);
      ctx.lineTo(CX + 28, 354);
      ctx.lineTo(CX + 118, 354);
    });
    for (const nx of [CX - 122, CX + 122]) {
      ctx.fillStyle = th.inkGold;
      ctx.beginPath();
      ctx.arc(nx, 354, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.font = '900 198px "Segoe UI", "Microsoft YaHei", sans-serif';
    ctx.shadowColor = th.inkCrak;
    ctx.shadowBlur = 22;
    ctx.strokeStyle = th.inkCrak;
    ctx.lineWidth = 9;
    ctx.strokeText('萬', CX, 506);
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffe4f2';
    ctx.fillText('萬', CX, 506);
    ctx.restore();
    return;
  }

  if (th.id === 'bakelite') {
    // 1930s Art Deco bracketed numeral + 萬 with stepped brass chevron bar
    ctx.strokeStyle = th.borderOuter;
    ctx.lineWidth = 5;
    // Top & bottom Deco stepped brackets
    ctx.beginPath();
    ctx.moveTo(CX - 118, 160);
    ctx.lineTo(CX - 118, 128);
    ctx.lineTo(CX + 118, 128);
    ctx.lineTo(CX + 118, 160);
    ctx.moveTo(CX - 118, 560);
    ctx.lineTo(CX - 118, 592);
    ctx.lineTo(CX + 118, 592);
    ctx.lineTo(CX + 118, 560);
    ctx.stroke();

    ctx.fillStyle = th.inkPrimary;
    ctx.font = '900 172px "Trebuchet MS", "Microsoft YaHei", sans-serif';
    ctx.fillText(CHINESE_NUMS[value], CX, 232);

    // Wide stepped brass Deco bar
    ctx.fillStyle = th.inkGold;
    ctx.beginPath();
    ctx.moveTo(CX - 112, 354);
    ctx.lineTo(CX - 34, 344);
    ctx.lineTo(CX, 336);
    ctx.lineTo(CX + 34, 344);
    ctx.lineTo(CX + 112, 354);
    ctx.lineTo(CX + 34, 364);
    ctx.lineTo(CX, 372);
    ctx.lineTo(CX - 34, 364);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = th.borderOuter;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = th.inkCrak;
    ctx.font = '900 194px "Trebuchet MS", "Microsoft YaHei", sans-serif';
    ctx.fillText('萬', CX, 496);
    ctx.restore();
    return;
  }

  if (th.id === 'jade') {
    // Intaglio carved stone calligraphy with white-bevel highlight offset & carved cloud scroll
    ctx.font = '800 176px "Noto Serif SC", "PingFang SC", "Microsoft YaHei", serif';
    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    ctx.fillText(CHINESE_NUMS[value], CX - 3, 225);
    ctx.fillStyle = th.inkPrimary;
    ctx.fillText(CHINESE_NUMS[value], CX, 228);

    // Carved ruyi cloud-scroll divider
    ctx.strokeStyle = th.inkGold;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(CX - 98, 354);
    ctx.quadraticCurveTo(CX - 54, 334, CX - 20, 354);
    ctx.quadraticCurveTo(CX, 368, CX + 20, 354);
    ctx.quadraticCurveTo(CX + 54, 334, CX + 98, 354);
    ctx.stroke();
    ctx.fillStyle = th.inkBam;
    ctx.beginPath();
    ctx.arc(CX, 354, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '800 196px "Noto Serif SC", "PingFang SC", "Microsoft YaHei", serif';
    ctx.fillStyle = 'rgba(255,255,255,0.62)';
    ctx.fillText('萬', CX - 3, 501);
    ctx.fillStyle = th.inkCrak;
    ctx.fillText('萬', CX, 504);
    ctx.restore();
    return;
  }

  if (th.id === 'onyx') {
    // 24K Gold-rimmed numeral + crimson-and-gold 萬 + diamond filigree divider
    ctx.font = '800 176px "Noto Serif SC", "PingFang SC", "Microsoft YaHei", serif';
    ctx.strokeStyle = th.inkGold;
    ctx.lineWidth = 4;
    ctx.strokeText(CHINESE_NUMS[value], CX, 226);
    ctx.fillStyle = th.inkPrimary;
    ctx.fillText(CHINESE_NUMS[value], CX, 226);

    // Gold diamond filigree bar
    ctx.strokeStyle = th.inkGold;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(CX - 110, 354);
    ctx.lineTo(CX + 110, 354);
    ctx.stroke();
    for (const [dx, sz] of [
      [CX - 66, 8],
      [CX, 15],
      [CX + 66, 8],
    ]) {
      ctx.fillStyle = th.inkGold;
      ctx.beginPath();
      ctx.moveTo(dx, 354 - sz);
      ctx.lineTo(dx + sz, 354);
      ctx.lineTo(dx, 354 + sz);
      ctx.lineTo(dx - sz, 354);
      ctx.closePath();
      ctx.fill();
    }

    ctx.font = '800 198px "Noto Serif SC", "PingFang SC", "Microsoft YaHei", serif';
    ctx.strokeStyle = th.inkGold;
    ctx.lineWidth = 3.5;
    ctx.strokeText('萬', CX, 506);
    ctx.fillStyle = th.inkCrak;
    ctx.fillText('萬', CX, 506);
    ctx.restore();
    return;
  }

  if (th.id === 'rose') {
    // Delicate calligraphic ink with rose-gold botanical vine flourishes & tiny blossom
    ctx.font = '700 172px "Noto Serif SC", Georgia, "Palatino Linotype", serif';
    ctx.fillStyle = th.inkPrimary;
    ctx.fillText(CHINESE_NUMS[value], CX, 224);

    // Fine-line botanical vine flourish divider
    ctx.strokeStyle = th.inkGold;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(CX - 112, 354);
    ctx.bezierCurveTo(CX - 68, 336, CX - 36, 372, CX - 14, 354);
    ctx.moveTo(CX + 14, 354);
    ctx.bezierCurveTo(CX + 36, 336, CX + 68, 372, CX + 112, 354);
    ctx.stroke();
    ctx.fillStyle = th.inkCrak;
    ctx.beginPath();
    ctx.arc(CX, 354, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = th.bgTop;
    ctx.beginPath();
    ctx.arc(CX, 354, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '700 194px "Noto Serif SC", Georgia, "Palatino Linotype", serif';
    ctx.fillStyle = th.inkCrak;
    ctx.fillText('萬', CX, 504);
    ctx.restore();
    return;
  }

  if (th.id === 'watercolor') {
    // Loose hand-brushed calligraphy with soft wet-ink halo & gold watercolor splash divider
    const splash = ctx.createRadialGradient(CX, 354, 8, CX, 354, 118);
    splash.addColorStop(0, 'rgba(181, 134, 45, 0.34)');
    splash.addColorStop(0.65, 'rgba(196, 94, 128, 0.16)');
    splash.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = splash;
    ctx.fillRect(CX - 130, 314, 260, 80);

    ctx.globalAlpha = 0.24;
    ctx.fillStyle = th.inkPrimary;
    ctx.font = '800 180px "Noto Serif SC", "PingFang SC", serif';
    ctx.fillText(CHINESE_NUMS[value], CX + 3, 230);
    ctx.globalAlpha = 0.94;
    ctx.font = '800 174px "Noto Serif SC", "PingFang SC", serif';
    ctx.fillText(CHINESE_NUMS[value], CX, 226);

    // Tapered brushstroke horizontal swipe
    ctx.strokeStyle = th.inkGold;
    ctx.globalAlpha = 0.8;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(CX - 86, 356);
    ctx.quadraticCurveTo(CX, 346, CX + 88, 354);
    ctx.stroke();

    ctx.globalAlpha = 0.22;
    ctx.fillStyle = th.inkCrak;
    ctx.font = '800 202px "Noto Serif SC", "PingFang SC", serif';
    ctx.fillText('萬', CX + 3, 508);
    ctx.globalAlpha = 0.94;
    ctx.font = '800 196px "Noto Serif SC", "PingFang SC", serif';
    ctx.fillText('萬', CX, 504);
    ctx.restore();
    return;
  }

  // Classic Ivory: crisp serif calligraphy with twin scholar scroll bars & vermilion chop seal
  ctx.fillStyle = th.inkPrimary;
  ctx.font = '800 176px "Noto Serif SC", "PingFang SC", "Microsoft YaHei", serif';
  ctx.fillText(CHINESE_NUMS[value], CX, 226);

  ctx.strokeStyle = th.inkGold;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(CX - 94, 354);
  ctx.lineTo(CX - 22, 354);
  ctx.moveTo(CX + 22, 354);
  ctx.lineTo(CX + 94, 354);
  ctx.stroke();

  // Traditional small vermilion chop-seal square at center
  ctx.fillStyle = th.inkCrak;
  ctx.beginPath();
  ctx.roundRect(CX - 12, 342, 24, 24, 4);
  ctx.fill();
  ctx.fillStyle = th.bgTop;
  ctx.beginPath();
  ctx.arc(CX, 354, 4.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = th.inkCrak;
  ctx.font = '800 198px "Noto Serif SC", "PingFang SC", "Microsoft YaHei", serif';
  ctx.fillText('萬', CX, 506);
  ctx.restore();
}

function drawBoutiqueDotPip(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  col: string,
  th: BoutiqueTheme,
  isOneDot = false,
): void {
  ctx.save();
  ctx.translate(x, y);

  if (th.id === 'neon') {
    // Glowing Synthwave Radar / Vinyl Disc with equalizer ticks
    drawNeonStroke(ctx, col, isOneDot ? 8 : 5.5, () => {
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2);
    });
    // Dashed inner equalizer ring
    ctx.save();
    ctx.setLineDash([r * 0.24, r * 0.16]);
    ctx.strokeStyle = col;
    ctx.lineWidth = Math.max(3, r * 0.08);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    // 4 glowing reticle ticks
    if (isOneDot || r >= 46) {
      drawNeonStroke(ctx, th.inkGold, isOneDot ? 4.5 : 2.8, () => {
        ctx.beginPath();
        for (let i = 0; i < 4; i++) {
          const a = (i * Math.PI) / 2;
          ctx.moveTo(Math.cos(a) * r * 0.44, Math.sin(a) * r * 0.44);
          ctx.lineTo(Math.cos(a) * r * 0.96, Math.sin(a) * r * 0.96);
        }
      });
    }
    drawNeonStroke(ctx, th.inkGold, isOneDot ? 6 : 3.5, () => {
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2);
    });
    ctx.restore();
    return;
  }

  if (th.id === 'rose') {
    // Pressed-blossom fine-line botanical rosette
    const petals = isOneDot ? 8 : 6;
    ctx.strokeStyle = col;
    ctx.lineWidth = Math.max(3.5, r * 0.09);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.9, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < petals; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / petals);
      ctx.strokeStyle = col;
      ctx.lineWidth = Math.max(2.6, r * 0.075);
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.48, r * 0.22, r * 0.34, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = th.inkGold;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = th.bgTop;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.09, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (th.id === 'jade') {
    // Pierced Imperial Bi-Disc with archaic spiral bosses & beveled center hole
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.arc(-2, -2, r * 0.92, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.9, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = Math.max(2.5, r * 0.06);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
    ctx.stroke();

    // Carved archaic jade bosses around the annulus
    const bosses = isOneDot ? 8 : 6;
    ctx.fillStyle = th.inkGold;
    for (let i = 0; i < bosses; i++) {
      const a = (i * Math.PI * 2) / bosses;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r * 0.56, Math.sin(a) * r * 0.56, Math.max(3, r * 0.085), 0, Math.PI * 2);
      ctx.fill();
    }

    // Translucent pierced center aperture
    ctx.fillStyle = th.bgTop;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = col;
    ctx.lineWidth = Math.max(2.5, r * 0.06);
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (th.id === 'onyx') {
    // 24K Gold Celestial Astrolabe Medallion with star spokes & enameled cabochon
    ctx.strokeStyle = th.inkGold;
    ctx.lineWidth = Math.max(3.8, r * 0.11);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2);
    ctx.stroke();

    // 8-ray (or 12-ray on 1-Dot) gold filigree star
    const rays = isOneDot ? 12 : 8;
    ctx.fillStyle = th.inkGold;
    ctx.beginPath();
    for (let i = 0; i < rays * 2; i++) {
      const a = (i * Math.PI) / rays;
      const rad = i % 2 === 0 ? r * 0.82 : r * 0.44;
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();

    // Jewel-toned enameled cabochon center
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = th.inkGold;
    ctx.lineWidth = Math.max(2.5, r * 0.06);
    ctx.stroke();

    ctx.fillStyle = th.inkGold;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (th.id === 'bakelite') {
    // 1930s Art Deco Sunburst Medallion with notched rays & diamond core
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2);
    ctx.fill();

    // Radiating Deco brass sunburst wedges
    const wedges = isOneDot ? 16 : 10;
    ctx.strokeStyle = th.inkGold;
    ctx.lineWidth = Math.max(3, r * 0.085);
    for (let i = 0; i < wedges; i++) {
      const a = (i * Math.PI * 2) / wedges;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.36, Math.sin(a) * r * 0.36);
      ctx.lineTo(Math.cos(a) * r * 0.84, Math.sin(a) * r * 0.84);
      ctx.stroke();
    }

    ctx.strokeStyle = th.inkGold;
    ctx.lineWidth = Math.max(3, r * 0.08);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.66, 0, Math.PI * 2);
    ctx.stroke();

    // Crisp Art Deco diamond core
    ctx.fillStyle = th.inkGold;
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.32);
    ctx.lineTo(r * 0.32, 0);
    ctx.lineTo(0, r * 0.32);
    ctx.lineTo(-r * 0.32, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    return;
  }

  if (th.id === 'watercolor') {
    // Layered wet-on-wet watercolor blossom disc with offset pigment halo & dabbed stamens
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(r * 0.06, r * 0.06, r * 0.96, 0, Math.PI * 2);
    ctx.fill();

    // Soft painterly petals around the rim
    const petals = isOneDot ? 7 : 5;
    ctx.globalAlpha = 0.72;
    for (let i = 0; i < petals; i++) {
      const a = (i * Math.PI * 2) / petals;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r * 0.36, Math.sin(a) * r * 0.36, r * 0.56, 0, Math.PI * 2);
      ctx.fill();
    }

    // Translucent paper-white wet bloom center
    ctx.globalAlpha = 0.78;
    ctx.fillStyle = th.bgTop;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.44, 0, Math.PI * 2);
    ctx.fill();

    // Warm golden stamen dab
    ctx.globalAlpha = 0.94;
    ctx.fillStyle = th.inkGold;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // Classic Ivory: Traditional Carved Coin-Wheel with Scalloped Petal Ring
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2);
  ctx.fill();

  // Scalloped ivory petal ring
  const petals = isOneDot ? 12 : 8;
  ctx.strokeStyle = th.bgTop;
  ctx.lineWidth = Math.max(3.5, r * 0.1);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = th.bgTop;
  for (let i = 0; i < petals; i++) {
    const a = (i * Math.PI * 2) / petals;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * r * 0.48, Math.sin(a) * r * 0.48, Math.max(3, r * 0.11), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = th.inkGold;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = th.bgTop;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBoutiqueDots(
  ctx: CanvasRenderingContext2D,
  value: number,
  th: BoutiqueTheme,
): void {
  if (value === 1) {
    drawBoutiqueDotPip(ctx, CX, CY, 148, th.inkDot, th, true);
    return;
  }
  const spec = DOT_LAYOUTS[value];
  for (const pip of spec.pts) {
    const col = pip.accent ? th.inkCrak : pip.group === 1 ? th.inkBam : th.inkDot;
    drawBoutiqueDotPip(ctx, CX + pip.dx, CY + pip.dy, spec.r, col, th, false);
  }
}

function drawBoutiqueWind(
  ctx: CanvasRenderingContext2D,
  wind: string,
  th: BoutiqueTheme,
): void {
  const letter = wind[0]?.toUpperCase() ?? 'E';
  const col = wind === 'east' ? th.inkCrak : th.inkPrimary;
  const dirAngles: Record<string, number> = {
    north: -Math.PI / 2,
    east: 0,
    south: Math.PI / 2,
    west: Math.PI,
  };
  const angle = dirAngles[wind] ?? 0;

  ctx.save();
  ctx.translate(CX, CY + 12);

  if (th.id === 'neon') {
    // Glowing Synthwave HUD Radar Vector
    ctx.save();
    ctx.rotate(angle);
    drawNeonStroke(ctx, th.inkDot, 4, () => {
      ctx.beginPath();
      for (const wy of [-78, 78]) {
        ctx.moveTo(-164, wy);
        ctx.lineTo(96, wy);
      }
    });
    drawNeonStroke(ctx, col, 6, () => {
      ctx.beginPath();
      ctx.moveTo(116, -34);
      ctx.lineTo(202, 0);
      ctx.lineTo(116, 34);
    });
    drawNeonStroke(ctx, th.inkGold, 4, () => {
      ctx.beginPath();
      ctx.moveTo(138, -18);
      ctx.lineTo(180, 0);
      ctx.lineTo(138, 18);
    });
    ctx.restore();

    drawNeonStroke(ctx, th.inkDot, 5, () => {
      ctx.beginPath();
      ctx.arc(0, 0, 114, 0, Math.PI * 2);
    });
    ctx.shadowColor = col;
    ctx.shadowBlur = 22;
    ctx.fillStyle = col;
    ctx.font = '900 172px "Segoe UI", "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(letter, 0, 6);
    ctx.restore();
    return;
  }

  if (th.id === 'bakelite') {
    // 1930s Art Deco Sunburst Directional Badge
    ctx.save();
    ctx.rotate(angle);
    // Stepped Deco fan behind arrow
    ctx.fillStyle = th.inkGold;
    ctx.beginPath();
    ctx.moveTo(106, -36);
    ctx.lineTo(156, -24);
    ctx.lineTo(156, -12);
    ctx.lineTo(204, 0);
    ctx.lineTo(156, 12);
    ctx.lineTo(156, 24);
    ctx.lineTo(106, 36);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = col;
    ctx.lineWidth = 4;
    ctx.stroke();

    // Deco speed bars on tail
    ctx.strokeStyle = th.inkDot;
    ctx.lineWidth = 6;
    for (const wy of [-22, 0, 22]) {
      ctx.beginPath();
      ctx.moveTo(-124, wy);
      ctx.lineTo(-168 + Math.abs(wy), wy);
      ctx.stroke();
    }
    ctx.restore();

    // Octagonal Art Deco frame
    ctx.fillStyle = th.bgTop;
    ctx.strokeStyle = col;
    ctx.lineWidth = 8;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + Math.PI / 8;
      const px = Math.cos(a) * 118;
      const py = Math.sin(a) * 118;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = col;
    ctx.font = '900 172px "Trebuchet MS", "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(letter, 0, 6);
    ctx.restore();
    return;
  }

  if (th.id === 'jade') {
    // Pierced Jade Bi-Disc Compass with Gilded Ruyi Pointer
    ctx.strokeStyle = th.inkBam;
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.arc(0, 0, 128, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = th.inkGold;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 140, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 116, 0, Math.PI * 2);
    ctx.stroke();

    // Directional gilded ruyi spearhead
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = th.inkGold;
    ctx.strokeStyle = col;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(116, -24);
    ctx.quadraticCurveTo(156, -28, 204, 0);
    ctx.quadraticCurveTo(156, 28, 116, 24);
    ctx.lineTo(134, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = th.bgTop;
    ctx.beginPath();
    ctx.arc(0, 0, 108, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = col;
    ctx.font = '900 172px Georgia, "Times New Roman", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(letter, 0, 6);
    ctx.restore();
    return;
  }

  if (th.id === 'onyx') {
    // 24K Gold-Leaf Astrolabe Wind Dial on Obsidian
    ctx.strokeStyle = th.inkGold;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, 146, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 114, 0, Math.PI * 2);
    ctx.stroke();

    // 12 celestial tick marks
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 114, Math.sin(a) * 114);
      ctx.lineTo(Math.cos(a) * 146, Math.sin(a) * 146);
      ctx.stroke();
    }

    // Gleaming 24K directional astrolabe spear
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = th.inkGold;
    ctx.beginPath();
    ctx.moveTo(114, -22);
    ctx.lineTo(206, 0);
    ctx.lineTo(114, 22);
    ctx.lineTo(134, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(-146, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = col;
    ctx.font = '900 172px Georgia, "Times New Roman", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(letter, 0, 6);
    ctx.restore();
    return;
  }

  if (th.id === 'rose') {
    // Delicate Fine-Line Botanical Weathervane
    ctx.strokeStyle = th.inkGold;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 134, 0, Math.PI * 2);
    ctx.stroke();

    // Fine-line petal compass ticks
    for (let i = 0; i < 4; i++) {
      const a = Math.PI / 4 + (i * Math.PI) / 2;
      ctx.save();
      ctx.rotate(a);
      ctx.strokeStyle = th.inkAccent;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(134, 0, 16, 7, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Botanical weathervane arrow & rosebud fletching
    ctx.save();
    ctx.rotate(angle);
    ctx.strokeStyle = col;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(116, 0);
    ctx.lineTo(202, 0);
    ctx.moveTo(164, -24);
    ctx.lineTo(202, 0);
    ctx.lineTo(164, 24);
    ctx.stroke();

    ctx.strokeStyle = th.inkGold;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-116, 0);
    ctx.lineTo(-168, 0);
    ctx.moveTo(-144, -16);
    ctx.lineTo(-168, 0);
    ctx.lineTo(-144, 16);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = th.bgTop;
    ctx.beginPath();
    ctx.arc(0, 0, 108, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = col;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = col;
    ctx.font = '700 170px Georgia, "Palatino Linotype", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(letter, 0, 6);
    ctx.restore();
    return;
  }

  if (th.id === 'watercolor') {
    // Soft Botanical Painted Wind-Wash & Brush Arrow
    ctx.save();
    ctx.rotate(angle);
    ctx.globalAlpha = 0.24;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(-40, -76, 110, 26, -0.1, 0, Math.PI * 2);
    ctx.ellipse(-20, 76, 118, 24, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(112, -26);
    ctx.quadraticCurveTo(154, -14, 204, 0);
    ctx.quadraticCurveTo(154, 14, 112, 26);
    ctx.lineTo(130, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.globalAlpha = 0.18;
    ctx.fillStyle = th.inkGold;
    ctx.beginPath();
    ctx.arc(0, 0, 126, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.strokeStyle = th.inkGold;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, 112, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = col;
    ctx.font = '800 172px Georgia, "Palatino Linotype", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(letter, 0, 6);
    ctx.restore();
    return;
  }

  // Classic Ivory: Engraved 8-Point Nautical Brass Compass Rose
  ctx.strokeStyle = th.inkGold;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.arc(0, 0, 142, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + (i * Math.PI) / 2;
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = 'rgba(181, 130, 32, 0.45)';
    ctx.beginPath();
    ctx.moveTo(106, -11);
    ctx.lineTo(154, 0);
    ctx.lineTo(106, 11);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Split-shaded nautical compass needle pointing in this wind's direction
  ctx.save();
  ctx.rotate(angle);
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(108, -24);
  ctx.lineTo(206, 0);
  ctx.lineTo(126, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = th.inkGold;
  ctx.beginPath();
  ctx.moveTo(108, 24);
  ctx.lineTo(206, 0);
  ctx.lineTo(126, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = th.bgTop;
  ctx.beginPath();
  ctx.arc(0, 0, 108, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = col;
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.fillStyle = col;
  ctx.font = '900 176px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter, 0, 6);
  ctx.restore();
}

function drawBoutiqueDragon(
  ctx: CanvasRenderingContext2D,
  dragon: string,
  th: BoutiqueTheme,
): void {
  ctx.save();
  if (dragon === 'white') {
    // Open American-Style Soap Frame tailored to each set (always clean empty interior)
    const x = CX - 132;
    const y = CY - 184;
    const w = 264;
    const h = 368;

    if (th.id === 'neon') {
      drawNeonStroke(ctx, th.inkDot, 8, () => {
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, 28);
      });
      drawNeonStroke(ctx, th.inkCrak, 4, () => {
        ctx.beginPath();
        ctx.roundRect(x + 26, y + 26, w - 52, h - 52, 16);
      });
    } else if (th.id === 'bakelite') {
      // Stepped Art Deco corner frame
      ctx.strokeStyle = th.inkDot;
      ctx.lineWidth = 16;
      ctx.beginPath();
      ctx.moveTo(x + 28, y);
      ctx.lineTo(x + w - 28, y);
      ctx.lineTo(x + w - 28, y + 24);
      ctx.lineTo(x + w, y + 24);
      ctx.lineTo(x + w, y + h - 24);
      ctx.lineTo(x + w - 28, y + h - 24);
      ctx.lineTo(x + w - 28, y + h);
      ctx.lineTo(x + 28, y + h);
      ctx.lineTo(x + 28, y + h - 24);
      ctx.lineTo(x, y + h - 24);
      ctx.lineTo(x, y + 24);
      ctx.lineTo(x + 28, y + 24);
      ctx.closePath();
      ctx.stroke();

      ctx.strokeStyle = th.inkGold;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(x + 28, y + 28, w - 56, h - 56, 8);
      ctx.stroke();
    } else if (th.id === 'rose') {
      // Fine-line rose-gold filigree frame with corner rosebuds
      ctx.strokeStyle = th.inkDot;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 26);
      ctx.stroke();
      ctx.strokeStyle = th.inkGold;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(x + 18, y + 18, w - 36, h - 36, 18);
      ctx.stroke();
      ctx.fillStyle = th.inkAccent;
      for (const [bx, by] of [
        [x + 18, y + 18],
        [x + w - 18, y + 18],
        [x + 18, y + h - 18],
        [x + w - 18, y + h - 18],
      ]) {
        ctx.beginPath();
        ctx.arc(bx, by, 9, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (th.id === 'watercolor') {
      ctx.globalAlpha = 0.72;
      ctx.strokeStyle = th.inkDot;
      ctx.lineWidth = 20;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 28);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = th.inkGold;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(x + 24, y + 24, w - 48, h - 48, 16);
      ctx.stroke();
    } else {
      // Ivory, Jade, Onyx: classic double-bordered key-fret Soap
      ctx.strokeStyle = th.id === 'onyx' ? th.inkGold : th.inkDot;
      ctx.lineWidth = 16;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 24);
      ctx.stroke();

      ctx.strokeStyle = th.id === 'onyx' ? th.inkDot : th.inkGold;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.roundRect(x + 24, y + 24, w - 48, h - 48, 14);
      ctx.stroke();

      ctx.strokeStyle = th.id === 'onyx' ? th.inkGold : th.inkDot;
      ctx.lineWidth = 6;
      for (const my of [CY - 66, CY + 66]) {
        ctx.beginPath();
        ctx.moveTo(x + 4, my);
        ctx.lineTo(x + 22, my);
        ctx.moveTo(x + w - 22, my);
        ctx.lineTo(x + w - 4, my);
        ctx.stroke();
      }
    }
    ctx.restore();
    return;
  }

  // Illustrated Red & Green Dragons — styled uniquely per boutique tile set
  const isRed = dragon === 'red';
  const mainCol = isRed ? th.inkCrak : th.inkBam;
  const pearlCol = isRed ? th.inkBam : th.inkCrak;
  const goldCol = th.inkGold;

  ctx.translate(CX, CY + 14);

  const pts: Array<[number, number]> = [
    [-46, -108],
    [-112, -72],
    [-118, -8],
    [-60, 32],
    [36, 40],
    [110, 82],
    [94, 142],
    [12, 166],
    [-98, 162],
    [-142, 134],
  ];

  const traceBody = () => {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) {
      ctx.quadraticCurveTo(
        pts[i][0],
        pts[i][1],
        (pts[i][0] + pts[i + 1][0]) / 2,
        (pts[i][1] + pts[i + 1][1]) / 2,
      );
    }
    ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
  };

  if (th.id === 'neon') {
    // Glowing Neon Cyber-Dragon + Plasma Orb
    drawNeonStroke(ctx, pearlCol, 6, () => {
      ctx.beginPath();
      ctx.arc(90, -96, 26, 0, Math.PI * 2);
    });
    drawNeonStroke(ctx, mainCol, 14, () => {
      traceBody();
    });
    drawNeonStroke(ctx, goldCol, 4, () => {
      ctx.setLineDash([12, 14]);
      traceBody();
    });
    ctx.setLineDash([]);

    // Cyber dragon head outline
    drawNeonStroke(ctx, mainCol, 7, () => {
      ctx.beginPath();
      ctx.moveTo(-72, -148);
      ctx.lineTo(-10, -166);
      ctx.lineTo(44, -138);
      ctx.lineTo(36, -112);
      ctx.lineTo(-18, -118);
      ctx.closePath();
      ctx.moveTo(-44, -154);
      ctx.lineTo(-104, -186);
      ctx.moveTo(-26, -158);
      ctx.lineTo(-76, -200);
    });
    drawNeonStroke(ctx, goldCol, 5, () => {
      ctx.beginPath();
      ctx.arc(-20, -142, 7, 0, Math.PI * 2);
    });
    ctx.restore();
    return;
  }

  if (th.id === 'bakelite') {
    // Streamlined 1930s Art Deco Angular Winged Dragon
    ctx.fillStyle = goldCol;
    ctx.beginPath();
    ctx.moveTo(90, -124);
    ctx.lineTo(116, -98);
    ctx.lineTo(90, -72);
    ctx.lineTo(64, -98);
    ctx.closePath();
    ctx.fill();

    // Angular stepped Deco wing-fins
    ctx.fillStyle = goldCol;
    ctx.beginPath();
    ctx.moveTo(-110, -40);
    ctx.lineTo(-162, -62);
    ctx.lineTo(-150, -34);
    ctx.lineTo(-172, -18);
    ctx.lineTo(-116, -2);
    ctx.closePath();
    ctx.fill();

    // Angular zigzag Deco serpentine body
    ctx.lineCap = 'square';
    ctx.lineJoin = 'miter';
    ctx.strokeStyle = mainCol;
    ctx.lineWidth = 54;
    ctx.beginPath();
    ctx.moveTo(-42, -108);
    ctx.lineTo(-114, -64);
    ctx.lineTo(-114, 14);
    ctx.lineTo(102, 54);
    ctx.lineTo(102, 140);
    ctx.lineTo(-124, 162);
    ctx.stroke();

    ctx.strokeStyle = goldCol;
    ctx.lineWidth = 10;
    ctx.stroke();

    // Angular Deco head
    ctx.fillStyle = mainCol;
    ctx.beginPath();
    ctx.moveTo(-66, -154);
    ctx.lineTo(42, -146);
    ctx.lineTo(48, -116);
    ctx.lineTo(-54, -112);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = goldCol;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-46, -152);
    ctx.lineTo(-104, -186);
    ctx.stroke();
    ctx.fillStyle = th.bgTop;
    ctx.beginPath();
    ctx.moveTo(-16, -142);
    ctx.lineTo(4, -136);
    ctx.lineTo(-16, -130);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    return;
  }

  if (th.id === 'rose') {
    // Graceful Fine-Line Botanical Dragon
    ctx.strokeStyle = pearlCol;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(90, -96, 24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = goldCol;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(90, -96, 34, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineCap = 'round';
    ctx.strokeStyle = mainCol;
    ctx.lineWidth = 18;
    traceBody();
    ctx.stroke();

    ctx.strokeStyle = th.bgTop;
    ctx.lineWidth = 8;
    traceBody();
    ctx.stroke();

    ctx.strokeStyle = goldCol;
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 12]);
    traceBody();
    ctx.stroke();
    ctx.setLineDash([]);

    // Slender botanical dragon head
    ctx.strokeStyle = mainCol;
    ctx.lineWidth = 6;
    ctx.fillStyle = th.bgTop;
    ctx.beginPath();
    ctx.moveTo(-72, -144);
    ctx.quadraticCurveTo(-18, -172, 42, -140);
    ctx.quadraticCurveTo(32, -114, -22, -118);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = goldCol;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-48, -154);
    ctx.quadraticCurveTo(-86, -186, -112, -172);
    ctx.moveTo(32, -132);
    ctx.quadraticCurveTo(72, -146, 86, -122);
    ctx.stroke();
    ctx.fillStyle = mainCol;
    ctx.beginPath();
    ctx.arc(-18, -140, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // Ivory, Jade, Onyx, Watercolor: Rich Imperial Coiled Dragon with set-specific finish
  const isWatercolor = th.id === 'watercolor';
  const isOnyx = th.id === 'onyx';
  const isJade = th.id === 'jade';

  // Flaming pearl / jade bi-disc pearl in upper-right bend
  const px = 90;
  const py = -96;
  ctx.fillStyle = pearlCol;
  ctx.globalAlpha = isWatercolor ? 0.72 : 1;
  ctx.beginPath();
  ctx.arc(px, py, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = goldCol;
  ctx.lineWidth = 4;
  ctx.stroke();
  if (isJade) {
    // Pierced bi-disc hole in the pearl
    ctx.fillStyle = th.bgTop;
    ctx.beginPath();
    ctx.arc(px, py, 9, 0, Math.PI * 2);
    ctx.fill();
  }

  // Gold dorsal fin spikes
  ctx.fillStyle = goldCol;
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
    ctx.moveTo(x1 + nx * 22 - (tx / len) * 11, y1 + ny * 22 - (ty / len) * 11);
    ctx.lineTo(x1 + nx * 46, y1 + ny * 46);
    ctx.lineTo(x1 + nx * 22 + (tx / len) * 11, y1 + ny * 22 + (ty / len) * 11);
    ctx.closePath();
    ctx.fill();
  }

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (isOnyx) {
    // 24K gold outer rim on obsidian
    ctx.strokeStyle = goldCol;
    ctx.lineWidth = 64;
    traceBody();
    ctx.stroke();
  }

  ctx.globalAlpha = isWatercolor ? 0.78 : 1;
  ctx.strokeStyle = mainCol;
  ctx.lineWidth = isOnyx ? 50 : 56;
  traceBody();
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Gold scales along belly
  ctx.strokeStyle = goldCol;
  ctx.lineWidth = 9;
  ctx.setLineDash([11, 15]);
  traceBody();
  ctx.stroke();
  ctx.setLineDash([]);

  // Tail plume
  ctx.fillStyle = goldCol;
  ctx.beginPath();
  ctx.moveTo(-136, 136);
  ctx.lineTo(-172, 106);
  ctx.lineTo(-148, 142);
  ctx.lineTo(-168, 174);
  ctx.closePath();
  ctx.fill();

  // Dragon Head
  ctx.save();
  ctx.translate(-32, -124);
  ctx.strokeStyle = goldCol;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-16, -30);
  ctx.bezierCurveTo(-48, -68, -86, -74, -104, -52);
  ctx.moveTo(0, -34);
  ctx.bezierCurveTo(-22, -74, -52, -88, -76, -80);
  ctx.stroke();

  ctx.fillStyle = mainCol;
  ctx.strokeStyle = isOnyx ? goldCol : mainCol;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-42, -24);
  ctx.bezierCurveTo(-20, -48, 22, -46, 56, -26);
  ctx.bezierCurveTo(78, -22, 82, -4, 66, 6);
  ctx.lineTo(12, 4);
  ctx.bezierCurveTo(-12, 12, -32, 8, -42, -24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Eye & whiskers
  ctx.fillStyle = '#fffdf8';
  ctx.beginPath();
  ctx.ellipse(8, -18, 11, 7.5, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#181410';
  ctx.beginPath();
  ctx.arc(11, -18, 4.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = goldCol;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(56, -8);
  ctx.bezierCurveTo(86, -22, 92, 12, 116, 4);
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

function drawBoutiqueFlower(
  ctx: CanvasRenderingContext2D,
  value: number,
  th: BoutiqueTheme,
): void {
  ctx.save();
  ctx.translate(CX, CY - 8);
  const col = value % 2 === 0 ? th.inkCrak : th.inkAccent;
  const petals = value <= 4 ? 5 : 6;

  if (th.id === 'neon') {
    drawNeonStroke(ctx, col, 5, () => {
      for (let i = 0; i < petals; i++) {
        const a = (i * Math.PI * 2) / petals - Math.PI / 2;
        ctx.moveTo(Math.cos(a) * 28, Math.sin(a) * 28);
        ctx.ellipse(Math.cos(a) * 72, Math.sin(a) * 72, 30, 48, a, 0, Math.PI * 2);
      }
    });
  } else {
    for (let i = 0; i < petals; i++) {
      const a = (i * Math.PI * 2) / petals - Math.PI / 2;
      ctx.save();
      ctx.rotate(a);
      if (th.id === 'rose') {
        ctx.strokeStyle = col;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(0, -68, 34, 52, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = col;
        ctx.globalAlpha = th.id === 'watercolor' ? 0.72 : 0.92;
        ctx.beginPath();
        ctx.ellipse(0, -68, 34, 52, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.fillStyle = th.inkGold;
    ctx.beginPath();
    ctx.arc(0, 0, 28, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = th.inkPrimary;
  ctx.font = '700 44px "Noto Serif SC", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(FLOWER_KANJI[value] ?? String(value), 96, 152);
  ctx.restore();
}

function drawBoutiqueJoker(ctx: CanvasRenderingContext2D, th: BoutiqueTheme): void {
  ctx.save();
  ctx.translate(CX, CY - 16);

  if (th.id === 'neon') {
    // Neon Lightning Crown + Glowing Arcade JOKER
    drawNeonStroke(ctx, th.inkGold, 6, () => {
      ctx.beginPath();
      ctx.moveTo(-116, 26);
      ctx.lineTo(-132, -88);
      ctx.lineTo(-56, -24);
      ctx.lineTo(0, -124);
      ctx.lineTo(56, -24);
      ctx.lineTo(132, -88);
      ctx.lineTo(116, 26);
      ctx.closePath();
    });
  } else if (th.id === 'rose') {
    // Rose-Gold Crescent Moon & Star-Wreath
    ctx.strokeStyle = th.inkCrak;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(-12, -32, 92, 0.35 * Math.PI, 1.65 * Math.PI);
    ctx.quadraticCurveTo(-56, -32, -12, 60);
    ctx.stroke();
    ctx.strokeStyle = th.inkGold;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(46, -42, 22, 0, Math.PI * 2);
    ctx.stroke();
  } else if (th.id === 'watercolor') {
    // Watercolor Monarch Butterfly
    for (const dir of [-1, 1]) {
      ctx.fillStyle = dir === -1 ? 'rgba(223, 148, 86, 0.78)' : 'rgba(204, 118, 146, 0.78)';
      ctx.beginPath();
      ctx.ellipse(dir * 68, -54, 62, 44, dir * -0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(82, 128, 173, 0.72)';
      ctx.beginPath();
      ctx.ellipse(dir * 52, 8, 44, 34, dir * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = th.inkPrimary;
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -86);
    ctx.lineTo(0, 32);
    ctx.stroke();
  } else {
    // Heraldic Crown / Gatsby Sunburst / Imperial Dragon Medallion
    ctx.fillStyle = th.inkGold;
    ctx.beginPath();
    ctx.arc(0, -34, 96, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = th.bgTop;
    ctx.beginPath();
    ctx.arc(0, -34, 72, 0, Math.PI * 2);
    ctx.fill();

    // 3-peak Royal Crown inside medallion
    ctx.fillStyle = th.inkCrak;
    ctx.beginPath();
    ctx.moveTo(-48, -10);
    ctx.lineTo(-54, -64);
    ctx.lineTo(-22, -34);
    ctx.lineTo(0, -82);
    ctx.lineTo(22, -34);
    ctx.lineTo(54, -64);
    ctx.lineTo(48, -10);
    ctx.closePath();
    ctx.fill();
  }

  // Distinct JOKER Banner per set
  ctx.fillStyle = th.id === 'neon' ? 'rgba(255, 63, 180, 0.25)' : th.inkCrak;
  ctx.beginPath();
  ctx.roundRect(-150, 108, 300, 72, 18);
  ctx.fill();
  ctx.strokeStyle = th.inkGold;
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('JOKER', 0, 145);
  ctx.restore();
}

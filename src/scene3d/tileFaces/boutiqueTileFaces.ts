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
    drawNeonStroke(ctx, color, 6, () => {
      ctx.beginPath();
      ctx.roundRect(-w / 2, -h / 2, w, h, w / 2);
      ctx.moveTo(-w * 0.7, 0);
      ctx.lineTo(w * 0.7, 0);
    });
    ctx.restore();
    return;
  }

  if (th.id === 'rose') {
    // Open delicate copperplate botanical reed linework
    ctx.strokeStyle = color;
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, w / 2);
    ctx.stroke();
    for (const ny of [-h * 0.38, 0, h * 0.38]) {
      ctx.beginPath();
      ctx.moveTo(-w * 0.75, ny);
      ctx.lineTo(w * 0.75, ny);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (th.id === 'jade') {
    // Intaglio carved highlight + recessed shadow
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.roundRect(-w / 2 - 2, -h / 2 - 2, w, h, w / 2);
    ctx.fill();
  }

  if (th.id === 'watercolor') {
    ctx.globalAlpha = 0.92;
  }

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, w / 2);
  ctx.fill();

  if (th.id === 'onyx') {
    ctx.strokeStyle = th.inkGold;
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  for (const ny of [-h * 0.43, 0, h * 0.43]) {
    ctx.fillStyle = th.bgTop;
    ctx.beginPath();
    ctx.roundRect(-w * 0.7, ny - 5, w * 1.4, 10, 5);
    ctx.fill();
    ctx.strokeStyle = th.id === 'bakelite' || th.id === 'onyx' ? th.inkGold : color;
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
    // Cyber-Phoenix in Glowing Cyan + Magenta Tubes
    drawNeonStroke(ctx, th.inkBam, 6, () => {
      ctx.beginPath();
      ctx.moveTo(-120, 96);
      ctx.quadraticCurveTo(0, 58, 124, 96);
      ctx.ellipse(-6, 0, 56, 76, -0.3, 0, Math.PI * 2);
    });
    drawNeonStroke(ctx, th.inkCrak, 5, () => {
      ctx.beginPath();
      ctx.arc(24, -92, 34, 0, Math.PI * 2);
      ctx.moveTo(52, -96);
      ctx.lineTo(100, -82);
      ctx.lineTo(52, -74);
    });
    ctx.restore();
    return;
  }

  if (th.id === 'rose') {
    // Fine-line Botanical Hummingbird & Rosebud
    ctx.strokeStyle = th.inkCrak;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.ellipse(-10, 8, 42, 62, 0.35, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = th.inkGold;
    ctx.beginPath();
    ctx.moveTo(-16, -24);
    ctx.quadraticCurveTo(-110, -108, -124, -30);
    ctx.quadraticCurveTo(-80, -4, -18, 6);
    ctx.stroke();
    ctx.strokeStyle = th.inkBam;
    ctx.beginPath();
    ctx.arc(24, -56, 26, 0, Math.PI * 2);
    ctx.moveTo(46, -60);
    ctx.lineTo(118, -74);
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Stylized signature bird tailored per palette (Ivory Peacock, Bakelite Sunbird, Jade Phoenix, Onyx Firebird, Watercolor Bluebird)
  ctx.strokeStyle = th.id === 'onyx' ? th.inkGold : th.inkBam;
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-128, 114);
  ctx.quadraticCurveTo(0, 86, 128, 114);
  ctx.stroke();

  // Flowing tail plume fan (3 distinct feathers)
  for (const [ang, col] of [
    [-0.45, th.inkBam],
    [-0.22, th.inkDot],
    [0.02, th.inkAccent],
  ] as Array<[number, string]>) {
    ctx.save();
    ctx.rotate(ang);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(-52, 92, 20, 74, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.fillStyle = th.inkBam;
  ctx.beginPath();
  ctx.ellipse(-6, 4, 58, 78, -0.35, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = th.inkCrak;
  ctx.beginPath();
  ctx.ellipse(16, 16, 32, 46, -0.35, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = th.inkDot;
  ctx.beginPath();
  ctx.arc(26, -78, 38, 0, Math.PI * 2);
  ctx.fill();

  // Sunburst or imperial crown crest
  ctx.fillStyle = th.inkGold;
  ctx.beginPath();
  ctx.moveTo(14, -112);
  ctx.lineTo(-4, -150);
  ctx.lineTo(30, -124);
  ctx.lineTo(54, -148);
  ctx.lineTo(44, -108);
  ctx.closePath();
  ctx.fill();

  // Beak & eye
  ctx.fillStyle = th.inkGold;
  ctx.beginPath();
  ctx.moveTo(58, -86);
  ctx.lineTo(106, -72);
  ctx.lineTo(58, -60);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(36, -82, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(38, -82, 4.5, 0, Math.PI * 2);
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
    ctx.shadowColor = th.inkDot;
    ctx.shadowBlur = 18;
  }
  ctx.fillStyle = th.inkPrimary;
  ctx.font = '800 176px "Noto Serif SC", "PingFang SC", "Microsoft YaHei", serif';
  ctx.fillText(CHINESE_NUMS[value], CX, 228);

  // Set-specific horizontal divider
  ctx.shadowBlur = 0;
  ctx.fillStyle = th.inkGold;
  if (th.id === 'bakelite' || th.id === 'onyx') {
    ctx.beginPath();
    ctx.moveTo(CX - 90, 354);
    ctx.lineTo(CX, 340);
    ctx.lineTo(CX + 90, 354);
    ctx.lineTo(CX, 368);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(CX, 354, 9, 0, Math.PI * 2);
    ctx.fill();
  }

  if (th.id === 'neon') {
    ctx.shadowColor = th.inkCrak;
    ctx.shadowBlur = 18;
  }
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
): void {
  ctx.save();
  ctx.translate(x, y);

  if (th.id === 'neon') {
    drawNeonStroke(ctx, col, 6, () => {
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.86, 0, Math.PI * 2);
    });
    drawNeonStroke(ctx, th.inkGold, 3.5, () => {
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.36, 0, Math.PI * 2);
    });
    ctx.restore();
    return;
  }

  if (th.id === 'rose') {
    // Open lace compass-rose linework
    ctx.strokeStyle = col;
    ctx.lineWidth = Math.max(4.5, r * 0.12);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = th.inkGold;
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86);
      ctx.lineTo(-Math.cos(a) * r * 0.86, -Math.sin(a) * r * 0.86);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (th.id === 'jade') {
    // Pierced Imperial Bi-Disc (annulus with translucent center hole)
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.64, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = th.bgTop;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (th.id === 'onyx') {
    // Black & 24K Gold filigree disc
    ctx.strokeStyle = th.inkGold;
    ctx.lineWidth = Math.max(4, r * 0.12);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.86, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.56, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = th.inkGold;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (th.id === 'bakelite') {
    // Fluted 1930s Art Deco medallion
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = th.inkGold;
    ctx.lineWidth = Math.max(4, r * 0.12);
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.66, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = th.inkGold;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (th.id === 'watercolor') {
    // Soft translucent multi-ring pigment bloom
    ctx.globalAlpha = 0.92;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.72;
    ctx.fillStyle = th.bgTop;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.56, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.96;
    ctx.fillStyle = th.inkAccent;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.26, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // Ivory traditional spiral-ring tournament wheel
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = th.bgTop;
  ctx.lineWidth = Math.max(4, r * 0.14);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = th.inkGold;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBoutiqueDots(
  ctx: CanvasRenderingContext2D,
  value: number,
  th: BoutiqueTheme,
): void {
  if (value === 1) {
    drawBoutiqueDotPip(ctx, CX, CY, 146, th.inkDot, th);
    return;
  }
  const spec = DOT_LAYOUTS[value];
  for (const pip of spec.pts) {
    const col = pip.accent ? th.inkCrak : pip.group === 1 ? th.inkBam : th.inkDot;
    drawBoutiqueDotPip(ctx, CX + pip.dx, CY + pip.dy, spec.r, col, th);
  }
}

function drawBoutiqueWind(
  ctx: CanvasRenderingContext2D,
  wind: string,
  th: BoutiqueTheme,
): void {
  ctx.save();
  ctx.translate(CX, CY);
  const col = wind === 'east' ? th.inkCrak : th.inkPrimary;

  if (th.id === 'neon') {
    drawNeonStroke(ctx, th.inkDot, 5, () => {
      ctx.beginPath();
      ctx.arc(0, 0, 148, 0, Math.PI * 2);
    });
    ctx.shadowColor = col;
    ctx.shadowBlur = 18;
  } else {
    ctx.strokeStyle = th.inkGold;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(0, 0, 148, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = col;
  ctx.font = '700 208px "Noto Serif SC", "PingFang SC", "Microsoft YaHei", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(WIND_CHARS[wind] ?? '東', 0, 8);
  ctx.restore();
}

function drawBoutiqueDragon(
  ctx: CanvasRenderingContext2D,
  dragon: string,
  th: BoutiqueTheme,
): void {
  ctx.save();
  if (dragon === 'white') {
    if (th.id === 'neon') {
      drawNeonStroke(ctx, th.inkDot, 7, () => {
        ctx.beginPath();
        ctx.roundRect(CX - 120, CY - 168, 240, 336, 28);
      });
      drawNeonStroke(ctx, th.inkCrak, 4, () => {
        ctx.beginPath();
        ctx.roundRect(CX - 90, CY - 138, 180, 276, 18);
      });
    } else {
      ctx.strokeStyle = th.inkDot;
      ctx.lineWidth = th.id === 'rose' ? 6 : 16;
      ctx.beginPath();
      ctx.roundRect(CX - 120, CY - 168, 240, 336, 28);
      ctx.stroke();

      ctx.strokeStyle = th.inkGold;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(CX - 94, CY - 142, 188, 284, 18);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  const col = dragon === 'red' ? th.inkCrak : th.inkBam;
  const ch = dragon === 'red' ? '中' : '發';
  if (th.id === 'neon') {
    ctx.shadowColor = col;
    ctx.shadowBlur = 20;
  }
  ctx.fillStyle = col;
  ctx.font = '700 226px "Noto Serif SC", "PingFang SC", "Microsoft YaHei", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(ch, CX, CY + 8);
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

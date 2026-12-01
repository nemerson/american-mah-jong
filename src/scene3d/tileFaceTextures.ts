import * as THREE from 'three';
import type { Tile } from '../types/mahjong';
import { drawChinoiserieTileFace } from './chinoiserieTileFaces';

const FACE_W = 512;
const FACE_H = 680;
const LEGACY_W = 256;
const LEGACY_H = 340;
const MAX_CACHE_ENTRIES = 180;

interface FacePalette {
  faceTop: string;
  faceBottom: string;
  innerBorder: string;
  inkDark: string;
  bamGreen: string;
  bamAccent: string;
  crakRed: string;
  dotBlue: string;
  dotAccent: string;
  gold: string;
  flowerPink: string;
  jokerBg: string;
  isDarkFace: boolean;
  styleKind: 'chinoiserie-porcelain' | 'chinoiserie' | 'palm-springs' | 'storybook' | 'classic';
}

const PALETTES: Record<string, FacePalette> = {
  chinoiserie: {
    faceTop: '#fffdf8',
    faceBottom: '#f2e8d4',
    innerBorder: 'rgba(24, 73, 124, 0.32)',
    inkDark: '#18497c',
    bamGreen: '#146749',
    bamAccent: '#dc5f75',
    crakRed: '#c73243',
    dotBlue: '#18497c',
    dotAccent: '#dc5f75',
    gold: '#c79b3e',
    flowerPink: '#dc5f75',
    jokerBg: '#fdf4e4',
    isDarkFace: false,
    styleKind: 'chinoiserie-porcelain',
  },
  'palm-springs': {
    faceTop: '#ffffff',
    faceBottom: '#eef8f7',
    innerBorder: 'rgba(20, 169, 162, 0.34)',
    inkDark: '#133a44',
    bamGreen: '#0f8c7a',
    bamAccent: '#f46d57',
    crakRed: '#ea5545',
    dotBlue: '#16969a',
    dotAccent: '#f4a236',
    gold: '#e8a829',
    flowerPink: '#f16c78',
    jokerBg: '#fff8ec',
    isDarkFace: false,
    styleKind: 'palm-springs',
  },
  storybook: {
    faceTop: '#fbf3e0',
    faceBottom: '#ead9b7',
    innerBorder: 'rgba(130, 86, 39, 0.36)',
    inkDark: '#2f1d10',
    bamGreen: '#316434',
    bamAccent: '#b84a28',
    crakRed: '#9d2b24',
    dotBlue: '#2c4c6e',
    dotAccent: '#c98830',
    gold: '#b8832c',
    flowerPink: '#be4e58',
    jokerBg: '#f8ecd4',
    isDarkFace: false,
    styleKind: 'storybook',
  },
  ivory: {
    faceTop: '#fffdf7',
    faceBottom: '#efe5d0',
    innerBorder: 'rgba(140, 118, 86, 0.25)',
    inkDark: '#182436',
    bamGreen: '#166b43',
    bamAccent: '#be3434',
    crakRed: '#be2d2d',
    dotBlue: '#1f497d',
    dotAccent: '#cc5238',
    gold: '#b88928',
    flowerPink: '#c94c62',
    jokerBg: '#fbf5e8',
    isDarkFace: false,
    styleKind: 'classic',
  },
  bakelite: {
    faceTop: '#f8dfaa',
    faceBottom: '#e5ba68',
    innerBorder: 'rgba(110, 65, 18, 0.28)',
    inkDark: '#291709',
    bamGreen: '#175a33',
    bamAccent: '#a52e1d',
    crakRed: '#9e2319',
    dotBlue: '#1c3e68',
    dotAccent: '#b34720',
    gold: '#8a5812',
    flowerPink: '#b03946',
    jokerBg: '#f6d897',
    isDarkFace: false,
    styleKind: 'classic',
  },
  jade: {
    faceTop: '#eef9f1',
    faceBottom: '#cde9d5',
    innerBorder: 'rgba(26, 102, 64, 0.3)',
    inkDark: '#0f3624',
    bamGreen: '#0f6a3c',
    bamAccent: '#b94442',
    crakRed: '#a82d32',
    dotBlue: '#17576e',
    dotAccent: '#258a60',
    gold: '#b3892e',
    flowerPink: '#c4576b',
    jokerBg: '#e4f5ea',
    isDarkFace: false,
    styleKind: 'classic',
  },
  onyx: {
    faceTop: '#242934',
    faceBottom: '#13161d',
    innerBorder: 'rgba(220, 184, 102, 0.35)',
    inkDark: '#f2e8d0',
    bamGreen: '#4ed996',
    bamAccent: '#ff7d6b',
    crakRed: '#ff6c63',
    dotBlue: '#5ec8ff',
    dotAccent: '#ffd166',
    gold: '#e7be62',
    flowerPink: '#ff8da8',
    jokerBg: '#1c202a',
    isDarkFace: true,
    styleKind: 'classic',
  },
  rose: {
    faceTop: '#fff7f8',
    faceBottom: '#f7dfe4',
    innerBorder: 'rgba(182, 92, 114, 0.3)',
    inkDark: '#471e2b',
    bamGreen: '#2c765a',
    bamAccent: '#d1506f',
    crakRed: '#b83254',
    dotBlue: '#43588b',
    dotAccent: '#d97a8e',
    gold: '#c28b59',
    flowerPink: '#d44b74',
    jokerBg: '#fdf0f3',
    isDarkFace: false,
    styleKind: 'classic',
  },
  neon: {
    faceTop: '#16132b',
    faceBottom: '#0c091a',
    innerBorder: 'rgba(56, 232, 255, 0.42)',
    inkDark: '#f4f8ff',
    bamGreen: '#3effb3',
    bamAccent: '#ff4ecd',
    crakRed: '#ff487c',
    dotBlue: '#35dfff',
    dotAccent: '#ffd447',
    gold: '#ffd447',
    flowerPink: '#ff6ae2',
    jokerBg: '#1a1434',
    isDarkFace: true,
    styleKind: 'palm-springs',
  },
  watercolor: {
    faceTop: '#fffdf9',
    faceBottom: '#f2ede6',
    innerBorder: 'rgba(110, 146, 152, 0.28)',
    inkDark: '#2f3d4c',
    bamGreen: '#3f8a6e',
    bamAccent: '#d46d7a',
    crakRed: '#c55159',
    dotBlue: '#4776a3',
    dotAccent: '#de8a68',
    gold: '#c69a4b',
    flowerPink: '#dc738e',
    jokerBg: '#fbf6ee',
    isDarkFace: false,
    styleKind: 'chinoiserie',
  },
};

const CHINESE_NUMERALS = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
const WIND_CHARS: Record<string, string> = {
  north: '北',
  east: '東',
  south: '南',
  west: '西',
};
const FLOWER_LABELS = ['', '梅', '蘭', '竹', '菊', '春', '夏', '秋', '冬'];

const textureCache = new Map<string, THREE.CanvasTexture>();

export function getTileFaceKey(tile: Tile): string {
  switch (tile.type) {
    case 'suit':
      return `suit-${tile.suit}-${tile.value}`;
    case 'wind':
      return `wind-${tile.wind}`;
    case 'dragon':
      return `dragon-${tile.dragon}`;
    case 'flower':
      return `flower-${tile.value}`;
    case 'joker':
      return 'joker';
  }
}

export function getTileFaceTexture(
  tile: Tile,
  tileSetId: string,
  maxAnisotropy = 4,
): THREE.CanvasTexture {
  const paletteKey = tileSetId in PALETTES ? tileSetId : 'ivory';
  const cacheKey = `${paletteKey}:${getTileFaceKey(tile)}`;
  const existing = textureCache.get(cacheKey);
  if (existing) {
    textureCache.delete(cacheKey);
    textureCache.set(cacheKey, existing);
    return existing;
  }

  const canvas = document.createElement('canvas');
  canvas.width = FACE_W;
  canvas.height = FACE_H;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    drawTileFace(ctx, tile, PALETTES[paletteKey]);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.max(1, Math.min(8, maxAnisotropy));
  texture.needsUpdate = true;

  if (textureCache.size >= MAX_CACHE_ENTRIES) {
    const oldest = textureCache.entries().next();
    if (!oldest.done) {
      const [oldKey, oldTex] = oldest.value;
      oldTex.dispose();
      textureCache.delete(oldKey);
    }
  }
  textureCache.set(cacheKey, texture);
  return texture;
}

export function disposeTileFaceTextureCache(): void {
  for (const tex of textureCache.values()) {
    tex.dispose();
  }
  textureCache.clear();
}

function drawTileFace(ctx: CanvasRenderingContext2D, tile: Tile, pal: FacePalette): void {
  if (pal.styleKind === 'chinoiserie-porcelain') {
    drawChinoiserieTileFace(ctx, tile);
    return;
  }

  ctx.save();
  ctx.scale(2, 2);
  const bg = ctx.createLinearGradient(0, 0, 0, LEGACY_H);
  bg.addColorStop(0, pal.faceTop);
  bg.addColorStop(1, pal.faceBottom);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, LEGACY_W, LEGACY_H);

  // Subtle carved highlight & inner border frame
  ctx.strokeStyle = pal.innerBorder;
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, 14, 14, LEGACY_W - 28, LEGACY_H - 28, 18);
  ctx.stroke();

  if (pal.styleKind === 'chinoiserie' || pal.styleKind === 'storybook') {
    ctx.strokeStyle = pal.innerBorder;
    ctx.lineWidth = 1.4;
    drawRoundedRect(ctx, 21, 21, LEGACY_W - 42, LEGACY_H - 42, 13);
    ctx.stroke();
  }

  if (tile.type === 'suit') {
    drawCornerIndex(ctx, String(tile.value), suitIndexColor(tile.suit, pal), pal);
    if (tile.suit === 'bams') {
      drawBams(ctx, tile.value, pal);
    } else if (tile.suit === 'craks') {
      drawCraks(ctx, tile.value, pal);
    } else {
      drawDots(ctx, tile.value, pal);
    }
  } else if (tile.type === 'wind') {
    const letter = tile.wind[0].toUpperCase();
    drawCornerIndex(ctx, letter, pal.inkDark, pal);
    drawWind(ctx, tile.wind, pal);
  } else if (tile.type === 'dragon') {
    const label = tile.dragon === 'red' ? 'R' : tile.dragon === 'green' ? 'G' : '0';
    const color =
      tile.dragon === 'red' ? pal.crakRed : tile.dragon === 'green' ? pal.bamGreen : pal.dotBlue;
    drawCornerIndex(ctx, label, color, pal);
    drawDragon(ctx, tile.dragon, pal);
  } else if (tile.type === 'flower') {
    drawCornerIndex(ctx, `F${tile.value}`, pal.flowerPink, pal);
    drawFlower(ctx, tile.value, pal);
  } else {
    drawJoker(ctx, pal);
  }
  ctx.restore();
}

function suitIndexColor(suit: 'bams' | 'craks' | 'dots', pal: FacePalette): string {
  if (suit === 'bams') return pal.bamGreen;
  if (suit === 'craks') return pal.crakRed;
  return pal.dotBlue;
}

function drawCornerIndex(
  ctx: CanvasRenderingContext2D,
  label: string,
  color: string,
  pal: FacePalette,
): void {
  ctx.save();
  ctx.fillStyle = color;
  ctx.font =
    pal.styleKind === 'palm-springs'
      ? '800 32px "Segoe UI", system-ui, sans-serif'
      : '700 31px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(label, 28, 25);
  ctx.restore();
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawBambooStalk(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  h: number,
  color: string,
  highlight: string,
  pal: FacePalette,
): void {
  const w = Math.max(12, Math.min(18, h * 0.2));
  ctx.save();
  ctx.translate(x, y);

  // Drop depth shadow for carved look
  ctx.fillStyle = pal.isDarkFace ? 'rgba(0,0,0,0.45)' : 'rgba(20, 42, 30, 0.14)';
  drawRoundedRect(ctx, -w / 2 + 2, -h / 2 + 2, w, h, w / 2);
  ctx.fill();

  const grad = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
  grad.addColorStop(0, color);
  grad.addColorStop(0.45, highlight);
  grad.addColorStop(1, color);
  ctx.fillStyle = grad;
  drawRoundedRect(ctx, -w / 2, -h / 2, w, h, w / 2);
  ctx.fill();

  // Three bamboo joints
  ctx.fillStyle = pal.faceTop;
  const nodeOffsets = [-h * 0.44, 0, h * 0.44];
  for (const ny of nodeOffsets) {
    drawRoundedRect(ctx, -w * 0.72, ny - 3, w * 1.44, 6, 3);
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}

function drawBams(ctx: CanvasRenderingContext2D, value: number, pal: FacePalette): void {
  if (value === 1) {
    // Signature 1 Bam Bird
    ctx.save();
    ctx.translate(LEGACY_W / 2, LEGACY_H / 2 + 12);

    // Decorative perch branch
    ctx.strokeStyle = pal.bamGreen;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-64, 58);
    ctx.quadraticCurveTo(0, 46, 66, 62);
    ctx.stroke();

    // Tail feathers
    ctx.fillStyle = pal.bamGreen;
    ctx.beginPath();
    ctx.moveTo(-18, 22);
    ctx.lineTo(-62, 74);
    ctx.lineTo(-42, 78);
    ctx.lineTo(-6, 32);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = pal.dotBlue;
    ctx.beginPath();
    ctx.moveTo(-12, 26);
    ctx.lineTo(-42, 82);
    ctx.lineTo(-24, 82);
    ctx.lineTo(2, 34);
    ctx.closePath();
    ctx.fill();

    // Body
    ctx.fillStyle = pal.bamGreen;
    ctx.beginPath();
    ctx.ellipse(-2, 4, 34, 46, -0.35, 0, Math.PI * 2);
    ctx.fill();

    // Breast highlight
    ctx.fillStyle = pal.bamAccent;
    ctx.beginPath();
    ctx.ellipse(8, 10, 20, 28, -0.35, 0, Math.PI * 2);
    ctx.fill();

    // Wing crest
    ctx.fillStyle = pal.gold;
    ctx.beginPath();
    ctx.ellipse(-18, 2, 16, 30, 0.25, 0, Math.PI * 2);
    ctx.fill();

    // Head
    ctx.fillStyle = pal.bamGreen;
    ctx.beginPath();
    ctx.arc(14, -42, 22, 0, Math.PI * 2);
    ctx.fill();

    // Crown plumes
    ctx.strokeStyle = pal.bamAccent;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(6, -62);
    ctx.quadraticCurveTo(-8, -82, -20, -76);
    ctx.moveTo(14, -64);
    ctx.quadraticCurveTo(8, -86, -4, -84);
    ctx.stroke();

    // Beak
    ctx.fillStyle = pal.gold;
    ctx.beginPath();
    ctx.moveTo(32, -46);
    ctx.lineTo(56, -40);
    ctx.lineTo(32, -33);
    ctx.closePath();
    ctx.fill();

    // Eye
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(20, -45, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.arc(21.5, -45, 2.8, 0, Math.PI * 2);
    ctx.fill();

    // Feet
    ctx.strokeStyle = pal.gold;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-4, 42);
    ctx.lineTo(-4, 56);
    ctx.moveTo(14, 40);
    ctx.lineTo(14, 56);
    ctx.stroke();

    ctx.restore();
    return;
  }

  const layouts: Record<number, Array<[number, number, string?]>> = {
    2: [[0, -56], [0, 56]],
    3: [[0, -58], [-38, 54], [38, 54]],
    4: [[-38, -56], [38, -56], [-38, 56], [38, 56]],
    5: [[-46, -58], [46, -58], [0, 0, 'accent'], [-46, 58], [46, 58]],
    6: [[-46, -58], [0, -58], [46, -58], [-46, 58], [0, 58], [46, 58]],
    7: [[0, -84, 'accent'], [-46, -4], [0, -4], [46, -4], [-46, 78], [0, 78], [46, 78]],
    8: [[-50, -68], [0, -68], [50, -68], [-25, 0, 'accent'], [25, 0, 'accent'], [-50, 68], [0, 68], [50, 68]],
    9: [[-50, -82], [0, -82, 'accent'], [50, -82], [-50, 0], [0, 0, 'accent'], [50, 0], [-50, 82], [0, 82, 'accent'], [50, 82]],
  };

  const stalkH = value >= 7 ? 62 : 82;
  const cx = LEGACY_W / 2;
  const cy = LEGACY_H / 2 + 12;
  for (const [dx, dy, kind] of layouts[value]) {
    const color =
      kind === 'accent'
        ? pal.crakRed
        : Math.abs(dx) < 5 && value === 9
          ? pal.dotBlue
          : pal.bamGreen;
    const highlight = pal.isDarkFace ? '#ffffff' : '#d6f5e3';
    drawBambooStalk(ctx, cx + dx, cy + dy, stalkH, color, highlight, pal);
  }
}

function drawCraks(ctx: CanvasRenderingContext2D, value: number, pal: FacePalette): void {
  const cx = LEGACY_W / 2;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Top numeral character (deep indigo/dark ink)
  ctx.fillStyle = pal.inkDark;
  ctx.font = '700 94px "Noto Serif SC", "PingFang SC", "Microsoft YaHei", serif';
  ctx.fillText(CHINESE_NUMERALS[value], cx, 118);

  // Subtle decorative divider dot or diamond
  ctx.fillStyle = pal.gold;
  ctx.beginPath();
  ctx.arc(cx, 174, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Bottom 萬 character (vermilion / coral red)
  ctx.fillStyle = pal.crakRed;
  ctx.font = '700 104px "Noto Serif SC", "PingFang SC", "Microsoft YaHei", serif';
  ctx.fillText('萬', cx, 244);
  ctx.restore();
}

function drawDotDisc(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  primary: string,
  accent: string,
  pal: FacePalette,
): void {
  ctx.save();
  ctx.translate(x, y);

  ctx.fillStyle = primary;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = pal.faceTop;
  ctx.lineWidth = Math.max(2, r * 0.14);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
  ctx.stroke();

  if (pal.styleKind === 'chinoiserie') {
    const petals = 6;
    ctx.fillStyle = accent;
    for (let i = 0; i < petals; i++) {
      const a = (i * Math.PI * 2) / petals;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r * 0.34, Math.sin(a) * r * 0.34, r * 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = pal.gold;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = pal.faceTop;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.16, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawDots(ctx: CanvasRenderingContext2D, value: number, pal: FacePalette): void {
  const cx = LEGACY_W / 2;
  const cy = LEGACY_H / 2 + 12;

  if (value === 1) {
    // Large ornate central rosette
    drawDotDisc(ctx, cx, cy, 68, pal.dotBlue, pal.dotAccent, pal);
    ctx.save();
    ctx.strokeStyle = pal.gold;
    ctx.lineWidth = 3;
    ctx.setLineDash([7, 7]);
    ctx.beginPath();
    ctx.arc(cx, cy, 78, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    return;
  }

  const layouts: Record<number, { r: number; pts: Array<[number, number, string]> }> = {
    2: {
      r: 36,
      pts: [[0, -54, pal.dotBlue], [0, 54, pal.bamGreen]],
    },
    3: {
      r: 30,
      pts: [[-44, -62, pal.dotBlue], [0, 0, pal.crakRed], [44, 62, pal.bamGreen]],
    },
    4: {
      r: 31,
      pts: [
        [-42, -52, pal.dotBlue],
        [42, -52, pal.bamGreen],
        [-42, 52, pal.bamGreen],
        [42, 52, pal.dotBlue],
      ],
    },
    5: {
      r: 26,
      pts: [
        [-48, -62, pal.dotBlue],
        [48, -62, pal.bamGreen],
        [0, 0, pal.crakRed],
        [-48, 62, pal.bamGreen],
        [48, 62, pal.dotBlue],
      ],
    },
    6: {
      r: 26,
      pts: [
        [-40, -68, pal.bamGreen],
        [40, -68, pal.bamGreen],
        [-40, 4, pal.crakRed],
        [40, 4, pal.crakRed],
        [-40, 68, pal.dotBlue],
        [40, 68, pal.dotBlue],
      ],
    },
    7: {
      r: 23,
      pts: [
        [-44, -84, pal.bamGreen],
        [0, -66, pal.bamGreen],
        [44, -48, pal.bamGreen],
        [-38, 12, pal.crakRed],
        [38, 12, pal.crakRed],
        [-38, 72, pal.dotBlue],
        [38, 72, pal.dotBlue],
      ],
    },
    8: {
      r: 21,
      pts: [
        [-38, -86, pal.dotBlue],
        [38, -86, pal.dotBlue],
        [-38, -28, pal.dotBlue],
        [38, -28, pal.dotBlue],
        [-38, 28, pal.dotBlue],
        [38, 28, pal.dotBlue],
        [-38, 86, pal.dotBlue],
        [38, 86, pal.dotBlue],
      ],
    },
    9: {
      r: 21,
      pts: [
        [-52, -74, pal.bamGreen],
        [0, -74, pal.bamGreen],
        [52, -74, pal.bamGreen],
        [-52, 0, pal.crakRed],
        [0, 0, pal.crakRed],
        [52, 0, pal.crakRed],
        [-52, 74, pal.dotBlue],
        [0, 74, pal.dotBlue],
        [52, 74, pal.dotBlue],
      ],
    },
  };

  const spec = layouts[value];
  for (const [dx, dy, color] of spec.pts) {
    drawDotDisc(ctx, cx + dx, cy + dy, spec.r, color, pal.dotAccent, pal);
  }
}

function drawWind(ctx: CanvasRenderingContext2D, wind: string, pal: FacePalette): void {
  const cx = LEGACY_W / 2;
  const cy = LEGACY_H / 2 + 12;
  ctx.save();
  ctx.strokeStyle = pal.gold;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(cx, cy, 72, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = wind === 'east' ? pal.crakRed : pal.inkDark;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 120px "Noto Serif SC", "PingFang SC", "Microsoft YaHei", serif';
  ctx.fillText(WIND_CHARS[wind] ?? '東', cx, cy + 4);
  ctx.restore();
}

function drawDragon(ctx: CanvasRenderingContext2D, dragon: string, pal: FacePalette): void {
  const cx = LEGACY_W / 2;
  const cy = LEGACY_H / 2 + 10;
  ctx.save();

  if (dragon === 'white') {
    // Classic Soap bar ornate oval/rectangular frame
    ctx.strokeStyle = pal.dotBlue;
    ctx.lineWidth = 9;
    drawRoundedRect(ctx, cx - 54, cy - 82, 108, 164, 18);
    ctx.stroke();

    ctx.strokeStyle = pal.gold;
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    drawRoundedRect(ctx, cx - 42, cy - 68, 84, 136, 12);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = pal.dotBlue;
    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const color = dragon === 'red' ? pal.crakRed : pal.bamGreen;
    const ch = dragon === 'red' ? '中' : '發';
    ctx.strokeStyle = pal.gold;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 74, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 124px "Noto Serif SC", "PingFang SC", "Microsoft YaHei", serif';
    ctx.fillText(ch, cx, cy + 4);
  }
  ctx.restore();
}

function drawFlower(ctx: CanvasRenderingContext2D, value: number, pal: FacePalette): void {
  const cx = LEGACY_W / 2;
  const cy = LEGACY_H / 2 + 4;
  ctx.save();
  ctx.translate(cx, cy);

  // Leaf stem
  ctx.strokeStyle = pal.bamGreen;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 14);
  ctx.quadraticCurveTo(10, 48, -6, 78);
  ctx.stroke();

  ctx.fillStyle = pal.bamGreen;
  ctx.beginPath();
  ctx.ellipse(24, 48, 22, 10, -0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-22, 56, 20, 9, 0.45, 0, Math.PI * 2);
  ctx.fill();

  // Bloom petals
  const petalCount = value <= 4 ? 5 : 6;
  const primary = value % 2 === 0 ? pal.dotAccent : pal.flowerPink;
  for (let i = 0; i < petalCount; i++) {
    const angle = (i * Math.PI * 2) / petalCount - Math.PI / 2;
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = primary;
    ctx.beginPath();
    ctx.ellipse(0, -34, 18, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pal.faceTop;
    ctx.globalAlpha = 0.28;
    ctx.beginPath();
    ctx.ellipse(0, -32, 8, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Flower center
  ctx.fillStyle = pal.gold;
  ctx.beginPath();
  ctx.arc(0, -10, 17, 0, Math.PI * 2);
  ctx.fill();

  // Season / Flower kanji badge below bloom
  ctx.fillStyle = pal.inkDark;
  ctx.font = '700 32px "Noto Serif SC", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(FLOWER_LABELS[value] ?? String(value), 48, 86);
  ctx.restore();
}

function drawJoker(ctx: CanvasRenderingContext2D, pal: FacePalette): void {
  const cx = LEGACY_W / 2;
  const cy = LEGACY_H / 2 - 4;
  ctx.save();
  ctx.fillStyle = pal.jokerBg;
  drawRoundedRect(ctx, 20, 20, LEGACY_W - 40, LEGACY_H - 40, 16);
  ctx.fill();

  // Corner J
  drawCornerIndex(ctx, 'J', pal.crakRed, pal);

  ctx.translate(cx, cy);

  // Jester 3-point hat
  const hatColors = [pal.crakRed, pal.dotBlue, pal.bamGreen];
  const tips: Array<[number, number, number]> = [
    [-54, -44, -0.45],
    [0, -78, 0],
    [54, -44, 0.45],
  ];
  for (let i = 0; i < tips.length; i++) {
    const [tx, ty] = tips[i];
    ctx.fillStyle = hatColors[i];
    ctx.beginPath();
    ctx.moveTo(-26 + i * 26, -12);
    ctx.quadraticCurveTo(tx * 0.7, ty - 14, tx, ty);
    ctx.quadraticCurveTo(tx * 0.4, -8, -8 + i * 20, -4);
    ctx.closePath();
    ctx.fill();

    // Brass bell at tip
    ctx.fillStyle = pal.gold;
    ctx.beginPath();
    ctx.arc(tx, ty, 9, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sunburst medallion behind smiley crest
  ctx.fillStyle = pal.gold;
  ctx.beginPath();
  ctx.arc(0, 18, 38, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = pal.faceTop;
  ctx.beginPath();
  ctx.arc(0, 18, 29, 0, Math.PI * 2);
  ctx.fill();

  // Cheerful eyes + smile
  ctx.fillStyle = pal.inkDark;
  ctx.beginPath();
  ctx.arc(-10, 12, 4, 0, Math.PI * 2);
  ctx.arc(10, 12, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = pal.crakRed;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 19, 13, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  // Red banner ribbon
  ctx.fillStyle = pal.crakRed;
  drawRoundedRect(ctx, -78, 72, 156, 36, 10);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 24px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('JOKER', 0, 91);

  ctx.restore();
}

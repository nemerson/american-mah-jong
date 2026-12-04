import type { Tile } from '../../types/mahjong';

export const FACE_W = 512;
export const FACE_H = 680;
export const CX = FACE_W / 2;
export const CY = FACE_H / 2 + 40;

export const CHINESE_NUMS = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'];

export const WIND_CHARS: Record<string, string> = {
  north: '北',
  east: '東',
  south: '南',
  west: '西',
};

export const FLOWER_KANJI = ['', '梅', '蘭', '竹', '菊', '春', '夏', '秋', '冬'];

export interface PipPos {
  dx: number;
  dy: number;
  accent?: boolean;
  group?: 0 | 1 | 2;
}

export const BAM_LAYOUTS: Record<number, PipPos[]> = {
  2: [{ dx: 0, dy: -112 }, { dx: 0, dy: 112 }],
  3: [{ dx: 0, dy: -114 }, { dx: -82, dy: 106 }, { dx: 82, dy: 106 }],
  4: [
    { dx: -78, dy: -110 },
    { dx: 78, dy: -110 },
    { dx: -78, dy: 110 },
    { dx: 78, dy: 110 },
  ],
  5: [
    { dx: -94, dy: -114 },
    { dx: 94, dy: -114 },
    { dx: 0, dy: 0, accent: true },
    { dx: -94, dy: 114 },
    { dx: 94, dy: 114 },
  ],
  6: [
    { dx: -96, dy: -112 },
    { dx: 0, dy: -112 },
    { dx: 96, dy: -112 },
    { dx: -96, dy: 112 },
    { dx: 0, dy: 112 },
    { dx: 96, dy: 112 },
  ],
  7: [
    { dx: 0, dy: -146, accent: true },
    { dx: -94, dy: -4 },
    { dx: 0, dy: -4 },
    { dx: 94, dy: -4 },
    { dx: -94, dy: 146 },
    { dx: 0, dy: 146 },
    { dx: 94, dy: 146 },
  ],
  8: [
    { dx: -102, dy: -124 },
    { dx: 0, dy: -124 },
    { dx: 102, dy: -124 },
    { dx: -52, dy: 4, accent: true },
    { dx: 52, dy: 4, accent: true },
    { dx: -102, dy: 132 },
    { dx: 0, dy: 132 },
    { dx: 102, dy: 132 },
  ],
  9: [
    { dx: -106, dy: -144, group: 0 },
    { dx: 0, dy: -144, accent: true, group: 1 },
    { dx: 106, dy: -144, group: 2 },
    { dx: -106, dy: 6, group: 0 },
    { dx: 0, dy: 6, accent: true, group: 1 },
    { dx: 106, dy: 6, group: 2 },
    { dx: -106, dy: 156, group: 0 },
    { dx: 0, dy: 156, accent: true, group: 1 },
    { dx: 106, dy: 156, group: 2 },
  ],
};

export const DOT_LAYOUTS: Record<number, { r: number; pts: PipPos[] }> = {
  2: {
    r: 74,
    pts: [
      { dx: 0, dy: -108, group: 0 },
      { dx: 0, dy: 108, group: 1 },
    ],
  },
  3: {
    r: 62,
    pts: [
      { dx: -92, dy: -124, group: 0 },
      { dx: 0, dy: 0, accent: true, group: 1 },
      { dx: 92, dy: 124, group: 2 },
    ],
  },
  4: {
    r: 64,
    pts: [
      { dx: -88, dy: -106, group: 0 },
      { dx: 88, dy: -106, group: 1 },
      { dx: -88, dy: 106, group: 1 },
      { dx: 88, dy: 106, group: 0 },
    ],
  },
  5: {
    r: 54,
    pts: [
      { dx: -98, dy: -124, group: 0 },
      { dx: 98, dy: -124, group: 1 },
      { dx: 0, dy: 0, accent: true, group: 2 },
      { dx: -98, dy: 124, group: 1 },
      { dx: 98, dy: 124, group: 0 },
    ],
  },
  6: {
    r: 54,
    pts: [
      { dx: -84, dy: -138, group: 1 },
      { dx: 84, dy: -138, group: 1 },
      { dx: -84, dy: 6, accent: true, group: 2 },
      { dx: 84, dy: 6, accent: true, group: 2 },
      { dx: -84, dy: 142, group: 0 },
      { dx: 84, dy: 142, group: 0 },
    ],
  },
  7: {
    r: 45,
    pts: [
      { dx: -86, dy: -146, group: 1 },
      { dx: 0, dy: -116, group: 1 },
      { dx: 86, dy: -86, group: 1 },
      { dx: -78, dy: 30, accent: true, group: 2 },
      { dx: 78, dy: 30, accent: true, group: 2 },
      { dx: -78, dy: 144, group: 0 },
      { dx: 78, dy: 144, group: 0 },
    ],
  },
  8: {
    r: 41,
    pts: [
      { dx: -78, dy: -152, group: 0 },
      { dx: 78, dy: -152, group: 0 },
      { dx: -78, dy: -46, group: 0 },
      { dx: 78, dy: -46, group: 0 },
      { dx: -78, dy: 58, group: 0 },
      { dx: 78, dy: 58, group: 0 },
      { dx: -78, dy: 162, group: 0 },
      { dx: 78, dy: 162, group: 0 },
    ],
  },
  9: {
    r: 41,
    pts: [
      { dx: -106, dy: -136, group: 1 },
      { dx: 0, dy: -136, group: 1 },
      { dx: 106, dy: -136, group: 1 },
      { dx: -106, dy: 6, accent: true, group: 2 },
      { dx: 0, dy: 6, accent: true, group: 2 },
      { dx: 106, dy: 6, accent: true, group: 2 },
      { dx: -106, dy: 148, group: 0 },
      { dx: 0, dy: 148, group: 0 },
      { dx: 106, dy: 148, group: 0 },
    ],
  },
};

export interface CornerIndexOptions {
  color: string;
  haloColor?: string;
  font?: string;
  glowColor?: string;
  x?: number;
  y?: number;
}

export function drawCornerIndex(
  ctx: CanvasRenderingContext2D,
  label: string,
  opts: CornerIndexOptions,
): void {
  if (!label) return;
  const x = opts.x ?? 34;
  const y = opts.y ?? 24;
  ctx.save();
  ctx.font = opts.font ?? '900 96px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.lineJoin = 'round';
  if (opts.haloColor) {
    ctx.strokeStyle = opts.haloColor;
    ctx.lineWidth = 14;
    ctx.strokeText(label, x, y);
  }
  if (opts.glowColor) {
    ctx.shadowColor = opts.glowColor;
    ctx.shadowBlur = 14;
  }
  ctx.fillStyle = opts.color;
  ctx.fillText(label, x, y);
  ctx.restore();
}

export function getTileIndexLabel(tile: Tile): string {
  switch (tile.type) {
    case 'suit':
      return String(tile.value);
    case 'wind':
      return tile.wind[0].toUpperCase();
    case 'dragon':
      return tile.dragon === 'red' ? 'R' : tile.dragon === 'green' ? 'G' : '';
    case 'flower':
      return `F${tile.value}`;
    case 'joker':
      return 'J';
  }
}

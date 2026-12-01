import type { Tile } from '../types/mahjong';
import { drawChinoiserieTileFace } from './chinoiserieTileFaces';
import { FACE_H, FACE_W, getTileIndexLabel } from './tileFaces/shared';
import { drawPalmSpringsTileFace } from './tileFaces/palmSpringsTileFaces';
import { drawStorybookTileFace } from './tileFaces/storybookTileFaces';
import { drawBoutiqueTileFace, type BoutiqueSetId } from './tileFaces/boutiqueTileFaces';

const MAX_PREVIEW_ENTRIES = 160;

export const SUPPORTED_TILE_SETS = new Set([
  'chinoiserie',
  'palm-springs',
  'storybook',
  'ivory',
  'bakelite',
  'jade',
  'onyx',
  'rose',
  'neon',
  'watercolor',
]);

const previewUrlCache = new Map<string, string>();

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
      return `joker-${getTileIndexLabel(tile)}`;
  }
}

export function renderTileCanvas(tile: Tile, tileSetId: string): HTMLCanvasElement {
  const setId = SUPPORTED_TILE_SETS.has(tileSetId) ? tileSetId : 'ivory';
  const canvas = document.createElement('canvas');
  canvas.width = FACE_W;
  canvas.height = FACE_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  if (setId === 'chinoiserie') {
    drawChinoiserieTileFace(ctx, tile);
  } else if (setId === 'palm-springs') {
    drawPalmSpringsTileFace(ctx, tile);
  } else if (setId === 'storybook') {
    drawStorybookTileFace(ctx, tile);
  } else {
    drawBoutiqueTileFace(ctx, tile, setId as BoutiqueSetId);
  }
  return canvas;
}

export function getTilePreviewDataUrl(tile: Tile, tileSetId: string): string {
  if (typeof document === 'undefined') return '';
  const setId = SUPPORTED_TILE_SETS.has(tileSetId) ? tileSetId : 'ivory';
  const cacheKey = `${setId}:${getTileFaceKey(tile)}`;
  const existing = previewUrlCache.get(cacheKey);
  if (existing) {
    previewUrlCache.delete(cacheKey);
    previewUrlCache.set(cacheKey, existing);
    return existing;
  }

  try {
    const canvas = renderTileCanvas(tile, setId);
    const dataUrl = canvas.toDataURL('image/png');
    if (!dataUrl || dataUrl === 'data:,') return '';
    if (previewUrlCache.size >= MAX_PREVIEW_ENTRIES) {
      const oldest = previewUrlCache.keys().next();
      if (!oldest.done) previewUrlCache.delete(oldest.value);
    }
    previewUrlCache.set(cacheKey, dataUrl);
    return dataUrl;
  } catch {
    return '';
  }
}

export function clearTilePreviewCache(): void {
  previewUrlCache.clear();
}

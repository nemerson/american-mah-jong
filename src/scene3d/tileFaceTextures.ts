import * as THREE from 'three';
import type { Tile } from '../types/mahjong';
import {
  SUPPORTED_TILE_SETS,
  clearTilePreviewCache,
  getTileFaceKey,
  renderTileCanvas,
} from './tileFacePreview';

const MAX_CACHE_ENTRIES = 220;
const textureCache = new Map<string, THREE.CanvasTexture>();

export { getTileFaceKey };

export function getTileFaceTexture(
  tile: Tile,
  tileSetId: string,
  maxAnisotropy = 4,
): THREE.CanvasTexture {
  const setId = SUPPORTED_TILE_SETS.has(tileSetId) ? tileSetId : 'ivory';
  const cacheKey = `${setId}:${getTileFaceKey(tile)}`;
  const existing = textureCache.get(cacheKey);
  if (existing) {
    textureCache.delete(cacheKey);
    textureCache.set(cacheKey, existing);
    return existing;
  }

  const canvas = renderTileCanvas(tile, setId);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.max(4, Math.min(16, maxAnisotropy));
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
  clearTilePreviewCache();
}

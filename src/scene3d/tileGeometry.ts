import * as THREE from 'three';
import type { Tile } from '../types/mahjong';
import { getTileFaceTexture } from './tileFaceTextures';

export const TILE_W = 0.76;
export const TILE_H = 1.0133; // Exact 3:4 American Mah Jongg proportion
export const TILE_DEPTH = 0.44;
export const TILE_CORNER_R = 0.085;

interface TileBodySpec {
  frontColor: string;
  backColor: string;
  attenuationColor: string;
  transmission: number;
  roughness: number;
  clearcoat: number;
  emissive?: string;
}

const TILE_BODY_SPECS: Record<string, TileBodySpec> = {
  chinoiserie: {
    frontColor: '#fffaf0',
    backColor: '#24b7bc',
    attenuationColor: '#0e6f76',
    transmission: 0.62,
    roughness: 0.1,
    clearcoat: 1.0,
  },
  'palm-springs': {
    frontColor: '#ffffff',
    backColor: '#ff745c',
    attenuationColor: '#d93848',
    transmission: 0.64,
    roughness: 0.08,
    clearcoat: 1.0,
  },
  storybook: {
    frontColor: '#fbf2dd',
    backColor: '#b83221',
    attenuationColor: '#6d160b',
    transmission: 0.22,
    roughness: 0.14,
    clearcoat: 1.0,
  },
  jade: {
    frontColor: '#eefaf1',
    backColor: '#2aa66d',
    attenuationColor: '#115d39',
    transmission: 0.56,
    roughness: 0.11,
    clearcoat: 0.96,
  },
  rose: {
    frontColor: '#fff6f8',
    backColor: '#e4859d',
    attenuationColor: '#ac3d5c',
    transmission: 0.62,
    roughness: 0.1,
    clearcoat: 1.0,
  },
  onyx: {
    frontColor: '#222733',
    backColor: '#12151c',
    attenuationColor: '#080a0e',
    transmission: 0.08,
    roughness: 0.14,
    clearcoat: 1.0,
  },
  neon: {
    frontColor: '#16132b',
    backColor: '#364fe2',
    attenuationColor: '#141a66',
    transmission: 0.58,
    roughness: 0.1,
    clearcoat: 1.0,
    emissive: '#0c1033',
  },
  bakelite: {
    frontColor: '#f7dea6',
    backColor: '#d29534',
    attenuationColor: '#8d5610',
    transmission: 0.24,
    roughness: 0.15,
    clearcoat: 0.92,
  },
  watercolor: {
    frontColor: '#fffdf8',
    backColor: '#66adb2',
    attenuationColor: '#386f73',
    transmission: 0.48,
    roughness: 0.14,
    clearcoat: 0.92,
  },
  ivory: {
    frontColor: '#fffcf4',
    backColor: '#cda269',
    attenuationColor: '#986f38',
    transmission: 0.18,
    roughness: 0.18,
    clearcoat: 0.88,
  },
};

export function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw, hh);
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return shape;
}

function createNormalizedFaceGeometry(width: number, height: number, radius: number): THREE.ShapeGeometry {
  const geom = new THREE.ShapeGeometry(createRoundedRectShape(width, height, radius), 8);
  const pos = geom.attributes.position;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uvs[i * 2] = (x + width / 2) / width;
    uvs[i * 2 + 1] = (y + height / 2) / height;
  }
  geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  return geom;
}

function createSelectionRimGeometry(width: number, height: number, radius: number): THREE.ExtrudeGeometry {
  const outer = createRoundedRectShape(width + 0.08, height + 0.08, radius + 0.03);
  const inner = createRoundedRectShape(width + 0.008, height + 0.008, radius);
  outer.holes.push(inner);
  return new THREE.ExtrudeGeometry(outer, {
    depth: 0.05,
    bevelEnabled: false,
    curveSegments: 6,
  });
}

export interface SharedTileResources {
  frontBodyGeom: THREE.ExtrudeGeometry;
  backBodyGeom: THREE.ExtrudeGeometry;
  facePlateGeom: THREE.ShapeGeometry;
  rimGeom: THREE.ExtrudeGeometry;
  materialCache: Map<string, { front: THREE.MeshPhysicalMaterial; back: THREE.MeshPhysicalMaterial }>;
  rimSelectedMat: THREE.MeshStandardMaterial;
  rimSwappableMat: THREE.MeshStandardMaterial;
  rimClaimableMat: THREE.MeshStandardMaterial;
  rimLatestMat: THREE.MeshStandardMaterial;
  rimMatchMat: THREE.MeshStandardMaterial;
  getBodyMaterials: (tileSetId: string) => {
    front: THREE.MeshPhysicalMaterial;
    back: THREE.MeshPhysicalMaterial;
  };
  dispose: () => void;
}

export function createSharedTileResources(): SharedTileResources {
  const baseW = TILE_W - 0.044;
  const baseH = TILE_H - 0.044;
  const shape = createRoundedRectShape(baseW, baseH, TILE_CORNER_R);

  // Front porcelain wafer occupies z in [0, 0.22] (+ bevel)
  const frontBodyGeom = new THREE.ExtrudeGeometry(shape, {
    depth: TILE_DEPTH * 0.46,
    bevelEnabled: true,
    bevelThickness: 0.024,
    bevelSize: 0.022,
    bevelSegments: 4,
    curveSegments: 8,
  });

  // Translucent Lucite/acrylic rear body occupies z in [-0.22, 0.015]
  const backBodyGeom = new THREE.ExtrudeGeometry(shape, {
    depth: TILE_DEPTH * 0.48,
    bevelEnabled: true,
    bevelThickness: 0.024,
    bevelSize: 0.022,
    bevelSegments: 4,
    curveSegments: 8,
  });
  backBodyGeom.translate(0, 0, -TILE_DEPTH * 0.48);

  const facePlateGeom = createNormalizedFaceGeometry(TILE_W - 0.075, TILE_H - 0.075, TILE_CORNER_R * 0.72);
  const rimGeom = createSelectionRimGeometry(TILE_W, TILE_H, TILE_CORNER_R);

  const rimSelectedMat = new THREE.MeshStandardMaterial({
    color: '#ffd166',
    emissive: '#f59e0b',
    emissiveIntensity: 0.85,
    metalness: 0.45,
    roughness: 0.22,
  });

  const rimSwappableMat = new THREE.MeshStandardMaterial({
    color: '#5eead4',
    emissive: '#14b8a6',
    emissiveIntensity: 0.9,
    metalness: 0.35,
    roughness: 0.25,
  });

  const rimClaimableMat = new THREE.MeshStandardMaterial({
    color: '#fde047',
    emissive: '#eab308',
    emissiveIntensity: 1.0,
    metalness: 0.4,
    roughness: 0.2,
  });

  const rimLatestMat = new THREE.MeshStandardMaterial({
    color: '#fbbf24',
    emissive: '#f59e0b',
    emissiveIntensity: 0.95,
    metalness: 0.42,
    roughness: 0.2,
  });

  const rimMatchMat = new THREE.MeshStandardMaterial({
    color: '#38bdf8',
    emissive: '#0284c7',
    emissiveIntensity: 0.95,
    metalness: 0.3,
    roughness: 0.22,
  });

  const materialCache = new Map<
    string,
    { front: THREE.MeshPhysicalMaterial; back: THREE.MeshPhysicalMaterial }
  >();

  const getBodyMaterials = (tileSetId: string) => {
    const key = tileSetId in TILE_BODY_SPECS ? tileSetId : 'ivory';
    const existing = materialCache.get(key);
    if (existing) return existing;

    const spec = TILE_BODY_SPECS[key];
    const front = new THREE.MeshPhysicalMaterial({
      color: spec.frontColor,
      roughness: 0.16,
      metalness: 0.02,
      clearcoat: 0.92,
      clearcoatRoughness: 0.1,
    });

    const back = new THREE.MeshPhysicalMaterial({
      color: spec.backColor,
      attenuationColor: new THREE.Color(spec.attenuationColor),
      attenuationDistance: 0.55,
      transmission: spec.transmission,
      thickness: 0.55,
      ior: 1.49,
      roughness: spec.roughness,
      metalness: 0.02,
      clearcoat: spec.clearcoat,
      clearcoatRoughness: 0.08,
      emissive: spec.emissive ? new THREE.Color(spec.emissive) : new THREE.Color('#000000'),
    });

    const pair = { front, back };
    materialCache.set(key, pair);
    return pair;
  };

  const dispose = () => {
    frontBodyGeom.dispose();
    backBodyGeom.dispose();
    facePlateGeom.dispose();
    rimGeom.dispose();
    rimSelectedMat.dispose();
    rimSwappableMat.dispose();
    rimClaimableMat.dispose();
    rimLatestMat.dispose();
    rimMatchMat.dispose();
    for (const pair of materialCache.values()) {
      pair.front.dispose();
      pair.back.dispose();
    }
    materialCache.clear();
  };

  return {
    frontBodyGeom,
    backBodyGeom,
    facePlateGeom,
    rimGeom,
    materialCache,
    rimSelectedMat,
    rimSwappableMat,
    rimClaimableMat,
    rimLatestMat,
    rimMatchMat,
    getBodyMaterials,
    dispose,
  };
}

export interface TileMeshHandle {
  group: THREE.Group;
  frontMesh: THREE.Mesh;
  backMesh: THREE.Mesh;
  faceMesh: THREE.Mesh | null;
  rimMesh: THREE.Mesh;
  faceMat: THREE.MeshStandardMaterial | null;
  currentTileKey: string;
  currentSetId: string;
  dispose: () => void;
}

export function createTileMeshHandle(
  resources: SharedTileResources,
  tileSetId: string,
  tile: Tile | null,
  maxAnisotropy: number,
): TileMeshHandle {
  const group = new THREE.Group();
  const mats = resources.getBodyMaterials(tileSetId);

  const frontMesh = new THREE.Mesh(resources.frontBodyGeom, mats.front);
  frontMesh.castShadow = true;
  frontMesh.receiveShadow = true;
  group.add(frontMesh);

  const backMesh = new THREE.Mesh(resources.backBodyGeom, mats.back);
  backMesh.castShadow = true;
  backMesh.receiveShadow = true;
  group.add(backMesh);

  let faceMat: THREE.MeshStandardMaterial | null = null;
  let faceMesh: THREE.Mesh | null = null;

  if (tile) {
    const tex = getTileFaceTexture(tile, tileSetId, maxAnisotropy);
    faceMat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.88,
      metalness: 0.0,
      envMapIntensity: 0.05,
    });
    faceMesh = new THREE.Mesh(resources.facePlateGeom, faceMat);
    faceMesh.position.z = TILE_DEPTH * 0.46 + 0.026;
    faceMesh.receiveShadow = true;
    group.add(faceMesh);
  }

  const rimMesh = new THREE.Mesh(resources.rimGeom, resources.rimSelectedMat);
  rimMesh.position.z = TILE_DEPTH * 0.44;
  rimMesh.visible = false;
  group.add(rimMesh);

  return {
    group,
    frontMesh,
    backMesh,
    faceMesh,
    rimMesh,
    faceMat,
    currentTileKey: tile ? tile.id : 'back',
    currentSetId: tileSetId,
    dispose: () => {
      faceMat?.dispose();
    },
  };
}

export function syncTileMeshAppearance(
  handle: TileMeshHandle,
  resources: SharedTileResources,
  tile: Tile | null,
  tileSetId: string,
  maxAnisotropy: number,
): void {
  if (handle.currentSetId !== tileSetId) {
    const mats = resources.getBodyMaterials(tileSetId);
    handle.frontMesh.material = mats.front;
    handle.backMesh.material = mats.back;
  }

  if (tile && handle.faceMesh && handle.faceMat) {
    const nextTex = getTileFaceTexture(tile, tileSetId, maxAnisotropy);
    if (handle.faceMat.map !== nextTex) {
      handle.faceMat.map = nextTex;
      handle.faceMat.needsUpdate = true;
    }
    handle.currentTileKey = tile.id;
  }
  handle.currentSetId = tileSetId;
}

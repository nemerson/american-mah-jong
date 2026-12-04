import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { PlayerView } from '../net/types';
import type { Tile } from '../types/mahjong';
import type { UiSkinId } from '../theme/themes';
import { getTileKey } from '../engine/rules';
import { buildTableEnvironment, type TableEnvironmentHandle } from './buildTableEnvironment';
import { buildTileRack, type TileRackHandle } from './buildTileRack';
import {
  TILE_DEPTH,
  TILE_H,
  TILE_W,
  createRoundedRectShape,
  createSharedTileResources,
  createTileMeshHandle,
  syncTileMeshAppearance,
  type SharedTileResources,
  type TileMeshHandle,
} from './tileGeometry';

export type DiscardSortMode = 'chronological' | 'grouped';

const SUIT_ORDER: Record<string, number> = { dots: 0, bams: 1, craks: 2 };
const WIND_ORDER: Record<string, number> = { north: 0, east: 1, south: 2, west: 3 };
const DRAGON_ORDER: Record<string, number> = { red: 0, green: 1, white: 2 };

function discardSortRank(tile: Tile): number {
  switch (tile.type) {
    case 'suit':
      return SUIT_ORDER[tile.suit] * 20 + tile.value;
    case 'wind':
      return 100 + WIND_ORDER[tile.wind];
    case 'dragon':
      return 120 + DRAGON_ORDER[tile.dragon];
    case 'flower':
      return 140 + tile.value;
    case 'joker':
      return 160;
  }
}

export function sortDiscardsForDisplay(discards: Tile[], mode: DiscardSortMode): Tile[] {
  if (mode === 'chronological') return discards;
  return [...discards].sort((a, b) => discardSortRank(a) - discardSortRank(b));
}

export interface BoardTileHoverInfo {
  tile: Tile;
  clientX: number;
  clientY: number;
}

export interface ThreeTableProps {
  view: PlayerView;
  orderedHand: Tile[];
  selectedTileIds: string[];
  lastDrawnTileId: string | null;
  swappableJokersByOwner: Map<number, Set<number>>;
  canClaimDiscard: boolean;
  discardSortMode: DiscardSortMode;
  highlightTileKey: string | null;
  tileSetId: string;
  matId: string;
  uiSkin: UiSkinId;
  onTileClick: (tile: Tile) => void;
  onReorder: (newOrder: Tile[]) => void;
  onClaimLatestDiscard: () => void;
  onSwapExposedJoker: (ownerIndex: number, exposureIndex: number) => void;
  onHoverBoardTile?: (info: BoardTileHoverInfo | null) => void;
}

interface HandEntry {
  tile: Tile;
  handle: TileMeshHandle;
  targetPos: THREE.Vector3;
  targetRotX: number;
  targetRotZ: number;
}

interface StaticTileEntry {
  key: string;
  handle: TileMeshHandle;
  tile: Tile | null;
  baseY: number;
  isDiscard: boolean;
  meta?: {
    kind: 'latest-discard' | 'swappable-joker' | 'board-tile';
    ownerIndex?: number;
    exposureIndex?: number;
    staticKey?: string;
    tile?: Tile;
  };
}

const RACK_Z = 5.28;
const RACK_BASE_Y = 0.78;
const RACK_TILT_X = -0.44;
const HAND_TILE_SCALE = 1.09;
const RACK_DRAG_PLANE = new THREE.Plane(new THREE.Vector3(0, 1, 0), -RACK_BASE_Y);

function seededJitter(seed: string): number {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return ((hash % 1000) / 1000 - 0.5) * 0.055;
}

export class TableSceneController {
  private readonly canvas: HTMLCanvasElement;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly envRT: THREE.WebGLRenderTarget;
  private readonly pmrem: THREE.PMREMGenerator;
  private readonly tileResources: SharedTileResources;

  private readonly envRoot = new THREE.Group();
  private readonly rackRoot = new THREE.Group();
  private readonly handRoot = new THREE.Group();
  private readonly boardTilesRoot = new THREE.Group();
  private readonly latestDiscardHalo: THREE.Mesh;
  private readonly latestDiscardHaloMat: THREE.MeshStandardMaterial;
  private latestDiscardBaseScale = 1;

  private currentEnvHandle: TableEnvironmentHandle | null = null;
  private currentRackHandle: TileRackHandle | null = null;
  private currentMatKey = '';
  private currentRackKey = '';

  private readonly handEntries = new Map<string, HandEntry>();
  private readonly staticEntries = new Map<string, StaticTileEntry>();
  private latestProps: ThreeTableProps;

  private readonly raycaster = new THREE.Raycaster();
  private readonly pointerNdc = new THREE.Vector2();
  private readonly hitPoint = new THREE.Vector3();

  private hoveredHandId: string | null = null;
  private hoveredBoardKey: string | null = null;
  private dragTileId: string | null = null;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragOffsetX = 0;
  private dragWorldX = 0;
  private isDragging = false;

  private rafId = 0;
  private lastFrameMs = 0;
  private elapsedSec = 0;
  private disposed = false;
  private readonly reduceMotion: boolean;
  private readonly resizeObserver: ResizeObserver;

  constructor(canvas: HTMLCanvasElement, initialProps: ThreeTableProps) {
    this.canvas = canvas;
    this.latestProps = initialProps;
    this.reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 0.92;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#27473e');

    this.pmrem = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.envRT = this.pmrem.fromScene(roomEnv, 0.04);
    roomEnv.dispose();
    this.scene.environment = this.envRT.texture;
    this.scene.environmentIntensity = 0.5;

    this.camera = new THREE.PerspectiveCamera(34, 16 / 9, 0.5, 80);
    this.setupLights();

    this.tileResources = createSharedTileResources();
    const haloOuter = createRoundedRectShape(TILE_W + 0.24, TILE_H + 0.24, 0.16);
    const haloInner = createRoundedRectShape(TILE_W + 0.04, TILE_H + 0.04, 0.11);
    haloOuter.holes.push(haloInner);
    const haloGeom = new THREE.ShapeGeometry(haloOuter, 8);
    haloGeom.rotateX(-Math.PI / 2);
    this.latestDiscardHaloMat = new THREE.MeshStandardMaterial({
      color: '#fde047',
      emissive: '#f59e0b',
      emissiveIntensity: 1.15,
      roughness: 0.2,
      metalness: 0.25,
      transparent: true,
      opacity: 0.92,
    });
    this.latestDiscardHalo = new THREE.Mesh(haloGeom, this.latestDiscardHaloMat);
    this.latestDiscardHalo.visible = false;
    this.boardTilesRoot.add(this.latestDiscardHalo);

    this.rackRoot.position.set(0, 0.16, RACK_Z);
    this.scene.add(this.envRoot, this.rackRoot, this.boardTilesRoot, this.handRoot);

    this.handleResize();
    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    if (canvas.parentElement) {
      this.resizeObserver.observe(canvas.parentElement);
    }

    canvas.addEventListener('pointerdown', this.onPointerDown);
    canvas.addEventListener('pointermove', this.onPointerMove);
    canvas.addEventListener('pointerup', this.onPointerUp);
    canvas.addEventListener('pointercancel', this.onPointerUp);
    canvas.addEventListener('pointerleave', this.onPointerLeave);

    this.syncProps(initialProps, true);
    this.lastFrameMs = performance.now();
    this.tick(this.lastFrameMs);
  }

  private setupLights(): void {
    const hemi = new THREE.HemisphereLight('#fffdf5', '#4b6c61', 0.42);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight('#fff8ea', 1.18);
    sun.position.set(-8.5, 16.5, 7.5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -11.5;
    sun.shadow.camera.right = 11.5;
    sun.shadow.camera.top = 9.5;
    sun.shadow.camera.bottom = -9.5;
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 36;
    sun.shadow.bias = -0.00045;
    sun.shadow.normalBias = 0.018;
    this.scene.add(sun);

    const rimLight = new THREE.DirectionalLight('#daf3ef', 0.22);
    rimLight.position.set(9.5, 8.5, -7.5);
    this.scene.add(rimLight);
  }

  private handleResize(): void {
    const parent = this.canvas.parentElement;
    const width = Math.max(320, parent?.clientWidth ?? window.innerWidth);
    const height = Math.max(240, parent?.clientHeight ?? window.innerHeight);
    this.renderer.setSize(width, height, false);

    const aspect = width / height;
    this.camera.aspect = aspect;
    // Scale distance cleanly on narrower desktop & tablet windows so left/right walls & rack ends never clip
    const distScale = aspect < 1.62 ? Math.min(1.58, 1.62 / aspect) : 1.0;
    this.camera.position.set(0, 12.6 * distScale, 12.2 * distScale);
    this.camera.lookAt(0, 0.2, 0.65);
    this.camera.updateProjectionMatrix();
  }

  public syncProps(props: ThreeTableProps, snapImmediate = false): void {
    if (this.disposed) return;
    this.latestProps = props;

    this.syncEnvironmentAndRack(props.matId, props.uiSkin);
    this.syncHand(props, snapImmediate || this.reduceMotion);
    this.syncStaticBoardTiles(props);
  }

  private syncEnvironmentAndRack(matId: string, uiSkin: UiSkinId): void {
    const envKey = `${matId}:${uiSkin}`;
    if (envKey !== this.currentMatKey) {
      if (this.currentEnvHandle) {
        this.envRoot.remove(this.currentEnvHandle.group);
        this.currentEnvHandle.dispose();
      }
      this.currentEnvHandle = buildTableEnvironment(matId, uiSkin);
      this.envRoot.add(this.currentEnvHandle.group);
      this.currentMatKey = envKey;
    }

    if (uiSkin !== this.currentRackKey) {
      if (this.currentRackHandle) {
        this.rackRoot.remove(this.currentRackHandle.group);
        this.currentRackHandle.dispose();
      }
      this.currentRackHandle = buildTileRack(uiSkin);
      this.rackRoot.add(this.currentRackHandle.group);
      this.currentRackKey = uiSkin;
    }
  }

  private getHandStep(count: number): number {
    const scaledW = TILE_W * HAND_TILE_SCALE;
    if (count <= 13) return scaledW + 0.055;
    if (count === 14) return scaledW + 0.042;
    return scaledW + 0.022;
  }

  private getHandSlotX(index: number, count: number): number {
    const step = this.getHandStep(count);
    const totalW = Math.max(0, count - 1) * step;
    return -totalW / 2 + index * step;
  }

  private syncHand(props: ThreeTableProps, snapImmediate: boolean): void {
    const { orderedHand, selectedTileIds, lastDrawnTileId, tileSetId } = props;
    const selectedSet = new Set(selectedTileIds);
    const keepIds = new Set<string>();
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    const count = orderedHand.length;

    for (let i = 0; i < count; i++) {
      const tile = orderedHand[i];
      keepIds.add(tile.id);

      let entry = this.handEntries.get(tile.id);
      if (!entry) {
        const handle = createTileMeshHandle(this.tileResources, tileSetId, tile, maxAniso);
        handle.group.scale.setScalar(HAND_TILE_SCALE);
        handle.group.userData = { kind: 'hand', tileId: tile.id };
        this.handRoot.add(handle.group);
        const startX = this.getHandSlotX(i, count);
        handle.group.position.set(startX, RACK_BASE_Y + 0.35, RACK_Z - 0.35);
        handle.group.rotation.set(RACK_TILT_X, 0, 0);
        entry = {
          tile,
          handle,
          targetPos: new THREE.Vector3(startX, RACK_BASE_Y, RACK_Z),
          targetRotX: RACK_TILT_X,
          targetRotZ: 0,
        };
        this.handEntries.set(tile.id, entry);
      } else {
        entry.tile = tile;
        entry.handle.group.scale.setScalar(HAND_TILE_SCALE);
        syncTileMeshAppearance(entry.handle, this.tileResources, tile, tileSetId, maxAniso);
      }

      const isSelected = selectedSet.has(tile.id);
      const isHovered = this.hoveredHandId === tile.id;
      const isDrawn = lastDrawnTileId === tile.id;
      const isBeingDragged = this.isDragging && this.dragTileId === tile.id;

      const x = isBeingDragged ? this.dragWorldX : this.getHandSlotX(i, count);
      const y =
        RACK_BASE_Y +
        (isBeingDragged ? 0.32 : isSelected ? 0.24 : isHovered ? 0.1 : 0);
      const z = RACK_Z + (isBeingDragged ? 0.14 : isSelected ? 0.07 : isHovered ? 0.03 : 0);

      entry.targetPos.set(x, y, z);
      entry.targetRotX = isSelected || isBeingDragged ? -0.34 : RACK_TILT_X;
      entry.targetRotZ = isBeingDragged ? -0.025 : 0;

      if (isSelected) {
        entry.handle.rimMesh.material = this.tileResources.rimSelectedMat;
        entry.handle.rimMesh.visible = true;
      } else if (isDrawn) {
        entry.handle.rimMesh.material = this.tileResources.rimSwappableMat;
        entry.handle.rimMesh.visible = true;
      } else {
        entry.handle.rimMesh.visible = false;
      }

      if (snapImmediate && !isBeingDragged) {
        entry.handle.group.position.copy(entry.targetPos);
        entry.handle.group.rotation.x = entry.targetRotX;
        entry.handle.group.rotation.z = entry.targetRotZ;
      }
    }

    for (const [id, entry] of this.handEntries.entries()) {
      if (!keepIds.has(id)) {
        this.handRoot.remove(entry.handle.group);
        entry.handle.dispose();
        this.handEntries.delete(id);
      }
    }
  }

  private upsertStaticTile(
    key: string,
    tile: Tile | null,
    tileSetId: string,
    pos: [number, number, number],
    rot: [number, number, number],
    scale: number,
    isDiscard = false,
    rimMat?: THREE.Material,
    meta?: StaticTileEntry['meta'],
  ): void {
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    let entry = this.staticEntries.get(key);
    if (!entry) {
      const handle = createTileMeshHandle(this.tileResources, tileSetId, tile, maxAniso);
      this.boardTilesRoot.add(handle.group);
      entry = { key, handle, tile, baseY: pos[1], isDiscard, meta };
      this.staticEntries.set(key, entry);
    } else {
      entry.tile = tile;
      entry.baseY = pos[1];
      entry.isDiscard = isDiscard;
      entry.meta = meta;
      syncTileMeshAppearance(entry.handle, this.tileResources, tile, tileSetId, maxAniso);
    }

    const hoverLift = isDiscard && this.hoveredBoardKey === key ? 0.07 : 0;
    entry.handle.group.position.set(pos[0], pos[1] + hoverLift, pos[2]);
    entry.handle.group.rotation.set(rot[0], rot[1], rot[2]);
    entry.handle.group.scale.setScalar(scale);
    entry.handle.group.userData = tile
      ? {
          ...(meta ?? { kind: 'board-tile' as const }),
          staticKey: key,
          tile,
        }
      : { staticKey: key };

    if (rimMat) {
      entry.handle.rimMesh.material = rimMat;
      entry.handle.rimMesh.visible = true;
    } else {
      entry.handle.rimMesh.visible = false;
    }
  }

  private syncStaticBoardTiles(props: ThreeTableProps): void {
    const { view, tileSetId, swappableJokersByOwner, canClaimDiscard } = props;
    const trayFloorY = this.currentEnvHandle?.trayFloorY ?? 0.16;
    const activeKeys = new Set<string>();

    // 1. Standing Opponent Walls & Exposures
    const seatOffsets: Array<{ offset: number; role: 'right' | 'across' | 'left' }> = [
      { offset: 1, role: 'right' },
      { offset: 2, role: 'across' },
      { offset: 3, role: 'left' },
    ];

    for (const { offset, role } of seatOffsets) {
      const seatIndex = (view.mySeat + offset) % 4;
      const seat = view.seats[seatIndex];
      if (!seat) continue;

      const count = Math.min(14, seat.handCount);
      const wallScale = 0.72;
      const step = 0.56;
      const span = Math.max(0, count - 1) * step;

      for (let i = 0; i < count; i++) {
        const key = `opp-wall-${role}-${i}`;
        activeKeys.add(key);
        const along = -span / 2 + i * step;

        if (role === 'across') {
          this.upsertStaticTile(
            key,
            null,
            tileSetId,
            [along, 0.54, -4.45],
            [0.14, Math.PI, 0],
            wallScale,
          );
        } else if (role === 'left') {
          this.upsertStaticTile(
            key,
            null,
            tileSetId,
            [-6.65, 0.54, along - 0.15],
            [0.14, -Math.PI / 2, 0],
            wallScale,
          );
        } else {
          this.upsertStaticTile(
            key,
            null,
            tileSetId,
            [6.65, 0.54, -along - 0.15],
            [0.14, Math.PI / 2, 0],
            wallScale,
          );
        }
      }

      // Opponent exposed melds laid flat face-up cleanly between their wall & compass letters
      const expScale = 0.66;
      const swappableExps = swappableJokersByOwner.get(seatIndex);
      let flatIndex = 0;
      for (let eIdx = 0; eIdx < seat.exposures.length; eIdx++) {
        const groupTiles = seat.exposures[eIdx];
        const canSwap = swappableExps?.has(eIdx) ?? false;
        for (let tIdx = 0; tIdx < groupTiles.length; tIdx++) {
          const t = groupTiles[tIdx];
          const key = `exp-${seatIndex}-${eIdx}-${tIdx}-${t.id}`;
          activeKeys.add(key);
          const spacing = flatIndex * 0.52 + eIdx * 0.14;
          const yFlat = 0.158 + (TILE_DEPTH * expScale) / 2;

          let pos: [number, number, number];
          let rot: [number, number, number];
          if (role === 'across') {
            pos = [-2.6 + spacing, yFlat, -3.65];
            rot = [-Math.PI / 2, 0, Math.PI];
          } else if (role === 'left') {
            pos = [-5.55, yFlat, -2.1 + spacing];
            rot = [-Math.PI / 2, 0, Math.PI / 2];
          } else {
            pos = [5.55, yFlat, 2.0 - spacing];
            rot = [-Math.PI / 2, 0, -Math.PI / 2];
          }

          const isJokerRim = canSwap && t.type === 'joker';
          this.upsertStaticTile(
            key,
            t,
            tileSetId,
            pos,
            rot,
            expScale,
            false,
            isJokerRim ? this.tileResources.rimSwappableMat : undefined,
            isJokerRim ? { kind: 'swappable-joker', ownerIndex: seatIndex, exposureIndex: eIdx } : undefined,
          );
          flatIndex++;
        }
      }
    }

    // 2. Human player's own flat exposures positioned cleanly on front-right mat clear of action HUD
    const mySeat = view.seats[view.mySeat];
    if (mySeat && mySeat.exposures.length > 0) {
      const myScale = 0.72;
      let cursorX = 2.65;
      const yFlat = 0.158 + (TILE_DEPTH * myScale) / 2;

      for (let eIdx = 0; eIdx < mySeat.exposures.length; eIdx++) {
        const groupTiles = mySeat.exposures[eIdx];
        for (let tIdx = 0; tIdx < groupTiles.length; tIdx++) {
          const t = groupTiles[tIdx];
          const key = `exp-self-${eIdx}-${tIdx}-${t.id}`;
          activeKeys.add(key);
          this.upsertStaticTile(
            key,
            t,
            tileSetId,
            [cursorX, yFlat, 3.25],
            [-Math.PI / 2, 0, 0],
            myScale,
          );
          cursorX += 0.58;
        }
        cursorX += 0.18;
      }
    }

    // 3. Full-mat never-stacking adaptive discard grid + always-highlighted latest discard + match radar
    const rawDiscards = view.discards;
    const discCount = rawDiscards.length;
    const latestDiscardId = discCount > 0 ? rawDiscards[discCount - 1].id : null;
    const displayDiscards = sortDiscardsForDisplay(rawDiscards, props.discardSortMode);

    // Determine active match-radar tile key from hovered hand tile, hovered board tile, or selected hand tile
    let effectiveHighlightKey: string | null = props.highlightTileKey;
    if (this.hoveredHandId) {
      const hoveredHandTile = props.orderedHand.find(t => t.id === this.hoveredHandId);
      if (hoveredHandTile) effectiveHighlightKey = getTileKey(hoveredHandTile);
    } else if (this.hoveredBoardKey) {
      const hoveredEntry = this.staticEntries.get(this.hoveredBoardKey);
      if (hoveredEntry?.tile) effectiveHighlightKey = getTileKey(hoveredEntry.tile);
    }

    // 4-tier never-stacking grid across the open mat interior (supports up to 98+ discards flat!)
    let cols = 9;
    let discScale = 0.94;
    let dx = 0.86;
    let dz = 1.12;
    if (discCount > 78) {
      cols = 14;
      discScale = 0.67;
      dx = 0.65;
      dz = 0.75;
    } else if (discCount > 55) {
      cols = 13;
      discScale = 0.74;
      dx = 0.7;
      dz = 0.85;
    } else if (discCount > 36) {
      cols = 11;
      discScale = 0.84;
      dx = 0.78;
      dz = 0.99;
    }

    const rows = Math.max(1, Math.ceil(discCount / cols));
    const yDisc = trayFloorY + (TILE_DEPTH * discScale) / 2;
    const arenaCenterZ = -0.22;
    const startZ = arenaCenterZ - ((rows - 1) * dz) / 2;
    const fullRowStartX = -((Math.min(discCount, cols) - 1) * dx) / 2;

    this.latestDiscardHalo.visible = false;

    for (let i = 0; i < discCount; i++) {
      const tile = displayDiscards[i];
      const row = Math.floor(i / cols);
      const col = i % cols;
      const px = fullRowStartX + col * dx;
      const pz = startZ + row * dz;

      const isLatest = tile.id === latestDiscardId;
      const clickableLatest = isLatest && canClaimDiscard;
      const isMatch = !isLatest && effectiveHighlightKey !== null && getTileKey(tile) === effectiveHighlightKey;

      const py = yDisc + (isLatest ? 0.048 : isMatch ? 0.032 : 0);
      const rimMat = clickableLatest
        ? this.tileResources.rimClaimableMat
        : isLatest
          ? this.tileResources.rimLatestMat
          : isMatch
            ? this.tileResources.rimMatchMat
            : undefined;

      if (isLatest) {
        this.latestDiscardBaseScale = discScale;
        this.latestDiscardHalo.position.set(px, trayFloorY + 0.008, pz);
        this.latestDiscardHalo.scale.setScalar(discScale);
        this.latestDiscardHalo.visible = true;
      }

      const key = `discard-${tile.id}`;
      activeKeys.add(key);

      this.upsertStaticTile(
        key,
        tile,
        tileSetId,
        [px, py, pz],
        [-Math.PI / 2, 0, seededJitter(tile.id) * 0.25],
        discScale,
        true,
        rimMat,
        clickableLatest ? { kind: 'latest-discard' } : undefined,
      );
    }

    for (const [key, entry] of this.staticEntries.entries()) {
      if (!activeKeys.has(key)) {
        this.boardTilesRoot.remove(entry.handle.group);
        entry.handle.dispose();
        this.staticEntries.delete(key);
      }
    }
  }

  private updateRaycasterFromEvent(e: PointerEvent): void {
    const rect = this.canvas.getBoundingClientRect();
    this.pointerNdc.x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    this.pointerNdc.y = -(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
  }

  private findHandTileFromIntersections(): string | null {
    const hits = this.raycaster.intersectObjects(this.handRoot.children, true);
    for (const hit of hits) {
      let cur: THREE.Object3D | null = hit.object;
      while (cur && cur.parent !== this.handRoot) {
        cur = cur.parent;
      }
      if (cur && typeof cur.userData?.tileId === 'string') {
        return cur.userData.tileId;
      }
    }
    return null;
  }

  private findBoardHitFromIntersections(): StaticTileEntry['meta'] | null {
    const hits = this.raycaster.intersectObjects(this.boardTilesRoot.children, true);
    for (const hit of hits) {
      let cur: THREE.Object3D | null = hit.object;
      while (cur && cur.parent !== this.boardTilesRoot) {
        cur = cur.parent;
      }
      const meta = cur?.userData as StaticTileEntry['meta'] | undefined;
      if (meta && (meta.tile || meta.kind === 'latest-discard' || meta.kind === 'swappable-joker')) {
        return meta;
      }
    }
    return null;
  }

  private clearBoardHover(): void {
    if (this.hoveredBoardKey) {
      const prev = this.staticEntries.get(this.hoveredBoardKey);
      if (prev && prev.isDiscard) {
        prev.handle.group.position.y = prev.baseY;
      }
      this.hoveredBoardKey = null;
      this.latestProps.onHoverBoardTile?.(null);
    }
  }

  private readonly onPointerDown = (e: PointerEvent): void => {
    if (e.button !== 0) return;
    this.updateRaycasterFromEvent(e);
    this.clearBoardHover();

    const tileId = this.findHandTileFromIntersections();
    if (tileId) {
      const entry = this.handEntries.get(tileId);
      if (!entry) return;
      this.dragTileId = tileId;
      this.dragStartX = e.clientX;
      this.dragStartY = e.clientY;
      this.isDragging = false;
      if (this.raycaster.ray.intersectPlane(RACK_DRAG_PLANE, this.hitPoint)) {
        this.dragOffsetX = entry.handle.group.position.x - this.hitPoint.x;
        this.dragWorldX = entry.handle.group.position.x;
      }
      return;
    }

    const boardAction = this.findBoardHitFromIntersections();
    if (boardAction?.kind === 'latest-discard') {
      this.latestProps.onClaimLatestDiscard();
    } else if (
      boardAction?.kind === 'swappable-joker' &&
      boardAction.ownerIndex !== undefined &&
      boardAction.exposureIndex !== undefined
    ) {
      this.latestProps.onSwapExposedJoker(boardAction.ownerIndex, boardAction.exposureIndex);
    }
  };

  private readonly onPointerMove = (e: PointerEvent): void => {
    this.updateRaycasterFromEvent(e);

    if (this.dragTileId) {
      const dist = Math.hypot(e.clientX - this.dragStartX, e.clientY - this.dragStartY);
      if (!this.isDragging && dist > 7) {
        this.isDragging = true;
        try {
          this.canvas.setPointerCapture(e.pointerId);
        } catch {
          // Safe fallback if synthetic pointer event
        }
      }

      if (this.isDragging && this.raycaster.ray.intersectPlane(RACK_DRAG_PLANE, this.hitPoint)) {
        const hand = this.latestProps.orderedHand;
        const count = hand.length;
        const minX = this.getHandSlotX(0, count) - 0.35;
        const maxX = this.getHandSlotX(count - 1, count) + 0.35;
        this.dragWorldX = Math.max(minX, Math.min(maxX, this.hitPoint.x + this.dragOffsetX));

        const currentIdx = hand.findIndex(t => t.id === this.dragTileId);
        if (currentIdx !== -1) {
          let closestIdx = currentIdx;
          let bestDist = Infinity;
          for (let i = 0; i < count; i++) {
            const slotX = this.getHandSlotX(i, count);
            const d = Math.abs(this.dragWorldX - slotX);
            if (d < bestDist) {
              bestDist = d;
              closestIdx = i;
            }
          }
          if (closestIdx !== currentIdx) {
            const nextOrder = [...hand];
            const [moved] = nextOrder.splice(currentIdx, 1);
            nextOrder.splice(closestIdx, 0, moved);
            this.latestProps.onReorder(nextOrder);
          } else {
            this.syncHand(this.latestProps, false);
          }
        }
        this.canvas.style.cursor = 'grabbing';
        return;
      }
    }

    const hoveredHand = this.findHandTileFromIntersections();
    const hoveredBoard = hoveredHand ? null : this.findBoardHitFromIntersections();

    if (hoveredHand !== this.hoveredHandId) {
      this.hoveredHandId = hoveredHand;
      this.syncHand(this.latestProps, this.reduceMotion);
      this.syncStaticBoardTiles(this.latestProps);
    }

    if (hoveredBoard?.tile && hoveredBoard.staticKey) {
      const boardHoverChanged = this.hoveredBoardKey !== hoveredBoard.staticKey;
      if (this.hoveredBoardKey && boardHoverChanged) {
        const prev = this.staticEntries.get(this.hoveredBoardKey);
        if (prev && prev.isDiscard) {
          prev.handle.group.position.y = prev.baseY;
        }
      }
      this.hoveredBoardKey = hoveredBoard.staticKey;
      if (boardHoverChanged) {
        this.syncStaticBoardTiles(this.latestProps);
      }
      const cur = this.staticEntries.get(hoveredBoard.staticKey);
      if (cur && cur.isDiscard) {
        cur.handle.group.position.y = cur.baseY + 0.07;
      }
      this.latestProps.onHoverBoardTile?.({
        tile: hoveredBoard.tile,
        clientX: e.clientX,
        clientY: e.clientY,
      });
    } else if (this.hoveredBoardKey !== null) {
      this.clearBoardHover();
      this.syncStaticBoardTiles(this.latestProps);
    }

    const isClickableBoard =
      hoveredBoard?.kind === 'latest-discard' || hoveredBoard?.kind === 'swappable-joker';
    this.canvas.style.cursor = hoveredHand || isClickableBoard ? 'pointer' : 'default';
  };

  private readonly onPointerUp = (e: PointerEvent): void => {
    if (!this.dragTileId) return;
    const tileId = this.dragTileId;
    const wasDragging = this.isDragging;

    if (wasDragging) {
      try {
        if (this.canvas.hasPointerCapture(e.pointerId)) {
          this.canvas.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore if already released
      }
    }

    this.dragTileId = null;
    this.isDragging = false;
    this.syncHand(this.latestProps, this.reduceMotion);

    if (!wasDragging) {
      const tile = this.latestProps.orderedHand.find(t => t.id === tileId);
      if (tile) {
        this.latestProps.onTileClick(tile);
      }
    }
    this.canvas.style.cursor = this.hoveredHandId ? 'pointer' : 'default';
  };

  private readonly onPointerLeave = (): void => {
    const hadHover = this.hoveredBoardKey !== null || this.hoveredHandId !== null;
    this.clearBoardHover();
    if (this.hoveredHandId !== null && !this.isDragging) {
      this.hoveredHandId = null;
      this.syncHand(this.latestProps, this.reduceMotion);
      this.canvas.style.cursor = 'default';
    }
    if (hadHover) {
      this.syncStaticBoardTiles(this.latestProps);
    }
  };

  private readonly tick = (nowMs: number): void => {
    if (this.disposed) return;
    const dt = Math.min(0.05, Math.max(0.001, (nowMs - this.lastFrameMs) / 1000));
    this.lastFrameMs = nowMs;
    this.elapsedSec += dt;

    const alpha = this.reduceMotion ? 1 : 1 - Math.exp(-16 * dt);
    const pulse = 0.72 + Math.sin(this.elapsedSec * 4.2) * 0.28;
    this.tileResources.rimClaimableMat.emissiveIntensity = 0.75 + pulse * 0.55;
    this.tileResources.rimSwappableMat.emissiveIntensity = 0.65 + pulse * 0.4;
    this.tileResources.rimLatestMat.emissiveIntensity = 0.7 + pulse * 0.45;
    this.tileResources.rimMatchMat.emissiveIntensity = 0.7 + pulse * 0.35;

    if (this.latestDiscardHalo.visible) {
      const claimBoost = this.latestProps.canClaimDiscard ? 1.06 : 1.02;
      const haloScale = this.reduceMotion
        ? this.latestDiscardBaseScale
        : this.latestDiscardBaseScale * (1 + (claimBoost - 1) * pulse);
      this.latestDiscardHalo.scale.setScalar(haloScale);
      this.latestDiscardHaloMat.emissiveIntensity = this.latestProps.canClaimDiscard
        ? 1.0 + pulse * 0.65
        : 0.75 + pulse * 0.35;
    }

    for (const entry of this.handEntries.values()) {
      const grp = entry.handle.group;
      grp.position.lerp(entry.targetPos, alpha);
      grp.rotation.x += (entry.targetRotX - grp.rotation.x) * alpha;
      grp.rotation.z += (entry.targetRotZ - grp.rotation.z) * alpha;
    }

    this.renderer.render(this.scene, this.camera);
    this.rafId = requestAnimationFrame(this.tick);
  };

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    this.resizeObserver.disconnect();

    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    this.canvas.removeEventListener('pointermove', this.onPointerMove);
    this.canvas.removeEventListener('pointerup', this.onPointerUp);
    this.canvas.removeEventListener('pointercancel', this.onPointerUp);
    this.canvas.removeEventListener('pointerleave', this.onPointerLeave);

    for (const entry of this.handEntries.values()) {
      entry.handle.dispose();
    }
    this.handEntries.clear();

    for (const entry of this.staticEntries.values()) {
      entry.handle.dispose();
    }
    this.staticEntries.clear();

    this.latestDiscardHalo.geometry.dispose();
    this.latestDiscardHaloMat.dispose();
    this.currentEnvHandle?.dispose();
    this.currentRackHandle?.dispose();
    this.tileResources.dispose();
    this.envRT.dispose();
    this.pmrem.dispose();
    this.renderer.dispose();
  }
}

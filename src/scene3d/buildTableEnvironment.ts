import * as THREE from 'three';
import type { UiSkinId } from '../theme/themes';
import { createRoundedRectShape } from './tileGeometry';

export interface TableEnvironmentHandle {
  group: THREE.Group;
  trayFloorY: number;
  dispose: () => void;
}

interface MatSpec {
  tableColorA: string;
  tableColorB: string;
  matBase: string;
  matBorder: string;
  stitchColor: string;
  compassColor: string;
  floralPalette?: [string, string, string];
  style: 'chinoiserie' | 'palm-springs' | 'storybook' | 'classic';
}

const MAT_SPECS: Record<string, MatSpec> = {
  chinoiserie: {
    tableColorA: '#649386',
    tableColorB: '#477266',
    matBase: '#f4eedf',
    matBorder: '#7ea290',
    stitchColor: '#698d7c',
    compassColor: '#567867',
    floralPalette: ['#e28490', '#d85b6d', '#86a9cb'],
    style: 'chinoiserie',
  },
  'palm-springs': {
    tableColorA: '#e5ccb2',
    tableColorB: '#d1b395',
    matBase: '#63c6bf',
    matBorder: '#ffffff',
    stitchColor: '#f3725b',
    compassColor: '#ffffff',
    floralPalette: ['#f3725b', '#f8b44c', '#ffffff'],
    style: 'palm-springs',
  },
  storybook: {
    tableColorA: '#704221',
    tableColorB: '#4c2b12',
    matBase: '#2d5734',
    matBorder: '#c9973e',
    stitchColor: '#deb25a',
    compassColor: '#e4bd6b',
    floralPalette: ['#be8c3a', '#6b9445', '#b94e3c'],
    style: 'storybook',
  },
  'felt-green': {
    tableColorA: '#5f3a21',
    tableColorB: '#452815',
    matBase: '#1b5a3c',
    matBorder: '#d7af5a',
    stitchColor: '#e2bd6c',
    compassColor: 'rgba(240, 224, 178, 0.8)',
    style: 'classic',
  },
  'jade-silk': {
    tableColorA: '#4d3a2c',
    tableColorB: '#35271d',
    matBase: '#2a7560',
    matBorder: '#e2cf9f',
    stitchColor: '#d9c088',
    compassColor: 'rgba(244, 232, 198, 0.85)',
    style: 'classic',
  },
  midnight: {
    tableColorA: '#1d222e',
    tableColorB: '#12151f',
    matBase: '#18253a',
    matBorder: '#7ca7d9',
    stitchColor: '#8db4e2',
    compassColor: 'rgba(186, 212, 244, 0.78)',
    style: 'classic',
  },
  rosewood: {
    tableColorA: '#53252a',
    tableColorB: '#39181b',
    matBase: '#6d2f3c',
    matBorder: '#dfb489',
    stitchColor: '#e5be96',
    compassColor: 'rgba(245, 222, 196, 0.82)',
    style: 'classic',
  },
};

function createTableSurfaceTexture(spec: MatSpec): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, spec.tableColorA);
    grad.addColorStop(1, spec.tableColorB);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    if (spec.style === 'palm-springs') {
      // Terrazzo speckles
      const chips = ['#ffffff', '#f3725b', '#63c6bf', '#c29c76'];
      for (let i = 0; i < 240; i++) {
        ctx.fillStyle = chips[i % chips.length];
        ctx.globalAlpha = 0.25 + (i % 5) * 0.08;
        const x = (i * 97) % 512;
        const y = (i * 173) % 512;
        const r = 2 + (i % 6);
        ctx.beginPath();
        ctx.ellipse(x, y, r, r * 0.7, i * 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    } else {
      // Subtle painted wood / grain lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
      ctx.lineWidth = 2;
      for (let y = 0; y < 512; y += 14) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(170, y + ((y % 28) - 14) * 0.3, 340, y - 4, 512, y);
        ctx.stroke();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

function createWovenBumpTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = '#929292';
    for (let y = 0; y < 128; y += 4) {
      ctx.fillRect(0, y, 128, 1);
    }
    ctx.fillStyle = '#6e6e6e';
    for (let x = 0; x < 128; x += 4) {
      ctx.fillRect(x, 0, 1, 128);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(36, 24);
  return tex;
}

function drawCornerPeonyCluster(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  flipX: number,
  flipY: number,
  palette: [string, string, string],
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flipX, flipY);

  // Flowing vine branches
  ctx.strokeStyle = '#5c7f67';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(16, 16);
  ctx.quadraticCurveTo(150, 48, 300, 96);
  ctx.moveTo(22, 22);
  ctx.quadraticCurveTo(64, 155, 118, 285);
  ctx.stroke();

  // Sage leaves
  const leaves: Array<[number, number, number]> = [
    [130, 56, 0.3],
    [206, 82, 0.5],
    [262, 88, 0.15],
    [66, 145, 1.2],
    [94, 218, 1.35],
    [118, 130, 0.85],
  ];
  ctx.fillStyle = '#6c9178';
  for (const [lx, ly, rot] of leaves) {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Main peony blossom
  const drawBloom = (bx: number, by: number, rad: number, colorA: string, colorB: string) => {
    ctx.save();
    ctx.translate(bx, by);
    for (let ring = 0; ring < 2; ring++) {
      const count = ring === 0 ? 8 : 6;
      const r = ring === 0 ? rad : rad * 0.65;
      ctx.fillStyle = ring === 0 ? colorA : colorB;
      for (let i = 0; i < count; i++) {
        const a = (i * Math.PI * 2) / count + ring * 0.3;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * r * 0.45, Math.sin(a) * r * 0.45, r * 0.52, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = '#ecc86c';
    ctx.beginPath();
    ctx.arc(0, 0, rad * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  drawBloom(84, 78, 56, palette[0], palette[1]);
  drawBloom(188, 52, 34, palette[1], palette[0]);
  drawBloom(64, 198, 28, palette[2], '#c3daf0');
  drawBloom(252, 108, 20, palette[0], '#f9d3d7');

  ctx.restore();
}

function createMatTopTexture(spec: MatSpec): THREE.CanvasTexture {
  const w = 1536;
  const h = 992;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = spec.matBase;
    ctx.fillRect(0, 0, w, h);

    // Soft radial vignette warmth
    const vignette = ctx.createRadialGradient(w / 2, h / 2, h * 0.12, w / 2, h / 2, w * 0.65);
    vignette.addColorStop(0, 'rgba(255,255,255,0.14)');
    vignette.addColorStop(1, 'rgba(0,0,0,0.08)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, w, h);

    // Outer piped mat trim
    ctx.strokeStyle = spec.matBorder;
    ctx.lineWidth = spec.style === 'palm-springs' ? 28 : 22;
    ctx.strokeRect(18, 18, w - 36, h - 36);

    // Double stitched inner border
    ctx.strokeStyle = spec.stitchColor;
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 8]);
    ctx.strokeRect(48, 48, w - 96, h - 96);
    ctx.setLineDash([]);

    if (spec.style === 'chinoiserie' && spec.floralPalette) {
      drawCornerPeonyCluster(ctx, 28, 28, 1, 1, spec.floralPalette);
      drawCornerPeonyCluster(ctx, w - 28, 28, -1, 1, spec.floralPalette);
      drawCornerPeonyCluster(ctx, 28, h - 28, 1, -1, spec.floralPalette);
      drawCornerPeonyCluster(ctx, w - 28, h - 28, -1, -1, spec.floralPalette);
    } else if (spec.style === 'palm-springs' && spec.floralPalette) {
      // Mid-century geometric diagonal stripes at corners & starburst ring
      ctx.fillStyle = spec.floralPalette[0];
      for (const [cx, cy, sx, sy] of [
        [0, 0, 1, 1],
        [w, 0, -1, 1],
        [0, h, 1, -1],
        [w, h, -1, -1],
      ] as Array<[number, number, number, number]>) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(sx, sy);
        ctx.beginPath();
        ctx.moveTo(48, 48);
        ctx.lineTo(205, 48);
        ctx.lineTo(48, 205);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = spec.floralPalette[1];
        ctx.beginPath();
        ctx.moveTo(48, 128);
        ctx.lineTo(128, 48);
        ctx.lineTo(158, 48);
        ctx.lineTo(48, 158);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 238, 0, Math.PI * 2);
      ctx.stroke();
    } else if (spec.style === 'storybook' && spec.floralPalette) {
      // Brass filigree border corners
      ctx.strokeStyle = spec.floralPalette[0];
      ctx.lineWidth = 4;
      for (const [cx, cy] of [
        [72, 72],
        [w - 72, 72],
        [72, h - 72],
        [w - 72, h - 72],
      ]) {
        ctx.beginPath();
        ctx.arc(cx, cy, 34, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Cardinal direction marks (N / E / S / W) placed cleanly clear of dish & walls
    ctx.fillStyle = spec.compassColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font =
      spec.style === 'palm-springs'
        ? '700 44px "Segoe UI", system-ui, sans-serif'
        : '700 46px Georgia, "Times New Roman", serif';
    ctx.fillText('N', w / 2, h / 2 - 306);
    ctx.fillText('S', w / 2, h / 2 + 236);
    ctx.fillText('W', w / 2 - 472, h / 2 - 38);
    ctx.fillText('E', w / 2 + 472, h / 2 - 38);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createScallopedDishShape(outerR: number, lobes: number, depth: number): THREE.Shape {
  const shape = new THREE.Shape();
  const steps = lobes * 18;
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const lobe = Math.abs(Math.cos((t * lobes) / 2));
    const r = outerR + Math.pow(lobe, 1.35) * depth;
    const x = Math.cos(t) * r * 1.36;
    const y = Math.sin(t) * r * 0.78;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  return shape;
}

export function buildTableEnvironment(
  matId: string,
  uiSkin: UiSkinId,
): TableEnvironmentHandle {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  const spec = MAT_SPECS[matId] ?? MAT_SPECS.chinoiserie;

  // 1. Full-bleed tabletop surface
  const tableTex = createTableSurfaceTexture(spec);
  disposables.push(tableTex);
  const tableGeom = new THREE.PlaneGeometry(52, 36);
  const tableMat = new THREE.MeshStandardMaterial({
    map: tableTex,
    roughness: spec.style === 'palm-springs' ? 0.36 : 0.44,
    metalness: 0.04,
  });
  disposables.push(tableGeom, tableMat);

  const tableMesh = new THREE.Mesh(tableGeom, tableMat);
  tableMesh.rotation.x = -Math.PI / 2;
  tableMesh.position.y = 0;
  tableMesh.receiveShadow = true;
  group.add(tableMesh);

  // 2. Physical 3D Beveled Game Mat
  const matW = 16.4;
  const matH = 10.6;
  const matTopTex = createMatTopTexture(spec);
  const wovenBump = createWovenBumpTexture();
  disposables.push(matTopTex, wovenBump);

  const matShape = createRoundedRectShape(matW, matH, 0.36);
  const matSideGeom = new THREE.ExtrudeGeometry(matShape, {
    depth: 0.1,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.035,
    bevelSegments: 3,
    curveSegments: 8,
  });
  matSideGeom.rotateX(-Math.PI / 2);
  const matTrimMat = new THREE.MeshStandardMaterial({
    color: spec.matBorder,
    roughness: 0.65,
    metalness: 0.05,
  });
  disposables.push(matSideGeom, matTrimMat);

  const matBaseMesh = new THREE.Mesh(matSideGeom, matTrimMat);
  matBaseMesh.position.y = 0.025;
  matBaseMesh.castShadow = true;
  matBaseMesh.receiveShadow = true;
  group.add(matBaseMesh);

  const matTopPlaneGeom = new THREE.ShapeGeometry(createRoundedRectShape(matW - 0.06, matH - 0.06, 0.32), 8);
  const pos = matTopPlaneGeom.attributes.position;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uvs[i * 2] = (pos.getX(i) + (matW - 0.06) / 2) / (matW - 0.06);
    uvs[i * 2 + 1] = (pos.getY(i) + (matH - 0.06) / 2) / (matH - 0.06);
  }
  matTopPlaneGeom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  matTopPlaneGeom.rotateX(-Math.PI / 2);

  const matTopMat = new THREE.MeshStandardMaterial({
    map: matTopTex,
    bumpMap: wovenBump,
    bumpScale: 0.008,
    roughness: 0.82,
    metalness: 0.02,
  });
  disposables.push(matTopPlaneGeom, matTopMat);

  const matTopMesh = new THREE.Mesh(matTopPlaneGeom, matTopMat);
  matTopMesh.position.y = 0.152;
  matTopMesh.receiveShadow = true;
  group.add(matTopMesh);

  // 3. Real 3D Center Discard Tray tailored to uiSkin / mat
  let trayFloorY = 0.158;
  const useDish = uiSkin === 'chinoiserie' || (uiSkin !== 'palm-springs' && uiSkin !== 'storybook' && matId === 'chinoiserie');

  if (useDish) {
    // 10-lobe scalloped ceramic porcelain oval discard platter
    const outerShape = createScallopedDishShape(2.85, 10, 0.2);
    const dishBaseGeom = new THREE.ExtrudeGeometry(outerShape, {
      depth: 0.09,
      bevelEnabled: true,
      bevelThickness: 0.032,
      bevelSize: 0.035,
      bevelSegments: 4,
    });
    dishBaseGeom.rotateX(-Math.PI / 2);

    const creamPorcelainMat = new THREE.MeshPhysicalMaterial({
      color: '#fbf6ea',
      roughness: 0.16,
      metalness: 0.02,
      clearcoat: 0.92,
      clearcoatRoughness: 0.08,
    });
    disposables.push(dishBaseGeom, creamPorcelainMat);

    const dishMesh = new THREE.Mesh(dishBaseGeom, creamPorcelainMat);
    dishMesh.position.set(0, 0.165, -0.45);
    dishMesh.castShadow = true;
    dishMesh.receiveShadow = true;
    group.add(dishMesh);

    // Jade-green glazed scalloped rim lip
    const rimOuter = createScallopedDishShape(2.9, 10, 0.2);
    const rimInner = createScallopedDishShape(2.64, 10, 0.18);
    rimOuter.holes.push(rimInner);
    const dishRimGeom = new THREE.ExtrudeGeometry(rimOuter, {
      depth: 0.05,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.018,
      bevelSegments: 3,
    });
    dishRimGeom.rotateX(-Math.PI / 2);

    const jadeRimMat = new THREE.MeshPhysicalMaterial({
      color: '#5b8a77',
      roughness: 0.18,
      clearcoat: 0.9,
      clearcoatRoughness: 0.1,
    });
    disposables.push(dishRimGeom, jadeRimMat);

    const dishRimMesh = new THREE.Mesh(dishRimGeom, jadeRimMat);
    dishRimMesh.position.set(0, 0.26, -0.45);
    dishRimMesh.castShadow = true;
    dishRimMesh.receiveShadow = true;
    group.add(dishRimMesh);

    trayFloorY = 0.285;
  } else if (uiSkin === 'storybook' || matId === 'storybook') {
    // 3D mitered honey-oak wooden tray border + brass corner brackets
    const trayOuter = createRoundedRectShape(7.4, 4.25, 0.24);
    const trayInner = createRoundedRectShape(6.92, 3.77, 0.14);
    trayOuter.holes.push(trayInner);

    const woodRimGeom = new THREE.ExtrudeGeometry(trayOuter, {
      depth: 0.11,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 3,
    });
    woodRimGeom.rotateX(-Math.PI / 2);
    const oakMat = new THREE.MeshStandardMaterial({
      color: '#7c481c',
      roughness: 0.36,
      metalness: 0.06,
    });
    disposables.push(woodRimGeom, oakMat);

    const woodTrayMesh = new THREE.Mesh(woodRimGeom, oakMat);
    woodTrayMesh.position.set(0, 0.16, -0.45);
    woodTrayMesh.castShadow = true;
    woodTrayMesh.receiveShadow = true;
    group.add(woodTrayMesh);

    trayFloorY = 0.16;
  } else {
    // Crisp white/brass bordered tray outline + milled DEALER coin for Palm Springs / Classic
    const trayOuter = createRoundedRectShape(7.6, 4.25, 0.3);
    const trayInner = createRoundedRectShape(7.25, 3.9, 0.2);
    trayOuter.holes.push(trayInner);

    const borderGeom = new THREE.ExtrudeGeometry(trayOuter, {
      depth: 0.05,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.014,
      bevelSegments: 2,
    });
    borderGeom.rotateX(-Math.PI / 2);
    const borderMat = new THREE.MeshStandardMaterial({
      color: uiSkin === 'palm-springs' ? '#ffffff' : '#d6ad58',
      roughness: 0.22,
      metalness: uiSkin === 'palm-springs' ? 0.05 : 0.72,
    });
    disposables.push(borderGeom, borderMat);

    const borderMesh = new THREE.Mesh(borderGeom, borderMat);
    borderMesh.position.set(0, 0.155, -0.45);
    borderMesh.castShadow = true;
    borderMesh.receiveShadow = true;
    group.add(borderMesh);

    if (uiSkin === 'palm-springs' || matId === 'palm-springs') {
      // Milled brass DEALER coin resting cleanly on mat corner
      const coinGeom = new THREE.CylinderGeometry(0.42, 0.42, 0.06, 32);
      const coinMat = new THREE.MeshStandardMaterial({
        color: '#eab848',
        metalness: 0.9,
        roughness: 0.2,
      });
      disposables.push(coinGeom, coinMat);
      const coinMesh = new THREE.Mesh(coinGeom, coinMat);
      coinMesh.position.set(4.5, 0.185, 2.35);
      coinMesh.castShadow = true;
      coinMesh.receiveShadow = true;
      group.add(coinMesh);
    }

    trayFloorY = 0.158;
  }

  return {
    group,
    trayFloorY,
    dispose: () => {
      for (const d of disposables) {
        d.dispose();
      }
    },
  };
}

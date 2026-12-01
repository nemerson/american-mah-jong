import * as THREE from 'three';
import type { UiSkinId } from '../theme/themes';
import { createRoundedRectShape } from './tileGeometry';

export interface TileRackHandle {
  group: THREE.Group;
  dispose: () => void;
}

function createWoodGrainTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#8b5121';
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = 'rgba(46, 22, 6, 0.35)';
    ctx.lineWidth = 2;
    for (let y = 4; y < 128; y += 7) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(160, y + ((y % 14) - 7) * 0.4, 340, y - 3, 512, y);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildTileRack(uiSkin: UiSkinId): TileRackHandle {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  const rackWidth = 14.6;

  let rackMat: THREE.Material;
  let lipMat: THREE.Material;
  let metalMat: THREE.MeshStandardMaterial | null = null;

  if (uiSkin === 'chinoiserie') {
    const acrylic = new THREE.MeshPhysicalMaterial({
      color: '#f08792',
      attenuationColor: new THREE.Color('#c84458'),
      attenuationDistance: 0.7,
      transmission: 0.56,
      thickness: 0.6,
      ior: 1.49,
      roughness: 0.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    rackMat = acrylic;
    lipMat = acrylic;
    metalMat = new THREE.MeshStandardMaterial({
      color: '#e6be63',
      metalness: 0.92,
      roughness: 0.18,
    });
    disposables.push(acrylic, metalMat);
  } else if (uiSkin === 'palm-springs') {
    const mintLucite = new THREE.MeshPhysicalMaterial({
      color: '#7fe6de',
      attenuationColor: new THREE.Color('#199e95'),
      attenuationDistance: 0.85,
      transmission: 0.68,
      thickness: 0.55,
      ior: 1.49,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    });
    const whiteTrim = new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      roughness: 0.18,
      clearcoat: 0.85,
    });
    rackMat = mintLucite;
    lipMat = whiteTrim;
    metalMat = new THREE.MeshStandardMaterial({
      color: '#f0c460',
      metalness: 0.88,
      roughness: 0.2,
    });
    disposables.push(mintLucite, whiteTrim, metalMat);
  } else if (uiSkin === 'storybook') {
    const woodTex = createWoodGrainTexture();
    const oakMat = new THREE.MeshStandardMaterial({
      map: woodTex,
      roughness: 0.36,
      metalness: 0.05,
    });
    rackMat = oakMat;
    lipMat = oakMat;
    metalMat = new THREE.MeshStandardMaterial({
      color: '#c9973e',
      metalness: 0.86,
      roughness: 0.26,
    });
    disposables.push(woodTex, oakMat, metalMat);
  } else {
    const mahoganyMat = new THREE.MeshStandardMaterial({
      color: '#5a2f17',
      roughness: 0.3,
      metalness: 0.08,
    });
    rackMat = mahoganyMat;
    lipMat = mahoganyMat;
    metalMat = new THREE.MeshStandardMaterial({
      color: '#d9ae56',
      metalness: 0.88,
      roughness: 0.22,
    });
    disposables.push(mahoganyMat, metalMat);
  }

  // Main horizontal rack tray base
  const baseShape = createRoundedRectShape(rackWidth, 1.12, 0.14);
  const baseGeom = new THREE.ExtrudeGeometry(baseShape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.025,
    bevelSegments: 3,
  });
  baseGeom.rotateX(-Math.PI / 2);
  disposables.push(baseGeom);

  const baseMesh = new THREE.Mesh(baseGeom, rackMat);
  baseMesh.position.set(0, 0.02, -0.04);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  group.add(baseMesh);

  // Sloped back rest supporting reclined standing tiles without clipping
  const backRestShape = createRoundedRectShape(rackWidth - 0.14, 0.78, 0.1);
  const backRestGeom = new THREE.ExtrudeGeometry(backRestShape, {
    depth: 0.11,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 3,
  });
  disposables.push(backRestGeom);

  const backRestMesh = new THREE.Mesh(backRestGeom, rackMat);
  backRestMesh.position.set(0, 0.36, -0.44);
  backRestMesh.rotation.x = -0.56;
  backRestMesh.castShadow = true;
  backRestMesh.receiveShadow = true;
  group.add(backRestMesh);

  // Front retention lip
  const frontLipShape = createRoundedRectShape(rackWidth - 0.08, 0.24, 0.06);
  const frontLipGeom = new THREE.ExtrudeGeometry(frontLipShape, {
    depth: 0.1,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 2,
  });
  disposables.push(frontLipGeom);

  const frontLipMesh = new THREE.Mesh(frontLipGeom, lipMat);
  frontLipMesh.position.set(0, 0.16, 0.44);
  frontLipMesh.castShadow = true;
  frontLipMesh.receiveShadow = true;
  group.add(frontLipMesh);

  // End-cap L-pillars & brass rod with finials
  if (metalMat) {
    const rodGeom = new THREE.CylinderGeometry(0.042, 0.042, rackWidth + 0.56, 20);
    rodGeom.rotateZ(Math.PI / 2);
    const finialGeom = new THREE.SphereGeometry(0.095, 20, 16);
    const bracketGeom = new THREE.BoxGeometry(0.18, 0.34, 1.06);
    disposables.push(rodGeom, finialGeom, bracketGeom);

    const rodMesh = new THREE.Mesh(rodGeom, metalMat);
    rodMesh.position.set(0, 0.25, 0.54);
    rodMesh.castShadow = true;
    group.add(rodMesh);

    for (const side of [-1, 1]) {
      const finial = new THREE.Mesh(finialGeom, metalMat);
      finial.position.set(side * (rackWidth / 2 + 0.3), 0.25, 0.54);
      finial.castShadow = true;
      group.add(finial);

      const collar = new THREE.Mesh(bracketGeom, uiSkin === 'chinoiserie' ? rackMat : metalMat);
      collar.position.set(side * (rackWidth / 2 - 0.06), 0.22, -0.02);
      collar.castShadow = true;
      collar.receiveShadow = true;
      group.add(collar);
    }
  }

  return {
    group,
    dispose: () => {
      for (const d of disposables) {
        d.dispose();
      }
    },
  };
}

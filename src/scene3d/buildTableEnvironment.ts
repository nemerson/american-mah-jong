import * as THREE from 'three';
import type { UiSkinId } from '../theme/themes';
import { createRoundedRectShape } from './tileGeometry';

export interface TableEnvironmentHandle {
  group: THREE.Group;
  trayFloorY: number;
  dispose: () => void;
}

type MatStyle =
  | 'chinoiserie'
  | 'palm-springs'
  | 'storybook'
  | 'amalfi'
  | 'miami'
  | 'sakura'
  | 'havana'
  | 'marrakech'
  | 'disco';

interface MatSpec {
  tableColorA: string;
  tableColorB: string;
  matBase: string;
  matBorder: string;
  stitchColor: string;
  compassColor: string;
  floralPalette?: [string, string, string];
  style: MatStyle;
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
  amalfi: {
    tableColorA: '#f2e8d5',
    tableColorB: '#dfd0b4',
    matBase: '#1d5fb0',
    matBorder: '#ffffff',
    stitchColor: '#f7d84a',
    compassColor: '#fff5b8',
    floralPalette: ['#f7d84a', '#2e9c50', '#ffffff'],
    style: 'amalfi',
  },
  miami: {
    tableColorA: '#170c29',
    tableColorB: '#090414',
    matBase: '#2a1357',
    matBorder: '#ff3da6',
    stitchColor: '#35e8ff',
    compassColor: '#5ef2ff',
    floralPalette: ['#ff3da6', '#35e8ff', '#ffe26a'],
    style: 'miami',
  },
  sakura: {
    tableColorA: '#ebd4b7',
    tableColorB: '#d4b48c',
    matBase: '#f5c6d6',
    matBorder: '#d9ac59',
    stitchColor: '#c98d3c',
    compassColor: '#8f3d5c',
    floralPalette: ['#ffffff', '#eb7ea4', '#d9ac59'],
    style: 'sakura',
  },
  havana: {
    tableColorA: '#b87d4b',
    tableColorB: '#87552c',
    matBase: '#188454',
    matBorder: '#ff6b52',
    stitchColor: '#ffe07d',
    compassColor: '#fff3c4',
    floralPalette: ['#2eb872', '#0d5938', '#ff6b52'],
    style: 'havana',
  },
  marrakech: {
    tableColorA: '#c96f4b',
    tableColorB: '#9e4c2e',
    matBase: '#dc8522',
    matBorder: '#159ea3',
    stitchColor: '#fff2cc',
    compassColor: '#fff5d6',
    floralPalette: ['#159ea3', '#1d4c9c', '#fff2cc'],
    style: 'marrakech',
  },
  disco: {
    tableColorA: '#f6d0de',
    tableColorB: '#e3aec2',
    matBase: '#c72673',
    matBorder: '#ff8c38',
    stitchColor: '#fff3d6',
    compassColor: '#fff3d6',
    floralPalette: ['#ff8c38', '#ffe052', '#fff6e0'],
    style: 'disco',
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

    if (spec.style === 'palm-springs' || spec.style === 'disco') {
      // Terrazzo speckles (warm resort or playful blush berry-pop)
      const chips =
        spec.style === 'disco'
          ? ['#ffffff', '#c72673', '#ff8c38', '#ffe052']
          : ['#ffffff', '#f3725b', '#63c6bf', '#c29c76'];
      for (let i = 0; i < 260; i++) {
        ctx.fillStyle = chips[i % chips.length];
        ctx.globalAlpha = 0.28 + (i % 5) * 0.08;
        const x = (i * 97) % 512;
        const y = (i * 173) % 512;
        const r = 2 + (i % 6);
        ctx.beginPath();
        ctx.ellipse(x, y, r, r * 0.7, i * 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    } else if (spec.style === 'miami') {
      // Glossy synthwave dark grid
      ctx.strokeStyle = 'rgba(53, 232, 255, 0.14)';
      ctx.lineWidth = 1.5;
      for (let g = 0; g < 512; g += 32) {
        ctx.beginPath();
        ctx.moveTo(g, 0);
        ctx.lineTo(g, 512);
        ctx.moveTo(0, g);
        ctx.lineTo(512, g);
        ctx.stroke();
      }
    } else if (spec.style === 'amalfi' || spec.style === 'marrakech') {
      // Sun-warmed travertine / Moroccan clay speckles
      const flecks =
        spec.style === 'amalfi'
          ? ['rgba(255,255,255,0.45)', 'rgba(180,158,122,0.16)']
          : ['rgba(255,232,204,0.16)', 'rgba(84,32,16,0.16)'];
      for (let i = 0; i < 300; i++) {
        ctx.fillStyle = flecks[i % 2];
        const x = (i * 131) % 512;
        const y = (i * 197) % 512;
        ctx.fillRect(x, y, 3 + (i % 7), 2 + (i % 4));
      }
    } else {
      // Subtle painted wood / hinoki / teak grain lines
      ctx.strokeStyle =
        spec.style === 'sakura'
          ? 'rgba(155, 112, 68, 0.09)'
          : 'rgba(255, 255, 255, 0.05)';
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
    } else if (spec.style === 'amalfi') {
      // Mediterranean cobalt & white majolica diamond pips along the border
      for (let x = 86; x <= w - 86; x += 48) {
        for (const y of [32, h - 32]) {
          ctx.fillStyle = x % 96 === 0 ? '#f7d84a' : '#1d5fb0';
          ctx.beginPath();
          ctx.moveTo(x, y - 8);
          ctx.lineTo(x + 8, y);
          ctx.lineTo(x, y + 8);
          ctx.lineTo(x - 8, y);
          ctx.closePath();
          ctx.fill();
        }
      }
      // Sunny Amalfi lemon-branch clusters in all 4 corners
      for (const [cx, cy, sx, sy] of [
        [44, 44, 1, 1],
        [w - 44, 44, -1, 1],
        [44, h - 44, 1, -1],
        [w - 44, h - 44, -1, -1],
      ] as Array<[number, number, number, number]>) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(sx, sy);
        // Glossy citrus leaves
        ctx.fillStyle = '#258c47';
        for (const [lx, ly, rot, rx] of [
          [78, 52, 0.35, 34],
          [156, 62, 0.15, 28],
          [56, 134, 1.25, 30],
          [116, 114, 0.78, 26],
        ] as Array<[number, number, number, number]>) {
          ctx.save();
          ctx.translate(lx, ly);
          ctx.rotate(rot);
          ctx.beginPath();
          ctx.ellipse(0, 0, rx, 13, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        // Bright sunny lemons
        for (const [bx, by, rot, rx, ry] of [
          [94, 86, -0.45, 34, 24],
          [176, 48, 0.25, 24, 17],
          [58, 174, 1.1, 24, 17],
        ] as Array<[number, number, number, number, number]>) {
          ctx.save();
          ctx.translate(bx, by);
          ctx.rotate(rot);
          ctx.fillStyle = '#f9dc4a';
          ctx.beginPath();
          ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fff5a8';
          ctx.beginPath();
          ctx.ellipse(-rx * 0.2, -ry * 0.25, rx * 0.35, ry * 0.22, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        // Tiny white citrus blossoms
        for (const [fx, fy] of [
          [138, 96],
          [86, 144],
        ]) {
          ctx.fillStyle = '#ffffff';
          for (let p = 0; p < 5; p++) {
            const a = (p * Math.PI * 2) / 5;
            ctx.beginPath();
            ctx.arc(fx + Math.cos(a) * 8, fy + Math.sin(a) * 8, 6, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = '#f7d84a';
          ctx.beginPath();
          ctx.arc(fx, fy, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    } else if (spec.style === 'miami') {
      // Subtle cyan synthwave perspective grid lines across mat
      ctx.strokeStyle = 'rgba(53, 232, 255, 0.14)';
      ctx.lineWidth = 2;
      for (let x = 128; x < w; x += 96) {
        ctx.beginPath();
        ctx.moveTo(x, 52);
        ctx.lineTo(x, h - 52);
        ctx.stroke();
      }
      for (let y = 124; y < h; y += 96) {
        ctx.beginPath();
        ctx.moveTo(52, y);
        ctx.lineTo(w - 52, y);
        ctx.stroke();
      }
      // Glowing neon-pink & cyan laser chevrons in all 4 corners
      for (const [cx, cy, sx, sy] of [
        [52, 52, 1, 1],
        [w - 52, 52, -1, 1],
        [52, h - 52, 1, -1],
        [w - 52, h - 52, -1, -1],
      ] as Array<[number, number, number, number]>) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(sx, sy);
        ctx.strokeStyle = '#ff3da6';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(16, 152);
        ctx.lineTo(16, 16);
        ctx.lineTo(152, 16);
        ctx.stroke();
        ctx.strokeStyle = '#35e8ff';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(38, 118);
        ctx.lineTo(38, 38);
        ctx.lineTo(118, 38);
        ctx.stroke();
        ctx.fillStyle = '#ffe26a';
        ctx.beginPath();
        ctx.moveTo(64, 64);
        ctx.lineTo(106, 64);
        ctx.lineTo(64, 106);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      // Glowing sunset horizon ring in center
      ctx.strokeStyle = 'rgba(255, 61, 166, 0.45)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 246, 0, Math.PI * 2);
      ctx.stroke();
    } else if (spec.style === 'sakura') {
      // Gold kintsugi branch lines & cherry blossom clusters in all 4 corners
      for (const [cx, cy, sx, sy] of [
        [38, 38, 1, 1],
        [w - 38, 38, -1, 1],
        [38, h - 38, 1, -1],
        [w - 38, h - 38, -1, -1],
      ] as Array<[number, number, number, number]>) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(sx, sy);
        // Gold kintsugi flowing branch
        ctx.strokeStyle = '#c9973e';
        ctx.lineWidth = 4.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(14, 18);
        ctx.quadraticCurveTo(108, 42, 245, 76);
        ctx.moveTo(56, 36);
        ctx.quadraticCurveTo(92, 118, 134, 198);
        ctx.stroke();

        // 5-petal sakura blossoms
        const drawSakura = (bx: number, by: number, rad: number) => {
          ctx.save();
          ctx.translate(bx, by);
          for (let i = 0; i < 5; i++) {
            ctx.save();
            ctx.rotate((i * Math.PI * 2) / 5);
            ctx.fillStyle = '#fff5f8';
            ctx.beginPath();
            ctx.ellipse(0, -rad * 0.52, rad * 0.36, rad * 0.56, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
          ctx.fillStyle = '#e06490';
          ctx.beginPath();
          ctx.arc(0, 0, rad * 0.24, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#f2c85b';
          ctx.beginPath();
          ctx.arc(0, 0, rad * 0.11, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        };

        drawSakura(92, 72, 34);
        drawSakura(186, 62, 24);
        drawSakura(112, 156, 22);
        // Drifting petals
        ctx.fillStyle = '#ffffff';
        for (const [px, py, rot] of [
          [242, 114, 0.6],
          [168, 136, -0.4],
          [66, 208, 0.9],
        ]) {
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(rot);
          ctx.beginPath();
          ctx.ellipse(0, 0, 12, 6, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      }
    } else if (spec.style === 'havana') {
      // Lush oversized tropical palm/monstera fronds & coral hibiscus in all 4 corners
      for (const [cx, cy, sx, sy] of [
        [36, 36, 1, 1],
        [w - 36, 36, -1, 1],
        [36, h - 36, 1, -1],
        [w - 36, h - 36, -1, -1],
      ] as Array<[number, number, number, number]>) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(sx, sy);
        // Fan of tropical palm fronds
        for (const [ang, len, col] of [
          [0.18, 220, '#106640'],
          [0.48, 240, '#27a366'],
          [0.82, 225, '#106640'],
          [1.16, 200, '#27a366'],
        ] as Array<[number, number, string]>) {
          ctx.save();
          ctx.rotate(ang);
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.ellipse(len * 0.5, 0, len * 0.48, 28, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#8ef0b4';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(12, 0);
          ctx.lineTo(len * 0.9, 0);
          ctx.stroke();
          ctx.restore();
        }
        // Bright coral hibiscus bloom
        ctx.save();
        ctx.translate(82, 82);
        for (let i = 0; i < 5; i++) {
          ctx.save();
          ctx.rotate((i * Math.PI * 2) / 5);
          ctx.fillStyle = '#ff6b52';
          ctx.beginPath();
          ctx.ellipse(0, -24, 18, 26, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.fillStyle = '#ffe066';
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        ctx.restore();
      }
    } else if (spec.style === 'marrakech') {
      // Turquoise & cobalt Moroccan zellige border tiles
      for (let x = 76; x <= w - 76; x += 40) {
        for (const y of [32, h - 32]) {
          ctx.fillStyle = x % 80 === 0 ? '#1d4c9c' : '#fff2cc';
          ctx.beginPath();
          ctx.moveTo(x, y - 7);
          ctx.lineTo(x + 7, y);
          ctx.lineTo(x, y + 7);
          ctx.lineTo(x - 7, y);
          ctx.closePath();
          ctx.fill();
        }
      }
      // Ornate 8-point Moroccan zellige mosaic stars in all 4 corners
      const drawZelligeStar = (cx: number, cy: number, r: number) => {
        ctx.save();
        ctx.translate(cx, cy);
        for (const [rot, col] of [
          [0, '#159ea3'],
          [Math.PI / 4, '#1d4c9c'],
        ] as Array<[number, string]>) {
          ctx.save();
          ctx.rotate(rot);
          ctx.fillStyle = col;
          ctx.fillRect(-r * 0.65, -r * 0.65, r * 1.3, r * 1.3);
          ctx.strokeStyle = '#fff2cc';
          ctx.lineWidth = 3;
          ctx.strokeRect(-r * 0.65, -r * 0.65, r * 1.3, r * 1.3);
          ctx.restore();
        }
        ctx.fillStyle = '#f2b830';
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      };
      for (const [cx, cy] of [
        [108, 108],
        [w - 108, 108],
        [108, h - 108],
        [w - 108, h - 108],
      ]) {
        drawZelligeStar(cx, cy, 52);
      }
      // Center ornate octagon ring
      ctx.strokeStyle = 'rgba(255, 242, 204, 0.45)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 248, 0, Math.PI * 2);
      ctx.stroke();
    } else if (spec.style === 'disco') {
      // Playful tangerine & cream mod checkerboard inner frame
      const sq = 22;
      for (let x = 44; x < w - 44; x += sq) {
        const idx = Math.floor((x - 44) / sq);
        ctx.fillStyle = idx % 2 === 0 ? '#ff8c38' : '#fff6e0';
        ctx.fillRect(x, 38, sq, 12);
        ctx.fillRect(x, h - 50, sq, 12);
      }
      for (let y = 50; y < h - 50; y += sq) {
        const idx = Math.floor((y - 50) / sq);
        ctx.fillStyle = idx % 2 === 0 ? '#ff8c38' : '#fff6e0';
        ctx.fillRect(38, y, 12, sq);
        ctx.fillRect(w - 50, y, 12, sq);
      }
      // Playful 4-point starburst sparkles in corners
      const drawStarburst = (bx: number, by: number, r: number, col: string) => {
        ctx.save();
        ctx.translate(bx, by);
        ctx.fillStyle = col;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          const rad = i % 2 === 0 ? r : r * 0.28;
          const px = Math.cos(a) * rad;
          const py = Math.sin(a) * rad;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      };
      for (const [cx, cy, sx, sy] of [
        [108, 108, 1, 1],
        [w - 108, 108, -1, 1],
        [108, h - 108, 1, -1],
        [w - 108, h - 108, -1, -1],
      ] as Array<[number, number, number, number]>) {
        drawStarburst(cx, cy, 42, '#ffe052');
        drawStarburst(cx + sx * 68, cy - sy * 10, 22, '#fff6e0');
        drawStarburst(cx - sx * 10, cy + sy * 68, 22, '#ff8c38');
      }
      ctx.strokeStyle = 'rgba(255, 246, 224, 0.48)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 240, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Cardinal direction marks (N / E / S / W) placed cleanly clear of dish & walls
    ctx.fillStyle = spec.compassColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font =
      spec.style === 'palm-springs' || spec.style === 'miami' || spec.style === 'disco'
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

  // 3. Wide, open mat-integrated discard arena framing the full interior playfield
  //    so all discards lie flat on the mat without ever crowding or stacking.
  const trayFloorY = 0.158;
  const arenaW = 9.75;
  const arenaH = 5.35;
  const arenaCenterZ = -0.22;

  const trayOuter = createRoundedRectShape(arenaW, arenaH, 0.28);
  const trayInner = createRoundedRectShape(arenaW - 0.16, arenaH - 0.16, 0.2);
  trayOuter.holes.push(trayInner);

  const borderGeom = new THREE.ExtrudeGeometry(trayOuter, {
    depth: 0.024,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  borderGeom.rotateX(-Math.PI / 2);

  const borderColor =
    uiSkin === 'chinoiserie'
      ? '#6b9484'
      : uiSkin === 'palm-springs'
        ? '#ffffff'
        : uiSkin === 'storybook'
          ? '#a87434'
          : spec.stitchColor;

  const borderMat = new THREE.MeshStandardMaterial({
    color: borderColor,
    roughness: uiSkin === 'classic' ? 0.28 : 0.42,
    metalness: uiSkin === 'classic' || uiSkin === 'storybook' ? 0.45 : 0.08,
  });
  disposables.push(borderGeom, borderMat);

  const borderMesh = new THREE.Mesh(borderGeom, borderMat);
  borderMesh.position.set(0, 0.153, arenaCenterZ);
  borderMesh.receiveShadow = true;
  group.add(borderMesh);

  if (uiSkin === 'palm-springs' || matId === 'palm-springs') {
    // Milled brass DEALER coin resting cleanly outside the right edge of the arena
    const coinGeom = new THREE.CylinderGeometry(0.38, 0.38, 0.055, 32);
    const coinMat = new THREE.MeshStandardMaterial({
      color: '#eab848',
      metalness: 0.9,
      roughness: 0.2,
    });
    disposables.push(coinGeom, coinMat);
    const coinMesh = new THREE.Mesh(coinGeom, coinMat);
    coinMesh.position.set(5.15, 0.184, 2.55);
    coinMesh.castShadow = true;
    coinMesh.receiveShadow = true;
    group.add(coinMesh);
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

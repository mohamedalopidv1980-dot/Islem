import * as THREE from 'three';

export interface ProceduralTextureSet {
  roadAlbedo: THREE.CanvasTexture;
  cityRoadAlbedo: THREE.CanvasTexture;
  dirtRoadAlbedo: THREE.CanvasTexture;
  dirtRoadNormal: THREE.DataTexture;
  roadNormal: THREE.DataTexture;
  roadRoughness: THREE.CanvasTexture;
  roadWetRoughness: THREE.CanvasTexture;
  runwayAlbedo: THREE.CanvasTexture;
  curbAlbedo: THREE.CanvasTexture;
  gantryBanner: THREE.CanvasTexture;
  chevronSign: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  lightPoolTex: THREE.CanvasTexture;
  waterNormal: THREE.DataTexture;
  terrainAlbedo: THREE.CanvasTexture;
  terrainNormal: THREE.DataTexture;
  rockAlbedo: THREE.CanvasTexture;
  rockNormal: THREE.DataTexture;
  barkAlbedo: THREE.CanvasTexture;
  carbonNormal: THREE.DataTexture;
  tireTreadAlbedo: THREE.CanvasTexture;
  tireTreadNormal: THREE.DataTexture;
  grilleAlbedo: THREE.CanvasTexture;
  grilleNormal: THREE.DataTexture;
  brakeRotorAlbedo: THREE.CanvasTexture;
  paintFlakeNormal: THREE.DataTexture;
  leatherNormal: THREE.DataTexture;
  clusterDisplay: THREE.CanvasTexture;
  buildingFacadeAlbedo: THREE.CanvasTexture;
  buildingFacadeEmissive: THREE.CanvasTexture;
  buildingFacadeNormal: THREE.DataTexture;
  buildingFacadeRoughness: THREE.CanvasTexture;
  shopSignTex: THREE.CanvasTexture;
  sidewalkAlbedo: THREE.CanvasTexture;
  crosswalkAlbedo: THREE.CanvasTexture;
  billboardCrimson: THREE.CanvasTexture;
  billboardNeon: THREE.CanvasTexture;
  roadSignHorizon: THREE.CanvasTexture;
  roadSignAlpine: THREE.CanvasTexture;
  sunFlare: THREE.CanvasTexture;
  cloudPuff: THREE.CanvasTexture;
  snowflake: THREE.CanvasTexture;
  skidmark: THREE.CanvasTexture;
  dispose: () => void;
}

function normalFromHeights(
  heights: Float32Array,
  size: number,
  strength: number,
  repeatX = 1,
  repeatY = 1,
): THREE.DataTexture {
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const xL = heights[y * size + ((x - 1 + size) % size)];
      const xR = heights[y * size + ((x + 1) % size)];
      const yD = heights[((y - 1 + size) % size) * size + x];
      const yU = heights[((y + 1) % size) * size + x];

      const dx = (xL - xR) * strength;
      const dy = (yD - yU) * strength;
      const dz = 1.0;
      const len = Math.hypot(dx, dy, dz);

      const idx = (y * size + x) * 4;
      data[idx] = Math.round(((dx / len) * 0.5 + 0.5) * 255);
      data[idx + 1] = Math.round(((dy / len) * 0.5 + 0.5) * 255);
      data[idx + 2] = Math.round(((dz / len) * 0.5 + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  return tex;
}

function createTileableNormalFromNoise(size: number, strength: number): THREE.DataTexture {
  const heights = new Float32Array(size * size);
  for (let i = 0; i < heights.length; i++) {
    heights[i] = Math.random();
  }
  return normalFromHeights(heights, size, strength);
}

function createCarbonWeaveNormal(size = 64): THREE.DataTexture {
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const cellX = Math.floor(x / 4);
      const cellY = Math.floor(y / 4);
      const weave = (cellX + cellY) % 2 === 0;
      const localX = (x % 4) / 4 - 0.5;
      const localY = (y % 4) / 4 - 0.5;
      const nx = weave ? localX * 0.65 : 0;
      const ny = weave ? 0 : localY * 0.65;
      const nz = 1.0;
      const len = Math.hypot(nx, ny, nz);

      const idx = (y * size + x) * 4;
      data[idx] = Math.round(((nx / len) * 0.5 + 0.5) * 255);
      data[idx + 1] = Math.round(((ny / len) * 0.5 + 0.5) * 255);
      data[idx + 2] = Math.round(((nz / len) * 0.5 + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(10, 10);
  tex.needsUpdate = true;
  return tex;
}

function createPaintFlakeNormal(size = 128): THREE.DataTexture {
  const data = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const nx = (Math.random() - 0.5) * 0.11;
    const ny = (Math.random() - 0.5) * 0.11;
    const nz = 1.0;
    const len = Math.hypot(nx, ny, nz);
    const idx = i * 4;
    data[idx] = Math.round(((nx / len) * 0.5 + 0.5) * 255);
    data[idx + 1] = Math.round(((ny / len) * 0.5 + 0.5) * 255);
    data[idx + 2] = Math.round(((nz / len) * 0.5 + 0.5) * 255);
    data[idx + 3] = 255;
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(24, 24);
  tex.needsUpdate = true;
  return tex;
}

function createLeatherNormal(size = 128): THREE.DataTexture {
  const heights = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const px = (x % 8) - 4;
      const py = (y % 8) - 4;
      const dot = px * px + py * py < 4 ? -0.45 : 0.0;
      heights[y * size + x] = dot + (Math.random() - 0.5) * 0.2;
    }
  }
  return normalFromHeights(heights, size, 0.85, 6, 6);
}

function createTireTreadMaps(maxAnisotropy: number): {
  albedo: THREE.CanvasTexture;
  normal: THREE.DataTexture;
} {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#15181e';
  ctx.fillRect(0, 0, size, size);

  const heights = new Float32Array(size * size);
  heights.fill(0.84);

  // LatheGeometry UV: u = circumference, v = profile across tire width
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const inGroove =
        Math.abs(v - 0.34) < 0.022 ||
        Math.abs(v - 0.5) < 0.02 ||
        Math.abs(v - 0.66) < 0.022;
      const chevron = Math.abs(((u * 10 + Math.abs(v - 0.5) * 3.8) % 1) - 0.5) < 0.11;
      const shoulderLug = (v < 0.24 || v > 0.76) && ((x >> 4) % 2 === 0);
      if (inGroove || chevron || shoulderLug) {
        heights[y * size + x] = 0.08;
        ctx.fillStyle = '#08090c';
        ctx.fillRect(x, y, 1, 1);
      } else {
        const g = 18 + Math.floor(Math.random() * 10);
        ctx.fillStyle = `rgb(${g},${g + 2},${g + 4})`;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const albedo = new THREE.CanvasTexture(canvas);
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.wrapS = THREE.RepeatWrapping;
  albedo.wrapT = THREE.RepeatWrapping;
  albedo.repeat.set(6, 1);
  albedo.anisotropy = maxAnisotropy;

  const normal = normalFromHeights(heights, size, 1.45, 6, 1);
  normal.anisotropy = maxAnisotropy;
  return { albedo, normal };
}

function createHoneycombGrilleMaps(maxAnisotropy: number): {
  albedo: THREE.CanvasTexture;
  normal: THREE.DataTexture;
} {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#05070a';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = '#384152';
  ctx.lineWidth = 4.5;

  const r = 16;
  const dx = r * 1.5;
  const dy = r * Math.sqrt(3);
  for (let row = -1; row < size / dy + 2; row++) {
    for (let col = -1; col < size / dx + 2; col++) {
      const cx = col * dx;
      const cy = row * dy + (col % 2 === 0 ? 0 : dy * 0.5);
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i;
        const px = cx + r * 0.92 * Math.cos(a);
        const py = cy + r * 0.92 * Math.sin(a);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    }
  }

  const img = ctx.getImageData(0, 0, size, size).data;
  const heights = new Float32Array(size * size);
  for (let i = 0; i < size * size; i++) {
    heights[i] = img[i * 4] / 255;
  }

  const albedo = new THREE.CanvasTexture(canvas);
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.wrapS = THREE.RepeatWrapping;
  albedo.wrapT = THREE.RepeatWrapping;
  albedo.repeat.set(5, 2.2);
  albedo.anisotropy = maxAnisotropy;

  const normal = normalFromHeights(heights, size, 1.55, 5, 2.2);
  normal.anisotropy = maxAnisotropy;
  return { albedo, normal };
}

function createBrakeRotorTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  ctx.fillStyle = '#7c8796';
  ctx.fillRect(0, 0, size, size);

  for (let r = 46; r < 122; r += 2) {
    const shade = 148 + Math.floor(Math.sin(r * 0.9) * 28);
    ctx.strokeStyle = `rgb(${shade},${shade + 4},${shade + 10})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = '#111827';
  for (let a = 0; a < 12; a++) {
    const baseA = (a / 12) * Math.PI * 2;
    for (let k = 0; k < 3; k++) {
      const rad = 64 + k * 19;
      const ang = baseA + k * 0.12;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad, 3.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#1f2937';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(baseA + 0.22) * 56, cy + Math.sin(baseA + 0.22) * 56);
    ctx.lineTo(cx + Math.cos(baseA + 0.36) * 116, cy + Math.sin(baseA + 0.36) * 116);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createClusterDisplayTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#04070d';
  ctx.fillRect(0, 0, 512, 160);

  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, 500, 148);

  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(125, 88, 52, Math.PI * 0.8, Math.PI * 2.2);
  ctx.stroke();

  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(125, 88, 52, Math.PI * 1.72, Math.PI * 2.2);
  ctx.stroke();

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(125, 88, 52, Math.PI * 0.8, Math.PI * 1.65);
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 28px Oxanium, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('RPM', 125, 96);

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(387, 88, 52, Math.PI * 0.8, Math.PI * 2.1);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 32px Oxanium, sans-serif';
  ctx.fillText('GT', 387, 94);

  ctx.fillStyle = '#ef4444';
  ctx.font = '800 22px Oxanium, sans-serif';
  ctx.fillText('FORZA', 256, 54);
  ctx.fillStyle = '#22d3ee';
  ctx.font = 'bold 18px Oxanium, sans-serif';
  ctx.fillText('TELEMETRY', 256, 86);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '14px sans-serif';
  ctx.fillText('OIL OK  ·  BOOST 1.6 BAR', 256, 118);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createBuildingFacadeMaps(maxAnisotropy: number): {
  albedo: THREE.CanvasTexture;
  emissive: THREE.CanvasTexture;
  normal: THREE.DataTexture;
  roughness: THREE.CanvasTexture;
} {
  const w = 512;
  const h = 512;
  const aCanvas = document.createElement('canvas');
  aCanvas.width = w;
  aCanvas.height = h;
  const aCtx = aCanvas.getContext('2d')!;

  const eCanvas = document.createElement('canvas');
  eCanvas.width = w;
  eCanvas.height = h;
  const eCtx = eCanvas.getContext('2d')!;

  const rCanvas = document.createElement('canvas');
  rCanvas.width = w;
  rCanvas.height = h;
  const rCtx = rCanvas.getContext('2d')!;

  const heights = new Float32Array(w * h);
  heights.fill(0.88);

  // Architectural limestone/slate concrete facade cladding
  aCtx.fillStyle = '#27303f';
  aCtx.fillRect(0, 0, w, h);
  for (let i = 0; i < 6500; i++) {
    const shade = 34 + Math.floor(Math.random() * 20);
    aCtx.fillStyle = `rgb(${shade},${shade + 5},${shade + 12})`;
    aCtx.fillRect(Math.random() * w, Math.random() * h, 3, 2);
  }
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, w, h);
  rCtx.fillStyle = '#c8c8c8';
  rCtx.fillRect(0, 0, w, h);

  const cols = 8;
  const rows = 14;
  const cellW = w / cols;
  const cellH = h / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = c * cellW + 7;
      const wy = r * cellH + 5;
      const ww = cellW - 14;
      const wh = cellH - 10;

      const litRoll = Math.random();
      // Curtain glass window with interior blinds/depth gradient
      const gGrad = aCtx.createLinearGradient(wx, wy, wx, wy + wh);
      gGrad.addColorStop(0, litRoll > 0.48 ? '#1d3654' : '#0f1826');
      gGrad.addColorStop(1, litRoll > 0.48 ? '#29486b' : '#162235');
      aCtx.fillStyle = gGrad;
      aCtx.fillRect(wx, wy, ww, wh);

      // Subtle horizontal venetian blinds in upper third
      aCtx.fillStyle = 'rgba(15, 23, 42, 0.35)';
      aCtx.fillRect(wx, wy, ww, wh * 0.28);

      // Window frame bevel
      aCtx.strokeStyle = '#475569';
      aCtx.lineWidth = 1.5;
      aCtx.strokeRect(wx, wy, ww, wh);

      // Glossy glass roughness
      rCtx.fillStyle = '#181818';
      rCtx.fillRect(wx, wy, ww, wh);

      // Night interior glow (warm tungsten, soft amber, cool office daylight)
      if (litRoll > 0.4) {
        const tone =
          litRoll > 0.86
            ? '#7dd3fc'
            : litRoll > 0.58
              ? '#fde68a'
              : '#fdba74';
        eCtx.fillStyle = tone;
        eCtx.fillRect(wx + 2, wy + 4, ww - 4, wh - 6);
        eCtx.fillStyle = 'rgba(0,0,0,0.28)';
        eCtx.fillRect(wx + 2, wy + 2, ww - 4, wh * 0.22);
      }

      const x0 = Math.floor(wx);
      const y0 = Math.floor(wy);
      const x1 = Math.min(w, Math.floor(wx + ww));
      const y1 = Math.min(h, Math.floor(wy + wh));
      for (let py = y0; py < y1; py++) {
        for (let px = x0; px < x1; px++) {
          heights[py * w + px] = 0.22;
        }
      }
    }
    // Concrete floor spandrel ledge
    aCtx.fillStyle = '#3b475c';
    aCtx.fillRect(0, r * cellH, w, 3);
  }

  const albedo = new THREE.CanvasTexture(aCanvas);
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.wrapS = THREE.RepeatWrapping;
  albedo.wrapT = THREE.RepeatWrapping;
  albedo.anisotropy = maxAnisotropy;

  const emissive = new THREE.CanvasTexture(eCanvas);
  emissive.colorSpace = THREE.SRGBColorSpace;
  emissive.wrapS = THREE.RepeatWrapping;
  emissive.wrapT = THREE.RepeatWrapping;
  emissive.anisotropy = maxAnisotropy;

  const roughness = new THREE.CanvasTexture(rCanvas);
  roughness.wrapS = THREE.RepeatWrapping;
  roughness.wrapT = THREE.RepeatWrapping;
  roughness.anisotropy = maxAnisotropy;

  const normal = normalFromHeights(heights, w, 1.35);
  normal.anisotropy = maxAnisotropy;

  return { albedo, emissive, normal, roughness };
}

function createBillboardTexture(
  title: string,
  sub: string,
  bgA: string,
  bgB: string,
  accent: string,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 512, 256);
  grad.addColorStop(0, bgA);
  grad.addColorStop(1, bgB);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 240);

  ctx.fillStyle = accent;
  ctx.fillRect(28, 36, 12, 184);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 56px Oxanium, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 56, 102);

  ctx.fillStyle = accent;
  ctx.font = '700 28px Oxanium, sans-serif';
  ctx.fillText(sub, 56, 166);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createRoadSignTexture(
  line1: string,
  line2: string,
  bgColor: string,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 492, 236);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 44px Oxanium, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(line1, 256, 94);
  ctx.fillStyle = '#fde047';
  ctx.font = '700 30px Oxanium, sans-serif';
  ctx.fillText(line2, 256, 168);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createRockMaps(maxAnisotropy: number): {
  albedo: THREE.CanvasTexture;
  normal: THREE.DataTexture;
} {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#8b5a3c';
  ctx.fillRect(0, 0, size, size);

  const heights = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const strata = Math.sin(y * 0.14 + Math.sin(x * 0.06) * 2.5) * 0.25 + 0.5;
      const grain = (Math.random() - 0.5) * 0.25;
      const h = Math.max(0, Math.min(1, strata + grain));
      heights[y * size + x] = h;
      const r = Math.round(115 + h * 58);
      const g = Math.round(74 + h * 36);
      const b = Math.round(48 + h * 26);
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  const albedo = new THREE.CanvasTexture(canvas);
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.wrapS = THREE.RepeatWrapping;
  albedo.wrapT = THREE.RepeatWrapping;
  albedo.repeat.set(2, 2);
  albedo.anisotropy = maxAnisotropy;

  const normal = normalFromHeights(heights, size, 1.35, 2, 2);
  normal.anisotropy = maxAnisotropy;
  return { albedo, normal };
}

function createBarkTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#4a3525';
  ctx.fillRect(0, 0, size, size);
  for (let x = 0; x < size; x += 4) {
    const shade = 44 + Math.floor(Math.random() * 28);
    ctx.fillStyle = `rgb(${shade + 18},${shade + 6},${shade - 6})`;
    ctx.fillRect(x, 0, 2 + Math.floor(Math.random() * 2), size);
  }
  for (let i = 0; i < 450; i++) {
    ctx.fillStyle = 'rgba(20,14,10,0.35)';
    ctx.fillRect(Math.random() * size, Math.random() * size, 2, 10 + Math.random() * 14);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 4);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  // 1. High-resolution 1024px Asphalt Albedo with realistic dark aggregate, tar cracks & rubber tracks
  const roadSize = 1024;
  const roadCanvas = document.createElement('canvas');
  roadCanvas.width = roadSize;
  roadCanvas.height = roadSize;
  const rctx = roadCanvas.getContext('2d')!;

  rctx.fillStyle = '#1d2026';
  rctx.fillRect(0, 0, roadSize, roadSize);

  const roadHeights = new Float32Array(256 * 256);
  for (let i = 0; i < 256 * 256; i++) {
    roadHeights[i] = Math.random();
  }

  // Asphalt fine mineral aggregate grain
  for (let i = 0; i < 55000; i++) {
    const x = Math.random() * roadSize;
    const y = Math.random() * roadSize;
    const v = 18 + Math.floor(Math.random() * 34);
    rctx.fillStyle = `rgb(${v},${v + 1},${v + 3})`;
    rctx.fillRect(x, y, 2.2, 2.2);
  }

  // Hairline asphalt cracks & tar repair seams
  rctx.strokeStyle = 'rgba(7, 8, 11, 0.72)';
  rctx.lineWidth = 2.4;
  for (let c = 0; c < 14; c++) {
    let cx = 60 + Math.random() * (roadSize - 120);
    let cy = Math.random() * roadSize;
    rctx.beginPath();
    rctx.moveTo(cx, cy);
    for (let seg = 0; seg < 6; seg++) {
      cx += (Math.random() - 0.5) * 44;
      cy += 22 + Math.random() * 36;
      rctx.lineTo(cx, cy);
    }
    rctx.stroke();
  }

  // Dual-lane subtle tire wear polishing
  const grooveGrad = rctx.createLinearGradient(0, 0, roadSize, 0);
  grooveGrad.addColorStop(0.0, 'rgba(8,10,14,0.34)');
  grooveGrad.addColorStop(0.14, 'rgba(8,10,14,0)');
  grooveGrad.addColorStop(0.32, 'rgba(8,10,14,0.32)');
  grooveGrad.addColorStop(0.5, 'rgba(8,10,14,0.06)');
  grooveGrad.addColorStop(0.68, 'rgba(8,10,14,0.32)');
  grooveGrad.addColorStop(0.86, 'rgba(8,10,14,0)');
  grooveGrad.addColorStop(1.0, 'rgba(8,10,14,0.34)');
  rctx.fillStyle = grooveGrad;
  rctx.fillRect(0, 0, roadSize, roadSize);

  // Calibrated off-white edge lines (avoids blown-out pure white bloom) & amber center dashes
  rctx.fillStyle = '#cbd5e1';
  rctx.fillRect(30, 0, 16, roadSize);
  rctx.fillRect(roadSize - 46, 0, 16, roadSize);

  rctx.fillStyle = '#eab308';
  for (let y = 32; y < roadSize; y += 256) {
    rctx.fillRect(roadSize / 2 - 6, y, 12, 132);
  }

  const roadAlbedo = new THREE.CanvasTexture(roadCanvas);
  roadAlbedo.colorSpace = THREE.SRGBColorSpace;
  roadAlbedo.wrapS = THREE.ClampToEdgeWrapping;
  roadAlbedo.wrapT = THREE.RepeatWrapping;
  roadAlbedo.anisotropy = maxAnisotropy;

  // Airfield Runway Asphalt Texture
  const rwCanvas = document.createElement('canvas');
  rwCanvas.width = 512;
  rwCanvas.height = 512;
  const rwCtx = rwCanvas.getContext('2d')!;
  rwCtx.fillStyle = '#1f242c';
  rwCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 16000; i++) {
    const v = 22 + Math.floor(Math.random() * 26);
    rwCtx.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
    rwCtx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }
  rwCtx.fillStyle = '#cbd5e1';
  rwCtx.fillRect(14, 0, 10, 512);
  rwCtx.fillRect(488, 0, 10, 512);
  for (let y = 24; y < 512; y += 128) {
    rwCtx.fillRect(249, y, 14, 72);
  }
  // Touchdown rubber skid marks
  rwCtx.fillStyle = 'rgba(5,6,9,0.45)';
  rwCtx.fillRect(170, 0, 26, 512);
  rwCtx.fillRect(316, 0, 26, 512);
  const runwayAlbedo = new THREE.CanvasTexture(rwCanvas);
  runwayAlbedo.colorSpace = THREE.SRGBColorSpace;
  runwayAlbedo.wrapS = THREE.ClampToEdgeWrapping;
  runwayAlbedo.wrapT = THREE.RepeatWrapping;
  runwayAlbedo.repeat.set(1, 16);
  runwayAlbedo.anisotropy = maxAnisotropy;

  // 2. Asphalt Normal Map (linear)
  const roadNormal = normalFromHeights(roadHeights, 256, 0.95, 4, 24);
  roadNormal.anisotropy = maxAnisotropy;

  // 3. Dry & Wet Puddle Road Roughness Maps (higher dry roughness avoids washed-out sun glare)
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = 256;
  roughCanvas.height = 256;
  const rgCtx = roughCanvas.getContext('2d')!;
  const rSheen = rgCtx.createLinearGradient(0, 0, 256, 0);
  rSheen.addColorStop(0, '#ededed');
  rSheen.addColorStop(0.3, '#cfcfcf');
  rSheen.addColorStop(0.5, '#dcdcdc');
  rSheen.addColorStop(0.7, '#cfcfcf');
  rSheen.addColorStop(1, '#ededed');
  rgCtx.fillStyle = rSheen;
  rgCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 8000; i++) {
    const v = 185 + Math.floor(Math.random() * 65);
    rgCtx.fillStyle = `rgba(${v},${v},${v},0.48)`;
    rgCtx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  const roadRoughness = new THREE.CanvasTexture(roughCanvas);
  roadRoughness.wrapS = THREE.ClampToEdgeWrapping;
  roadRoughness.wrapT = THREE.RepeatWrapping;
  roadRoughness.anisotropy = maxAnisotropy;

  // Wet Road Roughness Map (mirror puddles + longitudinal tire-track water channels)
  const wetCanvas = document.createElement('canvas');
  wetCanvas.width = 256;
  wetCanvas.height = 256;
  const wCtx = wetCanvas.getContext('2d')!;
  wCtx.fillStyle = '#525252';
  wCtx.fillRect(0, 0, 256, 256);
  const wetChan = wCtx.createLinearGradient(0, 0, 256, 0);
  wetChan.addColorStop(0.0, 'rgba(20,20,20,0.45)');
  wetChan.addColorStop(0.28, 'rgba(12,12,12,0.85)');
  wetChan.addColorStop(0.5, 'rgba(85,85,85,0.2)');
  wetChan.addColorStop(0.72, 'rgba(12,12,12,0.85)');
  wetChan.addColorStop(1.0, 'rgba(20,20,20,0.45)');
  wCtx.fillStyle = wetChan;
  wCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 20; i++) {
    const px = 24 + Math.random() * 208;
    const py = Math.random() * 256;
    const rx = 18 + Math.random() * 34;
    const ry = 26 + Math.random() * 52;
    const g = wCtx.createRadialGradient(px, py, 2, px, py, Math.max(rx, ry));
    g.addColorStop(0, '#070707');
    g.addColorStop(0.65, '#191919');
    g.addColorStop(1, 'rgba(82,82,82,0)');
    wCtx.fillStyle = g;
    wCtx.beginPath();
    wCtx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2);
    wCtx.fill();
  }
  const roadWetRoughness = new THREE.CanvasTexture(wetCanvas);
  roadWetRoughness.wrapS = THREE.ClampToEdgeWrapping;
  roadWetRoughness.wrapT = THREE.RepeatWrapping;
  roadWetRoughness.anisotropy = maxAnisotropy;

  // 3b. Urban City Boulevard Albedo (storm drains, manholes, tar patches, double amber divider & directional arrows)
  const crCanvas = document.createElement('canvas');
  crCanvas.width = 512;
  crCanvas.height = 512;
  const crCtx = crCanvas.getContext('2d')!;
  crCtx.fillStyle = '#1b1e24';
  crCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 18000; i++) {
    const v = 18 + Math.floor(Math.random() * 28);
    crCtx.fillStyle = `rgb(${v},${v + 1},${v + 4})`;
    crCtx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }
  // Asphalt tar repair patches
  crCtx.fillStyle = 'rgba(11, 13, 17, 0.52)';
  crCtx.fillRect(92, 64, 58, 92);
  crCtx.fillRect(354, 290, 68, 76);
  crCtx.strokeStyle = 'rgba(7, 8, 11, 0.85)';
  crCtx.lineWidth = 2;
  crCtx.strokeRect(92, 64, 58, 92);
  crCtx.strokeRect(354, 290, 68, 76);
  // Manhole covers & edge storm drain grates
  for (const [mx, my] of [[156, 175], [358, 395]]) {
    crCtx.fillStyle = '#2d3542';
    crCtx.beginPath();
    crCtx.arc(mx, my, 12, 0, Math.PI * 2);
    crCtx.fill();
    crCtx.strokeStyle = '#0f172a';
    crCtx.lineWidth = 2.5;
    crCtx.stroke();
  }
  for (const gy of [72, 328]) {
    for (const gx of [12, 482]) {
      crCtx.fillStyle = '#090c11';
      crCtx.fillRect(gx, gy, 18, 28);
      crCtx.fillStyle = '#3b4758';
      for (let bar = 3; bar < 26; bar += 5) {
        crCtx.fillRect(gx + 2, gy + bar, 14, 2);
      }
    }
  }
  // Double amber median & dashed outer lanes + subtle arrows
  crCtx.fillStyle = '#eab308';
  crCtx.fillRect(247, 0, 6, 512);
  crCtx.fillRect(259, 0, 6, 512);
  crCtx.fillStyle = 'rgba(203, 213, 225, 0.78)';
  crCtx.fillRect(10, 0, 5, 512);
  crCtx.fillRect(497, 0, 5, 512);
  for (let y = 24; y < 512; y += 128) {
    crCtx.fillRect(132, y, 5, 58);
    crCtx.fillRect(375, y, 5, 58);
  }
  // Lane arrows
  const drawArrow = (ax: number, ay: number, dirY: number) => {
    crCtx.fillStyle = 'rgba(203, 213, 225, 0.65)';
    crCtx.fillRect(ax - 3, ay - 16, 6, 32);
    crCtx.beginPath();
    crCtx.moveTo(ax, ay + dirY * 26);
    crCtx.lineTo(ax - 12, ay + dirY * 8);
    crCtx.lineTo(ax + 12, ay + dirY * 8);
    crCtx.closePath();
    crCtx.fill();
  };
  drawArrow(188, 128, 1);
  drawArrow(324, 384, -1);

  const cityRoadAlbedo = new THREE.CanvasTexture(crCanvas);
  cityRoadAlbedo.colorSpace = THREE.SRGBColorSpace;
  cityRoadAlbedo.wrapS = THREE.ClampToEdgeWrapping;
  cityRoadAlbedo.wrapT = THREE.RepeatWrapping;
  cityRoadAlbedo.repeat.set(1, 16);
  cityRoadAlbedo.anisotropy = maxAnisotropy;

  // 3c. Dirt & Gravel Trail Albedo + Normal (for Alpine / Offroad / Desert tracks)
  const dtCanvas = document.createElement('canvas');
  dtCanvas.width = 256;
  dtCanvas.height = 256;
  const dtCtx = dtCanvas.getContext('2d')!;
  dtCtx.fillStyle = '#7b583a';
  dtCtx.fillRect(0, 0, 256, 256);
  const dirtHeights = new Float32Array(256 * 256);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const u = x / 256;
      const rut =
        Math.exp(-Math.pow((u - 0.34) / 0.08, 2)) +
        Math.exp(-Math.pow((u - 0.66) / 0.08, 2));
      const grit = Math.random();
      dirtHeights[y * 256 + x] = grit * 0.65 - rut * 0.35;
      const shade = Math.round(92 + grit * 42 - rut * 22);
      dtCtx.fillStyle = `rgb(${shade + 22},${shade - 2},${shade - 26})`;
      dtCtx.fillRect(x, y, 1, 1);
    }
  }
  const dirtRoadAlbedo = new THREE.CanvasTexture(dtCanvas);
  dirtRoadAlbedo.colorSpace = THREE.SRGBColorSpace;
  dirtRoadAlbedo.wrapS = THREE.ClampToEdgeWrapping;
  dirtRoadAlbedo.wrapT = THREE.RepeatWrapping;
  dirtRoadAlbedo.repeat.set(1, 24);
  dirtRoadAlbedo.anisotropy = maxAnisotropy;

  const dirtRoadNormal = normalFromHeights(dirtHeights, 256, 1.15, 1, 24);
  dirtRoadNormal.anisotropy = maxAnisotropy;

  // 4. Apex Rumble Curb Stripes
  const curbCanvas = document.createElement('canvas');
  curbCanvas.width = 128;
  curbCanvas.height = 256;
  const cctx = curbCanvas.getContext('2d')!;
  cctx.fillStyle = '#b91c1c';
  cctx.fillRect(0, 0, 128, 128);
  cctx.fillStyle = '#cbd5e1';
  cctx.fillRect(0, 128, 128, 128);
  cctx.fillStyle = 'rgba(0,0,0,0.16)';
  for (let i = 0; i < 650; i++) {
    cctx.fillRect(Math.random() * 128, Math.random() * 256, 2, 2);
  }
  const curbAlbedo = new THREE.CanvasTexture(curbCanvas);
  curbAlbedo.colorSpace = THREE.SRGBColorSpace;
  curbAlbedo.wrapS = THREE.RepeatWrapping;
  curbAlbedo.wrapT = THREE.RepeatWrapping;
  curbAlbedo.anisotropy = maxAnisotropy;

  // 5. Festival Start/Finish Banner
  const bannerCanvas = document.createElement('canvas');
  bannerCanvas.width = 1024;
  bannerCanvas.height = 192;
  const bctx = bannerCanvas.getContext('2d')!;
  bctx.fillStyle = '#090d16';
  bctx.fillRect(0, 0, 1024, 192);

  const sq = 24;
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 6; col++) {
      bctx.fillStyle = (row + col) % 2 === 0 ? '#e2e8f0' : '#111827';
      bctx.fillRect(col * sq, row * sq, sq, sq);
      bctx.fillRect(1024 - (col + 1) * sq, row * sq, sq, sq);
    }
  }
  bctx.fillStyle = '#dc2626';
  bctx.fillRect(160, 0, 704, 14);
  bctx.fillRect(160, 178, 704, 14);
  bctx.fillStyle = '#f8fafc';
  bctx.font = '800 58px Oxanium, sans-serif';
  bctx.textAlign = 'center';
  bctx.textBaseline = 'middle';
  bctx.fillText('FORZA ULTIMATE 3D', 512, 98);

  const gantryBanner = new THREE.CanvasTexture(bannerCanvas);
  gantryBanner.colorSpace = THREE.SRGBColorSpace;
  gantryBanner.anisotropy = maxAnisotropy;

  // 6. Corner Chevron Sign Texture
  const chevCanvas = document.createElement('canvas');
  chevCanvas.width = 256;
  chevCanvas.height = 128;
  const chCtx = chevCanvas.getContext('2d')!;
  chCtx.fillStyle = '#111827';
  chCtx.fillRect(0, 0, 256, 128);
  chCtx.strokeStyle = '#ef4444';
  chCtx.lineWidth = 18;
  chCtx.lineCap = 'round';
  chCtx.lineJoin = 'round';
  for (const cx of [64, 136, 208]) {
    chCtx.beginPath();
    chCtx.moveTo(cx - 26, 24);
    chCtx.lineTo(cx + 12, 64);
    chCtx.lineTo(cx - 26, 104);
    chCtx.stroke();
  }
  const chevronSign = new THREE.CanvasTexture(chevCanvas);
  chevronSign.colorSpace = THREE.SRGBColorSpace;
  chevronSign.anisotropy = maxAnisotropy;

  // 7. Soft Radial Contact Shadow
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 256;
  shadowCanvas.height = 256;
  const sctx = shadowCanvas.getContext('2d')!;
  const rad = sctx.createRadialGradient(128, 128, 22, 128, 128, 124);
  rad.addColorStop(0, 'rgba(0, 0, 0, 0.92)');
  rad.addColorStop(0.55, 'rgba(0, 0, 0, 0.48)');
  rad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  sctx.fillStyle = rad;
  sctx.fillRect(0, 0, 256, 256);
  const contactShadow = new THREE.CanvasTexture(shadowCanvas);

  // 8. Terrain Albedo + Normal + Rock + Bark
  const terrCanvas = document.createElement('canvas');
  terrCanvas.width = 512;
  terrCanvas.height = 512;
  const tctx = terrCanvas.getContext('2d')!;
  tctx.fillStyle = '#425233';
  tctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 24000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const pick = Math.random();
    tctx.fillStyle =
      pick < 0.35
        ? 'rgba(108, 118, 68, 0.38)'
        : pick < 0.7
          ? 'rgba(46, 62, 34, 0.44)'
          : 'rgba(155, 135, 95, 0.28)';
    tctx.fillRect(x, y, 2.5, 2.5);
  }
  const terrainAlbedo = new THREE.CanvasTexture(terrCanvas);
  terrainAlbedo.colorSpace = THREE.SRGBColorSpace;
  terrainAlbedo.wrapS = THREE.RepeatWrapping;
  terrainAlbedo.wrapT = THREE.RepeatWrapping;
  terrainAlbedo.repeat.set(52, 52);
  terrainAlbedo.anisotropy = maxAnisotropy;

  const terrainNormal = createTileableNormalFromNoise(128, 0.65);
  terrainNormal.repeat.set(52, 52);
  terrainNormal.anisotropy = maxAnisotropy;

  const rockMaps = createRockMaps(maxAnisotropy);
  const barkAlbedo = createBarkTexture(maxAnisotropy);

  // 9. Car Detail Maps
  const carbonNormal = createCarbonWeaveNormal(64);
  const paintFlakeNormal = createPaintFlakeNormal(128);
  const leatherNormal = createLeatherNormal(128);
  const tireMaps = createTireTreadMaps(maxAnisotropy);
  const grilleMaps = createHoneycombGrilleMaps(maxAnisotropy);
  const brakeRotorAlbedo = createBrakeRotorTexture(maxAnisotropy);
  const clusterDisplay = createClusterDisplayTexture(maxAnisotropy);

  // 10. City Architectural Facade & Street Props Maps
  const buildingMaps = createBuildingFacadeMaps(maxAnisotropy);

  const swCanvas = document.createElement('canvas');
  swCanvas.width = 256;
  swCanvas.height = 256;
  const swCtx = swCanvas.getContext('2d')!;
  swCtx.fillStyle = '#475569';
  swCtx.fillRect(0, 0, 256, 256);
  swCtx.strokeStyle = '#334155';
  swCtx.lineWidth = 3;
  for (let i = 0; i <= 256; i += 64) {
    swCtx.beginPath();
    swCtx.moveTo(i, 0);
    swCtx.lineTo(i, 256);
    swCtx.moveTo(0, i);
    swCtx.lineTo(256, i);
    swCtx.stroke();
  }
  for (let i = 0; i < 3600; i++) {
    const v = 64 + Math.floor(Math.random() * 28);
    swCtx.fillStyle = `rgba(${v},${v + 4},${v + 8},0.28)`;
    swCtx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  const sidewalkAlbedo = new THREE.CanvasTexture(swCanvas);
  sidewalkAlbedo.colorSpace = THREE.SRGBColorSpace;
  sidewalkAlbedo.wrapS = THREE.RepeatWrapping;
  sidewalkAlbedo.wrapT = THREE.RepeatWrapping;
  sidewalkAlbedo.repeat.set(16, 16);
  sidewalkAlbedo.anisotropy = maxAnisotropy;

  const cwCanvas = document.createElement('canvas');
  cwCanvas.width = 256;
  cwCanvas.height = 128;
  const cwCtx = cwCanvas.getContext('2d')!;
  cwCtx.clearRect(0, 0, 256, 128);
  cwCtx.fillStyle = 'rgba(203, 213, 225, 0.85)';
  for (let x = 10; x < 246; x += 36) {
    cwCtx.fillRect(x, 8, 20, 112);
  }
  const crosswalkAlbedo = new THREE.CanvasTexture(cwCanvas);
  crosswalkAlbedo.colorSpace = THREE.SRGBColorSpace;
  crosswalkAlbedo.anisotropy = maxAnisotropy;

  const billboardCrimson = createBillboardTexture(
    'FORZA',
    'ULTIMATE 3D FESTIVAL',
    '#0b0e17',
    '#450a0a',
    '#ef4444',
    maxAnisotropy,
  );
  const billboardNeon = createBillboardTexture(
    'HORIZON',
    'MIDNIGHT CLUB · 24H',
    '#090d1a',
    '#0c4a6e',
    '#22d3ee',
    maxAnisotropy,
  );

  const roadSignHorizon = createRoadSignTexture('AIRPORT  ←', 'HARBOR  ·  DOWNTOWN  →', '#065f46', maxAnisotropy);
  const roadSignAlpine = createRoadSignTexture('ALPINE PASS  ↑', 'COASTAL HIGHWAY  →', '#1e3a8a', maxAnisotropy);

  // 11. Optical Sun Flare, Soft Volumetric Cloud Puff, Snowflake & Skidmark Sprites
  const flareCanvas = document.createElement('canvas');
  flareCanvas.width = 256;
  flareCanvas.height = 256;
  const fCtx = flareCanvas.getContext('2d')!;
  const fg = fCtx.createRadialGradient(128, 128, 4, 128, 128, 124);
  fg.addColorStop(0, 'rgba(255, 248, 224, 0.92)');
  fg.addColorStop(0.24, 'rgba(255, 205, 120, 0.36)');
  fg.addColorStop(0.58, 'rgba(255, 160, 80, 0.1)');
  fg.addColorStop(1, 'rgba(255, 140, 60, 0)');
  fCtx.fillStyle = fg;
  fCtx.fillRect(0, 0, 256, 256);
  const sunFlare = new THREE.CanvasTexture(flareCanvas);
  sunFlare.colorSpace = THREE.SRGBColorSpace;

  const cloudCanvas = document.createElement('canvas');
  cloudCanvas.width = 256;
  cloudCanvas.height = 256;
  const clCtx = cloudCanvas.getContext('2d')!;
  for (const [cx, cy, r] of [
    [128, 132, 92],
    [88, 144, 68],
    [170, 142, 70],
    [126, 98, 66],
  ]) {
    const cg = clCtx.createRadialGradient(cx, cy, 10, cx, cy, r);
    cg.addColorStop(0, 'rgba(255,255,255,0.62)');
    cg.addColorStop(0.55, 'rgba(241,245,249,0.28)');
    cg.addColorStop(1, 'rgba(255,255,255,0)');
    clCtx.fillStyle = cg;
    clCtx.beginPath();
    clCtx.arc(cx, cy, r, 0, Math.PI * 2);
    clCtx.fill();
  }
  const cloudPuff = new THREE.CanvasTexture(cloudCanvas);
  cloudPuff.colorSpace = THREE.SRGBColorSpace;

  const snowCanvas = document.createElement('canvas');
  snowCanvas.width = 64;
  snowCanvas.height = 64;
  const snCtx = snowCanvas.getContext('2d')!;
  const sg = snCtx.createRadialGradient(32, 32, 2, 32, 32, 30);
  sg.addColorStop(0, 'rgba(255,255,255,0.95)');
  sg.addColorStop(0.5, 'rgba(226,232,240,0.65)');
  sg.addColorStop(1, 'rgba(255,255,255,0)');
  snCtx.fillStyle = sg;
  snCtx.fillRect(0, 0, 64, 64);
  const snowflake = new THREE.CanvasTexture(snowCanvas);
  snowflake.colorSpace = THREE.SRGBColorSpace;

  const skidCanvas = document.createElement('canvas');
  skidCanvas.width = 64;
  skidCanvas.height = 64;
  const skCtx = skidCanvas.getContext('2d')!;
  const skGrad = skCtx.createLinearGradient(0, 0, 64, 0);
  skGrad.addColorStop(0, 'rgba(12,12,14,0)');
  skGrad.addColorStop(0.25, 'rgba(12,12,14,0.68)');
  skGrad.addColorStop(0.75, 'rgba(12,12,14,0.68)');
  skGrad.addColorStop(1, 'rgba(12,12,14,0)');
  skCtx.fillStyle = skGrad;
  skCtx.fillRect(0, 0, 64, 64);
  const skidmark = new THREE.CanvasTexture(skidCanvas);

  // 12. Water Wave Normal, Ground Light Pool Sprite & Urban Storefront Signage
  const waterHeights = new Float32Array(256 * 256);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const u = (x / 256) * Math.PI * 2;
      const v = (y / 256) * Math.PI * 2;
      waterHeights[y * 256 + x] =
        0.5 +
        0.22 * Math.sin(u * 3 + v * 2) +
        0.16 * Math.cos(u * 5 - v * 4) +
        0.1 * Math.sin(u * 8 + v * 7);
    }
  }
  const waterNormal = normalFromHeights(waterHeights, 256, 1.35, 32, 32);
  waterNormal.anisotropy = maxAnisotropy;

  const lpCanvas = document.createElement('canvas');
  lpCanvas.width = 256;
  lpCanvas.height = 256;
  const lpCtx = lpCanvas.getContext('2d')!;
  const lpGrad = lpCtx.createRadialGradient(128, 128, 8, 128, 128, 124);
  lpGrad.addColorStop(0, 'rgba(255, 250, 232, 0.92)');
  lpGrad.addColorStop(0.38, 'rgba(255, 236, 195, 0.48)');
  lpGrad.addColorStop(0.75, 'rgba(255, 224, 175, 0.14)');
  lpGrad.addColorStop(1, 'rgba(255, 224, 175, 0)');
  lpCtx.fillStyle = lpGrad;
  lpCtx.fillRect(0, 0, 256, 256);
  const lightPoolTex = new THREE.CanvasTexture(lpCanvas);
  lightPoolTex.colorSpace = THREE.SRGBColorSpace;

  const shopCanvas = document.createElement('canvas');
  shopCanvas.width = 512;
  shopCanvas.height = 128;
  const shCtx = shopCanvas.getContext('2d')!;
  shCtx.fillStyle = '#090d16';
  shCtx.fillRect(0, 0, 512, 128);
  shCtx.strokeStyle = '#ef4444';
  shCtx.lineWidth = 6;
  shCtx.strokeRect(6, 6, 500, 116);
  shCtx.fillStyle = '#f8fafc';
  shCtx.font = '800 38px Oxanium, sans-serif';
  shCtx.textAlign = 'center';
  shCtx.textBaseline = 'middle';
  shCtx.fillText('METRO CAFE  ·  APEX AUTO', 256, 48);
  shCtx.fillStyle = '#22d3ee';
  shCtx.font = '700 22px Oxanium, sans-serif';
  shCtx.fillText('24H TUNING  ·  ESPRESSO  ·  HOTEL', 256, 92);
  const shopSignTex = new THREE.CanvasTexture(shopCanvas);
  shopSignTex.colorSpace = THREE.SRGBColorSpace;
  shopSignTex.anisotropy = maxAnisotropy;

  return {
    roadAlbedo,
    cityRoadAlbedo,
    dirtRoadAlbedo,
    dirtRoadNormal,
    roadNormal,
    roadRoughness,
    roadWetRoughness,
    runwayAlbedo,
    curbAlbedo,
    gantryBanner,
    chevronSign,
    contactShadow,
    lightPoolTex,
    waterNormal,
    terrainAlbedo,
    terrainNormal,
    rockAlbedo: rockMaps.albedo,
    rockNormal: rockMaps.normal,
    barkAlbedo,
    carbonNormal,
    tireTreadAlbedo: tireMaps.albedo,
    tireTreadNormal: tireMaps.normal,
    grilleAlbedo: grilleMaps.albedo,
    grilleNormal: grilleMaps.normal,
    brakeRotorAlbedo,
    paintFlakeNormal,
    leatherNormal,
    clusterDisplay,
    buildingFacadeAlbedo: buildingMaps.albedo,
    buildingFacadeEmissive: buildingMaps.emissive,
    buildingFacadeNormal: buildingMaps.normal,
    buildingFacadeRoughness: buildingMaps.roughness,
    shopSignTex,
    sidewalkAlbedo,
    crosswalkAlbedo,
    billboardCrimson,
    billboardNeon,
    roadSignHorizon,
    roadSignAlpine,
    sunFlare,
    cloudPuff,
    snowflake,
    skidmark,
    dispose: () => {
      roadAlbedo.dispose();
      cityRoadAlbedo.dispose();
      dirtRoadAlbedo.dispose();
      dirtRoadNormal.dispose();
      roadNormal.dispose();
      roadRoughness.dispose();
      roadWetRoughness.dispose();
      runwayAlbedo.dispose();
      curbAlbedo.dispose();
      gantryBanner.dispose();
      chevronSign.dispose();
      contactShadow.dispose();
      lightPoolTex.dispose();
      waterNormal.dispose();
      terrainAlbedo.dispose();
      terrainNormal.dispose();
      rockMaps.albedo.dispose();
      rockMaps.normal.dispose();
      barkAlbedo.dispose();
      carbonNormal.dispose();
      tireMaps.albedo.dispose();
      tireMaps.normal.dispose();
      grilleMaps.albedo.dispose();
      grilleMaps.normal.dispose();
      brakeRotorAlbedo.dispose();
      paintFlakeNormal.dispose();
      leatherNormal.dispose();
      clusterDisplay.dispose();
      buildingMaps.albedo.dispose();
      buildingMaps.emissive.dispose();
      buildingMaps.normal.dispose();
      buildingMaps.roughness.dispose();
      shopSignTex.dispose();
      sidewalkAlbedo.dispose();
      crosswalkAlbedo.dispose();
      billboardCrimson.dispose();
      billboardNeon.dispose();
      roadSignHorizon.dispose();
      roadSignAlpine.dispose();
      sunFlare.dispose();
      cloudPuff.dispose();
      snowflake.dispose();
      skidmark.dispose();
    },
  };
}

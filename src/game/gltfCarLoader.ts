import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import type { CarRig } from './carBuilder';
import type { CarSpec } from './types';

// In-memory store for user-imported GLB/GLTF buffers keyed by carId
const customGlbBuffers = new Map<string, ArrayBuffer>();

let sharedLoader: GLTFLoader | null = null;
let sharedDraco: DRACOLoader | null = null;

function getGltfLoader(): GLTFLoader {
  if (sharedLoader) return sharedLoader;
  sharedLoader = new GLTFLoader();
  // DRACOLoader handles Draco-compressed .glb files if uploaded by the user,
  // while standard uncompressed .glb/.gltf files parse locally with zero network requests.
  sharedDraco = new DRACOLoader();
  sharedDraco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');
  sharedLoader.setDRACOLoader(sharedDraco);
  return sharedLoader;
}

export function setCustomGlbBuffer(carId: string, buffer: ArrayBuffer | null): void {
  if (!buffer) {
    customGlbBuffers.delete(carId);
  } else {
    customGlbBuffers.set(carId, buffer);
  }
}

export function hasCustomGlbBuffer(carId: string): boolean {
  return customGlbBuffers.has(carId);
}

export function getCustomGlbBuffer(carId: string): ArrayBuffer | undefined {
  return customGlbBuffers.get(carId);
}

export async function buildCarFromGlbBuffer(
  buffer: ArrayBuffer,
  spec: CarSpec,
  contactShadowTexture: THREE.Texture,
  isSoftwareGl: boolean,
): Promise<CarRig> {
  const loader = getGltfLoader();
  const gltf = await loader.parseAsync(buffer, '');

  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  bodyGroup.position.y = spec.rideHeightOffset ?? 0;
  root.add(bodyGroup);

  const model = gltf.scene;

  // Normalize scale so any imported car matches the ~4.5m Forza wheelbase
  const rawBox = new THREE.Box3().setFromObject(model);
  const rawSize = new THREE.Vector3();
  const rawCenter = new THREE.Vector3();
  rawBox.getSize(rawSize);
  rawBox.getCenter(rawCenter);

  const maxHoriz = Math.max(rawSize.x, rawSize.z, 0.001);
  const targetLen = 4.55;
  const scaleFactor = targetLen / maxHoriz;
  model.scale.setScalar(scaleFactor);

  // If the model is oriented along +X instead of -Z, rotate it to face -Z
  if (rawSize.x > rawSize.z * 1.18) {
    model.rotation.y = Math.PI / 2;
  }

  model.updateMatrixWorld(true);
  const normBox = new THREE.Box3().setFromObject(model);
  const normCenter = new THREE.Vector3();
  normBox.getCenter(normCenter);
  model.position.x -= normCenter.x;
  model.position.z -= normCenter.z;
  model.position.y -= normBox.min.y;

  const paintMaterial = new THREE.MeshPhysicalMaterial({
    color: spec.colorHex,
    metalness: spec.finish === 'metallic' ? 0.85 : spec.finish === 'matte' ? 0.3 : 0.48,
    roughness: spec.finish === 'matte' ? 0.52 : 0.16,
    clearcoat: spec.finish === 'matte' ? 0.15 : 1.0,
    clearcoatRoughness: 0.06,
  });

  const brakeMaterial = new THREE.MeshStandardMaterial({
    color: 0x991b1b,
    emissive: 0xff1e24,
    emissiveIntensity: 1.45,
    roughness: 0.16,
  });

  const headlightMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfff8e8,
    emissiveIntensity: 3.4,
    roughness: 0.08,
  });

  const turnLeftMaterial = new THREE.MeshStandardMaterial({ color: 0x92400e, emissive: 0xf59e0b, emissiveIntensity: 0.08 });
  const turnRightMaterial = new THREE.MeshStandardMaterial({ color: 0x92400e, emissive: 0xf59e0b, emissiveIntensity: 0.08 });
  const reverseMaterial = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, emissive: 0xf8fafc, emissiveIntensity: 0.06 });

  const wheels: THREE.Group[] = [];
  const frontLeftPivot = new THREE.Group();
  const frontRightPivot = new THREE.Group();
  const steeringWheelPivot = new THREE.Group();

  const extraGeos: THREE.BufferGeometry[] = [];
  const extraMats: THREE.Material[] = [
    paintMaterial,
    brakeMaterial,
    headlightMaterial,
    turnLeftMaterial,
    turnRightMaterial,
    reverseMaterial,
  ];

  model.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = !isSoftwareGl;
    mesh.receiveShadow = true;

    const lowerName = (obj.name || '').toLowerCase();
    const mat = mesh.material as THREE.MeshStandardMaterial | THREE.MeshStandardMaterial[] | undefined;
    const matName = Array.isArray(mat) ? (mat[0]?.name || '').toLowerCase() : (mat?.name || '').toLowerCase();

    if (lowerName.includes('paint') || lowerName.includes('body') || matName.includes('paint') || matName.includes('carpaint')) {
      mesh.material = paintMaterial;
    } else if (lowerName.includes('brake') || lowerName.includes('tail') || matName.includes('tail')) {
      mesh.material = brakeMaterial;
    } else if (lowerName.includes('headlight') || matName.includes('headlight')) {
      mesh.material = headlightMaterial;
    }

    if (lowerName.includes('wheel') || lowerName.includes('tire') || lowerName.includes('rim')) {
      const wg = new THREE.Group();
      wg.add(mesh.clone());
      mesh.visible = false;
      const box = new THREE.Box3().setFromObject(mesh);
      const center = new THREE.Vector3();
      box.getCenter(center);
      wg.position.copy(center);
      wg.children.forEach((c) => c.position.sub(center));
      root.add(wg);
      wheels.push(wg);
    }
  });

  bodyGroup.add(model);

  // Nitro flame cones at rear
  const flameGeo = new THREE.ConeGeometry(0.11, 0.78, 12);
  flameGeo.rotateX(Math.PI / 2);
  flameGeo.translate(0, 0, 0.39);
  extraGeos.push(flameGeo);
  const flameMat = new THREE.MeshBasicMaterial({
    color: spec.isElectric ? 0x22d3ee : 0x38bdf8,
    transparent: true,
    opacity: 0.92,
  });
  extraMats.push(flameMat);

  const flameL = new THREE.Mesh(flameGeo, flameMat);
  flameL.position.set(-0.44, 0.34, 2.25);
  flameL.visible = false;
  const flameR = new THREE.Mesh(flameGeo, flameMat);
  flameR.position.set(0.44, 0.34, 2.25);
  flameR.visible = false;
  bodyGroup.add(flameL, flameR);

  // Contact shadow
  const shadowGeo = new THREE.PlaneGeometry(3.2, 5.5);
  shadowGeo.rotateX(-Math.PI / 2);
  extraGeos.push(shadowGeo);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: contactShadowTexture,
    transparent: true,
    opacity: 0.8,
    depthWrite: false,
  });
  extraMats.push(shadowMat);
  const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
  shadowPlane.position.set(0, 0.03, 0);
  root.add(shadowPlane);

  const poolGeo = new THREE.PlaneGeometry(7.0, 14.0);
  poolGeo.rotateX(-Math.PI / 2);
  extraGeos.push(poolGeo);
  const headlightPoolMat = new THREE.MeshBasicMaterial({
    color: 0xfff3d1,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  extraMats.push(headlightPoolMat);
  const headlightPoolMesh = new THREE.Mesh(poolGeo, headlightPoolMat);
  headlightPoolMesh.position.set(0, 0.065, -8.8);
  root.add(headlightPoolMesh);

  return {
    root,
    bodyGroup,
    frontLeftPivot,
    frontRightPivot,
    steeringWheelPivot,
    wheels,
    brakeMaterial,
    headlightMaterial,
    turnLeftMaterial,
    turnRightMaterial,
    reverseMaterial,
    headlightPoolMat,
    headlightPoolMesh,
    nitroFlames: [flameL, flameR],
    paintMaterial,
    dispose: () => {
      extraGeos.forEach((g) => g.dispose());
      extraMats.forEach((m) => m.dispose());
      model.traverse((obj) => {
        const m = obj as THREE.Mesh;
        if (!m.isMesh) return;
        m.geometry?.dispose();
        if (Array.isArray(m.material)) {
          m.material.forEach((sub) => sub.dispose());
        } else {
          m.material?.dispose();
        }
      });
    },
  };
}

export async function exportCarToGlb(root: THREE.Object3D, filename: string): Promise<void> {
  const exporter = new GLTFExporter();
  const buffer = await new Promise<ArrayBuffer>((resolve, reject) => {
    exporter.parse(
      root,
      (result) => {
        if (result instanceof ArrayBuffer) {
          resolve(result);
        } else {
          const json = JSON.stringify(result);
          resolve(new TextEncoder().encode(json).buffer);
        }
      },
      (err) => reject(err),
      { binary: true },
    );
  });

  const blob = new Blob([buffer], { type: 'model/gltf-binary' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.glb') ? filename : `${filename}.glb`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

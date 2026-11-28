import * as THREE from 'three';
import { ProceduralTextureSet } from './textures';
import { CarSpec } from './types';

export interface CarRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  frontLeftPivot: THREE.Group;
  frontRightPivot: THREE.Group;
  steeringWheelPivot: THREE.Group;
  wheels: THREE.Group[];
  brakeMaterial: THREE.MeshStandardMaterial;
  headlightMaterial: THREE.MeshStandardMaterial;
  turnLeftMaterial: THREE.MeshStandardMaterial;
  turnRightMaterial: THREE.MeshStandardMaterial;
  reverseMaterial: THREE.MeshStandardMaterial;
  headlightPoolMat: THREE.MeshBasicMaterial;
  headlightPoolMesh: THREE.Mesh;
  nitroFlames: THREE.Mesh[];
  paintMaterial: THREE.MeshPhysicalMaterial;
  dispose: () => void;
}

interface LoftBlueprint {
  frontZ: number;
  rearZ: number;
  frontAxleZ: number;
  rearAxleZ: number;
  halfWidth: number;
  rideHeight: number;
  wheelRadius: number;
  hoodPeakY: number;
  beltY: number;
  roofY: number;
  windshieldStartZ: number;
  roofStartZ: number;
  roofEndZ: number;
  rearGlassEndZ: number;
  tumblehome: number;
  quadExhaust: boolean;
  sideblade: boolean;
  rallyLights: boolean;
  isSuv?: boolean;
}

function getBlueprint(spec: CarSpec): LoftBlueprint {
  switch (spec.bodyStyle) {
    case 'hyper':
      return {
        frontZ: -2.36, rearZ: 2.26, frontAxleZ: -1.46, rearAxleZ: 1.44,
        halfWidth: 1.04, rideHeight: 0.21, wheelRadius: 0.37,
        hoodPeakY: 0.68, beltY: 0.74, roofY: 1.07,
        windshieldStartZ: -1.24, roofStartZ: -0.52, roofEndZ: 0.36, rearGlassEndZ: 1.44,
        tumblehome: 0.68, quadExhaust: !spec.isElectric, sideblade: true, rallyLights: false,
      };
    case 'super':
      return {
        frontZ: -2.28, rearZ: 2.18, frontAxleZ: -1.42, rearAxleZ: 1.38,
        halfWidth: 1.01, rideHeight: 0.22, wheelRadius: 0.37,
        hoodPeakY: 0.71, beltY: 0.77, roofY: 1.13,
        windshieldStartZ: -1.16, roofStartZ: -0.46, roofEndZ: 0.44, rearGlassEndZ: 1.48,
        tumblehome: 0.71, quadExhaust: !spec.isElectric, sideblade: true, rallyLights: false,
      };
    case 'gt':
      return {
        frontZ: -2.3, rearZ: 2.18, frontAxleZ: -1.44, rearAxleZ: 1.38,
        halfWidth: 1.02, rideHeight: 0.22, wheelRadius: 0.37,
        hoodPeakY: 0.77, beltY: 0.82, roofY: 1.17,
        windshieldStartZ: -0.88, roofStartZ: -0.22, roofEndZ: 0.62, rearGlassEndZ: 1.5,
        tumblehome: 0.73, quadExhaust: true, sideblade: false, rallyLights: false,
      };
    case 'muscle':
      return {
        frontZ: -2.32, rearZ: 2.2, frontAxleZ: -1.44, rearAxleZ: 1.4,
        halfWidth: 0.99, rideHeight: 0.25, wheelRadius: 0.38,
        hoodPeakY: 0.84, beltY: 0.88, roofY: 1.24,
        windshieldStartZ: -0.78, roofStartZ: -0.15, roofEndZ: 0.76, rearGlassEndZ: 1.56,
        tumblehome: 0.75, quadExhaust: true, sideblade: false, rallyLights: false,
      };
    case 'jdm':
      return {
        frontZ: -2.2, rearZ: 2.12, frontAxleZ: -1.38, rearAxleZ: 1.34,
        halfWidth: 0.96, rideHeight: 0.23, wheelRadius: 0.36,
        hoodPeakY: 0.77, beltY: 0.82, roofY: 1.2,
        windshieldStartZ: -0.86, roofStartZ: -0.22, roofEndZ: 0.68, rearGlassEndZ: 1.45,
        tumblehome: 0.75, quadExhaust: false, sideblade: false, rallyLights: false,
      };
    case 'rally':
      return {
        frontZ: -2.16, rearZ: 2.04, frontAxleZ: -1.36, rearAxleZ: 1.32,
        halfWidth: 0.99, rideHeight: 0.32, wheelRadius: 0.39,
        hoodPeakY: 0.84, beltY: 0.9, roofY: 1.32,
        windshieldStartZ: -0.8, roofStartZ: -0.22, roofEndZ: 0.86, rearGlassEndZ: 1.62,
        tumblehome: 0.77, quadExhaust: false, sideblade: false, rallyLights: true,
      };
    case 'suv':
      return {
        frontZ: -2.34, rearZ: 2.26, frontAxleZ: -1.46, rearAxleZ: 1.42,
        halfWidth: 1.07, rideHeight: 0.38, wheelRadius: 0.44,
        hoodPeakY: 1.04, beltY: 1.08, roofY: 1.64,
        windshieldStartZ: -0.92, roofStartZ: -0.35, roofEndZ: 1.48, rearGlassEndZ: 2.05,
        tumblehome: 0.84, quadExhaust: !spec.isElectric, sideblade: false, rallyLights: true, isSuv: true,
      };
    case 'classic':
      return {
        frontZ: -2.18, rearZ: 2.08, frontAxleZ: -1.35, rearAxleZ: 1.32,
        halfWidth: 0.93, rideHeight: 0.24, wheelRadius: 0.35,
        hoodPeakY: 0.74, beltY: 0.78, roofY: 1.15,
        windshieldStartZ: -0.72, roofStartZ: -0.18, roofEndZ: 0.56, rearGlassEndZ: 1.42,
        tumblehome: 0.71, quadExhaust: false, sideblade: false, rallyLights: false,
      };
    case 'coupe':
    default:
      return {
        frontZ: -2.28, rearZ: 2.18, frontAxleZ: -1.44, rearAxleZ: 1.38,
        halfWidth: 0.99, rideHeight: 0.24, wheelRadius: 0.37,
        hoodPeakY: 0.8, beltY: 0.85, roofY: 1.23,
        windshieldStartZ: -0.84, roofStartZ: -0.18, roofEndZ: 0.72, rearGlassEndZ: 1.54,
        tumblehome: 0.74, quadExhaust: !spec.isElectric, sideblade: false, rallyLights: false,
      };
  }
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

// High-resolution spline-evaluated automotive body loft (64 longitudinal stations x 28 smooth ring points)
function createLoftedBodyGeometry(bp: LoftBlueprint): THREE.BufferGeometry {
  const NZ = 64;
  const ringCount = 28;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const sampleStation = (u: number): [number, number][] => {
    const z = THREE.MathUtils.lerp(bp.frontZ, bp.rearZ, u);
    const frontTaper = smoothstep(0.0, 0.13, u);
    const rearTaper = smoothstep(1.0, 0.88, u);
    const planform = Math.min(frontTaper, rearTaper);

    // Muscular widebody fender haunches over front & rear axles
    const dFront = (z - bp.frontAxleZ) / 0.48;
    const dRear = (z - bp.rearAxleZ) / 0.56;
    const haunch =
      0.088 * Math.exp(-dFront * dFront) +
      0.115 * Math.exp(-dRear * dRear);

    // Subtle door coke-bottle waist pinch between axles
    const midWaist = -0.028 * Math.exp(-Math.pow(z / 0.65, 2));

    const hw = bp.halfWidth * (0.74 + 0.26 * planform) + haunch + midWaist;

    // Sculpted wheel-arch clearance along lower rocker
    const distFA = Math.abs(z - bp.frontAxleZ);
    const distRA = Math.abs(z - bp.rearAxleZ);
    const archCut =
      (distFA < bp.wheelRadius + 0.08 ? Math.sqrt(Math.max(0, 1 - Math.pow(distFA / (bp.wheelRadius + 0.08), 2))) * 0.22 : 0) +
      (distRA < bp.wheelRadius + 0.08 ? Math.sqrt(Math.max(0, 1 - Math.pow(distRA / (bp.wheelRadius + 0.08), 2))) * 0.22 : 0);

    const noseChin = u < 0.05 ? (0.05 - u) * 0.65 : 0;
    const rearDiffLift = u > 0.88 ? (u - 0.88) * 1.15 : 0;
    const botY = bp.rideHeight + noseChin + rearDiffLift;

    const noseDrop = (1 - smoothstep(0.0, 0.24, u)) * (bp.isSuv ? 0.16 : 0.31);
    const rearSwell = Math.exp(-dRear * dRear) * 0.06;
    const beltY = bp.beltY - noseDrop + rearSwell;

    let roofFactor = 0;
    if (z >= bp.windshieldStartZ && z <= bp.rearGlassEndZ) {
      if (z < bp.roofStartZ) {
        roofFactor = smoothstep(bp.windshieldStartZ, bp.roofStartZ, z);
      } else if (z <= bp.roofEndZ) {
        roofFactor = 1;
      } else {
        roofFactor = 1 - smoothstep(bp.roofEndZ, bp.rearGlassEndZ, z);
      }
    }

    const hoodPowerBulge = z < bp.windshieldStartZ ? Math.exp(-Math.pow((z + 1.45) / 0.55, 2)) * 0.032 : 0;
    const hoodCurve = bp.hoodPeakY - noseDrop + (1 - roofFactor) * 0.035 + hoodPowerBulge;
    const topY = THREE.MathUtils.lerp(
      Math.max(beltY + 0.04, hoodCurve),
      bp.roofY,
      roofFactor,
    );
    const crownY = topY + 0.038;

    const cabinHalfW = hw * THREE.MathUtils.lerp(0.87, bp.tumblehome, roofFactor);
    const roofHalfW = hw * THREE.MathUtils.lerp(0.54, bp.tumblehome * 0.88, roofFactor);
    const skirtIn = hw * (0.87 - archCut * 0.55);
    const shoulderOut = hw * (1.0 - archCut * 0.18);

    // 15 control points on right half -> spline-smoothed into smooth automotive curvature
    const rightCtrl = [
      new THREE.Vector2(0, botY),
      new THREE.Vector2(hw * 0.52, botY + 0.01),
      new THREE.Vector2(skirtIn, botY + 0.045 + archCut * 0.48),
      new THREE.Vector2(shoulderOut * 0.96, botY + 0.14 + archCut * 0.34),
      new THREE.Vector2(shoulderOut * 1.01, (botY + beltY) * 0.52),
      new THREE.Vector2(hw * 0.99, (botY + beltY) * 0.72),
      new THREE.Vector2(hw * 0.95, beltY - 0.025),
      new THREE.Vector2(cabinHalfW * 0.98, beltY + 0.04),
      new THREE.Vector2(THREE.MathUtils.lerp(cabinHalfW, roofHalfW, 0.45), THREE.MathUtils.lerp(beltY, topY, 0.48)),
      new THREE.Vector2(roofHalfW, topY - 0.01),
      new THREE.Vector2(roofHalfW * 0.66, crownY - 0.012),
      new THREE.Vector2(hw * 0.22, crownY - 0.004),
      new THREE.Vector2(0, crownY),
    ];

    const spline = new THREE.SplineCurve(rightCtrl);
    const sampledRight = spline.getPoints(14); // 15 points (0..14)
    const ring: [number, number][] = [];
    for (let k = 0; k < sampledRight.length; k++) {
      ring.push([sampledRight[k].x, sampledRight[k].y]);
    }
    for (let k = sampledRight.length - 2; k >= 1; k--) {
      ring.push([-sampledRight[k].x, sampledRight[k].y]);
    }
    return ring; // 28 points total
  };

  for (let i = 0; i <= NZ; i++) {
    const u = i / NZ;
    const z = THREE.MathUtils.lerp(bp.frontZ, bp.rearZ, u);
    const ring = sampleStation(u);
    for (let j = 0; j < ringCount; j++) {
      positions.push(ring[j][0], ring[j][1], z);
      uvs.push(j / ringCount, u);
    }
  }

  for (let i = 0; i < NZ; i++) {
    for (let j = 0; j < ringCount; j++) {
      const jNext = (j + 1) % ringCount;
      const v0 = i * ringCount + j;
      const v1 = (i + 1) * ringCount + j;
      const v2 = i * ringCount + jNext;
      const v3 = (i + 1) * ringCount + jNext;
      indices.push(v0, v2, v1);
      indices.push(v2, v3, v1);
    }
  }

  // Smooth rounded nose cap (3 concentric beveled rings)
  const noseCenterIdx = positions.length / 3;
  positions.push(0, bp.rideHeight + 0.22, bp.frontZ - 0.075);
  uvs.push(0.5, 0);
  for (let j = 0; j < ringCount; j++) {
    const jNext = (j + 1) % ringCount;
    indices.push(noseCenterIdx, j, jNext);
  }

  const tailCenterIdx = positions.length / 3;
  positions.push(0, bp.rideHeight + 0.34, bp.rearZ + 0.055);
  uvs.push(0.5, 1);
  const lastBase = NZ * ringCount;
  for (let j = 0; j < ringCount; j++) {
    const jNext = (j + 1) % ringCount;
    indices.push(tailCenterIdx, lastBase + jNext, lastBase + j);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createLoftedGreenhouseGeometry(bp: LoftBlueprint): THREE.BufferGeometry {
  const NZ = 32;
  const ringCount = 16;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= NZ; i++) {
    const u = i / NZ;
    const z = THREE.MathUtils.lerp(bp.windshieldStartZ + 0.05, bp.rearGlassEndZ - 0.05, u);
    let roofFactor = 1;
    if (z < bp.roofStartZ) {
      roofFactor = smoothstep(bp.windshieldStartZ + 0.04, bp.roofStartZ, z);
    } else if (z > bp.roofEndZ) {
      roofFactor = 1 - smoothstep(bp.roofEndZ, bp.rearGlassEndZ - 0.04, z);
    }

    const baseH = bp.beltY + 0.015;
    const topH = THREE.MathUtils.lerp(baseH + 0.03, bp.roofY + 0.026, roofFactor);
    const baseW = bp.halfWidth * THREE.MathUtils.lerp(0.84, 0.875, roofFactor);
    const roofW = bp.halfWidth * THREE.MathUtils.lerp(0.62, bp.tumblehome * 0.9, roofFactor);

    const halfCtrl = [
      new THREE.Vector2(0, baseH),
      new THREE.Vector2(baseW, baseH + 0.01),
      new THREE.Vector2(THREE.MathUtils.lerp(baseW, roofW, 0.5), (baseH + topH) * 0.52),
      new THREE.Vector2(roofW, topH - 0.008),
      new THREE.Vector2(roofW * 0.55, topH + 0.02),
      new THREE.Vector2(0, topH + 0.028),
    ];
    const spline = new THREE.SplineCurve(halfCtrl);
    const pts = spline.getPoints(8); // 9 points

    const ring: [number, number][] = [];
    for (let k = 0; k < pts.length; k++) ring.push([pts[k].x, pts[k].y]);
    for (let k = pts.length - 2; k >= 1; k--) ring.push([-pts[k].x, pts[k].y]);

    for (let j = 0; j < ringCount; j++) {
      positions.push(ring[j][0], ring[j][1], z);
      uvs.push(j / ringCount, u);
    }
  }

  for (let i = 0; i < NZ; i++) {
    for (let j = 0; j < ringCount; j++) {
      const jNext = (j + 1) % ringCount;
      const v0 = i * ringCount + j;
      const v1 = (i + 1) * ringCount + j;
      const v2 = i * ringCount + jNext;
      const v3 = (i + 1) * ringCount + jNext;
      indices.push(v0, v2, v1);
      indices.push(v2, v3, v1);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createAirfoilWingGeometry(span: number, chord: number, thickness: number): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-chord * 0.5, 0);
  shape.bezierCurveTo(-chord * 0.2, thickness, chord * 0.25, thickness * 0.72, chord * 0.5, thickness * 0.14);
  shape.bezierCurveTo(chord * 0.2, -thickness * 0.25, -chord * 0.25, -thickness * 0.35, -chord * 0.5, 0);

  const geo = new THREE.ExtrudeGeometry(shape, {
    steps: 1,
    depth: span,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -span * 0.5);
  geo.rotateY(Math.PI / 2);
  return geo;
}

function createSculptedSpokeGeometry(rimR: number, style: CarSpec['rimStyle']): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  if (style === 'aero') {
    shape.moveTo(-0.045, 0.05);
    shape.lineTo(0.045, 0.05);
    shape.lineTo(0.088, rimR * 0.94);
    shape.lineTo(-0.088, rimR * 0.94);
    shape.closePath();
  } else if (style === 'mesh') {
    // Y-split spoke geometry
    shape.moveTo(-0.018, 0.04);
    shape.lineTo(0.018, 0.04);
    shape.lineTo(0.026, rimR * 0.45);
    shape.lineTo(0.068, rimR * 0.93);
    shape.lineTo(0.042, rimR * 0.93);
    shape.lineTo(0, rimR * 0.58);
    shape.lineTo(-0.042, rimR * 0.93);
    shape.lineTo(-0.068, rimR * 0.93);
    shape.lineTo(-0.026, rimR * 0.45);
    shape.closePath();
  } else {
    // Concave forged twin-blade spoke
    shape.moveTo(-0.028, 0.045);
    shape.lineTo(0.028, 0.045);
    shape.lineTo(0.048, rimR * 0.94);
    shape.lineTo(0.015, rimR * 0.94);
    shape.lineTo(0, rimR * 0.32);
    shape.lineTo(-0.015, rimR * 0.94);
    shape.lineTo(-0.048, rimR * 0.94);
    shape.closePath();
  }
  const geo = new THREE.ExtrudeGeometry(shape, {
    steps: 1,
    depth: 0.028,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.005,
    bevelSegments: 2,
  });
  geo.rotateY(Math.PI / 2);
  return geo;
}

function createCaliperArcGeometry(radius: number): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, radius + 0.045, -0.58, 0.58, false);
  shape.absarc(0, 0, radius - 0.032, 0.58, -0.58, true);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    steps: 1,
    depth: 0.095,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.047);
  geo.rotateY(Math.PI / 2);
  return geo;
}

export function buildProceduralCar(
  spec: CarSpec,
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean,
): CarRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  bodyGroup.position.y = spec.rideHeightOffset ?? 0;
  root.add(bodyGroup);

  const bp = getBlueprint(spec);
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const extraTextures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const isMatte = spec.finish === 'matte';
  const isMetallic = spec.finish === 'metallic';
  const isPearl = spec.finish === 'pearl';

  // Automotive metallic/clearcoat PBR paint
  const paintMaterial = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: spec.colorHex,
      metalness: isMatte ? 0.34 : isMetallic ? 0.86 : isPearl ? 0.65 : 0.46,
      roughness: isMatte ? 0.5 : isMetallic ? 0.18 : 0.13,
      clearcoat: isMatte ? 0.14 : 1.0,
      clearcoatRoughness: isMatte ? 0.42 : 0.04,
      clearcoatNormalMap: isMatte ? null : textures.paintFlakeNormal,
      clearcoatNormalScale: new THREE.Vector2(0.05, 0.05),
      iridescence: isPearl ? 0.72 : 0.0,
      iridescenceIOR: 1.38,
      envMapIntensity: 1.25,
    }),
  );

  const carbonMaterial = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x161922,
      metalness: 0.28,
      roughness: 0.42,
      clearcoat: 0.78,
      clearcoatRoughness: 0.12,
      normalMap: textures.carbonNormal,
      normalScale: new THREE.Vector2(0.55, 0.55),
      envMapIntensity: 1.05,
    }),
  );

  const grilleMaterial = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.grilleAlbedo,
      normalMap: textures.grilleNormal,
      normalScale: new THREE.Vector2(1.15, 1.15),
      metalness: 0.55,
      roughness: 0.42,
      side: THREE.DoubleSide,
    }),
  );

  const darkRecessMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x07090d,
      metalness: 0.12,
      roughness: 0.86,
      side: THREE.DoubleSide,
    }),
  );

  const glassMaterial = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x07111e,
      metalness: 0.12,
      roughness: 0.03,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      transparent: true,
      opacity: isSoftwareGl ? 0.62 : 0.66,
      ior: 1.56,
      envMapIntensity: 1.45,
    }),
  );

  const clearLensMaterial = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe2e8f0,
      metalness: 0.05,
      roughness: 0.04,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.34,
      ior: 1.5,
      depthWrite: false,
      envMapIntensity: 1.6,
    }),
  );

  const mirrorGlassMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      metalness: 1.0,
      roughness: 0.04,
      envMapIntensity: 1.6,
    }),
  );

  const interiorMaterial = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x181c26,
      roughness: 0.76,
      normalMap: textures.leatherNormal,
      normalScale: new THREE.Vector2(0.45, 0.45),
    }),
  );

  const dashGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.clusterDisplay,
      emissiveMap: textures.clusterDisplay,
      emissive: 0xffffff,
      emissiveIntensity: 1.05,
      roughness: 0.2,
    }),
  );

  const rimColor = spec.rimColorHex ?? 0xdbe2ec;
  const rimFinishMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: rimColor,
      metalness: 0.92,
      roughness: 0.16,
      envMapIntensity: 1.3,
    }),
  );

  const chromeMaterial = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.96,
      roughness: 0.12,
      envMapIntensity: 1.4,
    }),
  );

  const rotorMaterial = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.brakeRotorAlbedo,
      color: 0xcbd5e1,
      metalness: 0.88,
      roughness: 0.24,
      envMapIntensity: 1.2,
    }),
  );

  const caliperMaterial = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: spec.caliperHex,
      metalness: 0.45,
      roughness: 0.26,
      clearcoat: 0.85,
      clearcoatRoughness: 0.1,
    }),
  );

  const rubberMaterial = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.tireTreadAlbedo,
      normalMap: textures.tireTreadNormal,
      normalScale: new THREE.Vector2(1.3, 1.3),
      color: spec.tireCompound === 'offroad' ? 0x26211d : 0x181b22,
      metalness: 0.04,
      roughness: spec.tireCompound === 'semislick' ? 0.7 : 0.84,
    }),
  );

  const accentMaterial = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: spec.accentHex,
      metalness: 0.55,
      roughness: 0.2,
      clearcoat: 0.94,
      clearcoatRoughness: 0.07,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );

  // Calibrated headlight & brake emissives (bright crisp LEDs without white blowout)
  const headlightMaterial = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      emissive: 0xfff3d6,
      emissiveIntensity: 1.75,
      roughness: 0.08,
    }),
  );

  const tailRunningMaterial = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x7f1d1d,
      emissive: 0xdc2626,
      emissiveIntensity: 1.05,
      roughness: 0.18,
    }),
  );

  const brakeMaterial = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x991b1b,
      emissive: 0xff1e24,
      emissiveIntensity: 1.25,
      roughness: 0.16,
    }),
  );

  const turnLeftMaterial = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x92400e,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.08,
      roughness: 0.16,
    }),
  );

  const turnRightMaterial = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x92400e,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.08,
      roughness: 0.16,
    }),
  );

  const reverseMaterial = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      emissive: 0xf8fafc,
      emissiveIntensity: 0.06,
      roughness: 0.14,
    }),
  );

  const cabinAmbientMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xef4444,
      emissiveIntensity: 0.85,
      roughness: 0.3,
    }),
  );

  const flameMaterial = trackMat(
    new THREE.MeshBasicMaterial({
      color: spec.isElectric ? 0x22d3ee : 0x38bdf8,
      transparent: true,
      opacity: 0.88,
    }),
  );

  // 1. High-Res Spline-Lofted 3D Car Body
  const bodyGeo = trackGeo(createLoftedBodyGeometry(bp));
  const bodyMesh = new THREE.Mesh(bodyGeo, paintMaterial);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  bodyGroup.add(bodyMesh);

  // 1b. Liveries & Decals
  if (spec.livery === 'center_stripe') {
    const stripe = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.32, 0.022, (bp.rearZ - bp.frontZ) * 0.84)),
      accentMaterial,
    );
    stripe.position.set(0, bp.hoodPeakY + 0.032, -0.2);
    bodyGroup.add(stripe);
    const roofStripe = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.32, 0.022, bp.roofEndZ - bp.roofStartZ + 0.18)),
      accentMaterial,
    );
    roofStripe.position.set(0, bp.roofY + 0.036, (bp.roofStartZ + bp.roofEndZ) * 0.5);
    bodyGroup.add(roofStripe);
  } else if (spec.livery === 'dual_stripe') {
    const sGeo = trackGeo(new THREE.BoxGeometry(0.14, 0.022, (bp.rearZ - bp.frontZ) * 0.84));
    const rGeo = trackGeo(new THREE.BoxGeometry(0.14, 0.022, bp.roofEndZ - bp.roofStartZ + 0.16));
    for (const sx of [-0.14, 0.14]) {
      const s = new THREE.Mesh(sGeo, accentMaterial);
      s.position.set(sx, bp.hoodPeakY + 0.032, -0.2);
      const r = new THREE.Mesh(rGeo, accentMaterial);
      r.position.set(sx, bp.roofY + 0.036, (bp.roofStartZ + bp.roofEndZ) * 0.5);
      bodyGroup.add(s, r);
    }
  } else if (spec.livery === 'two_tone') {
    const roofCap = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(bp.halfWidth * bp.tumblehome * 1.38, 0.03, bp.roofEndZ - bp.roofStartZ + 0.25)),
      accentMaterial,
    );
    roofCap.position.set(0, bp.roofY + 0.032, (bp.roofStartZ + bp.roofEndZ) * 0.5);
    bodyGroup.add(roofCap);
  } else if (spec.livery === 'racing_number') {
    const roundelGeo = trackGeo(new THREE.CylinderGeometry(0.28, 0.28, 0.028, 24));
    roundelGeo.rotateZ(Math.PI / 2);
    for (const side of [-1, 1]) {
      const roundel = new THREE.Mesh(roundelGeo, chromeMaterial);
      roundel.position.set(side * (bp.halfWidth * 1.01), bp.beltY - 0.18, 0.05);
      bodyGroup.add(roundel);
    }
    const hoodRoundelGeo = trackGeo(new THREE.CylinderGeometry(0.32, 0.32, 0.02, 24));
    const hoodRoundel = new THREE.Mesh(hoodRoundelGeo, chromeMaterial);
    hoodRoundel.position.set(0, bp.hoodPeakY + 0.03, -1.45);
    bodyGroup.add(hoodRoundel);
  }

  // 2. Curved Optical Glass Greenhouse + A/B/C Pillars + Detailed Sculpted Cockpit
  const glassGeo = trackGeo(createLoftedGreenhouseGeometry(bp));
  const glassMesh = new THREE.Mesh(glassGeo, glassMaterial);
  bodyGroup.add(glassMesh);

  // Swept A-Pillars & C-Pillars framing the glass
  const aPillarCurveL = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-bp.halfWidth * 0.82, bp.beltY + 0.02, bp.windshieldStartZ + 0.06),
    new THREE.Vector3(-bp.halfWidth * bp.tumblehome * 0.88, bp.roofY + 0.01, bp.roofStartZ),
  ]);
  const aPillarCurveR = new THREE.CatmullRomCurve3([
    new THREE.Vector3(bp.halfWidth * 0.82, bp.beltY + 0.02, bp.windshieldStartZ + 0.06),
    new THREE.Vector3(bp.halfWidth * bp.tumblehome * 0.88, bp.roofY + 0.01, bp.roofStartZ),
  ]);
  bodyGroup.add(
    new THREE.Mesh(trackGeo(new THREE.TubeGeometry(aPillarCurveL, 8, 0.026, 8, false)), darkRecessMat),
    new THREE.Mesh(trackGeo(new THREE.TubeGeometry(aPillarCurveR, 8, 0.026, 8, false)), darkRecessMat),
  );

  // Curved Windshield Wipers (TubeGeometry arms)
  for (const wx of [-0.36, 0.22]) {
    const wiperCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(wx - 0.22, bp.beltY + 0.025, bp.windshieldStartZ + 0.06),
      new THREE.Vector3(wx, bp.beltY + 0.042, bp.windshieldStartZ + 0.09),
      new THREE.Vector3(wx + 0.28, bp.beltY + 0.052, bp.windshieldStartZ + 0.13),
    ]);
    const wiper = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(wiperCurve, 8, 0.012, 6, false)),
      darkRecessMat,
    );
    bodyGroup.add(wiper);
  }

  // Sculpted Recessed Door Handles (beveled ExtrudeGeometry)
  const handleShape = new THREE.Shape();
  handleShape.moveTo(-0.085, -0.014);
  handleShape.lineTo(0.085, -0.014);
  handleShape.quadraticCurveTo(0.1, 0, 0.085, 0.014);
  handleShape.lineTo(-0.085, 0.014);
  handleShape.quadraticCurveTo(-0.1, 0, -0.085, -0.014);
  const handleGeo = trackGeo(
    new THREE.ExtrudeGeometry(handleShape, { steps: 1, depth: 0.028, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.005, bevelSegments: 2 }),
  );
  handleGeo.rotateY(Math.PI / 2);
  for (const side of [-1, 1]) {
    const handle = new THREE.Mesh(handleGeo, chromeMaterial);
    handle.position.set(side * (bp.halfWidth * 0.96), bp.beltY - 0.11, 0.18);
    bodyGroup.add(handle);
  }

  // Contoured Leather Dashboard Cowl + Hooded Instrument Cluster + Center Infotainment
  const dashShape = new THREE.Shape();
  dashShape.moveTo(0, -0.06);
  dashShape.lineTo(0.36, -0.06);
  dashShape.quadraticCurveTo(0.42, 0.05, 0.3, 0.12);
  dashShape.lineTo(0.06, 0.13);
  dashShape.quadraticCurveTo(-0.02, 0.08, 0, -0.06);
  const dashGeo = trackGeo(
    new THREE.ExtrudeGeometry(dashShape, {
      steps: 1,
      depth: bp.halfWidth * 1.42,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 2,
    }),
  );
  dashGeo.translate(0, 0, -bp.halfWidth * 0.71);
  dashGeo.rotateY(Math.PI / 2);
  const dash = new THREE.Mesh(dashGeo, interiorMaterial);
  dash.position.set(0, bp.beltY + 0.02, bp.windshieldStartZ + 0.45);
  bodyGroup.add(dash);

  const cluster = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.36, 0.11)),
    dashGlowMat,
  );
  cluster.position.set(-0.34, bp.beltY + 0.145, bp.windshieldStartZ + 0.56);
  cluster.rotation.x = -0.18;
  bodyGroup.add(cluster);

  const centerNav = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.24, 0.11)),
    dashGlowMat,
  );
  centerNav.position.set(0, bp.beltY + 0.132, bp.windshieldStartZ + 0.54);
  centerNav.rotation.set(-0.14, -0.14, 0);
  bodyGroup.add(centerNav);

  // Contoured Sport Bucket Seats (ExtrudeGeometry side silhouette + Headrest)
  const seatShape = new THREE.Shape();
  seatShape.moveTo(-0.24, -0.14);
  seatShape.lineTo(0.24, -0.14);
  seatShape.quadraticCurveTo(0.28, -0.04, 0.16, -0.02);
  seatShape.lineTo(0.06, 0.42);
  seatShape.quadraticCurveTo(0.02, 0.52, -0.08, 0.5);
  seatShape.lineTo(-0.2, 0.02);
  seatShape.closePath();
  const seatGeo = trackGeo(
    new THREE.ExtrudeGeometry(seatShape, {
      steps: 1,
      depth: 0.4,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.025,
      bevelSegments: 2,
    }),
  );
  seatGeo.translate(0, 0, -0.2);
  seatGeo.rotateY(Math.PI / 2);

  const headrestGeo = trackGeo(new THREE.CapsuleGeometry(0.085, 0.1, 6, 12));
  headrestGeo.rotateZ(Math.PI / 2);
  for (const sx of [-0.34, 0.34]) {
    const seat = new THREE.Mesh(seatGeo, interiorMaterial);
    seat.position.set(sx, bp.beltY + 0.02, 0.14);
    const headrest = new THREE.Mesh(headrestGeo, accentMaterial);
    headrest.position.set(sx, bp.beltY + 0.44, 0.25);
    bodyGroup.add(seat, headrest);
  }

  // Center Console + Aluminum Gear Gate + Interior Door Armrests + Rear-View Mirror
  const consoleMesh = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.22, 0.16, 1.05)),
    carbonMaterial,
  );
  consoleMesh.position.set(0, bp.beltY - 0.02, 0.02);
  const shifterStalk = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.014, 0.02, 0.16, 10)),
    chromeMaterial,
  );
  shifterStalk.position.set(0, bp.beltY + 0.11, -0.16);
  const shifterKnob = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.032, 12, 12)),
    accentMaterial,
  );
  shifterKnob.position.set(0, bp.beltY + 0.2, -0.16);
  const rearMirror = new THREE.Mesh(
    trackGeo(new THREE.CapsuleGeometry(0.028, 0.16, 6, 10)),
    interiorMaterial,
  );
  rearMirror.rotation.z = Math.PI / 2;
  rearMirror.position.set(0, bp.roofY - 0.07, bp.roofStartZ + 0.08);
  bodyGroup.add(consoleMesh, shifterStalk, shifterKnob, rearMirror);

  // 3 Brushed Aluminum Pedals (Clutch, Brake, Throttle) + Door Armrests/Speakers + Warm Cabin Ambient Glow Strip
  const pedalGeo = trackGeo(new THREE.BoxGeometry(0.055, 0.095, 0.018));
  for (const [px, ph] of [[-0.45, 0], [-0.36, 0.01], [-0.27, -0.01]]) {
    const pedal = new THREE.Mesh(pedalGeo, chromeMaterial);
    pedal.position.set(px, bp.rideHeight + 0.16 + ph, bp.windshieldStartZ + 0.34);
    pedal.rotation.x = -0.45;
    bodyGroup.add(pedal);
  }
  const armrestGeo = trackGeo(new THREE.BoxGeometry(0.07, 0.055, 0.72));
  const speakerRingGeo = trackGeo(new THREE.TorusGeometry(0.065, 0.012, 8, 16));
  speakerRingGeo.rotateY(Math.PI / 2);
  for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(armrestGeo, interiorMaterial);
    arm.position.set(side * (bp.halfWidth * 0.74), bp.beltY - 0.08, 0.02);
    const spk = new THREE.Mesh(speakerRingGeo, chromeMaterial);
    spk.position.set(side * (bp.halfWidth * 0.75), bp.beltY - 0.19, -0.24);
    bodyGroup.add(arm, spk);
  }
  const ambientDashStrip = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(bp.halfWidth * 1.24, 0.012, 0.016)),
    cabinAmbientMat,
  );
  ambientDashStrip.position.set(0, bp.beltY + 0.055, bp.windshieldStartZ + 0.57);
  const ambientConsoleStrip = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.015, 0.012, 0.72)),
    cabinAmbientMat,
  );
  ambientConsoleStrip.position.set(0, bp.beltY + 0.062, 0.05);
  bodyGroup.add(ambientDashStrip, ambientConsoleStrip);

  // Visible 3D Twin-Cam Engine Bay with Curved Intake Runners (for glass engine decks)
  if (!spec.isElectric) {
    const engineGroup = new THREE.Group();
    const isMidEngine = spec.bodyStyle === 'hyper' || spec.bodyStyle === 'super';
    const engineZ = isMidEngine ? 0.92 : -1.48;
    const engineY = isMidEngine ? bp.beltY - 0.06 : bp.hoodPeakY - 0.14;
    const intakePlenum = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.095, 0.11, 0.56, 14)),
      carbonMaterial,
    );
    intakePlenum.rotation.x = Math.PI / 2;
    intakePlenum.position.set(0, 0.14, 0);
    const runnerGeo = trackGeo(new THREE.TorusGeometry(0.11, 0.02, 8, 12, Math.PI * 0.75));
    for (let r = 0; r < 4; r++) {
      for (const side of [-1, 1]) {
        const runner = new THREE.Mesh(runnerGeo, chromeMaterial);
        runner.position.set(side * 0.1, 0.11, -0.18 + r * 0.12);
        runner.rotation.z = side > 0 ? -0.4 : 0.4 + Math.PI;
        engineGroup.add(runner);
      }
    }
    const valveCoverGeo = trackGeo(new THREE.CapsuleGeometry(0.06, 0.44, 6, 10));
    valveCoverGeo.rotateX(Math.PI / 2);
    const valveL = new THREE.Mesh(valveCoverGeo, caliperMaterial);
    valveL.position.set(-0.2, 0.08, 0);
    const valveR = new THREE.Mesh(valveCoverGeo, caliperMaterial);
    valveR.position.set(0.2, 0.08, 0);
    engineGroup.add(intakePlenum, valveL, valveR);
    engineGroup.position.set(0, engineY, engineZ);
    bodyGroup.add(engineGroup);
  }

  // Flat-Bottom Motorsport Steering Wheel + Hub + Contoured Spokes + Paddles
  const steeringWheelPivot = new THREE.Group();
  steeringWheelPivot.position.set(-0.34, bp.beltY + 0.13, bp.windshieldStartZ + 0.68);
  steeringWheelPivot.rotation.x = 0.32;
  const swRim = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.145, 0.021, 12, 28)),
    interiorMaterial,
  );
  const swHub = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.048, 0.052, 0.045, 16)),
    carbonMaterial,
  );
  swHub.rotation.x = Math.PI / 2;
  const swMarker = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.145, 0.023, 8, 8, 0.24)),
    accentMaterial,
  );
  swMarker.rotation.z = Math.PI / 2 - 0.12;
  const swSpoke = new THREE.Mesh(
    trackGeo(new THREE.CapsuleGeometry(0.015, 0.24, 6, 10)),
    carbonMaterial,
  );
  swSpoke.rotation.z = Math.PI / 2;
  const paddleGeo = trackGeo(createSculptedSpokeGeometry(0.095, 'aero'));
  const paddleL = new THREE.Mesh(paddleGeo, chromeMaterial);
  paddleL.position.set(-0.085, 0.01, -0.035);
  paddleL.rotation.z = 0.25;
  const paddleR = new THREE.Mesh(paddleGeo, chromeMaterial);
  paddleR.position.set(0.085, 0.01, -0.035);
  paddleR.rotation.z = -0.25;
  steeringWheelPivot.add(swRim, swHub, swMarker, swSpoke, paddleL, paddleR);
  bodyGroup.add(steeringWheelPivot);

  // 3. Recessed Wheel Arch Liners + Sculpted Widebody Fender Flares
  const wellGeo = trackGeo(
    new THREE.CylinderGeometry(bp.wheelRadius + 0.11, bp.wheelRadius + 0.11, 0.38, 28, 1, false, 0, Math.PI),
  );
  wellGeo.rotateZ(Math.PI / 2);
  const archLipGeo = trackGeo(
    new THREE.TorusGeometry(bp.wheelRadius + 0.115, 0.048, 12, 28, Math.PI),
  );
  archLipGeo.rotateY(Math.PI / 2);

  const wheelCoords = [
    { x: -bp.halfWidth * 0.94, z: bp.frontAxleZ },
    { x: bp.halfWidth * 0.94, z: bp.frontAxleZ },
    { x: -bp.halfWidth * 0.96, z: bp.rearAxleZ },
    { x: bp.halfWidth * 0.96, z: bp.rearAxleZ },
  ];

  wheelCoords.forEach((wc) => {
    const well = new THREE.Mesh(wellGeo, darkRecessMat);
    well.position.set(wc.x * 0.87, bp.wheelRadius + 0.02, wc.z);
    bodyGroup.add(well);

    const lip = new THREE.Mesh(archLipGeo, paintMaterial);
    lip.position.set(wc.x + Math.sign(wc.x) * 0.055, bp.wheelRadius + 0.02, wc.z);
    bodyGroup.add(lip);
  });

  // 4. Sculpted Honeycomb Mesh Front Grille & Side Aero Intakes
  const grilleShape = new THREE.Shape();
  grilleShape.moveTo(-0.56, -0.12);
  grilleShape.lineTo(0.56, -0.12);
  grilleShape.quadraticCurveTo(0.7, -0.04, 0.66, 0.04);
  grilleShape.lineTo(0.46, 0.16);
  grilleShape.lineTo(-0.46, 0.16);
  grilleShape.lineTo(-0.66, 0.04);
  grilleShape.quadraticCurveTo(-0.7, -0.04, -0.56, -0.12);

  const grilleGeo = trackGeo(
    new THREE.ExtrudeGeometry(grilleShape, {
      steps: 1,
      depth: 0.12,
      bevelEnabled: true,
      bevelThickness: 0.024,
      bevelSize: 0.024,
      bevelSegments: 3,
    }),
  );
  const grilleMesh = new THREE.Mesh(grilleGeo, grilleMaterial);
  grilleMesh.position.set(0, bp.rideHeight + 0.17, bp.frontZ - 0.055);
  bodyGroup.add(grilleMesh);

  if (spec.brand === 'Audi') {
    const ringGeo = trackGeo(new THREE.TorusGeometry(0.032, 0.008, 8, 18));
    for (const rx of [-0.075, -0.025, 0.025, 0.075]) {
      const rMesh = new THREE.Mesh(ringGeo, chromeMaterial);
      rMesh.position.set(rx, bp.rideHeight + 0.24, bp.frontZ - 0.078);
      bodyGroup.add(rMesh);
    }
  } else {
    const emblem = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.036, 0.036, 0.016, 16)),
      chromeMaterial,
    );
    emblem.rotation.x = Math.PI / 2;
    emblem.position.set(0, bp.rideHeight + 0.34, bp.frontZ - 0.068);
    bodyGroup.add(emblem);
  }

  // Sculpted Bumper Cheek Aero Ducts & Hood Louver Vents
  const cheekIntakeGeo = trackGeo(new THREE.BoxGeometry(0.26, 0.13, 0.1));
  const hoodLouverGeo = trackGeo(new THREE.BoxGeometry(0.22, 0.024, 0.34));
  for (const side of [-1, 1]) {
    const cheek = new THREE.Mesh(cheekIntakeGeo, grilleMaterial);
    cheek.position.set(side * (bp.halfWidth * 0.68), bp.rideHeight + 0.16, bp.frontZ + 0.08);
    cheek.rotation.y = -side * 0.24;
    bodyGroup.add(cheek);

    if (spec.bodyStyle === 'hyper' || spec.bodyStyle === 'super' || spec.bodyStyle === 'gt' || spec.bodyStyle === 'muscle') {
      const louver = new THREE.Mesh(hoodLouverGeo, carbonMaterial);
      louver.position.set(side * 0.34, bp.hoodPeakY - 0.02, bp.frontZ + 0.84);
      louver.rotation.x = 0.08;
      bodyGroup.add(louver);
    }
  }

  // Beveled Carbon Front Splitter with Side Aero Canards
  const splitShape = new THREE.Shape();
  splitShape.moveTo(-bp.halfWidth * 0.98, 0);
  splitShape.lineTo(bp.halfWidth * 0.98, 0);
  splitShape.lineTo(bp.halfWidth * 0.9, -0.34);
  splitShape.quadraticCurveTo(0, -0.44, -bp.halfWidth * 0.9, -0.34);
  splitShape.closePath();
  const splitterGeo = trackGeo(
    new THREE.ExtrudeGeometry(splitShape, {
      steps: 1,
      depth: 0.035,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 2,
    }),
  );
  splitterGeo.rotateX(Math.PI / 2);
  const splitter = new THREE.Mesh(splitterGeo, carbonMaterial);
  splitter.position.set(0, bp.rideHeight + 0.015, bp.frontZ + 0.28);
  bodyGroup.add(splitter);

  // Sculpted Side Skirts & Mid-Engine Sideblades
  const skirtShape = new THREE.Shape();
  skirtShape.moveTo(-0.04, 0);
  skirtShape.lineTo(0.06, 0);
  skirtShape.lineTo(0.04, 0.075);
  skirtShape.lineTo(-0.04, 0.075);
  skirtShape.closePath();
  const skirtGeo = trackGeo(
    new THREE.ExtrudeGeometry(skirtShape, { steps: 1, depth: 2.1, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 2 }),
  );
  skirtGeo.translate(0, 0, -1.05);
  for (const side of [-1, 1]) {
    const sk = new THREE.Mesh(
      skirtGeo,
      spec.livery === 'side_accent' ? accentMaterial : carbonMaterial,
    );
    sk.position.set(side * (bp.halfWidth * 0.96), bp.rideHeight + 0.02, 0);
    bodyGroup.add(sk);
  }

  if (bp.sideblade) {
    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(-0.34, -0.22);
    bladeShape.lineTo(0.32, -0.18);
    bladeShape.quadraticCurveTo(0.4, 0.06, 0.26, 0.24);
    bladeShape.lineTo(-0.24, 0.2);
    bladeShape.closePath();
    const bladeGeo = trackGeo(
      new THREE.ExtrudeGeometry(bladeShape, { steps: 1, depth: 0.05, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 2 }),
    );
    bladeGeo.rotateY(Math.PI / 2);
    for (const side of [-1, 1]) {
      const sb = new THREE.Mesh(bladeGeo, carbonMaterial);
      sb.position.set(side * (bp.halfWidth * 0.97), bp.rideHeight + 0.38, 0.65);
      bodyGroup.add(sb);
    }
  }

  // Sculpted Rear Diffuser + Curved Aero Strakes
  const diffuser = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(bp.halfWidth * 1.54, 0.18, 0.28)),
    carbonMaterial,
  );
  diffuser.position.set(0, bp.rideHeight + 0.09, bp.rearZ - 0.02);
  bodyGroup.add(diffuser);

  const finShape = new THREE.Shape();
  finShape.moveTo(-0.14, 0);
  finShape.lineTo(0.16, 0);
  finShape.lineTo(0.1, 0.2);
  finShape.lineTo(-0.12, 0.16);
  finShape.closePath();
  const finGeo = trackGeo(
    new THREE.ExtrudeGeometry(finShape, { steps: 1, depth: 0.026, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.005, bevelSegments: 2 }),
  );
  finGeo.rotateY(Math.PI / 2);
  for (const fx of [-0.52, -0.26, 0, 0.26, 0.52]) {
    const fin = new THREE.Mesh(finGeo, carbonMaterial);
    fin.position.set(fx, bp.rideHeight + 0.02, bp.rearZ + 0.02);
    bodyGroup.add(fin);
  }

  // 5. Multi-Element Matrix LED Headlights + Projector Optics + Clear Acrylic Outer Lens
  const headHousShape = new THREE.Shape();
  headHousShape.moveTo(-0.22, -0.04);
  headHousShape.lineTo(0.2, -0.05);
  headHousShape.quadraticCurveTo(0.25, 0.01, 0.16, 0.06);
  headHousShape.lineTo(-0.18, 0.045);
  headHousShape.closePath();
  const headHousGeo = trackGeo(
    new THREE.ExtrudeGeometry(headHousShape, { steps: 1, depth: 0.12, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 2 }),
  );
  const lensGeo = trackGeo(
    new THREE.ExtrudeGeometry(headHousShape, { steps: 1, depth: 0.03, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.012, bevelSegments: 2 }),
  );
  const projectorGeo = trackGeo(new THREE.SphereGeometry(0.028, 12, 10));
  const drlCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.17, -0.02, -0.01),
    new THREE.Vector3(0, -0.035, -0.015),
    new THREE.Vector3(0.18, 0.01, -0.005),
  ]);
  const drlTubeGeo = trackGeo(new THREE.TubeGeometry(drlCurve, 10, 0.01, 6, false));

  for (const side of [-1, 1]) {
    const hGroup = new THREE.Group();
    hGroup.position.set(side * 0.64, bp.rideHeight + 0.34, bp.frontZ + 0.18);
    hGroup.rotation.y = -side * 0.28;
    hGroup.rotation.x = 0.14;

    const housing = new THREE.Mesh(headHousGeo, darkRecessMat);
    housing.position.z = -0.06;
    const outerLens = new THREE.Mesh(lensGeo, clearLensMaterial);
    outerLens.position.z = -0.085;
    hGroup.add(housing, outerLens);

    for (const px of [-0.08, 0.07]) {
      const proj = new THREE.Mesh(projectorGeo, headlightMaterial);
      proj.position.set(px, 0.008, -0.055);
      hGroup.add(proj);
    }

    const drl = new THREE.Mesh(drlTubeGeo, headlightMaterial);
    drl.position.z = -0.055;
    if (side > 0) drl.scale.x = -1;
    hGroup.add(drl);

    const frontSignal = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.11, 0.02, 0.025)),
      side < 0 ? turnLeftMaterial : turnRightMaterial,
    );
    frontSignal.position.set(side * 0.12, -0.028, -0.058);
    hGroup.add(frontSignal);

    bodyGroup.add(hGroup);
  }

  // 6. Sculpted 3D OLED Running Blade + Dedicated Brake Pods + CHMSL + Amber Turn Signals + Reverse Lights
  const rearVent = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(bp.halfWidth * 1.68, 0.16, 0.1)),
    darkRecessMat,
  );
  rearVent.position.set(0, bp.rideHeight + 0.38, bp.rearZ - 0.01);
  bodyGroup.add(rearVent);

  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-bp.halfWidth * 0.84, bp.rideHeight + 0.44, bp.rearZ - 0.02),
    new THREE.Vector3(-bp.halfWidth * 0.45, bp.rideHeight + 0.45, bp.rearZ + 0.04),
    new THREE.Vector3(0, bp.rideHeight + 0.44, bp.rearZ + 0.05),
    new THREE.Vector3(bp.halfWidth * 0.45, bp.rideHeight + 0.45, bp.rearZ + 0.04),
    new THREE.Vector3(bp.halfWidth * 0.84, bp.rideHeight + 0.44, bp.rearZ - 0.02),
  ]);
  const tailBlade = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(tailCurve, 20, 0.022, 8, false)),
    tailRunningMaterial,
  );
  bodyGroup.add(tailBlade);

  const brakePodGeo = trackGeo(new THREE.BoxGeometry(0.24, 0.052, 0.04));
  const rearSignalGeo = trackGeo(new THREE.BoxGeometry(0.16, 0.026, 0.04));
  const reversePodGeo = trackGeo(new THREE.BoxGeometry(0.12, 0.028, 0.036));
  for (const side of [-1, 1]) {
    const bPod = new THREE.Mesh(brakePodGeo, brakeMaterial);
    bPod.position.set(side * (bp.halfWidth * 0.58), bp.rideHeight + 0.39, bp.rearZ + 0.032);
    const sigPod = new THREE.Mesh(rearSignalGeo, side < 0 ? turnLeftMaterial : turnRightMaterial);
    sigPod.position.set(side * (bp.halfWidth * 0.72), bp.rideHeight + 0.35, bp.rearZ + 0.022);
    const revPod = new THREE.Mesh(reversePodGeo, reverseMaterial);
    revPod.position.set(side * 0.34, bp.rideHeight + 0.27, bp.rearZ + 0.038);
    bodyGroup.add(bPod, sigPod, revPod);
  }
  const chmsl = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.36, 0.022, 0.032)),
    brakeMaterial,
  );
  chmsl.position.set(0, bp.roofY - 0.03, bp.rearGlassEndZ - 0.14);
  bodyGroup.add(chmsl);

  // Rear FORZA License Plate
  const plateCanvas = document.createElement('canvas');
  plateCanvas.width = 256;
  plateCanvas.height = 64;
  const pCtx = plateCanvas.getContext('2d');
  if (pCtx) {
    pCtx.fillStyle = '#0b0e14';
    pCtx.fillRect(0, 0, 256, 64);
    pCtx.fillStyle = '#dc2626';
    pCtx.fillRect(0, 0, 32, 64);
    pCtx.strokeStyle = '#cbd5e1';
    pCtx.lineWidth = 3;
    pCtx.strokeRect(2, 2, 252, 60);
    pCtx.fillStyle = '#f8fafc';
    pCtx.font = 'bold 34px sans-serif';
    pCtx.textAlign = 'center';
    pCtx.textBaseline = 'middle';
    pCtx.fillText('FORZA', 144, 34);
  }
  const plateTex = new THREE.CanvasTexture(plateCanvas);
  plateTex.colorSpace = THREE.SRGBColorSpace;
  extraTextures.push(plateTex);
  const plateMat = trackMat(new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.38, metalness: 0.25 }));
  const plateMesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.12, 0.03)), plateMat);
  plateMesh.position.set(0, bp.rideHeight + 0.26, bp.rearZ + 0.04);
  bodyGroup.add(plateMesh);

  // Sculpted Aerodynamic Teardrop Side Mirrors + Mirror Glass
  const mirPodGeo = trackGeo(new THREE.CapsuleGeometry(0.044, 0.14, 6, 12));
  mirPodGeo.rotateZ(Math.PI / 2);
  const mirStalkGeo = trackGeo(new THREE.CylinderGeometry(0.014, 0.022, 0.1, 8));
  const mirFaceGeo = trackGeo(new THREE.CircleGeometry(0.04, 14));
  for (const side of [-1, 1]) {
    const mirPod = new THREE.Mesh(mirPodGeo, carbonMaterial);
    mirPod.position.set(side * (bp.halfWidth * 1.03), bp.beltY + 0.065, -0.56);
    mirPod.rotation.y = side * 0.22;
    const stalk = new THREE.Mesh(mirStalkGeo, darkRecessMat);
    stalk.position.set(side * (bp.halfWidth * 0.96), bp.beltY + 0.03, -0.56);
    stalk.rotation.z = -side * 0.55;
    const mirFace = new THREE.Mesh(mirFaceGeo, mirrorGlassMat);
    mirFace.scale.x = 1.75;
    mirFace.position.set(side * (bp.halfWidth * 1.03), bp.beltY + 0.065, -0.515);
    bodyGroup.add(mirPod, stalk, mirFace);
  }

  // 7. Airfoil Profile Rear Wings + Curved Swan-Neck Pylons
  if (spec.wingStyle === 'gt' || spec.wingStyle === 'swan' || spec.wingStyle === 'rally_wing') {
    const pylonH = spec.wingStyle === 'swan' ? 0.42 : 0.32;
    const pylonShape = new THREE.Shape();
    pylonShape.moveTo(-0.1, 0);
    pylonShape.lineTo(0.1, 0);
    pylonShape.quadraticCurveTo(0.16, pylonH * 0.65, 0.06, pylonH);
    pylonShape.lineTo(-0.08, pylonH);
    pylonShape.closePath();
    const pylonGeo = trackGeo(
      new THREE.ExtrudeGeometry(pylonShape, { steps: 1, depth: 0.034, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.005, bevelSegments: 2 }),
    );
    pylonGeo.translate(0, 0, -0.017);
    pylonGeo.rotateY(Math.PI / 2);

    for (const px of [-0.54, 0.54]) {
      const p = new THREE.Mesh(pylonGeo, carbonMaterial);
      p.position.set(px, bp.beltY - 0.02, bp.rearZ - 0.22);
      bodyGroup.add(p);
    }
    const bladeY = bp.beltY + pylonH - 0.02;
    const blade = new THREE.Mesh(
      trackGeo(createAirfoilWingGeometry(bp.halfWidth * 1.88, 0.34, 0.042)),
      carbonMaterial,
    );
    blade.position.set(0, bladeY, bp.rearZ - 0.16);
    blade.rotation.x = 0.12;
    blade.castShadow = true;

    const epShape = new THREE.Shape();
    epShape.moveTo(-0.22, -0.1);
    epShape.lineTo(0.22, -0.06);
    epShape.lineTo(0.16, 0.12);
    epShape.lineTo(-0.18, 0.08);
    epShape.closePath();
    const epGeo = trackGeo(
      new THREE.ExtrudeGeometry(epShape, { steps: 1, depth: 0.03, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.005, bevelSegments: 2 }),
    );
    epGeo.rotateY(Math.PI / 2);
    for (const side of [-1, 1]) {
      const ep = new THREE.Mesh(epGeo, paintMaterial);
      ep.position.set(side * (bp.halfWidth * 0.95), bladeY, bp.rearZ - 0.16);
      bodyGroup.add(ep);
    }
    bodyGroup.add(blade);
  } else if (spec.wingStyle === 'twin') {
    const pylonGeo = trackGeo(new THREE.BoxGeometry(0.04, 0.38, 0.18));
    for (const px of [-0.6, 0.6]) {
      const p = new THREE.Mesh(pylonGeo, accentMaterial);
      p.position.set(px, bp.beltY + 0.14, bp.rearZ - 0.2);
      bodyGroup.add(p);
    }
    const b1 = new THREE.Mesh(trackGeo(createAirfoilWingGeometry(bp.halfWidth * 1.9, 0.3, 0.038)), carbonMaterial);
    b1.position.set(0, bp.beltY + 0.32, bp.rearZ - 0.14);
    b1.rotation.x = 0.15;
    const b2 = new THREE.Mesh(trackGeo(createAirfoilWingGeometry(bp.halfWidth * 1.8, 0.18, 0.03)), accentMaterial);
    b2.position.set(0, bp.beltY + 0.42, bp.rearZ - 0.06);
    b2.rotation.x = 0.22;
    bodyGroup.add(b1, b2);
  } else if (spec.wingStyle === 'ducktail') {
    const duck = new THREE.Mesh(
      trackGeo(createAirfoilWingGeometry(bp.halfWidth * 1.72, 0.22, 0.065)),
      carbonMaterial,
    );
    duck.position.set(0, bp.beltY + 0.04, bp.rearZ - 0.14);
    duck.rotation.x = -0.34;
    bodyGroup.add(duck);
  }

  // Rally / SUV Light Bar
  if (bp.rallyLights) {
    const podBar = new THREE.Mesh(
      trackGeo(new THREE.CapsuleGeometry(0.055, 0.85, 6, 12)),
      carbonMaterial,
    );
    podBar.rotation.z = Math.PI / 2;
    podBar.position.set(0, bp.isSuv ? bp.roofY + 0.06 : bp.hoodPeakY + 0.02, bp.isSuv ? -0.45 : -1.32);
    bodyGroup.add(podBar);
    const lampGeo = trackGeo(new THREE.CylinderGeometry(0.068, 0.068, 0.08, 16));
    lampGeo.rotateX(Math.PI / 2);
    for (const lx of [-0.32, -0.11, 0.11, 0.32]) {
      const lamp = new THREE.Mesh(lampGeo, headlightMaterial);
      lamp.position.set(lx, bp.isSuv ? bp.roofY + 0.06 : bp.hoodPeakY + 0.02, bp.isSuv ? -0.54 : -1.41);
      bodyGroup.add(lamp);
    }
  }

  // 8. Exhausts with Dark Inner Bores + Nitro Flame Cones
  if (!spec.isElectric) {
    const pipeGeo = trackGeo(new THREE.CylinderGeometry(0.068, 0.075, 0.24, 16));
    pipeGeo.rotateX(Math.PI / 2);
    const boreGeo = trackGeo(new THREE.CylinderGeometry(0.048, 0.048, 0.25, 14));
    boreGeo.rotateX(Math.PI / 2);
    const exhaustOffsets = bp.quadExhaust ? [-0.56, -0.38, 0.38, 0.56] : [-0.46, 0.46];
    exhaustOffsets.forEach((ex) => {
      const pipe = new THREE.Mesh(pipeGeo, chromeMaterial);
      pipe.position.set(ex, bp.rideHeight + 0.11, bp.rearZ + 0.06);
      const bore = new THREE.Mesh(boreGeo, darkRecessMat);
      bore.position.set(ex, bp.rideHeight + 0.11, bp.rearZ + 0.065);
      bodyGroup.add(pipe, bore);
    });
  }

  const flameGeo = trackGeo(new THREE.ConeGeometry(0.11, 0.78, 12));
  flameGeo.rotateX(Math.PI / 2);
  flameGeo.translate(0, 0, 0.39);
  const flameL = new THREE.Mesh(flameGeo, flameMaterial);
  flameL.position.set(-0.46, bp.rideHeight + 0.11, bp.rearZ + 0.14);
  flameL.visible = false;
  const flameR = new THREE.Mesh(flameGeo, flameMaterial);
  flameR.position.set(0.46, bp.rideHeight + 0.11, bp.rearZ + 0.14);
  flameR.visible = false;
  bodyGroup.add(flameL, flameR);

  // 9. Grooved Tire + Beveled Forged Multi-Spoke Rim + Lug Nuts + Drilled Rotor + Curved Brembo Caliper
  const wR = bp.wheelRadius;
  const tireWidthHalf = bp.isSuv ? 0.175 : 0.15;
  const tirePts = [
    new THREE.Vector2(wR * 0.65, -tireWidthHalf),
    new THREE.Vector2(wR * 0.94, -tireWidthHalf),
    new THREE.Vector2(wR, -tireWidthHalf * 0.76),
    new THREE.Vector2(wR, tireWidthHalf * 0.76),
    new THREE.Vector2(wR * 0.94, tireWidthHalf),
    new THREE.Vector2(wR * 0.65, tireWidthHalf),
  ];
  const tireGeo = trackGeo(new THREE.LatheGeometry(tirePts, 36));
  tireGeo.rotateZ(Math.PI / 2);

  const rimLipGeo = trackGeo(new THREE.TorusGeometry(wR * 0.65, 0.019, 12, 32));
  rimLipGeo.rotateY(Math.PI / 2);
  const rimBarrelGeo = trackGeo(new THREE.CylinderGeometry(wR * 0.65, wR * 0.65, tireWidthHalf * 1.82, 28));
  rimBarrelGeo.rotateZ(Math.PI / 2);
  const rotorGeo = trackGeo(new THREE.CylinderGeometry(wR * 0.54, wR * 0.54, 0.045, 28));
  rotorGeo.rotateZ(Math.PI / 2);
  const hubGeo = trackGeo(new THREE.CylinderGeometry(0.072, 0.072, tireWidthHalf * 1.98, 16));
  hubGeo.rotateZ(Math.PI / 2);
  const lugGeo = trackGeo(new THREE.CylinderGeometry(0.013, 0.013, 0.04, 6));
  lugGeo.rotateZ(Math.PI / 2);
  const spokeGeo = trackGeo(createSculptedSpokeGeometry(wR * 0.65, spec.rimStyle));
  const caliperGeo = trackGeo(createCaliperArcGeometry(wR * 0.44));

  const createWheelAssembly = (sideSign: number): THREE.Group => {
    const wg = new THREE.Group();
    const tire = new THREE.Mesh(tireGeo, rubberMaterial);
    tire.castShadow = true;

    const barrel = new THREE.Mesh(rimBarrelGeo, darkRecessMat);
    const outerLip = new THREE.Mesh(rimLipGeo, rimFinishMat);
    outerLip.position.x = sideSign * (tireWidthHalf * 0.92);

    const rotor = new THREE.Mesh(rotorGeo, rotorMaterial);
    rotor.position.x = -sideSign * 0.025;
    const hub = new THREE.Mesh(hubGeo, accentMaterial);
    wg.add(tire, barrel, outerLip, rotor, hub);

    for (let l = 0; l < 5; l++) {
      const ang = (l / 5) * Math.PI * 2;
      const lug = new THREE.Mesh(lugGeo, chromeMaterial);
      lug.position.set(sideSign * (tireWidthHalf * 0.92), Math.cos(ang) * 0.052, Math.sin(ang) * 0.052);
      wg.add(lug);
    }

    const spokeCount = spec.rimStyle === 'mesh' ? 7 : spec.rimStyle === 'aero' ? 5 : 5;
    for (let s = 0; s < spokeCount; s++) {
      const sp = new THREE.Mesh(spokeGeo, rimFinishMat);
      sp.position.x = sideSign * (tireWidthHalf * 0.72);
      sp.rotation.x = (s / spokeCount) * Math.PI * 2;
      wg.add(sp);
    }

    return wg;
  };

  const frontLeftPivot = new THREE.Group();
  frontLeftPivot.position.set(-bp.halfWidth * 0.93, wR, bp.frontAxleZ);
  const wFL = createWheelAssembly(-1);
  const calFL = new THREE.Mesh(caliperGeo, caliperMaterial);
  calFL.position.set(0.035, 0, 0);
  calFL.rotation.x = Math.PI * 0.82;
  frontLeftPivot.add(wFL, calFL);

  const frontRightPivot = new THREE.Group();
  frontRightPivot.position.set(bp.halfWidth * 0.93, wR, bp.frontAxleZ);
  const wFR = createWheelAssembly(1);
  const calFR = new THREE.Mesh(caliperGeo, caliperMaterial);
  calFR.position.set(-0.035, 0, 0);
  calFR.rotation.x = Math.PI * 0.82;
  frontRightPivot.add(wFR, calFR);

  const wRL = createWheelAssembly(-1);
  wRL.position.set(-bp.halfWidth * 0.95, wR, bp.rearAxleZ);
  const calRL = new THREE.Mesh(caliperGeo, caliperMaterial);
  calRL.position.set(-bp.halfWidth * 0.95 + 0.035, wR, bp.rearAxleZ);
  calRL.rotation.x = Math.PI * 0.82;

  const wRR = createWheelAssembly(1);
  wRR.position.set(bp.halfWidth * 0.95, wR, bp.rearAxleZ);
  const calRR = new THREE.Mesh(caliperGeo, caliperMaterial);
  calRR.position.set(bp.halfWidth * 0.95 - 0.035, wR, bp.rearAxleZ);
  calRR.rotation.x = Math.PI * 0.82;

  root.add(frontLeftPivot, frontRightPivot, wRL, wRR, calRL, calRR);

  // 10. Grounded Radial Contact Shadow
  const shadowPlaneGeo = trackGeo(new THREE.PlaneGeometry(bp.halfWidth * 3.35, 5.65));
  shadowPlaneGeo.rotateX(-Math.PI / 2);
  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: contactShadowTextureFromSet(textures),
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
    }),
  );
  const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowMat);
  shadowPlane.position.set(0, 0.03, 0);
  root.add(shadowPlane);

  // 11. Forward Ground Headlight Illumination Pool
  const headlightPoolGeo = trackGeo(new THREE.PlaneGeometry(7.2, 14.5));
  headlightPoolGeo.rotateX(-Math.PI / 2);
  const headlightPoolMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: textures.lightPoolTex,
      color: 0xfff3d1,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -3,
    }),
  );
  const headlightPoolMesh = new THREE.Mesh(headlightPoolGeo, headlightPoolMat);
  headlightPoolMesh.position.set(0, 0.065, bp.frontZ - 6.8);
  root.add(headlightPoolMesh);

  return {
    root,
    bodyGroup,
    frontLeftPivot,
    frontRightPivot,
    steeringWheelPivot,
    wheels: [wFL, wFR, wRL, wRR],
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
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      extraTextures.forEach((t) => t.dispose());
    },
  };
}

function contactShadowTextureFromSet(textures: ProceduralTextureSet): THREE.Texture {
  return textures.contactShadow;
}

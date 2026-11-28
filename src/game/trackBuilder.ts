import * as THREE from 'three';
import { BiomeName } from './types';
import { ProceduralTextureSet } from './textures';

export interface TrackSample {
  t: number;
  position: THREE.Vector3;
  tangent: THREE.Vector3;
  right: THREE.Vector3;
  distanceAlong: number;
}

export interface SpeedTrapDef {
  id: string;
  name: string;
  position: THREE.Vector3;
  yaw: number;
  radius: number;
}

export interface RampDef {
  position: THREE.Vector3;
  forward: THREE.Vector3;
  halfWidth: number;
  length: number;
  height: number;
}

export interface WorldPoi {
  id: string;
  kind: 'garage' | 'fuel' | 'secret' | 'sprint' | 'drag';
  label: string;
  position: THREE.Vector3;
  radius: number;
  mesh?: THREE.Object3D;
}

export interface TrafficSignalNode {
  x: number;
  z: number;
  nsRedMat: THREE.MeshStandardMaterial;
  nsGreenMat: THREE.MeshStandardMaterial;
  ewRedMat: THREE.MeshStandardMaterial;
  ewGreenMat: THREE.MeshStandardMaterial;
}

export interface TrackData {
  group: THREE.Group;
  detailPropsGroup: THREE.Group;
  curve: THREE.CatmullRomCurve3;
  samples: TrackSample[];
  sprintWaypoints: THREE.Vector3[];
  offroadWaypoints: THREE.Vector3[];
  mountainWaypoints: THREE.Vector3[];
  dragStart: THREE.Vector3;
  dragFinish: THREE.Vector3;
  totalLength: number;
  roadHalfWidth: number;
  startLights: THREE.MeshStandardMaterial[];
  roadMaterial: THREE.MeshStandardMaterial;
  cityRoadMaterial: THREE.MeshStandardMaterial;
  dirtRoadMaterial: THREE.MeshStandardMaterial;
  puddleGroup: THREE.Group;
  cityWindowMaterial: THREE.MeshStandardMaterial;
  lampBulbMaterial: THREE.MeshStandardMaterial;
  lampPoolMaterial: THREE.MeshBasicMaterial;
  windTimeUniform: { value: number };
  waterTimeUniform: { value: number };
  snowCoverUniform: { value: number };
  trafficSignals: TrafficSignalNode[];
  pois: WorldPoi[];
  minimapPoints: { x: number; z: number }[];
  cityRoads: { x1: number; z1: number; x2: number; z2: number }[];
  speedTraps: SpeedTrapDef[];
  ramps: RampDef[];
  getBiomeAt: (x: number, z: number) => BiomeName;
  getSurfaceAt: (x: number, z: number, hintIdx?: number) => {
    height: number;
    onRoad: boolean;
    sampleIndex: number;
    lateralOffset: number;
  };
  findClosestSampleIndex: (x: number, z: number, hintIdx?: number) => {
    index: number;
    distSq: number;
    lateralOffset: number;
  };
  dispose: () => void;
}

function createDisplacedFoliageGeo(radius: number, detail = 1, seed = 1): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(radius, detail);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const n =
      1 +
      0.22 * Math.sin(x * 2.1 + seed) * Math.cos(z * 1.9 - seed) +
      0.14 * Math.sin(y * 3.4 + x * 1.7);
    pos.setXYZ(i, x * n, y * n * 0.85, z * n);
  }
  geo.computeVertexNormals();
  return geo;
}

function createJaggedRockGeo(radius: number): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(radius, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const n = 0.72 + 0.36 * Math.abs(Math.sin(x * 1.3 + z * 0.9)) + 0.18 * Math.cos(y * 2.2);
    pos.setXYZ(i, x * n, y * (0.65 + 0.25 * n), z * n);
  }
  geo.computeVertexNormals();
  return geo;
}

function createPalmFrondGeo(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(0.45, 0.22, 1.4, 0.12);
  shape.quadraticCurveTo(2.4, 0.04, 3.1, -0.35);
  shape.quadraticCurveTo(2.1, -0.18, 1.2, -0.1);
  shape.quadraticCurveTo(0.45, -0.04, 0, 0);
  const geo = new THREE.ExtrudeGeometry(shape, {
    steps: 1,
    depth: 0.32,
    bevelEnabled: false,
  });
  geo.translate(0, 0, -0.16);
  geo.rotateX(Math.PI * 0.04);
  return geo;
}

export function buildHorizonCircuit(textures: ProceduralTextureSet): TrackData {
  const group = new THREE.Group();
  const detailPropsGroup = new THREE.Group();
  group.add(detailPropsGroup);
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const windTimeUniform = { value: 0 };
  const waterTimeUniform = { value: 0 };
  const snowCoverUniform = { value: 0 };

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const applyEnvShader = (
    mat: THREE.MeshStandardMaterial,
    opts: { windAmp?: number; windBaseY?: number; snowStrength?: number },
  ) => {
    const wAmp = opts.windAmp ?? 0;
    const wBase = opts.windBaseY ?? 1.0;
    const sStr = opts.snowStrength ?? 0;
    mat.customProgramCacheKey = () => `env_${wAmp}_${wBase}_${sStr}`;
    mat.onBeforeCompile = (shader) => {
      if (wAmp > 0) shader.uniforms.uWindTime = windTimeUniform;
      if (sStr > 0) shader.uniforms.uSnowCover = snowCoverUniform;

      let vCommon = '#include <common>\n';
      if (wAmp > 0) vCommon += 'uniform float uWindTime;\n';
      if (sStr > 0) vCommon += 'varying vec3 vWorldNormalSnow;\n';
      shader.vertexShader = shader.vertexShader.replace('#include <common>', vCommon);

      if (wAmp > 0) {
        shader.vertexShader = shader.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          float wFactor = max(0.0, position.y - ${wBase.toFixed(2)});
          vec3 wOrigin = vec3(0.0);
          #ifdef USE_INSTANCING
            wOrigin = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
          #endif
          float phase = wOrigin.x * 0.13 + wOrigin.z * 0.17 + uWindTime * 1.85;
          transformed.x += sin(phase) * ${wAmp.toFixed(3)} * wFactor;
          transformed.z += cos(phase * 0.83) * ${(wAmp * 0.72).toFixed(3)} * wFactor;`,
        );
      }

      if (sStr > 0) {
        shader.vertexShader = shader.vertexShader.replace(
          '#include <worldpos_vertex>',
          `#include <worldpos_vertex>
          vec3 snowN = normal;
          #ifdef USE_INSTANCING
            snowN = mat3(instanceMatrix) * snowN;
          #endif
          vWorldNormalSnow = normalize(mat3(modelMatrix) * snowN);`,
        );
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', '#include <common>\nuniform float uSnowCover;\nvarying vec3 vWorldNormalSnow;')
          .replace(
            '#include <color_fragment>',
            `#include <color_fragment>
            float snowMask = smoothstep(0.26, 0.76, vWorldNormalSnow.y) * uSnowCover * ${sStr.toFixed(2)};
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.88, 0.92, 0.96), snowMask);`,
          );
      }
    };
  };

  // Grand Horizon Circuit passing through Festival -> Mountain Pass -> Coastal Highway -> Desert Edge
  const controlPoints = [
    new THREE.Vector3(0, 0.1, 0),
    new THREE.Vector3(0, 0.5, -185),
    new THREE.Vector3(45, 5.2, -335),
    new THREE.Vector3(185, 13.5, -415),
    new THREE.Vector3(335, 8.2, -330),
    new THREE.Vector3(415, 2.4, -175),
    new THREE.Vector3(345, 1.4, -30),
    new THREE.Vector3(425, 2.2, 135),
    new THREE.Vector3(350, 3.8, 305),
    new THREE.Vector3(195, 2.5, 365),
    new THREE.Vector3(65, 1.1, 260),
    new THREE.Vector3(4, 0.2, 135),
  ];

  const curve = new THREE.CatmullRomCurve3(controlPoints, true, 'catmullrom', 0.45);
  const totalLength = curve.getLength();
  const SAMPLE_COUNT = 720;
  const roadHalfWidth = 9.5;
  const curbWidth = 1.05;

  const samples: TrackSample[] = [];
  const upVec = new THREE.Vector3(0, 1, 0);

  for (let i = 0; i < SAMPLE_COUNT; i++) {
    const t = i / SAMPLE_COUNT;
    const position = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t).normalize();
    const right = new THREE.Vector3().crossVectors(tangent, upVec).normalize();
    samples.push({
      t,
      position,
      tangent,
      right,
      distanceAlong: t * totalLength,
    });
  }

  const minimapPoints: { x: number; z: number }[] = [];
  for (let i = 0; i < SAMPLE_COUNT; i += 12) {
    minimapPoints.push({ x: samples[i].position.x, z: samples[i].position.z });
  }

  // 1. Main Circuit Road Ribbon & Curbs (calibrated PBR roughness & envMapIntensity so sun never washes it out)
  const roadPositions: number[] = [];
  const roadNormals: number[] = [];
  const roadUvs: number[] = [];
  const roadIndices: number[] = [];

  const curbPositions: number[] = [];
  const curbNormals: number[] = [];
  const curbUvs: number[] = [];
  const curbIndices: number[] = [];

  for (let i = 0; i <= SAMPLE_COUNT; i++) {
    const s = samples[i % SAMPLE_COUNT];
    const vCoord = (i / SAMPLE_COUNT) * (totalLength / 18);

    const leftEdge = s.position.clone().addScaledVector(s.right, -roadHalfWidth);
    const rightEdge = s.position.clone().addScaledVector(s.right, roadHalfWidth);

    roadPositions.push(leftEdge.x, leftEdge.y + 0.05, leftEdge.z);
    roadPositions.push(rightEdge.x, rightEdge.y + 0.05, rightEdge.z);
    roadNormals.push(0, 1, 0, 0, 1, 0);
    roadUvs.push(0, vCoord, 1, vCoord);

    const lOut = s.position.clone().addScaledVector(s.right, -(roadHalfWidth + curbWidth));
    const rOut = s.position.clone().addScaledVector(s.right, roadHalfWidth + curbWidth);

    curbPositions.push(lOut.x, lOut.y + 0.06, lOut.z);
    curbPositions.push(leftEdge.x, leftEdge.y + 0.055, leftEdge.z);
    curbPositions.push(rightEdge.x, rightEdge.y + 0.055, rightEdge.z);
    curbPositions.push(rOut.x, rOut.y + 0.06, rOut.z);
    curbNormals.push(0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0);

    const curbV = (i / SAMPLE_COUNT) * (totalLength / 6);
    curbUvs.push(0, curbV, 1, curbV, 0, curbV, 1, curbV);

    if (i < SAMPLE_COUNT) {
      const rIdx = i * 2;
      roadIndices.push(rIdx, rIdx + 1, rIdx + 2);
      roadIndices.push(rIdx + 1, rIdx + 3, rIdx + 2);

      const cIdx = i * 4;
      curbIndices.push(cIdx, cIdx + 1, cIdx + 4);
      curbIndices.push(cIdx + 1, cIdx + 5, cIdx + 4);
      curbIndices.push(cIdx + 2, cIdx + 3, cIdx + 6);
      curbIndices.push(cIdx + 3, cIdx + 7, cIdx + 6);
    }
  }

  const roadGeo = trackGeo(new THREE.BufferGeometry());
  roadGeo.setAttribute('position', new THREE.Float32BufferAttribute(roadPositions, 3));
  roadGeo.setAttribute('normal', new THREE.Float32BufferAttribute(roadNormals, 3));
  roadGeo.setAttribute('uv', new THREE.Float32BufferAttribute(roadUvs, 2));
  roadGeo.setIndex(roadIndices);
  roadGeo.computeVertexNormals();

  const roadMaterial = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.roadAlbedo,
      normalMap: textures.roadNormal,
      normalScale: new THREE.Vector2(0.9, 0.9),
      roughnessMap: textures.roadRoughness,
      roughness: 0.88,
      metalness: 0.06,
      envMapIntensity: 0.45,
    }),
  );
  const roadMesh = new THREE.Mesh(roadGeo, roadMaterial);
  roadMesh.receiveShadow = true;
  group.add(roadMesh);

  // Specular Rain Puddle Decals (toggled visible in rain/storm)
  const puddleGroup = new THREE.Group();
  puddleGroup.visible = false;
  const puddleMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x0a111d,
      roughness: 0.04,
      metalness: 0.32,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      transparent: true,
      opacity: 0.56,
      envMapIntensity: 1.9,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  );
  const puddleGeo = trackGeo(new THREE.CircleGeometry(3.2, 18));
  puddleGeo.rotateX(-Math.PI / 2);
  const puddleSpots: [number, number, number, number][] = [
    [0, -42, 1.3, 2.2], [-130, -25, 1.4, 2.4], [-130, 85, 1.2, 2.0],
    [-260, 12, 1.5, 2.5], [-260, -82, 1.3, 1.9], [-195, 40, 2.2, 1.3],
    [-290, 40, 2.0, 1.2], [-165, -120, 2.1, 1.3], [-225, 200, 1.8, 1.2],
    [4, 72, 1.4, 2.3],
  ];
  puddleSpots.forEach(([px, pz, sx, sz]) => {
    const pm = new THREE.Mesh(puddleGeo, puddleMat);
    pm.position.set(px, 0.095, pz);
    pm.scale.set(sx, 1, sz);
    puddleGroup.add(pm);
  });
  group.add(puddleGroup);

  const curbGeo = trackGeo(new THREE.BufferGeometry());
  curbGeo.setAttribute('position', new THREE.Float32BufferAttribute(curbPositions, 3));
  curbGeo.setAttribute('normal', new THREE.Float32BufferAttribute(curbNormals, 3));
  curbGeo.setAttribute('uv', new THREE.Float32BufferAttribute(curbUvs, 2));
  curbGeo.setIndex(curbIndices);
  curbGeo.computeVertexNormals();

  const curbMesh = new THREE.Mesh(
    curbGeo,
    trackMat(new THREE.MeshStandardMaterial({ map: textures.curbAlbedo, roughness: 0.78, envMapIntensity: 0.35 })),
  );
  curbMesh.receiveShadow = true;
  group.add(curbMesh);

  // 2. Open-World City Street Grid + Dedicated Urban Boulevard / Runway / Dirt Materials
  const cityRoadMaterial = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.cityRoadAlbedo,
      normalMap: textures.roadNormal,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: textures.roadRoughness,
      roughness: 0.84,
      metalness: 0.08,
      envMapIntensity: 0.55,
    }),
  );

  const dirtRoadMaterial = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.dirtRoadAlbedo,
      normalMap: textures.dirtRoadNormal,
      normalScale: new THREE.Vector2(1.05, 1.05),
      roughness: 0.94,
      metalness: 0.02,
      envMapIntensity: 0.25,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );

  const runwayMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.runwayAlbedo,
      normalMap: textures.roadNormal,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughness: 0.85,
      metalness: 0.06,
      envMapIntensity: 0.45,
    }),
  );

  const cityAvenues: {
    x: number;
    z: number;
    w: number;
    l: number;
    rotY: number;
    x1: number;
    z1: number;
    x2: number;
    z2: number;
    isRunway?: boolean;
  }[] = [
    { x: -195, z: -120, w: 18, l: 380, rotY: Math.PI / 2, x1: -385, z1: -120, x2: -5, z2: -120 },
    { x: -195, z: 40, w: 18, l: 380, rotY: Math.PI / 2, x1: -385, z1: 40, x2: -5, z2: 40 },
    { x: -195, z: 200, w: 18, l: 380, rotY: Math.PI / 2, x1: -385, z1: 200, x2: -5, z2: 200 },
    { x: -130, z: 40, w: 18, l: 420, rotY: 0, x1: -130, z1: -170, x2: -130, z2: 250 },
    { x: -260, z: 120, w: 18, l: 580, rotY: 0, x1: -260, z1: -170, x2: -260, z2: 410 },
    { x: -375, z: 40, w: 18, l: 420, rotY: 0, x1: -375, z1: -170, x2: -375, z2: 250 },
    { x: -420, z: 410, w: 32, l: 640, rotY: Math.PI / 2, x1: -740, z1: 410, x2: -100, z2: 410, isRunway: true },
    { x: 425, z: 35, w: 16, l: 155, rotY: Math.PI / 2, x1: 350, z1: 35, x2: 500, z2: 35 },
  ];

  const cityRoads = cityAvenues.map((a) => ({ x1: a.x1, z1: a.z1, x2: a.x2, z2: a.z2 }));
  cityAvenues.forEach((ave) => {
    const geo = trackGeo(new THREE.PlaneGeometry(ave.w, ave.l));
    geo.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(geo, ave.isRunway ? runwayMat : cityRoadMaterial);
    mesh.position.set(ave.x, 0.08, ave.z);
    mesh.rotation.y = ave.rotY;
    mesh.receiveShadow = true;
    group.add(mesh);
  });

  // Curbside Parking Bay Stripes along Downtown Boulevards
  const bayLineMat = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xcbd5e1, transparent: true, opacity: 0.72, polygonOffset: true, polygonOffsetFactor: -1 }),
  );
  const bayLineGeo = trackGeo(new THREE.PlaneGeometry(2.6, 0.16));
  bayLineGeo.rotateX(-Math.PI / 2);
  for (const bz of [-88, -62, -28, -2, 80, 104, 140, 164]) {
    for (const bx of [-121.8, -251.8]) {
      const bl = new THREE.Mesh(bayLineGeo, bayLineMat);
      bl.position.set(bx, 0.088, bz);
      detailPropsGroup.add(bl);
    }
  }

  // Zebra Crosswalks at City Intersections
  const cwMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.crosswalkAlbedo,
      transparent: true,
      roughness: 0.82,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  const cwGeo = trackGeo(new THREE.PlaneGeometry(14, 4.2));
  cwGeo.rotateX(-Math.PI / 2);
  for (const ix of [-130, -260]) {
    for (const iz of [-120, 40, 200]) {
      for (const dz of [-11.5, 11.5]) {
        const cw = new THREE.Mesh(cwGeo, cwMat);
        cw.position.set(ix, 0.09, iz + dz);
        group.add(cw);
      }
      for (const dx of [-11.5, 11.5]) {
        const cw = new THREE.Mesh(cwGeo, cwMat);
        cw.position.set(ix + dx, 0.09, iz);
        cw.rotation.y = Math.PI / 2;
        group.add(cw);
      }
    }
  }

  const isOnExtraAsphalt = (x: number, z: number): boolean => {
    if (x >= -740 && x <= -100 && Math.abs(z - 410) < 17) return true;
    if (Math.abs(x + 260) < 10 && z >= -175 && z <= 425) return true;
    if (x >= 350 && x <= 575 && Math.abs(z - 35) < 16) return true;
    if (x < -386 || x > 0 || z < -175 || z > 255) return false;
    if (Math.abs(z + 120) < 9.5 || Math.abs(z - 40) < 9.5 || Math.abs(z - 200) < 9.5) return true;
    if (Math.abs(x + 130) < 9.5 || Math.abs(x + 375) < 9.5) return true;
    return false;
  };

  // 3. Multi-Tier Architectural Skyscrapers (Podiums, Curtain Walls, Balconies, Storefronts, Rooftop HVAC & Helipads)
  const cityWindowMaterial = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.buildingFacadeAlbedo,
      normalMap: textures.buildingFacadeNormal,
      normalScale: new THREE.Vector2(0.95, 0.95),
      roughnessMap: textures.buildingFacadeRoughness,
      emissiveMap: textures.buildingFacadeEmissive,
      emissive: 0xffffff,
      emissiveIntensity: 0.12,
      roughness: 0.48,
      metalness: 0.45,
      envMapIntensity: 0.85,
    }),
  );
  const towerShellMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x263142,
      roughness: 0.62,
      metalness: 0.35,
      envMapIntensity: 0.55,
    }),
  );
  const concreteTrimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3b475a,
      roughness: 0.78,
      metalness: 0.14,
    }),
  );
  const sidewalkMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.sidewalkAlbedo,
      roughness: 0.88,
      metalness: 0.04,
      envMapIntensity: 0.35,
    }),
  );
  const neonRedMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      emissive: 0xef4444,
      emissiveIntensity: 1.25,
      roughness: 0.25,
    }),
  );
  const neonCyanMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      emissive: 0x22d3ee,
      emissiveIntensity: 1.25,
      roughness: 0.25,
    }),
  );

  const blockCenters = [
    [-68, -40], [-68, 120],
    [-195, -40], [-195, 120],
    [-318, -40], [-318, 120],
    [-195, -205], [-318, -205],
    [-195, 285], [-318, 285],
  ];

  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();

  // Sidewalks + Street Benches + Trash Bins + Glazed Ground Storefronts & Entrance Doors
  const sidewalkGeo = trackGeo(new THREE.BoxGeometry(64, 0.24, 72));
  const storefrontAwningGeo = trackGeo(new THREE.BoxGeometry(15, 0.35, 1.8));
  const shopSignGeo = trackGeo(new THREE.BoxGeometry(13.5, 1.85, 0.26));
  const shopSignMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.shopSignTex,
      emissiveMap: textures.shopSignTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.65,
      roughness: 0.28,
    }),
  );
  const doorGlassGeo = trackGeo(new THREE.BoxGeometry(3.2, 3.0, 0.28));
  const benchSeatGeo = trackGeo(new THREE.BoxGeometry(2.1, 0.12, 0.6));
  const binGeo = trackGeo(new THREE.CylinderGeometry(0.28, 0.24, 0.92, 10));
  const mailboxGeo = trackGeo(new THREE.BoxGeometry(0.55, 1.15, 0.55));
  const fenceRailGeo = trackGeo(new THREE.BoxGeometry(10, 0.08, 0.08));
  const fencePostGeo = trackGeo(new THREE.CylinderGeometry(0.05, 0.05, 0.95, 6));
  const woodMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 }));
  const binMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.4 }));
  const mailboxMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1d4ed8, metalness: 0.5, roughness: 0.35 }));
  const awningColors = [neonRedMat, neonCyanMat];

  blockCenters.forEach(([bx, bz], idx) => {
    const sw = new THREE.Mesh(sidewalkGeo, sidewalkMat);
    sw.position.set(bx, 0.08, bz);
    sw.receiveShadow = true;
    group.add(sw);

    const aw = new THREE.Mesh(storefrontAwningGeo, awningColors[idx % 2]);
    aw.position.set(bx, 3.9, bz + 35.6);
    const sSign = new THREE.Mesh(shopSignGeo, shopSignMat);
    sSign.position.set(bx, 5.1, bz + 35.5);
    const door = new THREE.Mesh(doorGlassGeo, cityWindowMaterial);
    door.position.set(bx, 1.7, bz + 34.9);
    const bench = new THREE.Mesh(benchSeatGeo, woodMat);
    bench.position.set(bx + 11, 0.62, bz + 34.4);
    const bin = new THREE.Mesh(binGeo, binMat);
    bin.position.set(bx + 13.5, 0.66, bz + 34.4);
    group.add(aw, door, bench, bin);
    detailPropsGroup.add(sSign);

    if (idx % 2 === 0) {
      const mbox = new THREE.Mesh(mailboxGeo, mailboxMat);
      mbox.position.set(bx - 12, 0.72, bz + 34.2);
      detailPropsGroup.add(mbox);
    }
    const fRail = new THREE.Mesh(fenceRailGeo, binMat);
    fRail.position.set(bx + 20, 0.95, bz + 35.2);
    detailPropsGroup.add(fRail);
    for (const fpx of [15.5, 20, 24.5]) {
      const fp = new THREE.Mesh(fencePostGeo, binMat);
      fp.position.set(bx + fpx, 0.6, bz + 35.2);
      detailPropsGroup.add(fp);
    }
  });

  // Illuminated City Billboards + Highway Overhead Direction Gantries
  const bbMatA = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.billboardCrimson,
      emissiveMap: textures.billboardCrimson,
      emissive: 0xffffff,
      emissiveIntensity: 0.72,
      roughness: 0.28,
    }),
  );
  const bbMatB = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.billboardNeon,
      emissiveMap: textures.billboardNeon,
      emissive: 0xffffff,
      emissiveIntensity: 0.72,
      roughness: 0.28,
    }),
  );
  const bbGeo = trackGeo(new THREE.BoxGeometry(11, 5.2, 0.5));
  const bbPostGeo = trackGeo(new THREE.CylinderGeometry(0.28, 0.34, 8.5, 10));
  const bbSpecs: { x: number; z: number; rotY: number; mat: THREE.Material }[] = [
    { x: -102, z: 30, rotY: Math.PI / 4, mat: bbMatA },
    { x: -228, z: 30, rotY: -Math.PI / 4, mat: bbMatB },
    { x: -162, z: -132, rotY: Math.PI / 6, mat: bbMatB },
    { x: 16, z: -42, rotY: -Math.PI / 2, mat: bbMatA },
  ];
  bbSpecs.forEach((b) => {
    const post = new THREE.Mesh(bbPostGeo, towerShellMat);
    post.position.set(b.x, 4.25, b.z);
    const board = new THREE.Mesh(bbGeo, b.mat);
    board.position.set(b.x, 8.6, b.z);
    board.rotation.y = b.rotY;
    group.add(post, board);
  });

  // Directional Highway Overhead Road Signs
  const signPostGeo = trackGeo(new THREE.CylinderGeometry(0.22, 0.26, 6.8, 8));
  const signBoardGeo = trackGeo(new THREE.BoxGeometry(9.2, 2.8, 0.28));
  const signDefs = [
    { x: -130, z: 160, rotY: 0, tex: textures.roadSignHorizon },
    { x: 2, z: -155, rotY: 0, tex: textures.roadSignAlpine },
  ];
  signDefs.forEach((sd) => {
    const sm = trackMat(new THREE.MeshStandardMaterial({ map: sd.tex, roughness: 0.36, metalness: 0.2 }));
    const gSign = new THREE.Group();
    gSign.position.set(sd.x, 0.08, sd.z);
    gSign.rotation.y = sd.rotY;
    const pL = new THREE.Mesh(signPostGeo, concreteTrimMat);
    pL.position.set(-10.2, 3.4, 0);
    const pR = new THREE.Mesh(signPostGeo, concreteTrimMat);
    pR.position.set(10.2, 3.4, 0);
    const beam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(21, 0.35, 0.35)), concreteTrimMat);
    beam.position.set(0, 6.6, 0);
    const board = new THREE.Mesh(signBoardGeo, sm);
    board.position.set(0, 6.8, 0.25);
    gSign.add(pL, pR, beam, board);
    group.add(gSign);
  });

  // 3 Distinct Modular Skyscraper Silhouettes (Octagonal Curtain-Wall, Stepped Limestone, Cantilevered) + Rooftop HVAC & Helipads
  const buildingCount = blockCenters.length * 4;
  const podiumGeo = trackGeo(new THREE.BoxGeometry(1, 1, 1));
  const towerGeo = trackGeo(new THREE.BoxGeometry(1, 1, 1));
  const octTowerGeo = trackGeo(new THREE.CylinderGeometry(0.56, 0.58, 1, 8));
  octTowerGeo.rotateY(Math.PI / 8);
  const setbackGeo = trackGeo(new THREE.BoxGeometry(1, 1, 1));
  const balconyGeo = trackGeo(new THREE.BoxGeometry(1.06, 0.045, 1.06));
  const crownGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.36, 4.5, 8));
  const beaconGeo = trackGeo(new THREE.SphereGeometry(0.32, 10, 10));
  const hvacGeo = trackGeo(new THREE.BoxGeometry(2.6, 1.5, 2.2));
  const helipadRingGeo = trackGeo(new THREE.RingGeometry(2.8, 3.4, 24));
  helipadRingGeo.rotateX(-Math.PI / 2);

  const limestoneMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.buildingFacadeAlbedo,
      normalMap: textures.buildingFacadeNormal,
      color: 0xd6cfc2,
      emissiveMap: textures.buildingFacadeEmissive,
      emissive: 0xffedd5,
      emissiveIntensity: 0.14,
      roughness: 0.64,
      metalness: 0.16,
    }),
  );

  const podiumInst = new THREE.InstancedMesh(podiumGeo, concreteTrimMat, buildingCount);
  const boxTowerInst = new THREE.InstancedMesh(towerGeo, cityWindowMaterial, buildingCount);
  const octTowerInst = new THREE.InstancedMesh(octTowerGeo, cityWindowMaterial, buildingCount);
  const stoneTowerInst = new THREE.InstancedMesh(towerGeo, limestoneMat, buildingCount);
  const setbackInst = new THREE.InstancedMesh(setbackGeo, cityWindowMaterial, buildingCount);
  const balconyInst = new THREE.InstancedMesh(balconyGeo, concreteTrimMat, buildingCount * 2);
  const crownInst = new THREE.InstancedMesh(crownGeo, towerShellMat, buildingCount);
  const beaconInst = new THREE.InstancedMesh(beaconGeo, neonRedMat, buildingCount);
  const hvacInst = new THREE.InstancedMesh(hvacGeo, concreteTrimMat, buildingCount);

  let bIdx = 0;
  let boxIdx = 0;
  let octIdx = 0;
  let stoneIdx = 0;
  let balcIdx = 0;

  blockCenters.forEach(([bx, bz]) => {
    for (let k = 0; k < 4; k++) {
      const ox = (k % 2 === 0 ? -1 : 1) * 18.5;
      const oz = (k < 2 ? -1 : 1) * 21.5;
      const w = 17 + ((bIdx * 7) % 10);
      const d = 17 + ((bIdx * 11) % 10);
      const h = 26 + ((bIdx * 17) % 54);
      const podH = 5.4;
      const mainH = h * 0.72;
      const topH = h * 0.28;
      const style = bIdx % 3;

      // Ground Podium Base
      dummy.position.set(bx + ox, podH * 0.5, bz + oz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(w * 1.12, podH, d * 1.12);
      dummy.updateMatrix();
      podiumInst.setMatrixAt(bIdx, dummy.matrix);

      // Architectural Style Silhouette (0: Octagonal Glass, 1: Limestone Commercial, 2: Cantilevered Box)
      tint.setHSL(0.58 + (bIdx % 3) * 0.02, 0.12, 0.84 + (bIdx % 4) * 0.04);
      dummy.position.set(bx + ox, podH + mainH * 0.5, bz + oz);
      dummy.scale.set(w, mainH, d);
      dummy.updateMatrix();
      if (style === 0) {
        octTowerInst.setMatrixAt(octIdx, dummy.matrix);
        octTowerInst.setColorAt(octIdx, tint);
        octIdx++;
      } else if (style === 1) {
        stoneTowerInst.setMatrixAt(stoneIdx, dummy.matrix);
        stoneTowerInst.setColorAt(stoneIdx, tint);
        stoneIdx++;
      } else {
        boxTowerInst.setMatrixAt(boxIdx, dummy.matrix);
        boxTowerInst.setColorAt(boxIdx, tint);
        boxIdx++;
      }

      // Upper Recessed Pent-Tier Setback (offset slightly on Cantilevered style 2)
      const cantOff = style === 2 ? 1.4 : 0;
      dummy.position.set(bx + ox + cantOff, podH + mainH + topH * 0.5, bz + oz);
      dummy.scale.set(w * 0.76, topH, d * 0.76);
      dummy.updateMatrix();
      setbackInst.setMatrixAt(bIdx, dummy.matrix);

      // Projecting Mid-Tower Balcony / Cornice Rings
      dummy.position.set(bx + ox, podH + mainH * 0.52, bz + oz);
      dummy.scale.set(w, 12, d);
      dummy.updateMatrix();
      balconyInst.setMatrixAt(balcIdx++, dummy.matrix);

      dummy.position.set(bx + ox, podH + mainH, bz + oz);
      dummy.scale.set(w * 1.03, 14, d * 1.03);
      dummy.updateMatrix();
      balconyInst.setMatrixAt(balcIdx++, dummy.matrix);

      // Rooftop HVAC Chiller Unit
      dummy.position.set(bx + ox + cantOff - w * 0.16, podH + h + 0.75, bz + oz + d * 0.14);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      hvacInst.setMatrixAt(bIdx, dummy.matrix);

      // Rooftop Helipad Ring on Tallest Landmarks
      if (h > 66) {
        const pad = new THREE.Mesh(helipadRingGeo, neonCyanMat);
        pad.position.set(bx + ox + cantOff + 1.2, podH + h + 0.08, bz + oz - 1.2);
        detailPropsGroup.add(pad);
      }

      // Rooftop Spire & Aviation Beacon
      dummy.position.set(bx + ox + cantOff, podH + h + 2.2, bz + oz);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      crownInst.setMatrixAt(bIdx, dummy.matrix);

      dummy.position.set(bx + ox + cantOff, podH + h + 4.5, bz + oz);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      beaconInst.setMatrixAt(bIdx, dummy.matrix);

      setbackInst.setColorAt(bIdx, tint);
      bIdx++;
    }
  });
  boxTowerInst.count = boxIdx;
  octTowerInst.count = octIdx;
  stoneTowerInst.count = stoneIdx;
  [podiumInst, boxTowerInst, octTowerInst, stoneTowerInst, setbackInst, balconyInst, crownInst, beaconInst, hvacInst].forEach((inst) => {
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
  });
  if (boxTowerInst.instanceColor) boxTowerInst.instanceColor.needsUpdate = true;
  if (octTowerInst.instanceColor) octTowerInst.instanceColor.needsUpdate = true;
  if (stoneTowerInst.instanceColor) stoneTowerInst.instanceColor.needsUpdate = true;
  if (setbackInst.instanceColor) setbackInst.instanceColor.needsUpdate = true;
  podiumInst.castShadow = true;
  podiumInst.receiveShadow = true;
  boxTowerInst.castShadow = true;
  boxTowerInst.receiveShadow = true;
  octTowerInst.castShadow = true;
  octTowerInst.receiveShadow = true;
  stoneTowerInst.castShadow = true;
  stoneTowerInst.receiveShadow = true;
  group.add(podiumInst, boxTowerInst, octTowerInst, stoneTowerInst, setbackInst, balconyInst, crownInst, beaconInst);
  detailPropsGroup.add(hvacInst);

  // Bus Shelters & Parked Multi-Part Sedans along City Curbs
  const shelterRoofMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.55, roughness: 0.1 }));
  const shelterGeo = trackGeo(new THREE.BoxGeometry(5.2, 0.16, 2.0));
  const shelterPostGeo = trackGeo(new THREE.CylinderGeometry(0.08, 0.08, 2.6, 8));
  [[-108, -108], [-238, 52], [-108, 188]].forEach(([sx, sz]) => {
    const sh = new THREE.Group();
    sh.position.set(sx, 0.2, sz);
    const roof = new THREE.Mesh(shelterGeo, shelterRoofMat);
    roof.position.y = 2.6;
    const p1 = new THREE.Mesh(shelterPostGeo, concreteTrimMat);
    p1.position.set(-2.3, 1.3, 0);
    const p2 = new THREE.Mesh(shelterPostGeo, concreteTrimMat);
    p2.position.set(2.3, 1.3, 0);
    const bench = new THREE.Mesh(benchSeatGeo, woodMat);
    bench.position.set(0, 0.5, 0);
    sh.add(roof, p1, p2, bench);
    group.add(sh);
  });

  // Detailed Multi-Part Parked Cars at City Bays
  const parkCoords: [number, number, number, number][] = [
    [-117, -75, 0, 0x94a3b8],
    [-117, -15, 0, 0x1e3a8a],
    [-247, 92, 0, 0xb91c1c],
    [-247, 152, 0, 0xf8fafc],
    [-170, 27, Math.PI / 2, 0x047857],
    [-295, -107, Math.PI / 2, 0x475569],
  ];
  const parkWheelGeo = trackGeo(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 14));
  parkWheelGeo.rotateZ(Math.PI / 2);
  const parkWheelMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 }));
  const parkGlassMat = trackMat(new THREE.MeshPhysicalMaterial({ color: 0x0f172a, roughness: 0.05, clearcoat: 1 }));
  parkCoords.forEach(([px, pz, rot, col]) => {
    const pc = new THREE.Group();
    pc.position.set(px, 0.14, pz);
    pc.rotation.y = rot;
    const pMat = trackMat(new THREE.MeshPhysicalMaterial({ color: col, metalness: 0.65, roughness: 0.22, clearcoat: 0.9 }));
    const hull = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.75, 2.7, 6, 12)), pMat);
    hull.rotation.x = Math.PI / 2;
    hull.scale.set(1.22, 1, 0.44);
    hull.position.y = 0.56;
    const cab = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.62, 1.35, 6, 12)), parkGlassMat);
    cab.rotation.x = Math.PI / 2;
    cab.scale.set(1.1, 1, 0.48);
    cab.position.set(0, 0.96, 0.1);
    pc.add(hull, cab);
    for (const [wx, wz] of [[-0.86, -1.25], [0.86, -1.25], [-0.86, 1.25], [0.86, 1.25]]) {
      const w = new THREE.Mesh(parkWheelGeo, parkWheelMat);
      w.position.set(wx, 0.34, wz);
      pc.add(w);
    }
    group.add(pc);
  });

  // Working City Intersection Traffic Signals
  const trafficSignals: TrafficSignalNode[] = [];
  const signalCoords: [number, number][] = [
    [-130, 40],
    [-260, 40],
    [-130, -120],
    [-260, -120],
  ];
  const sigPoleMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.32 }));
  const sigPoleGeo = trackGeo(new THREE.CylinderGeometry(0.14, 0.16, 5.2, 10));
  const sigHeadGeo = trackGeo(new THREE.BoxGeometry(0.55, 1.25, 0.55));
  const sigLampGeo = trackGeo(new THREE.SphereGeometry(0.16, 12, 12));

  signalCoords.forEach(([sx, sz]) => {
    const nsRedMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x450a0a, emissive: 0xef4444, emissiveIntensity: 0.1 }));
    const nsGreenMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x052e16, emissive: 0x22c55e, emissiveIntensity: 1.5 }));
    const ewRedMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x450a0a, emissive: 0xef4444, emissiveIntensity: 1.5 }));
    const ewGreenMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x052e16, emissive: 0x22c55e, emissiveIntensity: 0.1 }));

    const sg = new THREE.Group();
    sg.position.set(sx + 10.5, 0.08, sz + 10.5);
    const pole = new THREE.Mesh(sigPoleGeo, sigPoleMat);
    pole.position.y = 2.6;
    const head = new THREE.Mesh(sigHeadGeo, sigPoleMat);
    head.position.y = 4.9;

    const rNS = new THREE.Mesh(sigLampGeo, nsRedMat);
    rNS.position.set(0, 5.2, 0.28);
    const gNS = new THREE.Mesh(sigLampGeo, nsGreenMat);
    gNS.position.set(0, 4.6, 0.28);

    const rEW = new THREE.Mesh(sigLampGeo, ewRedMat);
    rEW.position.set(-0.28, 5.2, 0);
    const gEW = new THREE.Mesh(sigLampGeo, ewGreenMat);
    gEW.position.set(-0.28, 4.6, 0);

    sg.add(pole, head, rNS, gNS, rEW, gEW);
    group.add(sg);
    trafficSignals.push({ x: sx, z: sz, nsRedMat, nsGreenMat, ewRedMat, ewGreenMat });
  });

  // Streetlamps along Circuit + Downtown Boulevards
  const lampBulbMaterial = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xfbbf24,
      emissiveIntensity: 0.2,
      roughness: 0.22,
    }),
  );
  const lampPoleMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72, roughness: 0.35 }));
  const circuitLampCount = 72;
  const cityLampPositions: { x: number; y: number; z: number; rotY: number }[] = [];
  for (let lx = -350; lx <= -35; lx += 45) {
    cityLampPositions.push({ x: lx, y: 0.08, z: 30, rotY: 0 });
    cityLampPositions.push({ x: lx, y: 0.08, z: -110, rotY: Math.PI });
  }
  const totalLamps = circuitLampCount + cityLampPositions.length;
  const poleGeo = trackGeo(new THREE.CylinderGeometry(0.1, 0.14, 6.2, 8));
  poleGeo.translate(0, 3.1, 0);
  const armGeo = trackGeo(new THREE.CylinderGeometry(0.06, 0.08, 1.3, 6));
  armGeo.rotateX(Math.PI / 2);
  armGeo.translate(0, 6.2, 0.55);
  const bulbGeo = trackGeo(new THREE.BoxGeometry(0.58, 0.14, 0.32));
  bulbGeo.translate(0, 6.12, 1.05);
  const poleInst = new THREE.InstancedMesh(poleGeo, lampPoleMat, totalLamps);
  const armInst = new THREE.InstancedMesh(armGeo, lampPoleMat, totalLamps);
  const bulbInst = new THREE.InstancedMesh(bulbGeo, lampBulbMaterial, totalLamps);
  // Streetlamp Ground Light Pools (warm wet/night street illumination pools)
  const lampPoolMaterial = trackMat(
    new THREE.MeshBasicMaterial({
      map: textures.lightPoolTex,
      color: 0xffd78a,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
  );
  const lampPoolGeo = trackGeo(new THREE.PlaneGeometry(13.5, 13.5));
  lampPoolGeo.rotateX(-Math.PI / 2);
  lampPoolGeo.translate(0, 0.1, 1.3);
  const lampPoolInst = new THREE.InstancedMesh(lampPoolGeo, lampPoolMaterial, totalLamps);

  for (let i = 0; i < circuitLampCount; i++) {
    const sIdx = Math.floor((i / circuitLampCount) * SAMPLE_COUNT);
    const s = samples[sIdx];
    const side = i % 2 === 0 ? 1 : -1;
    const p = s.position.clone().addScaledVector(s.right, side * (roadHalfWidth + 1.8));
    dummy.position.set(p.x, p.y, p.z);
    dummy.rotation.set(0, Math.atan2(-s.tangent.x, -s.tangent.z) + (side > 0 ? Math.PI / 2 : -Math.PI / 2), 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    poleInst.setMatrixAt(i, dummy.matrix);
    armInst.setMatrixAt(i, dummy.matrix);
    bulbInst.setMatrixAt(i, dummy.matrix);
    lampPoolInst.setMatrixAt(i, dummy.matrix);
  }
  cityLampPositions.forEach((cl, idx) => {
    const slot = circuitLampCount + idx;
    dummy.position.set(cl.x, cl.y, cl.z);
    dummy.rotation.set(0, cl.rotY, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    poleInst.setMatrixAt(slot, dummy.matrix);
    armInst.setMatrixAt(slot, dummy.matrix);
    bulbInst.setMatrixAt(slot, dummy.matrix);
    lampPoolInst.setMatrixAt(slot, dummy.matrix);
  });
  [poleInst, armInst, bulbInst, lampPoolInst].forEach((inst) => {
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
  });
  group.add(poleInst, armInst, bulbInst, lampPoolInst);

  // Downtown Fire Hydrants & Realistic W-Beam Armco Guardrails with Steel I-Posts
  const hydrantMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xb91c1c, metalness: 0.45, roughness: 0.35 }));
  const hydrantGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.22, 0.78, 10));
  const hydrantPositions: [number, number][] = [[-99, 28], [-161, 28], [-229, 28], [-291, 28], [-99, -108], [-229, -108]];
  hydrantPositions.forEach(([hx, hz]) => {
    const hm = new THREE.Mesh(hydrantGeo, hydrantMat);
    hm.position.set(hx, 0.48, hz);
    detailPropsGroup.add(hm);
  });

  // Intersection Street Name & Speed Limit Sign Posts
  const streetPostGeo = trackGeo(new THREE.CylinderGeometry(0.06, 0.07, 3.2, 6));
  const streetPlateGeo = trackGeo(new THREE.BoxGeometry(1.5, 0.38, 0.08));
  const streetGreenMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.4 }));
  for (const [sx, sz] of [[-119, 29], [-249, 29], [-119, -109], [-249, 189]]) {
    const post = new THREE.Mesh(streetPostGeo, lampPoleMat);
    post.position.set(sx, 1.65, sz);
    const p1 = new THREE.Mesh(streetPlateGeo, streetGreenMat);
    p1.position.set(sx, 3.05, sz);
    const p2 = new THREE.Mesh(streetPlateGeo, streetGreenMat);
    p2.position.set(sx, 2.68, sz);
    p2.rotation.y = Math.PI / 2;
    detailPropsGroup.add(post, p1, p2);
  }

  const guardrailIndices: number[] = [];
  for (let i = 95; i <= 129; i += 2) guardrailIndices.push(i);
  for (let i = 172; i <= 255; i += 2) guardrailIndices.push(i);
  const railMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.76, roughness: 0.35 }));
  const railPostMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.7, roughness: 0.48 }));
  const railSegGeo = trackGeo(new THREE.BoxGeometry(0.14, 0.38, 6.8));
  const railPostGeo = trackGeo(new THREE.BoxGeometry(0.16, 0.85, 0.16));
  const railInst = new THREE.InstancedMesh(railSegGeo, railMat, guardrailIndices.length * 2);
  const railPostInst = new THREE.InstancedMesh(railPostGeo, railPostMat, guardrailIndices.length * 2);
  let rSlot = 0;
  guardrailIndices.forEach((sIdx) => {
    const s = samples[sIdx % SAMPLE_COUNT];
    const yaw = Math.atan2(-s.tangent.x, -s.tangent.z);
    for (const side of [-1, 1]) {
      const rp = s.position.clone().addScaledVector(s.right, side * (roadHalfWidth + 1.35));
      dummy.position.set(rp.x, rp.y + 0.56, rp.z);
      dummy.rotation.set(0, yaw, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      railInst.setMatrixAt(rSlot, dummy.matrix);

      dummy.position.set(rp.x + side * 0.1, rp.y + 0.42, rp.z);
      dummy.updateMatrix();
      railPostInst.setMatrixAt(rSlot, dummy.matrix);
      rSlot++;
    }
  });
  railInst.instanceMatrix.needsUpdate = true;
  railPostInst.instanceMatrix.needsUpdate = true;
  railInst.computeBoundingSphere();
  railPostInst.computeBoundingSphere();
  group.add(railInst, railPostInst);

  // Utility Power Poles & Sagging Catenary Overhead Wires along Rural Highway Edge
  const utilPoleGeo = trackGeo(new THREE.CylinderGeometry(0.14, 0.2, 9.5, 8));
  const crossArmGeo = trackGeo(new THREE.BoxGeometry(2.6, 0.18, 0.18));
  const wireMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 }));
  const poleAnchors: { left: THREE.Vector3; right: THREE.Vector3 }[] = [];
  for (let i = 450; i <= 540; i += 18) {
    const s = samples[i % SAMPLE_COUNT];
    const p = s.position.clone().addScaledVector(s.right, -(roadHalfWidth + 5.2));
    const ug = new THREE.Group();
    ug.position.set(p.x, p.y, p.z);
    ug.rotation.y = Math.atan2(-s.tangent.x, -s.tangent.z);
    const pole = new THREE.Mesh(utilPoleGeo, woodMat);
    pole.position.y = 4.75;
    const arm = new THREE.Mesh(crossArmGeo, woodMat);
    arm.position.y = 9.0;
    ug.add(pole, arm);
    detailPropsGroup.add(ug);
    poleAnchors.push({
      left: p.clone().addScaledVector(s.right, -1.1).add(new THREE.Vector3(0, 9.0, 0)),
      right: p.clone().addScaledVector(s.right, 1.1).add(new THREE.Vector3(0, 9.0, 0)),
    });
  }
  for (let pIdx = 0; pIdx < poleAnchors.length - 1; pIdx++) {
    for (const sideKey of ['left', 'right'] as const) {
      const a = poleAnchors[pIdx][sideKey];
      const b = poleAnchors[pIdx + 1][sideKey];
      const mid = a.clone().lerp(b, 0.5);
      mid.y -= 1.45;
      const wireCurve = new THREE.QuadraticBezierCurve3(a, mid, b);
      const wire = new THREE.Mesh(
        trackGeo(new THREE.TubeGeometry(wireCurve, 10, 0.035, 5, false)),
        wireMat,
      );
      detailPropsGroup.add(wire);
    }
  }

  // 4. Start/Finish Horizon Festival Gantry & Grandstands
  const startSample = samples[0];
  const gantryGroup = new THREE.Group();
  gantryGroup.position.copy(startSample.position);
  gantryGroup.rotation.y = Math.atan2(-startSample.tangent.x, -startSample.tangent.z);

  const trussMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.82, roughness: 0.28 }));
  const pillarGeo = trackGeo(new THREE.BoxGeometry(0.95, 8.2, 0.95));
  const pillarL = new THREE.Mesh(pillarGeo, trussMat);
  pillarL.position.set(-(roadHalfWidth + 1.4), 4.1, 0);
  const pillarR = new THREE.Mesh(pillarGeo, trussMat);
  pillarR.position.set(roadHalfWidth + 1.4, 4.1, 0);

  const spanWidth = (roadHalfWidth + 1.9) * 2;
  const topBeam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(spanWidth, 1.85, 1.1)), trussMat);
  topBeam.position.set(0, 7.6, 0);

  const bannerMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.gantryBanner, roughness: 0.4 }));
  const bannerGeo = trackGeo(new THREE.PlaneGeometry(spanWidth - 2.4, 1.55));
  const bannerFront = new THREE.Mesh(bannerGeo, bannerMat);
  bannerFront.position.set(0, 7.6, 0.57);
  const bannerBack = new THREE.Mesh(bannerGeo, bannerMat);
  bannerBack.position.set(0, 7.6, -0.57);
  bannerBack.rotation.y = Math.PI;

  const lineStripGeo = trackGeo(new THREE.PlaneGeometry(roadHalfWidth * 2, 2.2));
  lineStripGeo.rotateX(-Math.PI / 2);
  const lineStrip = new THREE.Mesh(
    lineStripGeo,
    trackMat(new THREE.MeshStandardMaterial({ map: textures.gantryBanner, roughness: 0.65, polygonOffset: true, polygonOffsetFactor: -1 })),
  );
  lineStrip.position.set(0, 0.06, 0);

  const startLights: THREE.MeshStandardMaterial[] = [];
  const podGeo = trackGeo(new THREE.SphereGeometry(0.28, 16, 16));
  for (let i = 0; i < 3; i++) {
    const lMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x334155, emissive: 0x000000, emissiveIntensity: 1.8, roughness: 0.22 }),
    );
    startLights.push(lMat);
    const pod = new THREE.Mesh(podGeo, lMat);
    pod.position.set((i - 1) * 1.4, 6.45, 0.48);
    gantryGroup.add(pod);
  }

  const standBase = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(8.5, 4.4, 42)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72 })),
  );
  standBase.position.set(roadHalfWidth + 10.5, 2.2, -16);
  const standRoof = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(10.5, 0.4, 44)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.42, metalness: 0.35 })),
  );
  standRoof.position.set(roadHalfWidth + 9.5, 7.2, -16);
  standRoof.rotation.z = 0.14;
  gantryGroup.add(pillarL, pillarR, topBeam, bannerFront, bannerBack, lineStrip, standBase, standRoof);
  group.add(gantryGroup);

  // 4a. ALPINE MOUNTAIN HIGHWAY TUNNEL (samples[132..166])
  const tunnelShellMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85, metalness: 0.25, side: THREE.DoubleSide }));
  const tunnelLightMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xf59e0b, emissiveIntensity: 1.45, roughness: 0.22 }));
  const tunnelArchGeo = trackGeo(new THREE.CylinderGeometry(roadHalfWidth + 2.1, roadHalfWidth + 2.1, 8.2, 18, 1, true, 0, Math.PI));
  tunnelArchGeo.rotateZ(Math.PI / 2);
  tunnelArchGeo.rotateY(Math.PI / 2);
  const tunnelRibGeo = trackGeo(new THREE.TorusGeometry(roadHalfWidth + 1.85, 0.24, 8, 22, Math.PI));
  const tunnelLampGeo = trackGeo(new THREE.BoxGeometry(1.4, 0.22, 2.2));
  for (let idx = 132; idx <= 166; idx += 3) {
    const s = samples[idx % SAMPLE_COUNT];
    const yaw = Math.atan2(-s.tangent.x, -s.tangent.z);
    const tg = new THREE.Group();
    tg.position.copy(s.position);
    tg.rotation.y = yaw;
    const arch = new THREE.Mesh(tunnelArchGeo, tunnelShellMat);
    arch.position.y = 0.2;
    const rib = new THREE.Mesh(tunnelRibGeo, trussMat);
    rib.position.y = 0.2;
    const tLamp = new THREE.Mesh(tunnelLampGeo, tunnelLightMat);
    tLamp.position.set(0, roadHalfWidth + 1.15, 0);
    tg.add(arch, rib, tLamp);
    group.add(tg);
  }

  // 4a2. COASTAL SUSPENSION BRIDGE (samples[356..396])
  const bridgeRedMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.4, metalness: 0.45 }));
  const bridgeCableMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.32, metalness: 0.78 }));
  const deckRailGeo = trackGeo(new THREE.BoxGeometry(0.35, 1.1, 7.2));
  for (let idx = 356; idx <= 396; idx += 3) {
    const s = samples[idx % SAMPLE_COUNT];
    const yaw = Math.atan2(-s.tangent.x, -s.tangent.z);
    const bg = new THREE.Group();
    bg.position.copy(s.position);
    bg.rotation.y = yaw;
    for (const side of [-1, 1]) {
      const rail = new THREE.Mesh(deckRailGeo, bridgeCableMat);
      rail.position.set(side * (roadHalfWidth + 1.15), 0.6, 0);
      bg.add(rail);
    }
    group.add(bg);
  }
  const towerColGeo = trackGeo(new THREE.BoxGeometry(1.4, 24, 1.6));
  const towerCrossGeo = trackGeo(new THREE.BoxGeometry((roadHalfWidth + 2.0) * 2, 1.5, 1.3));
  for (const tIdx of [366, 386]) {
    const s = samples[tIdx % SAMPLE_COUNT];
    const yaw = Math.atan2(-s.tangent.x, -s.tangent.z);
    const tw = new THREE.Group();
    tw.position.copy(s.position);
    tw.rotation.y = yaw;
    const colL = new THREE.Mesh(towerColGeo, bridgeRedMat);
    colL.position.set(-(roadHalfWidth + 1.7), 11.5, 0);
    const colR = new THREE.Mesh(towerColGeo, bridgeRedMat);
    colR.position.set(roadHalfWidth + 1.7, 11.5, 0);
    const cross1 = new THREE.Mesh(towerCrossGeo, bridgeRedMat);
    cross1.position.set(0, 14.5, 0);
    const cross2 = new THREE.Mesh(towerCrossGeo, bridgeCableMat);
    cross2.position.set(0, 22.0, 0);
    tw.add(colL, colR, cross1, cross2);
    group.add(tw);
  }
  const bStart = samples[356].position;
  const bMid1 = samples[366].position;
  const bMid2 = samples[386].position;
  const bEnd = samples[396].position;
  const cableSpan1 = bStart.distanceTo(bMid1);
  const cableSpan2 = bMid1.distanceTo(bMid2);
  const cableSpan3 = bMid2.distanceTo(bEnd);
  for (const side of [-1, 1]) {
    const s0 = bStart.clone().addScaledVector(samples[356].right, side * (roadHalfWidth + 1.7));
    const t1 = bMid1.clone().addScaledVector(samples[366].right, side * (roadHalfWidth + 1.7)).add(new THREE.Vector3(0, 22, 0));
    const t2 = bMid2.clone().addScaledVector(samples[386].right, side * (roadHalfWidth + 1.7)).add(new THREE.Vector3(0, 22, 0));
    const s3 = bEnd.clone().addScaledVector(samples[396].right, side * (roadHalfWidth + 1.7));
    const addCable = (a: THREE.Vector3, b: THREE.Vector3, len: number) => {
      const cyl = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.18, len, 8)), bridgeCableMat);
      cyl.position.lerpVectors(a, b, 0.5);
      cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
      group.add(cyl);
    };
    addCable(s0, t1, Math.max(4, cableSpan1 + 4));
    addCable(t1, t2, Math.max(4, cableSpan2));
    addCable(t2, s3, Math.max(4, cableSpan3 + 4));
  }

  // 4b. HORIZON AIRFIELD
  const hangarMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.55, roughness: 0.45 }));
  const hangarArchGeo = trackGeo(new THREE.CylinderGeometry(14, 14, 34, 18, 1, false, 0, Math.PI));
  hangarArchGeo.rotateZ(Math.PI / 2);
  for (const hx of [-560, -490]) {
    const hMesh = new THREE.Mesh(hangarArchGeo, hangarMat);
    hMesh.position.set(hx, 0.1, 368);
    hMesh.rotation.y = Math.PI / 2;
    hMesh.castShadow = true;
    hMesh.receiveShadow = true;
    group.add(hMesh);
  }
  const atcTower = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(8, 28, 8)), towerShellMat);
  atcTower.position.set(-415, 14, 368);
  const atcCab = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(6.5, 5, 4.5, 10)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0284c7, emissiveIntensity: 0.6, roughness: 0.2 })),
  );
  atcCab.position.set(-415, 29.5, 368);
  group.add(atcTower, atcCab);

  // 4c. COASTAL HARBOR PIER, CONTAINERS & YACHTS
  const pierMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.82 }));
  const pierDeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(110, 2.8, 30)), pierMat);
  pierDeck.position.set(520, -1.25, 35);
  pierDeck.receiveShadow = true;
  group.add(pierDeck);

  const containerColors = [0xb91c1c, 0x1d4ed8, 0xd97706, 0x15803d];
  const contGeo = trackGeo(new THREE.BoxGeometry(10, 3.2, 3.6));
  containerColors.forEach((col, i) => {
    const cm = new THREE.Mesh(
      contGeo,
      trackMat(new THREE.MeshStandardMaterial({ color: col, roughness: 0.55, metalness: 0.25 })),
    );
    cm.position.set(500 + i * 13, 1.75, 23);
    cm.castShadow = true;
    group.add(cm);
  });

  const hullMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.34 }));
  const hullGeo = trackGeo(new THREE.CapsuleGeometry(1.8, 9, 6, 12));
  hullGeo.rotateX(Math.PI / 2);
  for (const [bx, bz] of [[530, -25], [565, 85], [595, -80]]) {
    const boat = new THREE.Group();
    const hull = new THREE.Mesh(hullGeo, hullMat);
    hull.scale.set(1.2, 0.55, 1);
    const cabin = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.4, 1.3, 4.8)), trussMat);
    cabin.position.set(0, 1.0, -0.8);
    boat.add(hull, cabin);
    boat.position.set(bx, -2.9, bz);
    boat.rotation.y = 0.4;
    group.add(boat);
  }

  // 4d. OASIS RURAL VILLAGE
  const adobeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xc29b75, roughness: 0.9 }));
  const roofMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.85 }));
  const housePositions: [number, number][] = [[275, 480], [305, 495], [290, 525], [330, 510], [260, 515]];
  housePositions.forEach(([hx, hz], idx) => {
    const hg = new THREE.Group();
    const y = 2.0;
    const base = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(9 + (idx % 3) * 2, 4.5, 8)), adobeMat);
    base.position.y = 2.25;
    const roof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(9.6 + (idx % 3) * 2, 0.5, 8.6)), roofMat);
    roof.position.y = 4.65;
    hg.add(base, roof);
    hg.position.set(hx, y, hz);
    hg.rotation.y = idx * 0.4;
    hg.castShadow = true;
    group.add(hg);
  });

  // 4e. INTERACTIVE GAS STATIONS & TUNING WORKSHOPS + SECRET BONUS BOARDS
  const pois: WorldPoi[] = [];

  const createStation = (
    id: string,
    kind: 'garage' | 'fuel',
    label: string,
    x: number,
    z: number,
    accentColor: number,
  ) => {
    const st = new THREE.Group();
    st.position.set(x, 0.1, z);
    const pad = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(16, 0.18, 14)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 })),
    );
    const canopy = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(15, 0.6, 12)),
      trackMat(new THREE.MeshStandardMaterial({ color: accentColor, emissive: accentColor, emissiveIntensity: 0.35, roughness: 0.35 })),
    );
    canopy.position.y = 4.8;
    const pGeo = trackGeo(new THREE.CylinderGeometry(0.25, 0.25, 4.8, 10));
    for (const [px, pz] of [[-6, -4.5], [6, -4.5], [-6, 4.5], [6, 4.5]]) {
      const p = new THREE.Mesh(pGeo, trussMat);
      p.position.set(px, 2.4, pz);
      st.add(p);
    }
    const pumpGeo = trackGeo(new THREE.BoxGeometry(0.85, 1.85, 0.65));
    const pumpScreenMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: accentColor, emissiveIntensity: 0.95 }),
    );
    const pumpMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.35, roughness: 0.35 }));
    const screenGeo = trackGeo(new THREE.BoxGeometry(0.65, 0.45, 0.68));
    for (const px of [-2.4, 2.4]) {
      const pump = new THREE.Mesh(pumpGeo, pumpMat);
      pump.position.set(px, 1.0, 0);
      const scr = new THREE.Mesh(screenGeo, pumpScreenMat);
      scr.position.set(px, 1.45, 0);
      st.add(pump, scr);
    }
    st.add(pad, canopy);
    group.add(st);
    pois.push({ id, kind, label, position: new THREE.Vector3(x, 0.1, z), radius: 10 });
  };

  createStation('fuel-festival', 'fuel', 'Horizon Fuel & Nitro', 25, -80, 0x10b981);
  createStation('fuel-city', 'fuel', 'Downtown Gas Station', -285, 40, 0x10b981);
  createStation('garage-festival', 'garage', 'Horizon Tuning Hub', -23, -15, 0xf59e0b);
  createStation('garage-city', 'garage', 'City Custom Workshop', -105, -120, 0xf59e0b);

  const secretSpots: { id: string; label: string; pos: THREE.Vector3 }[] = [
    { id: 'secret-harbor', label: 'Harbor Pier Vista', pos: new THREE.Vector3(562, 0.4, 35) },
    { id: 'secret-airfield', label: 'Runway Hangar Edge', pos: new THREE.Vector3(-680, 0.4, 410) },
    { id: 'secret-oasis', label: 'Oasis Canyon Arch', pos: new THREE.Vector3(300, 3.2, 505) },
    { id: 'secret-alpine', label: 'Alpine Summit Overlook', pos: new THREE.Vector3(190, 13.8, -432) },
    { id: 'secret-city', label: 'Skyline Plaza Board', pos: new THREE.Vector3(-195, 0.4, 40) },
  ];
  const secretMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0xa855f7, emissiveIntensity: 1.05, roughness: 0.25 }),
  );
  const boardGeo = trackGeo(new THREE.BoxGeometry(3.2, 2.1, 0.4));
  secretSpots.forEach((sp) => {
    const bm = new THREE.Mesh(boardGeo, secretMat);
    bm.position.set(sp.pos.x, sp.pos.y + 1.4, sp.pos.z);
    group.add(bm);
    pois.push({ id: sp.id, kind: 'secret', label: sp.label, position: sp.pos, radius: 9, mesh: bm });
  });

  // 5. Sector Checkpoints + Speed Traps + Stunt Ramps
  const archMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      emissive: 0x06b6d4,
      emissiveIntensity: 0.95,
      roughness: 0.25,
    }),
  );

  for (const tCheck of [0.33, 0.66]) {
    const s = samples[Math.floor(tCheck * SAMPLE_COUNT)];
    const cp = new THREE.Group();
    cp.position.copy(s.position);
    cp.rotation.y = Math.atan2(-s.tangent.x, -s.tangent.z);
    const pGeo = trackGeo(new THREE.BoxGeometry(0.42, 6.0, 0.42));
    const cL = new THREE.Mesh(pGeo, trussMat);
    cL.position.set(-(roadHalfWidth + 1.2), 3.0, 0);
    const cR = new THREE.Mesh(pGeo, trussMat);
    cR.position.set(roadHalfWidth + 1.2, 3.0, 0);
    const topS = new THREE.Mesh(trackGeo(new THREE.BoxGeometry((roadHalfWidth + 1.4) * 2, 0.4, 0.45)), archMat);
    topS.position.set(0, 6.0, 0);
    cp.add(cL, cR, topS);
    group.add(cp);
  }

  const speedTraps: SpeedTrapDef[] = [
    { id: 'trap-festival', name: 'Festival Straight Trap', position: samples[52].position.clone(), yaw: Math.atan2(-samples[52].tangent.x, -samples[52].tangent.z), radius: 11 },
    { id: 'trap-coastal', name: 'Coastal Blast Trap', position: samples[350].position.clone(), yaw: Math.atan2(-samples[350].tangent.x, -samples[350].tangent.z), radius: 11 },
    { id: 'trap-city', name: 'City Boulevard Trap', position: new THREE.Vector3(-195, 0.1, 40), yaw: Math.PI / 2, radius: 11 },
    { id: 'trap-airfield', name: 'Runway Speed Trap', position: new THREE.Vector3(-560, 0.1, 410), yaw: Math.PI / 2, radius: 16 },
  ];

  const trapMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 1.05, roughness: 0.25 }),
  );
  speedTraps.forEach((tr) => {
    const tg = new THREE.Group();
    tg.position.copy(tr.position);
    tg.rotation.y = tr.yaw;
    const postGeo = trackGeo(new THREE.BoxGeometry(0.32, 4.8, 0.32));
    const pL = new THREE.Mesh(postGeo, trapMat);
    pL.position.set(-9.8, 2.4, 0);
    const pR = new THREE.Mesh(postGeo, trapMat);
    pR.position.set(9.8, 2.4, 0);
    const bar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(20, 0.28, 0.28)), trapMat);
    bar.position.set(0, 4.8, 0);
    tg.add(pL, pR, bar);
    group.add(tg);
  });

  const ramps: RampDef[] = [
    { position: new THREE.Vector3(-195, 0.08, -120), forward: new THREE.Vector3(-1, 0, 0), halfWidth: 4.5, length: 14, height: 2.8 },
    { position: new THREE.Vector3(240, 1.5, 220), forward: new THREE.Vector3(0, 0, 1), halfWidth: 5.5, length: 16, height: 3.4 },
    { position: new THREE.Vector3(-55, 0.1, 40), forward: new THREE.Vector3(-1, 0, 0), halfWidth: 4.5, length: 14, height: 2.6 },
    { position: new THREE.Vector3(-420, 0.08, 410), forward: new THREE.Vector3(-1, 0, 0), halfWidth: 5.5, length: 16, height: 3.0 },
  ];

  const rampMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, emissive: 0xf97316, emissiveIntensity: 0.35, roughness: 0.45 }),
  );
  ramps.forEach((r) => {
    const shape = new THREE.Shape();
    shape.moveTo(-r.length * 0.5, 0);
    shape.lineTo(r.length * 0.5, 0);
    shape.lineTo(r.length * 0.5, r.height);
    shape.closePath();
    const rGeo = trackGeo(
      new THREE.ExtrudeGeometry(shape, { steps: 1, depth: r.halfWidth * 2, bevelEnabled: false }),
    );
    rGeo.translate(0, 0, -r.halfWidth);
    rGeo.rotateY(-Math.PI / 2);
    const rMesh = new THREE.Mesh(rGeo, rampMat);
    rMesh.position.copy(r.position);
    rMesh.rotation.y = Math.atan2(r.forward.x, r.forward.z);
    group.add(rMesh);
  });

  const sprintWaypoints: THREE.Vector3[] = [
    new THREE.Vector3(-375, 0.1, 200),
    new THREE.Vector3(-260, 0.1, 200),
    new THREE.Vector3(-260, 0.1, 40),
    new THREE.Vector3(-130, 0.1, 40),
    new THREE.Vector3(-130, 0.1, -120),
    new THREE.Vector3(0, 0.4, -120),
    new THREE.Vector3(45, 5.2, -335),
    new THREE.Vector3(185, 13.5, -415),
    new THREE.Vector3(335, 8.2, -330),
    new THREE.Vector3(415, 2.4, -175),
    new THREE.Vector3(360, 1.4, 35),
    new THREE.Vector3(510, 0.3, 35),
  ];

  const offroadWaypoints: THREE.Vector3[] = [
    new THREE.Vector3(195, 2.5, 365),
    new THREE.Vector3(240, 2.0, 290),
    new THREE.Vector3(310, 2.5, 350),
    new THREE.Vector3(350, 2.8, 430),
    new THREE.Vector3(300, 2.2, 510),
    new THREE.Vector3(220, 2.0, 480),
    new THREE.Vector3(150, 1.8, 420),
    new THREE.Vector3(120, 1.5, 330),
  ];

  const mountainWaypoints: THREE.Vector3[] = [
    samples[60].position.clone(),
    samples[110].position.clone(),
    samples[150].position.clone(),
    samples[195].position.clone(),
    samples[245].position.clone(),
    samples[305].position.clone(),
    samples[376].position.clone(),
    samples[420].position.clone(),
  ];

  const dragStart = new THREE.Vector3(-140, 0.1, 410);
  const dragFinish = new THREE.Vector3(-720, 0.1, 410);

  // 6. Spatial Queries & Multi-Biome Terrain
  const findClosestSample = (x: number, z: number, hintIdx?: number) => {
    let bestIdx = 0;
    let bestDistSq = Infinity;

    if (hintIdx !== undefined) {
      const windowRadius = 28;
      for (let offset = -windowRadius; offset <= windowRadius; offset++) {
        const idx = (hintIdx + offset + SAMPLE_COUNT) % SAMPLE_COUNT;
        const p = samples[idx].position;
        const dx = x - p.x;
        const dz = z - p.z;
        const dSq = dx * dx + dz * dz;
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          bestIdx = idx;
        }
      }
      if (bestDistSq < 1800) {
        const s = samples[bestIdx];
        const dx = x - s.position.x;
        const dz = z - s.position.z;
        return { index: bestIdx, distSq: bestDistSq, lateralOffset: dx * s.right.x + dz * s.right.z };
      }
    }

    for (let i = 0; i < SAMPLE_COUNT; i++) {
      const p = samples[i].position;
      const dx = x - p.x;
      const dz = z - p.z;
      const dSq = dx * dx + dz * dz;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        bestIdx = i;
      }
    }
    const s = samples[bestIdx];
    const dx = x - s.position.x;
    const dz = z - s.position.z;
    return { index: bestIdx, distSq: bestDistSq, lateralOffset: dx * s.right.x + dz * s.right.z };
  };

  const getBiomeAt = (x: number, z: number): BiomeName => {
    if (z > 315 && x < -80) return 'Horizon Airfield';
    if (x > 460 && z > -140 && z < 160) return 'Coastal Harbor';
    if (x > 210 && z > 430) return 'Oasis Village';
    if (x < -40 && z > -240 && z < 280) return 'Horizon City';
    if (z < -250) return 'Alpine Pass';
    if (x > 160 && z > 170) return 'Red-Rock Desert';
    if (x > 290 && z <= 170) return 'Coastal Highway';
    return 'Horizon Festival';
  };

  const getTerrainHeight = (x: number, z: number): number => {
    if ((x > -420 && x < -10 && z > -240 && z < 280) || (x > -780 && x < -80 && z > 320 && z < 490)) {
      return -0.04;
    }

    const closest = findClosestSample(x, z);
    const roadY = samples[closest.index].position.y;
    const dist = Math.sqrt(closest.distSq);

    const hills =
      Math.sin(x * 0.008) * Math.cos(z * 0.008) * 14 +
      Math.sin(x * 0.022 + 1.2) * Math.sin(z * 0.019) * 5.2;

    const alpineBoost = z < -280 ? Math.min(48, (-280 - z) * 0.15) : 0;
    const desertDunes = x > 180 && z > 180 ? Math.sin(x * 0.025 + z * 0.015) * 4.5 + 1.5 : 0;
    const coastDrop = x > 455 && z < 260 ? -Math.min(22, (x - 455) * 0.16) : 0;

    if (dist < roadHalfWidth + 4.5) {
      return roadY - 0.16;
    }
    const blend = Math.min(1, (dist - (roadHalfWidth + 4.5)) / 32);
    const smoothBlend = blend * blend * (3 - 2 * blend);
    return THREE.MathUtils.lerp(roadY - 0.16, hills + alpineBoost + desertDunes + coastDrop + 1.2, smoothBlend);
  };

  const terrainGeo = trackGeo(new THREE.PlaneGeometry(2500, 2500, 150, 150));
  terrainGeo.rotateX(-Math.PI / 2);
  terrainGeo.translate(-20, 0, 10);
  const tPos = terrainGeo.attributes.position;
  const tColors = new Float32Array(tPos.count * 3);
  const cCity = new THREE.Color(0x283344);
  const cMeadow = new THREE.Color(0x455834);
  const cAlpine = new THREE.Color(0x4d5d4e);
  const cDesert = new THREE.Color(0xb07343);
  const cSandBeach = new THREE.Color(0xcab080);
  const cTmp = new THREE.Color();

  for (let i = 0; i < tPos.count; i++) {
    const vx = tPos.getX(i);
    const vz = tPos.getZ(i);
    const vy = getTerrainHeight(vx, vz);
    tPos.setY(i, vy);

    if ((vx > -430 && vx < 0 && vz > -250 && vz < 290) || (vx > -780 && vx < -80 && vz > 320 && vz < 490)) {
      cTmp.copy(cCity);
    } else if (vx > 415 && vx < 485 && vz > -160 && vz < 200) {
      cTmp.copy(cSandBeach);
    } else if (vz < -240) {
      const m = smoothstep(-240, -400, vz);
      cTmp.lerpColors(cMeadow, cAlpine, m);
    } else if (vx > 150 && vz > 150) {
      const d = smoothstep(150, 290, vx) * smoothstep(150, 280, vz);
      cTmp.lerpColors(cMeadow, cDesert, d);
    } else {
      cTmp.copy(cMeadow);
    }

    tColors[i * 3] = cTmp.r;
    tColors[i * 3 + 1] = cTmp.g;
    tColors[i * 3 + 2] = cTmp.b;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(tColors, 3));
  terrainGeo.computeVertexNormals();

  const terrainMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.terrainAlbedo,
      normalMap: textures.terrainNormal,
      normalScale: new THREE.Vector2(0.75, 0.75),
      vertexColors: true,
      roughness: 0.92,
      metalness: 0.02,
      envMapIntensity: 0.35,
    }),
  );
  applyEnvShader(terrainMat, { snowStrength: 0.88 });

  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.receiveShadow = true;
  group.add(terrainMesh);

  // Offroad / Desert / Oasis Dirt & Gravel Trail Ribbon conforming to terrain
  const trailCurve = new THREE.CatmullRomCurve3(offroadWaypoints, true, 'catmullrom', 0.45);
  const TRAIL_SAMPLES = 160;
  const trailPos: number[] = [];
  const trailUvs: number[] = [];
  const trailIndices: number[] = [];
  const trailHalfW = 5.2;
  for (let i = 0; i <= TRAIL_SAMPLES; i++) {
    const t = (i % TRAIL_SAMPLES) / TRAIL_SAMPLES;
    const pt = trailCurve.getPointAt(t);
    const tan = trailCurve.getTangentAt(t).normalize();
    const rgt = new THREE.Vector3().crossVectors(tan, upVec).normalize();
    const pL = pt.clone().addScaledVector(rgt, -trailHalfW);
    const pR = pt.clone().addScaledVector(rgt, trailHalfW);
    trailPos.push(pL.x, getTerrainHeight(pL.x, pL.z) + 0.14, pL.z);
    trailPos.push(pR.x, getTerrainHeight(pR.x, pR.z) + 0.14, pR.z);
    trailUvs.push(0, (i / TRAIL_SAMPLES) * 18, 1, (i / TRAIL_SAMPLES) * 18);
    if (i < TRAIL_SAMPLES) {
      const base = i * 2;
      trailIndices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
    }
  }
  const trailGeo = trackGeo(new THREE.BufferGeometry());
  trailGeo.setAttribute('position', new THREE.Float32BufferAttribute(trailPos, 3));
  trailGeo.setAttribute('uv', new THREE.Float32BufferAttribute(trailUvs, 2));
  trailGeo.setIndex(trailIndices);
  trailGeo.computeVertexNormals();
  const trailMesh = new THREE.Mesh(trailGeo, dirtRoadMaterial);
  trailMesh.receiveShadow = true;
  group.add(trailMesh);

  // Animated 3D Mediterranean Sea Bay (Gerstner-style Vertex Waves + Dual-Scrolling Normal + Coastal Foam)
  const waterGeo = trackGeo(new THREE.PlaneGeometry(3200, 3200, 110, 110));
  waterGeo.rotateX(-Math.PI / 2);
  const waterMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x0c5e78,
      normalMap: textures.waterNormal,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughness: 0.08,
      metalness: 0.25,
      clearcoat: 0.94,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.25,
    }),
  );
  waterMat.customProgramCacheKey = () => 'animated_sea_water_v1';
  waterMat.onBeforeCompile = (shader) => {
    shader.uniforms.uWaterTime = waterTimeUniform;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uWaterTime;\nvarying vec3 vWaterWorldPos;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vec4 wTmp = modelMatrix * vec4(position, 1.0);
        float w1 = sin(wTmp.x * 0.065 + uWaterTime * 1.45) * 0.28;
        float w2 = cos(wTmp.z * 0.085 - uWaterTime * 1.15) * 0.22;
        transformed.y += w1 + w2;
        vWaterWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uWaterTime;\nvarying vec3 vWaterWorldPos;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float shoreBand = exp(-pow((vWaterWorldPos.x - 472.0) / 16.0, 2.0)) * smoothstep(230.0, 140.0, abs(vWaterWorldPos.z - 20.0));
        float crest = smoothstep(0.28, 0.48, sin(vWaterWorldPos.x * 0.065 + uWaterTime * 1.45) * cos(vWaterWorldPos.z * 0.085 - uWaterTime * 1.15));
        float foam = clamp(shoreBand * 0.55 + crest * 0.14, 0.0, 0.65);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.76, 0.88, 0.94), foam);`,
      );
  };
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.position.set(160, -3.5, -20);
  group.add(waterMesh);

  // 7. Organic Multi-Lobe Branched Trees, Tiered Alpine Pines, Desert Cacti, Wildflowers & Arched-Frond Palms
  const treeCount = 240;
  const trunkMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.barkAlbedo, roughness: 0.92 }));
  const leafMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x2f5a38, roughness: 0.85 }));
  applyEnvShader(leafMat, { windAmp: 0.032, windBaseY: 1.2, snowStrength: 0.65 });

  const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.24, 0.42, 3.2, 8));
  trunkGeo.translate(0, 1.6, 0);
  const branchGeo = trackGeo(new THREE.CylinderGeometry(0.1, 0.18, 2.0, 6));
  branchGeo.rotateZ(0.55);
  branchGeo.translate(0.45, 3.1, 0);

  const lobeMainGeo = trackGeo(createDisplacedFoliageGeo(2.05, 1, 1.2));
  lobeMainGeo.translate(0, 4.4, 0);
  const lobeSideGeo = trackGeo(createDisplacedFoliageGeo(1.45, 1, 3.7));
  lobeSideGeo.translate(1.0, 3.9, 0.45);
  const lobeTopGeo = trackGeo(createDisplacedFoliageGeo(1.38, 1, 6.1));
  lobeTopGeo.translate(-0.55, 5.4, -0.35);

  const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
  const branchInst = new THREE.InstancedMesh(branchGeo, trunkMat, treeCount);
  const lobeMainInst = new THREE.InstancedMesh(lobeMainGeo, leafMat, treeCount);
  const lobeSideInst = new THREE.InstancedMesh(lobeSideGeo, leafMat, treeCount);
  const lobeTopInst = new THREE.InstancedMesh(lobeTopGeo, leafMat, treeCount);

  let tPlaced = 0;
  let attempts = 0;
  while (tPlaced < treeCount && attempts < 2400) {
    attempts++;
    const x = -280 + Math.random() * 820;
    const z = -620 + Math.random() * 900;
    if (x > -430 && x < 5 && z > -250 && z < 290) continue;
    if (x > 160 && z > 160) continue;
    if (x > -780 && x < -80 && z > 320 && z < 490) continue;
    if (z < -220) continue; // Alpine Pass uses dedicated tiered Pine trees!
    const close = findClosestSample(x, z);
    const dist = Math.sqrt(close.distSq);
    if (dist < roadHalfWidth + 8.5 || dist > 320) continue;
    const y = getTerrainHeight(x, z);
    if (y < -1.5) continue;

    const scale = 0.82 + Math.random() * 0.42;
    dummy.position.set(x, y, z);
    dummy.rotation.set(0, Math.random() * Math.PI * 2, 0);
    dummy.scale.set(scale, scale * (0.88 + Math.random() * 0.25), scale);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(tPlaced, dummy.matrix);
    branchInst.setMatrixAt(tPlaced, dummy.matrix);
    lobeMainInst.setMatrixAt(tPlaced, dummy.matrix);
    lobeSideInst.setMatrixAt(tPlaced, dummy.matrix);
    lobeTopInst.setMatrixAt(tPlaced, dummy.matrix);
    tint.setHSL(0.28 + (Math.random() - 0.5) * 0.08, 0.36, 0.26 + Math.random() * 0.12);
    lobeMainInst.setColorAt(tPlaced, tint);
    lobeSideInst.setColorAt(tPlaced, tint);
    lobeTopInst.setColorAt(tPlaced, tint);
    tPlaced++;
  }
  [trunkInst, branchInst, lobeMainInst, lobeSideInst, lobeTopInst].forEach((inst) => {
    inst.count = tPlaced;
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    inst.computeBoundingSphere();
  });
  group.add(trunkInst, branchInst, lobeMainInst, lobeSideInst, lobeTopInst);

  // Alpine Pass Tiered Organic Pine Trees (stacked displaced bough tiers, zero raw cones)
  const pineCount = 95;
  const pineLeafMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1f452d, roughness: 0.88 }));
  applyEnvShader(pineLeafMat, { windAmp: 0.025, windBaseY: 1.5, snowStrength: 0.78 });
  const pineTier1Geo = trackGeo(createDisplacedFoliageGeo(1.9, 1, 2.3));
  pineTier1Geo.scale(1, 0.55, 1);
  pineTier1Geo.translate(0, 3.2, 0);
  const pineTier2Geo = trackGeo(createDisplacedFoliageGeo(1.45, 1, 5.1));
  pineTier2Geo.scale(1, 0.58, 1);
  pineTier2Geo.translate(0, 4.7, 0);
  const pineTier3Geo = trackGeo(createDisplacedFoliageGeo(0.95, 1, 7.9));
  pineTier3Geo.scale(1, 0.65, 1);
  pineTier3Geo.translate(0, 6.0, 0);
  const pineTrunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, pineCount);
  const pineT1Inst = new THREE.InstancedMesh(pineTier1Geo, pineLeafMat, pineCount);
  const pineT2Inst = new THREE.InstancedMesh(pineTier2Geo, pineLeafMat, pineCount);
  const pineT3Inst = new THREE.InstancedMesh(pineTier3Geo, pineLeafMat, pineCount);
  let pinePlaced = 0;
  attempts = 0;
  while (pinePlaced < pineCount && attempts < 1400) {
    attempts++;
    const x = -220 + Math.random() * 680;
    const z = -640 + Math.random() * 410;
    const close = findClosestSample(x, z);
    const dist = Math.sqrt(close.distSq);
    if (dist < roadHalfWidth + 8.5 || dist > 300) continue;
    const y = getTerrainHeight(x, z);
    if (y < -1.0) continue;
    const sc = 0.85 + Math.random() * 0.55;
    dummy.position.set(x, y, z);
    dummy.rotation.set(0, Math.random() * Math.PI * 2, 0);
    dummy.scale.set(sc, sc * (0.95 + Math.random() * 0.35), sc);
    dummy.updateMatrix();
    pineTrunkInst.setMatrixAt(pinePlaced, dummy.matrix);
    pineT1Inst.setMatrixAt(pinePlaced, dummy.matrix);
    pineT2Inst.setMatrixAt(pinePlaced, dummy.matrix);
    pineT3Inst.setMatrixAt(pinePlaced, dummy.matrix);
    pinePlaced++;
  }
  [pineTrunkInst, pineT1Inst, pineT2Inst, pineT3Inst].forEach((inst) => {
    inst.count = pinePlaced;
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
  });
  group.add(pineTrunkInst, pineT1Inst, pineT2Inst, pineT3Inst);

  // Red-Rock Desert Saguaro Cacti
  const cactusCount = 48;
  const cactusMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b6e38, roughness: 0.82 }));
  const cactusBodyGeo = trackGeo(new THREE.CapsuleGeometry(0.28, 2.4, 5, 8));
  cactusBodyGeo.translate(0, 1.4, 0);
  const cactusArmGeo = trackGeo(new THREE.CapsuleGeometry(0.18, 0.8, 4, 8));
  cactusArmGeo.rotateZ(Math.PI / 3);
  cactusArmGeo.translate(0.45, 1.65, 0);
  const cactusBodyInst = new THREE.InstancedMesh(cactusBodyGeo, cactusMat, cactusCount);
  const cactusArmInst = new THREE.InstancedMesh(cactusArmGeo, cactusMat, cactusCount);
  let cPlaced = 0;
  attempts = 0;
  while (cPlaced < cactusCount && attempts < 700) {
    attempts++;
    const x = 165 + Math.random() * 420;
    const z = 180 + Math.random() * 420;
    const close = findClosestSample(x, z);
    if (Math.sqrt(close.distSq) < roadHalfWidth + 10) continue;
    const y = getTerrainHeight(x, z);
    const sc = 0.78 + Math.random() * 0.55;
    dummy.position.set(x, y, z);
    dummy.rotation.set(0, Math.random() * Math.PI * 2, 0);
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    cactusBodyInst.setMatrixAt(cPlaced, dummy.matrix);
    cactusArmInst.setMatrixAt(cPlaced, dummy.matrix);
    cPlaced++;
  }
  cactusBodyInst.count = cPlaced;
  cactusArmInst.count = cPlaced;
  cactusBodyInst.instanceMatrix.needsUpdate = true;
  cactusArmInst.instanceMatrix.needsUpdate = true;
  cactusBodyInst.computeBoundingSphere();
  cactusArmInst.computeBoundingSphere();
  detailPropsGroup.add(cactusBodyInst, cactusArmInst);

  // Roadside Shrubs & Meadow Wildflower Clusters
  const shrubCount = 180;
  const shrubGeo = trackGeo(createDisplacedFoliageGeo(0.75, 1, 4.4));
  shrubGeo.translate(0, 0.45, 0);
  const shrubInst = new THREE.InstancedMesh(shrubGeo, leafMat, shrubCount);
  const flowerGeo = trackGeo(new THREE.DodecahedronGeometry(0.18, 0));
  flowerGeo.translate(0, 0.25, 0);
  const flowerMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.75 }));
  const flowerInst = new THREE.InstancedMesh(flowerGeo, flowerMat, 140);
  let sPlaced = 0;
  let flPlaced = 0;
  for (let i = 0; i < shrubCount; i++) {
    const sIdx = Math.floor((i / shrubCount) * SAMPLE_COUNT);
    const s = samples[sIdx];
    const side = i % 2 === 0 ? 1 : -1;
    const p = s.position.clone().addScaledVector(s.right, side * (roadHalfWidth + 3.4 + Math.random() * 3.5));
    if (p.x > -420 && p.x < 0 && p.z > -240 && p.z < 280) continue;
    const y = getTerrainHeight(p.x, p.z);
    if (y < -1.2) continue;
    const sc = 0.65 + Math.random() * 0.55;
    dummy.position.set(p.x, y, p.z);
    dummy.rotation.set(0, Math.random() * Math.PI * 2, 0);
    dummy.scale.set(sc * 1.25, sc * 0.8, sc * 1.15);
    dummy.updateMatrix();
    shrubInst.setMatrixAt(sPlaced, dummy.matrix);
    tint.setHSL(0.24 + Math.random() * 0.08, 0.38, 0.25 + Math.random() * 0.12);
    shrubInst.setColorAt(sPlaced, tint);
    sPlaced++;

    if (flPlaced < 140 && p.z > -220 && p.x < 250) {
      dummy.position.set(p.x + (Math.random() - 0.5) * 2.2, y, p.z + (Math.random() - 0.5) * 2.2);
      dummy.scale.set(1, 0.9, 1);
      dummy.updateMatrix();
      flowerInst.setMatrixAt(flPlaced, dummy.matrix);
      const flCols = [0xfbbf24, 0xf43f5e, 0xa855f7, 0x38bdf8];
      tint.setHex(flCols[flPlaced % flCols.length]);
      flowerInst.setColorAt(flPlaced, tint);
      flPlaced++;
    }
  }
  shrubInst.count = sPlaced;
  shrubInst.instanceMatrix.needsUpdate = true;
  if (shrubInst.instanceColor) shrubInst.instanceColor.needsUpdate = true;
  shrubInst.computeBoundingSphere();
  flowerInst.count = flPlaced;
  flowerInst.instanceMatrix.needsUpdate = true;
  if (flowerInst.instanceColor) flowerInst.instanceColor.needsUpdate = true;
  flowerInst.computeBoundingSphere();
  group.add(shrubInst);
  detailPropsGroup.add(flowerInst);

  // Jagged Stratified Desert & Alpine Boulders / Mesas (displaced polyhedral rock, zero raw cylinders)
  const mesaCount = 65;
  const rockGeo = trackGeo(createJaggedRockGeo(4.8));
  const rockMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.rockAlbedo,
      normalMap: textures.rockNormal,
      normalScale: new THREE.Vector2(1.1, 1.1),
      roughness: 0.92,
    }),
  );
  applyEnvShader(rockMat, { snowStrength: 0.72 });
  const mesaInst = new THREE.InstancedMesh(rockGeo, rockMat, mesaCount);
  let mPlaced = 0;
  attempts = 0;
  while (mPlaced < mesaCount && attempts < 850) {
    attempts++;
    const x = 140 + Math.random() * 500;
    const z = (Math.random() < 0.7 ? 170 + Math.random() * 450 : -560 + Math.random() * 260);
    if (x > 240 && x < 350 && z > 460 && z < 550) continue;
    const close = findClosestSample(x, z);
    if (Math.sqrt(close.distSq) < roadHalfWidth + 13) continue;
    const y = getTerrainHeight(x, z);
    const s = 0.75 + Math.random() * 2.1;
    dummy.position.set(x, y + s * 1.4, z);
    dummy.rotation.set(Math.random() * 0.2, Math.random() * Math.PI * 2, Math.random() * 0.2);
    dummy.scale.set(s * 1.45, s * 1.15, s * 1.25);
    dummy.updateMatrix();
    mesaInst.setMatrixAt(mPlaced, dummy.matrix);
    tint.setHSL(z < -200 ? 0.08 : 0.06, z < -200 ? 0.14 : 0.48, z < -200 ? 0.42 : 0.48 + Math.random() * 0.14);
    mesaInst.setColorAt(mPlaced, tint);
    mPlaced++;
  }
  mesaInst.count = mPlaced;
  mesaInst.instanceMatrix.needsUpdate = true;
  if (mesaInst.instanceColor) mesaInst.instanceColor.needsUpdate = true;
  mesaInst.computeBoundingSphere();
  group.add(mesaInst);

  // Coastal Palm Trees with Real Arched Radiating Fronds (ZERO Cones!)
  const palmCount = 44;
  const palmTrunkGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.34, 7.6, 8));
  palmTrunkGeo.translate(0, 3.8, 0);
  const frondGeo = trackGeo(createPalmFrondGeo());
  const palmCrownMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.74, side: THREE.DoubleSide }));
  applyEnvShader(palmCrownMat, { windAmp: 0.065, windBaseY: 0.0 });
  const palmTrunkInst = new THREE.InstancedMesh(palmTrunkGeo, trunkMat, palmCount);
  const frondsPerPalm = 6;
  const palmFrondInst = new THREE.InstancedMesh(frondGeo, palmCrownMat, palmCount * frondsPerPalm);
  let pPlaced = 0;
  let fSlot = 0;
  for (let i = 0; i < 280 && pPlaced < palmCount; i++) {
    const px = 415 + Math.random() * 55;
    const pz = -150 + Math.random() * 340;
    if (Math.abs(pz - 35) < 18) continue;
    const close = findClosestSample(px, pz);
    if (Math.sqrt(close.distSq) < roadHalfWidth + 6) continue;
    const py = getTerrainHeight(px, pz);
    if (py < -1.8) continue;
    const sc = 0.85 + Math.random() * 0.4;
    const yawBase = Math.random() * Math.PI * 2;
    dummy.position.set(px, py, pz);
    dummy.rotation.set(0.05, yawBase, 0.04);
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    palmTrunkInst.setMatrixAt(pPlaced, dummy.matrix);

    for (let f = 0; f < frondsPerPalm; f++) {
      const fYaw = yawBase + (f / frondsPerPalm) * Math.PI * 2;
      dummy.position.set(px, py + 7.45 * sc, pz);
      dummy.rotation.set(0.14 * (f % 2 === 0 ? 1 : -1), fYaw, 0.12);
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      palmFrondInst.setMatrixAt(fSlot++, dummy.matrix);
    }
    pPlaced++;
  }
  palmTrunkInst.count = pPlaced;
  palmFrondInst.count = fSlot;
  palmTrunkInst.instanceMatrix.needsUpdate = true;
  palmFrondInst.instanceMatrix.needsUpdate = true;
  palmTrunkInst.computeBoundingSphere();
  palmFrondInst.computeBoundingSphere();
  group.add(palmTrunkInst, palmFrondInst);

  return {
    group,
    detailPropsGroup,
    curve,
    samples,
    sprintWaypoints,
    offroadWaypoints,
    mountainWaypoints,
    dragStart,
    dragFinish,
    totalLength,
    roadHalfWidth,
    startLights,
    roadMaterial,
    cityRoadMaterial,
    dirtRoadMaterial,
    puddleGroup,
    cityWindowMaterial,
    lampBulbMaterial,
    lampPoolMaterial,
    windTimeUniform,
    waterTimeUniform,
    snowCoverUniform,
    trafficSignals,
    pois,
    minimapPoints,
    cityRoads,
    speedTraps,
    ramps,
    getBiomeAt,
    getSurfaceAt: (x: number, z: number, hintIdx?: number) => {
      const c = findClosestSample(x, z, hintIdx);
      const dist = Math.sqrt(c.distSq);
      const onCircuit = dist <= roadHalfWidth + curbWidth + 0.5;
      const onExtra = isOnExtraAsphalt(x, z);
      const baseHeight = onCircuit
        ? samples[c.index].position.y
        : onExtra
          ? x > 465 && Math.abs(z - 35) < 16
            ? 0.25
            : 0.08
          : getTerrainHeight(x, z);

      let rampHeight = -Infinity;
      for (const r of ramps) {
        const dx = x - r.position.x;
        const dz = z - r.position.z;
        const fwdDot = dx * r.forward.x + dz * r.forward.z;
        const rightX = -r.forward.z;
        const rightZ = r.forward.x;
        const latDot = Math.abs(dx * rightX + dz * rightZ);
        if (latDot <= r.halfWidth && fwdDot >= -r.length * 0.5 && fwdDot <= r.length * 0.5) {
          const frac = (fwdDot + r.length * 0.5) / r.length;
          rampHeight = Math.max(rampHeight, r.position.y + frac * r.height);
        }
      }

      return {
        height: Math.max(baseHeight, rampHeight),
        onRoad: onCircuit || onExtra,
        sampleIndex: c.index,
        lateralOffset: c.lateralOffset,
      };
    },
    findClosestSampleIndex: findClosestSample,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

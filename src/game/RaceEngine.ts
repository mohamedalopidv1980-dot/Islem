import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { FXAAShader } from 'three/addons/shaders/FXAAShader.js';
import {
  AIDifficulty,
  BiomeName,
  CameraMode,
  CarSpec,
  ChampionshipState,
  GamePhase,
  GameSettings,
  GraphicsQuality,
  HudSnapshot,
  InputState,
  OnlinePlayerTelemetry,
  RaceMode,
  TimePreset,
  WeatherMode,
} from './types';
import { CAR_CATALOG } from './carsCatalog';
import { RaceAudioEngine } from './audio';
import { createProceduralTextures, ProceduralTextureSet } from './textures';
import { buildProceduralCar, CarRig } from './carBuilder';
import { buildCarFromGlbBuffer, exportCarToGlb, getCustomGlbBuffer, setCustomGlbBuffer } from './gltfCarLoader';
import { buildHorizonCircuit, TrackData } from './trackBuilder';

const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _v3 = new THREE.Vector3();
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _camTarget = new THREE.Vector3();
const _camDesired = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();
const _dummy = new THREE.Object3D();
const _pColor = new THREE.Color();
const _cTopDay = new THREE.Color(0x1e40af);
const _cMidDay = new THREE.Color(0x60a5fa);
const _cBotDay = new THREE.Color(0xfef3c7);
const _cTopSunset = new THREE.Color(0x1e1b4b);
const _cMidSunset = new THREE.Color(0xc2410c);
const _cBotSunset = new THREE.Color(0xfbbf24);
const _cTopNight = new THREE.Color(0x030712);
const _cMidNight = new THREE.Color(0x0f172a);
const _cBotNight = new THREE.Color(0x1e293b);
const _cSkyFogDay = new THREE.Color(0xd9e8f7);
const _cSkyFogSunset = new THREE.Color(0xf59e72);
const _cSkyFogNight = new THREE.Color(0x090f1d);
const _cFogRain = new THREE.Color(0x64748b);
const _cFogCloudy = new THREE.Color(0x94a3b8);
const _cFogSnow = new THREE.Color(0xdbeafe);
const _cFogHeavy = new THREE.Color(0x94a3b8);
const _cWork1 = new THREE.Color();
const _cWork2 = new THREE.Color();
const _cWork3 = new THREE.Color();
const _cSunDay = new THREE.Color(0xfff1d6);
const _cSunSunset = new THREE.Color(0xff9248);
const _cSunNight = new THREE.Color(0x93c5fd);

const CinematicPostShader = {
  uniforms: {
    tDiffuse: { value: null },
    uMotionBlur: { value: 0.0 },
    uDofAmount: { value: 0.0 },
    uColorGrade: { value: 1.0 },
    uVignette: { value: 0.22 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uMotionBlur;
    uniform float uDofAmount;
    uniform float uColorGrade;
    uniform float uVignette;
    varying vec2 vUv;
    void main() {
      vec2 dir = vUv - vec2(0.5);
      float dist = length(dir);
      float blurAmp = uMotionBlur * smoothstep(0.14, 0.72, dist) * 0.022;
      float dofAmp = uDofAmount * smoothstep(0.24, 0.74, dist) * 0.0045;
      vec4 col;
      if (blurAmp < 0.0002 && dofAmp < 0.0002) {
        col = texture2D(tDiffuse, vUv);
      } else {
        vec4 sum = texture2D(tDiffuse, vUv) * 0.34;
        vec2 stepDir = dir * blurAmp;
        sum += texture2D(tDiffuse, vUv - stepDir * 0.45) * 0.22;
        sum += texture2D(tDiffuse, vUv - stepDir * 0.90) * 0.16;
        sum += texture2D(tDiffuse, vUv + vec2(dofAmp, dofAmp * 0.6)) * 0.14;
        sum += texture2D(tDiffuse, vUv - vec2(dofAmp, -dofAmp * 0.6)) * 0.14;
        col = sum;
      }

      if (uColorGrade > 0.01) {
        // Subtle S-curve contrast & saturation lift without blowing out highlights
        vec3 graded = col.rgb;
        float luma = dot(graded, vec3(0.2126, 0.7152, 0.0722));
        graded = mix(vec3(luma), graded, 1.08);
        graded = mix(graded, smoothstep(0.0, 1.0, graded), 0.14);
        col.rgb = mix(col.rgb, graded, uColorGrade);
      }

      float vig = 1.0 - smoothstep(0.45, 0.96, dist) * uVignette;
      col.rgb *= vig;
      gl_FragColor = col;
    }
  `,
};

export const DRIFT_CHALLENGE_DURATION_MS = 90000;

export type RaceEngineEvent =
  | {
      type: 'race_finish';
      mode: RaceMode;
      position: number;
      skillScore: number;
      bestLapMs: number | null;
      totalTimeMs: number;
      championshipCompleted?: boolean;
      championshipWinner?: boolean;
    }
  | { type: 'drift_banked'; points: number }
  | { type: 'speed_trap'; speedKmh: number; trapName: string }
  | { type: 'biome_visit'; biome: BiomeName }
  | { type: 'secret_found'; secretId: string; label: string }
  | { type: 'enter_garage' }
  | { type: 'airborne' }
  | { type: 'distance_tick'; meters: number; isNight: boolean; isRaining: boolean };

interface ParticleSlot {
  active: boolean;
  life: number;
  maxLife: number;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  size: number;
  colorHex: number;
}

interface RainDrop {
  x: number;
  y: number;
  z: number;
  speed: number;
}

interface RivalState {
  name: string;
  rig: CarRig;
  spec: CarSpec;
  sampleProgress: number;
  waypointIdx: number;
  lap: number;
  laneOffset: number;
  targetLaneOffset: number;
  speed: number;
  baseSpeedFactor: number;
  pos: THREE.Vector3;
  yaw: number;
  wheelSpin: number;
  finished: boolean;
}

interface TrafficCar {
  x: number;
  z: number;
  axis: 'x' | 'z';
  dir: 1 | -1;
  roadCoord: number;
  speed: number;
  maxSpeed: number;
  colorHex: number;
  wheelSpin: number;
}

interface PedestrianSlot {
  x: number;
  z: number;
  axis: 'x' | 'z';
  dir: 1 | -1;
  minBound: number;
  maxBound: number;
  phase: number;
}

interface RemoteCarSlot {
  id: string;
  name: string;
  carId: string;
  colorHex: number;
  rig: CarRig;
  targetPos: THREE.Vector3;
  currentPos: THREE.Vector3;
  targetYaw: number;
  currentYaw: number;
  speed: number;
  lap: number;
  progress: number;
  lastSeen: number;
}

const CITY_BLOCKS: readonly [number, number][] = [
  [-68, -40], [-68, 120],
  [-195, -40], [-195, 120],
  [-318, -40], [-318, 120],
  [-195, -205], [-318, -205],
  [-195, 285], [-318, 285],
];

const RIVAL_NAMES = ['L. Rossi', 'K. Takahashi', 'M. Vance', 'S. Lindqvist'];

export class RaceEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private composer: EffectComposer | null = null;
  private bloomPass: UnrealBloomPass | null = null;
  private fxPass: ShaderPass | null = null;
  private fxaaPass: ShaderPass | null = null;
  private motionBlurEnabled = true;
  private depthOfFieldEnabled = false;
  private postProcessingEnabled = true;
  private textureQuality: GraphicsQuality = 'high';
  private shadowQuality: 'off' | GraphicsQuality = 'high';
  private resolutionScale = 1.0;
  private antiAliasing = true;
  private viewDistance: 'near' | 'medium' | 'far' | 'ultra' = 'far';
  private effectsQuality: GraphicsQuality = 'high';
  private reflectionQuality: GraphicsQuality = 'high';
  private cubeRT: THREE.WebGLCubeRenderTarget | null = null;
  private cubeCam: THREE.CubeCamera | null = null;
  private cubeUpdateCounter = 0;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private hemiLight: THREE.HemisphereLight;
  private sunLight: THREE.DirectionalLight;
  private rimLight: THREE.DirectionalLight;
  private headlightLeft: THREE.SpotLight;
  private headlightLeftTarget: THREE.Object3D;
  private headlightRight: THREE.SpotLight;
  private headlightRightTarget: THREE.Object3D;
  private sunGlareSprite: THREE.Sprite;
  private isSoftwareGl: boolean;
  private graphicsQuality: GraphicsQuality = 'high';
  private textures: ProceduralTextureSet;
  private track: TrackData;
  private audio: RaceAudioEngine;

  private playerRig: CarRig;
  private selectedCar: CarSpec = CAR_CATALOG[0];
  private rivals: RivalState[] = [];
  private remoteCars = new Map<string, RemoteCarSlot>();

  // Living World: Traffic + Pedestrians + Active Waypoint Beacon
  private trafficCars: TrafficCar[] = [];
  private trafficBodyInst: THREE.InstancedMesh;
  private trafficCabinInst: THREE.InstancedMesh;
  private trafficWheelInst: THREE.InstancedMesh;
  private trafficTailInst: THREE.InstancedMesh;
  private pedestrians: PedestrianSlot[] = [];
  private pedInst: THREE.InstancedMesh;
  private pedHeadInst: THREE.InstancedMesh;
  private trafficSignalTimer = 0;
  private waypointBeacon: THREE.Mesh;

  private particleMesh: THREE.InstancedMesh;
  private particles: ParticleSlot[] = [];
  private particleCursor = 0;

  private skidMesh: THREE.InstancedMesh;
  private skidCursor = 0;
  private skidCooldown = 0;

  private rainMesh: THREE.InstancedMesh;
  private rainDrops: RainDrop[] = [];
  private snowMesh: THREE.InstancedMesh;
  private snowFlakes: { x: number; y: number; z: number; speed: number; phase: number }[] = [];
  private stormFlash = 0;
  private stormNextTimer = 4.2;

  private phase: GamePhase = 'title';
  private mode: RaceMode = 'freeroam';
  private activeEventMode: RaceMode = 'freeroam';
  private aiDifficulty: AIDifficulty = 'pro';
  private cameraMode: CameraMode = 'chase';
  private cameraTransitionTimer = 0;
  private weather: WeatherMode = 'clear';
  private timePreset: TimePreset = 'auto';
  private timeOfDayHours = 15.2;
  private targetTimeHours: number | null = null;
  private totalLaps = 3;

  private championship: ChampionshipState | null = null;
  private discoveredSecrets = new Set<string>();
  private nearGarage = false;
  private nearGasStation = false;
  private garagePromptCooldown = 0;

  private playerPos = new THREE.Vector3();
  private playerVel = new THREE.Vector3();
  private playerVy = 0;
  private isAirborne = false;
  private prevGroundY = 0;
  private suspOffset = 0;
  private suspVel = 0;
  private playerYaw = 0;
  private steerAngle = 0;
  private wheelSpin = 0;
  private bodyRoll = 0;
  private bodyPitch = 0;
  private rigGeneration = 0;
  private garageStageGroup: THREE.Group;
  private garageTurnTable: THREE.Mesh;
  private showroomReflector: Reflector | null = null;
  private garageFloorFallback: THREE.Mesh | null = null;
  private garageInteriorView = false;
  private garageGeos: THREE.BufferGeometry[] = [];
  private garageMats: THREE.Material[] = [];
  private garageTextures: THREE.Texture[] = [];
  private nitroAmount = 100;
  private nitroActive = false;
  private fuelAmount = 100;
  private manualGearbox = false;
  private manualGear = 1;
  private drifting = false;
  private isOffroad = false;
  private currentBiome: BiomeName = 'Horizon Festival';
  private driftPointsPending = 0;
  private skillScore = 0;
  private skillBanner: string | null = null;
  private skillBannerTimer = 0;

  private playerSampleIdx = 0;
  private activeWaypointIdx = 0;
  private playerLap = 1;
  private passedCheck1 = false;
  private passedCheck2 = false;
  private wrongWay = false;
  private lapTimeMs = 0;
  private bestLapMs: number | null = null;
  private totalTimeMs = 0;

  private speedTrapCooldowns: Record<string, number> = {};
  private distanceTickAccum = 0;

  private countdownTimer = 0;
  private lastCountdownBeep = -1;
  private hitstopTimer = 0;
  private shakeIntensity = 0;
  private nearMissCooldown = 0;

  // Title / 3D Garage / Free Camera Orbit Controls
  private camCurrentPos = new THREE.Vector3();
  private camCurrentLook = new THREE.Vector3();
  private titleOrbitAngle = 0.62;
  private titleOrbitPitch = 0.24;
  private titleOrbitRadius = 6.9;
  private freeCamYawOffset = 0.35;
  private freeCamPitch = 0.22;
  private freeCamRadius = 7.4;
  private garageOrbitActive = false;
  private isDraggingOrbit = false;
  private dragLastX = 0;
  private dragLastY = 0;
  private currentFov = 60;

  private onlineRoomCode: string | null = null;
  private onTelemetrySync?: (data: Omit<OnlinePlayerTelemetry, 'id' | 'name'>) => void;
  private telemetrySyncAccum = 0;

  private input: InputState = {
    throttle: false,
    brake: false,
    steerLeft: false,
    steerRight: false,
    steerAnalog: 0,
    drift: false,
    nitro: false,
  };

  private clock = new THREE.Clock();
  private elapsedTime = 0;
  private frameId = 0;
  private disposed = false;
  private hudEmitAccum = 0;
  private onHudUpdate: (snapshot: HudSnapshot) => void;
  private onPhaseChange?: (phase: GamePhase) => void;
  private onGameEvent?: (event: RaceEngineEvent) => void;

  private skyMesh: THREE.Mesh;
  private skyMat: THREE.ShaderMaterial;
  private cloudInst: THREE.InstancedMesh;
  private cloudSlots: { x: number; y: number; z: number; sx: number; sy: number; speed: number }[] = [];
  private moonMesh: THREE.Mesh;
  private moonHalo: THREE.Sprite;
  private fogExp: THREE.FogExp2;
  private studioEnvRT: THREE.WebGLRenderTarget;
  private outdoorEnvRT: THREE.WebGLRenderTarget;

  constructor(
    container: HTMLElement,
    onHudUpdate: (snapshot: HudSnapshot) => void,
    onPhaseChange?: (phase: GamePhase) => void,
    onGameEvent?: (event: RaceEngineEvent) => void,
  ) {
    this.container = container;
    this.onHudUpdate = onHudUpdate;
    this.onPhaseChange = onPhaseChange;
    this.onGameEvent = onGameEvent;
    this.audio = new RaceAudioEngine();
    this.audio.setCarCategory(this.selectedCar.category, this.selectedCar.isElectric);

    this.isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.9;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(width, height);

    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.addEventListener('pointerdown', this.handleCanvasPointerDown);
    window.addEventListener('pointermove', this.handleCanvasPointerMove);
    window.addEventListener('pointerup', this.handleCanvasPointerUp);
    this.renderer.domElement.addEventListener('wheel', this.handleCanvasWheel, { passive: true });

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xd9e8f7);
    this.fogExp = new THREE.FogExp2(0xd9e8f7, 0.00095);
    this.scene.fog = this.fogExp;

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.studioEnvRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.outdoorEnvRT = this.buildOutdoorEnvironmentRT(pmrem);
    this.scene.environment = this.outdoorEnvRT.texture;
    this.scene.environmentIntensity = 0.62;
    pmrem.dispose();

    // Dynamic Sky Dome
    const sunDir = new THREE.Vector3(110, 88, 80).normalize();
    const skyGeo = new THREE.SphereGeometry(1600, 32, 20);
    this.skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color(0x1e40af) },
        midColor: { value: new THREE.Color(0x60a5fa) },
        bottomColor: { value: new THREE.Color(0xfef3c7) },
        sunDir: { value: sunDir },
        starIntensity: { value: 0.0 },
        cloudTint: { value: new THREE.Color(0xfaf8f5) },
        time: { value: 0 },
      },
      vertexShader: `
        varying vec3 vLocalDir;
        void main() {
          vLocalDir = normalize(position);
          vec4 wp = modelMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 midColor;
        uniform vec3 bottomColor;
        uniform vec3 sunDir;
        uniform float starIntensity;
        uniform vec3 cloudTint;
        uniform float time;
        varying vec3 vLocalDir;

        float hash31(vec3 p) {
          p = fract(p * 0.1031);
          p += dot(p, p.yzx + 33.33);
          return fract((p.x + p.y) * p.z);
        }

        void main() {
          vec3 d = normalize(vLocalDir);
          float h = d.y;
          vec3 col = mix(bottomColor, midColor, smoothstep(-0.04, 0.24, h));
          col = mix(col, topColor, smoothstep(0.24, 0.82, h));

          float sunVis = smoothstep(-0.08, 0.14, sunDir.y);
          float sunDot = max(dot(d, normalize(sunDir)), 0.0);
          col += vec3(1.0, 0.72, 0.38) * pow(sunDot, 10.0) * 0.42 * sunVis;
          col += vec3(1.0, 0.96, 0.86) * smoothstep(0.9980, 0.9994, sunDot) * 1.45 * sunVis;

          if (starIntensity > 0.01 && h > 0.04) {
            vec3 cell = floor(d * 140.0);
            float starVal = hash31(cell);
            float sparkle = smoothstep(0.992, 0.999, starVal);
            col += vec3(0.85, 0.92, 1.0) * sparkle * starIntensity * smoothstep(0.04, 0.35, h);
          }

          float c = sin(d.x * 9.0 + time * 0.025) * cos(d.z * 7.0 - time * 0.018);
          float cloudMask = smoothstep(0.08, 0.45, h) * (1.0 - smoothstep(0.55, 0.92, h));
          col = mix(col, cloudTint, max(0.0, c) * 0.16 * cloudMask);

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.skyMesh = new THREE.Mesh(skyGeo, this.skyMat);
    this.scene.add(this.skyMesh);

    this.camera = new THREE.PerspectiveCamera(60, width / height, 0.2, 2100);

    // 3-Point Outdoor Lighting Rig (calibrated to prevent white blowout)
    this.hemiLight = new THREE.HemisphereLight(0x8bb8e8, 0x6b5b49, 0.44);
    this.scene.add(this.hemiLight);

    const sun = new THREE.DirectionalLight(0xfff0d6, 1.45);
    sun.position.set(110, 140, 80);
    sun.castShadow = !this.isSoftwareGl;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.radius = 2.6;
    const d = 46;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.camera.near = 10;
    sun.shadow.camera.far = 340;
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.025;
    this.scene.add(sun);
    this.scene.add(sun.target);
    this.sunLight = sun;

    this.rimLight = new THREE.DirectionalLight(0xa5d8ff, 0.24);
    this.rimLight.position.set(-90, 40, -120);
    this.scene.add(this.rimLight);

    this.headlightLeftTarget = new THREE.Object3D();
    this.headlightRightTarget = new THREE.Object3D();
    this.scene.add(this.headlightLeftTarget, this.headlightRightTarget);
    this.headlightLeft = new THREE.SpotLight(0xfff7e6, 0, 82, Math.PI * 0.2, 0.5, 1.2);
    this.headlightLeft.target = this.headlightLeftTarget;
    this.headlightRight = new THREE.SpotLight(0xfff7e6, 0, 82, Math.PI * 0.2, 0.5, 1.2);
    this.headlightRight.target = this.headlightRightTarget;
    this.scene.add(this.headlightLeft, this.headlightRight);

    const maxAniso = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    this.textures = createProceduralTextures(maxAniso);

    // 3D Moon & Soft Atmospheric Halo
    this.moonMesh = new THREE.Mesh(
      new THREE.SphereGeometry(22, 24, 16),
      new THREE.MeshBasicMaterial({ color: 0xe2e8f0, fog: false }),
    );
    this.moonMesh.visible = false;
    this.scene.add(this.moonMesh);

    this.moonHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.textures.sunFlare,
        color: 0x93c5fd,
        transparent: true,
        opacity: 0.28,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      }),
    );
    this.moonHalo.scale.set(160, 160, 1);
    this.moonHalo.visible = false;
    this.scene.add(this.moonHalo);

    // 3D Drifting Volumetric Sky Cloud Layer
    const CLOUD_COUNT = 64;
    const cloudGeo = new THREE.PlaneGeometry(1, 1);
    const cloudMat = new THREE.MeshBasicMaterial({
      map: this.textures.cloudPuff,
      color: 0xf8fafc,
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
      fog: false,
      side: THREE.DoubleSide,
    });
    this.cloudInst = new THREE.InstancedMesh(cloudGeo, cloudMat, CLOUD_COUNT);
    this.cloudInst.frustumCulled = false;
    for (let i = 0; i < CLOUD_COUNT; i++) {
      const angle = (i / CLOUD_COUNT) * Math.PI * 2 + (i % 5) * 0.17;
      const dist = 260 + ((i * 97) % 660);
      this.cloudSlots.push({
        x: Math.cos(angle) * dist,
        y: 135 + (i % 7) * 14,
        z: Math.sin(angle) * dist,
        sx: 90 + (i % 5) * 24,
        sy: 34 + (i % 4) * 8,
        speed: 1.8 + (i % 4) * 0.7,
      });
    }
    this.scene.add(this.cloudInst);

    const glareMat = new THREE.SpriteMaterial({
      map: this.textures.sunFlare,
      color: 0xfff4d6,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    });
    this.sunGlareSprite = new THREE.Sprite(glareMat);
    this.sunGlareSprite.scale.set(240, 240, 1);
    this.scene.add(this.sunGlareSprite);

    this.track = buildHorizonCircuit(this.textures);
    this.scene.add(this.track.group);

    // Waypoint Checkpoint Beacon for Sprint / Offroad / Drag
    this.waypointBeacon = new THREE.Mesh(
      new THREE.CylinderGeometry(3.2, 3.2, 18, 16, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0x06b6d4,
        transparent: true,
        opacity: 0.34,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    this.waypointBeacon.visible = false;
    this.scene.add(this.waypointBeacon);

    // AI City Traffic Vehicles (Sculpted Multi-Part Sedan Silhouettes + 4 Wheels + Taillight Bar)
    const TRAFFIC_COUNT = 16;
    const bodyShape = new THREE.Shape();
    bodyShape.moveTo(-2.12, 0.24);
    bodyShape.lineTo(-2.08, 0.78);
    bodyShape.lineTo(-1.52, 0.86);
    bodyShape.lineTo(0.85, 0.86);
    bodyShape.lineTo(1.94, 0.68);
    bodyShape.lineTo(2.15, 0.46);
    bodyShape.lineTo(2.10, 0.22);
    bodyShape.closePath();
    const tBodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
      depth: 1.78,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.06,
      bevelSegments: 2,
    });
    tBodyGeo.translate(0, 0, -0.89);
    tBodyGeo.rotateY(Math.PI / 2);

    const cabinShape = new THREE.Shape();
    cabinShape.moveTo(-1.46, 0.82);
    cabinShape.lineTo(-0.78, 1.32);
    cabinShape.lineTo(0.24, 1.32);
    cabinShape.lineTo(0.92, 0.82);
    cabinShape.closePath();
    const tCabinGeo = new THREE.ExtrudeGeometry(cabinShape, {
      depth: 1.44,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.05,
      bevelSegments: 2,
    });
    tCabinGeo.translate(0, 0, -0.72);
    tCabinGeo.rotateY(Math.PI / 2);

    const tWheelGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.24, 16);
    tWheelGeo.rotateZ(Math.PI / 2);
    const tTailGeo = new THREE.BoxGeometry(1.52, 0.1, 0.06);

    const tBodyMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.26,
      metalness: 0.55,
      clearcoat: 0.85,
      clearcoatRoughness: 0.14,
    });
    const tCabinMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      roughness: 0.08,
      metalness: 0.85,
      clearcoat: 1.0,
    });
    const tWheelMat = new THREE.MeshStandardMaterial({
      color: 0x1e2430,
      roughness: 0.78,
      metalness: 0.22,
    });
    const tTailMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: 1.25,
    });

    this.trafficBodyInst = new THREE.InstancedMesh(tBodyGeo, tBodyMat, TRAFFIC_COUNT);
    this.trafficCabinInst = new THREE.InstancedMesh(tCabinGeo, tCabinMat, TRAFFIC_COUNT);
    this.trafficWheelInst = new THREE.InstancedMesh(tWheelGeo, tWheelMat, TRAFFIC_COUNT * 4);
    this.trafficTailInst = new THREE.InstancedMesh(tTailGeo, tTailMat, TRAFFIC_COUNT);
    this.trafficBodyInst.frustumCulled = false;
    this.trafficCabinInst.frustumCulled = false;
    this.trafficWheelInst.frustumCulled = false;
    this.trafficTailInst.frustumCulled = false;

    const trafficColors = [0x94a3b8, 0x334155, 0x1d4ed8, 0xb91c1c, 0xe2e8f0, 0x047857, 0xd97706];
    const ewZ = [-120, 40, 200];
    const nsX = [-130, -260, -375];
    for (let i = 0; i < TRAFFIC_COUNT; i++) {
      const isNS = i % 2 === 0;
      const dir: 1 | -1 = i % 4 < 2 ? 1 : -1;
      const laneShift = dir * 4.2;
      const roadCoord = isNS ? nsX[i % nsX.length] + laneShift : ewZ[i % ewZ.length] + laneShift;
      const posAlong = isNS ? -140 + (i * 45) % 360 : -350 + (i * 55) % 320;
      const col = trafficColors[i % trafficColors.length];
      this.trafficCars.push({
        axis: isNS ? 'z' : 'x',
        dir,
        roadCoord,
        x: isNS ? roadCoord : posAlong,
        z: isNS ? posAlong : roadCoord,
        speed: 13 + (i % 4) * 2.5,
        maxSpeed: 13 + (i % 4) * 2.5,
        colorHex: col,
        wheelSpin: 0,
      });
      this.trafficBodyInst.setColorAt(i, _pColor.setHex(col));
    }
    if (this.trafficBodyInst.instanceColor) this.trafficBodyInst.instanceColor.needsUpdate = true;
    this.scene.add(this.trafficBodyInst, this.trafficCabinInst, this.trafficWheelInst, this.trafficTailInst);

    // City Pedestrians on Sidewalks (Torso + Head Multi-Part)
    const PED_COUNT = 26;
    const pedGeo = new THREE.CapsuleGeometry(0.22, 0.78, 6, 10);
    pedGeo.translate(0, 0.78, 0);
    const pedMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.72 });
    this.pedInst = new THREE.InstancedMesh(pedGeo, pedMat, PED_COUNT);
    this.pedInst.frustumCulled = false;

    const pedHeadGeo = new THREE.SphereGeometry(0.16, 10, 8);
    const pedHeadMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.65 });
    this.pedHeadInst = new THREE.InstancedMesh(pedHeadGeo, pedHeadMat, PED_COUNT);
    this.pedHeadInst.frustumCulled = false;

    const pedPalette = [0x38bdf8, 0xf59e0b, 0xef4444, 0xcbd5e1, 0x10b981, 0xa855f7];
    const headPalette = [0xf1c27d, 0xe0ac69, 0xc68642, 0x8d5524, 0xffdbac];
    for (let i = 0; i < PED_COUNT; i++) {
      const isNS = i % 2 === 0;
      const baseX = nsX[i % nsX.length] + (i % 4 < 2 ? 12 : -12);
      const baseZ = ewZ[i % ewZ.length] + (i % 4 < 2 ? 12 : -12);
      this.pedestrians.push({
        x: isNS ? baseX : -340 + (i * 23) % 300,
        z: isNS ? -140 + (i * 27) % 360 : baseZ,
        axis: isNS ? 'z' : 'x',
        dir: i % 3 === 0 ? -1 : 1,
        minBound: isNS ? -155 : -355,
        maxBound: isNS ? 225 : -25,
        phase: Math.random() * Math.PI * 2,
      });
      this.pedInst.setColorAt(i, _pColor.setHex(pedPalette[i % pedPalette.length]));
      this.pedHeadInst.setColorAt(i, _pColor.setHex(headPalette[i % headPalette.length]));
    }
    if (this.pedInst.instanceColor) this.pedInst.instanceColor.needsUpdate = true;
    if (this.pedHeadInst.instanceColor) this.pedHeadInst.instanceColor.needsUpdate = true;
    this.scene.add(this.pedInst, this.pedHeadInst);

    // Player Car & Rivals
    this.playerRig = buildProceduralCar(
      this.selectedCar,
      this.textures,
      this.isSoftwareGl,
    );
    this.scene.add(this.playerRig.root);
    this.spawnRivals();

    // Persistent Instanced Tire Skidmarks
    const SKID_POOL = 360;
    const skidGeo = new THREE.PlaneGeometry(0.32, 1.08);
    skidGeo.rotateX(-Math.PI / 2);
    const skidMat = new THREE.MeshBasicMaterial({
      map: this.textures.skidmark,
      color: 0x090b0f,
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    this.skidMesh = new THREE.InstancedMesh(skidGeo, skidMat, SKID_POOL);
    this.skidMesh.frustumCulled = false;
    _dummy.scale.set(0, 0, 0);
    _dummy.updateMatrix();
    for (let i = 0; i < SKID_POOL; i++) {
      this.skidMesh.setMatrixAt(i, _dummy.matrix);
    }
    this.skidMesh.instanceMatrix.needsUpdate = true;
    this.scene.add(this.skidMesh);

    // Pooled Smoke & Dust Particle System
    const PARTICLE_POOL = 180;
    const pGeo = new THREE.DodecahedronGeometry(0.28, 0);
    const pMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.78,
    });
    this.particleMesh = new THREE.InstancedMesh(pGeo, pMat, PARTICLE_POOL);
    this.particleMesh.frustumCulled = false;
    for (let i = 0; i < PARTICLE_POOL; i++) {
      this.particles.push({
        active: false,
        life: 0,
        maxLife: 1,
        pos: new THREE.Vector3(),
        vel: new THREE.Vector3(),
        size: 1,
        colorHex: 0xffffff,
      });
      _dummy.scale.set(0, 0, 0);
      _dummy.updateMatrix();
      this.particleMesh.setMatrixAt(i, _dummy.matrix);
      this.particleMesh.setColorAt(i, _pColor.setHex(0xffffff));
    }
    this.particleMesh.instanceMatrix.needsUpdate = true;
    this.scene.add(this.particleMesh);

    // Pooled 3D Weather Rain Streaks (Dense multi-speed streaks)
    const RAIN_COUNT = 420;
    const rainGeo = new THREE.BoxGeometry(0.032, 1.45, 0.032);
    const rainMat = new THREE.MeshBasicMaterial({
      color: 0xcbd5e1,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    });
    this.rainMesh = new THREE.InstancedMesh(rainGeo, rainMat, RAIN_COUNT);
    this.rainMesh.frustumCulled = false;
    this.rainMesh.visible = false;
    for (let i = 0; i < RAIN_COUNT; i++) {
      this.rainDrops.push({
        x: (Math.random() - 0.5) * 46,
        y: Math.random() * 22,
        z: (Math.random() - 0.5) * 46,
        speed: 25 + Math.random() * 13,
      });
    }
    this.scene.add(this.rainMesh);

    // Pooled 3D Weather Snowflakes
    const SNOW_COUNT = 340;
    const snowGeo = new THREE.PlaneGeometry(0.17, 0.17);
    const snowMat = new THREE.MeshBasicMaterial({
      map: this.textures.snowflake,
      color: 0xf8fafc,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.snowMesh = new THREE.InstancedMesh(snowGeo, snowMat, SNOW_COUNT);
    this.snowMesh.frustumCulled = false;
    this.snowMesh.visible = false;
    for (let i = 0; i < SNOW_COUNT; i++) {
      this.snowFlakes.push({
        x: (Math.random() - 0.5) * 48,
        y: Math.random() * 22,
        z: (Math.random() - 0.5) * 48,
        speed: 3.4 + Math.random() * 2.6,
        phase: Math.random() * Math.PI * 2,
      });
    }
    this.scene.add(this.snowMesh);

    // Dedicated 3D Luxury Showroom Garage Stage at (0, 120, 0)
    const { group: gGroup, turntable: gTurntable } = this.buildGarageShowroom();
    this.garageStageGroup = gGroup;
    this.garageTurnTable = gTurntable;
    this.garageStageGroup.visible = false;
    this.scene.add(this.garageStageGroup);

    // Post-processing Bloom + Cinematic Color Grading / Motion Blur / DOF + FXAA Anti-Aliasing
    if (!this.isSoftwareGl) {
      const pr = this.renderer.getPixelRatio();
      this.composer = new EffectComposer(this.renderer);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      this.bloomPass = new UnrealBloomPass(
        new THREE.Vector2(Math.floor(width / 2), Math.floor(height / 2)),
        0.14,
        0.32,
        1.08,
      );
      this.composer.addPass(this.bloomPass);
      this.fxPass = new ShaderPass(CinematicPostShader);
      this.composer.addPass(this.fxPass);
      this.fxaaPass = new ShaderPass(FXAAShader);
      this.fxaaPass.material.uniforms['resolution'].value.set(1 / (width * pr), 1 / (height * pr));
      this.composer.addPass(this.fxaaPass);
      this.composer.addPass(new OutputPass());

      this.cubeRT = new THREE.WebGLCubeRenderTarget(128, {
        generateMipmaps: true,
        minFilter: THREE.LinearMipmapLinearFilter,
      });
      this.cubeCam = new THREE.CubeCamera(0.5, 450, this.cubeRT);
    }

    this.resetGridPositions();
    this.updateAtmosphere(0);
    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    window.addEventListener('resize', this.handleResize);
    this.emitHud();
    this.clock.start();
    this.tick();
  }

  private buildOutdoorEnvironmentRT(pmrem: THREE.PMREMGenerator): THREE.WebGLRenderTarget {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 512;
    const ctx = c.getContext('2d');
    if (ctx) {
      const skyGrad = ctx.createLinearGradient(0, 0, 0, 512);
      skyGrad.addColorStop(0.0, '#173776');
      skyGrad.addColorStop(0.28, '#4a83c8');
      skyGrad.addColorStop(0.47, '#b5cfe8');
      skyGrad.addColorStop(0.50, '#d9cfc0');
      skyGrad.addColorStop(0.54, '#363d49');
      skyGrad.addColorStop(0.75, '#1e242e');
      skyGrad.addColorStop(1.0, '#12161d');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, 1024, 512);

      // Soft atmospheric sun bounce on horizon (controlled brightness so no white blowout)
      const sunSpot = ctx.createRadialGradient(720, 185, 8, 720, 185, 190);
      sunSpot.addColorStop(0, 'rgba(255, 240, 210, 0.85)');
      sunSpot.addColorStop(0.35, 'rgba(255, 224, 178, 0.35)');
      sunSpot.addColorStop(1, 'rgba(255, 224, 178, 0)');
      ctx.fillStyle = sunSpot;
      ctx.fillRect(500, 0, 440, 380);
    }
    const eqTex = new THREE.CanvasTexture(c);
    eqTex.mapping = THREE.EquirectangularReflectionMapping;
    eqTex.colorSpace = THREE.SRGBColorSpace;
    const rt = pmrem.fromEquirectangular(eqTex);
    eqTex.dispose();
    return rt;
  }

  private buildGarageShowroom(): { group: THREE.Group; turntable: THREE.Mesh } {
    const g = new THREE.Group();
    g.position.set(0, 120, 0);

    const tGeo = <T extends THREE.BufferGeometry>(geo: T): T => {
      this.garageGeos.push(geo);
      return geo;
    };
    const tMat = <T extends THREE.Material>(mat: T): T => {
      this.garageMats.push(mat);
      return mat;
    };

    const floorFallbackMat = tMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x0b0e14,
        metalness: 0.48,
        roughness: 0.16,
        clearcoat: 0.85,
        clearcoatRoughness: 0.12,
      }),
    );
    const floorFallback = new THREE.Mesh(tGeo(new THREE.CircleGeometry(19, 48)), floorFallbackMat);
    floorFallback.rotation.x = -Math.PI / 2;
    floorFallback.position.y = -0.005;
    floorFallback.receiveShadow = true;
    this.garageFloorFallback = floorFallback;
    g.add(floorFallback);

    if (!this.isSoftwareGl) {
      const reflectorGeo = tGeo(new THREE.CircleGeometry(18.8, 48));
      const reflector = new Reflector(reflectorGeo, {
        clipBias: 0.003,
        textureWidth: 512,
        textureHeight: 512,
        color: 0x3b4252,
      });
      reflector.rotation.x = -Math.PI / 2;
      reflector.position.y = 0.005;
      this.showroomReflector = reflector;
      g.add(reflector);
    }

    const wallMat = tMat(
      new THREE.MeshStandardMaterial({ color: 0x111622, metalness: 0.35, roughness: 0.62, side: THREE.BackSide }),
    );
    const pavilion = new THREE.Mesh(tGeo(new THREE.CylinderGeometry(19, 19, 9.6, 40, 1, true)), wallMat);
    pavilion.position.y = 4.8;
    g.add(pavilion);

    const ceiling = new THREE.Mesh(
      tGeo(new THREE.CircleGeometry(19, 40)),
      tMat(new THREE.MeshStandardMaterial({ color: 0x080a0f, roughness: 0.85, side: THREE.DoubleSide })),
    );
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = 9.6;
    g.add(ceiling);

    // Glossy Turntable Pad + Outer White & Inner Crimson LED Rings
    const turntable = new THREE.Mesh(
      tGeo(new THREE.CylinderGeometry(3.85, 4.1, 0.16, 48)),
      tMat(new THREE.MeshPhysicalMaterial({ color: 0x151a26, metalness: 0.72, roughness: 0.16, clearcoat: 0.9 })),
    );
    turntable.position.y = 0.08;
    turntable.receiveShadow = true;
    g.add(turntable);

    const whiteRing = new THREE.Mesh(
      tGeo(new THREE.TorusGeometry(4.06, 0.045, 8, 64)),
      tMat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, emissive: 0xcbd5e1, emissiveIntensity: 1.25 })),
    );
    whiteRing.rotation.x = Math.PI / 2;
    whiteRing.position.y = 0.06;
    g.add(whiteRing);

    const ledRing = new THREE.Mesh(
      tGeo(new THREE.TorusGeometry(3.82, 0.048, 8, 64)),
      tMat(new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 1.65 })),
    );
    ledRing.rotation.x = Math.PI / 2;
    ledRing.position.y = 0.15;
    g.add(ledRing);

    // Numbered Showroom Bays (01 - 04) around Perimeter
    for (let b = 0; b < 4; b++) {
      const bayCanvas = document.createElement('canvas');
      bayCanvas.width = 256;
      bayCanvas.height = 192;
      const bCtx = bayCanvas.getContext('2d');
      if (bCtx) {
        bCtx.fillStyle = '#0d121c';
        bCtx.fillRect(0, 0, 256, 192);
        bCtx.strokeStyle = '#dc2626';
        bCtx.lineWidth = 5;
        bCtx.strokeRect(4, 4, 248, 184);
        bCtx.fillStyle = '#dc2626';
        bCtx.font = '900 96px sans-serif';
        bCtx.textAlign = 'center';
        bCtx.textBaseline = 'middle';
        bCtx.fillText(`0${b + 1}`, 128, 90);
        bCtx.fillStyle = '#94a3b8';
        bCtx.font = 'bold 20px sans-serif';
        bCtx.fillText('SHOWROOM BAY', 128, 154);
      }
      const bayTex = new THREE.CanvasTexture(bayCanvas);
      bayTex.colorSpace = THREE.SRGBColorSpace;
      this.garageTextures.push(bayTex);
      const baySign = new THREE.Mesh(
        tGeo(new THREE.PlaneGeometry(3.2, 2.4)),
        tMat(new THREE.MeshStandardMaterial({ map: bayTex, emissive: 0xffffff, emissiveMap: bayTex, emissiveIntensity: 0.45 })),
      );
      const angle = (b - 1.5) * 0.72 + Math.PI;
      baySign.position.set(Math.sin(angle) * 16.5, 3.2, Math.cos(angle) * 16.5);
      baySign.lookAt(0, 3.2, 0);
      g.add(baySign);
    }

    // Backlit FORZA Showroom Wall Sign
    const signCanvas = document.createElement('canvas');
    signCanvas.width = 512;
    signCanvas.height = 160;
    const ctx = signCanvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#090b10';
      ctx.fillRect(0, 0, 512, 160);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(0, 138, 512, 10);
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 76px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('FORZA', 256, 66);
      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText('ULTIMATE 3D WORKSHOP', 256, 114);
    }
    const signTex = new THREE.CanvasTexture(signCanvas);
    signTex.colorSpace = THREE.SRGBColorSpace;
    this.garageTextures.push(signTex);
    const signBoard = new THREE.Mesh(
      tGeo(new THREE.PlaneGeometry(8.4, 2.6)),
      tMat(new THREE.MeshStandardMaterial({ map: signTex, emissive: 0xffffff, emissiveMap: signTex, emissiveIntensity: 0.65 })),
    );
    signBoard.position.set(0, 3.6, -13.5);
    g.add(signBoard);

    // Showroom Workshop Cabinets
    const cabMat = tMat(new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.55, roughness: 0.3 }));
    const cabGeo = tGeo(new THREE.BoxGeometry(2.8, 1.5, 0.9));
    for (const cx of [-6.8, 6.8]) {
      const cab = new THREE.Mesh(cabGeo, cabMat);
      cab.position.set(cx, 0.75, -11.5);
      g.add(cab);
    }

    // Geometric Overhead LED Strips + Hex Halo Frame (balanced non-clipping luminance)
    const lightStripMat = tMat(
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, emissive: 0xdbeafe, emissiveIntensity: 1.35 }),
    );
    const stripGeo = tGeo(new THREE.BoxGeometry(6.8, 0.14, 0.65));
    for (const sx of [-4.4, 4.4]) {
      const strip = new THREE.Mesh(stripGeo, lightStripMat);
      strip.position.set(sx, 7.6, 0);
      g.add(strip);
    }
    const hexFrame = new THREE.Mesh(tGeo(new THREE.TorusGeometry(6.6, 0.08, 6, 6)), lightStripMat);
    hexFrame.rotation.x = Math.PI / 2;
    hexFrame.position.y = 8.1;
    g.add(hexFrame);

    const spotKey = new THREE.SpotLight(0xfff7ed, 52, 28, Math.PI * 0.34, 0.45, 1.4);
    spotKey.position.set(4.5, 7.8, 5.5);
    spotKey.target.position.set(0, 0.5, 0);
    g.add(spotKey, spotKey.target);

    const rimCrimson = new THREE.PointLight(0xef4444, 12, 18);
    rimCrimson.position.set(-5.5, 2.5, -5.5);
    g.add(rimCrimson);

    if (!this.isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softbox = new THREE.RectAreaLight(0xffffff, 2.6, 7.5, 2.4);
      softbox.position.set(0, 6.8, 0.5);
      softbox.lookAt(0, 0, 0);
      g.add(softbox);
    }

    return { group: g, turntable };
  }

  private handleContextLost = (e: Event): void => {
    e.preventDefault();
  };

  private canOrbitWithPointer(): boolean {
    return (
      (this.phase === 'title' && !this.garageInteriorView) ||
      ((this.phase === 'playing' || this.phase === 'countdown') && this.cameraMode === 'free')
    );
  }

  private handleCanvasPointerDown = (e: PointerEvent): void => {
    if (!this.canOrbitWithPointer()) return;
    this.isDraggingOrbit = true;
    this.dragLastX = e.clientX;
    this.dragLastY = e.clientY;
  };

  private handleCanvasPointerMove = (e: PointerEvent): void => {
    if (!this.isDraggingOrbit || !this.canOrbitWithPointer()) return;
    const dx = e.clientX - this.dragLastX;
    const dy = e.clientY - this.dragLastY;
    this.dragLastX = e.clientX;
    this.dragLastY = e.clientY;
    if (this.phase === 'title') {
      this.titleOrbitAngle -= dx * 0.0085;
      this.titleOrbitPitch = THREE.MathUtils.clamp(this.titleOrbitPitch + dy * 0.005, 0.08, 0.85);
    } else {
      this.freeCamYawOffset -= dx * 0.0085;
      this.freeCamPitch = THREE.MathUtils.clamp(this.freeCamPitch + dy * 0.005, 0.06, 0.88);
    }
  };

  private handleCanvasPointerUp = (): void => {
    this.isDraggingOrbit = false;
  };

  private handleCanvasWheel = (e: WheelEvent): void => {
    if (!this.canOrbitWithPointer()) return;
    if (this.phase === 'title') {
      this.titleOrbitRadius = THREE.MathUtils.clamp(this.titleOrbitRadius + e.deltaY * 0.004, 4.2, 10.5);
    } else {
      this.freeCamRadius = THREE.MathUtils.clamp(this.freeCamRadius + e.deltaY * 0.005, 4.4, 14.0);
    }
  };

  private handleResize = (): void => {
    if (this.disposed) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    if (this.composer) this.composer.setSize(w, h);
    if (this.bloomPass) this.bloomPass.resolution.set(Math.floor(w / 2), Math.floor(h / 2));
    if (this.fxaaPass) {
      const pr = this.renderer.getPixelRatio();
      this.fxaaPass.material.uniforms['resolution'].value.set(1 / (w * pr), 1 / (h * pr));
    }
  };

  private getDifficultyFactor(): number {
    if (this.aiDifficulty === 'amateur') return 0.78;
    if (this.aiDifficulty === 'unbeatable') return 1.03;
    return 0.90;
  }

  private spawnRivals(): void {
    this.rivals.forEach((r) => {
      this.scene.remove(r.rig.root);
      r.rig.dispose();
    });
    this.rivals = [];

    const sameCat = CAR_CATALOG.filter(
      (c) => c.id !== this.selectedCar.id && c.category === this.selectedCar.category,
    );
    const others = CAR_CATALOG.filter((c) => c.id !== this.selectedCar.id);
    const pool = [...sameCat, ...others].slice(0, 3);
    const laneOffsets = [-3.6, 3.6, -3.6];
    const diffMult = this.getDifficultyFactor();
    const speedFactors = [1.0 * diffMult, 0.96 * diffMult, 0.91 * diffMult];

    pool.forEach((spec, idx) => {
      const rig = buildProceduralCar(
        spec,
        this.textures,
        this.isSoftwareGl,
      );
      this.scene.add(rig.root);
      this.rivals.push({
        name: RIVAL_NAMES[idx % RIVAL_NAMES.length],
        rig,
        spec,
        sampleProgress: 0,
        waypointIdx: 0,
        lap: 1,
        laneOffset: laneOffsets[idx],
        targetLaneOffset: laneOffsets[idx],
        speed: 0,
        baseSpeedFactor: speedFactors[idx],
        pos: new THREE.Vector3(),
        yaw: 0,
        wheelSpin: 0,
        finished: false,
      });
    });
  }

  private isRivalRaceMode(m: RaceMode): boolean {
    return m === 'circuit' || m === 'sprint' || m === 'drag' || m === 'offroad' || m === 'mountain';
  }

  private resetGridPositions(): void {
    const samples = this.track.samples;
    const n = samples.length;
    const evMode = this.activeEventMode;

    if (evMode === 'sprint') {
      const wp0 = this.track.sprintWaypoints[0];
      const wp1 = this.track.sprintWaypoints[1];
      const dir = _v1.subVectors(wp1, wp0).normalize();
      this.playerYaw = Math.atan2(-dir.x, -dir.z);
      this.playerPos.copy(wp0).addScaledVector(dir, -4);
      this.activeWaypointIdx = 1;
    } else if (evMode === 'drag') {
      const wp0 = this.track.dragStart;
      const wp1 = this.track.dragFinish;
      const dir = _v1.subVectors(wp1, wp0).normalize();
      this.playerYaw = Math.atan2(-dir.x, -dir.z);
      this.playerPos.copy(wp0).add(new THREE.Vector3(0, 0, -4.5));
      this.activeWaypointIdx = 1;
    } else if (evMode === 'offroad') {
      const wp0 = this.track.offroadWaypoints[0];
      const wp1 = this.track.offroadWaypoints[1];
      const dir = _v1.subVectors(wp1, wp0).normalize();
      this.playerYaw = Math.atan2(-dir.x, -dir.z);
      this.playerPos.copy(wp0);
      this.activeWaypointIdx = 1;
    } else if (evMode === 'mountain') {
      const wp0 = this.track.mountainWaypoints[0];
      const wp1 = this.track.mountainWaypoints[1];
      const dir = _v1.subVectors(wp1, wp0).normalize();
      this.playerYaw = Math.atan2(-dir.x, -dir.z);
      this.playerPos.copy(wp0).addScaledVector(dir, -4);
      this.activeWaypointIdx = 1;
    } else {
      const startIdx = (n - 8) % n;
      const s = samples[startIdx];
      this.playerPos.copy(s.position).addScaledVector(s.right, 3.2);
      this.playerYaw = Math.atan2(-s.tangent.x, -s.tangent.z);
      this.playerSampleIdx = startIdx;
      this.activeWaypointIdx = 0;
    }

    this.playerVel.set(0, 0, 0);
    this.playerVy = 0;
    this.isAirborne = false;
    this.prevGroundY = this.playerPos.y;
    this.steerAngle = 0;
    this.bodyRoll = 0;
    this.bodyPitch = 0;
    this.nitroAmount = 100;
    this.nitroActive = false;
    this.fuelAmount = 100;
    this.manualGear = 1;
    this.drifting = false;
    this.isOffroad = false;
    this.currentBiome = this.track.getBiomeAt(this.playerPos.x, this.playerPos.z);
    this.driftPointsPending = 0;
    this.skillScore = 0;
    this.skillBanner = null;
    this.playerLap = 1;
    this.passedCheck1 = false;
    this.passedCheck2 = false;
    this.wrongWay = false;
    this.lapTimeMs = 0;
    this.totalTimeMs = 0;
    this.distanceTickAccum = 0;
    this.speedTrapCooldowns = {};

    this.playerRig.root.position.copy(this.playerPos);
    this.playerRig.root.rotation.set(0, this.playerYaw, 0);
    this.playerRig.bodyGroup.rotation.set(0, 0, 0);
    this.playerRig.nitroFlames.forEach((f) => (f.visible = false));

    _forward.set(-Math.sin(this.playerYaw), 0, -Math.cos(this.playerYaw));
    this.camCurrentPos.copy(this.playerPos).addScaledVector(_forward, -8.5);
    this.camCurrentPos.y += 3.4;
    this.camCurrentLook.copy(this.playerPos).addScaledVector(_forward, 6);
    this.camCurrentLook.y += 1.1;

    const showRivals = this.isRivalRaceMode(evMode);
    const rivalGridOffsets = [
      { idx: (n - 5) % n, lane: -3.2 },
      { idx: (n - 3) % n, lane: 3.2 },
      { idx: (n - 1) % n, lane: -3.2 },
    ];
    this.rivals.forEach((r, idx) => {
      r.finished = false;
      r.lap = 1;
      r.speed = 0;
      if (evMode === 'drag') {
        r.pos.copy(this.track.dragStart).add(new THREE.Vector3(0, 0, 4.5 + idx * 4.5));
        r.yaw = this.playerYaw;
        r.rig.root.visible = idx === 0; // 1v1 Head-to-Head Drag!
      } else if (evMode === 'sprint') {
        const wp0 = this.track.sprintWaypoints[0];
        const wp1 = this.track.sprintWaypoints[1];
        const dir = _v1.subVectors(wp1, wp0).normalize();
        r.pos.copy(wp0).addScaledVector(dir, idx * 6).add(new THREE.Vector3(idx % 2 === 0 ? -3 : 3, 0, 0));
        r.yaw = Math.atan2(-dir.x, -dir.z);
        r.waypointIdx = 1;
        r.rig.root.visible = true;
      } else if (evMode === 'offroad') {
        const wp0 = this.track.offroadWaypoints[0];
        const wp1 = this.track.offroadWaypoints[1];
        const dir = _v1.subVectors(wp1, wp0).normalize();
        r.pos.copy(wp0).addScaledVector(dir, (idx + 1) * 6).add(new THREE.Vector3(idx % 2 === 0 ? -3 : 3, 0, 0));
        r.yaw = Math.atan2(-dir.x, -dir.z);
        r.waypointIdx = 1;
        r.rig.root.visible = true;
      } else if (evMode === 'mountain') {
        const wp0 = this.track.mountainWaypoints[0];
        const wp1 = this.track.mountainWaypoints[1];
        const dir = _v1.subVectors(wp1, wp0).normalize();
        r.pos.copy(wp0).addScaledVector(dir, idx * 6).add(new THREE.Vector3(idx % 2 === 0 ? -3 : 3, 0, 0));
        r.yaw = Math.atan2(-dir.x, -dir.z);
        r.waypointIdx = 1;
        r.rig.root.visible = true;
      } else {
        const g = rivalGridOffsets[idx];
        const rs = samples[g.idx];
        r.sampleProgress = g.idx;
        r.laneOffset = g.lane;
        r.targetLaneOffset = g.lane;
        r.pos.copy(rs.position).addScaledVector(rs.right, g.lane);
        r.yaw = Math.atan2(-rs.tangent.x, -rs.tangent.z);
        r.rig.root.visible = showRivals;
      }
      r.rig.root.position.copy(r.pos);
      r.rig.root.rotation.set(0, r.yaw, 0);
    });

    this.track.startLights.forEach((mat) => mat.emissive.setHex(0x000000));
    // Clear previous skidmarks on new race/reset
    _dummy.scale.set(0, 0, 0);
    _dummy.updateMatrix();
    for (let i = 0; i < this.skidMesh.count; i++) {
      this.skidMesh.setMatrixAt(i, _dummy.matrix);
    }
    this.skidMesh.instanceMatrix.needsUpdate = true;
  }

  private async rebuildPlayerRig(): Promise<void> {
    const gen = ++this.rigGeneration;
    const customBuf = getCustomGlbBuffer(this.selectedCar.id);
    let nextRig: CarRig;
    if (customBuf) {
      try {
        nextRig = await buildCarFromGlbBuffer(
          customBuf,
          this.selectedCar,
          this.textures.contactShadow,
          this.isSoftwareGl,
        );
      } catch {
        nextRig = buildProceduralCar(
          this.selectedCar,
          this.textures,
          this.isSoftwareGl,
        );
      }
    } else {
      nextRig = buildProceduralCar(
        this.selectedCar,
        this.textures,
        this.isSoftwareGl,
      );
    }

    if (this.disposed || gen !== this.rigGeneration) {
      nextRig.dispose();
      return;
    }

    this.scene.remove(this.playerRig.root);
    this.playerRig.dispose();
    this.playerRig = nextRig;
    this.syncRigPlacement();
    this.scene.add(this.playerRig.root);
  }

  private syncRigPlacement(): void {
    if (this.phase === 'title' && this.garageOrbitActive) {
      this.playerRig.root.position.set(0, 120.16, 0);
      this.playerRig.root.rotation.set(0, 0.35, 0);
    } else {
      this.playerRig.root.position.copy(this.playerPos);
      this.playerRig.root.rotation.set(0, this.playerYaw, 0);
    }
  }

  public async importCustomGlb(carId: string, buffer: ArrayBuffer): Promise<void> {
    setCustomGlbBuffer(carId, buffer);
    if (carId === this.selectedCar.id) {
      await this.rebuildPlayerRig();
      this.emitHud();
    }
  }

  public clearCustomGlb(carId: string): void {
    setCustomGlbBuffer(carId, null);
    if (carId === this.selectedCar.id) {
      void this.rebuildPlayerRig();
      this.emitHud();
    }
  }

  public async exportCurrentCarGlb(): Promise<void> {
    await exportCarToGlb(this.playerRig.root, this.selectedCar.id);
  }

  public setCarSpec(spec: CarSpec): void {
    const idChanged = spec.id !== this.selectedCar.id;
    this.selectedCar = spec;
    this.audio.setCarCategory(spec.category, spec.isElectric);

    void this.rebuildPlayerRig();

    if (idChanged) {
      this.spawnRivals();
      this.rivals.forEach((r) => {
        r.rig.root.visible = this.isRivalRaceMode(this.activeEventMode);
      });
    }
    this.emitHud();
  }

  public selectCar(carId: string): void {
    const found = CAR_CATALOG.find((c) => c.id === carId);
    if (!found) return;
    this.setCarSpec(found);
  }

  public setMode(mode: RaceMode): void {
    this.mode = mode;
    if (mode === 'championship') {
      this.championship = {
        active: true,
        round: 1,
        totalRounds: 3,
        eventMode: 'circuit',
        playerPoints: 0,
        standings: [
          { name: 'You', points: 0, isPlayer: true },
          ...RIVAL_NAMES.slice(0, 3).map((n) => ({ name: n, points: 0, isPlayer: false })),
        ],
      };
      this.activeEventMode = 'circuit';
    } else {
      this.championship = null;
      this.activeEventMode = mode;
    }

    this.totalLaps = this.activeEventMode === 'circuit' ? 3 : 99;
    this.rivals.forEach((r, idx) => {
      r.rig.root.visible =
        this.activeEventMode === 'drag' ? idx === 0 : this.isRivalRaceMode(this.activeEventMode);
    });
    this.emitHud();
  }

  public setAIDifficulty(diff: AIDifficulty): void {
    this.aiDifficulty = diff;
    const mult = this.getDifficultyFactor();
    const base = [1.0, 0.96, 0.91];
    this.rivals.forEach((r, idx) => {
      r.baseSpeedFactor = base[idx % base.length] * mult;
    });
  }

  public setGraphicsQuality(quality: GraphicsQuality): void {
    this.graphicsQuality = quality;
    const shadowMap: Record<GraphicsQuality, 'off' | GraphicsQuality> = {
      low: 'off',
      medium: 'medium',
      high: 'high',
      ultra: 'ultra',
    };
    const distMap: Record<GraphicsQuality, 'near' | 'medium' | 'far' | 'ultra'> = {
      low: 'near',
      medium: 'medium',
      high: 'far',
      ultra: 'ultra',
    };
    const scaleMap: Record<GraphicsQuality, number> = {
      low: 0.75,
      medium: 0.9,
      high: 1.0,
      ultra: 1.15,
    };
    this.applyGranularConfig({
      graphicsQuality: quality,
      textureQuality: quality,
      shadowQuality: shadowMap[quality],
      resolutionScale: scaleMap[quality],
      antiAliasing: quality !== 'low',
      viewDistance: distMap[quality],
      effectsQuality: quality,
      reflectionQuality: quality,
      postProcessing: quality === 'high' || quality === 'ultra',
      motionBlur: this.motionBlurEnabled,
      depthOfField: this.depthOfFieldEnabled,
    });
  }

  public applyGranularSettings(settings: GameSettings): void {
    this.applyGranularConfig({
      graphicsQuality: settings.graphicsQuality,
      textureQuality: settings.textureQuality ?? settings.graphicsQuality,
      shadowQuality: settings.shadowQuality ?? settings.graphicsQuality,
      resolutionScale: settings.resolutionScale ?? 1.0,
      antiAliasing: settings.antiAliasing ?? true,
      viewDistance: settings.viewDistance ?? 'far',
      effectsQuality: settings.effectsQuality ?? settings.graphicsQuality,
      reflectionQuality: settings.reflectionQuality ?? settings.graphicsQuality,
      postProcessing: settings.postProcessing ?? true,
      motionBlur: settings.motionBlur ?? true,
      depthOfField: settings.depthOfField ?? false,
    });
  }

  private applyGranularConfig(cfg: {
    graphicsQuality: GraphicsQuality;
    textureQuality: GraphicsQuality;
    shadowQuality: 'off' | GraphicsQuality;
    resolutionScale: number;
    antiAliasing: boolean;
    viewDistance: 'near' | 'medium' | 'far' | 'ultra';
    effectsQuality: GraphicsQuality;
    reflectionQuality: GraphicsQuality;
    postProcessing: boolean;
    motionBlur: boolean;
    depthOfField: boolean;
  }): void {
    this.graphicsQuality = cfg.graphicsQuality;
    this.textureQuality = cfg.textureQuality;
    this.shadowQuality = cfg.shadowQuality;
    this.resolutionScale = THREE.MathUtils.clamp(cfg.resolutionScale, 0.65, 1.25);
    this.antiAliasing = cfg.antiAliasing;
    this.viewDistance = cfg.viewDistance;
    this.effectsQuality = cfg.effectsQuality;
    this.reflectionQuality = cfg.reflectionQuality;
    this.postProcessingEnabled = cfg.postProcessing;
    this.motionBlurEnabled = cfg.motionBlur;
    this.depthOfFieldEnabled = cfg.depthOfField;

    // View Distance & Detail Props Culling
    const farDist =
      cfg.viewDistance === 'near'
        ? 750
        : cfg.viewDistance === 'medium'
          ? 1250
          : cfg.viewDistance === 'far'
            ? 2100
            : 2800;
    if (this.camera.far !== farDist) {
      this.camera.far = farDist;
      this.camera.updateProjectionMatrix();
    }
    this.track.detailPropsGroup.visible = cfg.viewDistance !== 'near' && cfg.graphicsQuality !== 'low';

    if (this.isSoftwareGl) {
      this.updateAtmosphere(0);
      return;
    }

    // Resolution Scale
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    const pr = Math.min(2, Math.max(0.65, (window.devicePixelRatio || 1) * this.resolutionScale));
    this.renderer.setPixelRatio(pr);
    this.renderer.setSize(w, h);
    if (this.composer) this.composer.setSize(w, h);
    if (this.fxaaPass) {
      this.fxaaPass.enabled = this.antiAliasing;
      this.fxaaPass.material.uniforms['resolution'].value.set(1 / (w * pr), 1 / (h * pr));
    }

    // Texture Anisotropy Quality
    const maxCapAniso = this.renderer.capabilities.getMaxAnisotropy();
    const targetAniso =
      this.textureQuality === 'low'
        ? 1
        : this.textureQuality === 'medium'
          ? Math.min(4, maxCapAniso)
          : Math.min(8, maxCapAniso);
    [
      this.textures.roadAlbedo,
      this.textures.cityRoadAlbedo,
      this.textures.dirtRoadAlbedo,
      this.textures.terrainAlbedo,
      this.textures.curbAlbedo,
      this.textures.buildingFacadeAlbedo,
    ].forEach((tex) => {
      if (tex.anisotropy !== targetAniso) {
        tex.anisotropy = targetAniso;
        tex.needsUpdate = true;
      }
    });

    // Shadow Map Quality
    if (this.shadowQuality === 'off') {
      this.renderer.shadowMap.enabled = false;
      this.sunLight.castShadow = false;
    } else {
      this.renderer.shadowMap.enabled = true;
      this.sunLight.castShadow = true;
      const desiredSize =
        this.shadowQuality === 'low'
          ? 512
          : this.shadowQuality === 'medium'
            ? 1024
            : this.shadowQuality === 'high'
              ? 2048
              : Math.min(4096, this.renderer.capabilities.maxTextureSize);
      if (this.sunLight.shadow.mapSize.x !== desiredSize) {
        this.sunLight.shadow.mapSize.set(desiredSize, desiredSize);
        this.sunLight.shadow.map?.dispose();
        this.sunLight.shadow.map = null;
      }
    }

    // Post-Processing & Reflections
    if (this.bloomPass) {
      this.bloomPass.enabled = this.postProcessingEnabled && this.graphicsQuality !== 'low';
      this.bloomPass.strength = this.graphicsQuality === 'ultra' ? 0.19 : 0.14;
    }
    if (this.fxPass) {
      this.fxPass.enabled = this.postProcessingEnabled;
      this.fxPass.uniforms.uColorGrade.value = this.postProcessingEnabled ? 1.0 : 0.0;
    }
    if (this.showroomReflector) {
      this.showroomReflector.visible = this.reflectionQuality !== 'low';
    }

    const showCityLife = this.effectsQuality !== 'low' && this.graphicsQuality !== 'low';
    this.trafficBodyInst.visible = showCityLife;
    this.trafficCabinInst.visible = showCityLife;
    this.trafficWheelInst.visible = showCityLife;
    this.trafficTailInst.visible = showCityLife;
    this.pedInst.visible = showCityLife;
    this.pedHeadInst.visible = showCityLife;
    this.cloudInst.visible = this.effectsQuality !== 'low';

    this.updateAtmosphere(0);
  }

  public setVisualEffects(motionBlur: boolean, depthOfField: boolean): void {
    this.motionBlurEnabled = motionBlur;
    this.depthOfFieldEnabled = depthOfField;
  }

  public setAudioVolumes(master: number, engine: number, sfx: number, music: number): void {
    this.audio.setVolumes(master, engine, sfx, music);
  }

  public setManualGearbox(enabled: boolean): void {
    this.manualGearbox = enabled;
    this.emitHud();
  }

  public shiftUp(): void {
    if (!this.manualGearbox) return;
    this.manualGear = Math.min(6, this.manualGear + 1);
    this.audio.playTone(540, 0.06, 'triangle', 0.14);
  }

  public shiftDown(): void {
    if (!this.manualGearbox) return;
    this.manualGear = Math.max(1, this.manualGear - 1);
    this.audio.playTone(360, 0.06, 'triangle', 0.14);
  }

  public setDiscoveredSecrets(ids: string[]): void {
    this.discoveredSecrets = new Set(ids);
    for (const poi of this.track.pois) {
      if (poi.kind === 'secret' && poi.mesh) {
        poi.mesh.visible = !this.discoveredSecrets.has(poi.id);
      }
    }
  }

  public setGarageOrbit(active: boolean): void {
    this.garageOrbitActive = active;
    if (!active) this.garageInteriorView = false;
    this.garageStageGroup.visible = active && this.phase === 'title';
    if (active) {
      this.titleOrbitRadius = 6.2;
      this.titleOrbitPitch = 0.22;
      this.camCurrentPos.set(4.5, 122.2, 4.5);
      this.camCurrentLook.set(0, 120.7, 0);
    } else {
      _forward.set(-Math.sin(this.playerYaw), 0, -Math.cos(this.playerYaw));
      this.camCurrentPos.copy(this.playerPos).addScaledVector(_forward, -7);
      this.camCurrentPos.y += 2.6;
      this.camCurrentLook.copy(this.playerPos);
    }
    this.syncRigPlacement();
    this.emitHud();
  }

  public setGarageInteriorView(interior: boolean): void {
    this.garageInteriorView = interior;
    this.emitHud();
  }

  public setWeather(weather: WeatherMode): void {
    this.weather = weather;
    const isWet = weather === 'rain' || weather === 'storm';
    this.rainMesh.visible = isWet;
    this.snowMesh.visible = weather === 'snow';
    this.track.puddleGroup.visible = isWet;

    const targetRoughMap = isWet ? this.textures.roadWetRoughness : this.textures.roadRoughness;
    const targetRoughness = isWet ? 0.16 : weather === 'snow' ? 0.58 : 0.86;
    const targetEnv = isWet ? 1.55 : 0.5;
    for (const rMat of [this.track.roadMaterial, this.track.cityRoadMaterial]) {
      rMat.roughnessMap = targetRoughMap;
      rMat.roughness = targetRoughness;
      rMat.envMapIntensity = targetEnv;
      rMat.needsUpdate = true;
    }
    this.track.dirtRoadMaterial.roughness = isWet ? 0.52 : 0.94;
    this.updateAtmosphere(0);
    this.emitHud();
  }

  public setTimePreset(preset: TimePreset): void {
    this.timePreset = preset;
    if (preset === 'auto') {
      this.targetTimeHours = null;
    } else if (preset === 'dawn') {
      this.targetTimeHours = 6.2;
    } else if (preset === 'day') {
      this.targetTimeHours = 13.5;
    } else if (preset === 'sunset') {
      this.targetTimeHours = 18.2;
    } else if (preset === 'night') {
      this.targetTimeHours = 23.0;
    }
    this.updateAtmosphere(0);
    this.emitHud();
  }

  public advanceChampionshipRound(): void {
    if (!this.championship) return;
    const nextRound = this.championship.round + 1;
    const roundModes: RaceMode[] = ['circuit', 'sprint', 'mountain'];
    this.championship.round = nextRound;
    this.championship.eventMode = roundModes[(nextRound - 1) % roundModes.length];
    this.activeEventMode = this.championship.eventMode;
    this.totalLaps = this.activeEventMode === 'circuit' ? 3 : 99;
    this.startRace();
  }

  public startRace(): void {
    this.garageOrbitActive = false;
    this.garageStageGroup.visible = false;
    this.audio.unlock();
    this.audio.setMusicMode('race');
    this.resetGridPositions();
    this.bestLapMs = null;

    if (this.activeEventMode === 'freeroam') {
      this.phase = 'playing';
      this.waypointBeacon.visible = false;
      this.triggerBanner('FORZA OPEN WORLD', 100);
      this.onPhaseChange?.('playing');
      this.emitHud();
      return;
    }

    this.phase = 'countdown';
    this.countdownTimer = 3.2;
    this.lastCountdownBeep = 4;
    this.onPhaseChange?.('countdown');
    this.emitHud();
  }

  public resetToRoad(): void {
    if (this.phase !== 'playing') return;
    const s = this.track.samples[this.playerSampleIdx];
    this.playerPos.copy(s.position);
    this.playerYaw = Math.atan2(-s.tangent.x, -s.tangent.z);
    this.playerVel.set(0, 0, 0);
    this.playerVy = 0;
    this.isAirborne = false;
    this.triggerBanner('RESET TO ROAD', 0);
  }

  public refillFuelAndNitro(): void {
    this.fuelAmount = 100;
    this.nitroAmount = 100;
    this.audio.playRewardChime();
    this.triggerBanner('REFUELED & NITRO FULL', 50);
  }

  public playHorn(): void {
    this.audio.unlock();
    this.audio.playHorn();
  }

  public togglePause(): void {
    if (this.phase === 'playing') {
      this.phase = 'paused';
      this.audio.setMusicMode('menu');
      this.audio.updateTelemetry(false, 0, 1, false, 0, false, 0, false, 0);
      this.onPhaseChange?.('paused');
      this.emitHud();
    } else if (this.phase === 'paused') {
      this.phase = 'playing';
      this.audio.setMusicMode('race');
      this.clock.getDelta();
      this.onPhaseChange?.('playing');
      this.emitHud();
    }
  }

  public returnToTitle(): void {
    this.phase = 'title';
    this.audio.setMusicMode('menu');
    this.audio.updateTelemetry(false, 0, 1, false, 0, false, 0, false, 0);
    this.waypointBeacon.visible = false;
    this.resetGridPositions();
    this.garageStageGroup.visible = this.garageOrbitActive;
    this.syncRigPlacement();
    this.onPhaseChange?.('title');
    this.emitHud();
  }

  public cycleCamera(): void {
    const order: CameraMode[] = ['chase', 'far', 'hood', 'cockpit', 'bumper', 'side', 'cinematic', 'free'];
    const next = order[(order.indexOf(this.cameraMode) + 1) % order.length];
    this.cameraMode = next;
    this.cameraTransitionTimer = 0.45;
    this.emitHud();
  }

  public setMuted(muted: boolean): void {
    this.audio.setMuted(muted);
  }

  public unlockAudio(): void {
    this.audio.unlock();
  }

  public updateInput(partial: Partial<InputState>): void {
    Object.assign(this.input, partial);
  }

  public clearInputs(): void {
    this.input.throttle = false;
    this.input.brake = false;
    this.input.steerLeft = false;
    this.input.steerRight = false;
    this.input.steerAnalog = 0;
    this.input.drift = false;
    this.input.nitro = false;
  }

  public setMultiplayerContext(
    roomCode: string | null,
    onSync?: (data: Omit<OnlinePlayerTelemetry, 'id' | 'name'>) => void,
  ): void {
    this.onlineRoomCode = roomCode;
    this.onTelemetrySync = onSync;
    if (!roomCode) {
      this.remoteCars.forEach((rc) => {
        this.scene.remove(rc.rig.root);
        rc.rig.dispose();
      });
      this.remoteCars.clear();
    }
    this.emitHud();
  }

  public updateRemotePlayers(players: OnlinePlayerTelemetry[]): void {
    const now = performance.now();
    const seen = new Set<string>();
    for (const p of players) {
      seen.add(p.id);
      let slot = this.remoteCars.get(p.id);
      if (!slot || slot.carId !== p.carId || slot.colorHex !== p.colorHex) {
        if (slot) {
          this.scene.remove(slot.rig.root);
          slot.rig.dispose();
        }
        const base = CAR_CATALOG.find((c) => c.id === p.carId) || CAR_CATALOG[0];
        const rig = buildProceduralCar(
          { ...base, colorHex: p.colorHex },
          this.textures,
          this.isSoftwareGl,
        );
        this.scene.add(rig.root);
        slot = {
          id: p.id,
          name: p.name,
          carId: p.carId,
          colorHex: p.colorHex,
          rig,
          targetPos: new THREE.Vector3(p.x, p.y, p.z),
          currentPos: new THREE.Vector3(p.x, p.y, p.z),
          targetYaw: p.yaw,
          currentYaw: p.yaw,
          speed: p.speed,
          lap: p.lap,
          progress: p.progress,
          lastSeen: now,
        };
        this.remoteCars.set(p.id, slot);
      } else {
        slot.targetPos.set(p.x, p.y, p.z);
        slot.targetYaw = p.yaw;
        slot.speed = p.speed;
        slot.lap = p.lap;
        slot.progress = p.progress;
        slot.lastSeen = now;
        slot.rig.nitroFlames.forEach((f) => (f.visible = p.nitroActive));
      }
    }
    for (const [id, slot] of this.remoteCars.entries()) {
      if (!seen.has(id)) {
        this.scene.remove(slot.rig.root);
        slot.rig.dispose();
        this.remoteCars.delete(id);
      }
    }
  }

  private isNightHour(): boolean {
    return this.timeOfDayHours >= 19.5 || this.timeOfDayHours < 5.6;
  }

  private updateAtmosphere(dt: number): void {
    if (this.timePreset === 'auto' && this.phase !== 'paused') {
      this.timeOfDayHours = (this.timeOfDayHours + dt * 0.14) % 24;
    } else if (this.targetTimeHours !== null && dt > 0) {
      let delta = this.targetTimeHours - this.timeOfDayHours;
      if (delta > 12) delta -= 24;
      if (delta < -12) delta += 24;
      if (Math.abs(delta) < 0.02) {
        this.timeOfDayHours = this.targetTimeHours;
      } else {
        this.timeOfDayHours = (this.timeOfDayHours + delta * Math.min(1, dt * 4.5) + 24) % 24;
      }
    }

    if (this.weather === 'storm' && dt > 0) {
      this.stormNextTimer -= dt;
      if (this.stormNextTimer <= 0) {
        this.stormFlash = 1.0;
        this.stormNextTimer = 4.5 + Math.random() * 6.5;
        this.audio.playThunder();
      }
    }
    this.stormFlash = Math.max(0, this.stormFlash - dt * 4.2);

    const h = this.timeOfDayHours;
    const sunAngle = ((h - 6) / 13) * Math.PI;
    const sunElev = Math.sin(sunAngle);
    const sunHoriz = Math.cos(sunAngle);

    const dayFactor = THREE.MathUtils.clamp((sunElev - 0.05) / 0.45, 0, 1);
    const twilightBand = Math.exp(-Math.pow(sunElev / 0.24, 2));
    const nightFactor = THREE.MathUtils.clamp((-sunElev + 0.08) / 0.35, 0, 1);

    _cWork1.copy(_cTopDay).lerp(_cTopSunset, twilightBand).lerp(_cTopNight, nightFactor);
    _cWork2.copy(_cMidDay).lerp(_cMidSunset, twilightBand).lerp(_cMidNight, nightFactor);
    _cWork3.copy(_cBotDay).lerp(_cBotSunset, twilightBand).lerp(_cBotNight, nightFactor);

    if (this.weather === 'cloudy') {
      _cWork1.lerp(_cFogCloudy, 0.42);
      _cWork2.lerp(_cFogCloudy, 0.45);
      _cWork3.lerp(_cFogCloudy, 0.38);
    } else if (this.weather === 'rain') {
      _cWork1.lerp(_cFogRain, 0.55);
      _cWork2.lerp(_cFogRain, 0.58);
      _cWork3.lerp(_cFogRain, 0.5);
    } else if (this.weather === 'storm') {
      _cWork1.lerp(_cTopNight, 0.72);
      _cWork2.lerp(_cFogRain, 0.7);
      _cWork3.lerp(_cFogRain, 0.62);
    } else if (this.weather === 'fog') {
      _cWork1.lerp(_cFogHeavy, 0.65);
      _cWork2.lerp(_cFogHeavy, 0.72);
      _cWork3.lerp(_cFogHeavy, 0.75);
    } else if (this.weather === 'snow') {
      _cWork1.lerp(_cFogSnow, 0.52);
      _cWork2.lerp(_cFogSnow, 0.6);
      _cWork3.lerp(_cFogSnow, 0.66);
    }

    if (this.stormFlash > 0.02) {
      _cWork2.lerp(_cSunNight, this.stormFlash * 0.65);
      _cWork3.lerp(_cSunDay, this.stormFlash * 0.45);
    }

    (this.skyMat.uniforms.topColor.value as THREE.Color).copy(_cWork1);
    (this.skyMat.uniforms.midColor.value as THREE.Color).copy(_cWork2);
    (this.skyMat.uniforms.bottomColor.value as THREE.Color).copy(_cWork3);
    (this.skyMat.uniforms.cloudTint.value as THREE.Color).setHex(
      nightFactor > 0.5 || this.weather === 'storm'
        ? 0x1e293b
        : twilightBand > 0.4
          ? 0xfdba74
          : 0xf8fafc,
    );
    this.skyMat.uniforms.starIntensity.value =
      this.weather === 'clear' ? nightFactor : nightFactor * 0.16;

    const sunDir = this.skyMat.uniforms.sunDir.value as THREE.Vector3;
    sunDir.set(sunHoriz * 0.85, Math.max(-0.25, sunElev), 0.52).normalize();

    const inShowroom = this.phase === 'title' && this.garageOrbitActive;
    if (inShowroom) {
      this.scene.environment = this.studioEnvRT.texture;
      this.scene.environmentIntensity = 0.82;
      this.renderer.toneMappingExposure = 0.94;
    } else {
      if (this.graphicsQuality !== 'ultra' || !this.cubeRT) {
        this.scene.environment = this.outdoorEnvRT.texture;
      }
      this.scene.environmentIntensity = 0.34 + dayFactor * 0.32;
      this.renderer.toneMappingExposure = 0.9;
    }

    if (nightFactor > 0.65) {
      this.sunLight.color.copy(_cSunNight);
      this.sunLight.intensity = 0.62 + this.stormFlash * 2.2;
      this.sunLight.position.set(this.playerPos.x - 90, this.playerPos.y + 110, this.playerPos.z - 70);
    } else {
      _cWork1.copy(_cSunDay).lerp(_cSunSunset, twilightBand);
      this.sunLight.color.copy(_cWork1);
      const weatherDim =
        this.weather === 'storm'
          ? 0.44
          : this.weather === 'rain'
            ? 0.58
            : this.weather === 'fog' || this.weather === 'cloudy'
              ? 0.72
              : this.weather === 'snow'
                ? 0.82
                : 1.0;
      this.sunLight.intensity = (0.85 + dayFactor * 0.7) * weatherDim + this.stormFlash * 2.2;
      this.sunLight.position.set(
        this.playerPos.x + sunDir.x * 160,
        this.playerPos.y + Math.max(28, sunDir.y * 160),
        this.playerPos.z + sunDir.z * 160,
      );
    }
    this.sunLight.target.position.copy(this.playerPos);

    this.hemiLight.intensity = 0.22 + dayFactor * 0.24 + this.stormFlash * 0.45;
    this.rimLight.intensity = 0.14 + (1 - dayFactor) * 0.16;

    _cWork1.copy(_cSkyFogDay).lerp(_cSkyFogSunset, twilightBand * 0.75).lerp(_cSkyFogNight, nightFactor);
    if (this.weather === 'cloudy') _cWork1.lerp(_cFogCloudy, 0.4);
    else if (this.weather === 'rain') _cWork1.lerp(_cFogRain, 0.52);
    else if (this.weather === 'storm') _cWork1.lerp(_cTopNight, 0.62);
    else if (this.weather === 'fog') _cWork1.lerp(_cFogHeavy, 0.72);
    else if (this.weather === 'snow') _cWork1.lerp(_cFogSnow, 0.62);
    this.fogExp.color.copy(_cWork1);

    const targetDensity =
      this.weather === 'fog'
        ? 0.0046
        : this.weather === 'storm'
          ? 0.0029
          : this.weather === 'rain'
            ? 0.0023
            : this.weather === 'snow'
              ? 0.0022
              : this.weather === 'cloudy'
                ? 0.0014
                : 0.00095 + nightFactor * 0.0005;
    this.fogExp.density = targetDensity;

    const eveningFactor = Math.max(nightFactor, twilightBand * 0.65);
    const isWet = this.weather === 'rain' || this.weather === 'storm';
    this.track.cityWindowMaterial.emissiveIntensity = 0.08 + eveningFactor * 1.1;
    this.track.lampBulbMaterial.emissiveIntensity = 0.12 + eveningFactor * 1.35;
    this.track.lampPoolMaterial.opacity = THREE.MathUtils.clamp(
      eveningFactor * (isWet ? 0.52 : 0.34) + (isWet ? 0.14 : 0),
      0,
      0.62,
    );

    const beamOn = eveningFactor > 0.25 || this.weather !== 'clear';
    const beamInt = beamOn ? 1.5 + eveningFactor * 3.1 : 0;
    this.headlightLeft.intensity = beamInt;
    this.headlightRight.intensity = beamInt;
    this.playerRig.headlightPoolMat.opacity = beamOn
      ? THREE.MathUtils.clamp(0.16 + eveningFactor * 0.34 + (isWet ? 0.12 : 0), 0, 0.55)
      : 0;

    // 3D Moon opposite the sun at dusk & night
    const showMoon = !inShowroom && nightFactor > 0.16 && this.weather !== 'fog' && this.weather !== 'storm';
    this.moonMesh.visible = showMoon;
    this.moonHalo.visible = showMoon;
    if (showMoon) {
      const moonElev = Math.max(0.2, -sunDir.y + 0.35);
      _v1.set(-sunDir.x * 0.85, moonElev, -sunDir.z * 0.85).normalize();
      this.moonMesh.position.copy(this.camera.position).addScaledVector(_v1, 1120);
      this.moonHalo.position.copy(this.moonMesh.position);
      (this.moonHalo.material as THREE.SpriteMaterial).opacity = THREE.MathUtils.clamp(nightFactor * 0.32, 0.05, 0.32);
    }

    // 3D Drifting Sky Clouds
    const showClouds = !inShowroom && (this.isSoftwareGl || this.graphicsQuality !== 'low');
    this.cloudInst.visible = showClouds;
    if (showClouds) {
      const cloudMat = this.cloudInst.material as THREE.MeshBasicMaterial;
      cloudMat.color
        .setHex(0xe8eef5)
        .lerp(_cBotSunset, twilightBand * 0.65)
        .lerp(_cMidNight, nightFactor * 0.78);
      if (this.weather === 'storm' || this.weather === 'rain') {
        cloudMat.color.lerp(_cFogRain, 0.55);
      }
      cloudMat.opacity =
        this.weather === 'fog'
          ? 0.28
          : this.weather === 'cloudy' || this.weather === 'rain' || this.weather === 'storm'
            ? 0.82
            : 0.56 * (1 - nightFactor * 0.45);
      for (let i = 0; i < this.cloudSlots.length; i++) {
        const cl = this.cloudSlots[i];
        cl.x += cl.speed * dt;
        if (cl.x > 960) cl.x = -960;
        _dummy.position.set(cl.x, cl.y, cl.z);
        _dummy.lookAt(this.camera.position);
        _dummy.scale.set(cl.sx, cl.sy, 1);
        _dummy.updateMatrix();
        this.cloudInst.setMatrixAt(i, _dummy.matrix);
      }
      this.cloudInst.instanceMatrix.needsUpdate = true;
    }

    // Sun optical glare sprite
    const glareMat = this.sunGlareSprite.material as THREE.SpriteMaterial;
    const glareShow = this.weather === 'clear' && sunElev > 0.05 && !inShowroom;
    this.sunGlareSprite.visible = glareShow;
    if (glareShow) {
      this.sunGlareSprite.position.copy(this.camera.position).addScaledVector(sunDir, 950);
      glareMat.opacity = THREE.MathUtils.clamp((sunElev - 0.04) * 1.15, 0, 0.42);
      glareMat.color.copy(_cSunDay).lerp(_cSunSunset, twilightBand);
    }
  }

  private emitParticle(
    x: number, y: number, z: number,
    vx: number, vy: number, vz: number,
    size: number, maxLife: number, colorHex: number,
  ): void {
    const p = this.particles[this.particleCursor];
    this.particleCursor = (this.particleCursor + 1) % this.particles.length;
    p.active = true;
    p.life = 0;
    p.maxLife = maxLife;
    p.pos.set(x, y, z);
    p.vel.set(vx, vy, vz);
    p.size = size;
    p.colorHex = colorHex;
  }

  private triggerBanner(label: string, points: number): void {
    if (points > 0) this.skillScore += points;
    this.skillBanner = points > 0 ? `${label} +${points}` : label;
    this.skillBannerTimer = 1.8;
  }

  private tick = (): void => {
    if (this.disposed) return;

    const rawDt = this.clock.getDelta();
    const dt = Math.min(rawDt, 0.05);
    this.elapsedTime += dt;
    this.skyMat.uniforms.time.value = this.elapsedTime;
    this.track.windTimeUniform.value = this.elapsedTime;
    this.track.waterTimeUniform.value = this.elapsedTime;
    this.track.snowCoverUniform.value = THREE.MathUtils.damp(
      this.track.snowCoverUniform.value,
      this.weather === 'snow' ? 1.0 : 0.0,
      2.2,
      dt,
    );
    this.textures.waterNormal.offset.x = (this.elapsedTime * 0.018) % 1;
    this.textures.waterNormal.offset.y = (this.elapsedTime * 0.012) % 1;

    this.updateAtmosphere(dt);
    if (this.phase !== 'paused') {
      this.updateTrafficAndSignals(dt);
      this.updateRemoteCarsVisuals(dt);
    }

    if (this.hitstopTimer > 0) {
      this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
    } else if (this.phase === 'title') {
      this.updateTitleCamera(dt);
    } else if (this.phase === 'countdown') {
      this.updateCountdown(dt);
      this.updateParticles(dt);
      this.updateChaseCamera(dt);
    } else if (this.phase === 'playing') {
      this.updatePlayerPhysics(dt);
      if (this.isRivalRaceMode(this.activeEventMode)) {
        this.updateRivals(dt);
      }
      this.updateParticles(dt);
      this.updateChaseCamera(dt);
    }

    _forward.set(-Math.sin(this.playerYaw), 0, -Math.cos(this.playerYaw));
    _right.set(Math.cos(this.playerYaw), 0, -Math.sin(this.playerYaw));
    const carOrigin = this.phase === 'title' && this.garageOrbitActive ? _v1.set(0, 120.16, 0) : this.playerPos;
    this.headlightLeft.position.copy(carOrigin).addScaledVector(_forward, 1.98).addScaledVector(_right, -0.66);
    this.headlightLeft.position.y += 0.66;
    this.headlightLeftTarget.position.copy(carOrigin).addScaledVector(_forward, 30).addScaledVector(_right, -0.8);
    this.headlightLeftTarget.position.y -= 0.45;
    this.headlightRight.position.copy(carOrigin).addScaledVector(_forward, 1.98).addScaledVector(_right, 0.66);
    this.headlightRight.position.y += 0.66;
    this.headlightRightTarget.position.copy(carOrigin).addScaledVector(_forward, 30).addScaledVector(_right, 0.8);
    this.headlightRightTarget.position.y -= 0.45;

    if (this.weather === 'rain' || this.weather === 'storm') {
      this.updateRain(dt);
    } else if (this.weather === 'snow') {
      this.updateSnow(dt);
    }

    this.skyMesh.position.copy(this.camera.position);

    // Dynamic CubeCamera Environment Probe on Ultra Reflections / Quality (outdoors only)
    if (
      !this.isSoftwareGl &&
      (this.reflectionQuality === 'ultra' || this.graphicsQuality === 'ultra') &&
      !(this.phase === 'title' && this.garageOrbitActive) &&
      this.cubeCam &&
      this.cubeRT &&
      ++this.cubeUpdateCounter % 10 === 0
    ) {
      this.playerRig.root.visible = false;
      this.cubeCam.position.set(carOrigin.x, carOrigin.y + 0.9, carOrigin.z);
      this.cubeCam.update(this.renderer, this.scene);
      this.playerRig.root.visible = true;
      this.scene.environment = this.cubeRT.texture;
    }

    if (this.fxPass) {
      const spdKmh = Math.hypot(this.playerVel.x, this.playerVel.z) * 3.6;
      const mbFactor =
        this.motionBlurEnabled && this.phase === 'playing'
          ? THREE.MathUtils.clamp((spdKmh - 125) / 195, 0, 1) * (this.nitroActive ? 1.25 : 0.85)
          : 0;
      const dofFactor =
        this.depthOfFieldEnabled &&
        (this.cameraMode === 'cinematic' || this.cameraMode === 'free' || this.phase === 'title')
          ? 0.85
          : 0;
      this.fxPass.uniforms.uMotionBlur.value = THREE.MathUtils.damp(
        this.fxPass.uniforms.uMotionBlur.value as number,
        mbFactor,
        6,
        dt,
      );
      this.fxPass.uniforms.uDofAmount.value = THREE.MathUtils.damp(
        this.fxPass.uniforms.uDofAmount.value as number,
        dofFactor,
        6,
        dt,
      );
    }

    const useComposer =
      !this.isSoftwareGl &&
      this.composer !== null &&
      this.postProcessingEnabled &&
      (this.graphicsQuality === 'high' || this.graphicsQuality === 'ultra' || this.antiAliasing);
    if (!useComposer) {
      this.renderer.render(this.scene, this.camera);
    } else {
      this.composer!.render();
    }

    this.hudEmitAccum += dt;
    if (this.hudEmitAccum >= 0.045) {
      this.hudEmitAccum = 0;
      this.emitHud();
    }

    if (this.onlineRoomCode && this.onTelemetrySync && this.phase === 'playing') {
      this.telemetrySyncAccum += dt;
      if (this.telemetrySyncAccum >= 0.05) {
        this.telemetrySyncAccum = 0;
        const n = this.track.samples.length;
        this.onTelemetrySync({
          carId: this.selectedCar.id,
          colorHex: this.selectedCar.colorHex,
          x: this.playerPos.x,
          y: this.playerPos.y,
          z: this.playerPos.z,
          yaw: this.playerYaw,
          speed: Math.hypot(this.playerVel.x, this.playerVel.z),
          steerAngle: this.steerAngle,
          nitroActive: this.nitroActive,
          drifting: this.drifting,
          lap: this.playerLap,
          progress: (this.playerLap - 1) * n + this.playerSampleIdx,
        });
      }
    }

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  private updateRemoteCarsVisuals(dt: number): void {
    for (const slot of this.remoteCars.values()) {
      slot.currentPos.lerp(slot.targetPos, Math.min(1, dt * 12));
      let dYaw = slot.targetYaw - slot.currentYaw;
      while (dYaw > Math.PI) dYaw -= Math.PI * 2;
      while (dYaw < -Math.PI) dYaw += Math.PI * 2;
      slot.currentYaw += dYaw * Math.min(1, dt * 12);
      slot.rig.root.position.copy(slot.currentPos);
      slot.rig.root.rotation.set(0, slot.currentYaw, 0);
      slot.rig.wheels.forEach((w) => {
        w.rotation.x -= (slot.speed / 0.37) * dt;
      });
    }
  }

  private updateTrafficAndSignals(dt: number): void {
    if (this.graphicsQuality === 'low' && !this.isSoftwareGl) return;

    this.trafficSignalTimer = (this.trafficSignalTimer + dt) % 24;
    const nsGreen = this.trafficSignalTimer < 11;
    const ewGreen = this.trafficSignalTimer >= 12 && this.trafficSignalTimer < 23;

    for (const sig of this.track.trafficSignals) {
      sig.nsGreenMat.emissiveIntensity = nsGreen ? 2.5 : 0.1;
      sig.nsRedMat.emissiveIntensity = nsGreen ? 0.1 : 2.5;
      sig.ewGreenMat.emissiveIntensity = ewGreen ? 2.5 : 0.1;
      sig.ewRedMat.emissiveIntensity = ewGreen ? 0.1 : 2.5;
    }

    for (let i = 0; i < this.trafficCars.length; i++) {
      const tc = this.trafficCars[i];
      let shouldStop = false;

      // Check traffic signals
      for (const sig of this.track.trafficSignals) {
        if (tc.axis === 'z' && !nsGreen && Math.abs(tc.x - sig.x) < 12) {
          const distAhead = (sig.z - tc.z) * tc.dir;
          if (distAhead > 10 && distAhead < 22) shouldStop = true;
        }
        if (tc.axis === 'x' && !ewGreen && Math.abs(tc.z - sig.z) < 12) {
          const distAhead = (sig.x - tc.x) * tc.dir;
          if (distAhead > 10 && distAhead < 22) shouldStop = true;
        }
      }

      // Check player proximity ahead
      const pdx = this.playerPos.x - tc.x;
      const pdz = this.playerPos.z - tc.z;
      if (pdx * pdx + pdz * pdz < 120) {
        const fwdDot = tc.axis === 'z' ? pdz * tc.dir : pdx * tc.dir;
        if (fwdDot > 0 && fwdDot < 12) shouldStop = true;
      }

      const targetSpd = shouldStop ? 0 : tc.maxSpeed;
      tc.speed = THREE.MathUtils.damp(tc.speed, targetSpd, 4.5, dt);

      if (tc.axis === 'z') {
        tc.z += tc.dir * tc.speed * dt;
        if (tc.z > 245) tc.z = -165;
        if (tc.z < -165) tc.z = 245;
      } else {
        tc.x += tc.dir * tc.speed * dt;
        if (tc.x > -15) tc.x = -380;
        if (tc.x < -380) tc.x = -15;
      }

      // Player collision with traffic in open world
      if (this.phase === 'playing' && !this.isRivalRaceMode(this.activeEventMode)) {
        const dx = this.playerPos.x - tc.x;
        const dz = this.playerPos.z - tc.z;
        const distSq = dx * dx + dz * dz;
        if (distSq < 9.2 && distSq > 0.01) {
          const dist = Math.sqrt(distSq);
          const nx = dx / dist;
          const nz = dz / dist;
          this.playerPos.x += nx * (3.05 - dist);
          this.playerPos.z += nz * (3.05 - dist);
          this.playerVel.x += nx * 9;
          this.playerVel.z += nz * 9;
          this.playerVel.multiplyScalar(0.84);
          this.shakeIntensity = 0.45;
          this.audio.playImpact(0.7);
        }
      }

      const yaw = tc.axis === 'z' ? (tc.dir > 0 ? Math.PI : 0) : (tc.dir > 0 ? -Math.PI / 2 : Math.PI / 2);
      _dummy.position.set(tc.x, 0.08, tc.z);
      _dummy.rotation.set(0, yaw, 0);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      this.trafficBodyInst.setMatrixAt(i, _dummy.matrix);
      this.trafficCabinInst.setMatrixAt(i, _dummy.matrix);

      // Rear LED Taillight bar behind trunk
      _forward.set(-Math.sin(yaw), 0, -Math.cos(yaw));
      _right.set(Math.cos(yaw), 0, -Math.sin(yaw));
      _dummy.position.set(tc.x - _forward.x * 2.13, 0.72, tc.z - _forward.z * 2.13);
      _dummy.rotation.set(0, yaw, 0);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      this.trafficTailInst.setMatrixAt(i, _dummy.matrix);

      // Four spinning traffic wheels
      tc.wheelSpin -= (tc.speed / 0.34) * dt;
      const wheelOffsets: readonly [number, number][] = [
        [-0.86, 1.32],
        [0.86, 1.32],
        [-0.86, -1.32],
        [0.86, -1.32],
      ];
      for (let w = 0; w < 4; w++) {
        const [ox, oz] = wheelOffsets[w];
        _dummy.position.set(
          tc.x + _right.x * ox + _forward.x * oz,
          0.34,
          tc.z + _right.z * ox + _forward.z * oz,
        );
        _dummy.rotation.set(tc.wheelSpin, yaw, 0, 'YXZ');
        _dummy.scale.set(1, 1, 1);
        _dummy.updateMatrix();
        this.trafficWheelInst.setMatrixAt(i * 4 + w, _dummy.matrix);
      }
    }
    this.trafficBodyInst.instanceMatrix.needsUpdate = true;
    this.trafficCabinInst.instanceMatrix.needsUpdate = true;
    this.trafficWheelInst.instanceMatrix.needsUpdate = true;
    this.trafficTailInst.instanceMatrix.needsUpdate = true;

    // Pedestrians strolling on sidewalks (Torso + Head)
    for (let i = 0; i < this.pedestrians.length; i++) {
      const p = this.pedestrians[i];
      p.phase += dt * 5.2;
      if (p.axis === 'z') {
        p.z += p.dir * 1.45 * dt;
        if (p.z > p.maxBound || p.z < p.minBound) p.dir *= -1;
      } else {
        p.x += p.dir * 1.45 * dt;
        if (p.x > p.maxBound || p.x < p.minBound) p.dir *= -1;
      }
      const bobY = 0.08 + Math.abs(Math.sin(p.phase)) * 0.08;
      const pYaw = p.axis === 'z' ? (p.dir > 0 ? 0 : Math.PI) : p.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      _dummy.position.set(p.x, bobY, p.z);
      _dummy.rotation.set(0, pYaw, 0);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      this.pedInst.setMatrixAt(i, _dummy.matrix);

      _dummy.position.set(p.x, bobY + 1.44, p.z);
      _dummy.updateMatrix();
      this.pedHeadInst.setMatrixAt(i, _dummy.matrix);
    }
    this.pedInst.instanceMatrix.needsUpdate = true;
    this.pedHeadInst.instanceMatrix.needsUpdate = true;
  }

  private updateRain(dt: number): void {
    const cx = this.camera.position.x;
    const cy = this.camera.position.y;
    const cz = this.camera.position.z;
    const isStorm = this.weather === 'storm';
    const effScale =
      this.effectsQuality === 'low' ? 0.35 : this.effectsQuality === 'medium' ? 0.65 : this.effectsQuality === 'high' ? 0.88 : 1.0;
    const activeDrops = Math.floor((isStorm ? this.rainDrops.length : Math.min(320, this.rainDrops.length)) * effScale);
    for (let i = 0; i < this.rainDrops.length; i++) {
      if (i >= activeDrops) {
        _dummy.scale.set(0, 0, 0);
        _dummy.updateMatrix();
        this.rainMesh.setMatrixAt(i, _dummy.matrix);
        continue;
      }
      const r = this.rainDrops[i];
      r.y -= r.speed * (isStorm ? 1.28 : 1.0) * dt;
      if (r.y < -2) {
        r.y = 19 + Math.random() * 4;
        r.x = (Math.random() - 0.5) * 46;
        r.z = (Math.random() - 0.5) * 46;
      }
      _dummy.position.set(cx + r.x, Math.max(0.2, cy + r.y - 6), cz + r.z);
      _dummy.rotation.set(0, 0, isStorm ? 0.2 : 0.09);
      _dummy.scale.set(1, isStorm ? 1.3 : 1, 1);
      _dummy.updateMatrix();
      this.rainMesh.setMatrixAt(i, _dummy.matrix);
    }
    this.rainMesh.instanceMatrix.needsUpdate = true;
  }

  private updateSnow(dt: number): void {
    const cx = this.camera.position.x;
    const cy = this.camera.position.y;
    const cz = this.camera.position.z;
    const effScale =
      this.effectsQuality === 'low' ? 0.35 : this.effectsQuality === 'medium' ? 0.65 : this.effectsQuality === 'high' ? 0.88 : 1.0;
    const activeFlakes = Math.floor(this.snowFlakes.length * effScale);
    for (let i = 0; i < this.snowFlakes.length; i++) {
      if (i >= activeFlakes) {
        _dummy.scale.set(0, 0, 0);
        _dummy.updateMatrix();
        this.snowMesh.setMatrixAt(i, _dummy.matrix);
        continue;
      }
      const s = this.snowFlakes[i];
      s.y -= s.speed * dt;
      s.phase += dt * 2.1;
      s.x += Math.sin(s.phase) * dt * 1.4;
      if (s.y < -2) {
        s.y = 19 + Math.random() * 4;
        s.x = (Math.random() - 0.5) * 48;
        s.z = (Math.random() - 0.5) * 48;
      }
      _dummy.position.set(cx + s.x, Math.max(0.25, cy + s.y - 6), cz + s.z);
      _dummy.lookAt(this.camera.position);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      this.snowMesh.setMatrixAt(i, _dummy.matrix);
    }
    this.snowMesh.instanceMatrix.needsUpdate = true;
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private updateTitleCamera(dt: number): void {
    if (this.garageOrbitActive && this.garageInteriorView) {
      this.garageStageGroup.visible = true;
      const carYaw = this.playerRig.root.rotation.y;
      _forward.set(-Math.sin(carYaw), 0, -Math.cos(carYaw));
      _right.set(Math.cos(carYaw), 0, -Math.sin(carYaw));
      _camDesired
        .set(0, 120.16, 0)
        .addScaledVector(_right, -0.34)
        .addScaledVector(_forward, 0.08);
      _camDesired.y += 1.04 + (this.selectedCar.rideHeightOffset ?? 0);
      _lookTarget
        .set(0, 120.16, 0)
        .addScaledVector(_forward, 2.8)
        .addScaledVector(_right, -0.14);
      _lookTarget.y += 0.92 + (this.selectedCar.rideHeightOffset ?? 0);

      this.camCurrentPos.x = THREE.MathUtils.damp(this.camCurrentPos.x, _camDesired.x, 9, dt);
      this.camCurrentPos.y = THREE.MathUtils.damp(this.camCurrentPos.y, _camDesired.y, 9, dt);
      this.camCurrentPos.z = THREE.MathUtils.damp(this.camCurrentPos.z, _camDesired.z, 9, dt);
      this.camCurrentLook.x = THREE.MathUtils.damp(this.camCurrentLook.x, _lookTarget.x, 10, dt);
      this.camCurrentLook.y = THREE.MathUtils.damp(this.camCurrentLook.y, _lookTarget.y, 10, dt);
      this.camCurrentLook.z = THREE.MathUtils.damp(this.camCurrentLook.z, _lookTarget.z, 10, dt);

      this.camera.position.copy(this.camCurrentPos);
      this.camera.lookAt(this.camCurrentLook);
      this.camera.fov = 58;
      this.camera.updateProjectionMatrix();
      return;
    }

    if (!this.isDraggingOrbit) {
      this.titleOrbitAngle += dt * (this.garageOrbitActive ? 0.16 : 0.24);
    }
    const anchorX = this.garageOrbitActive ? 0 : this.playerPos.x;
    const anchorY = this.garageOrbitActive ? 120.16 : this.playerPos.y;
    const anchorZ = this.garageOrbitActive ? 0 : this.playerPos.z;

    if (this.garageOrbitActive) {
      this.garageStageGroup.visible = true;
      this.garageTurnTable.rotation.y += dt * 0.22;
      this.playerRig.root.rotation.y += dt * 0.22;
    } else {
      this.garageStageGroup.visible = false;
    }

    const r = this.titleOrbitRadius;
    const targetX = anchorX + Math.sin(this.titleOrbitAngle) * Math.cos(this.titleOrbitPitch) * r;
    const targetZ = anchorZ + Math.cos(this.titleOrbitAngle) * Math.cos(this.titleOrbitPitch) * r;
    const targetY = anchorY + 0.65 + Math.sin(this.titleOrbitPitch) * r;

    this.camCurrentPos.x = THREE.MathUtils.damp(this.camCurrentPos.x, targetX, 8, dt);
    this.camCurrentPos.y = THREE.MathUtils.damp(this.camCurrentPos.y, targetY, 8, dt);
    this.camCurrentPos.z = THREE.MathUtils.damp(this.camCurrentPos.z, targetZ, 8, dt);
    this.camera.position.copy(this.camCurrentPos);

    _lookTarget.set(anchorX, anchorY + (this.garageOrbitActive ? 0.58 : 0.68), anchorZ);
    this.camCurrentLook.x = THREE.MathUtils.damp(this.camCurrentLook.x, _lookTarget.x, 10, dt);
    this.camCurrentLook.y = THREE.MathUtils.damp(this.camCurrentLook.y, _lookTarget.y, 10, dt);
    this.camCurrentLook.z = THREE.MathUtils.damp(this.camCurrentLook.z, _lookTarget.z, 10, dt);
    this.camera.lookAt(this.camCurrentLook);
    this.camera.fov = 46;
    this.camera.updateProjectionMatrix();
  }

  private updateCountdown(dt: number): void {
    this.countdownTimer -= dt;
    const step = Math.ceil(this.countdownTimer);
    if (step !== this.lastCountdownBeep && step >= 0 && step <= 3) {
      this.lastCountdownBeep = step;
      this.audio.playCountdown(step);
      this.track.startLights.forEach((mat, idx) => {
        if (step === 0) mat.emissive.setHex(0x22c55e);
        else if (3 - step >= idx) mat.emissive.setHex(0xef4444);
      });
    }

    const rev = this.input.throttle ? 0.68 : 0.14;
    this.audio.updateTelemetry(true, rev, 1, this.input.throttle, 0, false, 0, this.weather === 'rain', 0);

    if (this.countdownTimer <= 0) {
      this.phase = 'playing';
      this.onPhaseChange?.('playing');
      window.setTimeout(() => {
        this.track.startLights.forEach((mat) => mat.emissive.setHex(0x000000));
      }, 900);
    }
  }

  private finishRace(finalPos: number): void {
    this.phase = 'finished';
    this.waypointBeacon.visible = false;
    this.audio.setMusicMode('menu');
    this.audio.updateTelemetry(false, 0, 1, false, 0, false, 0, false, 0);

    let champCompleted = false;
    let champWinner = false;
    if (this.championship && this.championship.active) {
      const ptsByPos = [25, 18, 15, 12];
      const earned = ptsByPos[Math.min(3, finalPos - 1)] ?? 10;
      this.championship.playerPoints += earned;
      this.championship.standings = this.championship.standings.map((s, idx) => {
        if (s.isPlayer) return { ...s, points: this.championship!.playerPoints };
        const rivalBonus = ptsByPos[(idx + finalPos) % 4];
        return { ...s, points: s.points + rivalBonus };
      });
      this.championship.standings.sort((a, b) => b.points - a.points);
      if (this.championship.round >= this.championship.totalRounds) {
        champCompleted = true;
        champWinner = this.championship.standings[0]?.isPlayer ?? false;
      }
    }

    this.onGameEvent?.({
      type: 'race_finish',
      mode: this.activeEventMode,
      position: finalPos,
      skillScore: this.skillScore,
      bestLapMs: this.bestLapMs,
      totalTimeMs: this.totalTimeMs,
      championshipCompleted: champCompleted,
      championshipWinner: champWinner,
    });
    this.onPhaseChange?.('finished');
    this.emitHud();
  }

  private updatePlayerPhysics(dt: number): void {
    const spec = this.selectedCar;
    this.lapTimeMs += dt * 1000;
    this.totalTimeMs += dt * 1000;

    if (this.skillBannerTimer > 0) {
      this.skillBannerTimer -= dt;
      if (this.skillBannerTimer <= 0) this.skillBanner = null;
    }
    if (this.nearMissCooldown > 0) this.nearMissCooldown -= dt;
    if (this.garagePromptCooldown > 0) this.garagePromptCooldown -= dt;
    for (const k of Object.keys(this.speedTrapCooldowns)) {
      if (this.speedTrapCooldowns[k] > 0) this.speedTrapCooldowns[k] -= dt;
    }

    if (this.activeEventMode === 'drift' && this.totalTimeMs >= DRIFT_CHALLENGE_DURATION_MS) {
      if (this.driftPointsPending > 20) {
        const pts = Math.round(this.driftPointsPending / 10) * 10;
        this.skillScore += pts;
        this.onGameEvent?.({ type: 'drift_banked', points: pts });
        this.driftPointsPending = 0;
      }
      this.finishRace(1);
      return;
    }

    let steerInput = this.input.steerAnalog;
    if (this.input.steerLeft) steerInput -= 1;
    if (this.input.steerRight) steerInput += 1;
    steerInput = THREE.MathUtils.clamp(steerInput, -1, 1);
    this.steerAngle = THREE.MathUtils.damp(this.steerAngle, steerInput, 11, dt);

    _forward.set(-Math.sin(this.playerYaw), 0, -Math.cos(this.playerYaw));
    _right.set(Math.cos(this.playerYaw), 0, -Math.sin(this.playerYaw));

    const forwardSpeed = this.playerVel.dot(_forward);
    const lateralSpeed = this.playerVel.dot(_right);
    const absSpeed = Math.hypot(this.playerVel.x, this.playerVel.z);

    // Fuel / Battery depletion in Free Roam (gentle & non-punishing)
    if (this.activeEventMode === 'freeroam' && this.input.throttle && absSpeed > 5) {
      this.fuelAmount = Math.max(0, this.fuelAmount - dt * 0.28);
    }
    const lowFuelLimit = this.activeEventMode === 'freeroam' && this.fuelAmount <= 0 ? 0.38 : 1.0;

    const wantsNitro = this.input.nitro && this.nitroAmount > 2 && forwardSpeed > 8;
    this.nitroActive = wantsNitro;
    if (wantsNitro) {
      this.nitroAmount = Math.max(0, this.nitroAmount - dt * 26);
    } else {
      this.nitroAmount = Math.min(100, this.nitroAmount + dt * 5.0);
    }

    const isAllTerrain =
      spec.category === 'Rally' || spec.category === 'SUV & 4x4' || spec.tireCompound === 'offroad';
    const offroadGripMult = this.isOffroad ? (isAllTerrain ? 0.96 : 0.78) : 1.0;
    const isWet = this.weather === 'rain' || this.weather === 'storm';
    const rainGripMult = isWet
      ? spec.drivetrain === 'AWD'
        ? 0.91
        : 0.84
      : this.weather === 'snow'
        ? isAllTerrain
          ? 0.92
          : 0.86
        : 1.0;
    const boostMult = wantsNitro ? 1.24 : 1.0;
    const effectiveMaxSpeed =
      spec.maxSpeed * boostMult * (this.isOffroad && !isAllTerrain ? 0.82 : 1.0) * lowFuelLimit;

    // Manual Gearbox Speed Cap per Gear
    const gearCap = this.manualGearbox ? (this.manualGear / 6) * effectiveMaxSpeed * 1.06 : effectiveMaxSpeed;

    let accel = 0;
    if (this.input.throttle) {
      const speedRatio = Math.max(0, forwardSpeed / Math.max(10, gearCap));
      const evLaunch = spec.isElectric ? 1.18 : 1.0;
      const awdLaunch = spec.drivetrain === 'AWD' && absSpeed < 22 ? 1.14 : 1.0;
      const limiter = this.manualGearbox && forwardSpeed > gearCap ? 0.05 : 1.0;
      accel += spec.acceleration * evLaunch * awdLaunch * limiter * (1 - 0.5 * speedRatio) * (wantsNitro ? 1.5 : 1.0);
    }
    if (this.input.brake) {
      accel += forwardSpeed > 2 ? -spec.brakingPower * rainGripMult : -19;
    }

    const offroadDrag = this.isOffroad ? (isAllTerrain ? 0.2 : 0.65) : 0;
    const drag = -0.004 * forwardSpeed * Math.abs(forwardSpeed) - (0.14 + offroadDrag) * forwardSpeed;
    const newForwardSpeed = THREE.MathUtils.clamp(
      forwardSpeed + (accel + drag) * dt,
      -20,
      effectiveMaxSpeed,
    );

    const speedFactor = THREE.MathUtils.clamp(absSpeed / 16, 0, 1);
    const isDrifting =
      !this.isAirborne &&
      ((this.input.drift && absSpeed > 16 && Math.abs(this.steerAngle) > 0.14) ||
        (Math.abs(lateralSpeed) > 6.2 && absSpeed > 22));
    this.drifting = isDrifting;

    const dirSign = forwardSpeed >= -0.5 ? 1 : -1;
    const driftTurnMult = isDrifting ? (spec.drivetrain === 'RWD' ? 1.36 : 1.24) : 1.0;
    const yawRate =
      -this.steerAngle *
      spec.handling *
      speedFactor *
      driftTurnMult *
      dirSign *
      (this.isAirborne ? 0.22 : offroadGripMult * rainGripMult);
    this.playerYaw += yawRate * dt;

    _forward.set(-Math.sin(this.playerYaw), 0, -Math.cos(this.playerYaw));
    _right.set(Math.cos(this.playerYaw), 0, -Math.sin(this.playerYaw));

    const lateralDamping = (isDrifting ? 3.1 : 10.5) * offroadGripMult * rainGripMult;
    const newLateralSpeed = lateralSpeed * Math.exp(-lateralDamping * dt);

    this.playerVel
      .copy(_forward)
      .multiplyScalar(newForwardSpeed)
      .addScaledVector(_right, newLateralSpeed);

    this.playerPos.addScaledVector(this.playerVel, dt);

    this.distanceTickAccum += absSpeed * dt;
    if (this.distanceTickAccum >= 50) {
      const m = Math.floor(this.distanceTickAccum);
      this.distanceTickAccum -= m;
      this.onGameEvent?.({
        type: 'distance_tick',
        meters: m,
        isNight: this.isNightHour(),
        isRaining: this.weather === 'rain' || this.weather === 'storm',
      });
    }

    const prevIdx = this.playerSampleIdx;
    const surface = this.track.getSurfaceAt(this.playerPos.x, this.playerPos.z, prevIdx);
    this.playerSampleIdx = surface.sampleIndex;
    this.isOffroad = !surface.onRoad;

    const samples = this.track.samples;
    const n = samples.length;
    const sample = samples[surface.sampleIndex];

    const newBiome = this.track.getBiomeAt(this.playerPos.x, this.playerPos.z);
    if (newBiome !== this.currentBiome) {
      this.currentBiome = newBiome;
      this.triggerBanner(newBiome.toUpperCase(), 150);
      this.onGameEvent?.({ type: 'biome_visit', biome: newBiome });
    }

    // POIs: Fuel Stations, Tuning Garages & Secret Bonus Boards
    let foundGarage = false;
    let foundFuel = false;
    for (const poi of this.track.pois) {
      const dx = this.playerPos.x - poi.position.x;
      const dz = this.playerPos.z - poi.position.z;
      if (dx * dx + dz * dz < poi.radius * poi.radius) {
        if (poi.kind === 'fuel') {
          foundFuel = true;
          if (this.fuelAmount < 99 || this.nitroAmount < 99) {
            this.fuelAmount = 100;
            this.nitroAmount = 100;
            this.audio.playRewardChime();
            this.triggerBanner('FUEL & NITRO REFILLED', 50);
          }
        } else if (poi.kind === 'garage') {
          foundGarage = true;
        } else if (poi.kind === 'secret' && !this.discoveredSecrets.has(poi.id)) {
          this.discoveredSecrets.add(poi.id);
          if (poi.mesh) poi.mesh.visible = false;
          this.audio.playRewardChime();
          this.triggerBanner(`SECRET · ${poi.label.toUpperCase()}`, 500);
          this.onGameEvent?.({ type: 'secret_found', secretId: poi.id, label: poi.label });
        }
      }
    }
    this.nearGarage = foundGarage;
    this.nearGasStation = foundFuel;

    // Guardrail Constraints for Circuit / TimeTrial ONLY
    const enforceTrackWalls = this.activeEventMode === 'circuit' || this.activeEventMode === 'timetrial';
    if (enforceTrackWalls) {
      const maxLateral = this.track.roadHalfWidth + 0.55;
      if (Math.abs(surface.lateralOffset) > maxLateral) {
        const sign = Math.sign(surface.lateralOffset);
        const excess = Math.abs(surface.lateralOffset) - maxLateral;
        this.playerPos.addScaledVector(sample.right, -sign * excess);
        const outVel = this.playerVel.dot(sample.right);
        if (outVel * sign > 0) {
          this.playerVel.addScaledVector(sample.right, -outVel * 1.35);
          this.playerVel.multiplyScalar(0.84);
          if (Math.abs(outVel) > 6) {
            this.shakeIntensity = Math.min(0.55, Math.abs(outVel) * 0.024);
            this.audio.playImpact(Math.min(1, Math.abs(outVel) / 22));
            for (let k = 0; k < 5; k++) {
              this.emitParticle(
                this.playerPos.x, this.playerPos.y + 0.5, this.playerPos.z,
                (Math.random() - 0.5) * 10, 2 + Math.random() * 5, (Math.random() - 0.5) * 10,
                0.42, 0.35, 0xfbbf24,
              );
            }
          }
        }
      }
    } else {
      const worldMax = 1040;
      if (this.playerPos.x > worldMax) { this.playerPos.x = worldMax; this.playerVel.x = -Math.abs(this.playerVel.x) * 0.4; }
      if (this.playerPos.x < -worldMax) { this.playerPos.x = -worldMax; this.playerVel.x = Math.abs(this.playerVel.x) * 0.4; }
      if (this.playerPos.z > worldMax) { this.playerPos.z = worldMax; this.playerVel.z = -Math.abs(this.playerVel.z) * 0.4; }
      if (this.playerPos.z < -worldMax) { this.playerPos.z = -worldMax; this.playerVel.z = Math.abs(this.playerVel.z) * 0.4; }

      for (const [bx, bz] of CITY_BLOCKS) {
        const halfX = 33.5;
        const halfZ = 37.5;
        const dx = this.playerPos.x - bx;
        const dz = this.playerPos.z - bz;
        if (Math.abs(dx) < halfX && Math.abs(dz) < halfZ) {
          const penX = halfX - Math.abs(dx);
          const penZ = halfZ - Math.abs(dz);
          if (penX < penZ) {
            this.playerPos.x = bx + Math.sign(dx || 1) * halfX;
            this.playerVel.x *= -0.45;
          } else {
            this.playerPos.z = bz + Math.sign(dz || 1) * halfZ;
            this.playerVel.z *= -0.45;
          }
          if (absSpeed > 10) {
            this.shakeIntensity = 0.35;
            this.audio.playImpact(0.5);
          }
        }
      }
    }

    // Vertical Jump / Airborne Physics
    const groundY = Math.max(-3.1, surface.height);
    const groundRiseRate = (groundY - this.prevGroundY) / Math.max(0.004, dt);
    this.prevGroundY = groundY;

    if (!this.isAirborne) {
      if (groundY < this.playerPos.y - 0.55) {
        this.isAirborne = true;
        this.playerVy = Math.max(2.5, Math.min(18, absSpeed * 0.24));
      } else {
        this.playerPos.y = THREE.MathUtils.damp(this.playerPos.y, groundY, 22, dt);
        this.playerVy = Math.max(0, Math.min(16, groundRiseRate));
      }
    } else {
      this.playerVy -= 24 * dt;
      this.playerPos.y += this.playerVy * dt;
      if (this.playerPos.y <= groundY) {
        this.playerPos.y = groundY;
        const impactVy = Math.abs(this.playerVy);
        this.isAirborne = false;
        this.playerVy = 0;
        if (impactVy > 6) {
          this.shakeIntensity = Math.min(0.5, impactVy * 0.03);
          this.bodyPitch = 0.06;
          this.suspVel = -Math.min(1.6, impactVy * 0.12);
          this.audio.playImpact(Math.min(0.85, impactVy / 20));
          this.triggerBanner('AIRBORNE', 350);
          this.onGameEvent?.({ type: 'airborne' });
        }
      }
    }

    // Spring-damper suspension body rebound
    const suspAccel = -this.suspOffset * 85 - this.suspVel * 11;
    this.suspVel += suspAccel * dt;
    this.suspOffset = THREE.MathUtils.clamp(this.suspOffset + this.suspVel * dt, -0.11, 0.09);

    // Speed Traps Detection
    const kmh = Math.round(absSpeed * 3.6);
    for (const tr of this.track.speedTraps) {
      if ((this.speedTrapCooldowns[tr.id] ?? 0) <= 0) {
        const dx = this.playerPos.x - tr.position.x;
        const dz = this.playerPos.z - tr.position.z;
        if (dx * dx + dz * dz < tr.radius * tr.radius && kmh > 60) {
          this.speedTrapCooldowns[tr.id] = 8.0;
          this.audio.playRewardChime();
          this.triggerBanner(`SPEED TRAP · ${kmh} KM/H`, Math.round(kmh * 2));
          this.onGameEvent?.({ type: 'speed_trap', speedKmh: kmh, trapName: tr.name });
        }
      }
    }

    // Point-to-Point Waypoints (Sprint / Drag / Offroad / Mountain)
    if (
      this.activeEventMode === 'sprint' ||
      this.activeEventMode === 'offroad' ||
      this.activeEventMode === 'mountain' ||
      this.activeEventMode === 'drag'
    ) {
      const list =
        this.activeEventMode === 'sprint'
          ? this.track.sprintWaypoints
          : this.activeEventMode === 'offroad'
            ? this.track.offroadWaypoints
            : this.activeEventMode === 'mountain'
              ? this.track.mountainWaypoints
              : [this.track.dragStart, this.track.dragFinish];

      const wp = list[this.activeWaypointIdx];
      if (wp) {
        this.waypointBeacon.visible = true;
        this.waypointBeacon.position.set(wp.x, wp.y + 9, wp.z);
        const dx = this.playerPos.x - wp.x;
        const dz = this.playerPos.z - wp.z;
        if (dx * dx + dz * dz < 225) {
          this.audio.playCheckpoint();
          if (this.activeWaypointIdx >= list.length - 1) {
            this.finishRace(this.computeRacePosition());
            return;
          }
          this.activeWaypointIdx++;
          this.triggerBanner(`CHECKPOINT ${this.activeWaypointIdx}/${list.length - 1}`, 200);
        }
      }
    } else {
      this.waypointBeacon.visible = false;
    }

    // Lap & Checkpoints (Circuit & Time Trial)
    const headingDot = _forward.dot(sample.tangent);
    this.wrongWay = enforceTrackWalls && absSpeed > 8 && headingDot < -0.35;

    if (enforceTrackWalls) {
      const progressRatio = surface.sampleIndex / n;
      if (progressRatio > 0.28 && progressRatio < 0.44 && !this.passedCheck1) {
        this.passedCheck1 = true;
        this.audio.playCheckpoint();
      }
      if (progressRatio > 0.6 && progressRatio < 0.78 && this.passedCheck1 && !this.passedCheck2) {
        this.passedCheck2 = true;
        this.audio.playCheckpoint();
      }
      if (prevIdx > n * 0.85 && surface.sampleIndex < n * 0.15) {
        if (this.passedCheck1 && this.passedCheck2) {
          if (this.bestLapMs === null || this.lapTimeMs < this.bestLapMs) {
            this.bestLapMs = this.lapTimeMs;
          }
          this.audio.playCheckpoint();
          this.triggerBanner(`LAP ${this.playerLap} COMPLETE`, 500);
          this.lapTimeMs = 0;
          this.passedCheck1 = false;
          this.passedCheck2 = false;

          if (this.activeEventMode === 'circuit' && this.playerLap >= this.totalLaps) {
            this.finishRace(this.computeRacePosition());
            return;
          }
          this.playerLap++;
        }
      }
    }

    // Persistent Tire Skidmarks during Drifting or Hard Braking on Asphalt
    this.skidCooldown = Math.max(0, this.skidCooldown - dt);
    const hardBraking = this.input.brake && forwardSpeed > 18 && !this.isAirborne;
    if (!this.isAirborne && !this.isOffroad && (isDrifting || hardBraking) && this.skidCooldown <= 0) {
      this.skidCooldown = 0.045;
      for (const side of [-0.74, 0.74]) {
        const idx = this.skidCursor;
        this.skidCursor = (this.skidCursor + 1) % this.skidMesh.count;
        _v1.copy(this.playerPos).addScaledVector(_forward, -1.36).addScaledVector(_right, side);
        _dummy.position.set(_v1.x, this.playerPos.y + 0.072, _v1.z);
        _dummy.rotation.set(0, this.playerYaw, 0);
        _dummy.scale.set(1, 1, 1);
        _dummy.updateMatrix();
        this.skidMesh.setMatrixAt(idx, _dummy.matrix);
      }
      this.skidMesh.instanceMatrix.needsUpdate = true;
    }

    // Drift Smoke & Off-Road Desert Dust
    if (isDrifting) {
      this.driftPointsPending += dt * 240 * (absSpeed / 34);
      this.nitroAmount = Math.min(100, this.nitroAmount + dt * 11);
      if (Math.random() < 0.7) {
        const smokeHex = this.isOffroad ? 0xd6a874 : 0xe2e8f0;
        for (const side of [-0.95, 0.95]) {
          _v1.copy(this.playerPos).addScaledVector(_forward, -1.4).addScaledVector(_right, side);
          this.emitParticle(
            _v1.x, _v1.y + 0.18, _v1.z,
            (Math.random() - 0.5) * 2.2, 0.7 + Math.random() * 1.1, (Math.random() - 0.5) * 2.2,
            1.15, 0.55, smokeHex,
          );
        }
      }
    } else {
      if (this.driftPointsPending > 40) {
        const pts = Math.round(this.driftPointsPending / 10) * 10;
        this.triggerBanner('DRIFT', pts);
        this.onGameEvent?.({ type: 'drift_banked', points: pts });
      }
      this.driftPointsPending = 0;

      if (
        !this.isAirborne &&
        absSpeed > 14 &&
        (this.isOffroad || this.weather === 'rain' || this.weather === 'storm' || this.weather === 'snow') &&
        Math.random() < 0.55
      ) {
        const sprayColor = this.isOffroad ? 0xc2935b : this.weather === 'snow' ? 0xf8fafc : 0xcbd5e1;
        for (const side of [-0.95, 0.95]) {
          _v1.copy(this.playerPos).addScaledVector(_forward, -1.5).addScaledVector(_right, side);
          this.emitParticle(
            _v1.x, _v1.y + 0.16, _v1.z,
            (Math.random() - 0.5) * 1.6, 0.4 + Math.random() * 0.8, (Math.random() - 0.5) * 1.6,
            0.75, 0.38, sprayColor,
          );
        }
      }
    }

    this.playerRig.nitroFlames.forEach((f) => {
      f.visible = wantsNitro;
      if (wantsNitro) f.scale.set(1, 1, 0.85 + Math.random() * 0.45);
    });
    if (wantsNitro && Math.random() < 0.72) {
      _v1.copy(this.playerPos).addScaledVector(_forward, -2.35);
      this.emitParticle(
        _v1.x + (Math.random() - 0.5) * 0.7, _v1.y + 0.34, _v1.z + (Math.random() - 0.5) * 0.7,
        -_forward.x * 8, 0.3, -_forward.z * 8,
        0.52, 0.24, 0x38bdf8,
      );
    }

    // Transform Car Body, Suspension, Wheels & Cockpit Steering Wheel
    this.playerRig.root.position.copy(this.playerPos);
    const slopePitch =
      surface.onRoad &&
      Math.hypot(this.playerPos.x - sample.position.x, this.playerPos.z - sample.position.z) < this.track.roadHalfWidth + 2
        ? Math.asin(THREE.MathUtils.clamp(sample.tangent.y, -0.35, 0.35))
        : this.isAirborne
          ? THREE.MathUtils.clamp(this.playerVy * 0.025, -0.25, 0.25)
          : 0;
    this.playerRig.root.rotation.set(slopePitch, this.playerYaw, 0, 'YXZ');

    const targetRoll = THREE.MathUtils.clamp(-this.steerAngle * (absSpeed / 65) * 0.09, -0.09, 0.09);
    const targetPitch = (this.input.brake ? 0.032 : 0) - (this.input.throttle ? 0.022 : 0) - (wantsNitro ? 0.025 : 0);
    this.bodyRoll = THREE.MathUtils.damp(this.bodyRoll, targetRoll, 9, dt);
    this.bodyPitch = THREE.MathUtils.damp(this.bodyPitch, targetPitch, 10, dt);
    this.playerRig.bodyGroup.rotation.set(this.bodyPitch, 0, this.bodyRoll);
    this.playerRig.bodyGroup.position.y = (this.selectedCar.rideHeightOffset ?? 0) + this.suspOffset;

    this.playerRig.frontLeftPivot.rotation.y = -this.steerAngle * 0.42;
    this.playerRig.frontRightPivot.rotation.y = -this.steerAngle * 0.42;
    this.playerRig.steeringWheelPivot.rotation.z = -this.steerAngle * 1.15;

    this.wheelSpin -= (newForwardSpeed / 0.37) * dt;
    this.playerRig.wheels.forEach((w) => {
      w.rotation.x = this.wheelSpin;
    });

    const blinkOn = Math.sin(this.elapsedTime * 15) > 0;
    this.playerRig.brakeMaterial.emissiveIntensity = this.input.brake && forwardSpeed > -0.5 ? 4.6 : 1.15;
    this.playerRig.reverseMaterial.emissiveIntensity = newForwardSpeed < -0.6 ? 2.6 : 0.06;
    this.playerRig.turnLeftMaterial.emissiveIntensity = this.steerAngle < -0.32 && blinkOn ? 2.4 : 0.08;
    this.playerRig.turnRightMaterial.emissiveIntensity = this.steerAngle > 0.32 && blinkOn ? 2.4 : 0.08;

    const gear = this.manualGearbox
      ? this.manualGear
      : Math.min(6, Math.max(1, Math.floor(kmh / 52) + 1));
    const gearMin = (gear - 1) * 52;
    const rpmRatio = THREE.MathUtils.clamp((kmh - gearMin) / 56 + 0.18, 0.16, 1);
    const driftInt = isDrifting ? THREE.MathUtils.clamp(Math.abs(lateralSpeed) / 14 + 0.35, 0.25, 1) : 0;
    const offroadInt = !this.isAirborne && this.isOffroad ? THREE.MathUtils.clamp(absSpeed / 30, 0, 1) : 0;
    this.audio.updateTelemetry(
      true,
      rpmRatio,
      gear,
      this.input.throttle,
      driftInt,
      wantsNitro,
      offroadInt,
      this.weather === 'rain',
      kmh,
    );

    if (this.isRivalRaceMode(this.activeEventMode)) {
      for (const r of this.rivals) {
        if (!r.rig.root.visible) continue;
        _v1.subVectors(this.playerPos, r.pos);
        _v1.y = 0;
        const dist = _v1.length();
        if (dist < 3.1 && dist > 0.01) {
          const push = (3.1 - dist) * 0.55;
          _v1.normalize();
          this.playerPos.addScaledVector(_v1, push);
          r.pos.addScaledVector(_v1, -push);
          this.playerVel.addScaledVector(_v1, 8.5);
          this.playerVel.multiplyScalar(0.88);
          this.hitstopTimer = 0.035;
          this.shakeIntensity = 0.48;
          this.audio.playImpact(0.75);
          for (let k = 0; k < 6; k++) {
            this.emitParticle(
              (this.playerPos.x + r.pos.x) * 0.5, this.playerPos.y + 0.65, (this.playerPos.z + r.pos.z) * 0.5,
              (Math.random() - 0.5) * 11, 2.5 + Math.random() * 4, (Math.random() - 0.5) * 11,
              0.38, 0.32, 0xfbbf24,
            );
          }
        } else if (dist < 5.2 && absSpeed > 44 && this.nearMissCooldown <= 0) {
          this.nearMissCooldown = 2.4;
          this.triggerBanner('NEAR MISS', 200);
          this.nitroAmount = Math.min(100, this.nitroAmount + 14);
        }
      }
    }
  }

  private updateRivals(dt: number): void {
    if (
      this.activeEventMode === 'sprint' ||
      this.activeEventMode === 'offroad' ||
      this.activeEventMode === 'mountain' ||
      this.activeEventMode === 'drag'
    ) {
      const list =
        this.activeEventMode === 'sprint'
          ? this.track.sprintWaypoints
          : this.activeEventMode === 'offroad'
            ? this.track.offroadWaypoints
            : this.activeEventMode === 'mountain'
              ? this.track.mountainWaypoints
              : [this.track.dragFinish];

      for (const r of this.rivals) {
        if (!r.rig.root.visible || r.finished) continue;
        const target = list[Math.min(r.waypointIdx, list.length - 1)];
        _v1.subVectors(target, r.pos);
        _v1.y = 0;
        const dist = _v1.length();
        if (dist < 14) {
          if (r.waypointIdx >= list.length - 1) {
            r.finished = true;
          } else {
            r.waypointIdx++;
          }
        }
        _v1.normalize();
        const targetSpd = this.selectedCar.maxSpeed * r.baseSpeedFactor * (this.activeEventMode === 'drag' ? 1.05 : 0.94);
        r.speed = THREE.MathUtils.damp(r.speed, targetSpd, 2.0, dt);
        r.pos.addScaledVector(_v1, r.speed * dt);
        const surf = this.track.getSurfaceAt(r.pos.x, r.pos.z);
        r.pos.y = surf.height;

        const targetYaw = Math.atan2(-_v1.x, -_v1.z);
        let dYaw = targetYaw - r.yaw;
        while (dYaw > Math.PI) dYaw -= Math.PI * 2;
        while (dYaw < -Math.PI) dYaw += Math.PI * 2;
        r.yaw += dYaw * Math.min(1, dt * 6);
        r.rig.root.position.copy(r.pos);
        r.rig.root.rotation.set(0, r.yaw, 0);
        r.wheelSpin -= (r.speed / 0.37) * dt;
        r.rig.wheels.forEach((w) => (w.rotation.x = r.wheelSpin));
      }
      return;
    }

    const samples = this.track.samples;
    const n = samples.length;
    const playerTotalProg = (this.playerLap - 1) * n + this.playerSampleIdx;

    for (const r of this.rivals) {
      const rivalTotalProg = (r.lap - 1) * n + r.sampleProgress;
      const diff = playerTotalProg - rivalTotalProg;

      let rubber = 1.0;
      if (diff > 55) rubber = 1.09;
      else if (diff < -65) rubber = 0.89;

      const targetSpeed = this.selectedCar.maxSpeed * r.baseSpeedFactor * rubber;
      r.speed = THREE.MathUtils.damp(r.speed, targetSpeed, 2.2, dt);

      const metersPerSample = this.track.totalLength / n;
      const prevProg = r.sampleProgress;
      r.sampleProgress += (r.speed * dt) / metersPerSample;
      if (r.sampleProgress >= n) {
        r.sampleProgress -= n;
        r.lap++;
      } else if (prevProg < n * 0.5 && r.sampleProgress >= n * 0.5) {
        r.targetLaneOffset = (Math.random() - 0.5) * 8.4;
      }

      r.laneOffset = THREE.MathUtils.damp(r.laneOffset, r.targetLaneOffset, 2.0, dt);

      const idx0 = Math.floor(r.sampleProgress) % n;
      const idx1 = (idx0 + 1) % n;
      const frac = r.sampleProgress - Math.floor(r.sampleProgress);
      const s0 = samples[idx0];
      const s1 = samples[idx1];

      _v1.lerpVectors(s0.position, s1.position, frac);
      _v2.lerpVectors(s0.right, s1.right, frac).normalize();
      _v3.lerpVectors(s0.tangent, s1.tangent, frac).normalize();

      r.pos.copy(_v1).addScaledVector(_v2, r.laneOffset);
      const targetYaw = Math.atan2(-_v3.x, -_v3.z);
      let deltaYaw = targetYaw - r.yaw;
      while (deltaYaw > Math.PI) deltaYaw -= Math.PI * 2;
      while (deltaYaw < -Math.PI) deltaYaw += Math.PI * 2;
      r.yaw += deltaYaw * Math.min(1, dt * 8);

      r.rig.root.position.copy(r.pos);
      const slopePitch = Math.asin(THREE.MathUtils.clamp(_v3.y, -0.35, 0.35));
      r.rig.root.rotation.set(slopePitch, r.yaw, 0, 'YXZ');

      r.wheelSpin -= (r.speed / 0.37) * dt;
      r.rig.wheels.forEach((w) => {
        w.rotation.x = r.wheelSpin;
      });
    }
  }

  private updateParticles(dt: number): void {
    let anyChanged = false;
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      anyChanged = true;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        _dummy.scale.set(0, 0, 0);
        _dummy.updateMatrix();
        this.particleMesh.setMatrixAt(i, _dummy.matrix);
        continue;
      }
      p.pos.addScaledVector(p.vel, dt);
      p.vel.multiplyScalar(0.95);
      const t = p.life / p.maxLife;
      const s = p.size * (1 - t * 0.65);
      _dummy.position.copy(p.pos);
      _dummy.scale.set(s, s, s);
      _dummy.updateMatrix();
      this.particleMesh.setMatrixAt(i, _dummy.matrix);
      _pColor.setHex(p.colorHex);
      this.particleMesh.setColorAt(i, _pColor);
    }
    if (anyChanged) {
      this.particleMesh.instanceMatrix.needsUpdate = true;
      if (this.particleMesh.instanceColor) this.particleMesh.instanceColor.needsUpdate = true;
    }
  }

  private updateChaseCamera(dt: number): void {
    _forward.set(-Math.sin(this.playerYaw), 0, -Math.cos(this.playerYaw));
    _right.set(Math.cos(this.playerYaw), 0, -Math.sin(this.playerYaw));
    const speed = Math.hypot(this.playerVel.x, this.playerVel.z);
    if (this.cameraTransitionTimer > 0) {
      this.cameraTransitionTimer = Math.max(0, this.cameraTransitionTimer - dt);
    }
    const rigidLerp = this.cameraTransitionTimer > 0 ? 15 : 42;

    if (this.cameraMode === 'cockpit') {
      _camDesired
        .copy(this.playerPos)
        .addScaledVector(_right, -0.34)
        .addScaledVector(_forward, 0.12);
      _camDesired.y += 1.06 + (this.selectedCar.rideHeightOffset ?? 0);
      _camTarget.copy(this.playerPos).addScaledVector(_forward, 24).addScaledVector(_right, -0.2);
      _camTarget.y += 0.96;
      this.camCurrentPos.x = THREE.MathUtils.damp(this.camCurrentPos.x, _camDesired.x, rigidLerp, dt);
      this.camCurrentPos.y = THREE.MathUtils.damp(this.camCurrentPos.y, _camDesired.y, rigidLerp, dt);
      this.camCurrentPos.z = THREE.MathUtils.damp(this.camCurrentPos.z, _camDesired.z, rigidLerp, dt);
      this.camCurrentLook.x = THREE.MathUtils.damp(this.camCurrentLook.x, _camTarget.x, rigidLerp, dt);
      this.camCurrentLook.y = THREE.MathUtils.damp(this.camCurrentLook.y, _camTarget.y, rigidLerp, dt);
      this.camCurrentLook.z = THREE.MathUtils.damp(this.camCurrentLook.z, _camTarget.z, rigidLerp, dt);
    } else if (this.cameraMode === 'hood') {
      _camDesired.copy(this.playerPos).addScaledVector(_forward, 0.45);
      _camDesired.y += 1.32;
      _camTarget.copy(this.playerPos).addScaledVector(_forward, 22);
      _camTarget.y += 1.05;
      this.camCurrentPos.x = THREE.MathUtils.damp(this.camCurrentPos.x, _camDesired.x, rigidLerp, dt);
      this.camCurrentPos.y = THREE.MathUtils.damp(this.camCurrentPos.y, _camDesired.y, rigidLerp, dt);
      this.camCurrentPos.z = THREE.MathUtils.damp(this.camCurrentPos.z, _camDesired.z, rigidLerp, dt);
      this.camCurrentLook.x = THREE.MathUtils.damp(this.camCurrentLook.x, _camTarget.x, rigidLerp, dt);
      this.camCurrentLook.y = THREE.MathUtils.damp(this.camCurrentLook.y, _camTarget.y, rigidLerp, dt);
      this.camCurrentLook.z = THREE.MathUtils.damp(this.camCurrentLook.z, _camTarget.z, rigidLerp, dt);
    } else if (this.cameraMode === 'bumper') {
      _camDesired.copy(this.playerPos).addScaledVector(_forward, 2.3);
      _camDesired.y += 0.52;
      _camTarget.copy(this.playerPos).addScaledVector(_forward, 24);
      _camTarget.y += 0.6;
      this.camCurrentPos.x = THREE.MathUtils.damp(this.camCurrentPos.x, _camDesired.x, rigidLerp, dt);
      this.camCurrentPos.y = THREE.MathUtils.damp(this.camCurrentPos.y, _camDesired.y, rigidLerp, dt);
      this.camCurrentPos.z = THREE.MathUtils.damp(this.camCurrentPos.z, _camDesired.z, rigidLerp, dt);
      this.camCurrentLook.x = THREE.MathUtils.damp(this.camCurrentLook.x, _camTarget.x, rigidLerp, dt);
      this.camCurrentLook.y = THREE.MathUtils.damp(this.camCurrentLook.y, _camTarget.y, rigidLerp, dt);
      this.camCurrentLook.z = THREE.MathUtils.damp(this.camCurrentLook.z, _camTarget.z, rigidLerp, dt);
    } else if (this.cameraMode === 'side') {
      _camDesired.copy(this.playerPos).addScaledVector(_right, -2.5).addScaledVector(_forward, 0.35);
      _camDesired.y += 0.68;
      _camTarget.copy(this.playerPos).addScaledVector(_forward, 9.5).addScaledVector(_right, -0.35);
      _camTarget.y += 0.52;
      this.camCurrentPos.x = THREE.MathUtils.damp(this.camCurrentPos.x, _camDesired.x, 14, dt);
      this.camCurrentPos.y = THREE.MathUtils.damp(this.camCurrentPos.y, _camDesired.y, 14, dt);
      this.camCurrentPos.z = THREE.MathUtils.damp(this.camCurrentPos.z, _camDesired.z, 14, dt);
      this.camCurrentLook.x = THREE.MathUtils.damp(this.camCurrentLook.x, _camTarget.x, 16, dt);
      this.camCurrentLook.y = THREE.MathUtils.damp(this.camCurrentLook.y, _camTarget.y, 16, dt);
      this.camCurrentLook.z = THREE.MathUtils.damp(this.camCurrentLook.z, _camTarget.z, 16, dt);
    } else if (this.cameraMode === 'free') {
      const ang = this.playerYaw + this.freeCamYawOffset;
      const r = this.freeCamRadius;
      const cosP = Math.cos(this.freeCamPitch);
      _camDesired.set(
        this.playerPos.x + Math.sin(ang) * cosP * r,
        this.playerPos.y + 0.8 + Math.sin(this.freeCamPitch) * r,
        this.playerPos.z + Math.cos(ang) * cosP * r,
      );
      _camTarget.copy(this.playerPos);
      _camTarget.y += 0.72;
      this.camCurrentPos.x = THREE.MathUtils.damp(this.camCurrentPos.x, _camDesired.x, 10, dt);
      this.camCurrentPos.y = THREE.MathUtils.damp(this.camCurrentPos.y, _camDesired.y, 10, dt);
      this.camCurrentPos.z = THREE.MathUtils.damp(this.camCurrentPos.z, _camDesired.z, 10, dt);
      this.camCurrentLook.x = THREE.MathUtils.damp(this.camCurrentLook.x, _camTarget.x, 14, dt);
      this.camCurrentLook.y = THREE.MathUtils.damp(this.camCurrentLook.y, _camTarget.y, 14, dt);
      this.camCurrentLook.z = THREE.MathUtils.damp(this.camCurrentLook.z, _camTarget.z, 14, dt);
    } else if (this.cameraMode === 'cinematic') {
      const sweepAngle = this.elapsedTime * 0.45;
      const orbitDist = 8.8;
      _camDesired
        .copy(this.playerPos)
        .addScaledVector(_forward, -Math.cos(sweepAngle) * orbitDist)
        .addScaledVector(_right, Math.sin(sweepAngle) * orbitDist);
      _camDesired.y += 3.2 + Math.sin(this.elapsedTime * 0.9) * 0.8;
      _camTarget.copy(this.playerPos).addScaledVector(_forward, 4);
      _camTarget.y += 0.85;
      this.camCurrentPos.x = THREE.MathUtils.damp(this.camCurrentPos.x, _camDesired.x, 4.5, dt);
      this.camCurrentPos.y = THREE.MathUtils.damp(this.camCurrentPos.y, _camDesired.y, 4.5, dt);
      this.camCurrentPos.z = THREE.MathUtils.damp(this.camCurrentPos.z, _camDesired.z, 4.5, dt);
      this.camCurrentLook.x = THREE.MathUtils.damp(this.camCurrentLook.x, _camTarget.x, 7, dt);
      this.camCurrentLook.y = THREE.MathUtils.damp(this.camCurrentLook.y, _camTarget.y, 7, dt);
      this.camCurrentLook.z = THREE.MathUtils.damp(this.camCurrentLook.z, _camTarget.z, 7, dt);
    } else {
      const dist = this.cameraMode === 'far' ? 10.6 : 7.4;
      const height = this.cameraMode === 'far' ? 4.1 : 2.85;
      _camDesired
        .copy(this.playerPos)
        .addScaledVector(_forward, -dist)
        .addScaledVector(_right, -this.steerAngle * 0.85);
      _camDesired.y += height;

      _camTarget.copy(this.playerPos).addScaledVector(_forward, 10);
      _camTarget.y += 1.15;

      this.camCurrentPos.x = THREE.MathUtils.damp(this.camCurrentPos.x, _camDesired.x, 9.5, dt);
      this.camCurrentPos.y = THREE.MathUtils.damp(this.camCurrentPos.y, _camDesired.y, 7.5, dt);
      this.camCurrentPos.z = THREE.MathUtils.damp(this.camCurrentPos.z, _camDesired.z, 9.5, dt);

      this.camCurrentLook.x = THREE.MathUtils.damp(this.camCurrentLook.x, _camTarget.x, 12, dt);
      this.camCurrentLook.y = THREE.MathUtils.damp(this.camCurrentLook.y, _camTarget.y, 12, dt);
      this.camCurrentLook.z = THREE.MathUtils.damp(this.camCurrentLook.z, _camTarget.z, 12, dt);
    }

    // External Camera Collision Clamping (prevent clipping into terrain ridges or downtown buildings)
    if (this.cameraMode !== 'cockpit' && this.cameraMode !== 'hood' && this.cameraMode !== 'bumper') {
      const camSurf = this.track.getSurfaceAt(this.camCurrentPos.x, this.camCurrentPos.z);
      if (this.camCurrentPos.y < camSurf.height + 0.85) {
        this.camCurrentPos.y = camSurf.height + 0.85;
      }
      for (const [bx, bz] of CITY_BLOCKS) {
        const halfX = 34.4;
        const halfZ = 38.4;
        const dx = this.camCurrentPos.x - bx;
        const dz = this.camCurrentPos.z - bz;
        if (Math.abs(dx) < halfX && Math.abs(dz) < halfZ && this.camCurrentPos.y < 32) {
          const penX = halfX - Math.abs(dx);
          const penZ = halfZ - Math.abs(dz);
          if (penX < penZ) {
            this.camCurrentPos.x = bx + Math.sign(dx || 1) * halfX;
          } else {
            this.camCurrentPos.z = bz + Math.sign(dz || 1) * halfZ;
          }
        }
      }
    }

    let sx = 0;
    let sy = 0;
    if (this.shakeIntensity > 0.005) {
      sx = (Math.random() - 0.5) * this.shakeIntensity;
      sy = (Math.random() - 0.5) * this.shakeIntensity;
      this.shakeIntensity = THREE.MathUtils.damp(this.shakeIntensity, 0, 12, dt);
    }

    this.camera.position.set(this.camCurrentPos.x + sx, this.camCurrentPos.y + sy, this.camCurrentPos.z);
    this.camera.lookAt(this.camCurrentLook);

    const targetFov = 58 + (speed / 85) * 14 + (this.nitroActive ? 5.5 : 0);
    this.currentFov = THREE.MathUtils.damp(this.currentFov, targetFov, 6, dt);
    if (Math.abs(this.camera.fov - this.currentFov) > 0.05) {
      this.camera.fov = this.currentFov;
      this.camera.updateProjectionMatrix();
    }
  }

  private getWaypointProgressScore(pos: THREE.Vector3, wpIdx: number, list: THREE.Vector3[]): number {
    const wp = list[Math.min(wpIdx, list.length - 1)];
    const dist = Math.hypot(pos.x - wp.x, pos.z - wp.z);
    return wpIdx * 1000 - dist;
  }

  private getWaypointListForMode(mode: RaceMode): THREE.Vector3[] {
    if (mode === 'sprint') return this.track.sprintWaypoints;
    if (mode === 'offroad') return this.track.offroadWaypoints;
    if (mode === 'mountain') return this.track.mountainWaypoints;
    if (mode === 'drag') return [this.track.dragFinish];
    return [];
  }

  private computeRacePosition(): number {
    if (!this.isRivalRaceMode(this.activeEventMode)) return 1;
    const list = this.getWaypointListForMode(this.activeEventMode);
    if (list.length > 0) {
      const pScore = this.getWaypointProgressScore(this.playerPos, this.activeWaypointIdx, list);
      let rank = 1;
      for (const r of this.rivals) {
        if (!r.rig.root.visible) continue;
        const rScore = r.finished ? 999999 : this.getWaypointProgressScore(r.pos, r.waypointIdx, list);
        if (rScore > pScore) rank++;
      }
      return rank;
    }

    const n = this.track.samples.length;
    const playerScore = (this.playerLap - 1) * n + ((this.playerSampleIdx + 12) % n);
    let rank = 1;
    for (const r of this.rivals) {
      const rScore = (r.lap - 1) * n + ((r.sampleProgress + 12) % n);
      if (rScore > playerScore) rank++;
    }
    return rank;
  }

  private emitHud(): void {
    const absSpeed = Math.hypot(this.playerVel.x, this.playerVel.z);
    const speedKmh = Math.round(absSpeed * 3.6);
    const gear = this.manualGearbox ? this.manualGear : Math.min(6, Math.max(1, Math.floor(speedKmh / 52) + 1));
    const gearMin = (gear - 1) * 52;
    const rpmRatio =
      this.phase === 'countdown' && this.input.throttle
        ? 0.72
        : THREE.MathUtils.clamp((speedKmh - gearMin) / 56 + 0.14, 0.14, 1);

    const racerDots = [
      { x: this.playerPos.x, z: this.playerPos.z, isPlayer: true, color: this.selectedCar.cssColor },
      ...(this.isRivalRaceMode(this.activeEventMode)
        ? this.rivals
            .filter((r) => r.rig.root.visible)
            .map((r) => ({ x: r.pos.x, z: r.pos.z, isPlayer: false, color: r.spec.cssColor }))
        : []),
      ...Array.from(this.remoteCars.values()).map((rc) => ({
        x: rc.currentPos.x,
        z: rc.currentPos.z,
        isPlayer: false,
        isRemote: true,
        color: `#${rc.colorHex.toString(16).padStart(6, '0')}`,
      })),
    ];

    const list = this.getWaypointListForMode(this.activeEventMode);
    const sprintProgressPct =
      list.length > 0 ? Math.min(100, Math.round((this.activeWaypointIdx / list.length) * 100)) : 0;

    const totalRacers =
      this.activeEventMode === 'drag'
        ? 2
        : this.isRivalRaceMode(this.activeEventMode)
          ? 4
          : 1 + this.remoteCars.size;

    const n = this.track.samples.length;
    const playerScore =
      list.length > 0
        ? this.getWaypointProgressScore(this.playerPos, this.activeWaypointIdx, list)
        : (this.playerLap - 1) * n + ((this.playerSampleIdx + 12) % n);

    const rawEntries = [
      {
        name: 'Player',
        carName: this.selectedCar.name,
        isPlayer: true,
        score: playerScore,
        gapLabel: `${speedKmh} km/h`,
      },
      ...(this.isRivalRaceMode(this.activeEventMode)
        ? this.rivals
            .filter((r) => r.rig.root.visible)
            .map((r) => {
              const rScore =
                list.length > 0
                  ? r.finished
                    ? 999999
                    : this.getWaypointProgressScore(r.pos, r.waypointIdx, list)
                  : (r.lap - 1) * n + ((r.sampleProgress + 12) % n);
              return {
                name: r.name,
                carName: r.spec.name,
                isPlayer: false,
                score: rScore,
                gapLabel: r.finished ? 'FIN' : `${Math.round(r.speed * 3.6)} km/h`,
              };
            })
        : []),
    ].sort((a, b) => b.score - a.score);

    const standingsRows = rawEntries.map((entry, idx) => ({
      name: entry.name,
      carName: entry.carName,
      position: idx + 1,
      isPlayer: entry.isPlayer,
      gapLabel: idx === 0 ? 'LEADER' : entry.gapLabel,
    }));

    this.onHudUpdate({
      phase: this.phase,
      mode: this.activeEventMode,
      carName: this.selectedCar.name,
      speedKmh,
      rpmRatio,
      gear,
      manualGearbox: this.manualGearbox,
      nitro: Math.round(this.nitroAmount),
      nitroActive: this.nitroActive,
      fuel: Math.round(this.fuelAmount),
      drifting: this.drifting,
      driftPointsPending: Math.round(this.driftPointsPending / 10) * 10,
      skillBanner: this.skillBanner,
      skillScore: this.skillScore,
      position: this.computeRacePosition(),
      totalRacers,
      lap: Math.min(this.playerLap, this.totalLaps),
      totalLaps: this.activeEventMode === 'circuit' ? this.totalLaps : 0,
      lapTimeMs: this.lapTimeMs,
      bestLapMs: this.bestLapMs,
      totalTimeMs: this.totalTimeMs,
      sprintProgressPct,
      countdownValue: Math.max(0, Math.ceil(this.countdownTimer)),
      cameraMode: this.cameraMode,
      wrongWay: this.wrongWay,
      biome: this.currentBiome,
      isOffroad: this.isOffroad,
      timeOfDayHours: this.timeOfDayHours,
      weather: this.weather,
      timePreset: this.timePreset,
      nearGarage: this.nearGarage,
      nearGasStation: this.nearGasStation,
      garageInteriorView: this.garageInteriorView,
      championship: this.championship,
      onlineRoomCode: this.onlineRoomCode,
      onlinePlayerCount: 1 + this.remoteCars.size,
      minimapPoints: this.track.minimapPoints,
      cityRoads: this.track.cityRoads,
      speedTraps: this.track.speedTraps.map((t) => ({ x: t.position.x, z: t.position.z, name: t.name })),
      poiMarkers: this.track.pois.map((p) => ({
        x: p.position.x,
        z: p.position.z,
        kind: p.kind,
        label: p.label,
      })),
      racerDots,
      standingsRows,
    });
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
    window.removeEventListener('resize', this.handleResize);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.removeEventListener('pointerdown', this.handleCanvasPointerDown);
    window.removeEventListener('pointermove', this.handleCanvasPointerMove);
    window.removeEventListener('pointerup', this.handleCanvasPointerUp);
    this.renderer.domElement.removeEventListener('wheel', this.handleCanvasWheel);

    this.audio.dispose();
    this.playerRig.dispose();
    this.rivals.forEach((r) => r.rig.dispose());
    this.remoteCars.forEach((rc) => rc.rig.dispose());
    this.track.dispose();
    this.textures.dispose();
    this.garageGeos.forEach((g) => g.dispose());
    this.garageMats.forEach((m) => m.dispose());
    this.garageTextures.forEach((t) => t.dispose());
    this.showroomReflector?.dispose();
    this.cubeRT?.dispose();
    (this.sunGlareSprite.material as THREE.Material).dispose();
    this.skidMesh.geometry.dispose();
    (this.skidMesh.material as THREE.Material).dispose();
    this.particleMesh.geometry.dispose();
    (this.particleMesh.material as THREE.Material).dispose();
    this.rainMesh.geometry.dispose();
    (this.rainMesh.material as THREE.Material).dispose();
    this.snowMesh.geometry.dispose();
    (this.snowMesh.material as THREE.Material).dispose();
    this.trafficBodyInst.geometry.dispose();
    (this.trafficBodyInst.material as THREE.Material).dispose();
    this.trafficCabinInst.geometry.dispose();
    (this.trafficCabinInst.material as THREE.Material).dispose();
    this.trafficWheelInst.geometry.dispose();
    (this.trafficWheelInst.material as THREE.Material).dispose();
    this.trafficTailInst.geometry.dispose();
    (this.trafficTailInst.material as THREE.Material).dispose();
    this.pedInst.geometry.dispose();
    (this.pedInst.material as THREE.Material).dispose();
    this.pedHeadInst.geometry.dispose();
    (this.pedHeadInst.material as THREE.Material).dispose();
    this.cloudInst.geometry.dispose();
    (this.cloudInst.material as THREE.Material).dispose();
    this.moonMesh.geometry.dispose();
    (this.moonMesh.material as THREE.Material).dispose();
    (this.moonHalo.material as THREE.Material).dispose();
    this.waypointBeacon.geometry.dispose();
    (this.waypointBeacon.material as THREE.Material).dispose();
    this.skyMesh.geometry.dispose();
    this.skyMat.dispose();
    this.studioEnvRT.dispose();
    this.outdoorEnvRT.dispose();
    this.composer?.dispose();
    this.renderer.dispose();

    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}

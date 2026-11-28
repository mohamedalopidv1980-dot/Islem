export type GamePhase = 'title' | 'countdown' | 'playing' | 'paused' | 'finished';

export type RaceMode =
  | 'freeroam'
  | 'circuit'
  | 'sprint'
  | 'drag'
  | 'offroad'
  | 'mountain'
  | 'timetrial'
  | 'drift'
  | 'championship';

export type CameraMode = 'chase' | 'far' | 'hood' | 'cockpit' | 'bumper' | 'side' | 'cinematic' | 'free';

export type WeatherMode = 'clear' | 'cloudy' | 'rain' | 'storm' | 'fog' | 'snow';

export type TimePreset = 'auto' | 'dawn' | 'day' | 'sunset' | 'night';

export type SteerMode = 'buttons' | 'wheel' | 'slider';

export type AIDifficulty = 'amateur' | 'pro' | 'unbeatable';

export type GraphicsQuality = 'low' | 'medium' | 'high' | 'ultra';

export type AppLanguage = 'en' | 'ar';

export type BiomeName =
  | 'Horizon Festival'
  | 'Horizon City'
  | 'Coastal Highway'
  | 'Coastal Harbor'
  | 'Horizon Airfield'
  | 'Alpine Pass'
  | 'Red-Rock Desert'
  | 'Oasis Village';

export type CarCategory =
  | 'Hypercars'
  | 'Supercars'
  | 'GT & Track'
  | 'JDM & Tuner'
  | 'Muscle'
  | 'Rally'
  | 'Luxury GT'
  | 'Electric'
  | 'SUV & 4x4'
  | 'Classics';

export type BodyStyle = 'hyper' | 'super' | 'gt' | 'jdm' | 'muscle' | 'rally' | 'coupe' | 'suv' | 'classic';
export type PaintFinish = 'gloss' | 'metallic' | 'matte' | 'pearl';
export type LiveryStyle = 'none' | 'center_stripe' | 'dual_stripe' | 'two_tone' | 'side_accent' | 'racing_number';
export type RimStyle = 'split5' | 'mesh' | 'aero' | 'rally5';
export type WingStyle = 'gt' | 'swan' | 'twin' | 'ducktail' | 'rally_wing' | 'none';
export type TireCompound = 'street' | 'sport' | 'semislick' | 'offroad';
export type DrivetrainType = 'AWD' | 'RWD' | 'FWD';

export interface CarSpec {
  id: string;
  name: string;
  brand: string;
  category: CarCategory;
  classLabel: string;
  bodyStyle: BodyStyle;
  drivetrain: DrivetrainType;
  isElectric?: boolean;
  finish: PaintFinish;
  livery: LiveryStyle;
  rimStyle: RimStyle;
  wingStyle: WingStyle;
  colorHex: number;
  accentHex: number;
  caliperHex: number;
  rimColorHex?: number;
  rideHeightOffset?: number;
  tireCompound?: TireCompound;
  cssColor: string;
  hp: number;
  weightKg: number;
  zeroToHundred: number;
  topSpeedKmh: number;
  accelRating: number;
  speedRating: number;
  handlingRating: number;
  maxSpeed: number;
  acceleration: number;
  handling: number;
  brakingPower: number;
  driftGrip: number;
}

export interface CarCustomization {
  colorHex?: number;
  accentHex?: number;
  finish?: PaintFinish;
  livery?: LiveryStyle;
  rimStyle?: RimStyle;
  rimColorHex?: number;
  caliperHex?: number;
  rideHeight?: number; // -2 .. +2
  tireCompound?: TireCompound;
  engineLevel: number; // 1..5
  turboLevel: number;  // 1..5
  tiresLevel: number;  // 1..5
  brakesLevel?: number; // 1..5
  gearboxLevel?: number; // 1..5
}

export interface MissionDef {
  id: string;
  title: string;
  titleAr?: string;
  description: string;
  descriptionAr?: string;
  kind?: 'career' | 'daily' | 'weekly';
  target: number;
  rewardCr: number;
  rewardXp: number;
}

export interface MissionProgress {
  progress: number;
  claimed: boolean;
}

export interface GameSettings {
  masterVolume: number; // 0..1
  engineVolume: number; // 0..1
  sfxVolume: number;    // 0..1
  musicVolume: number;  // 0..1
  graphicsQuality: GraphicsQuality;
  textureQuality: GraphicsQuality;
  shadowQuality: 'off' | GraphicsQuality;
  resolutionScale: number; // 0.65..1.25
  antiAliasing: boolean;
  viewDistance: 'near' | 'medium' | 'far' | 'ultra';
  effectsQuality: GraphicsQuality;
  reflectionQuality: GraphicsQuality;
  postProcessing: boolean;
  motionBlur: boolean;
  depthOfField: boolean;
  manualGearbox: boolean;
  steerMode: SteerMode;
  touchScale: number; // 0.85..1.25
  swapTouchSides: boolean;
  language: AppLanguage;
  aiDifficulty: AIDifficulty;
  playerName: string;
}

export interface PlayerSaveData {
  credits: number;
  xp: number;
  unlockedCarIds: string[];
  favoriteCarIds: string[];
  selectedCarId: string;
  customizations: Record<string, CarCustomization>;
  missions: Record<string, MissionProgress>;
  visitedBiomes: BiomeName[];
  discoveredSecrets: string[];
  bestSpeedTrapKmh: number;
  totalRacesWon: number;
  completedChampionships: number;
  settings: GameSettings;
}

export interface InputState {
  throttle: boolean;
  brake: boolean;
  steerLeft: boolean;
  steerRight: boolean;
  steerAnalog: number;
  drift: boolean;
  nitro: boolean;
}

export interface ChampionshipState {
  active: boolean;
  round: number; // 1..3
  totalRounds: number;
  eventMode: RaceMode;
  playerPoints: number;
  standings: { name: string; points: number; isPlayer: boolean }[];
}

export interface HudSnapshot {
  phase: GamePhase;
  mode: RaceMode;
  carName: string;
  speedKmh: number;
  rpmRatio: number;
  gear: number;
  manualGearbox: boolean;
  nitro: number;
  nitroActive: boolean;
  fuel: number; // 0..100
  drifting: boolean;
  driftPointsPending: number;
  skillBanner: string | null;
  skillScore: number;
  position: number;
  totalRacers: number;
  lap: number;
  totalLaps: number;
  lapTimeMs: number;
  bestLapMs: number | null;
  totalTimeMs: number;
  sprintProgressPct: number;
  countdownValue: number;
  cameraMode: CameraMode;
  garageInteriorView?: boolean;
  wrongWay: boolean;
  biome: BiomeName;
  isOffroad: boolean;
  timeOfDayHours: number;
  weather: WeatherMode;
  timePreset: TimePreset;
  nearGarage: boolean;
  nearGasStation: boolean;
  championship: ChampionshipState | null;
  onlineRoomCode: string | null;
  onlinePlayerCount: number;
  minimapPoints: { x: number; z: number }[];
  cityRoads: { x1: number; z1: number; x2: number; z2: number }[];
  speedTraps: { x: number; z: number; name: string }[];
  poiMarkers: { x: number; z: number; kind: 'garage' | 'fuel' | 'secret' | 'sprint' | 'drag'; label: string }[];
  racerDots: { x: number; z: number; isPlayer: boolean; isRemote?: boolean; color: string }[];
  standingsRows: { name: string; carName: string; position: number; isPlayer: boolean; gapLabel: string }[];
}

export interface OnlinePlayerTelemetry {
  id: string;
  name: string;
  carId: string;
  colorHex: number;
  x: number;
  y: number;
  z: number;
  yaw: number;
  speed: number;
  steerAngle: number;
  nitroActive: boolean;
  drifting: boolean;
  lap: number;
  progress: number;
}

export interface LeaderboardEntry {
  id: string;
  playerName: string;
  carName: string;
  mode: RaceMode;
  scoreLabel: string;
  numericValue: number;
  createdAt: number;
}

export interface RoomSummary {
  code: string;
  hostName: string;
  mode: RaceMode;
  playerCount: number;
  maxPlayers: number;
  status: 'lobby' | 'racing';
}

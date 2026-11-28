import { CAR_CATALOG } from './carsCatalog';
import {
  BiomeName,
  CarCustomization,
  CarSpec,
  GameSettings,
  LiveryStyle,
  MissionDef,
  PlayerSaveData,
  TireCompound,
} from './types';

const STORAGE_KEY = 'apex_horizon_save_v1';

export const DEFAULT_SETTINGS: GameSettings = {
  masterVolume: 0.8,
  engineVolume: 0.85,
  sfxVolume: 0.85,
  musicVolume: 0.45,
  graphicsQuality: 'high',
  textureQuality: 'high',
  shadowQuality: 'high',
  resolutionScale: 1.0,
  antiAliasing: true,
  viewDistance: 'far',
  effectsQuality: 'high',
  reflectionQuality: 'high',
  postProcessing: true,
  motionBlur: true,
  depthOfField: false,
  manualGearbox: false,
  steerMode: 'buttons',
  touchScale: 1.0,
  swapTouchSides: false,
  language: 'en',
  aiDifficulty: 'pro',
  playerName: 'Horizon Driver',
};

export const PAINT_PALETTE: { name: string; hex: number; css: string }[] = [
  { name: 'Daytona Gray', hex: 0x475569, css: '#475569' },
  { name: 'Suzuka White', hex: 0xf8fafc, css: '#F8FAFC' },
  { name: 'Tango Red', hex: 0xdc2626, css: '#DC2626' },
  { name: 'Kemora Blue', hex: 0x1d4ed8, css: '#1D4ED8' },
  { name: 'Horizon Amber', hex: 0xf59e0b, css: '#F59E0B' },
  { name: 'Papaya Orange', hex: 0xea580c, css: '#EA580C' },
  { name: 'British Green', hex: 0x064e3b, css: '#064E3B' },
  { name: 'Acid Lime', hex: 0x84cc16, css: '#84CC16' },
  { name: 'Obsidian Black', hex: 0x0f172a, css: '#0F172A' },
  { name: 'Miami Cyan', hex: 0x0284c7, css: '#0284C7' },
  { name: 'Viola Metallic', hex: 0x7c3aed, css: '#7C3AED' },
  { name: 'Giallo Modena', hex: 0xfacc15, css: '#FACC15' },
];

export const CALIPER_PALETTE: { name: string; hex: number; css: string }[] = [
  { name: 'Racing Red', hex: 0xdc2626, css: '#DC2626' },
  { name: 'Brembo Yellow', hex: 0xfacc15, css: '#FACC15' },
  { name: 'Electric Cyan', hex: 0x06b6d4, css: '#06B6D4' },
  { name: 'Acid Green', hex: 0x84cc16, css: '#84CC16' },
  { name: 'Bronze Gold', hex: 0xd97706, css: '#D97706' },
  { name: 'Stealth Black', hex: 0x1e293b, css: '#1E293B' },
];

export const RIM_COLOR_PALETTE: { name: string; hex: number; css: string }[] = [
  { name: 'Machined Silver', hex: 0xe2e8f0, css: '#E2E8F0' },
  { name: 'Satin Gunmetal', hex: 0x475569, css: '#475569' },
  { name: 'Gloss Black', hex: 0x0f172a, css: '#0F172A' },
  { name: 'Forged Bronze', hex: 0xb45309, css: '#B45309' },
  { name: 'BBS Gold', hex: 0xeab308, css: '#EAB308' },
  { name: 'Championship White', hex: 0xf8fafc, css: '#F8FAFC' },
];

export const LIVERY_OPTIONS: { id: LiveryStyle; label: string; labelAr: string }[] = [
  { id: 'none', label: 'Clean Factory', labelAr: 'بدون ملصق' },
  { id: 'center_stripe', label: 'Center GT Stripe', labelAr: 'خط سباق وسطي' },
  { id: 'dual_stripe', label: 'Dual Le Mans', labelAr: 'خطوط مزدوجة' },
  { id: 'two_tone', label: 'Two-Tone Roof', labelAr: 'سقف بلونين' },
  { id: 'side_accent', label: 'Side Aero Blade', labelAr: 'خط جانبي رياضي' },
  { id: 'racing_number', label: 'Heritage Number', labelAr: 'رقم سباق كلاسيكي' },
];

export const TIRE_COMPOUND_OPTIONS: { id: TireCompound; label: string; labelAr: string }[] = [
  { id: 'street', label: 'Street Sport', labelAr: 'شارع رياضي' },
  { id: 'sport', label: 'Track Sport', labelAr: 'حلبات متوازن' },
  { id: 'semislick', label: 'Semi-Slick R', labelAr: 'سيمي سليك' },
  { id: 'offroad', label: 'All-Terrain Baja', labelAr: 'طرق وعرة' },
];

export const MISSIONS: MissionDef[] = [
  {
    id: 'first-win',
    kind: 'career',
    title: 'Horizon Champion',
    titleAr: 'بطل هورايزن',
    description: 'Finish 1st in a Circuit, Street Sprint, or Off-Road Race',
    descriptionAr: 'احصل على المركز الأول في سباق حلبة أو شوارع أو طرق وعرة',
    target: 1,
    rewardCr: 28000,
    rewardXp: 650,
  },
  {
    id: 'drift-king',
    kind: 'daily',
    title: 'Sideways Mastery',
    titleAr: 'سيد الانجراف',
    description: 'Accumulate 3,000 Drift & Skill Points',
    descriptionAr: 'اجمع 3,000 نقطة انجراف ومهارة',
    target: 3000,
    rewardCr: 18000,
    rewardXp: 420,
  },
  {
    id: 'speed-trap',
    kind: 'daily',
    title: 'Radar Breaker',
    titleAr: 'كاسر الرادار',
    description: 'Trigger a Speed Trap above 260 km/h',
    descriptionAr: 'تجاوز رادار السرعة بأكثر من 260 كم/س',
    target: 260,
    rewardCr: 22000,
    rewardXp: 500,
  },
  {
    id: 'world-explorer',
    kind: 'career',
    title: 'Open World Explorer',
    titleAr: 'مستكشف العالم المفتوح',
    description: 'Visit 5 different world biomes (City, Harbor, Airfield, Alps, Desert...)',
    descriptionAr: 'قم بزيارة 5 مناطق مختلفة في العالم المفتوح',
    target: 5,
    rewardCr: 24000,
    rewardXp: 520,
  },
  {
    id: 'secret-hunter',
    kind: 'weekly',
    title: 'Horizon Secret Hunter',
    titleAr: 'صائد الأسرار',
    description: 'Discover 3 hidden Bonus Boards across the map',
    descriptionAr: 'اكتشف 3 لوحات مكافآت مخفية في الخريطة',
    target: 3,
    rewardCr: 30000,
    rewardXp: 600,
  },
  {
    id: 'night-runner',
    kind: 'daily',
    title: 'Midnight Runner',
    titleAr: 'عدّاء منتصف الليل',
    description: 'Drive at least 1,000m during Night',
    descriptionAr: 'قد لمسافة 1,000 متر ليلاً',
    target: 1000,
    rewardCr: 15000,
    rewardXp: 350,
  },
  {
    id: 'storm-chaser',
    kind: 'weekly',
    title: 'Wet Asphalt Grip',
    titleAr: 'تحدي المطر والعواصف',
    description: 'Drive at least 800m in Rain weather',
    descriptionAr: 'قد لمسافة 800 متر أثناء المطر',
    target: 800,
    rewardCr: 15000,
    rewardXp: 350,
  },
  {
    id: 'airborne-ace',
    kind: 'career',
    title: 'Horizon Air',
    titleAr: 'الطيران الحر',
    description: 'Launch off a Stunt Ramp in the open world',
    descriptionAr: 'اقفز من إحدى منصات القفز في العالم المفتوح',
    target: 1,
    rewardCr: 16000,
    rewardXp: 380,
  },
  {
    id: 'tuner-pro',
    kind: 'career',
    title: 'Master Mechanic',
    titleAr: 'كبير المهندسين',
    description: 'Install 3 performance upgrades in the Garage',
    descriptionAr: 'ركّب 3 ترقيات أداء في المرآب',
    target: 3,
    rewardCr: 24000,
    rewardXp: 500,
  },
  {
    id: 'championship-cup',
    kind: 'weekly',
    title: 'Horizon Cup Winner',
    titleAr: 'بطل بطولة هورايزن',
    description: 'Complete a 3-event Championship Series',
    descriptionAr: 'أكمل سلسلة بطولة من 3 سباقات',
    target: 1,
    rewardCr: 45000,
    rewardXp: 900,
  },
];

// Starter unlocked cars covering Supercars, Muscle, JDM, Rally, Luxury GT, SUV & Classics
const STARTER_IDS = CAR_CATALOG.filter(
  (c) =>
    c.name.includes('R8 V10 Performance') ||
    c.name.includes('Shelby GT500') ||
    c.name.includes('Skyline GT-R R34') ||
    c.name.includes('Sport Quattro S1') ||
    c.name.includes('RS7 Sportback') ||
    c.name.includes('Bronco Raptor') ||
    c.name.includes('911 Carrera RS 2.7'),
).map((c) => c.id);

export function getCarPrice(car: CarSpec): number {
  const scoreMatch = /\d+/.exec(car.classLabel);
  const rating = scoreMatch ? Number(scoreMatch[0]) : 850;
  if (rating >= 980) return 240000;
  if (rating >= 950) return 145000;
  if (rating >= 910) return 85000;
  if (rating >= 860) return 45000;
  return 22000;
}

export function getDefaultCustomization(): CarCustomization {
  return {
    engineLevel: 1,
    turboLevel: 1,
    tiresLevel: 1,
    brakesLevel: 1,
    gearboxLevel: 1,
    rideHeight: 0,
  };
}

export function applyCustomization(base: CarSpec, custom?: CarCustomization): CarSpec {
  if (!custom) return base;
  const engBonus = (custom.engineLevel ?? 1) - 1;   // 0..4
  const turbBonus = (custom.turboLevel ?? 1) - 1;   // 0..4
  const tireBonus = (custom.tiresLevel ?? 1) - 1;   // 0..4
  const brakeBonus = (custom.brakesLevel ?? 1) - 1; // 0..4
  const gearBonus = (custom.gearboxLevel ?? 1) - 1; // 0..4

  const colorHex = custom.colorHex ?? base.colorHex;
  const cssColor = `#${colorHex.toString(16).padStart(6, '0')}`;
  const hpBoost = Math.round(base.hp * (1 + engBonus * 0.08 + turbBonus * 0.06));
  const topSpeedKmh = Math.round(base.topSpeedKmh + engBonus * 7 + turbBonus * 5 + gearBonus * 3);

  const compoundGripBonus =
    custom.tireCompound === 'semislick'
      ? 0.09
      : custom.tireCompound === 'sport'
        ? 0.04
        : custom.tireCompound === 'offroad'
          ? 0.03
          : 0;

  return {
    ...base,
    colorHex,
    accentHex: custom.accentHex ?? base.accentHex,
    cssColor,
    finish: custom.finish ?? base.finish,
    livery: custom.livery ?? base.livery,
    rimStyle: custom.rimStyle ?? base.rimStyle,
    rimColorHex: custom.rimColorHex ?? 0xe2e8f0,
    caliperHex: custom.caliperHex ?? base.caliperHex,
    rideHeightOffset: (custom.rideHeight ?? 0) * 0.045,
    tireCompound: custom.tireCompound ?? (base.category === 'Rally' || base.category === 'SUV & 4x4' ? 'offroad' : 'sport'),
    hp: hpBoost,
    topSpeedKmh,
    zeroToHundred: Number(
      Math.max(1.4, base.zeroToHundred - engBonus * 0.11 - turbBonus * 0.08 - gearBonus * 0.05).toFixed(1),
    ),
    maxSpeed: base.maxSpeed * (1 + engBonus * 0.035 + turbBonus * 0.025 + gearBonus * 0.015),
    acceleration: base.acceleration * (1 + engBonus * 0.06 + turbBonus * 0.05 + gearBonus * 0.035),
    handling: base.handling * (1 + tireBonus * 0.055 + compoundGripBonus),
    brakingPower: base.brakingPower * (1 + brakeBonus * 0.08 + compoundGripBonus * 0.5),
    accelRating: Math.min(10, Number((base.accelRating + (engBonus + turbBonus + gearBonus * 0.5) * 0.14).toFixed(1))),
    speedRating: Math.min(10, Number((base.speedRating + (engBonus + turbBonus + gearBonus * 0.5) * 0.13).toFixed(1))),
    handlingRating: Math.min(10, Number((base.handlingRating + (tireBonus + brakeBonus * 0.4) * 0.18).toFixed(1))),
  };
}

export function loadSaveData(): PlayerSaveData {
  const initialMissions: Record<string, { progress: number; claimed: boolean }> = {};
  MISSIONS.forEach((m) => {
    initialMissions[m.id] = { progress: 0, claimed: false };
  });

  const defaults: PlayerSaveData = {
    credits: 45000,
    xp: 0,
    unlockedCarIds: STARTER_IDS.length > 0 ? STARTER_IDS : [CAR_CATALOG[0].id],
    favoriteCarIds: [CAR_CATALOG[0].id],
    selectedCarId: CAR_CATALOG[0].id,
    customizations: {},
    missions: initialMissions,
    visitedBiomes: ['Horizon Festival'],
    discoveredSecrets: [],
    bestSpeedTrapKmh: 0,
    totalRacesWon: 0,
    completedChampionships: 0,
    settings: { ...DEFAULT_SETTINGS },
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<PlayerSaveData>;
    return {
      credits: typeof parsed.credits === 'number' ? parsed.credits : defaults.credits,
      xp: typeof parsed.xp === 'number' ? parsed.xp : defaults.xp,
      unlockedCarIds:
        Array.isArray(parsed.unlockedCarIds) && parsed.unlockedCarIds.length > 0
          ? Array.from(new Set([...defaults.unlockedCarIds, ...parsed.unlockedCarIds]))
          : defaults.unlockedCarIds,
      favoriteCarIds: Array.isArray(parsed.favoriteCarIds) ? parsed.favoriteCarIds : defaults.favoriteCarIds,
      selectedCarId: parsed.selectedCarId || defaults.selectedCarId,
      customizations: parsed.customizations || {},
      missions: { ...initialMissions, ...(parsed.missions || {}) },
      visitedBiomes: Array.isArray(parsed.visitedBiomes) ? (parsed.visitedBiomes as BiomeName[]) : defaults.visitedBiomes,
      discoveredSecrets: Array.isArray(parsed.discoveredSecrets) ? parsed.discoveredSecrets : [],
      bestSpeedTrapKmh: typeof parsed.bestSpeedTrapKmh === 'number' ? parsed.bestSpeedTrapKmh : 0,
      totalRacesWon: typeof parsed.totalRacesWon === 'number' ? parsed.totalRacesWon : 0,
      completedChampionships: typeof parsed.completedChampionships === 'number' ? parsed.completedChampionships : 0,
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
    };
  } catch {
    return defaults;
  }
}

export function persistSaveData(data: PlayerSaveData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore quota errors
  }
}

export function getDriverLevel(xp: number): { level: number; currentXp: number; nextXp: number } {
  let level = 1;
  let remaining = Math.max(0, xp);
  let needed = 500;
  while (remaining >= needed) {
    remaining -= needed;
    level++;
    needed = Math.round(needed * 1.22);
  }
  return { level, currentXp: remaining, nextXp: needed };
}

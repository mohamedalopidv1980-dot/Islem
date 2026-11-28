import { AppLanguage, RaceMode } from './types';

export interface UiStrings {
  subtitle: string;
  events: string;
  garageTune: string;
  missions: string;
  online: string;
  settings: string;
  startFreeRoam: string;
  startRace: string;
  startDrift: string;
  startTimeTrial: string;
  startChampionship: string;
  startDrag: string;
  startSprint: string;
  startOffroad: string;
  startMountain: string;
  owned: string;
  controlsHint: string;
  enterGarage: string;
  refuelPrompt: string;
  resetRoad: string;
  horn: string;
  wrongWay: string;
  pauseHeading: string;
  resume: string;
  playAgain: string;
  nextRound: string;
  backToTitle: string;
}

const EN: UiStrings = {
  subtitle: '130 Detailed 3D & GLB Cars · Open World City, Tunnel, Suspension Bridge, Airfield, Alps & Desert',
  events: 'Events',
  garageTune: 'Garage & Tune',
  missions: 'Missions',
  online: 'Online',
  settings: 'Settings',
  startFreeRoam: 'Drive Free Roam',
  startRace: 'Start Circuit Race',
  startDrift: 'Start Drift Zone',
  startTimeTrial: 'Start Time Trial',
  startChampionship: 'Start Championship',
  startDrag: 'Start Airport Drag',
  startSprint: 'Start Street Sprint',
  startOffroad: 'Start Baja Off-Road',
  startMountain: 'Start Mountain Touge',
  owned: 'Owned',
  controlsHint: 'Steer: A/D · Gas: W · Drift: Space · Nitro: Shift · Gear: Q/E · Reset: R · Horn: H · Cam: C',
  enterGarage: 'Enter Workshop',
  refuelPrompt: 'Refuel & Nitro',
  resetRoad: 'Reset',
  horn: 'Horn',
  wrongWay: 'WRONG WAY',
  pauseHeading: 'Race Paused',
  resume: 'Resume',
  playAgain: 'Play Again',
  nextRound: 'Next Championship Round',
  backToTitle: 'Garage & Title',
};

const AR: UiStrings = {
  subtitle: '130 سيارة ثلاثية الأبعاد عالية التفاصيل وGLB · عالم مفتوح بمدينة ونفق وجسر ومطار وجبال وصحراء',
  events: 'السباقات',
  garageTune: 'المرآب والتعديل',
  missions: 'المهام',
  online: 'أونلاين',
  settings: 'الإعدادات',
  startFreeRoam: 'انطلق في التجوال الحر',
  startRace: 'ابدأ سباق الحلبة',
  startDrift: 'ابدأ تحدي الدريفت',
  startTimeTrial: 'ابدأ تحدي الزمن',
  startChampionship: 'ابدأ البطولة',
  startDrag: 'ابدأ سباق المطار السريع',
  startSprint: 'ابدأ سباق الشوارع',
  startOffroad: 'ابدأ سباق الصحراء الوعرة',
  startMountain: 'ابدأ سباق المنعطفات الجبلية',
  owned: 'مملوكة',
  controlsHint: 'التوجيه: A/D · البنزين: W · دريفت: Space · نيترو: Shift · الغيار: Q/E · إعادة: R · بوق: H · كاميرا: C',
  enterGarage: 'دخول الورشة',
  refuelPrompt: 'تعبئة الوقود والنيترو',
  resetRoad: 'إعادة للطريق',
  horn: 'بوق',
  wrongWay: 'اتجاه خاطئ',
  pauseHeading: 'تم إيقاف السباق مؤقتاً',
  resume: 'استئناف',
  playAgain: 'العب مجدداً',
  nextRound: 'الجولة التالية في البطولة',
  backToTitle: 'المرآب والقائمة الرئيسية',
};

export function getUiStrings(lang: AppLanguage): UiStrings {
  return lang === 'ar' ? AR : EN;
}

export function getStartLabel(mode: RaceMode, lang: AppLanguage): string {
  const t = getUiStrings(lang);
  switch (mode) {
    case 'freeroam':
      return t.startFreeRoam;
    case 'drift':
      return t.startDrift;
    case 'timetrial':
      return t.startTimeTrial;
    case 'sprint':
      return t.startSprint;
    case 'drag':
      return t.startDrag;
    case 'offroad':
      return t.startOffroad;
    case 'mountain':
      return t.startMountain;
    case 'championship':
      return t.startChampionship;
    case 'circuit':
    default:
      return t.startRace;
  }
}

export interface EventMeta {
  id: RaceMode;
  title: string;
  titleAr: string;
  tag: string;
  tagAr: string;
  desc: string;
  descAr: string;
  rewardHint: string;
}

export const EVENT_LIST: EventMeta[] = [
  {
    id: 'freeroam',
    title: 'Open World Free Roam',
    titleAr: 'التجوال الحر في العالم المفتوح',
    tag: 'EXPLORE',
    tagAr: 'استكشاف',
    desc: 'Roam cities, coastal harbor, Horizon Airfield, alpine pass, and oasis desert with traffic, gas stations, and secret boards.',
    descAr: 'تجول بحرية بين المدينة والميناء والمطار والجبال والصحراء مع حركة المرور ومحطات الوقود واللوحات المخفية.',
    rewardHint: 'Speed Traps + Secrets + Skills',
  },
  {
    id: 'circuit',
    title: 'Horizon Grand Circuit (3 Laps)',
    titleAr: 'حلبة هورايزن الكبرى (3 لفات)',
    tag: 'CIRCUIT',
    tagAr: 'حلبة',
    desc: 'Full 3-lap championship circuit against 3 AI rivals across high-speed sweepers and city avenues.',
    descAr: 'سباق حلبة كامل من 3 لفات ضد 3 منافسين أذكياء عبر المنعطفات السريعة وشوارع المدينة.',
    rewardHint: 'Up to 18,000 CR',
  },
  {
    id: 'sprint',
    title: 'Downtown to Harbor Sprint',
    titleAr: 'سباق الشوارع: من المدينة إلى الميناء',
    tag: 'SPRINT',
    tagAr: 'شوارع',
    desc: 'Point-to-point street race threading skyscrapers, coastal highway, and the cargo harbor pier.',
    descAr: 'سباق من نقطة إلى نقطة عبر ناطحات السحاب والطريق الساحلي حتى رصيف الميناء.',
    rewardHint: 'Up to 20,000 CR',
  },
  {
    id: 'drag',
    title: 'Horizon Airfield 1v1 Drag',
    titleAr: 'سباق التسارع 1 ضد 1 في المطار',
    tag: 'DRAG',
    tagAr: 'تسارع',
    desc: 'Pure standing-start quarter-mile + runway launch showdown on the 640m airfield strip.',
    descAr: 'انطلاقة مباشرة وتحدي أقصى سرعة على مدرج مطار هورايزن بطول 640 متراً.',
    rewardHint: 'Up to 14,000 CR',
  },
  {
    id: 'offroad',
    title: 'Red-Rock Baja Cross-Country',
    titleAr: 'سباق باجا الصحراوي للوعرة',
    tag: 'OFF-ROAD',
    tagAr: 'وعرة',
    desc: 'Loose dirt, oasis village trails, and desert jumps built for Rally & 4x4 machines.',
    descAr: 'مسارات ترابية وقفزات صحراوية بين الصخور وقرية الواحة لسيارات الدفع الرباعي والرالي.',
    rewardHint: 'Up to 19,000 CR',
  },
  {
    id: 'timetrial',
    title: 'Horizon Hotlap Time Trial',
    titleAr: 'تحدي الزمن وأفضل لفة',
    tag: 'TIME TRIAL',
    tagAr: 'زمن',
    desc: 'Solo qualifying run against the clock. Shave milliseconds off your global leaderboard best.',
    descAr: 'جولة تأهيلية فردية ضد الساعة لتحطيم أسرع زمن في قائمة المتصدرين.',
    rewardHint: 'Leaderboard + 8,000 CR',
  },
  {
    id: 'drift',
    title: '90s Drift & Skill Attack',
    titleAr: 'تحدي الدريفت والمهارات (90 ثانية)',
    tag: 'DRIFT',
    tagAr: 'دريفت',
    desc: 'Chain massive sideways slides, near-misses, and airtime in 90 seconds to top the drift board.',
    descAr: 'اجمع أكبر عدد من نقاط الانجراف والقفزات خلال 90 ثانية لتتصدر القائمة.',
    rewardHint: 'Points × 1.4 CR',
  },
  {
    id: 'mountain',
    title: 'Alpine Tunnel & Bridge Touge',
    titleAr: 'سباق الجبل والنفق والجسر المعلق',
    tag: 'MOUNTAIN',
    tagAr: 'جبلي',
    desc: 'Climb the alpine summit, blast through the illuminated mountain tunnel, and cross the coastal suspension bridge.',
    descAr: 'اصعد القمة الجبلية، وانطلق عبر النفق المضاء وصولاً إلى الجسر الساحلي المعلق.',
    rewardHint: 'Up to 21,000 CR',
  },
  {
    id: 'championship',
    title: 'Forza Ultimate 3-Round Cup',
    titleAr: 'بطولة فورزا الكبرى (3 جولات)',
    tag: 'CUP SERIES',
    tagAr: 'بطولة',
    desc: 'Compete across Circuit, Street Sprint, and Alpine Mountain Touge to lift the Forza Ultimate Cup trophy.',
    descAr: 'نافس في ثلاث جولات متتالية: الحلبة، الشوارع، والممر الجبلي للفوز بكأس البطولة.',
    rewardHint: '45,000+ CR Cup Bonus',
  },
];

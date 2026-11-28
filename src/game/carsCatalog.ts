import {
  BodyStyle,
  CarCategory,
  CarSpec,
  LiveryStyle,
  PaintFinish,
  RimStyle,
  WingStyle,
} from './types';

interface CarSeed {
  brand: string;
  name: string;
  category: CarCategory;
  classScore: number;
  bodyStyle: BodyStyle;
  finish: PaintFinish;
  livery: LiveryStyle;
  rimStyle: RimStyle;
  wingStyle: WingStyle;
  colorHex: number;
  accentHex: number;
  caliperHex: number;
  hp: number;
  weightKg: number;
  topSpeedKmh: number;
  accel: number;
  handling: number;
}

const SEEDS: CarSeed[] = [
  // Featured Hero Starter: Audi R8 V10 Performance
  {
    brand: 'Audi', name: 'R8 V10 Performance', category: 'Supercars', classScore: 924,
    bodyStyle: 'super', finish: 'metallic', livery: 'side_accent', rimStyle: 'split5', wingStyle: 'gt',
    colorHex: 0x475569, accentHex: 0x0f172a, caliperHex: 0xdc2626, hp: 620, weightKg: 1595, topSpeedKmh: 331, accel: 9.2, handling: 9.3,
  },
  // ================= HYPERCARS (16) =================
  {
    brand: 'Aston Martin', name: 'Valkyrie AMR Pro', category: 'Hypercars', classScore: 998,
    bodyStyle: 'hyper', finish: 'metallic', livery: 'side_accent', rimStyle: 'aero', wingStyle: 'swan',
    colorHex: 0x064e3b, accentHex: 0xa3e635, caliperHex: 0xa3e635, hp: 1160, weightKg: 1030, topSpeedKmh: 365, accel: 9.8, handling: 9.9,
  },
  {
    brand: 'Koenigsegg', name: 'Jesko Absolut', category: 'Hypercars', classScore: 999,
    bodyStyle: 'hyper', finish: 'pearl', livery: 'center_stripe', rimStyle: 'aero', wingStyle: 'ducktail',
    colorHex: 0xe2e8f0, accentHex: 0xf97316, caliperHex: 0xf97316, hp: 1600, weightKg: 1320, topSpeedKmh: 412, accel: 9.9, handling: 9.2,
  },
  {
    brand: 'Bugatti', name: 'Chiron Pur Sport', category: 'Hypercars', classScore: 992,
    bodyStyle: 'hyper', finish: 'gloss', livery: 'two_tone', rimStyle: 'split5', wingStyle: 'gt',
    colorHex: 0x1d4ed8, accentHex: 0x0f172a, caliperHex: 0x38bdf8, hp: 1500, weightKg: 1945, topSpeedKmh: 380, accel: 9.8, handling: 9.0,
  },
  {
    brand: 'Ferrari', name: 'LaFerrari Aperta', category: 'Hypercars', classScore: 984,
    bodyStyle: 'hyper', finish: 'gloss', livery: 'two_tone', rimStyle: 'split5', wingStyle: 'ducktail',
    colorHex: 0xdc2626, accentHex: 0x111827, caliperHex: 0xfacc15, hp: 950, weightKg: 1365, topSpeedKmh: 356, accel: 9.5, handling: 9.5,
  },
  {
    brand: 'McLaren', name: 'P1 GTR', category: 'Hypercars', classScore: 990,
    bodyStyle: 'hyper', finish: 'metallic', livery: 'two_tone', rimStyle: 'mesh', wingStyle: 'swan',
    colorHex: 0xf59e0b, accentHex: 0x1e293b, caliperHex: 0xf59e0b, hp: 986, weightKg: 1340, topSpeedKmh: 362, accel: 9.6, handling: 9.7,
  },
  {
    brand: 'Porsche', name: '918 Spyder Weissach', category: 'Hypercars', classScore: 978,
    bodyStyle: 'hyper', finish: 'metallic', livery: 'dual_stripe', rimStyle: 'split5', wingStyle: 'ducktail',
    colorHex: 0x94a3b8, accentHex: 0xef4444, caliperHex: 0x84cc16, hp: 887, weightKg: 1634, topSpeedKmh: 345, accel: 9.6, handling: 9.4,
  },
  {
    brand: 'Pagani', name: 'Huayra R', category: 'Hypercars', classScore: 994,
    bodyStyle: 'hyper', finish: 'gloss', livery: 'center_stripe', rimStyle: 'mesh', wingStyle: 'swan',
    colorHex: 0x1e293b, accentHex: 0xfbbf24, caliperHex: 0xdc2626, hp: 850, weightKg: 1050, topSpeedKmh: 358, accel: 9.4, handling: 9.8,
  },
  {
    brand: 'Lamborghini', name: 'Veneno Roadster', category: 'Hypercars', classScore: 982,
    bodyStyle: 'hyper', finish: 'matte', livery: 'side_accent', rimStyle: 'aero', wingStyle: 'twin',
    colorHex: 0x475569, accentHex: 0xef4444, caliperHex: 0xef4444, hp: 750, weightKg: 1490, topSpeedKmh: 355, accel: 9.3, handling: 9.1,
  },
  {
    brand: 'Rimac', name: 'Nevera R', category: 'Hypercars', classScore: 997,
    bodyStyle: 'hyper', finish: 'metallic', livery: 'two_tone', rimStyle: 'aero', wingStyle: 'gt',
    colorHex: 0x0284c7, accentHex: 0x0f172a, caliperHex: 0x38bdf8, hp: 2107, weightKg: 2150, topSpeedKmh: 405, accel: 10.0, handling: 8.9,
  },
  {
    brand: 'Pininfarina', name: 'Battista Nino', category: 'Hypercars', classScore: 991,
    bodyStyle: 'hyper', finish: 'pearl', livery: 'center_stripe', rimStyle: 'split5', wingStyle: 'ducktail',
    colorHex: 0xbe123c, accentHex: 0xf8fafc, caliperHex: 0xf8fafc, hp: 1900, weightKg: 2060, topSpeedKmh: 368, accel: 9.9, handling: 8.9,
  },
  {
    brand: 'Koenigsegg', name: 'Agera RS', category: 'Hypercars', classScore: 995,
    bodyStyle: 'hyper', finish: 'gloss', livery: 'center_stripe', rimStyle: 'aero', wingStyle: 'twin',
    colorHex: 0x991b1b, accentHex: 0xfacc15, caliperHex: 0xfacc15, hp: 1341, weightKg: 1395, topSpeedKmh: 398, accel: 9.7, handling: 9.3,
  },
  {
    brand: 'McLaren', name: 'Solus GT', category: 'Hypercars', classScore: 996,
    bodyStyle: 'hyper', finish: 'gloss', livery: 'two_tone', rimStyle: 'aero', wingStyle: 'swan',
    colorHex: 0xea580c, accentHex: 0x111827, caliperHex: 0x111827, hp: 829, weightKg: 1000, topSpeedKmh: 352, accel: 9.7, handling: 10.0,
  },
  {
    brand: 'Bugatti', name: 'Bolide Track', category: 'Hypercars', classScore: 999,
    bodyStyle: 'hyper', finish: 'matte', livery: 'two_tone', rimStyle: 'aero', wingStyle: 'swan',
    colorHex: 0x0f172a, accentHex: 0x2563eb, caliperHex: 0x38bdf8, hp: 1600, weightKg: 1240, topSpeedKmh: 390, accel: 9.9, handling: 9.8,
  },
  {
    brand: 'Lotus', name: 'Evija Fittipaldi', category: 'Hypercars', classScore: 990,
    bodyStyle: 'hyper', finish: 'gloss', livery: 'dual_stripe', rimStyle: 'split5', wingStyle: 'ducktail',
    colorHex: 0x09090b, accentHex: 0xd97706, caliperHex: 0xd97706, hp: 2011, weightKg: 1680, topSpeedKmh: 356, accel: 9.8, handling: 9.3,
  },
  {
    brand: 'Pagani', name: 'Utopia Coupe', category: 'Hypercars', classScore: 976,
    bodyStyle: 'hyper', finish: 'metallic', livery: 'none', rimStyle: 'mesh', wingStyle: 'ducktail',
    colorHex: 0x78350f, accentHex: 0xfef3c7, caliperHex: 0xd97706, hp: 852, weightKg: 1280, topSpeedKmh: 352, accel: 9.2, handling: 9.4,
  },
  {
    brand: 'Hennessey', name: 'Venom F5', category: 'Hypercars', classScore: 996,
    bodyStyle: 'hyper', finish: 'metallic', livery: 'center_stripe', rimStyle: 'split5', wingStyle: 'gt',
    colorHex: 0xfbbf24, accentHex: 0x0f172a, caliperHex: 0x0f172a, hp: 1817, weightKg: 1360, topSpeedKmh: 410, accel: 9.8, handling: 8.8,
  },

  // ================= SUPERCARS (18) =================
  {
    brand: 'Audi', name: 'R8 GT RWD Final', category: 'Supercars', classScore: 934,
    bodyStyle: 'super', finish: 'matte', livery: 'side_accent', rimStyle: 'mesh', wingStyle: 'swan',
    colorHex: 0x334155, accentHex: 0xdc2626, caliperHex: 0xdc2626, hp: 612, weightKg: 1570, topSpeedKmh: 320, accel: 9.2, handling: 9.5,
  },
  {
    brand: 'Lamborghini', name: 'Huracán STO', category: 'Supercars', classScore: 942,
    bodyStyle: 'super', finish: 'matte', livery: 'two_tone', rimStyle: 'mesh', wingStyle: 'swan',
    colorHex: 0x0284c7, accentHex: 0xf97316, caliperHex: 0xf97316, hp: 631, weightKg: 1339, topSpeedKmh: 318, accel: 9.2, handling: 9.6,
  },
  {
    brand: 'Ferrari', name: '488 Pista', category: 'Supercars', classScore: 948,
    bodyStyle: 'super', finish: 'gloss', livery: 'center_stripe', rimStyle: 'split5', wingStyle: 'ducktail',
    colorHex: 0xb91c1c, accentHex: 0xf8fafc, caliperHex: 0xfacc15, hp: 710, weightKg: 1385, topSpeedKmh: 340, accel: 9.4, handling: 9.4,
  },
  {
    brand: 'McLaren', name: '765LT Coupe', category: 'Supercars', classScore: 960,
    bodyStyle: 'super', finish: 'metallic', livery: 'side_accent', rimStyle: 'split5', wingStyle: 'gt',
    colorHex: 0xea580c, accentHex: 0x1e293b, caliperHex: 0xea580c, hp: 755, weightKg: 1229, topSpeedKmh: 334, accel: 9.6, handling: 9.6,
  },
  {
    brand: 'Porsche', name: '911 GT3 RS (992)', category: 'Supercars', classScore: 945,
    bodyStyle: 'super', finish: 'gloss', livery: 'side_accent', rimStyle: 'mesh', wingStyle: 'swan',
    colorHex: 0xf8fafc, accentHex: 0xdc2626, caliperHex: 0xdc2626, hp: 518, weightKg: 1450, topSpeedKmh: 306, accel: 9.0, handling: 9.9,
  },
  {
    brand: 'Ford', name: 'GT Carbon Series', category: 'Supercars', classScore: 938,
    bodyStyle: 'super', finish: 'metallic', livery: 'dual_stripe', rimStyle: 'split5', wingStyle: 'gt',
    colorHex: 0x1d4ed8, accentHex: 0xf8fafc, caliperHex: 0xef4444, hp: 660, weightKg: 1385, topSpeedKmh: 347, accel: 9.1, handling: 9.3,
  },
  {
    brand: 'Lamborghini', name: 'Revuelto V12', category: 'Supercars', classScore: 974,
    bodyStyle: 'super', finish: 'metallic', livery: 'two_tone', rimStyle: 'aero', wingStyle: 'ducktail',
    colorHex: 0xf97316, accentHex: 0x111827, caliperHex: 0x84cc16, hp: 1001, weightKg: 1772, topSpeedKmh: 352, accel: 9.7, handling: 9.1,
  },
  {
    brand: 'Ferrari', name: '296 GTB Assetto', category: 'Supercars', classScore: 952,
    bodyStyle: 'super', finish: 'gloss', livery: 'center_stripe', rimStyle: 'split5', wingStyle: 'ducktail',
    colorHex: 0xdc2626, accentHex: 0xfacc15, caliperHex: 0xfacc15, hp: 819, weightKg: 1470, topSpeedKmh: 336, accel: 9.5, handling: 9.5,
  },
  {
    brand: 'Maserati', name: 'MC20 Cielo', category: 'Supercars', classScore: 918,
    bodyStyle: 'super', finish: 'pearl', livery: 'two_tone', rimStyle: 'mesh', wingStyle: 'none',
    colorHex: 0x38bdf8, accentHex: 0x0f172a, caliperHex: 0x0284c7, hp: 621, weightKg: 1540, topSpeedKmh: 325, accel: 9.0, handling: 9.2,
  },
  {
    brand: 'Chevrolet', name: 'Corvette Z06 Z07', category: 'Supercars', classScore: 932,
    bodyStyle: 'super', finish: 'gloss', livery: 'side_accent', rimStyle: 'split5', wingStyle: 'gt',
    colorHex: 0xfacc15, accentHex: 0x111827, caliperHex: 0xdc2626, hp: 670, weightKg: 1560, topSpeedKmh: 315, accel: 9.3, handling: 9.4,
  },
  {
    brand: 'Mercedes-AMG', name: 'GT Black Series', category: 'Supercars', classScore: 946,
    bodyStyle: 'gt', finish: 'metallic', livery: 'side_accent', rimStyle: 'mesh', wingStyle: 'twin',
    colorHex: 0xea580c, accentHex: 0x0f172a, caliperHex: 0xfbbf24, hp: 720, weightKg: 1540, topSpeedKmh: 328, accel: 9.2, handling: 9.3,
  },
  {
    brand: 'McLaren', name: '720S Spider', category: 'Supercars', classScore: 944,
    bodyStyle: 'super', finish: 'metallic', livery: 'none', rimStyle: 'split5', wingStyle: 'ducktail',
    colorHex: 0x7c3aed, accentHex: 0x1e293b, caliperHex: 0xf59e0b, hp: 710, weightKg: 1332, topSpeedKmh: 341, accel: 9.4, handling: 9.2,
  },
  {
    brand: 'Lamborghini', name: 'Aventador SVJ', category: 'Supercars', classScore: 964,
    bodyStyle: 'super', finish: 'matte', livery: 'side_accent', rimStyle: 'mesh', wingStyle: 'gt',
    colorHex: 0x16a34a, accentHex: 0x0f172a, caliperHex: 0x84cc16, hp: 759, weightKg: 1525, topSpeedKmh: 350, accel: 9.5, handling: 9.2,
  },
  {
    brand: 'Acura', name: 'NSX Type S', category: 'Supercars', classScore: 910,
    bodyStyle: 'super', finish: 'matte', livery: 'two_tone', rimStyle: 'split5', wingStyle: 'ducktail',
    colorHex: 0x334155, accentHex: 0x0f172a, caliperHex: 0xf97316, hp: 600, weightKg: 1725, topSpeedKmh: 308, accel: 9.2, handling: 9.1,
  },
  {
    brand: 'Ferrari', name: 'F8 Tributo', category: 'Supercars', classScore: 936,
    bodyStyle: 'super', finish: 'gloss', livery: 'none', rimStyle: 'split5', wingStyle: 'ducktail',
    colorHex: 0xef4444, accentHex: 0x111827, caliperHex: 0xfacc15, hp: 710, weightKg: 1435, topSpeedKmh: 340, accel: 9.3, handling: 9.2,
  },
  {
    brand: 'Porsche', name: '911 Turbo S', category: 'Supercars', classScore: 940,
    bodyStyle: 'super', finish: 'metallic', livery: 'none', rimStyle: 'split5', wingStyle: 'ducktail',
    colorHex: 0x1e3a8a, accentHex: 0x0f172a, caliperHex: 0xfacc15, hp: 640, weightKg: 1640, topSpeedKmh: 330, accel: 9.7, handling: 9.1,
  },
  {
    brand: 'Aston Martin', name: 'Valhalla Concept', category: 'Supercars', classScore: 968,
    bodyStyle: 'hyper', finish: 'metallic', livery: 'side_accent', rimStyle: 'aero', wingStyle: 'ducktail',
    colorHex: 0x0f766e, accentHex: 0xfbbf24, caliperHex: 0xfbbf24, hp: 998, weightKg: 1550, topSpeedKmh: 350, accel: 9.6, handling: 9.5,
  },
  {
    brand: 'Ferrari', name: 'SF90 XX Stradale', category: 'Supercars', classScore: 975,
    bodyStyle: 'hyper', finish: 'gloss', livery: 'center_stripe', rimStyle: 'aero', wingStyle: 'gt',
    colorHex: 0x991b1b, accentHex: 0xf8fafc, caliperHex: 0xfacc15, hp: 1016, weightKg: 1560, topSpeedKmh: 342, accel: 9.8, handling: 9.6,
  },

  // ================= GT & TRACK (16) =================
  {
    brand: 'BMW', name: 'M4 GT3', category: 'GT & Track', classScore: 915,
    bodyStyle: 'gt', finish: 'gloss', livery: 'dual_stripe', rimStyle: 'mesh', wingStyle: 'swan',
    colorHex: 0xf8fafc, accentHex: 0x2563eb, caliperHex: 0xef4444, hp: 590, weightKg: 1260, topSpeedKmh: 298, accel: 8.8, handling: 9.7,
  },
  {
    brand: 'Porsche', name: '911 GT3 R', category: 'GT & Track', classScore: 924,
    bodyStyle: 'gt', finish: 'gloss', livery: 'two_tone', rimStyle: 'mesh', wingStyle: 'swan',
    colorHex: 0x22c55e, accentHex: 0x0f172a, caliperHex: 0xfacc15, hp: 565, weightKg: 1250, topSpeedKmh: 296, accel: 8.9, handling: 9.8,
  },
  {
    brand: 'Mercedes-AMG', name: 'GT3 Evo', category: 'GT & Track', classScore: 918,
    bodyStyle: 'gt', finish: 'matte', livery: 'side_accent', rimStyle: 'mesh', wingStyle: 'gt',
    colorHex: 0x334155, accentHex: 0xfacc15, caliperHex: 0xfacc15, hp: 550, weightKg: 1285, topSpeedKmh: 295, accel: 8.7, handling: 9.6,
  },
  {
    brand: 'Ferrari', name: '296 GT3', category: 'GT & Track', classScore: 928,
    bodyStyle: 'gt', finish: 'gloss', livery: 'center_stripe', rimStyle: 'mesh', wingStyle: 'swan',
    colorHex: 0xdc2626, accentHex: 0xf8fafc, caliperHex: 0xfacc15, hp: 600, weightKg: 1250, topSpeedKmh: 302, accel: 8.9, handling: 9.7,
  },
  {
    brand: 'Chevrolet', name: 'Corvette C8.R', category: 'GT & Track', classScore: 922,
    bodyStyle: 'gt', finish: 'gloss', livery: 'two_tone', rimStyle: 'split5', wingStyle: 'swan',
    colorHex: 0xfacc15, accentHex: 0x1e293b, caliperHex: 0xdc2626, hp: 500, weightKg: 1240, topSpeedKmh: 295, accel: 8.8, handling: 9.6,
  },
  {
    brand: 'Aston Martin', name: 'Vantage AMR GT3', category: 'GT & Track', classScore: 914,
    bodyStyle: 'gt', finish: 'metallic', livery: 'side_accent', rimStyle: 'mesh', wingStyle: 'gt',
    colorHex: 0x15803d, accentHex: 0xa3e635, caliperHex: 0xa3e635, hp: 535, weightKg: 1245, topSpeedKmh: 294, accel: 8.7, handling: 9.5,
  },
  {
    brand: 'Lexus', name: 'RC F GT3', category: 'GT & Track', classScore: 904,
    bodyStyle: 'gt', finish: 'gloss', livery: 'two_tone', rimStyle: 'mesh', wingStyle: 'gt',
    colorHex: 0x0f172a, accentHex: 0x38bdf8, caliperHex: 0x38bdf8, hp: 540, weightKg: 1300, topSpeedKmh: 292, accel: 8.6, handling: 9.4,
  },
  {
    brand: 'Ford', name: 'Mustang GT3', category: 'GT & Track', classScore: 916,
    bodyStyle: 'gt', finish: 'gloss', livery: 'dual_stripe', rimStyle: 'mesh', wingStyle: 'swan',
    colorHex: 0x1d4ed8, accentHex: 0xf8fafc, caliperHex: 0xef4444, hp: 580, weightKg: 1290, topSpeedKmh: 299, accel: 8.8, handling: 9.4,
  },
  {
    brand: 'McLaren', name: '720S GT3X', category: 'GT & Track', classScore: 945,
    bodyStyle: 'gt', finish: 'metallic', livery: 'two_tone', rimStyle: 'aero', wingStyle: 'swan',
    colorHex: 0xf97316, accentHex: 0x0f172a, caliperHex: 0xf97316, hp: 740, weightKg: 1210, topSpeedKmh: 318, accel: 9.3, handling: 9.8,
  },
  {
    brand: 'Audi', name: 'R8 LMS GT3', category: 'GT & Track', classScore: 919,
    bodyStyle: 'gt', finish: 'gloss', livery: 'two_tone', rimStyle: 'mesh', wingStyle: 'gt',
    colorHex: 0xe2e8f0, accentHex: 0xdc2626, caliperHex: 0xdc2626, hp: 585, weightKg: 1235, topSpeedKmh: 296, accel: 8.8, handling: 9.6,
  },
  {
    brand: 'Lamborghini', name: 'Huracán GT3 Evo2', category: 'GT & Track', classScore: 926,
    bodyStyle: 'gt', finish: 'matte', livery: 'side_accent', rimStyle: 'mesh', wingStyle: 'swan',
    colorHex: 0x84cc16, accentHex: 0x0f172a, caliperHex: 0x84cc16, hp: 580, weightKg: 1230, topSpeedKmh: 298, accel: 8.9, handling: 9.7,
  },
  {
    brand: 'Nissan', name: 'GT-R Nismo GT3', category: 'GT & Track', classScore: 912,
    bodyStyle: 'gt', finish: 'gloss', livery: 'two_tone', rimStyle: 'split5', wingStyle: 'gt',
    colorHex: 0xf8fafc, accentHex: 0xdc2626, caliperHex: 0xfbbf24, hp: 550, weightKg: 1285, topSpeedKmh: 295, accel: 8.9, handling: 9.3,
  },
  {
    brand: 'Bentley', name: 'Continental GT3', category: 'GT & Track', classScore: 906,
    bodyStyle: 'gt', finish: 'metallic', livery: 'center_stripe', rimStyle: 'mesh', wingStyle: 'gt',
    colorHex: 0x065f46, accentHex: 0xf8fafc, caliperHex: 0xfbbf24, hp: 550, weightKg: 1300, topSpeedKmh: 293, accel: 8.7, handling: 9.2,
  },
  {
    brand: 'BMW', name: 'M8 GTE', category: 'GT & Track', classScore: 920,
    bodyStyle: 'gt', finish: 'gloss', livery: 'dual_stripe', rimStyle: 'aero', wingStyle: 'swan',
    colorHex: 0xf8fafc, accentHex: 0xef4444, caliperHex: 0x2563eb, hp: 600, weightKg: 1220, topSpeedKmh: 304, accel: 8.9, handling: 9.5,
  },
  {
    brand: 'Cadillac', name: 'V-Series.R LMH', category: 'GT & Track', classScore: 965,
    bodyStyle: 'hyper', finish: 'gloss', livery: 'two_tone', rimStyle: 'aero', wingStyle: 'swan',
    colorHex: 0xfacc15, accentHex: 0x0f172a, caliperHex: 0x0f172a, hp: 670, weightKg: 1030, topSpeedKmh: 332, accel: 9.4, handling: 9.9,
  },
  {
    brand: 'Porsche', name: '963 LMDh', category: 'GT & Track', classScore: 968,
    bodyStyle: 'hyper', finish: 'gloss', livery: 'center_stripe', rimStyle: 'aero', wingStyle: 'swan',
    colorHex: 0xdc2626, accentHex: 0xf8fafc, caliperHex: 0xfacc15, hp: 680, weightKg: 1030, topSpeedKmh: 335, accel: 9.5, handling: 9.9,
  },

  // ================= JDM & TUNER (16) =================
  {
    brand: 'Nissan', name: 'Skyline GT-R R34 V-Spec', category: 'JDM & Tuner', classScore: 842,
    bodyStyle: 'jdm', finish: 'metallic', livery: 'none', rimStyle: 'split5', wingStyle: 'gt',
    colorHex: 0x1d4ed8, accentHex: 0x0f172a, caliperHex: 0xd97706, hp: 330, weightKg: 1560, topSpeedKmh: 282, accel: 8.3, handling: 8.9,
  },
  {
    brand: 'Toyota', name: 'Supra RZ MK4', category: 'JDM & Tuner', classScore: 836,
    bodyStyle: 'jdm', finish: 'gloss', livery: 'none', rimStyle: 'split5', wingStyle: 'ducktail',
    colorHex: 0xf97316, accentHex: 0x111827, caliperHex: 0xef4444, hp: 325, weightKg: 1510, topSpeedKmh: 286, accel: 8.1, handling: 8.4,
  },
  {
    brand: 'Mazda', name: 'RX-7 Spirit R', category: 'JDM & Tuner', classScore: 832,
    bodyStyle: 'jdm', finish: 'metallic', livery: 'none', rimStyle: 'mesh', wingStyle: 'gt',
    colorHex: 0x64748b, accentHex: 0x111827, caliperHex: 0xdc2626, hp: 280, weightKg: 1270, topSpeedKmh: 274, accel: 8.0, handling: 9.2,
  },
  {
    brand: 'Honda', name: 'NSX-R NA2', category: 'JDM & Tuner', classScore: 855,
    bodyStyle: 'super', finish: 'gloss', livery: 'two_tone', rimStyle: 'mesh', wingStyle: 'gt',
    colorHex: 0xf8fafc, accentHex: 0x111827, caliperHex: 0xd97706, hp: 290, weightKg: 1270, topSpeedKmh: 280, accel: 8.2, handling: 9.4,
  },
  {
    brand: 'Nissan', name: 'GT-R Nismo R35', category: 'JDM & Tuner', classScore: 915,
    bodyStyle: 'jdm', finish: 'pearl', livery: 'side_accent', rimStyle: 'split5', wingStyle: 'gt',
    colorHex: 0xe2e8f0, accentHex: 0xdc2626, caliperHex: 0xfacc15, hp: 600, weightKg: 1703, topSpeedKmh: 318, accel: 9.4, handling: 8.8,
  },
  {
    brand: 'Toyota', name: 'GR Supra A90 Track', category: 'JDM & Tuner', classScore: 848,
    bodyStyle: 'jdm', finish: 'gloss', livery: 'side_accent', rimStyle: 'split5', wingStyle: 'gt',
    colorHex: 0xfacc15, accentHex: 0x0f172a, caliperHex: 0xdc2626, hp: 382, weightKg: 1520, topSpeedKmh: 278, accel: 8.4, handling: 8.9,
  },
  {
    brand: 'Nissan', name: 'Silvia S15 Spec-R', category: 'JDM & Tuner', classScore: 810,
    bodyStyle: 'jdm', finish: 'metallic', livery: 'none', rimStyle: 'split5', wingStyle: 'gt',
    colorHex: 0x3b82f6, accentHex: 0x0f172a, caliperHex: 0xef4444, hp: 250, weightKg: 1240, topSpeedKmh: 262, accel: 7.8, handling: 9.1,
  },
  {
    brand: 'Mitsubishi', name: 'Lancer Evo IX MR', category: 'JDM & Tuner', classScore: 828,
    bodyStyle: 'jdm', finish: 'gloss', livery: 'none', rimStyle: 'rally5', wingStyle: 'rally_wing',
    colorHex: 0xdc2626, accentHex: 0x0f172a, caliperHex: 0xdc2626, hp: 286, weightKg: 1410, topSpeedKmh: 268, accel: 8.3, handling: 9.0,
  },
  {
    brand: 'Subaru', name: 'Impreza 22B STI', category: 'JDM & Tuner', classScore: 825,
    bodyStyle: 'jdm', finish: 'metallic', livery: 'none', rimStyle: 'rally5', wingStyle: 'rally_wing',
    colorHex: 0x1e40af, accentHex: 0xd97706, caliperHex: 0xfacc15, hp: 280, weightKg: 1270, topSpeedKmh: 264, accel: 8.3, handling: 9.1,
  },
  {
    brand: 'Honda', name: 'Civic Type R FL5', category: 'JDM & Tuner', classScore: 818,
    bodyStyle: 'jdm', finish: 'gloss', livery: 'none', rimStyle: 'mesh', wingStyle: 'gt',
    colorHex: 0xf8fafc, accentHex: 0xdc2626, caliperHex: 0xdc2626, hp: 315, weightKg: 1429, topSpeedKmh: 275, accel: 8.0, handling: 9.0,
  },
  {
    brand: 'Nissan', name: 'Z Nismo', category: 'JDM & Tuner', classScore: 846,
    bodyStyle: 'jdm', finish: 'pearl', livery: 'side_accent', rimStyle: 'split5', wingStyle: 'ducktail',
    colorHex: 0x94a3b8, accentHex: 0xef4444, caliperHex: 0xef4444, hp: 420, weightKg: 1680, topSpeedKmh: 282, accel: 8.5, handling: 8.7,
  },
  {
    brand: 'Honda', name: 'S2000 CR', category: 'JDM & Tuner', classScore: 805,
    bodyStyle: 'coupe', finish: 'gloss', livery: 'none', rimStyle: 'split5', wingStyle: 'gt',
    colorHex: 0xfacc15, accentHex: 0x111827, caliperHex: 0x111827, hp: 240, weightKg: 1276, topSpeedKmh: 256, accel: 7.7, handling: 9.3,
  },
  {
    brand: 'Toyota', name: 'GR86 Cup Spec', category: 'JDM & Tuner', classScore: 798,
    bodyStyle: 'jdm', finish: 'gloss', livery: 'center_stripe', rimStyle: 'split5', wingStyle: 'ducktail',
    colorHex: 0xef4444, accentHex: 0xf8fafc, caliperHex: 0xef4444, hp: 228, weightKg: 1275, topSpeedKmh: 252, accel: 7.6, handling: 9.4,
  },
  {
    brand: 'Toyota', name: 'Sprinter Trueno AE86', category: 'JDM & Tuner', classScore: 765,
    bodyStyle: 'jdm', finish: 'gloss', livery: 'two_tone', rimStyle: 'mesh', wingStyle: 'ducktail',
    colorHex: 0xf8fafc, accentHex: 0x111827, caliperHex: 0x111827, hp: 165, weightKg: 940, topSpeedKmh: 232, accel: 7.2, handling: 9.5,
  },
  {
    brand: 'Lexus', name: 'LFA Nürburgring', category: 'JDM & Tuner', classScore: 912,
    bodyStyle: 'super', finish: 'gloss', livery: 'none', rimStyle: 'mesh', wingStyle: 'gt',
    colorHex: 0xf97316, accentHex: 0x0f172a, caliperHex: 0x0f172a, hp: 562, weightKg: 1480, topSpeedKmh: 325, accel: 8.9, handling: 9.4,
  },
  {
    brand: 'Nissan', name: 'Skyline GT-R R32', category: 'JDM & Tuner', classScore: 816,
    bodyStyle: 'jdm', finish: 'metallic', livery: 'none', rimStyle: 'split5', wingStyle: 'ducktail',
    colorHex: 0x334155, accentHex: 0x0f172a, caliperHex: 0x111827, hp: 280, weightKg: 1430, topSpeedKmh: 266, accel: 8.1, handling: 8.8,
  },

  // ================= MUSCLE (14) =================
  {
    brand: 'Ford', name: 'Mustang Shelby GT500', category: 'Muscle', classScore: 882,
    bodyStyle: 'muscle', finish: 'gloss', livery: 'dual_stripe', rimStyle: 'split5', wingStyle: 'gt',
    colorHex: 0x2563eb, accentHex: 0xf8fafc, caliperHex: 0xef4444, hp: 760, weightKg: 1890, topSpeedKmh: 308, accel: 8.8, handling: 8.2,
  },
  {
    brand: 'Chevrolet', name: 'Camaro ZL1 1LE', category: 'Muscle', classScore: 890,
    bodyStyle: 'muscle', finish: 'matte', livery: 'two_tone', rimStyle: 'mesh', wingStyle: 'swan',
    colorHex: 0xdc2626, accentHex: 0x0f172a, caliperHex: 0xef4444, hp: 650, weightKg: 1730, topSpeedKmh: 312, accel: 8.8, handling: 8.9,
  },
  {
    brand: 'Dodge', name: 'Viper ACR Extreme', category: 'Muscle', classScore: 936,
    bodyStyle: 'muscle', finish: 'gloss', livery: 'center_stripe', rimStyle: 'split5', wingStyle: 'swan',
    colorHex: 0xf8fafc, accentHex: 0xdc2626, caliperHex: 0xdc2626, hp: 645, weightKg: 1530, topSpeedKmh: 302, accel: 9.0, handling: 9.5,
  },
  {
    brand: 'Dodge', name: 'Challenger SRT Demon 170', category: 'Muscle', classScore: 886,
    bodyStyle: 'muscle', finish: 'gloss', livery: 'two_tone', rimStyle: 'split5', wingStyle: 'ducktail',
    colorHex: 0x7c3aed, accentHex: 0x0f172a, caliperHex: 0xfacc15, hp: 1025, weightKg: 1938, topSpeedKmh: 325, accel: 9.6, handling: 7.4,
  },
  {
    brand: 'Ford', name: 'Mustang Dark Horse', category: 'Muscle', classScore: 848,
    bodyStyle: 'muscle', finish: 'metallic', livery: 'center_stripe', rimStyle: 'split5', wingStyle: 'gt',
    colorHex: 0x1e3a8a, accentHex: 0x0f172a, caliperHex: 0x38bdf8, hp: 500, weightKg: 1790, topSpeedKmh: 280, accel: 8.3, handling: 8.5,
  },
  {
    brand: 'Dodge', name: 'Charger Hellcat Redeye', category: 'Muscle', classScore: 862,
    bodyStyle: 'muscle', finish: 'matte', livery: 'none', rimStyle: 'split5', wingStyle: 'ducktail',
    colorHex: 0x1e293b, accentHex: 0xef4444, caliperHex: 0xef4444, hp: 797, weightKg: 2070, topSpeedKmh: 326, accel: 8.7, handling: 7.6,
  },
  {
    brand: 'Ford', name: 'Mustang GT350R', category: 'Muscle', classScore: 858,
    bodyStyle: 'muscle', finish: 'gloss', livery: 'dual_stripe', rimStyle: 'split5', wingStyle: 'gt',
    colorHex: 0xf8fafc, accentHex: 0x1d4ed8, caliperHex: 0xef4444, hp: 526, weightKg: 1655, topSpeedKmh: 288, accel: 8.4, handling: 8.8,
  },
  {
    brand: 'Chevrolet', name: 'Corvette C6 ZR1', category: 'Muscle', classScore: 894,
    bodyStyle: 'muscle', finish: 'metallic', livery: 'none', rimStyle: 'mesh', wingStyle: 'ducktail',
    colorHex: 0x0284c7, accentHex: 0x0f172a, caliperHex: 0x38bdf8, hp: 638, weightKg: 1512, topSpeedKmh: 330, accel: 8.9, handling: 8.7,
  },
  {
    brand: 'Ford', name: 'Mustang GTD', category: 'Muscle', classScore: 938,
    bodyStyle: 'muscle', finish: 'metallic', livery: 'side_accent', rimStyle: 'aero', wingStyle: 'swan',
    colorHex: 0x475569, accentHex: 0xf59e0b, caliperHex: 0xf59e0b, hp: 815, weightKg: 1680, topSpeedKmh: 325, accel: 9.2, handling: 9.4,
  },
  {
    brand: 'Pontiac', name: 'Firebird Trans Am', category: 'Muscle', classScore: 778,
    bodyStyle: 'muscle', finish: 'gloss', livery: 'center_stripe', rimStyle: 'mesh', wingStyle: 'ducktail',
    colorHex: 0x09090b, accentHex: 0xf59e0b, caliperHex: 0xd97706, hp: 315, weightKg: 1640, topSpeedKmh: 248, accel: 7.5, handling: 7.6,
  },
  {
    brand: 'Chevrolet', name: 'Chevelle SS 454', category: 'Muscle', classScore: 785,
    bodyStyle: 'muscle', finish: 'gloss', livery: 'dual_stripe', rimStyle: 'split5', wingStyle: 'none',
    colorHex: 0xb91c1c, accentHex: 0xf8fafc, caliperHex: 0x94a3b8, hp: 450, weightKg: 1750, topSpeedKmh: 245, accel: 7.8, handling: 7.2,
  },
  {
    brand: 'Ford', name: 'Mustang Boss 302', category: 'Muscle', classScore: 820,
    bodyStyle: 'muscle', finish: 'gloss', livery: 'two_tone', rimStyle: 'split5', wingStyle: 'ducktail',
    colorHex: 0xf97316, accentHex: 0x0f172a, caliperHex: 0xef4444, hp: 444, weightKg: 1647, topSpeedKmh: 270, accel: 8.0, handling: 8.4,
  },
  {
    brand: 'Cadillac', name: 'CT5-V Blackwing', category: 'Muscle', classScore: 856,
    bodyStyle: 'coupe', finish: 'metallic', livery: 'none', rimStyle: 'mesh', wingStyle: 'ducktail',
    colorHex: 0x0f766e, accentHex: 0x0f172a, caliperHex: 0xef4444, hp: 668, weightKg: 1870, topSpeedKmh: 322, accel: 8.6, handling: 8.5,
  },
  {
    brand: 'Chevrolet', name: 'Corvette C8 Stingray', category: 'Muscle', classScore: 874,
    bodyStyle: 'super', finish: 'gloss', livery: 'none', rimStyle: 'split5', wingStyle: 'gt',
    colorHex: 0xef4444, accentHex: 0x111827, caliperHex: 0xfacc15, hp: 495, weightKg: 1530, topSpeedKmh: 312, accel: 8.8, handling: 8.9,
  },

  // ================= RALLY (14) =================
  {
    brand: 'Audi', name: 'Sport Quattro S1 E2', category: 'Rally', classScore: 876,
    bodyStyle: 'rally', finish: 'gloss', livery: 'two_tone', rimStyle: 'rally5', wingStyle: 'rally_wing',
    colorHex: 0xf8fafc, accentHex: 0xfacc15, caliperHex: 0xef4444, hp: 540, weightKg: 1090, topSpeedKmh: 268, accel: 9.1, handling: 9.3,
  },
  {
    brand: 'Lancia', name: 'Delta Integrale Evo II', category: 'Rally', classScore: 834,
    bodyStyle: 'rally', finish: 'gloss', livery: 'center_stripe', rimStyle: 'rally5', wingStyle: 'rally_wing',
    colorHex: 0xf8fafc, accentHex: 0x1d4ed8, caliperHex: 0xef4444, hp: 310, weightKg: 1210, topSpeedKmh: 254, accel: 8.4, handling: 9.2,
  },
  {
    brand: 'Porsche', name: '911 Dakar', category: 'Rally', classScore: 888,
    bodyStyle: 'rally', finish: 'metallic', livery: 'two_tone', rimStyle: 'rally5', wingStyle: 'ducktail',
    colorHex: 0xf8fafc, accentHex: 0x1e3a8a, caliperHex: 0xef4444, hp: 473, weightKg: 1605, topSpeedKmh: 274, accel: 8.8, handling: 9.3,
  },
  {
    brand: 'Lamborghini', name: 'Huracán Sterrato', category: 'Rally', classScore: 912,
    bodyStyle: 'rally', finish: 'matte', livery: 'side_accent', rimStyle: 'rally5', wingStyle: 'ducktail',
    colorHex: 0x3f6212, accentHex: 0xf97316, caliperHex: 0xf97316, hp: 602, weightKg: 1470, topSpeedKmh: 282, accel: 9.1, handling: 9.4,
  },
  {
    brand: 'Ford', name: 'RS200 Evolution', category: 'Rally', classScore: 882,
    bodyStyle: 'rally', finish: 'gloss', livery: 'dual_stripe', rimStyle: 'rally5', wingStyle: 'rally_wing',
    colorHex: 0xf8fafc, accentHex: 0x2563eb, caliperHex: 0xef4444, hp: 600, weightKg: 1050, topSpeedKmh: 272, accel: 9.3, handling: 9.2,
  },
  {
    brand: 'Toyota', name: 'GR Yaris Rally1', category: 'Rally', classScore: 868,
    bodyStyle: 'rally', finish: 'gloss', livery: 'two_tone', rimStyle: 'rally5', wingStyle: 'rally_wing',
    colorHex: 0x111827, accentHex: 0xdc2626, caliperHex: 0xdc2626, hp: 500, weightKg: 1260, topSpeedKmh: 262, accel: 8.9, handling: 9.6,
  },
  {
    brand: 'Subaru', name: 'WRX STI Rallycross', category: 'Rally', classScore: 874,
    bodyStyle: 'rally', finish: 'gloss', livery: 'side_accent', rimStyle: 'rally5', wingStyle: 'rally_wing',
    colorHex: 0x1d4ed8, accentHex: 0xfacc15, caliperHex: 0xa3e635, hp: 600, weightKg: 1300, topSpeedKmh: 266, accel: 9.2, handling: 9.4,
  },
  {
    brand: 'Ford', name: 'Focus RS RX', category: 'Rally', classScore: 870,
    bodyStyle: 'rally', finish: 'matte', livery: 'side_accent', rimStyle: 'rally5', wingStyle: 'rally_wing',
    colorHex: 0x0f172a, accentHex: 0x06b6d4, caliperHex: 0x06b6d4, hp: 600, weightKg: 1300, topSpeedKmh: 264, accel: 9.2, handling: 9.3,
  },
  {
    brand: 'Lancia', name: 'Stratos HF Group 4', category: 'Rally', classScore: 822,
    bodyStyle: 'rally', finish: 'gloss', livery: 'two_tone', rimStyle: 'rally5', wingStyle: 'ducktail',
    colorHex: 0xf8fafc, accentHex: 0x16a34a, caliperHex: 0xef4444, hp: 280, weightKg: 980, topSpeedKmh: 248, accel: 8.2, handling: 9.4,
  },
  {
    brand: 'Porsche', name: '959 Dakar', category: 'Rally', classScore: 880,
    bodyStyle: 'rally', finish: 'gloss', livery: 'two_tone', rimStyle: 'rally5', wingStyle: 'ducktail',
    colorHex: 0xf8fafc, accentHex: 0x1d4ed8, caliperHex: 0xfacc15, hp: 444, weightKg: 1450, topSpeedKmh: 285, accel: 8.7, handling: 9.1,
  },
  {
    brand: 'Mitsubishi', name: 'Evo VI Tommi Mäkinen', category: 'Rally', classScore: 840,
    bodyStyle: 'rally', finish: 'gloss', livery: 'side_accent', rimStyle: 'rally5', wingStyle: 'rally_wing',
    colorHex: 0xdc2626, accentHex: 0xf8fafc, caliperHex: 0xf8fafc, hp: 280, weightKg: 1360, topSpeedKmh: 260, accel: 8.4, handling: 9.3,
  },
  {
    brand: 'Peugeot', name: '205 Turbo 16', category: 'Rally', classScore: 856,
    bodyStyle: 'rally', finish: 'gloss', livery: 'dual_stripe', rimStyle: 'rally5', wingStyle: 'rally_wing',
    colorHex: 0xf8fafc, accentHex: 0x2563eb, caliperHex: 0xef4444, hp: 450, weightKg: 940, topSpeedKmh: 256, accel: 8.8, handling: 9.4,
  },
  {
    brand: 'Ford', name: 'Puma Hybrid Rally1', category: 'Rally', classScore: 866,
    bodyStyle: 'rally', finish: 'metallic', livery: 'side_accent', rimStyle: 'rally5', wingStyle: 'rally_wing',
    colorHex: 0x6d28d9, accentHex: 0x38bdf8, caliperHex: 0xf97316, hp: 500, weightKg: 1260, topSpeedKmh: 260, accel: 8.9, handling: 9.5,
  },
  {
    brand: 'Alpine', name: 'A110 Rallye R-GT', category: 'Rally', classScore: 828,
    bodyStyle: 'rally', finish: 'metallic', livery: 'center_stripe', rimStyle: 'rally5', wingStyle: 'ducktail',
    colorHex: 0x0284c7, accentHex: 0xf8fafc, caliperHex: 0xf97316, hp: 330, weightKg: 1080, topSpeedKmh: 262, accel: 8.3, handling: 9.5,
  },

  // ================= LUXURY GT (17) =================
  {
    brand: 'Audi', name: 'RS7 Sportback Perf', category: 'Luxury GT', classScore: 882,
    bodyStyle: 'coupe', finish: 'metallic', livery: 'none', rimStyle: 'split5', wingStyle: 'ducktail',
    colorHex: 0x1e293b, accentHex: 0x0f172a, caliperHex: 0xdc2626, hp: 621, weightKg: 2065, topSpeedKmh: 305, accel: 8.9, handling: 8.7,
  },
  {
    brand: 'Audi', name: 'RS6 Avant GT', category: 'Luxury GT', classScore: 888,
    bodyStyle: 'coupe', finish: 'gloss', livery: 'side_accent', rimStyle: 'mesh', wingStyle: 'gt',
    colorHex: 0xf8fafc, accentHex: 0xdc2626, caliperHex: 0xdc2626, hp: 621, weightKg: 2075, topSpeedKmh: 305, accel: 9.0, handling: 8.8,
  },
  {
    brand: 'Audi', name: 'RS5 Competition', category: 'Luxury GT', classScore: 846,
    bodyStyle: 'coupe', finish: 'pearl', livery: 'none', rimStyle: 'split5', wingStyle: 'ducktail',
    colorHex: 0x991b1b, accentHex: 0x0f172a, caliperHex: 0xdc2626, hp: 444, weightKg: 1710, topSpeedKmh: 290, accel: 8.6, handling: 8.9,
  },
  {
    brand: 'Aston Martin', name: 'DB12 Volante', category: 'Luxury GT', classScore: 878,
    bodyStyle: 'coupe', finish: 'metallic', livery: 'none', rimStyle: 'split5', wingStyle: 'none',
    colorHex: 0x064e3b, accentHex: 0x0f172a, caliperHex: 0xfbbf24, hp: 671, weightKg: 1790, topSpeedKmh: 325, accel: 8.7, handling: 8.8,
  },
  {
    brand: 'Bentley', name: 'Continental GT Speed', category: 'Luxury GT', classScore: 874,
    bodyStyle: 'coupe', finish: 'metallic', livery: 'none', rimStyle: 'mesh', wingStyle: 'ducktail',
    colorHex: 0x1e293b, accentHex: 0xd97706, caliperHex: 0xdc2626, hp: 771, weightKg: 2160, topSpeedKmh: 335, accel: 8.8, handling: 8.3,
  },
  {
    brand: 'Ferrari', name: '812 Competizione', category: 'Luxury GT', classScore: 942,
    bodyStyle: 'gt', finish: 'metallic', livery: 'center_stripe', rimStyle: 'split5', wingStyle: 'ducktail',
    colorHex: 0x64748b, accentHex: 0xfacc15, caliperHex: 0xfacc15, hp: 819, weightKg: 1487, topSpeedKmh: 340, accel: 9.3, handling: 9.3,
  },
  {
    brand: 'Ferrari', name: 'Roma Spider', category: 'Luxury GT', classScore: 870,
    bodyStyle: 'coupe', finish: 'metallic', livery: 'none', rimStyle: 'split5', wingStyle: 'none',
    colorHex: 0x7f1d1d, accentHex: 0x0f172a, caliperHex: 0xfacc15, hp: 612, weightKg: 1556, topSpeedKmh: 320, accel: 8.7, handling: 8.9,
  },
  {
    brand: 'Porsche', name: 'Taycan Turbo GT', category: 'Luxury GT', classScore: 930,
    bodyStyle: 'coupe', finish: 'metallic', livery: 'side_accent', rimStyle: 'aero', wingStyle: 'gt',
    colorHex: 0x7c3aed, accentHex: 0x0f172a, caliperHex: 0xfacc15, hp: 1019, weightKg: 2220, topSpeedKmh: 305, accel: 9.7, handling: 8.7,
  },
  {
    brand: 'BMW', name: 'M8 Competition Coupe', category: 'Luxury GT', classScore: 868,
    bodyStyle: 'coupe', finish: 'matte', livery: 'none', rimStyle: 'mesh', wingStyle: 'ducktail',
    colorHex: 0x111827, accentHex: 0xdc2626, caliperHex: 0xdc2626, hp: 617, weightKg: 1885, topSpeedKmh: 305, accel: 8.9, handling: 8.5,
  },
  {
    brand: 'Audi', name: 'RS e-tron GT Perf', category: 'Luxury GT', classScore: 896,
    bodyStyle: 'coupe', finish: 'pearl', livery: 'none', rimStyle: 'aero', wingStyle: 'ducktail',
    colorHex: 0x334155, accentHex: 0x0f172a, caliperHex: 0xef4444, hp: 912, weightKg: 2320, topSpeedKmh: 295, accel: 9.5, handling: 8.5,
  },
  {
    brand: 'Lexus', name: 'LC 500 Bespoke', category: 'Luxury GT', classScore: 822,
    bodyStyle: 'coupe', finish: 'pearl', livery: 'none', rimStyle: 'split5', wingStyle: 'ducktail',
    colorHex: 0x991b1b, accentHex: 0x0f172a, caliperHex: 0x111827, hp: 471, weightKg: 1935, topSpeedKmh: 274, accel: 8.0, handling: 8.5,
  },
  {
    brand: 'Maserati', name: 'GranTurismo Trofeo', category: 'Luxury GT', classScore: 860,
    bodyStyle: 'coupe', finish: 'metallic', livery: 'none', rimStyle: 'mesh', wingStyle: 'none',
    colorHex: 0x1e40af, accentHex: 0x0f172a, caliperHex: 0xdc2626, hp: 542, weightKg: 1795, topSpeedKmh: 320, accel: 8.6, handling: 8.7,
  },
  {
    brand: 'Mercedes-AMG', name: 'SL 63 Motorsport', category: 'Luxury GT', classScore: 866,
    bodyStyle: 'coupe', finish: 'metallic', livery: 'two_tone', rimStyle: 'mesh', wingStyle: 'ducktail',
    colorHex: 0xcbd5e1, accentHex: 0x06b6d4, caliperHex: 0xfacc15, hp: 577, weightKg: 1950, topSpeedKmh: 315, accel: 8.7, handling: 8.6,
  },
  {
    brand: 'Porsche', name: 'Panamera Turbo E-Hybrid', category: 'Luxury GT', classScore: 872,
    bodyStyle: 'coupe', finish: 'metallic', livery: 'none', rimStyle: 'split5', wingStyle: 'ducktail',
    colorHex: 0x78350f, accentHex: 0x0f172a, caliperHex: 0x84cc16, hp: 670, weightKg: 2360, topSpeedKmh: 315, accel: 8.9, handling: 8.4,
  },
  {
    brand: 'Aston Martin', name: 'DBS 770 Ultimate', category: 'Luxury GT', classScore: 904,
    bodyStyle: 'gt', finish: 'metallic', livery: 'side_accent', rimStyle: 'mesh', wingStyle: 'ducktail',
    colorHex: 0x0f172a, accentHex: 0xf59e0b, caliperHex: 0xf59e0b, hp: 759, weightKg: 1845, topSpeedKmh: 340, accel: 9.0, handling: 8.8,
  },
  {
    brand: 'Lotus', name: 'Emira V6 First Ed', category: 'Luxury GT', classScore: 844,
    bodyStyle: 'super', finish: 'metallic', livery: 'none', rimStyle: 'split5', wingStyle: 'none',
    colorHex: 0x0284c7, accentHex: 0x0f172a, caliperHex: 0xfacc15, hp: 400, weightKg: 1405, topSpeedKmh: 290, accel: 8.3, handling: 9.4,
  },
  {
    brand: 'Polestar', name: 'Polestar 1 Carbon', category: 'Luxury GT', classScore: 840,
    bodyStyle: 'coupe', finish: 'matte', livery: 'none', rimStyle: 'split5', wingStyle: 'none',
    colorHex: 0x334155, accentHex: 0xfacc15, caliperHex: 0xfacc15, hp: 619, weightKg: 2350, topSpeedKmh: 265, accel: 8.4, handling: 8.3,
  },

  // ================= ELECTRIC (6) =================
  {
    brand: 'Tesla', name: 'Model S Plaid Track', category: 'Electric', classScore: 928,
    bodyStyle: 'coupe', finish: 'pearl', livery: 'side_accent', rimStyle: 'aero', wingStyle: 'ducktail',
    colorHex: 0xdc2626, accentHex: 0x0f172a, caliperHex: 0xdc2626, hp: 1020, weightKg: 2162, topSpeedKmh: 322, accel: 9.8, handling: 8.6,
  },
  {
    brand: 'Lucid', name: 'Air Sapphire', category: 'Electric', classScore: 942,
    bodyStyle: 'coupe', finish: 'metallic', livery: 'two_tone', rimStyle: 'aero', wingStyle: 'ducktail',
    colorHex: 0x1e40af, accentHex: 0x0f172a, caliperHex: 0x38bdf8, hp: 1234, weightKg: 2420, topSpeedKmh: 330, accel: 9.9, handling: 8.8,
  },
  {
    brand: 'Porsche', name: 'Mission X Hyper EV', category: 'Electric', classScore: 992,
    bodyStyle: 'hyper', finish: 'metallic', livery: 'center_stripe', rimStyle: 'aero', wingStyle: 'swan',
    colorHex: 0x78350f, accentHex: 0xf59e0b, caliperHex: 0x84cc16, hp: 1500, weightKg: 1580, topSpeedKmh: 372, accel: 10.0, handling: 9.7,
  },
  {
    brand: 'Hyundai', name: 'Ioniq 5 N Drift Spec', category: 'Electric', classScore: 862,
    bodyStyle: 'rally', finish: 'matte', livery: 'side_accent', rimStyle: 'aero', wingStyle: 'rally_wing',
    colorHex: 0x38bdf8, accentHex: 0xef4444, caliperHex: 0xef4444, hp: 641, weightKg: 2180, topSpeedKmh: 260, accel: 8.9, handling: 9.0,
  },
  {
    brand: 'Kia', name: 'EV6 GT Horizon', category: 'Electric', classScore: 848,
    bodyStyle: 'coupe', finish: 'pearl', livery: 'none', rimStyle: 'split5', wingStyle: 'ducktail',
    colorHex: 0x475569, accentHex: 0x84cc16, caliperHex: 0x84cc16, hp: 576, weightKg: 2120, topSpeedKmh: 260, accel: 8.8, handling: 8.6,
  },
  {
    brand: 'Xiaomi', name: 'SU7 Ultra Prototype', category: 'Electric', classScore: 958,
    bodyStyle: 'coupe', finish: 'gloss', livery: 'center_stripe', rimStyle: 'aero', wingStyle: 'gt',
    colorHex: 0xfacc15, accentHex: 0x0f172a, caliperHex: 0xfacc15, hp: 1548, weightKg: 1900, topSpeedKmh: 350, accel: 9.9, handling: 9.2,
  },

  // ================= SUV & 4x4 (6) =================
  {
    brand: 'Lamborghini', name: 'Urus Performante', category: 'SUV & 4x4', classScore: 874,
    bodyStyle: 'suv', finish: 'matte', livery: 'two_tone', rimStyle: 'split5', wingStyle: 'ducktail',
    colorHex: 0xf97316, accentHex: 0x0f172a, caliperHex: 0xf97316, hp: 657, weightKg: 2150, topSpeedKmh: 306, accel: 8.9, handling: 8.6,
  },
  {
    brand: 'Mercedes-AMG', name: 'G63 4x4 Squared', category: 'SUV & 4x4', classScore: 812,
    bodyStyle: 'suv', finish: 'matte', livery: 'side_accent', rimStyle: 'rally5', wingStyle: 'none',
    colorHex: 0x064e3b, accentHex: 0x0f172a, caliperHex: 0xdc2626, hp: 577, weightKg: 2650, topSpeedKmh: 235, accel: 8.2, handling: 7.9,
  },
  {
    brand: 'Ford', name: 'Bronco Raptor Baja', category: 'SUV & 4x4', classScore: 824,
    bodyStyle: 'suv', finish: 'gloss', livery: 'side_accent', rimStyle: 'rally5', wingStyle: 'none',
    colorHex: 0xea580c, accentHex: 0x0f172a, caliperHex: 0xef4444, hp: 418, weightKg: 2600, topSpeedKmh: 225, accel: 8.0, handling: 8.5,
  },
  {
    brand: 'Porsche', name: 'Cayenne Turbo GT', category: 'SUV & 4x4', classScore: 882,
    bodyStyle: 'suv', finish: 'metallic', livery: 'none', rimStyle: 'split5', wingStyle: 'gt',
    colorHex: 0x334155, accentHex: 0x0f172a, caliperHex: 0xfacc15, hp: 650, weightKg: 2245, topSpeedKmh: 305, accel: 9.0, handling: 8.7,
  },
  {
    brand: 'Rivian', name: 'R1T Quad-Motor', category: 'SUV & 4x4', classScore: 856,
    bodyStyle: 'suv', finish: 'metallic', livery: 'none', rimStyle: 'rally5', wingStyle: 'none',
    colorHex: 0x0284c7, accentHex: 0x0f172a, caliperHex: 0xfacc15, hp: 1025, weightKg: 3100, topSpeedKmh: 240, accel: 9.3, handling: 8.2,
  },
  {
    brand: 'Range Rover', name: 'Sport SV Edition', category: 'SUV & 4x4', classScore: 846,
    bodyStyle: 'suv', finish: 'metallic', livery: 'two_tone', rimStyle: 'mesh', wingStyle: 'none',
    colorHex: 0x0f172a, accentHex: 0x94a3b8, caliperHex: 0xfacc15, hp: 626, weightKg: 2485, topSpeedKmh: 290, accel: 8.6, handling: 8.4,
  },

  // ================= CLASSICS (6) =================
  {
    brand: 'Ferrari', name: '250 GTO 1962', category: 'Classics', classScore: 838,
    bodyStyle: 'classic', finish: 'gloss', livery: 'racing_number', rimStyle: 'mesh', wingStyle: 'none',
    colorHex: 0xb91c1c, accentHex: 0xf8fafc, caliperHex: 0x94a3b8, hp: 300, weightKg: 880, topSpeedKmh: 280, accel: 8.0, handling: 8.9,
  },
  {
    brand: 'Porsche', name: '911 Carrera RS 2.7', category: 'Classics', classScore: 798,
    bodyStyle: 'classic', finish: 'gloss', livery: 'side_accent', rimStyle: 'split5', wingStyle: 'ducktail',
    colorHex: 0xf8fafc, accentHex: 0xdc2626, caliperHex: 0x111827, hp: 210, weightKg: 975, topSpeedKmh: 245, accel: 7.7, handling: 9.1,
  },
  {
    brand: 'Lamborghini', name: 'Miura P400 SV', category: 'Classics', classScore: 822,
    bodyStyle: 'classic', finish: 'metallic', livery: 'two_tone', rimStyle: 'mesh', wingStyle: 'none',
    colorHex: 0xf59e0b, accentHex: 0xd97706, caliperHex: 0x111827, hp: 385, weightKg: 1292, topSpeedKmh: 290, accel: 8.1, handling: 8.5,
  },
  {
    brand: 'Shelby', name: 'Cobra 427 S/C', category: 'Classics', classScore: 836,
    bodyStyle: 'classic', finish: 'gloss', livery: 'dual_stripe', rimStyle: 'mesh', wingStyle: 'none',
    colorHex: 0x1d4ed8, accentHex: 0xf8fafc, caliperHex: 0xef4444, hp: 485, weightKg: 1068, topSpeedKmh: 268, accel: 8.6, handling: 8.1,
  },
  {
    brand: 'Mercedes-Benz', name: '300 SL Gullwing', category: 'Classics', classScore: 772,
    bodyStyle: 'classic', finish: 'metallic', livery: 'racing_number', rimStyle: 'mesh', wingStyle: 'none',
    colorHex: 0xcbd5e1, accentHex: 0xdc2626, caliperHex: 0x111827, hp: 215, weightKg: 1295, topSpeedKmh: 260, accel: 7.4, handling: 8.2,
  },
  {
    brand: 'Nissan', name: 'Fairlady 240Z Safari', category: 'Classics', classScore: 784,
    bodyStyle: 'classic', finish: 'gloss', livery: 'two_tone', rimStyle: 'rally5', wingStyle: 'ducktail',
    colorHex: 0xdc2626, accentHex: 0x0f172a, caliperHex: 0x111827, hp: 230, weightKg: 1080, topSpeedKmh: 240, accel: 7.6, handling: 8.7,
  },
];

function hexToCss(hex: number): string {
  return `#${hex.toString(16).padStart(6, '0')}`;
}

export const CAR_CATALOG: CarSpec[] = SEEDS.map((s, idx) => {
  const id = `${s.brand}-${s.name}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') + `-${idx + 1}`;

  const maxSpeed = 58 + ((s.topSpeedKmh - 220) / 200) * 36;
  const weightFactor = THREE_CLAMP(1550 / Math.max(880, s.weightKg), 0.86, 1.12);
  const acceleration = (24 + (s.accel - 7) * 5.2) * (0.94 + (weightFactor - 1) * 0.35);
  const handling = 1.9 + (s.handling - 7) * 0.28;
  const isElectric =
    s.category === 'Electric' ||
    s.brand === 'Rimac' ||
    s.brand === 'Pininfarina' ||
    s.brand === 'Lotus' && s.name.includes('Evija') ||
    s.name.includes('Taycan') ||
    s.name.includes('e-tron') ||
    s.name.includes('R1T');

  const drivetrain: 'AWD' | 'RWD' | 'FWD' =
    s.category === 'Rally' ||
    s.category === 'SUV & 4x4' ||
    s.category === 'Electric' ||
    s.brand === 'Audi' ||
    s.brand === 'Bugatti' ||
    s.name.includes('GT-R') ||
    s.name.includes('Turbo S') ||
    s.name.includes('Revuelto') ||
    s.name.includes('SF90')
      ? 'AWD'
      : s.name.includes('Civic Type R')
        ? 'FWD'
        : 'RWD';

  const driftGrip =
    s.category === 'Rally' || s.category === 'SUV & 4x4'
      ? 0.85
      : s.category === 'Muscle' || s.category === 'Classics'
        ? 0.86
        : 0.91;
  const zeroToHundred = Number((4.4 - (s.accel - 7.0) * 0.82).toFixed(1));
  const brakingPower = 48 + (s.handling - 7) * 4.5;

  return {
    id,
    name: `${s.brand} ${s.name}`,
    brand: s.brand,
    category: s.category,
    classLabel: `${s.classScore >= 960 ? 'X' : s.classScore >= 900 ? 'S2' : s.classScore >= 820 ? 'S1' : 'A'} · ${s.classScore}`,
    bodyStyle: s.bodyStyle,
    drivetrain,
    isElectric,
    finish: s.finish,
    livery: s.livery,
    rimStyle: s.rimStyle,
    wingStyle: s.wingStyle,
    colorHex: s.colorHex,
    accentHex: s.accentHex,
    caliperHex: s.caliperHex,
    cssColor: hexToCss(s.colorHex),
    hp: s.hp,
    weightKg: s.weightKg,
    zeroToHundred: Math.max(1.7, zeroToHundred),
    topSpeedKmh: s.topSpeedKmh,
    accelRating: s.accel,
    speedRating: Number((6.2 + ((s.topSpeedKmh - 220) / 195) * 3.8).toFixed(1)),
    handlingRating: s.handling,
    maxSpeed,
    acceleration,
    handling,
    brakingPower,
    driftGrip,
  };
});

function THREE_CLAMP(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export const CAR_CATEGORIES: ('All' | CarCategory)[] = [
  'All',
  'Hypercars',
  'Supercars',
  'GT & Track',
  'JDM & Tuner',
  'Muscle',
  'Rally',
  'Luxury GT',
  'Electric',
  'SUV & 4x4',
  'Classics',
];

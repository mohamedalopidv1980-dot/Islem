import React, { useMemo, useRef, useState } from 'react';
import {
  Check,
  Download,
  Eye,
  Lock,
  Paintbrush,
  RotateCcw,
  Search,
  Shuffle,
  Star,
  Upload,
  Wrench,
  X,
} from 'lucide-react';
import { CAR_CATALOG, CAR_CATEGORIES } from '../game/carsCatalog';
import { hasCustomGlbBuffer } from '../game/gltfCarLoader';
import {
  CALIPER_PALETTE,
  LIVERY_OPTIONS,
  PAINT_PALETTE,
  RIM_COLOR_PALETTE,
  TIRE_COMPOUND_OPTIONS,
  applyCustomization,
  getCarPrice,
  getDefaultCustomization,
} from '../game/progression';
import {
  AppLanguage,
  CarCategory,
  CarCustomization,
  CarSpec,
  PaintFinish,
  RimStyle,
} from '../game/types';

type GarageTab = 'cars' | 'paint' | 'tuning';
type UpgradeField = 'engineLevel' | 'turboLevel' | 'tiresLevel' | 'brakesLevel' | 'gearboxLevel';

interface GarageModalProps {
  credits: number;
  selectedCarId: string;
  unlockedCarIds: string[];
  favoriteCarIds: string[];
  customizations: Record<string, CarCustomization>;
  language: AppLanguage;
  interiorView: boolean;
  onToggleInteriorView: () => void;
  onSelectCar: (id: string) => void;
  onUnlockCar: (id: string, price: number) => void;
  onToggleFavorite: (id: string) => void;
  onUpdateCustomization: (carId: string, next: CarCustomization) => void;
  onBuyUpgrade: (carId: string, field: UpgradeField, cost: number) => void;
  onImportGlb: (carId: string, buffer: ArrayBuffer) => Promise<void>;
  onClearGlb: (carId: string) => void;
  onExportGlb: () => Promise<void>;
  onClose: () => void;
}

const FINISH_OPTIONS: { id: PaintFinish; label: string; labelAr: string }[] = [
  { id: 'gloss', label: 'Gloss', labelAr: 'لامع' },
  { id: 'metallic', label: 'Metallic', labelAr: 'معدني' },
  { id: 'matte', label: 'Matte', labelAr: 'مطفي' },
  { id: 'pearl', label: 'Pearl', labelAr: 'لؤلؤي' },
];

const RIM_OPTIONS: { id: RimStyle; label: string; labelAr: string }[] = [
  { id: 'split5', label: 'Split 5-Spoke', labelAr: 'خماسي مزدوج' },
  { id: 'mesh', label: 'Racing Mesh', labelAr: 'شبكي رياضي' },
  { id: 'aero', label: 'Carbon Aero', labelAr: 'أيرو كربون' },
  { id: 'rally5', label: 'Rally Forged', labelAr: 'رالي مقوى' },
];

export const GarageModal: React.FC<GarageModalProps> = ({
  credits,
  selectedCarId,
  unlockedCarIds,
  favoriteCarIds,
  customizations,
  language,
  interiorView,
  onToggleInteriorView,
  onSelectCar,
  onUnlockCar,
  onToggleFavorite,
  onUpdateCustomization,
  onBuyUpgrade,
  onImportGlb,
  onClearGlb,
  onExportGlb,
  onClose,
}) => {
  const isAr = language === 'ar';
  const [tab, setTab] = useState<GarageTab>('cars');
  const [activeCategory, setActiveCategory] = useState<'All' | 'Favorites' | CarCategory>('All');
  const [query, setQuery] = useState('');
  const [glbStatus, setGlbStatus] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const baseCar = CAR_CATALOG.find((c) => c.id === selectedCarId) || CAR_CATALOG[0];
  const custom = customizations[baseCar.id] ?? getDefaultCustomization();
  const activeCar: CarSpec = applyCustomization(baseCar, custom);
  const hasCustomGlb = hasCustomGlbBuffer(baseCar.id);

  const filteredCars = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CAR_CATALOG.filter((car) => {
      if (activeCategory === 'Favorites') {
        if (!favoriteCarIds.includes(car.id)) return false;
      } else if (activeCategory !== 'All' && car.category !== activeCategory) {
        return false;
      }
      if (!q) return true;
      return (
        car.name.toLowerCase().includes(q) ||
        car.brand.toLowerCase().includes(q) ||
        car.category.toLowerCase().includes(q) ||
        car.drivetrain.toLowerCase().includes(q)
      );
    });
  }, [activeCategory, favoriteCarIds, query]);

  const handleRandomUnlocked = () => {
    const pool = CAR_CATALOG.filter((c) => unlockedCarIds.includes(c.id));
    if (pool.length === 0) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    onSelectCar(pick.id);
  };

  const handleGlbFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const buf = await file.arrayBuffer();
      await onImportGlb(baseCar.id, buf);
      setGlbStatus(isAr ? `تم تحميل ${file.name}` : `Loaded ${file.name}`);
    } catch {
      setGlbStatus(isAr ? 'تعذر قراءة ملف GLB/GLTF' : 'Invalid GLB/GLTF file');
    }
  };

  const getUpgradeCost = (lvl: number) => 4500 * lvl;
  const rideHeight = custom.rideHeight ?? 0;

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="pointer-events-auto w-full max-w-[1060px] mx-auto bg-[#0a0d14]/95 border border-red-500/30 rounded-2xl p-3.5 sm:p-4 shadow-2xl flex flex-col max-h-[58vh]"
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".glb,.gltf"
        onChange={handleGlbFileChange}
        className="hidden"
      />
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-white/10">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs font-display font-semibold text-red-400">
            <span>{isAr ? 'المرآب ثلاثي الأبعاد والتعديل' : 'FORZA 3D WORKSHOP & TUNING'}</span>
            <span className="text-slate-500">·</span>
            <span className="text-emerald-400 tabular-nums">{credits.toLocaleString()} CR</span>
            <span className="text-slate-500 hidden sm:inline">·</span>
            <span className="text-[11px] text-slate-400 font-normal hidden sm:inline">
              {isAr ? 'اسحب لتدوير السيارة 360° · عجلة الفأرة للتقريب' : 'Drag 3D stage to rotate 360° · Scroll to zoom'}
            </span>
            {glbStatus && <span className="text-[11px] text-cyan-300 font-bold">{glbStatus}</span>}
          </div>
          <div className="font-display font-bold text-sm sm:text-base text-white truncate">
            {activeCar.name}{' '}
            <span className="text-xs font-normal text-slate-400 tabular-nums">
              ({activeCar.hp} HP · {activeCar.drivetrain}{activeCar.isElectric ? ' EV' : ''} · {activeCar.weightKg}kg · {activeCar.topSpeedKmh} km/h)
            </span>
          </div>
        </div>

        {/* Sub-Tabs & GLB Actions */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleInteriorView}
            title={isAr ? 'تبديل كاميرا المقصورة الداخلية / الخارجية' : 'Toggle Cockpit Interior / Exterior View'}
            className={`min-h-[36px] px-2.5 rounded-xl border text-[11px] font-display font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
              interiorView
                ? 'bg-red-600 border-red-500 text-white'
                : 'bg-[#141a28] hover:bg-[#1e2639] border-white/15 text-slate-200'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{interiorView ? (isAr ? 'خارجي' : 'Exterior') : (isAr ? 'المقصورة' : 'Interior')}</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title={isAr ? 'استيراد مجسم GLB/GLTF للسيارة' : 'Import custom .GLB / .GLTF car model'}
            className="min-h-[36px] px-2.5 rounded-xl bg-[#141a28] hover:bg-[#1e2639] border border-white/15 text-slate-200 text-[11px] font-display font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5 text-red-400" />
            <span className="hidden md:inline">{isAr ? 'استيراد GLB' : 'Import GLB'}</span>
          </button>

          <button
            type="button"
            onClick={() => void onExportGlb()}
            title={isAr ? 'تصدير السيارة بصيغة GLB' : 'Export current 3D car as .GLB'}
            className="min-h-[36px] px-2.5 rounded-xl bg-[#141a28] hover:bg-[#1e2639] border border-white/15 text-slate-200 text-[11px] font-display font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 text-white" />
            <span className="hidden md:inline">{isAr ? 'تصدير GLB' : 'Export GLB'}</span>
          </button>

          {hasCustomGlb && (
            <button
              type="button"
              onClick={() => {
                onClearGlb(baseCar.id);
                setGlbStatus(null);
              }}
              title={isAr ? 'العودة للمجسم الأصلي' : 'Restore built-in 3D model'}
              className="min-h-[36px] px-2.5 rounded-xl bg-red-600/20 border border-red-400/50 text-red-200 text-[11px] font-display font-bold flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{isAr ? 'أصلي' : 'Reset 3D'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setTab('cars')}
            className={`min-h-[36px] px-3 rounded-xl text-xs font-display font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'cars' ? 'bg-red-600 text-white' : 'bg-[#121826] text-slate-300 border border-white/10 hover:text-white'
            }`}
          >
            <span>{isAr ? `المعرض (${CAR_CATALOG.length})` : `Autoshow (${CAR_CATALOG.length})`}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('paint')}
            className={`min-h-[36px] px-3 rounded-xl text-xs font-display font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'paint' ? 'bg-red-600 text-white' : 'bg-[#121826] text-slate-300 border border-white/10 hover:text-white'
            }`}
          >
            <Paintbrush className="w-3.5 h-3.5" />
            <span>{isAr ? 'الطلاء والجنوط' : 'Paint & Rims'}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('tuning')}
            className={`min-h-[36px] px-3 rounded-xl text-xs font-display font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'tuning' ? 'bg-red-600 text-white' : 'bg-[#121826] text-slate-300 border border-white/10 hover:text-white'
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>{isAr ? 'المحرك والتعليق' : 'Engine & Stance'}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close garage"
            className="min-w-[36px] min-h-[36px] px-2.5 rounded-xl bg-[#161e2e] hover:bg-[#1e283d] border border-white/12 text-slate-200 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* TAB 1: AUTOSHOW */}
      {tab === 'cars' && (
        <div className="flex flex-col min-h-0 flex-1 pt-2.5">
          <div className="flex flex-wrap items-center gap-2 pb-2">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={isAr ? 'ابحث في 130 سيارة (Ferrari, Porsche, EV, 4x4...)' : `Search ${CAR_CATALOG.length} cars (Audi, Porsche, EV, 4x4...)`}
                className="w-full h-9 pl-9 pr-3 rounded-xl bg-[#111623] border border-white/12 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-red-500"
              />
            </div>
            <button
              type="button"
              onClick={handleRandomUnlocked}
              title={isAr ? 'سيارة عشوائية' : 'Random unlocked car'}
              className="min-w-[38px] h-9 px-3 rounded-xl bg-[#151b29] hover:bg-[#1e2639] border border-white/12 text-red-400 text-xs font-display font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isAr ? 'عشوائي' : 'Random'}</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveCategory('Favorites')}
              className={`min-h-[32px] px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 flex items-center gap-1 transition-colors cursor-pointer ${
                activeCategory === 'Favorites'
                  ? 'bg-red-600 text-white font-bold'
                  : 'bg-[#121724] text-red-300 hover:text-white border border-white/10'
              }`}
            >
              <Star className="w-3 h-3 fill-current" />
              <span>{isAr ? 'المفضلة' : `Favorites (${favoriteCarIds.length})`}</span>
            </button>

            {CAR_CATEGORIES.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`min-h-[32px] px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-white text-slate-950'
                      : 'bg-[#121724] text-slate-300 hover:text-white border border-white/10'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 overflow-y-auto pr-1 flex-1">
            {filteredCars.map((car) => {
              const isUnlocked = unlockedCarIds.includes(car.id);
              const isSelected = car.id === activeCar.id;
              const isFav = favoriteCarIds.includes(car.id);
              const price = getCarPrice(car);
              const canAfford = credits >= price;

              return (
                <div
                  key={car.id}
                  onClick={() => {
                    if (isUnlocked) onSelectCar(car.id);
                  }}
                  className={`rounded-xl p-2.5 border transition-colors flex flex-col justify-between ${
                    isSelected
                      ? 'bg-[#1e141c] border-red-500 text-white'
                      : isUnlocked
                        ? 'bg-[#0e131e] border-white/12 text-slate-300 hover:border-white/30 cursor-pointer'
                        : 'bg-[#0b0f18] border-white/8 text-slate-400'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-1.5">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="w-3.5 h-3.5 rounded-sm shrink-0 border border-white/20"
                          style={{ backgroundColor: car.cssColor }}
                        />
                        <span className="text-[10px] font-display font-bold text-slate-400">
                          {car.drivetrain}{car.isElectric ? '·EV' : ''}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] font-display text-red-400 tabular-nums">
                          {car.classLabel}
                        </span>
                        <button
                          type="button"
                          aria-label="Toggle favorite"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleFavorite(car.id);
                          }}
                          className={`p-0.5 cursor-pointer ${isFav ? 'text-red-400' : 'text-slate-600 hover:text-slate-300'}`}
                        >
                          <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-red-400' : ''}`} />
                        </button>
                      </div>
                    </div>
                    <div className="mt-1.5 font-display font-bold text-xs text-white truncate">
                      {car.name}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-400 tabular-nums truncate">
                      {car.hp} HP · {car.topSpeedKmh} km/h
                    </div>
                  </div>

                  <div className="mt-2">
                    {isSelected ? (
                      <div className="text-[11px] font-display font-bold text-red-400 flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" />
                        <span>{isAr ? 'مُختارة' : 'Selected'}</span>
                      </div>
                    ) : isUnlocked ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectCar(car.id);
                        }}
                        className="w-full py-1 rounded-lg bg-[#192133] hover:bg-[#232e47] text-[11px] font-semibold text-white cursor-pointer"
                      >
                        {isAr ? 'قيادة' : 'Drive'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={(e) => {
                          e.stopPropagation();
                          onUnlockCar(car.id, price);
                        }}
                        className={`w-full py-1 px-2 rounded-lg text-[11px] font-display font-bold flex items-center justify-center gap-1 tabular-nums ${
                          canAfford
                            ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 cursor-pointer'
                            : 'bg-[#151a26] text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        <Lock className="w-3 h-3" />
                        <span>{price.toLocaleString()} CR</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: PAINT, LIVERY & WHEELS */}
      {tab === 'paint' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 overflow-y-auto pr-1 flex-1">
          <div className="space-y-3">
            <div>
              <div className="text-xs font-display font-semibold text-slate-300 mb-1.5">
                {isAr ? 'لون الهيكل الخارجي' : 'Exterior Paint Color'}
              </div>
              <div className="grid grid-cols-6 gap-2">
                {PAINT_PALETTE.map((swatch) => {
                  const active = (custom.colorHex ?? baseCar.colorHex) === swatch.hex;
                  return (
                    <button
                      key={swatch.name}
                      type="button"
                      title={swatch.name}
                      onClick={() =>
                        onUpdateCustomization(baseCar.id, { ...custom, colorHex: swatch.hex })
                      }
                      className={`h-8 rounded-lg border-2 transition-transform cursor-pointer ${
                        active ? 'border-amber-400 scale-105' : 'border-white/20 hover:border-white/50'
                      }`}
                      style={{ backgroundColor: swatch.css }}
                    />
                  );
                })}
              </div>
            </div>

            <div>
              <div className="text-xs font-display font-semibold text-slate-300 mb-1.5">
                {isAr ? 'لمعة الطلاء' : 'Paint Finish'}
              </div>
              <div className="grid grid-cols-4 gap-2">
                {FINISH_OPTIONS.map((f) => {
                  const active = (custom.finish ?? baseCar.finish) === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() =>
                        onUpdateCustomization(baseCar.id, { ...custom, finish: f.id })
                      }
                      className={`min-h-[36px] rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-red-600 border-red-400 text-white font-bold'
                          : 'bg-[#121726] border-white/10 text-slate-300 hover:text-white'
                      }`}
                    >
                      {isAr ? f.labelAr : f.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="text-xs font-display font-semibold text-slate-300 mb-1.5">
                {isAr ? 'تصميم الملصقات والسباق' : 'Racing Livery & Decals'}
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {LIVERY_OPTIONS.map((l) => {
                  const active = (custom.livery ?? baseCar.livery) === l.id;
                  return (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() =>
                        onUpdateCustomization(baseCar.id, { ...custom, livery: l.id })
                      }
                      className={`min-h-[34px] px-2 rounded-xl text-[11px] font-semibold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-red-600 border-red-400 text-white font-bold'
                          : 'bg-[#121726] border-white/10 text-slate-300 hover:text-white'
                      }`}
                    >
                      {isAr ? l.labelAr : l.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="text-xs font-display font-semibold text-slate-300 mb-1.5">
                {isAr ? 'لون الملصقات' : 'Livery Accent Color'}
              </div>
              <div className="grid grid-cols-6 gap-2">
                {PAINT_PALETTE.slice(0, 6).map((swatch) => {
                  const active = (custom.accentHex ?? baseCar.accentHex) === swatch.hex;
                  return (
                    <button
                      key={`acc-${swatch.name}`}
                      type="button"
                      title={swatch.name}
                      onClick={() =>
                        onUpdateCustomization(baseCar.id, { ...custom, accentHex: swatch.hex })
                      }
                      className={`h-8 rounded-lg border-2 transition-transform cursor-pointer ${
                        active ? 'border-red-400 scale-105' : 'border-white/20 hover:border-white/50'
                      }`}
                      style={{ backgroundColor: swatch.css }}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <div className="text-xs font-display font-semibold text-slate-300 mb-1.5">
                {isAr ? 'تصميم الجنوط' : 'Wheel Rim Design'}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {RIM_OPTIONS.map((r) => {
                  const active = (custom.rimStyle ?? baseCar.rimStyle) === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() =>
                        onUpdateCustomization(baseCar.id, { ...custom, rimStyle: r.id })
                      }
                      className={`min-h-[36px] px-3 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-red-600 border-red-400 text-white font-bold'
                          : 'bg-[#121726] border-white/10 text-slate-300 hover:text-white'
                      }`}
                    >
                      {isAr ? r.labelAr : r.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="text-xs font-display font-semibold text-slate-300 mb-1.5">
                {isAr ? 'لون الجنوط' : 'Wheel Rim Color'}
              </div>
              <div className="grid grid-cols-6 gap-2">
                {RIM_COLOR_PALETTE.map((rc) => {
                  const active = (custom.rimColorHex ?? 0xe2e8f0) === rc.hex;
                  return (
                    <button
                      key={rc.name}
                      type="button"
                      title={rc.name}
                      onClick={() =>
                        onUpdateCustomization(baseCar.id, { ...custom, rimColorHex: rc.hex })
                      }
                      className={`h-8 rounded-lg border-2 transition-transform cursor-pointer ${
                        active ? 'border-red-400 scale-105' : 'border-white/20 hover:border-white/50'
                      }`}
                      style={{ backgroundColor: rc.css }}
                    />
                  );
                })}
              </div>
            </div>

            <div>
              <div className="text-xs font-display font-semibold text-slate-300 mb-1.5">
                {isAr ? 'لون مكابح العجلات' : 'Brake Caliper Color'}
              </div>
              <div className="grid grid-cols-6 gap-2">
                {CALIPER_PALETTE.map((c) => {
                  const active = (custom.caliperHex ?? baseCar.caliperHex) === c.hex;
                  return (
                    <button
                      key={c.name}
                      type="button"
                      title={c.name}
                      onClick={() =>
                        onUpdateCustomization(baseCar.id, { ...custom, caliperHex: c.hex })
                      }
                      className={`h-8 rounded-lg border-2 transition-transform cursor-pointer ${
                        active ? 'border-red-400 scale-105' : 'border-white/20 hover:border-white/50'
                      }`}
                      style={{ backgroundColor: c.css }}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: PERFORMANCE UPGRADES & SETUP */}
      {tab === 'tuning' && (
        <div className="flex flex-col gap-3 pt-3 overflow-y-auto pr-1 flex-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {(
              [
                {
                  key: 'engineLevel' as UpgradeField,
                  title: isAr ? 'المحرك والكمبيوتر' : 'Engine Block & ECU',
                  desc: isAr ? '+8% قوة حصانية · +7 كم/س سرعة قصوى' : '+8% HP · +7 km/h top speed per stage',
                  level: custom.engineLevel ?? 1,
                },
                {
                  key: 'turboLevel' as UpgradeField,
                  title: isAr ? 'التيربو المزدوج والنيترو' : 'Twin-Turbo & Nitrous',
                  desc: isAr ? '+6% قوة · تسارع أسرع من 0-100' : '+6% HP · faster 0-100 acceleration',
                  level: custom.turboLevel ?? 1,
                },
                {
                  key: 'tiresLevel' as UpgradeField,
                  title: isAr ? 'نظام التعليق والإطارات' : 'Sport Tires & Coilovers',
                  desc: isAr ? '+5.5% تماسك عند المنعطفات' : '+5.5% cornering grip & off-road stability',
                  level: custom.tiresLevel ?? 1,
                },
                {
                  key: 'brakesLevel' as UpgradeField,
                  title: isAr ? 'مكابح سيراميك كربون' : 'Carbon-Ceramic Brakes',
                  desc: isAr ? '+8% قوة كبح وثبات قبل المنعطفات' : '+8% stopping power per stage',
                  level: custom.brakesLevel ?? 1,
                },
                {
                  key: 'gearboxLevel' as UpgradeField,
                  title: isAr ? 'ناقل حركة سباق' : 'Race Transmission',
                  desc: isAr ? '+3.5% تسارع · +3 كم/س سرعة' : '+3.5% accel · +3 km/h top speed',
                  level: custom.gearboxLevel ?? 1,
                },
              ] as const
            ).map((u) => {
              const maxed = u.level >= 5;
              const cost = getUpgradeCost(u.level);
              const affordable = credits >= cost;
              return (
                <div
                  key={u.key}
                  className="bg-[#0f1421] border border-white/12 rounded-xl p-3 flex flex-col justify-between gap-2.5"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-display font-bold text-xs sm:text-sm text-white">
                        {u.title}
                      </span>
                      <span className="text-xs font-display font-bold text-red-400 tabular-nums">
                        Lv {u.level}/5
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400">{u.desc}</p>
                    <div className="mt-2.5 flex gap-1.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <div
                          key={n}
                          className={`h-1.5 flex-1 rounded-full ${
                            n <= u.level ? 'bg-red-500' : 'bg-slate-800'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {maxed ? (
                    <div className="min-h-[36px] rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 font-display font-bold text-xs flex items-center justify-center">
                      {isAr ? 'الحد الأقصى مركب' : 'Max Stage Installed'}
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={!affordable}
                      onClick={() => onBuyUpgrade(baseCar.id, u.key, cost)}
                      className={`min-h-[36px] rounded-xl font-display font-bold text-xs flex items-center justify-center tabular-nums transition-colors ${
                        affordable
                          ? 'bg-red-600 hover:bg-red-500 text-white cursor-pointer'
                          : 'bg-[#171d2c] text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      {isAr ? `ترقية ${u.level + 1} · ${cost.toLocaleString()} CR` : `Upgrade Lv ${u.level + 1} · ${cost.toLocaleString()} CR`}
                    </button>
                  )}
                </div>
              );
            })}

            {/* Tire Compound & Ride Height Setup */}
            <div className="bg-[#0f1421] border border-white/12 rounded-xl p-3 flex flex-col justify-between gap-2.5">
              <div>
                <div className="text-xs font-display font-bold text-white mb-1.5">
                  {isAr ? 'نوع الإطارات والارتفاع' : 'Tire Compound & Stance'}
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {TIRE_COMPOUND_OPTIONS.map((tc) => {
                    const active = (custom.tireCompound ?? activeCar.tireCompound ?? 'sport') === tc.id;
                    return (
                      <button
                        key={tc.id}
                        type="button"
                        onClick={() =>
                          onUpdateCustomization(baseCar.id, { ...custom, tireCompound: tc.id })
                        }
                        className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                          active
                            ? 'bg-red-600 border-red-400 text-white font-bold'
                            : 'bg-[#131928] border-white/10 text-slate-300'
                        }`}
                      >
                        {isAr ? tc.labelAr : tc.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-slate-300 mb-1">
                  <span>{isAr ? 'ارتفاع التعليق' : 'Ride Height'}</span>
                  <span className="font-display font-bold text-red-400 tabular-nums">
                    {rideHeight > 0 ? `+${rideHeight}` : rideHeight}
                  </span>
                </div>
                <input
                  type="range"
                  min={-2}
                  max={2}
                  step={1}
                  value={rideHeight}
                  onChange={(e) =>
                    onUpdateCustomization(baseCar.id, {
                      ...custom,
                      rideHeight: Number(e.target.value),
                    })
                  }
                  className="w-full accent-red-500 cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

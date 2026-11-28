import React, { useState } from 'react';
import {
  Award,
  CarFront,
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  Clock,
  Flag,
  Globe,
  Languages,
  Play,
  Shuffle,
  Sliders,
  Sun,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CAR_CATALOG } from '../game/carsCatalog';
import { getStartLabel, getUiStrings } from '../game/i18n';
import {
  MISSIONS,
  applyCustomization,
  getDefaultCustomization,
  getDriverLevel,
} from '../game/progression';
import {
  AIDifficulty,
  CarCustomization,
  CarSpec,
  PlayerSaveData,
  RaceMode,
  RoomSummary,
  TimePreset,
  WeatherMode,
} from '../game/types';
import { GarageModal } from './GarageModal';
import { MissionsModal } from './MissionsModal';

interface TitleScreenProps {
  saveData: PlayerSaveData;
  mode: RaceMode;
  weather: WeatherMode;
  timePreset: TimePreset;
  muted: boolean;
  onlineConnected: boolean;
  currentRoom: RoomSummary | null;
  onSelectCar: (id: string) => void;
  onUnlockCar: (id: string, price: number) => void;
  onToggleFavorite: (id: string) => void;
  onUpdateCustomization: (carId: string, next: CarCustomization) => void;
  onBuyUpgrade: (
    carId: string,
    field: 'engineLevel' | 'turboLevel' | 'tiresLevel' | 'brakesLevel' | 'gearboxLevel',
    cost: number,
  ) => void;
  onClaimMission: (missionId: string) => void;
  onSelectMode: (mode: RaceMode) => void;
  onSetDifficulty: (diff: AIDifficulty) => void;
  onCycleWeather: () => void;
  onCycleTime: () => void;
  onToggleLanguage: () => void;
  onToggleMute: () => void;
  onOpenEvents: () => void;
  onOpenOnline: () => void;
  onOpenSettings: () => void;
  garageInteriorView: boolean;
  onToggleGarageInteriorView: () => void;
  onGarageOpenChange: (open: boolean) => void;
  onImportGlb: (carId: string, buffer: ArrayBuffer) => Promise<void>;
  onClearGlb: (carId: string) => void;
  onExportGlb: () => Promise<void>;
  onStart: () => void;
}

const QUICK_MODES: { id: RaceMode; en: string; ar: string }[] = [
  { id: 'freeroam', en: 'Free Roam', ar: 'تجوال' },
  { id: 'circuit', en: 'Circuit', ar: 'حلبة' },
  { id: 'sprint', en: 'Sprint', ar: 'شوارع' },
  { id: 'drag', en: 'Drag', ar: 'تسارع' },
];

export const TitleScreen: React.FC<TitleScreenProps> = ({
  saveData,
  mode,
  weather,
  timePreset,
  muted,
  onlineConnected,
  currentRoom,
  onSelectCar,
  onUnlockCar,
  onToggleFavorite,
  onUpdateCustomization,
  onBuyUpgrade,
  onClaimMission,
  onSelectMode,
  onCycleWeather,
  onCycleTime,
  onToggleLanguage,
  onToggleMute,
  onOpenEvents,
  onOpenOnline,
  onOpenSettings,
  garageInteriorView,
  onToggleGarageInteriorView,
  onGarageOpenChange,
  onImportGlb,
  onClearGlb,
  onExportGlb,
  onStart,
}) => {
  const [garageOpen, setGarageOpen] = useState(false);
  const [missionsOpen, setMissionsOpen] = useState(false);

  const lang = saveData.settings.language;
  const isAr = lang === 'ar';
  const t = getUiStrings(lang);

  const baseCar = CAR_CATALOG.find((c) => c.id === saveData.selectedCarId) || CAR_CATALOG[0];
  const custom = saveData.customizations[baseCar.id] ?? getDefaultCustomization();
  const activeCar: CarSpec = applyCustomization(baseCar, custom);
  const { level } = getDriverLevel(saveData.xp);

  const claimableCount = MISSIONS.filter((m) => {
    const st = saveData.missions[m.id];
    return st && !st.claimed && st.progress >= m.target;
  }).length;

  const setGarage = (open: boolean) => {
    setGarageOpen(open);
    onGarageOpenChange(open);
  };

  const handleRandomUnlocked = () => {
    const pool = CAR_CATALOG.filter((c) => saveData.unlockedCarIds.includes(c.id));
    if (pool.length === 0) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    onSelectCar(pick.id);
  };

  const ctaLabel = getStartLabel(mode, lang);

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-20 flex flex-col justify-between p-3.5 sm:p-6 pointer-events-none"
    >
      {/* Top Bar: FORZA HORIZON Emblem + Career Status + Controls */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="pointer-events-auto max-w-lg">
          <svg
            viewBox="0 0 460 88"
            className="w-[235px] sm:w-[345px] h-auto drop-shadow-[0_4px_20px_rgba(0,0,0,0.85)]"
            aria-label="FORZA ULTIMATE 3D"
          >
            <defs>
              <linearGradient id="forzaCrimson" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#DC2626" />
                <stop offset="100%" stopColor="#EF4444" />
              </linearGradient>
            </defs>
            <path d="M6 16 L40 16 L26 44 L0 44 Z" fill="#FFFFFF" />
            <path d="M30 28 L56 28 L45 54 L19 54 Z" fill="url(#forzaCrimson)" />
            <text
              x="66"
              y="42"
              fill="#FFFFFF"
              fontFamily="Oxanium, sans-serif"
              fontWeight="800"
              fontSize="40"
              letterSpacing="4"
            >
              FORZA
            </text>
            <text
              x="66"
              y="72"
              fill="#EF4444"
              fontFamily="Oxanium, sans-serif"
              fontWeight="800"
              fontSize="22"
              letterSpacing="6"
            >
              ULTIMATE 3D
            </text>
          </svg>
          <p className="mt-1 text-xs sm:text-sm text-slate-100/95 font-medium drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
            {t.subtitle}
          </p>
        </div>

        {/* Right Status & Quick Environment Controls */}
        <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-2">
          <div className="bg-[#0a0d14]/90 border border-white/15 rounded-xl px-3 py-2 flex items-center gap-3 text-xs tabular-nums">
            <div>
              <span className="text-slate-400">LVL </span>
              <span className="font-display font-extrabold text-white">{level}</span>
            </div>
            <div className="h-3.5 w-px bg-white/15" />
            <div className="font-display font-bold text-emerald-400">
              {saveData.credits.toLocaleString()} CR
            </div>
            {currentRoom && (
              <>
                <div className="h-3.5 w-px bg-white/15" />
                <button
                  type="button"
                  onClick={onOpenOnline}
                  className="font-display font-bold text-cyan-300 flex items-center gap-1 cursor-pointer"
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>{currentRoom.code}</span>
                </button>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={onCycleWeather}
            title={`Weather: ${weather}`}
            className="min-h-[40px] px-2.5 rounded-xl bg-[#0a0d14]/90 hover:bg-[#141a28] border border-white/15 text-slate-100 text-xs font-display font-bold flex items-center gap-1.5 capitalize cursor-pointer"
          >
            {weather === 'storm' ? (
              <CloudLightning className="w-4 h-4 text-violet-300" />
            ) : weather === 'rain' ? (
              <CloudRain className="w-4 h-4 text-cyan-400" />
            ) : weather === 'snow' ? (
              <CloudSnow className="w-4 h-4 text-sky-200" />
            ) : weather === 'cloudy' ? (
              <Cloud className="w-4 h-4 text-slate-300" />
            ) : weather === 'fog' ? (
              <CloudFog className="w-4 h-4 text-slate-300" />
            ) : (
              <Sun className="w-4 h-4 text-amber-400" />
            )}
            <span className="hidden sm:inline">{weather}</span>
          </button>

          <button
            type="button"
            onClick={onCycleTime}
            title={`Time: ${timePreset}`}
            className="min-h-[40px] px-2.5 rounded-xl bg-[#0a0d14]/90 hover:bg-[#141a28] border border-white/15 text-slate-100 text-xs font-display font-bold flex items-center gap-1.5 capitalize cursor-pointer"
          >
            <Clock className="w-4 h-4 text-red-400" />
            <span className="hidden sm:inline">{timePreset}</span>
          </button>

          <button
            type="button"
            onClick={onToggleLanguage}
            title="Switch Language EN/AR"
            className="min-h-[40px] px-2.5 rounded-xl bg-[#0a0d14]/90 hover:bg-[#141a28] border border-white/15 text-slate-100 text-xs font-display font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Languages className="w-4 h-4 text-red-400" />
            <span>{isAr ? 'EN' : 'AR'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Settings"
            title={t.settings}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl bg-[#0a0d14]/90 border border-white/15 text-slate-100 hover:bg-[#131926] cursor-pointer"
          >
            <Sliders className="w-4 h-4 text-red-400" />
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl bg-[#0a0d14]/90 border border-white/15 text-slate-100 hover:bg-[#131926] cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-red-400" />}
          </button>
        </div>
      </div>

      {/* Bottom Dock OR Expanded Garage */}
      {garageOpen ? (
        <GarageModal
          credits={saveData.credits}
          selectedCarId={saveData.selectedCarId}
          unlockedCarIds={saveData.unlockedCarIds}
          favoriteCarIds={saveData.favoriteCarIds}
          customizations={saveData.customizations}
          language={lang}
          interiorView={garageInteriorView}
          onToggleInteriorView={onToggleGarageInteriorView}
          onSelectCar={onSelectCar}
          onUnlockCar={onUnlockCar}
          onToggleFavorite={onToggleFavorite}
          onUpdateCustomization={onUpdateCustomization}
          onBuyUpgrade={onBuyUpgrade}
          onImportGlb={onImportGlb}
          onClearGlb={onClearGlb}
          onExportGlb={onExportGlb}
          onClose={() => setGarage(false)}
        />
      ) : (
        <div className="pointer-events-auto w-full max-w-[1060px] mx-auto bg-[#0a0d14]/92 border border-white/15 rounded-2xl p-3.5 sm:p-4 shadow-2xl">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            {/* Active Car Card + Hub Action Buttons */}
            <div className="flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#0f1420] border border-white/10 rounded-xl p-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <span
                    className="w-3.5 h-3.5 rounded-sm shrink-0 border border-white/25"
                    style={{ backgroundColor: activeCar.cssColor }}
                  />
                  <span>{activeCar.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-display text-red-400 font-bold tabular-nums">
                    {activeCar.classLabel}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[11px] font-display text-slate-300">
                    {activeCar.drivetrain}{activeCar.isElectric ? ' EV' : ''}
                  </span>
                </div>
                <div className="mt-1 font-display font-extrabold text-base sm:text-lg text-white truncate">
                  {activeCar.name}
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-300 tabular-nums">
                  <span>{activeCar.hp} HP</span>
                  <span aria-hidden="true">·</span>
                  <span>0-100: {activeCar.zeroToHundred}s</span>
                  <span aria-hidden="true">·</span>
                  <span>Top {activeCar.topSpeedKmh} km/h</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleRandomUnlocked}
                  aria-label="Random unlocked car"
                  title="Random unlocked car"
                  className="min-w-[42px] min-h-[42px] rounded-xl bg-[#171f31] hover:bg-[#202b43] border border-white/12 text-red-400 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Shuffle className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setGarage(true)}
                  className="min-h-[42px] px-3 rounded-xl bg-[#171f31] hover:bg-[#202b43] border border-white/15 text-white font-display font-bold text-xs flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <CarFront className="w-4 h-4 text-red-400" />
                  <span>{t.garageTune}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMissionsOpen(true)}
                  className="min-h-[42px] px-3 rounded-xl bg-[#171f31] hover:bg-[#202b43] border border-white/15 text-white font-display font-bold text-xs flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <Award className="w-4 h-4 text-emerald-400" />
                  <span>{t.missions}</span>
                  {claimableCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-md bg-emerald-400 text-slate-950 text-[10px] font-extrabold tabular-nums">
                      {claimableCount}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={onOpenOnline}
                  className="min-h-[42px] px-3 rounded-xl bg-[#171f31] hover:bg-[#202b43] border border-white/15 text-white font-display font-bold text-xs flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <Globe className={`w-4 h-4 ${onlineConnected ? 'text-cyan-400' : 'text-slate-400'}`} />
                  <span>{t.online}</span>
                </button>
              </div>
            </div>

            {/* Mode Switcher + Events + Drive CTA */}
            <div className="flex flex-col gap-2 lg:w-[330px] shrink-0">
              <div className="flex items-center gap-1.5">
                <div className="flex-1 grid grid-cols-4 gap-1 p-1 bg-[#0e131e] border border-white/10 rounded-xl">
                  {QUICK_MODES.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onSelectMode(m.id)}
                      className={`min-h-[34px] px-1 py-1 text-[11px] font-semibold rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                        mode === m.id
                          ? 'bg-white text-slate-950 font-bold'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {isAr ? m.ar : m.en}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={onOpenEvents}
                  className="min-h-[42px] px-3 rounded-xl bg-[#171f31] hover:bg-[#202b43] border border-red-500/45 text-red-300 font-display font-bold text-xs flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Flag className="w-3.5 h-3.5 text-red-400" />
                  <span>{t.events}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={onStart}
                className="min-h-[46px] px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 active:scale-[0.98] text-white font-display font-extrabold text-sm sm:text-base tracking-wide flex items-center justify-center gap-2 transition-transform cursor-pointer shadow-lg shadow-red-950/50"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>{ctaLabel}</span>
              </button>
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] sm:text-xs text-slate-400">
            <div className="flex flex-wrap items-center gap-3 tabular-nums">
              <span>Speed {activeCar.speedRating.toFixed(1)}</span>
              <span aria-hidden="true">·</span>
              <span>Accel {activeCar.accelRating.toFixed(1)}</span>
              <span aria-hidden="true">·</span>
              <span>Handling {activeCar.handlingRating.toFixed(1)}</span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-300">
                {t.owned} {saveData.unlockedCarIds.length}/{CAR_CATALOG.length}
              </span>
            </div>
            <div className="text-slate-300/90 truncate">{t.controlsHint}</div>
          </div>
        </div>
      )}

      {missionsOpen && (
        <MissionsModal
          saveData={saveData}
          language={lang}
          onClaimMission={onClaimMission}
          onClose={() => setMissionsOpen(false)}
        />
      )}
    </div>
  );
};

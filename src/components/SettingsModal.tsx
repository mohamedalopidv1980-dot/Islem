import React from 'react';
import { Globe, Monitor, Sliders, Volume2, X } from 'lucide-react';
import { AIDifficulty, AppLanguage, GameSettings, GraphicsQuality, SteerMode } from '../game/types';

interface SettingsModalProps {
  settings: GameSettings;
  showTouchControls: boolean;
  onUpdateSettings: (partial: Partial<GameSettings>) => void;
  onToggleTouchControls: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  showTouchControls,
  onUpdateSettings,
  onToggleTouchControls,
  onClose,
}) => {
  const isAr = settings.language === 'ar';

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/75"
    >
      <div className="w-full max-w-2xl bg-[#0a0d14]/96 border border-white/15 rounded-2xl p-4 sm:p-5 shadow-2xl flex flex-col max-h-[84vh] text-slate-100">
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-red-600/20 border border-red-500/40 flex items-center justify-center">
              <Sliders className="w-5 h-5 text-red-400" />
            </div>
            <div>
              <div className="text-[11px] font-display font-semibold text-red-400 uppercase tracking-wider">
                {isAr ? 'تفضيلات القيادة والصوت والرسوم' : 'SYSTEM & DRIVING SETTINGS'}
              </div>
              <h2 className="text-lg sm:text-xl font-display font-extrabold text-white">
                {isAr ? 'الإعدادات العامة' : 'Game Settings'}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="min-w-[40px] min-h-[40px] rounded-xl bg-[#151b29] hover:bg-[#1e2639] border border-white/12 text-slate-300 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4 overflow-y-auto pr-1 flex-1">
          {/* Driver Name + Language */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#101624] border border-white/10 rounded-xl p-3.5">
            <div>
              <label className="block text-xs font-display font-bold text-slate-300 mb-1.5">
                {isAr ? 'اسم السائق (للأونلاين والمتصدرين)' : 'Driver Name (Online & Leaderboards)'}
              </label>
              <input
                type="text"
                maxLength={24}
                value={settings.playerName}
                onChange={(e) => onUpdateSettings({ playerName: e.target.value })}
                className="w-full h-10 px-3 rounded-xl bg-[#0a0f1a] border border-white/15 text-sm text-white focus:outline-none focus:border-red-500"
              />
            </div>

            <div>
              <div className="text-xs font-display font-bold text-slate-300 mb-1.5 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-red-400" />
                <span>{isAr ? 'لغة الواجهة' : 'Interface Language'}</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'en' as AppLanguage, label: 'English' },
                    { id: 'ar' as AppLanguage, label: 'العربية' },
                  ] as const
                ).map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => onUpdateSettings({ language: l.id })}
                    className={`h-10 rounded-xl text-xs font-display font-bold border transition-colors cursor-pointer ${
                      settings.language === l.id
                        ? 'bg-red-600 border-red-500 text-white'
                        : 'bg-[#0b101b] border-white/12 text-slate-300 hover:text-white'
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Audio Channels */}
          <div className="bg-[#101624] border border-white/10 rounded-xl p-3.5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-display font-bold text-red-400">
              <Volume2 className="w-4 h-4" />
              <span>{isAr ? 'قنوات الصوت' : 'AUDIO MIXER'}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(
                [
                  { key: 'masterVolume' as const, label: isAr ? 'الصوت الرئيسي' : 'Master Volume' },
                  { key: 'engineVolume' as const, label: isAr ? 'صوت المحرك والعادم' : 'Engine & Exhaust' },
                  { key: 'sfxVolume' as const, label: isAr ? 'المؤثرات والإطارات' : 'SFX & Tires' },
                  { key: 'musicVolume' as const, label: isAr ? 'الموسيقى التفاعلية' : 'Synth Music' },
                ] as const
              ).map((ch) => {
                const val = Math.round(settings[ch.key] * 100);
                return (
                  <div key={ch.key} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-300">{ch.label}</span>
                      <span className="font-display font-bold text-red-400 tabular-nums">{val}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={val}
                      onChange={(e) =>
                        onUpdateSettings({ [ch.key]: Number(e.target.value) / 100 })
                      }
                      className="w-full accent-red-500 cursor-pointer"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Graphics & AI Difficulty */}
          <div className="bg-[#101624] border border-white/10 rounded-xl p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-display font-bold text-red-400">
                <Monitor className="w-4 h-4" />
                <span>{isAr ? 'إعدادات الرسومات المتقدمة ثلاثية الأبعاد' : 'ADVANCED 3D GRAPHICS'}</span>
              </div>
              <span className="text-[10px] font-display font-semibold text-slate-400">
                {isAr ? 'اختيار النمط أو التخصيص الفردي' : 'Preset or Custom'}
              </span>
            </div>

            {/* Master Preset */}
            <div className="grid grid-cols-4 gap-1.5">
              {(
                [
                  {
                    id: 'low' as GraphicsQuality,
                    en: 'Low',
                    ar: 'منخفضة',
                    preset: {
                      textureQuality: 'low' as GraphicsQuality,
                      shadowQuality: 'off' as const,
                      resolutionScale: 0.75,
                      antiAliasing: false,
                      viewDistance: 'near' as const,
                      effectsQuality: 'low' as GraphicsQuality,
                      reflectionQuality: 'low' as GraphicsQuality,
                      postProcessing: false,
                    },
                  },
                  {
                    id: 'medium' as GraphicsQuality,
                    en: 'Medium',
                    ar: 'متوسطة',
                    preset: {
                      textureQuality: 'medium' as GraphicsQuality,
                      shadowQuality: 'medium' as GraphicsQuality,
                      resolutionScale: 0.9,
                      antiAliasing: true,
                      viewDistance: 'medium' as const,
                      effectsQuality: 'medium' as GraphicsQuality,
                      reflectionQuality: 'medium' as GraphicsQuality,
                      postProcessing: false,
                    },
                  },
                  {
                    id: 'high' as GraphicsQuality,
                    en: 'High',
                    ar: 'عالية',
                    preset: {
                      textureQuality: 'high' as GraphicsQuality,
                      shadowQuality: 'high' as GraphicsQuality,
                      resolutionScale: 1.0,
                      antiAliasing: true,
                      viewDistance: 'far' as const,
                      effectsQuality: 'high' as GraphicsQuality,
                      reflectionQuality: 'high' as GraphicsQuality,
                      postProcessing: true,
                    },
                  },
                  {
                    id: 'ultra' as GraphicsQuality,
                    en: 'Ultra',
                    ar: 'فائقة',
                    preset: {
                      textureQuality: 'ultra' as GraphicsQuality,
                      shadowQuality: 'ultra' as GraphicsQuality,
                      resolutionScale: 1.15,
                      antiAliasing: true,
                      viewDistance: 'ultra' as const,
                      effectsQuality: 'ultra' as GraphicsQuality,
                      reflectionQuality: 'ultra' as GraphicsQuality,
                      postProcessing: true,
                    },
                  },
                ] as const
              ).map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() =>
                    onUpdateSettings({
                      graphicsQuality: g.id,
                      ...g.preset,
                    })
                  }
                  className={`min-h-[38px] rounded-xl text-[11px] font-display font-bold border cursor-pointer ${
                    settings.graphicsQuality === g.id
                      ? 'bg-red-600 border-red-500 text-white'
                      : 'bg-[#0b101b] border-white/12 text-slate-300 hover:text-white'
                  }`}
                >
                  {isAr ? g.ar : g.en}
                </button>
              ))}
            </div>

            {/* Granular Graphics Selectors */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {/* Texture Quality */}
              <div>
                <div className="text-[11px] text-slate-300 mb-1">
                  {isAr ? 'دقة الخامات' : 'Texture Quality'}
                </div>
                <div className="grid grid-cols-4 gap-1">
                  {(['low', 'medium', 'high', 'ultra'] as GraphicsQuality[]).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => onUpdateSettings({ textureQuality: lvl })}
                      className={`h-8 rounded-lg text-[10px] font-display font-bold border cursor-pointer uppercase ${
                        settings.textureQuality === lvl
                          ? 'bg-red-600/80 border-red-500 text-white'
                          : 'bg-[#0b101b] border-white/10 text-slate-400 hover:text-white'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              {/* Shadow Quality */}
              <div>
                <div className="text-[11px] text-slate-300 mb-1">
                  {isAr ? 'جودة الظلال' : 'Shadow Quality'}
                </div>
                <div className="grid grid-cols-5 gap-1">
                  {(['off', 'low', 'medium', 'high', 'ultra'] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => onUpdateSettings({ shadowQuality: lvl })}
                      className={`h-8 rounded-lg text-[10px] font-display font-bold border cursor-pointer uppercase ${
                        settings.shadowQuality === lvl
                          ? 'bg-red-600/80 border-red-500 text-white'
                          : 'bg-[#0b101b] border-white/10 text-slate-400 hover:text-white'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              {/* View Distance */}
              <div>
                <div className="text-[11px] text-slate-300 mb-1">
                  {isAr ? 'مسافة الرؤية' : 'View Distance'}
                </div>
                <div className="grid grid-cols-4 gap-1">
                  {(['near', 'medium', 'far', 'ultra'] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => onUpdateSettings({ viewDistance: lvl })}
                      className={`h-8 rounded-lg text-[10px] font-display font-bold border cursor-pointer uppercase ${
                        settings.viewDistance === lvl
                          ? 'bg-red-600/80 border-red-500 text-white'
                          : 'bg-[#0b101b] border-white/10 text-slate-400 hover:text-white'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              {/* Effects Quality */}
              <div>
                <div className="text-[11px] text-slate-300 mb-1">
                  {isAr ? 'المؤثرات والدخان والمطر' : 'Effects & Particles'}
                </div>
                <div className="grid grid-cols-4 gap-1">
                  {(['low', 'medium', 'high', 'ultra'] as GraphicsQuality[]).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => onUpdateSettings({ effectsQuality: lvl })}
                      className={`h-8 rounded-lg text-[10px] font-display font-bold border cursor-pointer uppercase ${
                        settings.effectsQuality === lvl
                          ? 'bg-red-600/80 border-red-500 text-white'
                          : 'bg-[#0b101b] border-white/10 text-slate-400 hover:text-white'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              {/* Reflections Quality */}
              <div>
                <div className="text-[11px] text-slate-300 mb-1">
                  {isAr ? 'انعكاسات الطلاء والأرضية' : 'Reflections'}
                </div>
                <div className="grid grid-cols-4 gap-1">
                  {(['low', 'medium', 'high', 'ultra'] as GraphicsQuality[]).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => onUpdateSettings({ reflectionQuality: lvl })}
                      className={`h-8 rounded-lg text-[10px] font-display font-bold border cursor-pointer uppercase ${
                        settings.reflectionQuality === lvl
                          ? 'bg-red-600/80 border-red-500 text-white'
                          : 'bg-[#0b101b] border-white/10 text-slate-400 hover:text-white'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              {/* Resolution Scale Slider */}
              <div className="flex flex-col justify-center">
                <div className="flex justify-between text-[11px] text-slate-300 mb-1">
                  <span>{isAr ? 'مقياس دقة العرض' : 'Resolution Scale'}</span>
                  <span className="font-display font-bold text-red-400 tabular-nums">
                    {Math.round((settings.resolutionScale ?? 1) * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={65}
                  max={125}
                  step={5}
                  value={Math.round((settings.resolutionScale ?? 1) * 100)}
                  onChange={(e) =>
                    onUpdateSettings({ resolutionScale: Number(e.target.value) / 100 })
                  }
                  className="w-full accent-red-500 cursor-pointer"
                />
              </div>
            </div>

            {/* Pipeline Toggles */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => onUpdateSettings({ antiAliasing: !settings.antiAliasing })}
                className={`min-h-[34px] px-2 rounded-lg text-[11px] font-display font-bold border cursor-pointer ${
                  settings.antiAliasing
                    ? 'bg-red-600/20 border-red-500/50 text-red-200'
                    : 'bg-[#0b101b] border-white/12 text-slate-400'
                }`}
              >
                {isAr
                  ? `تنعيم الحواف: ${settings.antiAliasing ? 'نعم' : 'لا'}`
                  : `FXAA: ${settings.antiAliasing ? 'ON' : 'OFF'}`}
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ postProcessing: !settings.postProcessing })}
                className={`min-h-[34px] px-2 rounded-lg text-[11px] font-display font-bold border cursor-pointer ${
                  settings.postProcessing
                    ? 'bg-red-600/20 border-red-500/50 text-red-200'
                    : 'bg-[#0b101b] border-white/12 text-slate-400'
                }`}
              >
                {isAr
                  ? `المعالجة السينمائية: ${settings.postProcessing ? 'نعم' : 'لا'}`
                  : `Post-FX: ${settings.postProcessing ? 'ON' : 'OFF'}`}
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ motionBlur: !settings.motionBlur })}
                className={`min-h-[34px] px-2 rounded-lg text-[11px] font-display font-bold border cursor-pointer ${
                  settings.motionBlur
                    ? 'bg-red-600/20 border-red-500/50 text-red-200'
                    : 'bg-[#0b101b] border-white/12 text-slate-400'
                }`}
              >
                {isAr
                  ? `ضبابية السرعة: ${settings.motionBlur ? 'نعم' : 'لا'}`
                  : `Motion Blur: ${settings.motionBlur ? 'ON' : 'OFF'}`}
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ depthOfField: !settings.depthOfField })}
                className={`min-h-[34px] px-2 rounded-lg text-[11px] font-display font-bold border cursor-pointer ${
                  settings.depthOfField
                    ? 'bg-red-600/20 border-red-500/50 text-red-200'
                    : 'bg-[#0b101b] border-white/12 text-slate-400'
                }`}
              >
                {isAr
                  ? `عمق المجال: ${settings.depthOfField ? 'نعم' : 'لا'}`
                  : `DoF: ${settings.depthOfField ? 'ON' : 'OFF'}`}
              </button>
            </div>
          </div>

          {/* AI Difficulty */}
          <div className="bg-[#101624] border border-white/10 rounded-xl p-3.5">
            <div className="text-xs font-display font-bold text-red-400 mb-2">
              {isAr ? 'مستوى صعوبة المنافسين' : 'AI RIVAL DIFFICULTY'}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'amateur' as AIDifficulty, en: 'Amateur', ar: 'مبتدئ' },
                  { id: 'pro' as AIDifficulty, en: 'Pro', ar: 'محترف' },
                  { id: 'unbeatable' as AIDifficulty, en: 'Unbeatable', ar: 'لا يُقهر' },
                ] as const
              ).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => onUpdateSettings({ aiDifficulty: d.id })}
                  className={`min-h-[38px] rounded-xl text-xs font-display font-bold border cursor-pointer ${
                    settings.aiDifficulty === d.id
                      ? 'bg-red-600 border-red-500 text-white'
                      : 'bg-[#0b101b] border-white/12 text-slate-300 hover:text-white'
                  }`}
                >
                  {isAr ? d.ar : d.en}
                </button>
              ))}
            </div>
          </div>

          {/* Driving & Touch Controls */}
          <div className="bg-[#101624] border border-white/10 rounded-xl p-3.5 space-y-3">
            <div className="text-xs font-display font-bold text-red-400">
              {isAr ? 'نظام القيادة والتحكم' : 'TRANSMISSION & TOUCH CONTROLS'}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div className="text-xs text-slate-300 mb-1.5">
                  {isAr ? 'ناقل الحركة (الجير)' : 'Gearbox Shifting'}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ manualGearbox: false })}
                    className={`min-h-[38px] rounded-xl text-xs font-display font-bold border cursor-pointer ${
                      !settings.manualGearbox
                        ? 'bg-red-600 border-red-500 text-white'
                        : 'bg-[#0b101b] border-white/12 text-slate-300'
                    }`}
                  >
                    {isAr ? 'أوتوماتيك' : 'Automatic'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ manualGearbox: true })}
                    className={`min-h-[38px] rounded-xl text-xs font-display font-bold border cursor-pointer ${
                      settings.manualGearbox
                        ? 'bg-red-600 border-red-500 text-white'
                        : 'bg-[#0b101b] border-white/12 text-slate-300'
                    }`}
                  >
                    {isAr ? 'يدوي (Q/E)' : 'Manual (Q/E)'}
                  </button>
                </div>
              </div>

              <div>
                <div className="text-xs text-slate-300 mb-1.5">
                  {isAr ? 'نمط التوجيه باللمس' : 'Touch Steering Mode'}
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'buttons' as SteerMode, en: 'Buttons', ar: 'أزرار' },
                      { id: 'wheel' as SteerMode, en: 'Wheel', ar: 'مقود' },
                      { id: 'slider' as SteerMode, en: 'Slider', ar: 'شريط' },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onUpdateSettings({ steerMode: m.id })}
                      className={`min-h-[38px] rounded-xl text-xs font-display font-bold border cursor-pointer ${
                        settings.steerMode === m.id
                          ? 'bg-red-600 border-red-500 text-white'
                          : 'bg-[#0b101b] border-white/12 text-slate-300'
                      }`}
                    >
                      {isAr ? m.ar : m.en}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <button
                type="button"
                onClick={onToggleTouchControls}
                className={`min-h-[40px] px-3 rounded-xl text-xs font-display font-bold border cursor-pointer ${
                  showTouchControls
                    ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                    : 'bg-[#0b101b] border-white/12 text-slate-300'
                }`}
              >
                {isAr
                  ? `أزرار اللمس: ${showTouchControls ? 'ظاهرة' : 'مخفية'}`
                  : `Touch HUD: ${showTouchControls ? 'ON' : 'OFF'}`}
              </button>

              <button
                type="button"
                onClick={() => onUpdateSettings({ swapTouchSides: !settings.swapTouchSides })}
                className={`min-h-[40px] px-3 rounded-xl text-xs font-display font-bold border cursor-pointer ${
                  settings.swapTouchSides
                    ? 'bg-red-600/20 border-red-500/50 text-red-300'
                    : 'bg-[#0b101b] border-white/12 text-slate-300'
                }`}
              >
                {isAr ? 'تبديل يمين/يسار اللمس' : `Swap Sides: ${settings.swapTouchSides ? 'ON' : 'OFF'}`}
              </button>

              <div className="flex flex-col justify-center">
                <div className="flex justify-between text-[11px] text-slate-300 mb-1">
                  <span>{isAr ? 'حجم أزرار اللمس' : 'Touch Scale'}</span>
                  <span className="font-display font-bold text-red-400 tabular-nums">
                    {Math.round(settings.touchScale * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={85}
                  max={125}
                  value={Math.round(settings.touchScale * 100)}
                  onChange={(e) =>
                    onUpdateSettings({ touchScale: Number(e.target.value) / 100 })
                  }
                  className="w-full accent-red-500 cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

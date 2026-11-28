import React from 'react';
import {
  Clock,
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  Home,
  Play,
  RotateCcw,
  Sun,
  Trophy,
} from 'lucide-react';
import { getUiStrings } from '../game/i18n';
import { AppLanguage, HudSnapshot } from '../game/types';

interface PauseFinishModalProps {
  hud: HudSnapshot;
  language: AppLanguage;
  lastReward: { cr: number; xp: number } | null;
  onResume: () => void;
  onRestart: () => void;
  onNextChampionshipRound: () => void;
  onReturnTitle: () => void;
  onCycleWeather: () => void;
  onCycleTime: () => void;
}

function formatMs(ms: number): string {
  const totalSeconds = Math.max(0, ms / 1000);
  const mins = Math.floor(totalSeconds / 60);
  const secs = Math.floor(totalSeconds % 60);
  const hundredths = Math.floor((ms % 1000) / 10);
  return `${mins}:${secs.toString().padStart(2, '0')}.${hundredths.toString().padStart(2, '0')}`;
}

function ordinal(pos: number, isAr: boolean): string {
  if (isAr) return `المركز ${pos}`;
  if (pos === 1) return '1st Place';
  if (pos === 2) return '2nd Place';
  if (pos === 3) return '3rd Place';
  return `${pos}th Place`;
}

export const PauseFinishModal: React.FC<PauseFinishModalProps> = ({
  hud,
  language,
  lastReward,
  onResume,
  onRestart,
  onNextChampionshipRound,
  onReturnTitle,
  onCycleWeather,
  onCycleTime,
}) => {
  const isAr = language === 'ar';
  const t = getUiStrings(language);
  const isFinished = hud.phase === 'finished';

  const hasNextChampRound = Boolean(
    isFinished && hud.championship && hud.championship.round < hud.championship.totalRounds,
  );

  const heading = isFinished
    ? hud.mode === 'drift'
      ? `${hud.skillScore.toLocaleString()} ${isAr ? 'نقطة دريفت' : 'Drift Points'}`
      : ordinal(hud.position, isAr)
    : hud.mode === 'freeroam'
      ? isAr
        ? 'تم إيقاف التجوال الحر'
        : 'Free Roam Paused'
      : t.pauseHeading;

  const subheading = isFinished
    ? hud.championship
      ? `${isAr ? 'جولة البطولة' : 'Championship Round'} ${hud.championship.round}/${hud.championship.totalRounds}`
      : `${hud.mode.toUpperCase()} · ${isAr ? 'اكتمل الحدث' : 'Event Complete'}`
    : `${hud.biome} · ${hud.mode.toUpperCase()}`;

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-black/72"
    >
      <div className="w-full max-w-md bg-[#0b0e16]/96 border border-white/15 rounded-2xl p-5 sm:p-6 shadow-2xl text-slate-100 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center gap-3">
          {isFinished && (
            <div className="w-11 h-11 rounded-xl bg-red-600/20 border border-red-500/40 flex items-center justify-center shrink-0">
              <Trophy className="w-6 h-6 text-red-400" />
            </div>
          )}
          <div>
            <div className="text-xs font-display font-semibold text-red-400 tracking-wider uppercase">
              {subheading}
            </div>
            <h2 className="text-2xl font-display font-extrabold text-white">{heading}</h2>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2.5 bg-[#121726] border border-white/10 rounded-xl p-3.5 tabular-nums">
          <div>
            <div className="text-[11px] text-slate-400">{isAr ? 'الزمن الإجمالي' : 'Total Time'}</div>
            <div className="mt-0.5 font-display font-bold text-sm sm:text-base text-white">
              {formatMs(hud.totalTimeMs)}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">{isAr ? 'أفضل لفة' : 'Best Lap'}</div>
            <div className="mt-0.5 font-display font-bold text-sm sm:text-base text-white">
              {hud.bestLapMs !== null ? formatMs(hud.bestLapMs) : '--:--.--'}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">{isAr ? 'نقاط المهارة' : 'Skill Score'}</div>
            <div className="mt-0.5 font-display font-bold text-sm sm:text-base text-red-400">
              {hud.skillScore.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Live Standings / Championship Points */}
        {isFinished && hud.standingsRows.length > 1 && (
          <div className="mt-3 bg-[#101522] border border-white/10 rounded-xl p-3 space-y-1.5 text-xs">
            <div className="text-[11px] font-display font-bold text-slate-400 uppercase">
              {isAr ? 'نتائج السباق' : 'Race Standings'}
            </div>
            {hud.standingsRows.slice(0, 4).map((row) => (
              <div
                key={`${row.name}-${row.position}`}
                className={`flex items-center justify-between px-2 py-1 rounded-lg ${
                  row.isPlayer ? 'bg-red-600/20 text-white font-bold border border-red-500/35' : 'text-slate-300'
                }`}
              >
                <span className="truncate">
                  #{row.position} {row.name} · <span className="text-slate-400 font-normal">{row.carName}</span>
                </span>
                <span className="font-display tabular-nums shrink-0">{row.gapLabel}</span>
              </div>
            ))}
          </div>
        )}

        {isFinished && hud.championship && (
          <div className="mt-3 bg-[#101522] border border-red-500/30 rounded-xl p-3 space-y-1 text-xs">
            <div className="text-[11px] font-display font-bold text-red-400 uppercase">
              {isAr ? 'ترتيب البطولة' : 'Championship Standings'}
            </div>
            {hud.championship.standings.map((s, idx) => (
              <div key={s.name} className="flex justify-between text-slate-200 tabular-nums">
                <span className={s.isPlayer ? 'text-red-300 font-bold' : ''}>
                  {idx + 1}. {s.name}
                </span>
                <span className="font-display font-bold">{s.points} pts</span>
              </div>
            ))}
          </div>
        )}

        {isFinished && lastReward && (
          <div className="mt-3 bg-emerald-500/12 border border-emerald-400/30 rounded-xl px-4 py-2.5 flex items-center justify-between text-xs font-display font-bold tabular-nums">
            <span className="text-emerald-300">{isAr ? 'مكافأة السباق' : 'Forza Event Payout'}</span>
            <span className="text-white">
              +{lastReward.cr.toLocaleString()} CR · +{lastReward.xp} XP
            </span>
          </div>
        )}

        {!isFinished && (
          <div className="mt-3.5 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onCycleWeather}
              className="min-h-[40px] px-3 rounded-xl bg-[#131929] hover:bg-[#1a2236] border border-white/12 text-xs font-display font-bold text-slate-200 flex items-center justify-center gap-2 capitalize cursor-pointer"
            >
              {hud.weather === 'storm' ? (
                <CloudLightning className="w-4 h-4 text-violet-300" />
              ) : hud.weather === 'rain' ? (
                <CloudRain className="w-4 h-4 text-cyan-400" />
              ) : hud.weather === 'snow' ? (
                <CloudSnow className="w-4 h-4 text-sky-200" />
              ) : hud.weather === 'cloudy' ? (
                <Cloud className="w-4 h-4 text-slate-300" />
              ) : hud.weather === 'fog' ? (
                <CloudFog className="w-4 h-4 text-slate-300" />
              ) : (
                <Sun className="w-4 h-4 text-amber-400" />
              )}
              <span>{isAr ? `الطقس: ${hud.weather}` : `Weather: ${hud.weather}`}</span>
            </button>
            <button
              type="button"
              onClick={onCycleTime}
              className="min-h-[40px] px-3 rounded-xl bg-[#131929] hover:bg-[#1a2236] border border-white/12 text-xs font-display font-bold text-slate-200 flex items-center justify-center gap-2 capitalize cursor-pointer"
            >
              <Clock className="w-4 h-4 text-red-400" />
              <span>{isAr ? `الوقت: ${hud.timePreset}` : `Time: ${hud.timePreset}`}</span>
            </button>
          </div>
        )}

        <div className="mt-5 flex flex-col gap-2.5">
          {!isFinished && (
            <button
              type="button"
              onClick={onResume}
              className="min-h-[48px] w-full rounded-xl bg-red-600 hover:bg-red-500 text-white font-display font-extrabold text-sm tracking-wide flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>{t.resume}</span>
            </button>
          )}

          {hasNextChampRound && (
            <button
              type="button"
              onClick={onNextChampionshipRound}
              className="min-h-[48px] w-full rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display font-extrabold text-sm tracking-wide flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4 fill-slate-950" />
              <span>{t.nextRound}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onRestart}
            className={`min-h-[48px] w-full rounded-xl font-display font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              isFinished && !hasNextChampRound
                ? 'bg-red-600 hover:bg-red-500 text-white font-extrabold'
                : 'bg-[#171e2f] hover:bg-[#1f283d] border border-white/12 text-white'
            }`}
          >
            <RotateCcw className="w-4 h-4" />
            <span>
              {hud.mode === 'freeroam'
                ? isAr
                  ? 'إعادة الموقع'
                  : 'Reset Position'
                : t.playAgain}
            </span>
          </button>

          <button
            type="button"
            onClick={onReturnTitle}
            className="min-h-[44px] w-full rounded-xl bg-transparent hover:bg-white/5 border border-white/10 text-slate-300 font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>{t.backToTitle}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

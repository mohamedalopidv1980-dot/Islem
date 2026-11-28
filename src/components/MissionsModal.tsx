import React, { useState } from 'react';
import { Award, Check, MapPin, Sparkles, Trophy, X } from 'lucide-react';
import { MISSIONS, getDriverLevel } from '../game/progression';
import { AppLanguage, PlayerSaveData } from '../game/types';

interface MissionsModalProps {
  saveData: PlayerSaveData;
  language: AppLanguage;
  onClaimMission: (missionId: string) => void;
  onClose: () => void;
}

type MissionFilter = 'all' | 'career' | 'daily' | 'weekly';

export const MissionsModal: React.FC<MissionsModalProps> = ({
  saveData,
  language,
  onClaimMission,
  onClose,
}) => {
  const isAr = language === 'ar';
  const [filter, setFilter] = useState<MissionFilter>('all');
  const { level, currentXp, nextXp } = getDriverLevel(saveData.xp);
  const xpPct = Math.min(100, Math.round((currentXp / nextXp) * 100));

  const visibleMissions = MISSIONS.filter((m) =>
    filter === 'all' ? true : (m.kind ?? 'career') === filter,
  );

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/72"
    >
      <div className="w-full max-w-2xl bg-[#0a0d14]/96 border border-white/15 rounded-2xl p-4 sm:p-5 shadow-2xl flex flex-col max-h-[84vh] text-slate-100">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 pb-3.5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-red-600/20 border border-red-500/40 flex items-center justify-center shrink-0">
              <Award className="w-6 h-6 text-red-400" />
            </div>
            <div>
              <div className="text-xs font-display font-semibold text-red-400 uppercase tracking-wider">
                {isAr ? 'المسيرة والتحديات والمكافآت' : 'Forza Ultimate Career & Challenges'}
              </div>
              <h2 className="text-xl font-display font-extrabold text-white">
                {isAr ? `المستوى ${level}` : `Driver Level ${level}`} · {saveData.credits.toLocaleString()} CR
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close missions"
            className="min-w-[40px] min-h-[40px] rounded-xl bg-[#151b29] hover:bg-[#1e2639] border border-white/12 text-slate-300 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Driver Stats Summary */}
        <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2.5 bg-[#101624] border border-white/10 rounded-xl p-3 text-xs tabular-nums">
          <div>
            <div className="text-slate-400">{isAr ? 'تقدم الخبرة' : 'XP Progress'}</div>
            <div className="mt-1 flex items-center gap-2">
              <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-red-500" style={{ width: `${xpPct}%` }} />
              </div>
              <span className="font-display font-bold text-white">{xpPct}%</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-cyan-400 shrink-0" />
            <div>
              <div className="text-slate-400">{isAr ? 'المناطق' : 'Biomes'}</div>
              <div className="font-display font-bold text-white">{saveData.visitedBiomes.length} / 8</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
            <div>
              <div className="text-slate-400">{isAr ? 'الأسرار' : 'Secrets'}</div>
              <div className="font-display font-bold text-white">{saveData.discoveredSecrets.length} / 5</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-red-400 shrink-0" />
            <div>
              <div className="text-slate-400">{isAr ? 'أسرع رادار' : 'Speed Trap PB'}</div>
              <div className="font-display font-bold text-white">{saveData.bestSpeedTrapKmh} km/h</div>
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="mt-3 flex items-center gap-1.5">
          {(
            [
              { id: 'all' as MissionFilter, en: 'All', ar: 'الكل' },
              { id: 'career' as MissionFilter, en: 'Career', ar: 'المسيرة' },
              { id: 'daily' as MissionFilter, en: 'Daily', ar: 'يومية' },
              { id: 'weekly' as MissionFilter, en: 'Weekly', ar: 'أسبوعية' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-display font-bold cursor-pointer ${
                filter === f.id
                  ? 'bg-red-600 text-white'
                  : 'bg-[#121826] border border-white/10 text-slate-300 hover:text-white'
              }`}
            >
              {isAr ? f.ar : f.en}
            </button>
          ))}
        </div>

        {/* Missions List */}
        <div className="mt-3 space-y-2.5 overflow-y-auto pr-1 flex-1">
          {visibleMissions.map((m) => {
            const state = saveData.missions[m.id] || { progress: 0, claimed: false };
            const capped = Math.min(m.target, state.progress);
            const pct = Math.min(100, Math.round((capped / m.target) * 100));
            const complete = capped >= m.target;
            const kindLabel = m.kind ? m.kind.toUpperCase() : 'CAREER';

            return (
              <div
                key={m.id}
                className={`rounded-xl p-3.5 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  state.claimed
                    ? 'bg-[#0d121c] border-white/8 opacity-75'
                    : complete
                      ? 'bg-[#141d2e] border-red-500/50'
                      : 'bg-[#0f1420] border-white/12'
                }`}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="px-1.5 py-0.5 rounded bg-white/8 text-[10px] font-display font-bold text-cyan-300">
                        {kindLabel}
                      </span>
                      <span className="font-display font-bold text-sm text-white truncate">
                        {isAr ? m.titleAr ?? m.title : m.title}
                      </span>
                    </div>
                    <span className="text-xs font-display font-semibold text-emerald-400 tabular-nums shrink-0">
                      +{m.rewardCr.toLocaleString()} CR · +{m.rewardXp} XP
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    {isAr ? m.descriptionAr ?? m.description : m.description}
                  </p>
                  <div className="mt-2 flex items-center gap-2.5">
                    <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all ${complete ? 'bg-emerald-400' : 'bg-red-500'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-display text-slate-300 tabular-nums">
                      {Math.floor(capped)}/{m.target}
                    </span>
                  </div>
                </div>

                <div className="shrink-0">
                  {state.claimed ? (
                    <div className="min-w-[106px] min-h-[38px] px-3 rounded-xl bg-white/5 text-slate-400 text-xs font-display font-bold flex items-center justify-center gap-1">
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{isAr ? 'مُستلمة' : 'Claimed'}</span>
                    </div>
                  ) : complete ? (
                    <button
                      type="button"
                      onClick={() => onClaimMission(m.id)}
                      className="min-w-[106px] min-h-[38px] px-3.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-display font-extrabold text-xs flex items-center justify-center cursor-pointer"
                    >
                      {isAr ? 'استلام المكافأة' : 'Claim Reward'}
                    </button>
                  ) : (
                    <div className="min-w-[106px] min-h-[38px] px-3 rounded-xl bg-[#161c2a] text-slate-400 text-xs font-display font-semibold flex items-center justify-center">
                      {isAr ? 'قيد التنفيذ' : 'In Progress'}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

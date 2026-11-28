import React from 'react';
import { Flag, Mountain, Play, Trophy, Users, X, Zap } from 'lucide-react';
import { EVENT_LIST } from '../game/i18n';
import { AIDifficulty, AppLanguage, RaceMode } from '../game/types';

interface EventsModalProps {
  selectedMode: RaceMode;
  aiDifficulty: AIDifficulty;
  language: AppLanguage;
  onSelectMode: (mode: RaceMode) => void;
  onSetDifficulty: (diff: AIDifficulty) => void;
  onStartEvent: (mode: RaceMode) => void;
  onClose: () => void;
}

export const EventsModal: React.FC<EventsModalProps> = ({
  selectedMode,
  aiDifficulty,
  language,
  onSelectMode,
  onSetDifficulty,
  onStartEvent,
  onClose,
}) => {
  const isAr = language === 'ar';

  const getIcon = (m: RaceMode) => {
    if (m === 'drag') return <Zap className="w-4 h-4 text-cyan-400" />;
    if (m === 'offroad' || m === 'mountain') return <Mountain className="w-4 h-4 text-red-400" />;
    if (m === 'championship') return <Trophy className="w-4 h-4 text-red-400" />;
    if (m === 'freeroam') return <Users className="w-4 h-4 text-emerald-400" />;
    return <Flag className="w-4 h-4 text-red-400" />;
  };

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/75"
    >
      <div className="w-full max-w-4xl bg-[#0a0d14]/96 border border-red-500/30 rounded-2xl p-4 sm:p-5 shadow-2xl flex flex-col max-h-[86vh] text-slate-100">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-white/10">
          <div>
            <div className="text-[11px] font-display font-semibold text-red-400 uppercase tracking-wider">
              {isAr ? 'فعاليات وسباقات فورزا ألتيميت' : 'FORZA ULTIMATE 3D EVENTS'}
            </div>
            <h2 className="text-lg sm:text-xl font-display font-extrabold text-white">
              {isAr ? 'اختر نوع السباق أو التحدي' : 'Choose Race Mode & Difficulty'}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 bg-[#101624] border border-white/12 rounded-xl p-1">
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
                  onClick={() => onSetDifficulty(d.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-display font-bold cursor-pointer ${
                    aiDifficulty === d.id
                      ? 'bg-red-600 text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {isAr ? d.ar : d.en}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close events"
              className="min-w-[40px] min-h-[40px] rounded-xl bg-[#151b29] hover:bg-[#1e2639] border border-white/12 text-slate-300 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 overflow-y-auto pr-1 flex-1">
          {EVENT_LIST.map((ev) => {
            const active = selectedMode === ev.id;
            return (
              <div
                key={ev.id}
                onClick={() => onSelectMode(ev.id)}
                className={`rounded-2xl p-3.5 border flex flex-col justify-between gap-3 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#1c131b] border-red-500'
                    : 'bg-[#0f1420] border-white/12 hover:border-white/30'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-white/8 text-[10px] font-display font-bold text-red-300">
                      {getIcon(ev.id)}
                      <span>{isAr ? ev.tagAr : ev.tag}</span>
                    </span>
                    <span className="text-[10px] font-display font-bold text-emerald-400">
                      {ev.rewardHint}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display font-extrabold text-sm text-white">
                    {isAr ? ev.titleAr : ev.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                    {isAr ? ev.descAr : ev.desc}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onStartEvent(ev.id);
                  }}
                  className={`min-h-[40px] w-full rounded-xl font-display font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer ${
                    active
                      ? 'bg-red-600 hover:bg-red-500 text-white'
                      : 'bg-[#192133] hover:bg-[#232f48] text-white border border-white/10'
                  }`}
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>{isAr ? 'ابدأ الفعالية' : 'Launch Event'}</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import {
  Copy,
  Globe,
  LogOut,
  Play,
  RefreshCw,
  Send,
  Trophy,
  User,
  Users,
  WifiOff,
  X,
} from 'lucide-react';
import { getDriverLevel } from '../game/progression';
import type { RoomChatMessage, RoomRosterMember } from '../game/onlineClient';
import type {
  AppLanguage,
  LeaderboardEntry,
  PlayerSaveData,
  RaceMode,
  RoomSummary,
} from '../game/types';

type OnlineTab = 'rooms' | 'leaderboard' | 'profile';

interface MultiplayerModalProps {
  saveData: PlayerSaveData;
  language: AppLanguage;
  connected: boolean;
  offlineReason: string | null;
  currentRoom: RoomSummary | null;
  roster: RoomRosterMember[];
  clientId: string | null;
  chatMessages: RoomChatMessage[];
  roomError: string | null;
  roomsList: RoomSummary[];
  leaderboard: LeaderboardEntry[];
  leaderboardMode: RaceMode;
  onSelectLeaderboardMode: (mode: RaceMode) => void;
  onRefreshRooms: () => void;
  onRefreshLeaderboard: (mode: RaceMode) => void;
  onCreateRoom: (mode: RaceMode, isPrivate: boolean) => void;
  onJoinRoom: (code: string) => void;
  onLeaveRoom: () => void;
  onSetRoomMode: (mode: RaceMode) => void;
  onStartRoomRace: () => void;
  onSendChat: (text: string) => void;
  onClose: () => void;
}

const LEADERBOARD_MODES: { id: RaceMode; label: string; labelAr: string }[] = [
  { id: 'circuit', label: 'Circuit', labelAr: 'الحلبة' },
  { id: 'sprint', label: 'Sprint', labelAr: 'الشوارع' },
  { id: 'mountain', label: 'Mountain', labelAr: 'جبلي' },
  { id: 'drag', label: 'Drag', labelAr: 'التسارع' },
  { id: 'offroad', label: 'Off-Road', labelAr: 'الوعرة' },
  { id: 'timetrial', label: 'Time Trial', labelAr: 'الزمن' },
  { id: 'drift', label: 'Drift', labelAr: 'الدريفت' },
];

const ROOM_MODES: { id: RaceMode; label: string }[] = [
  { id: 'freeroam', label: 'Free Roam' },
  { id: 'circuit', label: 'Circuit' },
  { id: 'sprint', label: 'Sprint' },
  { id: 'mountain', label: 'Mountain' },
  { id: 'drag', label: 'Drag' },
  { id: 'offroad', label: 'Off-Road' },
];

export const MultiplayerModal: React.FC<MultiplayerModalProps> = ({
  saveData,
  language,
  connected,
  offlineReason,
  currentRoom,
  roster,
  clientId,
  chatMessages,
  roomError,
  roomsList,
  leaderboard,
  leaderboardMode,
  onSelectLeaderboardMode,
  onRefreshRooms,
  onRefreshLeaderboard,
  onCreateRoom,
  onJoinRoom,
  onLeaveRoom,
  onSetRoomMode,
  onStartRoomRace,
  onSendChat,
  onClose,
}) => {
  const isAr = language === 'ar';
  const [tab, setTab] = useState<OnlineTab>('rooms');
  const [joinCode, setJoinCode] = useState('');
  const [createMode, setCreateMode] = useState<RaceMode>('freeroam');
  const [isPrivate, setIsPrivate] = useState(false);
  const [chatText, setChatText] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);

  const { level, currentXp, nextXp } = getDriverLevel(saveData.xp);
  const isHost = Boolean(roster.find((m) => m.id === clientId && m.isHost));

  useEffect(() => {
    if (tab === 'rooms') onRefreshRooms();
    else if (tab === 'leaderboard') onRefreshLeaderboard(leaderboardMode);
  }, [tab, leaderboardMode, onRefreshRooms, onRefreshLeaderboard]);

  const handleCopyInvite = async () => {
    if (!currentRoom) return;
    const shareUrl = `${window.location.origin}${window.location.pathname}?room=${currentRoom.code}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      setCopiedCode(false);
    }
  };

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/75"
    >
      <div className="w-full max-w-3xl bg-[#0a0d14]/96 border border-white/15 rounded-2xl p-4 sm:p-5 shadow-2xl flex flex-col max-h-[86vh] text-slate-100">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center">
              <Globe className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <div className="text-[11px] font-display font-semibold text-cyan-400 uppercase tracking-wider">
                {isAr ? 'الشبكة والسباقات الجماعية ولوحة الصدارة' : 'ONLINE MULTIPLAYER & LEADERBOARDS'}
              </div>
              <h2 className="text-lg sm:text-xl font-display font-extrabold text-white">
                {saveData.settings.playerName} · LVL {level}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {(
              [
                { id: 'rooms' as OnlineTab, icon: Users, label: isAr ? 'الغرف المباشرة' : 'Live Rooms' },
                { id: 'leaderboard' as OnlineTab, icon: Trophy, label: isAr ? 'المتصدرون' : 'Leaderboards' },
                { id: 'profile' as OnlineTab, icon: User, label: isAr ? 'الملف الشخصي' : 'Driver Profile' },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`min-h-[36px] px-3 rounded-xl text-xs font-display font-bold flex items-center gap-1.5 cursor-pointer ${
                    tab === t.id
                      ? 'bg-red-600 text-white'
                      : 'bg-[#121826] border border-white/10 text-slate-300 hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{t.label}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close online modal"
              className="min-w-[36px] min-h-[36px] rounded-xl bg-[#151b29] hover:bg-[#1e2639] border border-white/12 text-slate-300 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Real Server Connectivity Banner */}
        {!connected && (
          <div className="mt-3 px-3.5 py-2.5 rounded-xl bg-red-600/12 border border-red-500/35 text-xs text-red-200 flex items-center gap-2">
            <WifiOff className="w-4 h-4 text-red-400 shrink-0" />
            <span>
              {offlineReason ||
                (isAr
                  ? 'خادم اللعب الجماعي غير متصل حالياً. يمكنك اللعب فردياً أو إعادة المحاولة.'
                  : 'Multiplayer server is currently offline. Solo racing remains fully playable.')}
            </span>
          </div>
        )}

        {roomError && (
          <div className="mt-3 px-3.5 py-2 rounded-xl bg-red-500/15 border border-red-400/40 text-xs text-red-200">
            {roomError}
          </div>
        )}

        {/* TAB 1: LIVE MULTIPLAYER ROOMS */}
        {tab === 'rooms' && (
          <div className="mt-3.5 flex flex-col gap-3 overflow-y-auto pr-1 flex-1">
            {currentRoom ? (
              <div className="space-y-3">
                <div className="bg-[#101624] border border-cyan-400/40 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-[11px] font-display font-bold text-cyan-400 uppercase">
                      {isAr ? 'غرفة سباق نشطة' : 'ACTIVE ONLINE ROOM'}
                    </div>
                    <div className="mt-0.5 flex items-center gap-2.5">
                      <span className="font-display font-extrabold text-2xl text-white tracking-widest">
                        {currentRoom.code}
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyInvite}
                        className="px-2.5 py-1 rounded-lg bg-[#1a2235] hover:bg-[#232f48] border border-white/15 text-xs font-semibold text-slate-200 flex items-center gap-1.5 cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5 text-red-400" />
                        <span>{copiedCode ? (isAr ? 'تم النسخ' : 'Copied!') : isAr ? 'نسخ رابط الدعوة' : 'Copy Invite'}</span>
                      </button>
                    </div>
                    <div className="mt-1 text-xs text-slate-400">
                      {isAr ? 'المضيف:' : 'Host:'} {currentRoom.hostName} · {currentRoom.playerCount}/{currentRoom.maxPlayers}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {isHost && (
                      <select
                        value={currentRoom.mode}
                        onChange={(e) => onSetRoomMode(e.target.value as RaceMode)}
                        className="h-10 px-3 rounded-xl bg-[#0b101b] border border-white/15 text-xs font-display font-bold text-white"
                      >
                        {ROOM_MODES.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.label}
                          </option>
                        ))}
                      </select>
                    )}

                    {isHost && (
                      <button
                        type="button"
                        onClick={onStartRoomRace}
                        className="min-h-[40px] px-4 rounded-xl bg-red-600 hover:bg-red-500 text-white font-display font-extrabold text-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5 fill-white" />
                        <span>{isAr ? 'انطلاق جماعي' : 'Launch Online Session'}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={onLeaveRoom}
                      className="min-h-[40px] px-3 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-400/40 text-red-200 font-display font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>{isAr ? 'مغادرة' : 'Leave'}</span>
                    </button>
                  </div>
                </div>

                {/* Roster + Room Chat */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="bg-[#0f1420] border border-white/12 rounded-xl p-3">
                    <div className="text-xs font-display font-bold text-slate-300 mb-2">
                      {isAr ? 'اللاعبون في الغرفة' : 'Drivers in Room'} ({roster.length})
                    </div>
                    <div className="space-y-1.5">
                      {roster.map((m) => (
                        <div
                          key={m.id}
                          className="px-2.5 py-2 rounded-lg bg-[#141b2b] border border-white/10 flex items-center justify-between text-xs"
                        >
                          <span className="font-semibold text-white">{m.name}</span>
                          <span className="text-[11px] font-display text-red-400">
                            {m.isHost ? (isAr ? 'المضيف' : 'HOST') : isAr ? 'سائق' : 'DRIVER'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-[#0f1420] border border-white/12 rounded-xl p-3 flex flex-col">
                    <div className="text-xs font-display font-bold text-slate-300 mb-2">
                      {isAr ? 'محادثة الغرفة' : 'Room Chat'}
                    </div>
                    <div className="flex-1 min-h-[110px] max-h-[150px] overflow-y-auto space-y-1.5 text-xs mb-2">
                      {chatMessages.length === 0 ? (
                        <div className="text-slate-500">
                          {isAr ? 'لا توجد رسائل بعد.' : 'No messages yet.'}
                        </div>
                      ) : (
                        chatMessages.map((c) => (
                          <div key={c.id} className="text-slate-200">
                            <span className="font-bold text-red-400">{c.sender}: </span>
                            <span>{c.text}</span>
                          </div>
                        ))
                      )}
                    </div>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!chatText.trim()) return;
                        onSendChat(chatText.trim());
                        setChatText('');
                      }}
                      className="flex gap-1.5"
                    >
                      <input
                        type="text"
                        value={chatText}
                        onChange={(e) => setChatText(e.target.value)}
                        placeholder={isAr ? 'اكتب رسالة...' : 'Send message...'}
                        className="flex-1 h-9 px-3 rounded-xl bg-[#0a0f1a] border border-white/12 text-xs text-white focus:outline-none focus:border-red-500"
                      />
                      <button
                        type="submit"
                        className="w-9 h-9 rounded-xl bg-red-600 hover:bg-red-500 text-white flex items-center justify-center cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {/* Create Room */}
                  <div className="bg-[#101624] border border-white/12 rounded-xl p-3.5 space-y-3">
                    <div className="text-xs font-display font-bold text-red-400">
                      {isAr ? 'إنشاء غرفة سباق جديدة' : 'CREATE ONLINE ROOM'}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {ROOM_MODES.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setCreateMode(m.id)}
                          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-display font-bold cursor-pointer ${
                            createMode === m.id
                              ? 'bg-white text-slate-950'
                              : 'bg-[#0b101b] text-slate-300 border border-white/10'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isPrivate}
                          onChange={(e) => setIsPrivate(e.target.checked)}
                          className="accent-red-500"
                        />
                        <span>{isAr ? 'غرفة خاصة (بالرمز فقط)' : 'Private (Code Only)'}</span>
                      </label>

                      <button
                        type="button"
                        disabled={!connected}
                        onClick={() => onCreateRoom(createMode, isPrivate)}
                        className={`min-h-[40px] px-4 rounded-xl font-display font-extrabold text-xs cursor-pointer ${
                          connected
                            ? 'bg-red-600 hover:bg-red-500 text-white'
                            : 'bg-[#182032] text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        {isAr ? 'إنشاء الغرفة' : 'Create Room'}
                      </button>
                    </div>
                  </div>

                  {/* Join by Code */}
                  <div className="bg-[#101624] border border-white/12 rounded-xl p-3.5 flex flex-col justify-between gap-3">
                    <div>
                      <div className="text-xs font-display font-bold text-cyan-400">
                        {isAr ? 'الانضمام برمز الغرفة' : 'JOIN BY ROOM CODE'}
                      </div>
                      <p className="mt-1 text-xs text-slate-400">
                        {isAr
                          ? 'أدخل رمز الغرفة المكون من 6 أحرف للانضمام لسباق أصدقائك.'
                          : 'Enter a 6-character room code to race live with friends.'}
                      </p>
                    </div>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (joinCode.trim()) onJoinRoom(joinCode.trim().toUpperCase());
                      }}
                      className="flex gap-2"
                    >
                      <input
                        type="text"
                        maxLength={8}
                        value={joinCode}
                        onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                        placeholder="EX: HZN42X"
                        className="flex-1 h-10 px-3 rounded-xl bg-[#0a0f1a] border border-white/15 text-sm font-display font-bold tracking-widest text-white uppercase focus:outline-none focus:border-cyan-400"
                      />
                      <button
                        type="submit"
                        disabled={!connected || !joinCode.trim()}
                        className={`min-h-[40px] px-4 rounded-xl font-display font-extrabold text-xs cursor-pointer ${
                          connected && joinCode.trim()
                            ? 'bg-cyan-400 hover:bg-cyan-300 text-slate-950'
                            : 'bg-[#182032] text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        {isAr ? 'انضمام' : 'Join'}
                      </button>
                    </form>
                  </div>
                </div>

                {/* Public Active Rooms */}
                <div className="bg-[#0f1420] border border-white/12 rounded-xl p-3.5">
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-xs font-display font-bold text-slate-200">
                      {isAr ? 'الغرف العامة المفتوحة' : 'Open Public Sessions'}
                    </span>
                    <button
                      type="button"
                      onClick={onRefreshRooms}
                      className="px-2.5 py-1 rounded-lg bg-[#161d2e] hover:bg-[#1f2940] border border-white/12 text-xs text-slate-200 flex items-center gap-1.5 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-red-400" />
                      <span>{isAr ? 'تحديث' : 'Refresh'}</span>
                    </button>
                  </div>

                  {roomsList.length === 0 ? (
                    <div className="py-6 text-center text-xs text-slate-400">
                      {isAr
                        ? 'لا توجد غرف عامة نشطة الآن — أنشئ غرفة لبدء السباق!'
                        : 'No public rooms active right now — create one above to host!'}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {roomsList.map((r) => (
                        <div
                          key={r.code}
                          className="p-3 rounded-xl bg-[#141b2b] border border-white/10 flex items-center justify-between gap-2"
                        >
                          <div>
                            <div className="font-display font-extrabold text-sm text-white">
                              {r.code} · <span className="text-red-400 uppercase">{r.mode}</span>
                            </div>
                            <div className="text-xs text-slate-400">
                              {r.hostName} · {r.playerCount}/{r.maxPlayers}
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={!connected}
                            onClick={() => onJoinRoom(r.code)}
                            className="px-3 py-1.5 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-display font-bold text-xs cursor-pointer"
                          >
                            {isAr ? 'دخول' : 'Join'}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {/* TAB 2: SERVER LEADERBOARDS */}
        {tab === 'leaderboard' && (
          <div className="mt-3.5 flex flex-col gap-3 overflow-y-auto pr-1 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {LEADERBOARD_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onSelectLeaderboardMode(m.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-display font-bold cursor-pointer ${
                      leaderboardMode === m.id
                        ? 'bg-red-600 text-white'
                        : 'bg-[#121826] border border-white/10 text-slate-300 hover:text-white'
                    }`}
                  >
                    {isAr ? m.labelAr : m.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => onRefreshLeaderboard(leaderboardMode)}
                className="px-3 py-1.5 rounded-xl bg-[#151c2c] hover:bg-[#1d273c] border border-white/12 text-xs font-display font-bold text-slate-200 flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 text-red-400" />
                <span>{isAr ? 'تحديث' : 'Refresh'}</span>
              </button>
            </div>

            <div className="bg-[#0f1420] border border-white/12 rounded-xl overflow-hidden">
              {leaderboard.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-400">
                  {isAr
                    ? 'لا توجد أرقام مسجلة لهذا النمط بعد — أكمل سباقاً لتسجيل رقمك!'
                    : 'No times recorded yet for this mode — finish an event to claim #1!'}
                </div>
              ) : (
                <div className="divide-y divide-white/8">
                  {leaderboard.map((entry, idx) => (
                    <div
                      key={entry.id}
                      className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs tabular-nums"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-6 text-center font-display font-extrabold ${
                            idx === 0
                              ? 'text-red-400'
                              : idx === 1
                                ? 'text-slate-200'
                                : idx === 2
                                  ? 'text-orange-400'
                                  : 'text-slate-500'
                          }`}
                        >
                          #{idx + 1}
                        </span>
                        <div className="min-w-0">
                          <div className="font-display font-bold text-white truncate">
                            {entry.playerName}
                          </div>
                          <div className="text-[11px] text-slate-400 truncate">{entry.carName}</div>
                        </div>
                      </div>
                      <span className="font-display font-extrabold text-emerald-400 shrink-0">
                        {entry.scoreLabel}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: DRIVER CAREER PROFILE */}
        {tab === 'profile' && (
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3 overflow-y-auto flex-1">
            {[
              { label: isAr ? 'المستوى الحالي' : 'Driver Level', value: `${level} (${currentXp}/${nextXp} XP)` },
              { label: isAr ? 'الرصيد' : 'Credits', value: `${saveData.credits.toLocaleString()} CR` },
              { label: isAr ? 'السيارات المملوكة' : 'Cars Owned', value: `${saveData.unlockedCarIds.length} / 130` },
              { label: isAr ? 'السباقات الفائزة' : 'Races Won', value: `${saveData.totalRacesWon}` },
              { label: isAr ? 'البطولات المكتملة' : 'Championships', value: `${saveData.completedChampionships}` },
              { label: isAr ? 'أسرع رادار سرعة' : 'Speed Trap PB', value: `${saveData.bestSpeedTrapKmh} km/h` },
              { label: isAr ? 'المناطق المستكشفة' : 'Biomes Visited', value: `${saveData.visitedBiomes.length} / 8` },
              { label: isAr ? 'اللوحات المخفية' : 'Secret Boards', value: `${saveData.discoveredSecrets.length} / 5` },
              { label: isAr ? 'السيارات المفضلة' : 'Favorites', value: `${saveData.favoriteCarIds.length}` },
            ].map((stat) => (
              <div
                key={stat.label}
                className="bg-[#101624] border border-white/12 rounded-xl p-3.5 tabular-nums"
              >
                <div className="text-[11px] text-slate-400">{stat.label}</div>
                <div className="mt-1 font-display font-extrabold text-base text-white">
                  {stat.value}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

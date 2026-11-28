import React, { useRef, useState } from 'react';
import {
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  Flame,
  Fuel,
  Gamepad2,
  MapPin,
  Megaphone,
  Pause,
  RotateCcw,
  SlidersHorizontal,
  Sun,
  Users,
  Volume2,
  VolumeX,
  Wrench,
} from 'lucide-react';
import { DRIFT_CHALLENGE_DURATION_MS } from '../game/RaceEngine';
import { getUiStrings } from '../game/i18n';
import { AppLanguage, HudSnapshot, InputState, SteerMode } from '../game/types';

interface RaceHudProps {
  hud: HudSnapshot;
  muted: boolean;
  language: AppLanguage;
  showTouchControls: boolean;
  steerMode: SteerMode;
  touchScale: number;
  swapTouchSides: boolean;
  onToggleTouchControls: () => void;
  onToggleSteerMode: () => void;
  onCycleWeather: () => void;
  onCycleTime: () => void;
  onToggleMute: () => void;
  onCycleCamera: () => void;
  onPause: () => void;
  onShiftUp: () => void;
  onShiftDown: () => void;
  onPlayHorn: () => void;
  onResetToRoad: () => void;
  onRefuel: () => void;
  onEnterGarage: () => void;
  onTouchInput: (partial: Partial<InputState>) => void;
}

function formatMs(ms: number): string {
  const totalSeconds = Math.max(0, ms / 1000);
  const mins = Math.floor(totalSeconds / 60);
  const secs = Math.floor(totalSeconds % 60);
  const hundredths = Math.floor((ms % 1000) / 10);
  return `${mins}:${secs.toString().padStart(2, '0')}.${hundredths.toString().padStart(2, '0')}`;
}

function formatClockHours(h: number): string {
  const hr = Math.floor(h) % 24;
  const min = Math.floor((h - Math.floor(h)) * 60);
  return `${hr.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`;
}

export const RaceHud: React.FC<RaceHudProps> = ({
  hud,
  muted,
  language,
  showTouchControls,
  steerMode,
  touchScale,
  swapTouchSides,
  onToggleTouchControls,
  onToggleSteerMode,
  onCycleWeather,
  onCycleTime,
  onToggleMute,
  onCycleCamera,
  onPause,
  onShiftUp,
  onShiftDown,
  onPlayHorn,
  onResetToRoad,
  onRefuel,
  onEnterGarage,
  onTouchInput,
}) => {
  const isAr = language === 'ar';
  const t = getUiStrings(language);
  const sliderRef = useRef<HTMLDivElement | null>(null);
  const wheelRef = useRef<HTMLDivElement | null>(null);
  const [sliderKnob, setSliderKnob] = useState(0);
  const [wheelAngleDeg, setWheelAngleDeg] = useState(0);

  // Combined open-world minimap projection
  const mapBounds = React.useMemo(() => {
    if (hud.minimapPoints.length === 0) {
      return {
        circuitPath: '',
        cityLines: [] as { x1: number; y1: number; x2: number; y2: number }[],
        toMap: (x: number, z: number) => ({ x, y: z }),
      };
    }
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    for (const p of hud.minimapPoints) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.z < minZ) minZ = p.z;
      if (p.z > maxZ) maxZ = p.z;
    }
    for (const r of hud.cityRoads) {
      minX = Math.min(minX, r.x1, r.x2);
      maxX = Math.max(maxX, r.x1, r.x2);
      minZ = Math.min(minZ, r.z1, r.z2);
      maxZ = Math.max(maxZ, r.z1, r.z2);
    }
    for (const poi of hud.poiMarkers) {
      minX = Math.min(minX, poi.x);
      maxX = Math.max(maxX, poi.x);
      minZ = Math.min(minZ, poi.z);
      maxZ = Math.max(maxZ, poi.z);
    }
    const spanX = Math.max(1, maxX - minX);
    const spanZ = Math.max(1, maxZ - minZ);
    const pad = 10;
    const size = 112;
    const scale = (size - pad * 2) / Math.max(spanX, spanZ);
    const offsetX = (size - spanX * scale) * 0.5;
    const offsetY = (size - spanZ * scale) * 0.5;

    const toMap = (x: number, z: number) => ({
      x: offsetX + (x - minX) * scale,
      y: offsetY + (z - minZ) * scale,
    });

    const d =
      hud.minimapPoints
        .map((p, i) => {
          const m = toMap(p.x, p.z);
          return `${i === 0 ? 'M' : 'L'}${m.x.toFixed(1)},${m.y.toFixed(1)}`;
        })
        .join(' ') + ' Z';

    const cityLines = hud.cityRoads.map((r) => {
      const a = toMap(r.x1, r.z1);
      const b = toMap(r.x2, r.z2);
      return { x1: a.x, y1: a.y, x2: b.x, y2: b.y };
    });

    return { circuitPath: d, cityLines, toMap };
  }, [hud.minimapPoints, hud.cityRoads, hud.poiMarkers]);

  const bindHold = (key: keyof InputState) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      onTouchInput({ [key]: true });
    },
    onPointerUp: (e: React.PointerEvent) => {
      e.preventDefault();
      onTouchInput({ [key]: false });
    },
    onPointerCancel: (e: React.PointerEvent) => {
      e.preventDefault();
      onTouchInput({ [key]: false });
    },
  });

  const handleSliderMove = (clientX: number) => {
    const el = sliderRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const norm = ((clientX - rect.left) / rect.width) * 2 - 1;
    const clamped = Math.max(-1, Math.min(1, norm));
    setSliderKnob(clamped);
    onTouchInput({ steerAnalog: clamped });
  };

  const handleWheelMove = (clientX: number, clientY: number) => {
    const el = wheelRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    const dx = clientX - cx;
    const dy = clientY - cy;
    // Top of wheel = 0 deg, right = +90, left = -90
    const rad = Math.atan2(dx, -dy);
    const deg = Math.max(-110, Math.min(110, (rad * 180) / Math.PI));
    const norm = Math.max(-1, Math.min(1, deg / 85));
    setWheelAngleDeg(deg);
    onTouchInput({ steerAnalog: norm });
  };

  const rpmArcLength = 157;
  const rpmDashOffset = rpmArcLength * (1 - hud.rpmRatio);
  const needleAngleDeg = -90 + hud.rpmRatio * 180;
  const driftRemainingMs = Math.max(0, DRIFT_CHALLENGE_DURATION_MS - hud.totalTimeMs);
  const showWindshieldDrops =
    hud.cameraMode === 'cockpit' &&
    (hud.weather === 'rain' || hud.weather === 'storm' || hud.weather === 'snow');

  const steeringZone = showTouchControls ? (
    steerMode === 'wheel' ? (
      <div
        ref={wheelRef}
        onPointerDown={(e) => {
          e.preventDefault();
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          handleWheelMove(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if ((e.currentTarget as HTMLElement).hasPointerCapture(e.pointerId)) {
            handleWheelMove(e.clientX, e.clientY);
          }
        }}
        onPointerUp={(e) => {
          e.preventDefault();
          setWheelAngleDeg(0);
          onTouchInput({ steerAnalog: 0 });
        }}
        onPointerCancel={(e) => {
          e.preventDefault();
          setWheelAngleDeg(0);
          onTouchInput({ steerAnalog: 0 });
        }}
        style={{ transform: `scale(${touchScale})` }}
        className="pointer-events-auto touch-pedal w-[124px] h-[124px] rounded-full bg-[#0a0d14]/82 border border-white/20 flex items-center justify-center shadow-xl origin-bottom-left"
      >
        <svg
          viewBox="0 0 100 100"
          className="w-[104px] h-[104px] pointer-events-none"
          style={{ transform: `rotate(${wheelAngleDeg}deg)` }}
        >
          <circle cx="50" cy="50" r="40" fill="none" stroke="#cbd5e1" strokeWidth="10" />
          <path d="M 38 12 A 40 40 0 0 1 62 12" fill="none" stroke="#EF4444" strokeWidth="10" />
          <line x1="14" y1="50" x2="86" y2="50" stroke="#475569" strokeWidth="9" strokeLinecap="round" />
          <line x1="50" y1="50" x2="50" y2="86" stroke="#475569" strokeWidth="9" strokeLinecap="round" />
          <circle cx="50" cy="50" r="12" fill="#0f172a" stroke="#EF4444" strokeWidth="2.5" />
        </svg>
      </div>
    ) : steerMode === 'slider' ? (
      <div
        ref={sliderRef}
        onPointerDown={(e) => {
          e.preventDefault();
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          handleSliderMove(e.clientX);
        }}
        onPointerMove={(e) => {
          if ((e.currentTarget as HTMLElement).hasPointerCapture(e.pointerId)) {
            handleSliderMove(e.clientX);
          }
        }}
        onPointerUp={(e) => {
          e.preventDefault();
          setSliderKnob(0);
          onTouchInput({ steerAnalog: 0 });
        }}
        onPointerCancel={(e) => {
          e.preventDefault();
          setSliderKnob(0);
          onTouchInput({ steerAnalog: 0 });
        }}
        style={{ transform: `scale(${touchScale})` }}
        className="pointer-events-auto touch-pedal relative w-[166px] sm:w-[190px] h-[72px] rounded-2xl bg-[#0a0d14]/86 border border-white/20 flex items-center justify-center px-3 shadow-lg origin-bottom-left"
      >
        <div className="w-full h-2 rounded-full bg-slate-800 relative">
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-4 bg-white/30 rounded-full" />
        </div>
        <div
          className="absolute w-12 h-12 rounded-xl bg-red-600 border border-red-300 text-white font-display font-extrabold text-xs flex items-center justify-center shadow-md pointer-events-none"
          style={{
            transform: `translateX(${sliderKnob * 52}px)`,
          }}
        >
          <ChevronLeft className="w-4 h-4" />
          <ChevronRight className="w-4 h-4" />
        </div>
      </div>
    ) : (
      <div
        style={{ transform: `scale(${touchScale})` }}
        className="pointer-events-auto flex items-center gap-2.5 touch-pedal origin-bottom-left"
      >
        <button
          type="button"
          aria-label="Steer Left"
          {...bindHold('steerLeft')}
          className="w-[66px] h-[66px] sm:w-[74px] sm:h-[74px] rounded-2xl bg-[#0a0d14]/84 active:bg-red-600 active:text-white border border-white/20 text-white flex items-center justify-center shadow-lg transition-colors"
        >
          <ChevronLeft className="w-8 h-8" />
        </button>
        <button
          type="button"
          aria-label="Steer Right"
          {...bindHold('steerRight')}
          className="w-[66px] h-[66px] sm:w-[74px] sm:h-[74px] rounded-2xl bg-[#0a0d14]/84 active:bg-red-600 active:text-white border border-white/20 text-white flex items-center justify-center shadow-lg transition-colors"
        >
          <ChevronRight className="w-8 h-8" />
        </button>
      </div>
    )
  ) : (
    <div className="w-12" />
  );

  const pedalsZone = showTouchControls ? (
    <div
      style={{ transform: `scale(${touchScale})` }}
      className="pointer-events-auto flex items-end gap-2 touch-pedal origin-bottom-right"
    >
      <div className="flex flex-col gap-2">
        <button
          type="button"
          aria-label="Nitro Boost"
          {...bindHold('nitro')}
          className="w-[62px] h-[54px] sm:w-[68px] sm:h-[58px] rounded-2xl bg-cyan-950/92 active:bg-cyan-400 active:text-slate-950 border border-cyan-400/55 text-cyan-300 font-display font-bold text-[11px] flex flex-col items-center justify-center shadow-lg"
        >
          <Flame className="w-4 h-4 mb-0.5" />
          <span>NITRO</span>
        </button>

        <div className="flex gap-1.5">
          <button
            type="button"
            aria-label="Handbrake Drift"
            {...bindHold('drift')}
            className="w-[46px] h-[54px] sm:w-[50px] sm:h-[58px] rounded-2xl bg-[#111622]/90 active:bg-white active:text-slate-950 border border-white/25 text-slate-200 font-display font-bold text-[10px] flex items-center justify-center shadow-lg"
          >
            DRIFT
          </button>

          <button
            type="button"
            aria-label="Brake"
            {...bindHold('brake')}
            className="w-[54px] h-[54px] sm:w-[58px] sm:h-[58px] rounded-2xl bg-[#181014]/90 active:bg-red-600 active:text-white border border-red-400/45 text-red-200 font-display font-bold text-[11px] flex items-center justify-center shadow-lg"
          >
            BRAKE
          </button>
        </div>
      </div>

      <button
        type="button"
        aria-label="Accelerate"
        {...bindHold('throttle')}
        className="w-[70px] h-[116px] sm:w-[78px] sm:h-[124px] rounded-2xl bg-red-600/92 active:bg-red-500 border border-red-400/70 text-white font-display font-extrabold text-sm tracking-wide flex flex-col items-center justify-center shadow-lg"
      >
        <span>GAS</span>
      </button>
    </div>
  ) : (
    <div className="w-12" />
  );

  return (
    <div className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between p-3 sm:p-5">
      {/* Cockpit Windshield Raindrops / Snowflakes Overlay (zero backdrop-blur) */}
      {showWindshieldDrops && (
        <svg
          viewBox="0 0 1000 560"
          preserveAspectRatio="none"
          className="fixed inset-0 w-full h-full pointer-events-none opacity-65"
          aria-hidden="true"
        >
          {[
            [95, 110, 4], [142, 220, 6], [210, 82, 5], [265, 310, 4.5], [320, 145, 5.5],
            [390, 260, 4], [455, 95, 6], [530, 188, 5], [610, 120, 4.5], [685, 295, 6],
            [740, 155, 5], [815, 235, 4.5], [885, 105, 5.5], [935, 280, 4], [175, 410, 5],
            [360, 390, 4.5], [580, 425, 5.5], [770, 385, 5], [905, 415, 4],
          ].map(([cx, cy, r], i) => (
            <g key={i}>
              <ellipse
                cx={cx}
                cy={cy}
                rx={r}
                ry={hud.weather === 'snow' ? r : r * 1.45}
                fill={hud.weather === 'snow' ? 'rgba(241,245,249,0.5)' : 'rgba(226,232,240,0.34)'}
                stroke="rgba(255,255,255,0.45)"
                strokeWidth="0.9"
              />
              <circle cx={cx - r * 0.28} cy={cy - r * 0.35} r={r * 0.28} fill="rgba(255,255,255,0.75)" />
            </g>
          ))}
        </svg>
      )}

      {/* Top Perimeter Row */}
      <div className="flex items-start justify-between gap-2.5">
        {/* Top-Left: Open-World Minimap + Telemetry + Live Standings */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-3 bg-[#0a0d14]/88 border border-white/15 rounded-2xl px-3 py-2 shadow-xl">
            <svg viewBox="0 0 112 112" className="w-16 h-16 sm:w-20 sm:h-20 shrink-0" aria-hidden="true">
              {mapBounds.cityLines.map((l, idx) => (
                <line
                  key={idx}
                  x1={l.x1}
                  y1={l.y1}
                  x2={l.x2}
                  y2={l.y2}
                  stroke="rgba(148,163,184,0.34)"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
              ))}
              <path
                d={mapBounds.circuitPath}
                fill="none"
                stroke="rgba(255,255,255,0.45)"
                strokeWidth="4.6"
                strokeLinejoin="round"
              />
              {hud.poiMarkers.map((poi, idx) => {
                const m = mapBounds.toMap(poi.x, poi.z);
                const fill =
                  poi.kind === 'garage'
                    ? '#10B981'
                    : poi.kind === 'fuel'
                      ? '#F97316'
                      : poi.kind === 'secret'
                        ? '#E879F9'
                        : '#38BDF8';
                return <circle key={`poi-${idx}`} cx={m.x} cy={m.y} r="2.6" fill={fill} />;
              })}
              {hud.speedTraps.map((tTrap, idx) => {
                const m = mapBounds.toMap(tTrap.x, tTrap.z);
                return (
                  <rect
                    key={idx}
                    x={m.x - 2.3}
                    y={m.y - 2.3}
                    width="4.6"
                    height="4.6"
                    rx="1"
                    fill="#06B6D4"
                  />
                );
              })}
              {hud.racerDots.map((dot, idx) => {
                const m = mapBounds.toMap(dot.x, dot.z);
                return (
                  <circle
                    key={idx}
                    cx={m.x}
                    cy={m.y}
                    r={dot.isPlayer ? 5.0 : dot.isRemote ? 4.2 : 3.4}
                    fill={dot.isPlayer ? '#EF4444' : dot.color}
                    stroke={dot.isRemote ? '#22D3EE' : '#FFFFFF'}
                    strokeWidth="1.2"
                  />
                );
              })}
            </svg>

            <div className="flex flex-col tabular-nums min-w-[104px]">
              <div className="flex items-center gap-1.5 text-[11px] font-display font-bold text-red-400 truncate">
                <MapPin className="w-3 h-3 shrink-0" />
                <span className="truncate">{hud.biome}</span>
              </div>

              {hud.mode === 'circuit' ? (
                <>
                  <div className="flex items-baseline gap-2.5 mt-0.5">
                    <div>
                      <span className="text-xl font-display font-extrabold text-white">{hud.position}</span>
                      <span className="text-xs font-display text-slate-400">/{hud.totalRacers}</span>
                    </div>
                    <div className="text-xs font-display font-bold text-slate-200">
                      LAP {hud.lap}/{hud.totalLaps}
                    </div>
                  </div>
                  <div className="text-sm font-display font-bold text-white">{formatMs(hud.lapTimeMs)}</div>
                </>
              ) : hud.mode === 'sprint' || hud.mode === 'offroad' || hud.mode === 'mountain' || hud.mode === 'drag' ? (
                <>
                  <div className="flex items-baseline gap-2.5 mt-0.5">
                    <div>
                      <span className="text-xl font-display font-extrabold text-white">{hud.position}</span>
                      <span className="text-xs font-display text-slate-400">/{hud.totalRacers}</span>
                    </div>
                    <div className="text-xs font-display font-bold text-red-300">
                      {hud.sprintProgressPct}%
                    </div>
                  </div>
                  <div className="text-sm font-display font-bold text-white">{formatMs(hud.totalTimeMs)}</div>
                </>
              ) : hud.mode === 'timetrial' ? (
                <>
                  <div className="text-xs font-display font-bold text-slate-200 mt-0.5">
                    TIME TRIAL · LAP {hud.lap}
                  </div>
                  <div className="text-sm font-display font-bold text-white">{formatMs(hud.lapTimeMs)}</div>
                  <div className="text-[11px] text-slate-400">
                    {hud.bestLapMs !== null ? `Best ${formatMs(hud.bestLapMs)}` : 'Clean Hotlap'}
                  </div>
                </>
              ) : hud.mode === 'drift' ? (
                <>
                  <div className="text-xs font-display font-bold text-red-400 mt-0.5">
                    DRIFT {formatMs(driftRemainingMs)}
                  </div>
                  <div className="text-base font-display font-extrabold text-white">
                    {hud.skillScore.toLocaleString()} PTS
                  </div>
                </>
              ) : (
                <>
                  <div className="text-xs font-display font-bold text-slate-200 mt-0.5">
                    FREE ROAM
                  </div>
                  <div className="text-sm font-display font-bold text-white">
                    {hud.skillScore.toLocaleString()} PTS
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {hud.isOffroad ? 'OFF-ROAD DIRT' : 'ASPHALT ROAD'}
                  </div>
                </>
              )}

              {hud.championship && (
                <div className="text-[10px] font-display font-bold text-emerald-400 mt-0.5">
                  CUP R{hud.championship.round}/{hud.championship.totalRounds} · {hud.championship.playerPoints} pts
                </div>
              )}
              {hud.onlineRoomCode && (
                <div className="flex items-center gap-1 text-[10px] font-display font-bold text-cyan-300 mt-0.5">
                  <Users className="w-3 h-3" />
                  <span>
                    {hud.onlineRoomCode} ({hud.onlinePlayerCount})
                  </span>
                </div>
              )}
            </div>
          </div>

          {hud.standingsRows.length > 1 && (
            <div className="hidden sm:flex flex-col gap-0.5 bg-[#0a0d14]/84 border border-white/12 rounded-xl px-2.5 py-2 w-[210px] text-[11px] tabular-nums shadow-lg">
              {hud.standingsRows.slice(0, 4).map((row) => (
                <div
                  key={`${row.position}-${row.name}`}
                  className={`flex items-center justify-between px-1.5 py-0.5 rounded ${
                    row.isPlayer ? 'bg-red-600/85 text-white font-bold' : 'text-slate-300'
                  }`}
                >
                  <span className="truncate">
                    <span className="font-display font-extrabold mr-1.5">{row.position}</span>
                    {row.name}
                  </span>
                  <span className="text-[10px] opacity-85 shrink-0">{row.gapLabel}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Top-Right Controls */}
        <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onPlayHorn}
            title={t.horn}
            aria-label={t.horn}
            className="min-w-[40px] min-h-[40px] px-2.5 rounded-xl bg-[#0a0d14]/88 border border-white/15 text-slate-100 hover:bg-[#141a28] flex items-center justify-center cursor-pointer"
          >
            <Megaphone className="w-4 h-4 text-amber-400" />
          </button>

          <button
            type="button"
            onClick={onResetToRoad}
            title={t.resetRoad}
            aria-label={t.resetRoad}
            className="min-w-[40px] min-h-[40px] px-2.5 rounded-xl bg-[#0a0d14]/88 border border-white/15 text-slate-100 hover:bg-[#141a28] flex items-center justify-center cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-cyan-400" />
          </button>

          <button
            type="button"
            onClick={onCycleWeather}
            title={`Weather: ${hud.weather}`}
            aria-label="Cycle weather"
            className="min-w-[40px] min-h-[40px] px-2.5 rounded-xl bg-[#0a0d14]/88 border border-white/15 text-slate-100 hover:bg-[#141a28] flex items-center justify-center gap-1.5 text-xs font-display font-bold capitalize cursor-pointer"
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
          </button>

          <button
            type="button"
            onClick={onCycleTime}
            title={`Time: ${hud.timePreset}`}
            aria-label="Cycle time of day"
            className="min-w-[40px] min-h-[40px] px-2.5 rounded-xl bg-[#0a0d14]/88 border border-white/15 text-slate-100 hover:bg-[#141a28] flex items-center justify-center gap-1.5 text-xs font-display font-bold tabular-nums cursor-pointer"
          >
            <Clock className="w-4 h-4 text-red-400" />
            <span className="hidden md:inline">{formatClockHours(hud.timeOfDayHours)}</span>
          </button>

          {showTouchControls && (
            <button
              type="button"
              onClick={onToggleSteerMode}
              title={`Steering: ${steerMode}`}
              aria-label="Toggle steering control style"
              className="min-w-[40px] min-h-[40px] px-2.5 rounded-xl bg-[#0a0d14]/88 border border-white/15 text-slate-100 hover:bg-[#141a28] flex items-center justify-center gap-1 text-xs font-display font-bold cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4 text-red-400" />
              <span className="hidden md:inline capitalize">{steerMode}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleTouchControls}
            aria-label="Toggle touch controls"
            title="Toggle touch controls"
            className={`min-w-[40px] min-h-[40px] px-2.5 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
              showTouchControls
                ? 'bg-red-600/25 border-red-400/60 text-red-200'
                : 'bg-[#0a0d14]/88 border-white/15 text-slate-200 hover:bg-[#141a28]'
            }`}
          >
            <Gamepad2 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onCycleCamera}
            aria-label="Switch camera view"
            title={`Camera: ${hud.cameraMode}`}
            className="min-w-[40px] min-h-[40px] px-2.5 rounded-xl bg-[#0a0d14]/88 border border-white/15 text-slate-100 hover:bg-[#141a28] flex items-center gap-1.5 text-xs font-semibold uppercase cursor-pointer"
          >
            <Camera className="w-4 h-4 text-red-400" />
            <span className="hidden sm:inline">{hud.cameraMode}</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            className="min-w-[40px] min-h-[40px] rounded-xl bg-[#0a0d14]/88 border border-white/15 text-slate-100 hover:bg-[#141a28] flex items-center justify-center cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-red-400" />}
          </button>

          <button
            type="button"
            onClick={onPause}
            aria-label="Pause race"
            className="min-w-[40px] min-h-[40px] rounded-xl bg-[#0a0d14]/88 border border-white/15 text-slate-100 hover:bg-[#141a28] flex items-center justify-center cursor-pointer"
          >
            <Pause className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Center Alerts & World Prompts */}
      <div className="flex flex-col items-center justify-center gap-2 my-auto">
        {hud.phase === 'countdown' && (
          <div className="font-display font-extrabold text-6xl sm:text-7xl text-white drop-shadow-[0_6px_24px_rgba(0,0,0,0.85)] tracking-wider">
            {hud.countdownValue > 0 ? hud.countdownValue : 'GO!'}
          </div>
        )}

        {hud.wrongWay && hud.phase === 'playing' && (
          <div className="px-4 py-1.5 rounded-lg bg-red-600/92 border border-red-300/40 font-display font-extrabold text-sm tracking-widest text-white">
            {t.wrongWay}
          </div>
        )}

        {hud.phase === 'playing' && (hud.drifting || hud.skillBanner) && (
          <div className="px-4 py-1.5 rounded-xl bg-[#0a0d14]/88 border border-red-500/60 font-display font-bold text-sm text-white tabular-nums shadow-lg">
            {hud.drifting && hud.driftPointsPending > 0
              ? `DRIFTING · +${hud.driftPointsPending}`
              : hud.skillBanner}
          </div>
        )}

        {hud.phase === 'playing' && hud.nearGasStation && (
          <button
            type="button"
            onClick={onRefuel}
            className="pointer-events-auto px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-display font-extrabold text-xs flex items-center gap-2 shadow-xl cursor-pointer"
          >
            <Fuel className="w-4 h-4" />
            <span>{t.refuelPrompt}</span>
          </button>
        )}

        {hud.phase === 'playing' && hud.nearGarage && (
          <button
            type="button"
            onClick={onEnterGarage}
            className="pointer-events-auto px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display font-extrabold text-xs flex items-center gap-2 shadow-xl cursor-pointer"
          >
            <Wrench className="w-4 h-4" />
            <span>{t.enterGarage}</span>
          </button>
        )}
      </div>

      {/* Bottom Perimeter: Steering + Center Tachometer/Fuel + Pedals */}
      <div className="flex items-end justify-between gap-2 sm:gap-4">
        {swapTouchSides ? pedalsZone : steeringZone}

        {/* Center Crimson-Red & White Tachometer + Active Car Name */}
        <div className="mx-auto bg-[#0a0d14]/88 border border-red-500/30 rounded-2xl px-3.5 py-2 flex flex-col items-center min-w-[178px] sm:min-w-[216px] shadow-xl">
          <div className="text-[10px] font-display font-bold text-slate-300 tracking-wide truncate max-w-[190px] mb-0.5">
            {hud.carName}
          </div>

          <div className="flex items-center gap-2 w-full justify-center">
            {hud.manualGearbox && (
              <button
                type="button"
                onClick={onShiftDown}
                aria-label="Shift Down"
                className="pointer-events-auto w-7 h-7 rounded-lg bg-[#161e2e] hover:bg-[#232f47] border border-white/15 text-slate-200 flex items-center justify-center cursor-pointer"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            )}

            <div className="relative w-34 h-16 sm:w-38 sm:h-[70px] flex items-end justify-center">
              <svg viewBox="0 0 120 68" className="absolute inset-0 w-full h-full overflow-visible">
                <path
                  d="M 10 60 A 50 50 0 0 1 110 60"
                  fill="none"
                  stroke="rgba(255,255,255,0.14)"
                  strokeWidth="8"
                  strokeLinecap="round"
                />
                <path
                  d="M 98 27 A 50 50 0 0 1 110 60"
                  fill="none"
                  stroke="rgba(239,68,68,0.45)"
                  strokeWidth="8"
                  strokeLinecap="round"
                />
                <path
                  d="M 10 60 A 50 50 0 0 1 110 60"
                  fill="none"
                  stroke={hud.rpmRatio > 0.85 ? '#FFFFFF' : '#EF4444'}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={rpmArcLength}
                  strokeDashoffset={rpmDashOffset}
                />
                <g transform={`translate(60, 60) rotate(${needleAngleDeg})`}>
                  <line x1="0" y1="0" x2="0" y2="-44" stroke="#EF4444" strokeWidth="2.4" strokeLinecap="round" />
                  <circle cx="0" cy="0" r="4" fill="#FFFFFF" stroke="#EF4444" strokeWidth="1.8" />
                </g>
              </svg>
              <div className="flex items-baseline gap-1.5 z-10 pb-0.5">
                <span className="font-display font-extrabold text-2xl sm:text-3xl text-white tabular-nums leading-none">
                  {hud.speedKmh}
                </span>
                <span className="text-[10px] font-display font-semibold text-slate-400">KM/H</span>
              </div>
            </div>

            {hud.manualGearbox && (
              <button
                type="button"
                onClick={onShiftUp}
                aria-label="Shift Up"
                className="pointer-events-auto w-7 h-7 rounded-lg bg-[#161e2e] hover:bg-[#232f47] border border-white/15 text-red-400 flex items-center justify-center cursor-pointer"
              >
                <ChevronUp className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="w-full mt-1 flex items-center gap-2">
            <span className="font-display font-extrabold text-xs text-red-400 tabular-nums w-8">
              G{hud.gear}
              {hud.manualGearbox ? 'M' : ''}
            </span>
            <div className="flex-1 h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className={`h-full transition-all duration-75 ${
                  hud.nitroActive ? 'bg-cyan-300' : 'bg-cyan-500'
                }`}
                style={{ width: `${hud.nitro}%` }}
              />
            </div>
            <span className="font-display text-[10px] text-cyan-300 tabular-nums w-7 text-right">
              {hud.nitro}%
            </span>
          </div>

          <div className="w-full mt-1 flex items-center gap-2">
            <Fuel className="w-3 h-3 text-orange-400 shrink-0" />
            <div className="flex-1 h-1.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className={`h-full transition-all duration-150 ${
                  hud.fuel < 20 ? 'bg-red-500' : 'bg-orange-400'
                }`}
                style={{ width: `${hud.fuel}%` }}
              />
            </div>
            <span className="font-display text-[10px] text-orange-300 tabular-nums w-7 text-right">
              {hud.fuel}%
            </span>
          </div>
        </div>

        {swapTouchSides ? steeringZone : pedalsZone}
      </div>
    </div>
  );
};

import { useCallback, useEffect, useRef, useState } from 'react';
import { RaceEngine, RaceEngineEvent } from './game/RaceEngine';
import { CAR_CATALOG } from './game/carsCatalog';
import { OnlineClient, RoomChatMessage, RoomRosterMember } from './game/onlineClient';
import {
  MISSIONS,
  applyCustomization,
  getDefaultCustomization,
  loadSaveData,
  persistSaveData,
} from './game/progression';
import {
  AIDifficulty,
  CarCustomization,
  GameSettings,
  HudSnapshot,
  InputState,
  LeaderboardEntry,
  PlayerSaveData,
  RaceMode,
  RoomSummary,
  SteerMode,
  TimePreset,
  WeatherMode,
} from './game/types';
import { TitleScreen } from './components/TitleScreen';
import { RaceHud } from './components/RaceHud';
import { PauseFinishModal } from './components/PauseFinishModal';
import { SettingsModal } from './components/SettingsModal';
import { EventsModal } from './components/EventsModal';
import { MultiplayerModal } from './components/MultiplayerModal';

const INITIAL_HUD: HudSnapshot = {
  phase: 'title',
  mode: 'freeroam',
  carName: CAR_CATALOG[0].name,
  speedKmh: 0,
  rpmRatio: 0.14,
  gear: 1,
  manualGearbox: false,
  nitro: 100,
  nitroActive: false,
  fuel: 100,
  drifting: false,
  driftPointsPending: 0,
  skillBanner: null,
  skillScore: 0,
  position: 1,
  totalRacers: 1,
  lap: 1,
  totalLaps: 0,
  lapTimeMs: 0,
  bestLapMs: null,
  totalTimeMs: 0,
  sprintProgressPct: 0,
  countdownValue: 3,
  cameraMode: 'chase',
  wrongWay: false,
  biome: 'Horizon Festival',
  isOffroad: false,
  timeOfDayHours: 15.2,
  weather: 'clear',
  timePreset: 'auto',
  nearGarage: false,
  nearGasStation: false,
  garageInteriorView: false,
  championship: null,
  onlineRoomCode: null,
  onlinePlayerCount: 1,
  minimapPoints: [],
  cityRoads: [],
  speedTraps: [],
  poiMarkers: [],
  racerDots: [],
  standingsRows: [],
};

const WEATHER_ORDER: WeatherMode[] = ['clear', 'cloudy', 'rain', 'storm', 'fog', 'snow'];
const TIME_ORDER: TimePreset[] = ['auto', 'dawn', 'day', 'sunset', 'night'];
const STEER_ORDER: SteerMode[] = ['buttons', 'wheel', 'slider'];

function formatScoreTime(ms: number): string {
  const totalSeconds = Math.max(0, ms / 1000);
  const mins = Math.floor(totalSeconds / 60);
  const secs = Math.floor(totalSeconds % 60);
  const hundredths = Math.floor((ms % 1000) / 10);
  return `${mins}:${secs.toString().padStart(2, '0')}.${hundredths.toString().padStart(2, '0')}`;
}

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<RaceEngine | null>(null);
  const onlineRef = useRef<OnlineClient | null>(null);

  const [saveData, setSaveData] = useState<PlayerSaveData>(() => loadSaveData());
  const saveRef = useRef(saveData);
  saveRef.current = saveData;

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [mode, setMode] = useState<RaceMode>('freeroam');
  const [weather, setWeather] = useState<WeatherMode>('clear');
  const [timePreset, setTimePreset] = useState<TimePreset>('auto');
  const [muted, setMuted] = useState<boolean>(false);
  const [lastReward, setLastReward] = useState<{ cr: number; xp: number } | null>(null);
  const [transitionFade, setTransitionFade] = useState(false);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [eventsOpen, setEventsOpen] = useState(false);
  const [onlineOpen, setOnlineOpen] = useState(false);

  const [onlineConnected, setOnlineConnected] = useState(false);
  const [offlineReason, setOfflineReason] = useState<string | null>(null);
  const [currentRoom, setCurrentRoom] = useState<RoomSummary | null>(null);
  const [roster, setRoster] = useState<RoomRosterMember[]>([]);
  const [chatMessages, setChatMessages] = useState<RoomChatMessage[]>([]);
  const [roomError, setRoomError] = useState<string | null>(null);
  const [roomsList, setRoomsList] = useState<RoomSummary[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [leaderboardMode, setLeaderboardMode] = useState<RaceMode>('circuit');

  const [showTouchControls, setShowTouchControls] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 1024;
  });

  // Persist save state cleanly on changes
  useEffect(() => {
    persistSaveData(saveData);
  }, [saveData]);

  // Event handler for career missions, secrets, speed traps, biomes & race payouts
  const handleGameEvent = useCallback((ev: RaceEngineEvent) => {
    setSaveData((prev) => {
      const missions = { ...prev.missions };
      const ensureMission = (id: string) =>
        missions[id] ? { ...missions[id] } : { progress: 0, claimed: false };

      if (ev.type === 'race_finish') {
        let cr = 5000;
        let xp = 180;
        let racesWon = prev.totalRacesWon;
        let completedChampionships = prev.completedChampionships;

        if (
          ev.mode === 'circuit' ||
          ev.mode === 'sprint' ||
          ev.mode === 'offroad' ||
          ev.mode === 'mountain'
        ) {
          cr = ev.position === 1 ? 19500 : ev.position === 2 ? 12500 : ev.position === 3 ? 8500 : 5000;
          xp = ev.position === 1 ? 480 : 250;
          if (ev.position === 1) {
            racesWon += 1;
            const m = ensureMission('first-win');
            m.progress = Math.max(m.progress, 1);
            missions['first-win'] = m;
          }
        } else if (ev.mode === 'drag') {
          cr = ev.position === 1 ? 14000 : 6500;
          xp = ev.position === 1 ? 360 : 200;
          if (ev.position === 1) racesWon += 1;
        } else if (ev.mode === 'timetrial') {
          cr = 8500;
          xp = 260;
        } else if (ev.mode === 'drift') {
          cr = 4000 + Math.round(ev.skillScore * 1.4);
          xp = 180 + Math.round(ev.skillScore * 0.05);
        }

        if (ev.championshipCompleted) {
          completedChampionships += 1;
          cr += ev.championshipWinner ? 32000 : 12000;
          xp += ev.championshipWinner ? 750 : 300;
          const mc = ensureMission('championship-cup');
          mc.progress = Math.max(mc.progress, 1);
          missions['championship-cup'] = mc;
        }

        // Submit score/time to real server leaderboard if applicable
        const activeBase = CAR_CATALOG.find((c) => c.id === prev.selectedCarId) || CAR_CATALOG[0];
        if (ev.mode === 'drift' && ev.skillScore > 0) {
          void onlineRef.current?.submitLeaderboardScore({
            playerName: prev.settings.playerName,
            carName: activeBase.name,
            mode: 'drift',
            scoreLabel: `${ev.skillScore.toLocaleString()} PTS`,
            numericValue: ev.skillScore,
          });
        } else if (
          (ev.mode === 'circuit' ||
            ev.mode === 'sprint' ||
            ev.mode === 'drag' ||
            ev.mode === 'offroad' ||
            ev.mode === 'mountain') &&
          ev.totalTimeMs > 0
        ) {
          void onlineRef.current?.submitLeaderboardScore({
            playerName: prev.settings.playerName,
            carName: activeBase.name,
            mode: ev.mode,
            scoreLabel: formatScoreTime(ev.totalTimeMs),
            numericValue: ev.totalTimeMs,
          });
        } else if (ev.mode === 'timetrial' && ev.bestLapMs && ev.bestLapMs > 0) {
          void onlineRef.current?.submitLeaderboardScore({
            playerName: prev.settings.playerName,
            carName: activeBase.name,
            mode: 'timetrial',
            scoreLabel: formatScoreTime(ev.bestLapMs),
            numericValue: ev.bestLapMs,
          });
        }

        setLastReward({ cr, xp });
        return {
          ...prev,
          credits: prev.credits + cr,
          xp: prev.xp + xp,
          totalRacesWon: racesWon,
          completedChampionships,
          missions,
        };
      }

      if (ev.type === 'drift_banked') {
        const m = ensureMission('drift-king');
        m.progress += ev.points;
        missions['drift-king'] = m;
        return { ...prev, missions };
      }

      if (ev.type === 'speed_trap') {
        const m = ensureMission('speed-trap');
        m.progress = Math.max(m.progress, ev.speedKmh);
        missions['speed-trap'] = m;
        return {
          ...prev,
          bestSpeedTrapKmh: Math.max(prev.bestSpeedTrapKmh, ev.speedKmh),
          missions,
        };
      }

      if (ev.type === 'biome_visit') {
        const visited = prev.visitedBiomes.includes(ev.biome)
          ? prev.visitedBiomes
          : [...prev.visitedBiomes, ev.biome];
        const m = ensureMission('world-explorer');
        m.progress = Math.max(m.progress, visited.length);
        missions['world-explorer'] = m;
        return { ...prev, visitedBiomes: visited, missions };
      }

      if (ev.type === 'secret_found') {
        if (prev.discoveredSecrets.includes(ev.secretId)) return prev;
        const discoveredSecrets = [...prev.discoveredSecrets, ev.secretId];
        const m = ensureMission('secret-hunter');
        m.progress = Math.max(m.progress, discoveredSecrets.length);
        missions['secret-hunter'] = m;
        return {
          ...prev,
          credits: prev.credits + 5000,
          xp: prev.xp + 150,
          discoveredSecrets,
          missions,
        };
      }

      if (ev.type === 'enter_garage') {
        engineRef.current?.returnToTitle();
        return prev;
      }

      if (ev.type === 'airborne') {
        const m = ensureMission('airborne-ace');
        m.progress = Math.max(m.progress, 1);
        missions['airborne-ace'] = m;
        return { ...prev, missions };
      }

      if (ev.type === 'distance_tick') {
        let changed = false;
        if (ev.isNight) {
          const m = ensureMission('night-runner');
          m.progress += ev.meters;
          missions['night-runner'] = m;
          changed = true;
        }
        if (ev.isRaining) {
          const m = ensureMission('storm-chaser');
          m.progress += ev.meters;
          missions['storm-chaser'] = m;
          changed = true;
        }
        return changed ? { ...prev, missions } : prev;
      }

      return prev;
    });
  }, []);

  // Mount Three.js RaceEngine once inside isolated container
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const initialSave = loadSaveData();
    const baseCar = CAR_CATALOG.find((c) => c.id === initialSave.selectedCarId) || CAR_CATALOG[0];
    const customizedCar = applyCustomization(baseCar, initialSave.customizations[baseCar.id]);

    const engine = new RaceEngine(
      container,
      (snapshot) => setHud(snapshot),
      undefined,
      handleGameEvent,
    );
    engine.setCarSpec(customizedCar);
    engine.setMode('freeroam');
    engine.setAIDifficulty(initialSave.settings.aiDifficulty);
    engine.applyGranularSettings(initialSave.settings);
    engine.setManualGearbox(initialSave.settings.manualGearbox);
    engine.setDiscoveredSecrets(initialSave.discoveredSecrets);
    engine.setAudioVolumes(
      initialSave.settings.masterVolume,
      initialSave.settings.engineVolume,
      initialSave.settings.sfxVolume,
      initialSave.settings.musicVolume,
    );
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [handleGameEvent]);

  // Mount OnlineClient for real WebSocket rooms + leaderboards
  useEffect(() => {
    const client = new OnlineClient();
    onlineRef.current = client;
    let initialRoomTried = false;

    client.setCallbacks({
      onConnectionChange: (connected, reason) => {
        setOnlineConnected(connected);
        setOfflineReason(reason);
        if (connected && !initialRoomTried) {
          initialRoomTried = true;
          const params = new URLSearchParams(window.location.search);
          const roomCode = params.get('room');
          if (roomCode && roomCode.trim()) {
            const s = saveRef.current;
            const base = CAR_CATALOG.find((c) => c.id === s.selectedCarId) || CAR_CATALOG[0];
            const custom = s.customizations[base.id];
            client.joinRoom({
              code: roomCode.trim().toUpperCase(),
              playerName: s.settings.playerName,
              carId: base.id,
              colorHex: custom?.colorHex ?? base.colorHex,
            });
            setOnlineOpen(true);
          }
        }
      },
      onRoomState: (room, nextRoster) => {
        setCurrentRoom(room);
        setRoster(nextRoster);
        setRoomError(null);
        if (room) {
          engineRef.current?.setMultiplayerContext(room.code, (telemetry) => {
            client.sendTelemetry(telemetry);
          });
        } else {
          engineRef.current?.setMultiplayerContext(null);
          setChatMessages([]);
        }
      },
      onRemotePlayers: (players) => {
        engineRef.current?.updateRemotePlayers(players);
      },
      onRaceStart: (raceMode) => {
        setMode(raceMode);
        setOnlineOpen(false);
        setEventsOpen(false);
        setSettingsOpen(false);
        setLastReward(null);
        engineRef.current?.setMode(raceMode);
        engineRef.current?.startRace();
      },
      onChatMessage: (msg) => {
        setChatMessages((prev) => [...prev.slice(-30), msg]);
      },
      onError: (msg) => {
        setRoomError(msg);
      },
    });

    client.connect();
    return () => {
      client.disconnect();
      onlineRef.current = null;
    };
  }, []);

  // Keyboard controls + blur key clearing + edge-triggered shortcuts
  useEffect(() => {
    const heldKeys = new Set<string>();

    const syncInput = () => {
      const eng = engineRef.current;
      if (!eng) return;
      eng.updateInput({
        throttle: heldKeys.has('KeyW') || heldKeys.has('ArrowUp'),
        brake: heldKeys.has('KeyS') || heldKeys.has('ArrowDown'),
        steerLeft: heldKeys.has('KeyA') || heldKeys.has('ArrowLeft'),
        steerRight: heldKeys.has('KeyD') || heldKeys.has('ArrowRight'),
        drift: heldKeys.has('Space'),
        nitro: heldKeys.has('ShiftLeft') || heldKeys.has('ShiftRight'),
      });
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      const eng = engineRef.current;
      if (!eng) return;
      eng.unlockAudio();

      if (!e.repeat) {
        if (e.code === 'Escape' && (hud.phase === 'playing' || hud.phase === 'paused')) {
          eng.togglePause();
          return;
        }
        if (e.code === 'KeyC' && (hud.phase === 'playing' || hud.phase === 'countdown')) {
          eng.cycleCamera();
          return;
        }
        if (e.code === 'KeyE' && hud.phase === 'playing') {
          eng.shiftUp();
          return;
        }
        if (e.code === 'KeyQ' && hud.phase === 'playing') {
          eng.shiftDown();
          return;
        }
        if (e.code === 'KeyR' && hud.phase === 'playing') {
          eng.resetToRoad();
          return;
        }
        if (e.code === 'KeyH' && hud.phase === 'playing') {
          eng.playHorn();
          return;
        }
      }

      heldKeys.add(e.code);
      syncInput();
    };

    const onKeyUp = (e: KeyboardEvent) => {
      heldKeys.delete(e.code);
      syncInput();
    };

    const onBlur = () => {
      heldKeys.clear();
      engineRef.current?.clearInputs();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [hud.phase]);

  const applyAndSyncCar = useCallback((carId: string, customs: Record<string, CarCustomization>) => {
    const base = CAR_CATALOG.find((c) => c.id === carId) || CAR_CATALOG[0];
    const spec = applyCustomization(base, customs[carId]);
    engineRef.current?.setCarSpec(spec);
  }, []);

  const handleSelectCar = useCallback(
    (id: string) => {
      engineRef.current?.unlockAudio();
      setSaveData((prev) => {
        applyAndSyncCar(id, prev.customizations);
        return { ...prev, selectedCarId: id };
      });
    },
    [applyAndSyncCar],
  );

  const handleUnlockCar = useCallback(
    (id: string, price: number) => {
      engineRef.current?.unlockAudio();
      setSaveData((prev) => {
        if (prev.credits < price || prev.unlockedCarIds.includes(id)) return prev;
        const unlockedCarIds = [...prev.unlockedCarIds, id];
        applyAndSyncCar(id, prev.customizations);
        return {
          ...prev,
          credits: prev.credits - price,
          unlockedCarIds,
          selectedCarId: id,
        };
      });
    },
    [applyAndSyncCar],
  );

  const handleToggleFavorite = useCallback((id: string) => {
    setSaveData((prev) => {
      const exists = prev.favoriteCarIds.includes(id);
      const favoriteCarIds = exists
        ? prev.favoriteCarIds.filter((c) => c !== id)
        : [...prev.favoriteCarIds, id];
      return { ...prev, favoriteCarIds };
    });
  }, []);

  const handleUpdateCustomization = useCallback(
    (carId: string, nextCustom: CarCustomization) => {
      engineRef.current?.unlockAudio();
      setSaveData((prev) => {
        const customizations = { ...prev.customizations, [carId]: nextCustom };
        applyAndSyncCar(carId, customizations);
        return { ...prev, customizations };
      });
    },
    [applyAndSyncCar],
  );

  const handleBuyUpgrade = useCallback(
    (
      carId: string,
      field: 'engineLevel' | 'turboLevel' | 'tiresLevel' | 'brakesLevel' | 'gearboxLevel',
      cost: number,
    ) => {
      engineRef.current?.unlockAudio();
      setSaveData((prev) => {
        if (prev.credits < cost) return prev;
        const current = prev.customizations[carId] ?? getDefaultCustomization();
        const currentLvl = current[field] ?? 1;
        if (currentLvl >= 5) return prev;

        const nextCustom: CarCustomization = {
          ...current,
          [field]: currentLvl + 1,
        };
        const customizations = { ...prev.customizations, [carId]: nextCustom };
        const missions = { ...prev.missions };
        const tunerMission = missions['tuner-pro']
          ? { ...missions['tuner-pro'] }
          : { progress: 0, claimed: false };
        tunerMission.progress += 1;
        missions['tuner-pro'] = tunerMission;

        applyAndSyncCar(carId, customizations);
        return {
          ...prev,
          credits: prev.credits - cost,
          customizations,
          missions,
        };
      });
    },
    [applyAndSyncCar],
  );

  const handleClaimMission = useCallback((missionId: string) => {
    const def = MISSIONS.find((m) => m.id === missionId);
    if (!def) return;
    setSaveData((prev) => {
      const st = prev.missions[missionId];
      if (!st || st.claimed || st.progress < def.target) return prev;
      return {
        ...prev,
        credits: prev.credits + def.rewardCr,
        xp: prev.xp + def.rewardXp,
        missions: {
          ...prev.missions,
          [missionId]: { ...st, claimed: true },
        },
      };
    });
  }, []);

  const handleUpdateSettings = useCallback((partial: Partial<GameSettings>) => {
    setSaveData((prev) => {
      const next: GameSettings = { ...prev.settings, ...partial };
      engineRef.current?.setAudioVolumes(
        next.masterVolume,
        next.engineVolume,
        next.sfxVolume,
        next.musicVolume,
      );
      engineRef.current?.applyGranularSettings(next);
      engineRef.current?.setAIDifficulty(next.aiDifficulty);
      engineRef.current?.setManualGearbox(next.manualGearbox);
      return { ...prev, settings: next };
    });
  }, []);

  const handleSelectMode = useCallback((nextMode: RaceMode) => {
    setMode(nextMode);
    engineRef.current?.unlockAudio();
    engineRef.current?.setMode(nextMode);
  }, []);

  const handleSetDifficulty = useCallback(
    (diff: AIDifficulty) => {
      handleUpdateSettings({ aiDifficulty: diff });
    },
    [handleUpdateSettings],
  );

  const handleCycleWeather = useCallback(() => {
    setWeather((prev) => {
      const next = WEATHER_ORDER[(WEATHER_ORDER.indexOf(prev) + 1) % WEATHER_ORDER.length];
      engineRef.current?.setWeather(next);
      return next;
    });
  }, []);

  const handleCycleTime = useCallback(() => {
    setTimePreset((prev) => {
      const next = TIME_ORDER[(TIME_ORDER.indexOf(prev) + 1) % TIME_ORDER.length];
      engineRef.current?.setTimePreset(next);
      return next;
    });
  }, []);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      engineRef.current?.unlockAudio();
      engineRef.current?.setMuted(next);
      return next;
    });
  }, []);

  const triggerTransitionFade = useCallback(() => {
    setTransitionFade(true);
    window.setTimeout(() => setTransitionFade(false), 240);
  }, []);

  const handleStart = useCallback(() => {
    setLastReward(null);
    setEventsOpen(false);
    setSettingsOpen(false);
    setOnlineOpen(false);
    triggerTransitionFade();
    engineRef.current?.startRace();
  }, [triggerTransitionFade]);

  const handleStartSpecificEvent = useCallback((eventMode: RaceMode) => {
    setMode(eventMode);
    setLastReward(null);
    setEventsOpen(false);
    triggerTransitionFade();
    engineRef.current?.unlockAudio();
    engineRef.current?.setMode(eventMode);
    engineRef.current?.startRace();
  }, [triggerTransitionFade]);

  const handlePause = useCallback(() => {
    engineRef.current?.togglePause();
  }, []);

  const handleCycleCamera = useCallback(() => {
    engineRef.current?.cycleCamera();
  }, []);

  const handleReturnTitle = useCallback(() => {
    triggerTransitionFade();
    engineRef.current?.returnToTitle();
  }, [triggerTransitionFade]);

  const handleNextChampionshipRound = useCallback(() => {
    setLastReward(null);
    engineRef.current?.advanceChampionshipRound();
  }, []);

  const handleTouchInput = useCallback((partial: Partial<InputState>) => {
    engineRef.current?.unlockAudio();
    engineRef.current?.updateInput(partial);
  }, []);

  const handleRefreshRooms = useCallback(async () => {
    const res = await onlineRef.current?.fetchRooms();
    if (res) setRoomsList(res.rooms);
  }, []);

  const handleRefreshLeaderboard = useCallback(async (targetMode: RaceMode) => {
    const res = await onlineRef.current?.fetchLeaderboard(targetMode);
    if (res) setLeaderboard(res.entries);
  }, []);

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#090b10]">
      {/* Isolated WebGL Canvas Container */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />

      {/* Title Screen & Garage Overlay */}
      {hud.phase === 'title' && (
        <TitleScreen
          saveData={saveData}
          mode={mode}
          weather={weather}
          timePreset={timePreset}
          muted={muted}
          onlineConnected={onlineConnected}
          currentRoom={currentRoom}
          onSelectCar={handleSelectCar}
          onUnlockCar={handleUnlockCar}
          onToggleFavorite={handleToggleFavorite}
          onUpdateCustomization={handleUpdateCustomization}
          onBuyUpgrade={handleBuyUpgrade}
          onClaimMission={handleClaimMission}
          onSelectMode={handleSelectMode}
          onSetDifficulty={handleSetDifficulty}
          onCycleWeather={handleCycleWeather}
          onCycleTime={handleCycleTime}
          onToggleLanguage={() =>
            handleUpdateSettings({
              language: saveData.settings.language === 'en' ? 'ar' : 'en',
            })
          }
          onToggleMute={handleToggleMute}
          onOpenEvents={() => setEventsOpen(true)}
          onOpenOnline={() => setOnlineOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          garageInteriorView={hud.garageInteriorView ?? false}
          onToggleGarageInteriorView={() =>
            engineRef.current?.setGarageInteriorView(!(hud.garageInteriorView ?? false))
          }
          onGarageOpenChange={(open) => engineRef.current?.setGarageOrbit(open)}
          onImportGlb={(carId, buf) => engineRef.current?.importCustomGlb(carId, buf) ?? Promise.resolve()}
          onClearGlb={(carId) => engineRef.current?.clearCustomGlb(carId)}
          onExportGlb={() => engineRef.current?.exportCurrentCarGlb() ?? Promise.resolve()}
          onStart={handleStart}
        />
      )}

      {/* Active Driving & Countdown HUD */}
      {(hud.phase === 'countdown' || hud.phase === 'playing') && (
        <RaceHud
          hud={hud}
          muted={muted}
          language={saveData.settings.language}
          showTouchControls={showTouchControls}
          steerMode={saveData.settings.steerMode}
          touchScale={saveData.settings.touchScale}
          swapTouchSides={saveData.settings.swapTouchSides}
          onToggleTouchControls={() => setShowTouchControls((v) => !v)}
          onToggleSteerMode={() => {
            const idx = STEER_ORDER.indexOf(saveData.settings.steerMode);
            const next = STEER_ORDER[(idx + 1) % STEER_ORDER.length];
            handleUpdateSettings({ steerMode: next });
          }}
          onCycleWeather={handleCycleWeather}
          onCycleTime={handleCycleTime}
          onToggleMute={handleToggleMute}
          onCycleCamera={handleCycleCamera}
          onPause={handlePause}
          onShiftUp={() => engineRef.current?.shiftUp()}
          onShiftDown={() => engineRef.current?.shiftDown()}
          onPlayHorn={() => engineRef.current?.playHorn()}
          onResetToRoad={() => engineRef.current?.resetToRoad()}
          onRefuel={() => engineRef.current?.refillFuelAndNitro()}
          onEnterGarage={() => engineRef.current?.returnToTitle()}
          onTouchInput={handleTouchInput}
        />
      )}

      {/* Pause & Race Finish Modal */}
      {(hud.phase === 'paused' || hud.phase === 'finished') && (
        <PauseFinishModal
          hud={hud}
          language={saveData.settings.language}
          lastReward={lastReward}
          onResume={handlePause}
          onRestart={handleStart}
          onNextChampionshipRound={handleNextChampionshipRound}
          onReturnTitle={handleReturnTitle}
          onCycleWeather={handleCycleWeather}
          onCycleTime={handleCycleTime}
        />
      )}

      {/* Events Selector Modal */}
      {eventsOpen && hud.phase === 'title' && (
        <EventsModal
          selectedMode={mode}
          aiDifficulty={saveData.settings.aiDifficulty}
          language={saveData.settings.language}
          onSelectMode={handleSelectMode}
          onSetDifficulty={handleSetDifficulty}
          onStartEvent={handleStartSpecificEvent}
          onClose={() => setEventsOpen(false)}
        />
      )}

      {/* Online Multiplayer & Leaderboards Modal */}
      {onlineOpen && hud.phase === 'title' && (
        <MultiplayerModal
          saveData={saveData}
          language={saveData.settings.language}
          connected={onlineConnected}
          offlineReason={offlineReason}
          currentRoom={currentRoom}
          roster={roster}
          clientId={onlineRef.current?.getClientId() ?? null}
          chatMessages={chatMessages}
          roomError={roomError}
          roomsList={roomsList}
          leaderboard={leaderboard}
          leaderboardMode={leaderboardMode}
          onSelectLeaderboardMode={(m) => setLeaderboardMode(m)}
          onRefreshRooms={handleRefreshRooms}
          onRefreshLeaderboard={handleRefreshLeaderboard}
          onCreateRoom={(roomMode, isPrivate) => {
            const base = CAR_CATALOG.find((c) => c.id === saveData.selectedCarId) || CAR_CATALOG[0];
            const custom = saveData.customizations[base.id];
            onlineRef.current?.createRoom({
              playerName: saveData.settings.playerName,
              mode: roomMode,
              carId: base.id,
              colorHex: custom?.colorHex ?? base.colorHex,
              isPrivate,
            });
          }}
          onJoinRoom={(code) => {
            const base = CAR_CATALOG.find((c) => c.id === saveData.selectedCarId) || CAR_CATALOG[0];
            const custom = saveData.customizations[base.id];
            onlineRef.current?.joinRoom({
              code,
              playerName: saveData.settings.playerName,
              carId: base.id,
              colorHex: custom?.colorHex ?? base.colorHex,
            });
          }}
          onLeaveRoom={() => onlineRef.current?.leaveRoom()}
          onSetRoomMode={(m) => onlineRef.current?.setRoomMode(m)}
          onStartRoomRace={() => onlineRef.current?.startRoomRace()}
          onSendChat={(text) => onlineRef.current?.sendChat(text)}
          onClose={() => setOnlineOpen(false)}
        />
      )}

      {/* Game Settings Modal */}
      {settingsOpen && hud.phase === 'title' && (
        <SettingsModal
          settings={saveData.settings}
          showTouchControls={showTouchControls}
          onUpdateSettings={handleUpdateSettings}
          onToggleTouchControls={() => setShowTouchControls((v) => !v)}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      {/* Smooth Screen Transition Overlay */}
      <div
        aria-hidden="true"
        className={`fixed inset-0 z-50 bg-[#07090e] pointer-events-none transition-opacity duration-300 ${
          transitionFade ? 'opacity-65' : 'opacity-0'
        }`}
      />
    </main>
  );
}

import { CarCategory } from './types';

export class RaceAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private engineBusGain: GainNode | null = null;
  private sfxBusGain: GainNode | null = null;
  private musicBusGain: GainNode | null = null;

  private engineOsc1: OscillatorNode | null = null;
  private engineOsc2: OscillatorNode | null = null;
  private engineSub: OscillatorNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;
  private engineGain: GainNode | null = null;
  private screechGain: GainNode | null = null;
  private screechFilter: BiquadFilterNode | null = null;
  private gravelGain: GainNode | null = null;
  private windGain: GainNode | null = null;
  private rainGain: GainNode | null = null;
  private nitroGain: GainNode | null = null;

  private muted = false;
  private initialized = false;
  private lastGear = 1;
  private categoryPitchFactor = 1.0;
  private isElectricCar = false;

  private masterVol = 0.8;
  private engineVol = 0.85;
  private sfxVol = 0.85;
  private musicVol = 0.45;

  private musicTimer: number | null = null;
  private musicStep = 0;
  private musicMode: 'menu' | 'race' = 'menu';

  public unlock(): void {
    if (this.initialized) {
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    this.ctx = ctx;

    const master = ctx.createGain();
    master.gain.value = this.muted ? 0 : this.masterVol * 0.5;
    master.connect(ctx.destination);
    this.masterGain = master;

    const engineBus = ctx.createGain();
    engineBus.gain.value = this.engineVol;
    engineBus.connect(master);
    this.engineBusGain = engineBus;

    const sfxBus = ctx.createGain();
    sfxBus.gain.value = this.sfxVol;
    sfxBus.connect(master);
    this.sfxBusGain = sfxBus;

    const musicBus = ctx.createGain();
    musicBus.gain.value = this.musicVol * 0.35;
    musicBus.connect(master);
    this.musicBusGain = musicBus;

    // Multi-oscillator Engine Voice
    const engineFilter = ctx.createBiquadFilter();
    engineFilter.type = 'lowpass';
    engineFilter.frequency.value = 340;
    engineFilter.Q.value = 2.6;

    const engineGain = ctx.createGain();
    engineGain.gain.value = 0;

    const osc1 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.value = 55;

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.value = 110;

    const oscSub = ctx.createOscillator();
    oscSub.type = 'sine';
    oscSub.frequency.value = 28;

    osc1.connect(engineFilter);
    osc2.connect(engineFilter);
    oscSub.connect(engineFilter);
    engineFilter.connect(engineGain);
    engineGain.connect(engineBus);

    osc1.start();
    osc2.start();
    oscSub.start();

    this.engineOsc1 = osc1;
    this.engineOsc2 = osc2;
    this.engineSub = oscSub;
    this.engineFilter = engineFilter;
    this.engineGain = engineGain;

    // Procedural Noise Buffer
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    // Tire Screech
    const screechSrc = ctx.createBufferSource();
    screechSrc.buffer = noiseBuffer;
    screechSrc.loop = true;
    const screechFilter = ctx.createBiquadFilter();
    screechFilter.type = 'bandpass';
    screechFilter.frequency.value = 1350;
    screechFilter.Q.value = 5.5;
    const screechGain = ctx.createGain();
    screechGain.gain.value = 0;
    screechSrc.connect(screechFilter);
    screechFilter.connect(screechGain);
    screechGain.connect(sfxBus);
    screechSrc.start();
    this.screechFilter = screechFilter;
    this.screechGain = screechGain;

    // Off-road Gravel Rumble
    const gravelSrc = ctx.createBufferSource();
    gravelSrc.buffer = noiseBuffer;
    gravelSrc.loop = true;
    const gravelFilter = ctx.createBiquadFilter();
    gravelFilter.type = 'lowpass';
    gravelFilter.frequency.value = 280;
    const gravelGain = ctx.createGain();
    gravelGain.gain.value = 0;
    gravelSrc.connect(gravelFilter);
    gravelFilter.connect(gravelGain);
    gravelGain.connect(sfxBus);
    gravelSrc.start();
    this.gravelGain = gravelGain;

    // High-Speed Wind Rush
    const windSrc = ctx.createBufferSource();
    windSrc.buffer = noiseBuffer;
    windSrc.loop = true;
    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 650;
    windFilter.Q.value = 0.8;
    const windGain = ctx.createGain();
    windGain.gain.value = 0;
    windSrc.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(sfxBus);
    windSrc.start();
    this.windGain = windGain;

    // Rain Ambience
    const rainSrc = ctx.createBufferSource();
    rainSrc.buffer = noiseBuffer;
    rainSrc.loop = true;
    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = 'bandpass';
    rainFilter.frequency.value = 2600;
    rainFilter.Q.value = 0.7;
    const rainGain = ctx.createGain();
    rainGain.gain.value = 0;
    rainSrc.connect(rainFilter);
    rainFilter.connect(rainGain);
    rainGain.connect(sfxBus);
    rainSrc.start();
    this.rainGain = rainGain;

    // Nitro Jet
    const nitroSrc = ctx.createBufferSource();
    nitroSrc.buffer = noiseBuffer;
    nitroSrc.loop = true;
    const nitroFilter = ctx.createBiquadFilter();
    nitroFilter.type = 'bandpass';
    nitroFilter.frequency.value = 480;
    nitroFilter.Q.value = 1.2;
    const nitroGain = ctx.createGain();
    nitroGain.gain.value = 0;
    nitroSrc.connect(nitroFilter);
    nitroFilter.connect(nitroGain);
    nitroGain.connect(sfxBus);
    nitroSrc.start();
    this.nitroGain = nitroGain;

    this.initialized = true;
    this.startMusicSequencer();
  }

  private startMusicSequencer(): void {
    if (this.musicTimer !== null) return;
    const menuNotes = [220, 277.18, 329.63, 415.3, 329.63, 277.18, 246.94, 329.63];
    const raceNotes = [110, 110, 146.83, 164.81, 130.81, 146.83, 196, 164.81];

    this.musicTimer = window.setInterval(() => {
      if (!this.initialized || !this.ctx || !this.musicBusGain || this.muted || this.musicVol <= 0.01) {
        return;
      }
      if (this.ctx.state !== 'running') return;

      const now = this.ctx.currentTime;
      const isRace = this.musicMode === 'race';
      const notes = isRace ? raceNotes : menuNotes;
      const freq = notes[this.musicStep % notes.length];

      // Melodic synth pulse
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();

      osc.type = isRace ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(isRace && this.musicStep % 2 === 1 ? freq * 2 : freq, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(isRace ? 950 : 620, now);

      const dur = isRace ? 0.16 : 0.36;
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(isRace ? 0.16 : 0.11, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);

      osc.connect(filter);
      filter.connect(g);
      g.connect(this.musicBusGain);
      osc.start(now);
      osc.stop(now + dur + 0.02);

      // Subtle kick pulse in race mode
      if (isRace && this.musicStep % 2 === 0) {
        const kOsc = this.ctx.createOscillator();
        const kGain = this.ctx.createGain();
        kOsc.type = 'sine';
        kOsc.frequency.setValueAtTime(125, now);
        kOsc.frequency.exponentialRampToValueAtTime(42, now + 0.12);
        kGain.gain.setValueAtTime(0.28, now);
        kGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        kOsc.connect(kGain);
        kGain.connect(this.musicBusGain);
        kOsc.start(now);
        kOsc.stop(now + 0.15);
      }

      this.musicStep++;
    }, 240);
  }

  public setMusicMode(mode: 'menu' | 'race'): void {
    this.musicMode = mode;
  }

  public setVolumes(master: number, engine: number, sfx: number, music: number): void {
    this.masterVol = master;
    this.engineVol = engine;
    this.sfxVol = sfx;
    this.musicVol = music;
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.masterGain?.gain.setTargetAtTime(this.muted ? 0 : master * 0.5, now, 0.04);
    this.engineBusGain?.gain.setTargetAtTime(engine, now, 0.04);
    this.sfxBusGain?.gain.setTargetAtTime(sfx, now, 0.04);
    this.musicBusGain?.gain.setTargetAtTime(music * 0.35, now, 0.05);
  }

  public setCarCategory(category: CarCategory, isElectric = false): void {
    this.isElectricCar = isElectric || category === 'Electric';
    switch (category) {
      case 'Muscle':
        this.categoryPitchFactor = 0.76;
        break;
      case 'SUV & 4x4':
        this.categoryPitchFactor = 0.82;
        break;
      case 'Classics':
        this.categoryPitchFactor = 0.92;
        break;
      case 'Hypercars':
        this.categoryPitchFactor = 1.24;
        break;
      case 'Supercars':
      case 'GT & Track':
        this.categoryPitchFactor = 1.12;
        break;
      case 'Rally':
        this.categoryPitchFactor = 0.96;
        break;
      case 'Electric':
        this.categoryPitchFactor = 1.6;
        break;
      default:
        this.categoryPitchFactor = 1.0;
    }
    if (this.engineOsc1) {
      this.engineOsc1.type = this.isElectricCar ? 'sine' : 'sawtooth';
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : this.masterVol * 0.5, this.ctx.currentTime, 0.04);
    }
  }

  public updateTelemetry(
    active: boolean,
    rpmRatio: number,
    gear: number,
    throttle: boolean,
    driftIntensity: number,
    nitroActive: boolean,
    offroadIntensity: number,
    isRaining: boolean,
    speedKmh = 0,
  ): void {
    if (!this.initialized || !this.ctx) return;
    const now = this.ctx.currentTime;

    if (!active) {
      this.engineGain?.gain.setTargetAtTime(0, now, 0.08);
      this.screechGain?.gain.setTargetAtTime(0, now, 0.05);
      this.gravelGain?.gain.setTargetAtTime(0, now, 0.05);
      this.windGain?.gain.setTargetAtTime(0, now, 0.08);
      this.nitroGain?.gain.setTargetAtTime(0, now, 0.05);
      this.rainGain?.gain.setTargetAtTime(0, now, 0.2);
      return;
    }

    if (gear > this.lastGear && throttle && !this.isElectricCar) {
      this.playShiftPop();
    }
    this.lastGear = gear;

    if (this.isElectricCar) {
      const evFreq = 180 + (speedKmh / 350) * 620 + (nitroActive ? 120 : 0);
      this.engineOsc1?.frequency.setTargetAtTime(evFreq, now, 0.03);
      this.engineOsc2?.frequency.setTargetAtTime(evFreq * 1.5, now, 0.03);
      this.engineSub?.frequency.setTargetAtTime(evFreq * 0.25, now, 0.03);
      this.engineFilter?.frequency.setTargetAtTime(900 + speedKmh * 6, now, 0.04);
      this.engineGain?.gain.setTargetAtTime(throttle ? 0.14 : 0.04, now, 0.05);
    } else {
      const baseFreq = (44 + rpmRatio * 146 + (nitroActive ? 22 : 0)) * this.categoryPitchFactor;
      this.engineOsc1?.frequency.setTargetAtTime(baseFreq, now, 0.03);
      this.engineOsc2?.frequency.setTargetAtTime(baseFreq * 1.98, now, 0.03);
      this.engineSub?.frequency.setTargetAtTime(baseFreq * 0.5, now, 0.03);
      this.engineFilter?.frequency.setTargetAtTime(
        240 + rpmRatio * 1250 + (throttle ? 420 : 0) + (nitroActive ? 480 : 0),
        now,
        0.04,
      );
      this.engineGain?.gain.setTargetAtTime(throttle ? 0.22 : 0.11, now, 0.05);
    }

    const clampedDrift = Math.max(0, Math.min(1, driftIntensity));
    this.screechGain?.gain.setTargetAtTime(clampedDrift * 0.15, now, 0.04);
    this.screechFilter?.frequency.setTargetAtTime(1150 + clampedDrift * 450, now, 0.05);

    this.gravelGain?.gain.setTargetAtTime(Math.min(0.24, offroadIntensity * 0.22), now, 0.06);
    const windAmt = Math.max(0, Math.min(0.16, ((speedKmh - 140) / 220) * 0.16));
    this.windGain?.gain.setTargetAtTime(windAmt, now, 0.1);
    this.rainGain?.gain.setTargetAtTime(isRaining ? 0.065 : 0, now, 0.3);
    this.nitroGain?.gain.setTargetAtTime(nitroActive ? 0.26 : 0, now, 0.05);
  }

  private playShiftPop(): void {
    if (!this.ctx || !this.sfxBusGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.07);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(gain);
    gain.connect(this.sfxBusGain);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  public playTone(freq: number, duration = 0.14, type: OscillatorType = 'triangle', volume = 0.22): void {
    if (!this.initialized || !this.ctx || !this.sfxBusGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.sfxBusGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playHorn(): void {
    this.playTone(392, 0.22, 'sawtooth', 0.14);
    this.playTone(493.88, 0.22, 'sawtooth', 0.12);
  }

  public playCountdown(step: number): void {
    if (step > 0) this.playTone(440, 0.14, 'triangle', 0.24);
    else this.playTone(880, 0.34, 'sawtooth', 0.26);
  }

  public playCheckpoint(): void {
    this.playTone(660, 0.09, 'sine', 0.18);
    window.setTimeout(() => this.playTone(880, 0.15, 'sine', 0.18), 65);
  }

  public playRewardChime(): void {
    this.playTone(587, 0.1, 'triangle', 0.2);
    window.setTimeout(() => this.playTone(784, 0.12, 'triangle', 0.2), 80);
    window.setTimeout(() => this.playTone(1046, 0.2, 'triangle', 0.22), 160);
  }

  public playImpact(strength: number): void {
    if (!this.initialized || !this.ctx || !this.sfxBusGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(110 + strength * 35, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.16);
    gain.gain.setValueAtTime(Math.min(0.45, 0.16 + strength * 0.25), now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(this.sfxBusGain);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  public playThunder(): void {
    if (!this.initialized || !this.ctx || !this.sfxBusGain || this.muted) return;
    const now = this.ctx.currentTime;
    const dur = 1.65;
    const buf = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate * dur), this.ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) {
      const env = Math.pow(1 - i / ch.length, 1.5);
      ch[i] = (Math.random() * 2 - 1) * env;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(160, now);
    filter.frequency.exponentialRampToValueAtTime(48, now + dur);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxBusGain);
    src.start(now);
  }

  public dispose(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
    this.initialized = false;
  }
}

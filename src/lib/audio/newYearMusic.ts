"use client";

/**
 * Original Web Audio API New Year 2027 ambient synthesizer.
 * Zero Christmas tracks, zero external copyrighted files, zero autoplay.
 * Audio initializes and plays exclusively after an explicit user interaction.
 */

type Listener = (state: SoundState) => void;

export interface SoundState {
  playing: boolean;
  volume: number;
}

class NewYearAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private intervalId: number | null = null;
  private playing = false;
  private volume = 0.28;
  private listeners = new Set<Listener>();
  private step = 0;

  // Warm celestial maj9 arpeggio frequencies (Fmaj9 / Cmaj9 shimmer)
  private readonly notes = [
    261.63, // C4
    329.63, // E4
    392.0, // G4
    493.88, // B4
    587.33, // D5
    523.25, // C5
    440.0, // A4
    392.0, // G4
  ];

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  private emit() {
    const state = this.getState();
    this.listeners.forEach((cb) => cb(state));
  }

  getState(): SoundState {
    return { playing: this.playing, volume: this.volume };
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private playChimeNote(freq: number, duration = 2.6, gainLevel = 0.16) {
    if (!this.ctx || !this.masterGain || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const harmonic = this.ctx.createOscillator();
    const noteGain = this.ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    harmonic.type = "triangle";
    harmonic.frequency.setValueAtTime(freq * 2, now);

    const harmonicGain = this.ctx.createGain();
    harmonicGain.gain.setValueAtTime(0.18, now);

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.exponentialRampToValueAtTime(gainLevel, now + 0.08);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(noteGain);
    harmonic.connect(harmonicGain);
    harmonicGain.connect(noteGain);
    noteGain.connect(this.masterGain);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + duration + 0.05);
    harmonic.stop(now + duration + 0.05);
  }

  async play() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    if (ctx.state === "suspended") {
      await ctx.resume();
    }
    this.playing = true;
    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(this.volume, now + 0.9);

    if (this.intervalId === null) {
      this.playChimeNote(this.notes[this.step % this.notes.length]!, 3.2, 0.18);
      this.step += 1;
      this.intervalId = window.setInterval(() => {
        if (!this.playing) return;
        const freq = this.notes[this.step % this.notes.length]!;
        this.playChimeNote(freq, 3.0, 0.14);
        if (this.step % 4 === 0) {
          this.playChimeNote(freq / 2, 3.8, 0.1);
        }
        this.step += 1;
      }, 1900);
    }
    this.emit();
  }

  pause() {
    this.playing = false;
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0, now + 0.45);
    }
    if (this.intervalId !== null) {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.emit();
  }

  async toggle() {
    if (this.playing) {
      this.pause();
    } else {
      await this.play();
    }
  }

  setVolume(next: number) {
    const clamped = Math.max(0, Math.min(1, next));
    this.volume = clamped;
    if (this.ctx && this.masterGain && this.playing) {
      this.masterGain.gain.setTargetAtTime(clamped, this.ctx.currentTime, 0.08);
    }
    this.emit();
  }

  /** Play a single celebratory midnight chime burst (user-initiated). */
  async playMidnightBurst() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    if (ctx.state === "suspended") {
      await ctx.resume();
    }
    if (!this.playing) {
      this.masterGain.gain.setTargetAtTime(this.volume, ctx.currentTime, 0.05);
    }
    const chord = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99];
    chord.forEach((f, idx) => {
      window.setTimeout(() => {
        this.playChimeNote(f, 2.8, 0.14);
      }, idx * 95);
    });
  }
}

export const newYearAudio = new NewYearAudioEngine();

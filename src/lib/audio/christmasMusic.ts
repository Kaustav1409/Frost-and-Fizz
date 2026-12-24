/**
 * Original polyphonic Web Audio API instrumental arrangement of the traditional
 * public-domain Christmas carol "We Wish You a Merry Christmas" (in G Major, 3/4 time).
 *
 * Voices:
 *  - Lead: Warm Celesta / Music-Box bell (fundamental + soft 2nd & 3rd overtones)
 *  - Accompaniment: Soft Harp / Warm Electric-Piano chord voicings
 *  - Bass: Gentle mellow root pulse on downbeats
 *
 * Architecture:
 *  - Single shared audio engine singleton across the entire application
 *  - Strictly OFF by default (zero autoplay; starts only on explicit user click)
 *  - Never duplicates or restarts on Next.js route transitions
 *  - Synchronized across all mounted Sound Toggle buttons via subscriber pattern
 */

export interface FestiveAudioState {
  playing: boolean;
  volume: number; // 0..1
  error: string | null;
}

type AudioListener = (state: FestiveAudioState) => void;

const NOTE_FREQ: Record<string, number> = {
  G2: 98.0,
  A2: 110.0,
  B2: 123.47,
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  Fs3: 185.0,
  G3: 196.0,
  A3: 220.0,
  B3: 246.94,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  Fs4: 369.99,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
};

interface ScoreStep {
  beats: number;
  melody?: string;
  chord?: readonly string[];
  bass?: string;
}

/**
 * Full traditional "We Wish You a Merry Christmas" (Verse + Chorus) in G major, 3/4 time.
 * Tempo: ~116 BPM (gentle luxury music-box waltz).
 */
const SCORE: readonly ScoreStep[] = [
  // Pickup: "We"
  { beats: 1, melody: "D4" },

  // "wish you a Mer-ry Christ-mas," (G -> C)
  { beats: 1, melody: "G4", chord: ["G3", "B3", "D4"], bass: "G2" },
  { beats: 0.5, melody: "G4" },
  { beats: 0.5, melody: "A4" },
  { beats: 0.5, melody: "G4" },
  { beats: 0.5, melody: "Fs4" },
  { beats: 1, melody: "E4", chord: ["C4", "E4", "G4"], bass: "C3" },
  { beats: 1, melody: "E4" },

  // "We wish you a Mer-ry Christ-mas," (A7 -> D7)
  { beats: 1, melody: "E4" },
  { beats: 1, melody: "A4", chord: ["A3", "C4", "E4"], bass: "A2" },
  { beats: 0.5, melody: "A4" },
  { beats: 0.5, melody: "B4" },
  { beats: 0.5, melody: "A4" },
  { beats: 0.5, melody: "G4" },
  { beats: 1, melody: "Fs4", chord: ["D3", "Fs3", "A3"], bass: "D3" },
  { beats: 1, melody: "D4" },

  // "We wish you a Mer-ry Christ-mas" (B7 -> Em)
  { beats: 1, melody: "D4" },
  { beats: 1, melody: "B4", chord: ["B3", "D4", "Fs4"], bass: "B2" },
  { beats: 0.5, melody: "B4" },
  { beats: 0.5, melody: "C5" },
  { beats: 0.5, melody: "B4" },
  { beats: 0.5, melody: "A4" },
  { beats: 1, melody: "G4", chord: ["E3", "G3", "B3"], bass: "E3" },
  { beats: 1, melody: "E4" },

  // "and a Hap-py New Year!" (C -> D7 -> G)
  { beats: 0.5, melody: "D4" },
  { beats: 0.5, melody: "D4" },
  { beats: 1, melody: "E4", chord: ["C4", "E4", "G4"], bass: "C3" },
  { beats: 1, melody: "A4", chord: ["D3", "Fs3", "C4"], bass: "D3" },
  { beats: 1, melody: "Fs4" },
  { beats: 2, melody: "G4", chord: ["G3", "B3", "D4"], bass: "G2" },

  // Chorus: "Good ti-dings we bring to you and your kin;"
  { beats: 1, melody: "D4" },
  { beats: 1, melody: "G4", chord: ["G3", "B3", "D4"], bass: "G2" },
  { beats: 1, melody: "G4" },
  { beats: 1, melody: "G4" },
  { beats: 2, melody: "Fs4", chord: ["D3", "Fs3", "A3"], bass: "D3" },
  { beats: 1, melody: "Fs4" },
  { beats: 1, melody: "G4", chord: ["E3", "G3", "B3"], bass: "E3" },
  { beats: 1, melody: "Fs4" },
  { beats: 1, melody: "E4" },
  { beats: 2, melody: "D4", chord: ["D3", "Fs3", "A3"], bass: "D3" },

  // "Good ti-dings for Christ-mas and a Hap-py New Year!"
  { beats: 1, melody: "A4" },
  { beats: 1, melody: "B4", chord: ["G3", "B3", "D4"], bass: "G2" },
  { beats: 1, melody: "A4" },
  { beats: 1, melody: "G4" },
  { beats: 1, melody: "D5", chord: ["D3", "Fs3", "A3"], bass: "D3" },
  { beats: 1, melody: "D4" },
  { beats: 0.5, melody: "D4" },
  { beats: 0.5, melody: "D4" },
  { beats: 1, melody: "E4", chord: ["C4", "E4", "G4"], bass: "C3" },
  { beats: 1, melody: "A4", chord: ["D3", "Fs3", "C4"], bass: "D3" },
  { beats: 1, melody: "Fs4" },
  { beats: 3, melody: "G4", chord: ["G3", "B3", "D4"], bass: "G2" },
];

const BEAT_SECONDS = 60 / 114; // ~0.526s per quarter note

class ChristmasMusicEngine {
  private state: FestiveAudioState = {
    playing: false,
    volume: 0.65,
    error: null,
  };
  private listeners = new Set<AudioListener>();
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private schedulerTimer: number | null = null;
  private stepIndex = 0;
  private nextNoteTime = 0;

  getState(): FestiveAudioState {
    return this.state;
  }

  subscribe(listener: AudioListener): () => void {
    this.listeners.add(listener);
    listener(this.state);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(patch: Partial<FestiveAudioState>) {
    this.state = { ...this.state, ...patch };
    this.listeners.forEach((fn) => fn(this.state));
  }

  setVolume(volume: number) {
    const clamped = Math.max(0, Math.min(1, volume));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        clamped * 0.28,
        this.ctx.currentTime,
        0.04,
      );
    }
    this.emit({ volume: clamped });
  }

  async start(): Promise<boolean> {
    if (this.state.playing && this.ctx) {
      return true;
    }

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;

      if (!AudioCtx) {
        this.emit({
          playing: false,
          error: "Web Audio is not supported in this browser.",
        });
        return false;
      }

      const ctx = new AudioCtx();
      if (ctx.state === "suspended") {
        await ctx.resume();
      }

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(this.state.volume * 0.28, ctx.currentTime);

      // Gentle low-pass warmth filter so celesta/harp notes sound silky, never harsh
      const warmthFilter = ctx.createBiquadFilter();
      warmthFilter.type = "lowpass";
      warmthFilter.frequency.setValueAtTime(3400, ctx.currentTime);

      warmthFilter.connect(masterGain);
      masterGain.connect(ctx.destination);

      this.ctx = ctx;
      this.masterGain = masterGain;
      this.stepIndex = 0;
      this.nextNoteTime = ctx.currentTime + 0.05;

      const scheduleAhead = () => {
        if (!this.ctx || !this.state.playing) return;
        while (this.nextNoteTime < this.ctx.currentTime + 0.35) {
          const step = SCORE[this.stepIndex % SCORE.length]!;
          this.scheduleStep(this.ctx, warmthFilter, step, this.nextNoteTime);
          this.nextNoteTime += step.beats * BEAT_SECONDS;
          this.stepIndex = (this.stepIndex + 1) % SCORE.length;
        }
      };

      this.emit({ playing: true, error: null });
      scheduleAhead();
      this.schedulerTimer = window.setInterval(scheduleAhead, 100);
      return true;
    } catch {
      this.stop();
      this.emit({
        playing: false,
        error: "Unable to start audio playback.",
      });
      return false;
    }
  }

  stop() {
    if (this.schedulerTimer !== null) {
      window.clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.masterGain = null;
    this.emit({ playing: false });
  }

  async toggle(): Promise<void> {
    if (this.state.playing) {
      this.stop();
    } else {
      await this.start();
    }
  }

  private scheduleStep(
    ctx: AudioContext,
    destination: AudioNode,
    step: ScoreStep,
    startTime: number,
  ) {
    const duration = step.beats * BEAT_SECONDS;

    // 1. Lead Celesta / Music-Box Melody
    if (step.melody && NOTE_FREQ[step.melody]) {
      const freq = NOTE_FREQ[step.melody]!;
      this.playVoice(ctx, destination, freq, startTime, duration * 1.35, 0.32, "sine");
      // Soft 2nd harmonic chime overtone
      this.playVoice(
        ctx,
        destination,
        freq * 2,
        startTime,
        Math.min(duration * 0.9, 0.55),
        0.09,
        "triangle",
      );
    }

    // 2. Warm Harp / Electric-Piano Arpeggio Chord
    if (step.chord) {
      step.chord.forEach((noteName, i) => {
        const freq = NOTE_FREQ[noteName];
        if (!freq) return;
        this.playVoice(
          ctx,
          destination,
          freq,
          startTime + i * 0.025,
          Math.max(duration * 1.4, 0.85),
          0.11,
          "triangle",
        );
      });
    }

    // 3. Soft Plucked Bass Root
    if (step.bass && NOTE_FREQ[step.bass]) {
      this.playVoice(
        ctx,
        destination,
        NOTE_FREQ[step.bass]!,
        startTime,
        Math.max(duration * 1.2, 0.7),
        0.16,
        "sine",
      );
    }
  }

  private playVoice(
    ctx: AudioContext,
    destination: AudioNode,
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number,
    type: OscillatorType,
  ) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.03);
  }
}

export const christmasMusicEngine = new ChristmasMusicEngine();

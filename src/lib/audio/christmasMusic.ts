/**
 * Shared singleton background music engine for Frost & Fizz.
 *
 * Audio source:
 *  - Owner-provided intro audio asset at `/audio/frost-and-fizz-intro.mp3`
 *    (MPEG-1 Layer 3, 44.1 kHz, 192 kbps CBR, ~80.27s).
 *
 * Behavior:
 *  - Strictly OFF by default (zero autoplay; starts only on explicit user click)
 *  - Subtle, luxury default volume (0.28) with live volume slider control
 *  - Smooth fade-in (900ms) on start/resume and fade-out (450ms) on pause/stop
 *  - Seamless intro-only looping with gentle end-of-track fade-out & restart fade-in
 *  - Never duplicates or restarts across Next.js App Router route transitions
 *  - Synchronized across all mounted FestiveSoundToggle instances via subscriber pattern
 */

export const FESTIVE_AUDIO_SRC = "/audio/frost-and-fizz-intro.mp3";

export interface FestiveAudioState {
  playing: boolean;
  volume: number; // 0..1
  error: string | null;
  src: string;
}

type AudioListener = (state: FestiveAudioState) => void;

const DEFAULT_VOLUME = 0.28;
const FADE_IN_MS = 900;
const FADE_OUT_MS = 450;
const LOOP_FADE_WINDOW_SEC = 1.4;

class ChristmasMusicEngine {
  private audio: HTMLAudioElement | null = null;
  private currentSrc: string = FESTIVE_AUDIO_SRC;
  private fadeRafId: number | null = null;
  private listeners = new Set<AudioListener>();
  private state: FestiveAudioState = {
    playing: false,
    volume: DEFAULT_VOLUME,
    error: null,
    src: FESTIVE_AUDIO_SRC,
  };

  getSourceUrl(): string {
    return this.currentSrc;
  }

  /**
   * Switches the active audio track cleanly. Stops any currently playing track
   * before loading the new source so two tracks never overlap.
   */
  setSourceUrl(nextSrc: string) {
    if (nextSrc === this.currentSrc) return;
    this.cancelFade();
    const wasPlaying = this.state.playing;
    if (this.audio) {
      this.audio.pause();
      this.audio.src = nextSrc;
      this.audio.load();
      this.audio.volume = 0;
    }
    this.currentSrc = nextSrc;
    this.emit({
      playing: false,
      error: null,
      src: nextSrc,
    });
    if (wasPlaying) {
      void this.start();
    }
  }

  /**
   * Plays or pauses a specific track URL for Step 3 creator preview.
   */
  async toggleTrack(targetSrc: string): Promise<boolean> {
    if (this.currentSrc === targetSrc && this.state.playing) {
      this.stop();
      return false;
    }
    this.cancelFade();
    if (this.currentSrc !== targetSrc) {
      if (this.audio) {
        this.audio.pause();
        this.audio.src = targetSrc;
        this.audio.load();
        this.audio.volume = 0;
      }
      this.currentSrc = targetSrc;
      this.emit({ playing: false, error: null, src: targetSrc });
    }
    return this.start();
  }

  getState(): FestiveAudioState {
    return { ...this.state };
  }

  subscribe(listener: AudioListener): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(patch: Partial<FestiveAudioState>) {
    this.state = { ...this.state, ...patch };
    const snapshot = this.getState();
    this.listeners.forEach((fn) => fn(snapshot));
  }

  private cancelFade() {
    if (this.fadeRafId !== null && typeof window !== "undefined") {
      window.cancelAnimationFrame(this.fadeRafId);
      this.fadeRafId = null;
    }
  }

  private fadeVolume(
    targetVolume: number,
    durationMs: number,
    onComplete?: () => void,
  ) {
    const audio = this.audio;
    if (!audio || typeof window === "undefined") {
      onComplete?.();
      return;
    }

    this.cancelFade();
    const clampedTarget = Math.max(0, Math.min(1, targetVolume));
    const startVolume = audio.volume;

    if (
      durationMs <= 0 ||
      Math.abs(clampedTarget - startVolume) < 0.002 ||
      typeof window.requestAnimationFrame !== "function"
    ) {
      audio.volume = clampedTarget;
      onComplete?.();
      return;
    }

    const startTime = performance.now();

    const step = (now: number) => {
      if (!this.audio) {
        this.fadeRafId = null;
        return;
      }
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      // Smooth ease-out curve for natural acoustic fade
      const eased = 1 - (1 - t) * (1 - t);
      this.audio.volume = Math.max(
        0,
        Math.min(1, startVolume + (clampedTarget - startVolume) * eased),
      );

      if (t < 1) {
        this.fadeRafId = window.requestAnimationFrame(step);
      } else {
        this.fadeRafId = null;
        this.audio.volume = clampedTarget;
        onComplete?.();
      }
    };

    this.fadeRafId = window.requestAnimationFrame(step);
  }

  private ensureAudioElement(): HTMLAudioElement | null {
    if (typeof window === "undefined" || typeof Audio === "undefined") {
      return null;
    }
    if (this.audio) return this.audio;

    const audio = new Audio(this.currentSrc);
    audio.preload = "auto";
    audio.loop = false; // Handled manually for smooth end-of-intro crossfade loop
    audio.volume = 0;

    // Gently soften volume during the final 1.4s before loop wrap
    audio.addEventListener("timeupdate", () => {
      if (!this.state.playing || this.fadeRafId !== null) return;
      if (!Number.isFinite(audio.duration) || audio.duration <= 2) return;
      const remaining = audio.duration - audio.currentTime;
      if (remaining > 0 && remaining <= LOOP_FADE_WINDOW_SEC) {
        const factor = Math.max(0, remaining / LOOP_FADE_WINDOW_SEC);
        audio.volume = Math.max(0, Math.min(1, this.state.volume * factor));
      }
    });

    // Seamless restart at 0:00 with gentle fade-in when intro completes
    audio.addEventListener("ended", () => {
      if (!this.state.playing) return;
      audio.currentTime = 0;
      audio.volume = 0;
      void audio
        .play()
        .then(() => {
          this.fadeVolume(this.state.volume, 1100);
        })
        .catch(() => {
          this.emit({
            playing: false,
            error: "Unable to continue audio playback.",
          });
        });
    });

    this.audio = audio;
    return audio;
  }

  setVolume(volume: number) {
    const clamped = Math.max(0, Math.min(1, volume));
    this.emit({ volume: clamped });
    if (this.audio && this.state.playing) {
      this.cancelFade();
      this.audio.volume = clamped;
    }
  }

  async start(): Promise<boolean> {
    if (this.state.playing) return true;
    const audio = this.ensureAudioElement();
    if (!audio) {
      this.emit({
        playing: false,
        error: "Audio playback is unavailable in this browser.",
      });
      return false;
    }

    try {
      this.cancelFade();
      audio.volume = 0;
      await audio.play();
      this.emit({ playing: true, error: null });
      this.fadeVolume(this.state.volume, FADE_IN_MS);
      return true;
    } catch {
      this.emit({
        playing: false,
        error: "Click Sound On to enable festive background music.",
      });
      return false;
    }
  }

  stop() {
    this.cancelFade();
    if (!this.state.playing) {
      this.audio?.pause();
      return;
    }
    this.emit({ playing: false });
    const audio = this.audio;
    if (!audio) return;

    this.fadeVolume(0, FADE_OUT_MS, () => {
      if (!this.state.playing) {
        audio.pause();
      }
    });
  }

  async toggle(): Promise<void> {
    if (this.state.playing) {
      this.stop();
    } else {
      await this.start();
    }
  }
}

export const christmasMusicEngine = new ChristmasMusicEngine();

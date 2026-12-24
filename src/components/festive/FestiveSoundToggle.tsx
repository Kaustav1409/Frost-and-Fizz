"use client";

import { useEffect, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils/cn";

/**
 * Shared procedural Web Audio API winter music-box chime ambient player.
 * - Strictly OFF by default (never autoplays audio)
 * - Synchronized across header, footer, and recipient reveal toggles
 * - Zero copyrighted files or external audio CDNs
 */
const WINTER_NOTES_HZ = [
  523.25, // C5
  659.25, // E5
  783.99, // G5
  987.77, // B5
  783.99, // G5
  659.25, // E5
  587.33, // D5
  659.25, // E5
];

let sharedPlaying = false;
let sharedAudioCtx: AudioContext | null = null;
let sharedTimer: number | null = null;
let sharedStep = 0;
const listeners = new Set<(playing: boolean) => void>();

function notifyListeners() {
  listeners.forEach((fn) => fn(sharedPlaying));
}

function playChimeNote(ctx: AudioContext, freq: number) {
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.032, now + 0.06);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 1.9);
}

function stopSharedAudio() {
  if (sharedTimer !== null) {
    window.clearInterval(sharedTimer);
    sharedTimer = null;
  }
  if (sharedAudioCtx) {
    sharedAudioCtx.close().catch(() => {});
    sharedAudioCtx = null;
  }
  sharedPlaying = false;
  notifyListeners();
}

function toggleSharedAudio() {
  if (sharedPlaying) {
    stopSharedAudio();
    return;
  }

  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    sharedAudioCtx = ctx;
    sharedStep = 0;

    playChimeNote(ctx, WINTER_NOTES_HZ[0]!);
    sharedStep = 1;

    sharedTimer = window.setInterval(() => {
      if (!sharedAudioCtx || document.hidden) return;
      const note = WINTER_NOTES_HZ[sharedStep % WINTER_NOTES_HZ.length]!;
      playChimeNote(sharedAudioCtx, note);
      sharedStep += 1;
    }, 1450);

    sharedPlaying = true;
    notifyListeners();
  } catch {
    stopSharedAudio();
  }
}

export function FestiveSoundToggle({ className }: { className?: string }) {
  const [playing, setPlaying] = useState(sharedPlaying);

  useEffect(() => {
    listeners.add(setPlaying);
    setPlaying(sharedPlaying);
    return () => {
      listeners.delete(setPlaying);
    };
  }, []);

  return (
    <button
      type="button"
      onClick={toggleSharedAudio}
      aria-pressed={playing}
      aria-label={
        playing
          ? "Turn festive ambient sound off"
          : "Turn festive ambient sound on"
      }
      className={cn(
        "inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-gold",
        playing
          ? "border-champagne-gold bg-deep-evergreen text-champagne-gold"
          : "border-champagne-gold/25 bg-midnight-forest/70 text-warm-ivory/75 hover:border-champagne-gold/60 hover:text-snow-white",
        className,
      )}
    >
      {playing ? (
        <Volume2
          className="h-3.5 w-3.5 shrink-0 text-champagne-gold"
          aria-hidden="true"
        />
      ) : (
        <VolumeX className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      )}
      <span>{playing ? "Sound On" : "Sound Off"}</span>
    </button>
  );
}

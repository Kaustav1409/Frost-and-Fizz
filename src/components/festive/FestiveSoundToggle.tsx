"use client";

import { useEffect, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import {
  christmasMusicEngine,
  type FestiveAudioState,
} from "@/lib/audio/christmasMusic";
import { cn } from "@/lib/utils/cn";

export interface FestiveSoundToggleProps {
  className?: string;
  showVolume?: boolean;
}

/**
 * Synchronized global sound toggle bound to the single `christmasMusicEngine`
 * ("We Wish You a Merry Christmas" instrumental Web Audio arrangement).
 * Every mounted instance (Header, Footer, Mobile Drawer, Recipient Reveal)
 * reflects the exact same state immediately.
 */
export function FestiveSoundToggle({
  className,
  showVolume = false,
}: FestiveSoundToggleProps) {
  const [audio, setAudio] = useState<FestiveAudioState>(() =>
    christmasMusicEngine.getState(),
  );

  useEffect(() => {
    return christmasMusicEngine.subscribe(setAudio);
  }, []);

  return (
    <div className={cn("inline-flex items-center gap-2", className)}>
      <button
        type="button"
        onClick={() => void christmasMusicEngine.toggle()}
        aria-pressed={audio.playing}
        aria-label={
          audio.playing
            ? "Turn Christmas music off"
            : "Turn Christmas music on"
        }
        title="We Wish You a Merry Christmas (Instrumental)"
        className={cn(
          "inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-gold",
          audio.playing
            ? "border-champagne-gold bg-deep-evergreen text-champagne-gold ff-gold-halo"
            : "border-champagne-gold/25 bg-midnight-forest/70 text-warm-ivory/80 hover:border-champagne-gold/60 hover:text-snow-white",
        )}
      >
        {audio.playing ? (
          <Volume2
            className="h-3.5 w-3.5 shrink-0 text-champagne-gold"
            aria-hidden="true"
          />
        ) : (
          <VolumeX className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        )}
        <span>{audio.playing ? "Sound On" : "Sound Off"}</span>
      </button>

      {showVolume && audio.playing && (
        <label className="inline-flex items-center gap-1.5 text-[10px] text-warm-ivory/75">
          <span className="sr-only">Christmas music volume</span>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(audio.volume * 100)}
            onChange={(e) =>
              christmasMusicEngine.setVolume(Number(e.target.value) / 100)
            }
            aria-label="Christmas music volume"
            className="h-1 w-16 cursor-pointer accent-champagne-gold"
          />
        </label>
      )}
    </div>
  );
}

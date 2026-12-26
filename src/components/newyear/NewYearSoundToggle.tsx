"use client";

import { useEffect, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { newYearAudio, type SoundState } from "@/lib/audio/newYearMusic";
import { cn } from "@/lib/utils/cn";

export interface NewYearSoundToggleProps {
  showVolume?: boolean;
  className?: string;
}

export function NewYearSoundToggle({
  showVolume = false,
  className,
}: NewYearSoundToggleProps) {
  const [state, setState] = useState<SoundState>({
    playing: false,
    volume: 0.28,
  });

  useEffect(() => {
    return newYearAudio.subscribe(setState);
  }, []);

  return (
    <div className={cn("inline-flex items-center gap-2", className)}>
      <button
        type="button"
        onClick={() => void newYearAudio.toggle()}
        aria-pressed={state.playing}
        aria-label={
          state.playing
            ? "Mute New Year ambient chimes"
            : "Play New Year ambient chimes"
        }
        className="ny-hover-cta inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-champagne-gold/30 bg-deep-evergreen/75 px-3 text-[11px] font-medium tracking-wide text-warm-ivory/90 hover:border-champagne-gold/70 hover:text-snow-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-gold"
      >
        {state.playing ? (
          <Volume2 className="h-3.5 w-3.5 text-champagne-gold" aria-hidden="true" />
        ) : (
          <VolumeX className="h-3.5 w-3.5 text-warm-ivory/65" aria-hidden="true" />
        )}
        <span>{state.playing ? "Sound On" : "Sound Off"}</span>
      </button>
      {showVolume && (
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={state.volume}
          onChange={(e) => newYearAudio.setVolume(Number(e.target.value))}
          aria-label="Ambient sound volume"
          className="h-1.5 w-20 cursor-pointer accent-[#E5C583]"
        />
      )}
    </div>
  );
}

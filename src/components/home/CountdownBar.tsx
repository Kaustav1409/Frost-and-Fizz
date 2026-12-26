"use client";

import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import {
  COUNTDOWN_TIMEZONES,
  calculateCountdown,
  getDefaultTargetYear,
  pad2,
  type CountdownBreakdown,
} from "@/lib/countdown/newYearCountdown";
import { cn } from "@/lib/utils/cn";

export function CountdownBar({
  compact = false,
  showTimezoneSelect = true,
  className,
}: {
  compact?: boolean;
  showTimezoneSelect?: boolean;
  className?: string;
}) {
  const [targetYear] = useState<number>(() => getDefaultTargetYear());
  const [timeZone, setTimeZone] = useState<string>("");
  const [countdown, setCountdown] = useState<CountdownBreakdown | null>(null);

  useEffect(() => {
    const update = () => {
      setCountdown(calculateCountdown(targetYear, Date.now(), timeZone || undefined));
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [targetYear, timeZone]);

  if (!countdown) {
    return (
      <div
        className={cn(
          "flex min-h-[96px] items-center justify-center rounded-2xl border border-champagne-gold/20 bg-deep-evergreen/45 px-6 py-4 backdrop-blur-md",
          className,
        )}
      >
        <span className="font-mono text-xs tracking-[0.22em] text-soft-silver/70">
          CALCULATING MIDNIGHT...
        </span>
      </div>
    );
  }

  if (countdown.isMidnightArrived) {
    return (
      <div
        className={cn(
          "ny-card-glass flex flex-col items-center justify-center gap-2 rounded-2xl border border-luminous-turquoise/45 bg-deep-evergreen/75 px-6 py-6 text-center backdrop-blur-md",
          className,
        )}
      >
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-luminous-turquoise">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          Midnight Has Arrived
        </div>
        <p className="font-serif text-3xl font-semibold text-snow-white sm:text-4xl">
          Happy New Year {countdown.targetYear}!
        </p>
        <p className="text-sm text-soft-silver/85">
          Wishing you a luminous beginning filled with unforgettable memories.
        </p>
      </div>
    );
  }

  const units = [
    { label: "Days", value: String(countdown.days) },
    { label: "Hours", value: pad2(countdown.hours) },
    { label: "Minutes", value: pad2(countdown.minutes) },
    { label: "Seconds", value: pad2(countdown.seconds) },
  ];

  return (
    <div
      className={cn(
        "ny-card-glass rounded-2xl border border-champagne-gold/25 bg-[#0E1A36]/65 px-5 py-5 backdrop-blur-xl sm:px-7",
        className,
      )}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-champagne-gold">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-luminous-turquoise shadow-[0_0_8px_#4AD8D2]"
          />
          Countdown to {countdown.targetYear}
        </span>

        {showTimezoneSelect && (
          <select
            aria-label="Countdown timezone"
            value={timeZone}
            onChange={(e) => setTimeZone(e.target.value)}
            className="cursor-pointer rounded-full border border-champagne-gold/25 bg-[#070B18]/85 px-3 py-1 text-[11px] font-medium text-warm-ivory/90 focus:border-champagne-gold focus:outline-none"
          >
            {COUNTDOWN_TIMEZONES.map((tz) => (
              <option key={tz.label} value={tz.id}>
                {tz.label}
              </option>
            ))}
          </select>
        )}
      </div>

      <div
        role="timer"
        aria-live="off"
        className={cn(
          "grid grid-cols-4 gap-2.5 sm:gap-4",
          compact && "max-w-md",
        )}
      >
        {units.map((unit) => (
          <div
            key={unit.label}
            className="flex flex-col items-center rounded-xl border border-champagne-gold/15 bg-[#070B18]/75 px-2 py-3 sm:px-4"
          >
            <span
              className={cn(
                "font-mono font-semibold tabular-nums text-snow-white",
                compact ? "text-xl sm:text-2xl" : "text-2xl sm:text-4xl",
              )}
            >
              {unit.value}
            </span>
            <span className="mt-1 text-[10px] font-medium uppercase tracking-[0.2em] text-soft-silver/70 sm:text-[11px]">
              {unit.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

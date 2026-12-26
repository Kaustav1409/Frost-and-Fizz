export interface CountdownBreakdown {
  targetYear: number;
  targetIso: string;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalMsRemaining: number;
  isMidnightArrived: boolean;
  progressPercent: number;
}

/**
 * Computes the UTC timestamp for midnight (00:00:00) on Jan 1 of `targetYear`
 * inside the specified IANA timezone (defaults to user's local timezone).
 */
export function getMidnightTimestamp(
  targetYear: number,
  timeZone?: string,
): number {
  if (!timeZone) {
    return new Date(targetYear, 0, 1, 0, 0, 0, 0).getTime();
  }

  // Convert local wall-clock target using Intl offset calculation
  const naiveUtc = Date.UTC(targetYear, 0, 1, 0, 0, 0, 0);
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });

  const parts = formatter.formatToParts(new Date(naiveUtc));
  const map = Object.fromEntries(parts.map((p) => [p.type, Number(p.value)]));
  const tzAsUtc = Date.UTC(
    map.year ?? targetYear,
    (map.month ?? 1) - 1,
    map.day ?? 1,
    map.hour ?? 0,
    map.minute ?? 0,
    map.second ?? 0,
  );
  const offsetMs = tzAsUtc - naiveUtc;
  return naiveUtc - offsetMs;
}

export function getDefaultTargetYear(now: Date = new Date()): number {
  // Always celebrate New Year 2027 as the active edition; roll forward cleanly after Jan 7.
  const year = now.getFullYear();
  if (year < 2027) return 2027;
  if (year === 2027 && now.getMonth() === 0 && now.getDate() <= 7) return 2027;
  return year + 1;
}

export function calculateCountdown(
  targetYear: number = 2027,
  nowMs: number = Date.now(),
  timeZone?: string,
): CountdownBreakdown {
  const targetMs = getMidnightTimestamp(targetYear, timeZone);
  const yearStartMs = getMidnightTimestamp(targetYear - 1, timeZone);
  const diff = targetMs - nowMs;
  const yearSpan = Math.max(1, targetMs - yearStartMs);
  const elapsed = Math.min(yearSpan, Math.max(0, nowMs - yearStartMs));
  const progressPercent = Number(((elapsed / yearSpan) * 100).toFixed(2));

  if (diff <= 0) {
    return {
      targetYear,
      targetIso: new Date(targetMs).toISOString(),
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalMsRemaining: 0,
      isMidnightArrived: true,
      progressPercent: 100,
    };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    targetYear,
    targetIso: new Date(targetMs).toISOString(),
    days,
    hours,
    minutes,
    seconds,
    totalMsRemaining: diff,
    isMidnightArrived: false,
    progressPercent,
  };
}

export function pad2(value: number): string {
  return String(Math.max(0, Math.floor(value))).padStart(2, "0");
}

export const COUNTDOWN_TIMEZONES = [
  { id: "", label: "Local Time" },
  { id: "UTC", label: "UTC" },
  { id: "America/New_York", label: "New York (EST)" },
  { id: "Europe/London", label: "London (GMT)" },
  { id: "Europe/Paris", label: "Paris (CET)" },
  { id: "Asia/Kolkata", label: "India (IST)" },
  { id: "Asia/Tokyo", label: "Tokyo (JST)" },
  { id: "Australia/Sydney", label: "Sydney (AEDT)" },
] as const;

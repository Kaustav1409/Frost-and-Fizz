"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils/cn";

interface GarlandBulb {
  id: string;
  leftPct: number;
  topPx: number;
  sizePx: number;
  tone: "gold" | "ivory" | "burgundy";
  durationSec: number;
  delaySec: number;
}

interface HangingCharm {
  id: string;
  leftPct: number;
  wireTopPx: number;
  dropPx: number;
  kind: "gold-bauble" | "burgundy-bauble" | "star";
  swayDurationSec: number;
  swayDelaySec: number;
}

/**
 * Desktop 4-swag catenary geometry (viewBox 1440 x 64):
 * Path: M0 6 Q180 42 360 6 Q540 42 720 6 Q900 42 1080 6 Q1260 42 1440 6
 * For each 25% swag span (u in [0,1]): y(u) = 6 + 2 * u * (1 - u) * 36
 *   u = 0.22 -> y ≈ 18.4px
 *   u = 0.50 -> y = 24.0px
 *   u = 0.78 -> y ≈ 18.4px
 *   pinch (u = 0/1) -> y = 6.0px
 */
const DESKTOP_BULBS: readonly GarlandBulb[] = [
  // Swag 1 (0% – 25%)
  { id: "d1", leftPct: 5.5, topPx: 18, sizePx: 6, tone: "gold", durationSec: 3.2, delaySec: 0.0 },
  { id: "d2", leftPct: 12.5, topPx: 24, sizePx: 8, tone: "ivory", durationSec: 3.9, delaySec: 0.8 },
  { id: "d3", leftPct: 19.5, topPx: 18, sizePx: 6, tone: "gold", durationSec: 3.4, delaySec: 1.7 },
  // Pinch 1
  { id: "d4", leftPct: 25, topPx: 6, sizePx: 5, tone: "burgundy", durationSec: 4.3, delaySec: 0.4 },
  // Swag 2 (25% – 50%)
  { id: "d5", leftPct: 30.5, topPx: 18, sizePx: 6, tone: "ivory", durationSec: 3.7, delaySec: 2.1 },
  { id: "d6", leftPct: 37.5, topPx: 24, sizePx: 8, tone: "gold", durationSec: 3.0, delaySec: 1.1 },
  { id: "d7", leftPct: 44.5, topPx: 18, sizePx: 6, tone: "ivory", durationSec: 3.6, delaySec: 2.5 },
  // Pinch 2 (Center)
  { id: "d8", leftPct: 50, topPx: 6, sizePx: 6, tone: "gold", durationSec: 4.1, delaySec: 0.7 },
  // Swag 3 (50% – 75%)
  { id: "d9", leftPct: 55.5, topPx: 18, sizePx: 6, tone: "gold", durationSec: 3.3, delaySec: 1.9 },
  { id: "d10", leftPct: 62.5, topPx: 24, sizePx: 8, tone: "ivory", durationSec: 3.8, delaySec: 0.3 },
  { id: "d11", leftPct: 69.5, topPx: 18, sizePx: 6, tone: "gold", durationSec: 2.9, delaySec: 1.4 },
  // Pinch 3
  { id: "d12", leftPct: 75, topPx: 6, sizePx: 5, tone: "burgundy", durationSec: 4.5, delaySec: 2.2 },
  // Swag 4 (75% – 100%)
  { id: "d13", leftPct: 80.5, topPx: 18, sizePx: 6, tone: "ivory", durationSec: 3.5, delaySec: 0.6 },
  { id: "d14", leftPct: 87.5, topPx: 24, sizePx: 8, tone: "gold", durationSec: 3.1, delaySec: 1.8 },
  { id: "d15", leftPct: 94.5, topPx: 18, sizePx: 6, tone: "ivory", durationSec: 3.7, delaySec: 1.2 },
];

const DESKTOP_CHARMS: readonly HangingCharm[] = [
  { id: "c1", leftPct: 12.5, wireTopPx: 24, dropPx: 14, kind: "gold-bauble", swayDurationSec: 5.8, swayDelaySec: 0.0 },
  { id: "c2", leftPct: 37.5, wireTopPx: 24, dropPx: 13, kind: "burgundy-bauble", swayDurationSec: 6.4, swayDelaySec: 0.7 },
  { id: "c3", leftPct: 50.0, wireTopPx: 6, dropPx: 18, kind: "star", swayDurationSec: 5.2, swayDelaySec: 0.3 },
  { id: "c4", leftPct: 62.5, wireTopPx: 24, dropPx: 14, kind: "gold-bauble", swayDurationSec: 6.1, swayDelaySec: 1.1 },
  { id: "c5", leftPct: 87.5, wireTopPx: 24, dropPx: 13, kind: "burgundy-bauble", swayDurationSec: 5.5, swayDelaySec: 0.5 },
];

/**
 * Simplified 2-swag mobile garland (viewBox 400 x 44):
 * Path: M0 5 Q100 31 200 5 Q300 31 400 5
 * u = 0.25 -> y ≈ 14.8px, u = 0.50 -> y = 18px
 */
const MOBILE_BULBS: readonly GarlandBulb[] = [
  { id: "m1", leftPct: 12.5, topPx: 15, sizePx: 6, tone: "gold", durationSec: 3.2, delaySec: 0.0 },
  { id: "m2", leftPct: 25, topPx: 18, sizePx: 7, tone: "ivory", durationSec: 3.9, delaySec: 0.9 },
  { id: "m3", leftPct: 37.5, topPx: 15, sizePx: 6, tone: "burgundy", durationSec: 4.3, delaySec: 1.6 },
  { id: "m4", leftPct: 50, topPx: 5, sizePx: 6, tone: "gold", durationSec: 3.5, delaySec: 0.4 },
  { id: "m5", leftPct: 62.5, topPx: 15, sizePx: 6, tone: "ivory", durationSec: 3.8, delaySec: 2.0 },
  { id: "m6", leftPct: 75, topPx: 18, sizePx: 7, tone: "gold", durationSec: 3.1, delaySec: 1.1 },
  { id: "m7", leftPct: 87.5, topPx: 15, sizePx: 6, tone: "ivory", durationSec: 3.6, delaySec: 1.8 },
];

/**
 * Dedicated full-width festive garland strip in normal document flow directly
 * beneath SiteHeader. Shares the exact canonical `#10231D` (Midnight Forest)
 * background as the header so header + garland appear as one seamless,
 * borderless luxury festive architectural unit with zero hero-image bleed.
 */
export function FestiveGarlandStrip() {
  return (
    <div
      aria-hidden="true"
      data-testid="festive-fairy-lights"
      className="pointer-events-none relative z-30 h-[44px] w-full select-none bg-midnight-forest sm:h-[64px]"
    >
      {/* Desktop & Tablet 4-Swag Garland */}
      <div className="relative hidden h-full w-full sm:block">
        <svg
          viewBox="0 0 1440 64"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
        >
          <path
            d="M0 6 Q180 42 360 6 Q540 42 720 6 Q900 42 1080 6 Q1260 42 1440 6"
            fill="none"
            stroke="#D8B878"
            strokeOpacity="0.42"
            strokeWidth="1.25"
          />
        </svg>

        {DESKTOP_BULBS.map((bulb) => (
          <span
            key={bulb.id}
            style={{
              left: `${bulb.leftPct}%`,
              top: `${bulb.topPx}px`,
              width: `${bulb.sizePx}px`,
              height: `${bulb.sizePx}px`,
              animationDuration: `${bulb.durationSec}s`,
              animationDelay: `${bulb.delaySec}s`,
            }}
            className={cn(
              "ff-bulb-glow absolute rounded-full",
              bulb.tone === "gold" &&
                "bg-champagne-gold shadow-[0_0_12px_3px_rgba(216,184,120,0.82)]",
              bulb.tone === "ivory" &&
                "bg-snow-white shadow-[0_0_11px_2px_rgba(255,253,248,0.78)]",
              bulb.tone === "burgundy" &&
                "bg-velvet-burgundy ring-1 ring-champagne-gold/85 shadow-[0_0_10px_2px_rgba(216,184,120,0.55)]",
            )}
          />
        ))}

        {DESKTOP_CHARMS.map((charm) => (
          <motion.div
            key={charm.id}
            style={{
              left: `${charm.leftPct}%`,
              top: `${charm.wireTopPx}px`,
            }}
            animate={{ rotate: [-2.4, 2.4, -2.4] }}
            transition={{
              duration: charm.swayDurationSec,
              delay: charm.swayDelaySec,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute -translate-x-1/2 origin-top"
          >
            <div
              className="mx-auto w-px bg-champagne-gold/45"
              style={{ height: `${charm.dropPx}px` }}
            />
            {charm.kind === "star" ? (
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                className="-mt-0.5 drop-shadow-[0_0_6px_rgba(216,184,120,0.7)]"
              >
                <path
                  d="M8 0.5L9.7 5.8L15 7.5L9.7 9.2L8 14.5L6.3 9.2L1 7.5L6.3 5.8L8 0.5Z"
                  fill="#D8B878"
                />
              </svg>
            ) : (
              <svg
                width="18"
                height="20"
                viewBox="0 0 18 20"
                fill="none"
                className="-mt-0.5"
              >
                <rect x="6.5" y="0" width="5" height="3" rx="1" fill="#D8B878" />
                <circle
                  cx="9"
                  cy="11"
                  r="7.2"
                  fill={
                    charm.kind === "gold-bauble"
                      ? "url(#garlandGold)"
                      : "url(#garlandBurgundy)"
                  }
                  stroke="#D8B878"
                  strokeOpacity="0.65"
                  strokeWidth="0.9"
                />
                <circle cx="6.8" cy="8.5" r="1.5" fill="#FFFDF8" fillOpacity="0.45" />
                <defs>
                  <radialGradient id="garlandGold" cx="0.35" cy="0.3" r="0.75">
                    <stop offset="0%" stopColor="#F8F2E8" stopOpacity="0.9" />
                    <stop offset="50%" stopColor="#D8B878" />
                    <stop offset="100%" stopColor="#18372C" />
                  </radialGradient>
                  <radialGradient id="garlandBurgundy" cx="0.35" cy="0.3" r="0.75">
                    <stop offset="0%" stopColor="#D8B878" stopOpacity="0.55" />
                    <stop offset="48%" stopColor="#5C1728" />
                    <stop offset="100%" stopColor="#111827" />
                  </radialGradient>
                </defs>
              </svg>
            )}
          </motion.div>
        ))}
      </div>

      {/* Simplified Airy 2-Swag Mobile Garland */}
      <div className="relative h-full w-full sm:hidden">
        <svg
          viewBox="0 0 400 44"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
        >
          <path
            d="M0 5 Q100 31 200 5 Q300 31 400 5"
            fill="none"
            stroke="#D8B878"
            strokeOpacity="0.4"
            strokeWidth="1.15"
          />
        </svg>

        {MOBILE_BULBS.map((bulb) => (
          <span
            key={bulb.id}
            style={{
              left: `${bulb.leftPct}%`,
              top: `${bulb.topPx}px`,
              width: `${bulb.sizePx}px`,
              height: `${bulb.sizePx}px`,
              animationDuration: `${bulb.durationSec}s`,
              animationDelay: `${bulb.delaySec}s`,
            }}
            className={cn(
              "ff-bulb-glow absolute rounded-full",
              bulb.tone === "gold" &&
                "bg-champagne-gold shadow-[0_0_10px_2px_rgba(216,184,120,0.8)]",
              bulb.tone === "ivory" &&
                "bg-snow-white shadow-[0_0_10px_2px_rgba(255,253,248,0.75)]",
              bulb.tone === "burgundy" &&
                "bg-velvet-burgundy ring-1 ring-champagne-gold/80 shadow-[0_0_9px_2px_rgba(216,184,120,0.5)]",
            )}
          />
        ))}
      </div>
    </div>
  );
}

/** Backwards-compatible alias for existing imports & tests. */
export const FestiveFairyLights = FestiveGarlandStrip;

/**
 * Architectural hanging Christmas baubles for standalone ceremonial cards
 * (such as the recipient gift reveal view).
 */
export function HangingOrnaments({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-x-0 top-0 z-10 hidden justify-between px-6 sm:flex lg:px-14",
        className,
      )}
    >
      <div className="flex items-start gap-5">
        <motion.svg
          width="30"
          height="84"
          viewBox="0 0 30 84"
          fill="none"
          className="origin-top"
          animate={{ rotate: [-2, 2, -2] }}
          transition={{ duration: 6.2, repeat: Infinity, ease: "easeInOut" }}
        >
          <line x1="15" y1="0" x2="15" y2="50" stroke="#D8B878" strokeOpacity="0.42" strokeWidth="1" />
          <rect x="12" y="48" width="6" height="4" rx="1" fill="#D8B878" />
          <circle cx="15" cy="64" r="12" fill="url(#ornGold2)" stroke="#D8B878" strokeOpacity="0.6" strokeWidth="1" />
          <defs>
            <radialGradient id="ornGold2" cx="0.35" cy="0.3" r="0.75">
              <stop offset="0%" stopColor="#F8F2E8" stopOpacity="0.85" />
              <stop offset="48%" stopColor="#D8B878" />
              <stop offset="100%" stopColor="#18372C" />
            </radialGradient>
          </defs>
        </motion.svg>
      </div>

      <div className="flex items-start gap-5">
        <motion.svg
          width="30"
          height="80"
          viewBox="0 0 30 80"
          fill="none"
          className="origin-top"
          animate={{ rotate: [2, -2, 2] }}
          transition={{ duration: 6.6, delay: 0.7, repeat: Infinity, ease: "easeInOut" }}
        >
          <line x1="15" y1="0" x2="15" y2="46" stroke="#D8B878" strokeOpacity="0.42" strokeWidth="1" />
          <rect x="12" y="44" width="6" height="4" rx="1" fill="#D8B878" />
          <circle cx="15" cy="60" r="12" fill="url(#ornBurg2)" stroke="#D8B878" strokeOpacity="0.6" strokeWidth="1" />
          <defs>
            <radialGradient id="ornBurg2" cx="0.35" cy="0.3" r="0.75">
              <stop offset="0%" stopColor="#F8F2E8" stopOpacity="0.45" />
              <stop offset="48%" stopColor="#5C1728" />
              <stop offset="100%" stopColor="#111827" />
            </radialGradient>
          </defs>
        </motion.svg>
      </div>
    </div>
  );
}

"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils/cn";

interface FairyBulb {
  leftPct: number;
  topPx: number;
  sizePx: number;
  tone: "gold" | "ivory" | "burgundy";
  durationSec: number;
  delaySec: number;
  hideOnMobile?: boolean;
}

/**
 * Curated bulb positions computed directly along the four downward catenary
 * swags (`M0 0 Q180 18 360 0 Q540 18 720 0 Q900 18 1080 0 Q1260 18 1440 0`).
 * Every bulb rests directly on the wire with natural size & phase variation.
 */
const FAIRY_BULBS: readonly FairyBulb[] = [
  // Swag 1 (0% – 25%)
  { leftPct: 5, topPx: 6, sizePx: 6, tone: "gold", durationSec: 3.1, delaySec: 0.0 },
  { leftPct: 12.5, topPx: 9, sizePx: 8, tone: "ivory", durationSec: 3.8, delaySec: 0.9 },
  { leftPct: 20, topPx: 6, sizePx: 7, tone: "burgundy", durationSec: 4.4, delaySec: 1.6, hideOnMobile: true },
  // Pinch 1
  { leftPct: 25, topPx: 1, sizePx: 5, tone: "gold", durationSec: 2.9, delaySec: 0.5, hideOnMobile: true },
  // Swag 2 (25% – 50%)
  { leftPct: 30, topPx: 6, sizePx: 7, tone: "ivory", durationSec: 4.1, delaySec: 2.1, hideOnMobile: true },
  { leftPct: 37.5, topPx: 9, sizePx: 8, tone: "gold", durationSec: 3.3, delaySec: 1.1 },
  { leftPct: 45, topPx: 6, sizePx: 6, tone: "ivory", durationSec: 3.6, delaySec: 2.4, hideOnMobile: true },
  // Pinch 2 (Center)
  { leftPct: 50, topPx: 1, sizePx: 6, tone: "burgundy", durationSec: 4.6, delaySec: 0.7 },
  // Swag 3 (50% – 75%)
  { leftPct: 55, topPx: 6, sizePx: 7, tone: "gold", durationSec: 3.0, delaySec: 1.8, hideOnMobile: true },
  { leftPct: 62.5, topPx: 9, sizePx: 8, tone: "ivory", durationSec: 3.9, delaySec: 0.3 },
  { leftPct: 70, topPx: 6, sizePx: 6, tone: "gold", durationSec: 2.8, delaySec: 1.4, hideOnMobile: true },
  // Pinch 3
  { leftPct: 75, topPx: 1, sizePx: 5, tone: "burgundy", durationSec: 4.2, delaySec: 2.2, hideOnMobile: true },
  // Swag 4 (75% – 100%)
  { leftPct: 80, topPx: 6, sizePx: 7, tone: "ivory", durationSec: 3.5, delaySec: 0.6, hideOnMobile: true },
  { leftPct: 87.5, topPx: 9, sizePx: 8, tone: "gold", durationSec: 3.2, delaySec: 1.9 },
  { leftPct: 95, topPx: 6, sizePx: 6, tone: "ivory", durationSec: 3.7, delaySec: 1.2 },
];

/**
 * Luxury festive fairy-light garland suspended seamlessly from the bottom edge
 * of the site header (transparent container, overflow-visible so soft radial
 * bulb halos are never clipped into a horizontal seam).
 */
export function FestiveFairyLights() {
  return (
    <div
      aria-hidden="true"
      data-testid="festive-fairy-lights"
      className="pointer-events-none absolute inset-x-0 top-full h-7 overflow-visible"
    >
      {/* Four gentle downward catenary swags emerging seamlessly from header bottom */}
      <svg
        viewBox="0 0 1440 28"
        preserveAspectRatio="none"
        className="absolute inset-x-0 top-0 h-7 w-full overflow-visible"
      >
        <path
          d="M0 0 Q180 18 360 0 Q540 18 720 0 Q900 18 1080 0 Q1260 18 1440 0"
          fill="none"
          stroke="#D8B878"
          strokeOpacity="0.34"
          strokeWidth="1.1"
        />
      </svg>

      {FAIRY_BULBS.map((bulb) => (
        <span
          key={bulb.leftPct}
          style={{
            left: `${bulb.leftPct}%`,
            top: `${bulb.topPx}px`,
            width: `${bulb.sizePx}px`,
            height: `${bulb.sizePx}px`,
            animationDuration: `${bulb.durationSec}s`,
            animationDelay: `${bulb.delaySec}s`,
          }}
          className={cn(
            "ff-bulb-glow absolute -translate-x-1/2 -translate-y-1/2 rounded-full",
            bulb.hideOnMobile && "hidden sm:block",
            bulb.tone === "gold" &&
              "bg-champagne-gold shadow-[0_0_12px_3px_rgba(216,184,120,0.85)]",
            bulb.tone === "ivory" &&
              "bg-snow-white shadow-[0_0_12px_3px_rgba(255,253,248,0.82)]",
            bulb.tone === "burgundy" &&
              "bg-velvet-burgundy ring-1 ring-champagne-gold/85 shadow-[0_0_12px_3px_rgba(216,184,120,0.58)]",
          )}
        />
      ))}
    </div>
  );
}

/**
 * Architectural hanging Christmas baubles (Champagne Gold & Velvet Burgundy)
 * suspended from top corners of hero/reveal sections. Gently sway via GPU
 * transforms and never overlap readable text or controls.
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
      {/* Left Cluster */}
      <div className="flex items-start gap-6">
        <motion.svg
          width="36"
          height="108"
          viewBox="0 0 36 108"
          fill="none"
          className="origin-top"
          animate={{ rotate: [-2.2, 2.2, -2.2] }}
          transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }}
        >
          <line
            x1="18"
            y1="0"
            x2="18"
            y2="68"
            stroke="#D8B878"
            strokeOpacity="0.45"
            strokeWidth="1"
          />
          <rect x="14" y="66" width="8" height="5" rx="1.5" fill="#D8B878" />
          <circle
            cx="18"
            cy="86"
            r="15"
            fill="url(#ornamentGold)"
            stroke="#D8B878"
            strokeOpacity="0.65"
            strokeWidth="1"
          />
          <path
            d="M18 76L19.6 81.2L25 82.8L19.6 84.4L18 89.6L16.4 84.4L11 82.8L16.4 81.2L18 76Z"
            fill="#FFFDF8"
            fillOpacity="0.7"
          />
          <defs>
            <radialGradient id="ornamentGold" cx="0.35" cy="0.3" r="0.75">
              <stop offset="0%" stopColor="#F8F2E8" stopOpacity="0.85" />
              <stop offset="45%" stopColor="#D8B878" />
              <stop offset="100%" stopColor="#18372C" />
            </radialGradient>
          </defs>
        </motion.svg>

        <motion.svg
          width="28"
          height="78"
          viewBox="0 0 28 78"
          fill="none"
          className="origin-top"
          animate={{ rotate: [2, -2, 2] }}
          transition={{
            duration: 5.4,
            delay: 0.6,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <line
            x1="14"
            y1="0"
            x2="14"
            y2="48"
            stroke="#D8B878"
            strokeOpacity="0.38"
            strokeWidth="1"
          />
          <rect x="11" y="46" width="6" height="4" rx="1" fill="#D8B878" />
          <circle
            cx="14"
            cy="61"
            r="11.5"
            fill="url(#ornamentBurgundy)"
            stroke="#D8B878"
            strokeOpacity="0.55"
            strokeWidth="1"
          />
          <defs>
            <radialGradient id="ornamentBurgundy" cx="0.35" cy="0.3" r="0.75">
              <stop offset="0%" stopColor="#D8B878" stopOpacity="0.55" />
              <stop offset="45%" stopColor="#5C1728" />
              <stop offset="100%" stopColor="#10231D" />
            </radialGradient>
          </defs>
        </motion.svg>
      </div>

      {/* Right Cluster */}
      <div className="flex items-start gap-6">
        <motion.svg
          width="26"
          height="74"
          viewBox="0 0 26 74"
          fill="none"
          className="origin-top"
          animate={{ rotate: [-1.8, 1.8, -1.8] }}
          transition={{
            duration: 5.8,
            delay: 0.3,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <line
            x1="13"
            y1="0"
            x2="13"
            y2="46"
            stroke="#D8B878"
            strokeOpacity="0.4"
            strokeWidth="1"
          />
          <path
            d="M13 46L15.4 53.2L23 55.6L15.4 58L13 65.2L10.6 58L3 55.6L10.6 53.2L13 46Z"
            fill="#D8B878"
            fillOpacity="0.85"
          />
        </motion.svg>

        <motion.svg
          width="34"
          height="100"
          viewBox="0 0 34 100"
          fill="none"
          className="origin-top"
          animate={{ rotate: [2.1, -2.1, 2.1] }}
          transition={{
            duration: 6.8,
            delay: 0.9,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <line
            x1="17"
            y1="0"
            x2="17"
            y2="62"
            stroke="#D8B878"
            strokeOpacity="0.45"
            strokeWidth="1"
          />
          <rect
            x="13.5"
            y="60"
            width="7"
            height="4.5"
            rx="1.2"
            fill="#D8B878"
          />
          <circle
            cx="17"
            cy="79"
            r="14"
            fill="url(#ornamentBurgundyR)"
            stroke="#D8B878"
            strokeOpacity="0.65"
            strokeWidth="1"
          />
          <defs>
            <radialGradient id="ornamentBurgundyR" cx="0.32" cy="0.28" r="0.78">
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

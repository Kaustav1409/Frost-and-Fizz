"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils/cn";

interface GarlandBulbOverlay {
  id: string;
  leftPct: number;
  topPct: number;
  tone: "gold" | "ivory";
  intensity: "soft" | "medium" | "warm";
  durationSec: number;
  delaySec: number;
  sparkle?: boolean;
}

/**
 * Exact detected bulb centers inside the losslessly trimmed transparent PNG
 * (`public/images/festive/transparent-christmas-garland.png`, 2172 x 128).
 * Because both the artwork and these overlays live inside the same
 * `aspect-[2172/128]` frame, alignment remains locked across every viewport.
 * Per-bulb intensity & slower staggered durations prevent uniform LED blinking.
 */
const GARLAND_BULB_OVERLAYS: readonly GarlandBulbOverlay[] = [
  { id: "b1", leftPct: 5.64, topPct: 44.62, tone: "gold", intensity: "soft", durationSec: 4.8, delaySec: 0.2 },
  { id: "b2", leftPct: 12.55, topPct: 56.49, tone: "ivory", intensity: "warm", durationSec: 5.6, delaySec: 1.3, sparkle: true },
  { id: "b3", leftPct: 19.57, topPct: 44.09, tone: "gold", intensity: "medium", durationSec: 4.5, delaySec: 2.6 },
  { id: "b4", leftPct: 30.62, topPct: 43.26, tone: "ivory", intensity: "soft", durationSec: 5.3, delaySec: 0.7 },
  { id: "b5", leftPct: 37.72, topPct: 52.57, tone: "gold", intensity: "warm", durationSec: 4.9, delaySec: 3.1, sparkle: true },
  { id: "b6", leftPct: 44.55, topPct: 43.39, tone: "ivory", intensity: "medium", durationSec: 5.9, delaySec: 1.9 },
  { id: "b7", leftPct: 50.27, topPct: 25.04, tone: "gold", intensity: "warm", durationSec: 6.2, delaySec: 0.5, sparkle: true },
  { id: "b8", leftPct: 55.8, topPct: 44.06, tone: "gold", intensity: "soft", durationSec: 4.6, delaySec: 2.8 },
  { id: "b9", leftPct: 62.72, topPct: 55.56, tone: "ivory", intensity: "warm", durationSec: 5.4, delaySec: 1.1, sparkle: true },
  { id: "b10", leftPct: 69.62, topPct: 44.19, tone: "gold", intensity: "medium", durationSec: 4.3, delaySec: 2.1 },
  { id: "b11", leftPct: 80.68, topPct: 43.43, tone: "ivory", intensity: "soft", durationSec: 5.7, delaySec: 0.4 },
  { id: "b12", leftPct: 87.77, topPct: 52.77, tone: "gold", intensity: "warm", durationSec: 5.1, delaySec: 2.5, sparkle: true },
  { id: "b13", leftPct: 94.73, topPct: 44.17, tone: "ivory", intensity: "medium", durationSec: 5.5, delaySec: 1.6 },
];

const GARLAND_JEWEL_ACCENTS = [
  // Two velvet-burgundy pinch jewels & center hanging gold star delicate glint
  { id: "j1", leftPct: 25.05, topPct: 24.5, kind: "burgundy" as const, durationSec: 6.0, delaySec: 0.9 },
  { id: "j2", leftPct: 75.05, topPct: 24.5, kind: "burgundy" as const, durationSec: 6.4, delaySec: 2.7 },
  { id: "star", leftPct: 50.05, topPct: 58.5, kind: "star" as const, durationSec: 5.2, delaySec: 1.5 },
] as const;

const GARLAND_SRC = "/images/festive/transparent-christmas-garland.png";

function getHaloBackground(tone: "gold" | "ivory", intensity: "soft" | "medium" | "warm") {
  const coreAlpha = intensity === "warm" ? 0.46 : intensity === "medium" ? 0.34 : 0.24;
  const midAlpha = intensity === "warm" ? 0.18 : intensity === "medium" ? 0.13 : 0.09;
  if (tone === "ivory") {
    return `radial-gradient(circle, rgba(255,253,248,${coreAlpha}) 0%, rgba(216,184,120,${midAlpha}) 42%, rgba(216,184,120,0) 70%)`;
  }
  return `radial-gradient(circle, rgba(255,244,214,${coreAlpha}) 0%, rgba(216,184,120,${midAlpha}) 44%, rgba(216,184,120,0) 70%)`;
}

function GarlandSegment({
  phaseOffsetSec = 0,
  className,
}: {
  phaseOffsetSec?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative aspect-[2172/128] h-[38px] shrink-0 sm:h-[50px] lg:h-[56px]",
        className,
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={GARLAND_SRC}
        alt=""
        width={2172}
        height={128}
        decoding="async"
        draggable={false}
        className="block h-full w-full select-none object-contain opacity-[0.74] brightness-[0.84] saturate-[0.86]"
      />

      {/* Restrained, tight warm twinkling overlays locked to exact bulb centers */}
      {GARLAND_BULB_OVERLAYS.map((bulb) => {
        const delay = +(bulb.delaySec + phaseOffsetSec).toFixed(2);
        return (
          <span key={bulb.id} className="pointer-events-none">
            <span
              style={{
                left: `${bulb.leftPct}%`,
                top: `${bulb.topPct}%`,
                animationDuration: `${bulb.durationSec}s`,
                animationDelay: `${delay}s`,
                background: getHaloBackground(bulb.tone, bulb.intensity),
              }}
              className="ff-garland-halo absolute aspect-square w-[1.1%] rounded-full"
            />
            {bulb.sparkle && (
              <span
                style={{
                  left: `${bulb.leftPct}%`,
                  top: `${bulb.topPct}%`,
                  animationDuration: `${+(bulb.durationSec * 1.12).toFixed(2)}s`,
                  animationDelay: `${+(delay + 0.45).toFixed(2)}s`,
                  background:
                    "radial-gradient(circle, rgba(255,253,248,0.72) 0%, rgba(255,253,248,0) 68%)",
                }}
                className="ff-garland-sparkle absolute aspect-square w-[0.45%] rounded-full"
              />
            )}
          </span>
        );
      })}

      {/* Delicate velvet-burgundy pinch shimmer & center hanging star glint */}
      {GARLAND_JEWEL_ACCENTS.map((accent) => {
        const delay = +(accent.delaySec + phaseOffsetSec).toFixed(2);
        return (
          <span
            key={accent.id}
            style={{
              left: `${accent.leftPct}%`,
              top: `${accent.topPct}%`,
              animationDuration: `${accent.durationSec}s`,
              animationDelay: `${delay}s`,
              background:
                accent.kind === "burgundy"
                  ? "radial-gradient(circle, rgba(216,184,120,0.24) 0%, rgba(92,23,40,0.32) 44%, rgba(92,23,40,0) 72%)"
                  : "radial-gradient(circle, rgba(255,253,248,0.5) 0%, rgba(216,184,120,0.22) 44%, rgba(216,184,120,0) 72%)",
            }}
            className="ff-garland-jewel pointer-events-none absolute aspect-square w-[1.0%] rounded-full"
          />
        );
      })}
    </div>
  );
}

/**
 * Transparent floating Christmas garland overlay mounted immediately beneath
 * SiteHeader with zero background color so the hero sky or page surface remains
 * completely visible through all transparent regions. Preserves natural 2172:128
 * aspect ratio at every viewport width via centered + seamless flanking segments.
 */
export function FestiveGarlandStrip() {
  return (
    <div
      aria-hidden="true"
      data-testid="festive-fairy-lights"
      className="pointer-events-none absolute inset-x-0 top-0 z-30 flex w-full justify-center overflow-x-clip bg-transparent select-none"
    >
      <GarlandSegment phaseOffsetSec={0.85} className="hidden -mr-px md:block" />
      <GarlandSegment phaseOffsetSec={0} />
      <GarlandSegment phaseOffsetSec={1.45} className="hidden -ml-px md:block" />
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

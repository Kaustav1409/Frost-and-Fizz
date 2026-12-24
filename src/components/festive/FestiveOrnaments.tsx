"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils/cn";

interface GarlandBulbOverlay {
  id: string;
  leftPct: number;
  topPct: number;
  tone: "gold" | "ivory";
  intensity: "whisper" | "soft" | "warm" | "gleam";
  durationSec: number;
  delaySec: number;
  sparkle?: boolean;
}

/**
 * Exact detected bulb centers inside the losslessly trimmed transparent PNG
 * (`public/images/festive/transparent-christmas-garland.png`, 2172 x 128).
 * Because both the artwork and these overlays live inside the same
 * `aspect-[2172/128]` frame, alignment remains locked across every viewport.
 * Four organic luminance tiers and non-harmonic timings avoid a uniform row.
 */
const GARLAND_BULB_OVERLAYS: readonly GarlandBulbOverlay[] = [
  { id: "b1", leftPct: 5.64, topPct: 44.62, tone: "gold", intensity: "whisper", durationSec: 5.4, delaySec: 0.3 },
  { id: "b2", leftPct: 12.55, topPct: 56.49, tone: "ivory", intensity: "gleam", durationSec: 6.3, delaySec: 1.7, sparkle: true },
  { id: "b3", leftPct: 19.57, topPct: 44.09, tone: "gold", intensity: "soft", durationSec: 4.9, delaySec: 3.1 },
  { id: "b4", leftPct: 30.62, topPct: 43.26, tone: "ivory", intensity: "whisper", durationSec: 5.8, delaySec: 0.8 },
  { id: "b5", leftPct: 37.72, topPct: 52.57, tone: "gold", intensity: "warm", durationSec: 5.1, delaySec: 3.7, sparkle: true },
  { id: "b6", leftPct: 44.55, topPct: 43.39, tone: "ivory", intensity: "soft", durationSec: 6.7, delaySec: 2.2 },
  { id: "b7", leftPct: 50.27, topPct: 25.04, tone: "gold", intensity: "gleam", durationSec: 7.1, delaySec: 0.6, sparkle: true },
  { id: "b8", leftPct: 55.8, topPct: 44.06, tone: "gold", intensity: "whisper", durationSec: 4.7, delaySec: 2.9 },
  { id: "b9", leftPct: 62.72, topPct: 55.56, tone: "ivory", intensity: "warm", durationSec: 6.1, delaySec: 1.4, sparkle: true },
  { id: "b10", leftPct: 69.62, topPct: 44.19, tone: "gold", intensity: "soft", durationSec: 4.6, delaySec: 2.5 },
  { id: "b11", leftPct: 80.68, topPct: 43.43, tone: "ivory", intensity: "whisper", durationSec: 6.5, delaySec: 0.5 },
  { id: "b12", leftPct: 87.77, topPct: 52.77, tone: "gold", intensity: "gleam", durationSec: 5.5, delaySec: 2.8, sparkle: true },
  { id: "b13", leftPct: 94.73, topPct: 44.17, tone: "ivory", intensity: "soft", durationSec: 5.9, delaySec: 1.9 },
];

const GARLAND_JEWEL_ACCENTS = [
  // Two velvet-burgundy pinch jewels & center hanging gold star subtle glint
  { id: "j1", leftPct: 25.05, topPct: 24.5, kind: "burgundy" as const, durationSec: 6.6, delaySec: 1.1 },
  { id: "j2", leftPct: 75.05, topPct: 24.5, kind: "burgundy" as const, durationSec: 7.0, delaySec: 3.0 },
  { id: "star", leftPct: 50.05, topPct: 58.5, kind: "star" as const, durationSec: 5.8, delaySec: 1.6 },
] as const;

const GARLAND_SRC = "/images/festive/transparent-christmas-garland.png";

function getHaloBackground(
  tone: "gold" | "ivory",
  intensity: GarlandBulbOverlay["intensity"],
) {
  const coreAlpha =
    intensity === "gleam"
      ? 0.42
      : intensity === "warm"
        ? 0.34
        : intensity === "soft"
          ? 0.25
          : 0.16;
  const midAlpha =
    intensity === "gleam"
      ? 0.16
      : intensity === "warm"
        ? 0.12
        : intensity === "soft"
          ? 0.08
          : 0.05;
  if (tone === "ivory") {
    return `radial-gradient(circle, rgba(255,248,235,${coreAlpha}) 0%, rgba(216,184,120,${midAlpha}) 42%, rgba(216,184,120,0) 68%)`;
  }
  return `radial-gradient(circle, rgba(238,215,161,${coreAlpha}) 0%, rgba(216,184,120,${midAlpha}) 44%, rgba(216,184,120,0) 68%)`;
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
        "relative aspect-[2172/128] h-[34px] shrink-0 sm:h-[44px] lg:h-[48px]",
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
        className="block h-full w-full select-none object-contain opacity-[0.60] brightness-[0.78] contrast-[1.06] saturate-[0.84]"
      />

      {/* Restrained, tight warm twinkling overlays locked to exact bulb centers */}
      {GARLAND_BULB_OVERLAYS.map((bulb) => {
        const delay = +(bulb.delaySec + phaseOffsetSec).toFixed(2);
        const haloWidth =
          bulb.intensity === "gleam"
            ? "w-[1.15%]"
            : bulb.intensity === "warm"
              ? "w-[1.05%]"
              : "w-[0.95%]";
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
              className={cn(
                "ff-garland-halo absolute aspect-square rounded-full",
                haloWidth,
              )}
            />
            {bulb.sparkle && (
              <span
                style={{
                  left: `${bulb.leftPct}%`,
                  top: `${bulb.topPct}%`,
                  animationDuration: `${+(bulb.durationSec * 1.14).toFixed(2)}s`,
                  animationDelay: `${+(delay + 0.55).toFixed(2)}s`,
                  background:
                    "radial-gradient(circle, rgba(255,253,248,0.62) 0%, rgba(255,253,248,0) 68%)",
                }}
                className="ff-garland-sparkle absolute aspect-square w-[0.42%] rounded-full"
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
                  ? "radial-gradient(circle, rgba(216,184,120,0.20) 0%, rgba(92,23,40,0.28) 44%, rgba(92,23,40,0) 72%)"
                  : "radial-gradient(circle, rgba(255,253,248,0.42) 0%, rgba(216,184,120,0.18) 44%, rgba(216,184,120,0) 72%)",
            }}
            className="ff-garland-jewel pointer-events-none absolute aspect-square w-[0.95%] rounded-full"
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
 * aspect ratio at every viewport width via centered + subtly tapered flanking segments.
 */
export function FestiveGarlandStrip() {
  return (
    <div
      aria-hidden="true"
      data-testid="festive-fairy-lights"
      className="pointer-events-none absolute inset-x-0 -top-[2px] z-30 flex w-full justify-center overflow-x-clip bg-transparent select-none"
    >
      <GarlandSegment
        phaseOffsetSec={1.15}
        className="hidden -mr-px opacity-[0.86] md:block"
      />
      <GarlandSegment phaseOffsetSec={0} />
      <GarlandSegment
        phaseOffsetSec={1.85}
        className="hidden -ml-px opacity-[0.86] md:block"
      />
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

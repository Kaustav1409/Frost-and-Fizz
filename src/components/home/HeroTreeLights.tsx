"use client";

interface TreeLightPoint {
  id: number;
  xPct: number;
  yPct: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
  sparkle?: boolean;
  warm?: boolean;
}

/**
 * Coordinates calibrated directly against `public/images/hero-winter-tree.jpg`
 * (16:9 image where the Christmas tree apex sits at X≈75.2%, Y≈8% and boughs
 * taper from X:71–79% at top down to X:61–89% at bottom).
 */
const TREE_LIGHTS: readonly TreeLightPoint[] = [
  // Crown & Top Starlight
  { id: 1, xPct: 75.2, yPct: 12.5, sizePx: 7, durationSec: 2.2, delaySec: 0.0, sparkle: true },
  { id: 2, xPct: 73.6, yPct: 19.5, sizePx: 5, durationSec: 2.9, delaySec: 0.6, warm: true },
  { id: 3, xPct: 76.8, yPct: 22.0, sizePx: 6, durationSec: 3.4, delaySec: 1.2 },
  { id: 4, xPct: 74.8, yPct: 26.8, sizePx: 5, durationSec: 2.5, delaySec: 0.3, warm: true },
  { id: 5, xPct: 71.8, yPct: 30.5, sizePx: 6, durationSec: 3.8, delaySec: 1.7, sparkle: true },
  { id: 6, xPct: 78.6, yPct: 31.2, sizePx: 5, durationSec: 2.7, delaySec: 0.9, warm: true },

  // Upper-Mid Boughs
  { id: 7, xPct: 75.5, yPct: 36.4, sizePx: 6, durationSec: 3.1, delaySec: 0.2 },
  { id: 8, xPct: 70.4, yPct: 40.2, sizePx: 6, durationSec: 2.4, delaySec: 1.4, warm: true },
  { id: 9, xPct: 79.8, yPct: 41.5, sizePx: 7, durationSec: 3.6, delaySec: 0.8, sparkle: true },
  { id: 10, xPct: 73.8, yPct: 45.2, sizePx: 5, durationSec: 2.8, delaySec: 2.1, warm: true },
  { id: 11, xPct: 68.2, yPct: 49.0, sizePx: 6, durationSec: 3.3, delaySec: 0.5 },
  { id: 12, xPct: 77.4, yPct: 50.4, sizePx: 6, durationSec: 2.1, delaySec: 1.6, warm: true },
  { id: 13, xPct: 82.6, yPct: 51.8, sizePx: 5, durationSec: 3.9, delaySec: 1.0 },

  // Mid-Lower Boughs
  { id: 14, xPct: 71.5, yPct: 56.2, sizePx: 7, durationSec: 2.6, delaySec: 0.4, sparkle: true },
  { id: 15, xPct: 65.8, yPct: 60.5, sizePx: 6, durationSec: 3.5, delaySec: 1.9, warm: true },
  { id: 16, xPct: 75.2, yPct: 61.8, sizePx: 5, durationSec: 2.3, delaySec: 0.7 },
  { id: 17, xPct: 81.4, yPct: 63.0, sizePx: 6, durationSec: 3.2, delaySec: 2.3, warm: true },
  { id: 18, xPct: 85.8, yPct: 65.2, sizePx: 5, durationSec: 2.9, delaySec: 1.1 },

  // Lower Snowy Boughs
  { id: 19, xPct: 68.9, yPct: 68.8, sizePx: 6, durationSec: 3.7, delaySec: 0.3, warm: true },
  { id: 20, xPct: 78.8, yPct: 70.4, sizePx: 7, durationSec: 2.5, delaySec: 1.5, sparkle: true },
  { id: 21, xPct: 63.4, yPct: 74.2, sizePx: 6, durationSec: 3.1, delaySec: 0.9, warm: true },
  { id: 22, xPct: 73.2, yPct: 75.8, sizePx: 6, durationSec: 2.4, delaySec: 2.0 },
  { id: 23, xPct: 84.2, yPct: 76.5, sizePx: 6, durationSec: 3.4, delaySec: 0.6, warm: true },
  { id: 24, xPct: 88.2, yPct: 79.4, sizePx: 5, durationSec: 2.8, delaySec: 1.8 },
  { id: 25, xPct: 66.8, yPct: 81.5, sizePx: 6, durationSec: 3.6, delaySec: 1.2, sparkle: true },
  { id: 26, xPct: 79.6, yPct: 82.8, sizePx: 5, durationSec: 2.2, delaySec: 0.5, warm: true },
];

/**
 * Precision-aligned twinkling Christmas tree light points layered directly over
 * the right-hand Christmas tree in the hero image without altering overall image
 * brightness or obstructing left-side editorial typography.
 */
export function HeroTreeLights() {
  return (
    <div
      aria-hidden="true"
      data-testid="hero-tree-lights"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      {/* Match the 16:9 `object-cover object-right` geometry of the hero tree */}
      <div className="absolute top-1/2 right-0 aspect-[16/9] min-h-full min-w-full -translate-y-1/2">
        {TREE_LIGHTS.map((light) => (
          <span
            key={light.id}
            style={{
              left: `${light.xPct}%`,
              top: `${light.yPct}%`,
              width: `${light.sizePx}px`,
              height: `${light.sizePx}px`,
              animationDuration: `${light.durationSec}s`,
              animationDelay: `${light.delaySec}s`,
            }}
            className={
              light.sparkle
                ? "ff-tree-twinkle absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-snow-white shadow-[0_0_16px_5px_rgba(216,184,120,0.95),0_0_28px_8px_rgba(255,253,248,0.45)]"
                : light.warm
                  ? "ff-tree-twinkle absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-champagne-gold shadow-[0_0_14px_4px_rgba(216,184,120,0.88)]"
                  : "ff-tree-twinkle absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-warm-ivory shadow-[0_0_12px_3px_rgba(248,242,232,0.8)]"
            }
          />
        ))}
      </div>
    </div>
  );
}

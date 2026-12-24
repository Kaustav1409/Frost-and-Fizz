"use client";

import { useEffect, useRef } from "react";

interface Flake {
  x: number;
  y: number;
  radius: number;
  speedY: number; // pixels per second (frame-rate independent)
  driftX: number; // base horizontal wind px/s
  swayAmp: number; // sinusoidal sway px/s
  swayFreq: number;
  phase: number;
  rotation: number;
  rotSpeed: number; // radians per second for subtle crystalline glint
  opacity: number;
  gold: boolean;
  crystal: boolean;
  layer: 0 | 1 | 2; // 0=far background, 1=midground, 2=near foreground
}

function createFlake(
  width: number,
  height: number,
  index: number,
  spawnAbove: boolean,
): Flake {
  const layer = (index % 3) as 0 | 1 | 2;
  const gold = index % 9 === 0;
  const crystal = layer === 2 && index % 4 === 0;

  const radius =
    layer === 0
      ? 0.9 + Math.random() * 0.7
      : layer === 1
        ? 1.6 + Math.random() * 0.95
        : 2.3 + Math.random() * 1.45;

  // Frame-rate independent continuous downward gravity (pixels per second)
  const speedY =
    layer === 0
      ? 18 + Math.random() * 14
      : layer === 1
        ? 34 + Math.random() * 20
        : 54 + Math.random() * 28;

  // Restrained, text-safe cinematic opacity ranges by depth layer
  const opacity =
    layer === 0
      ? 0.12 + Math.random() * 0.14 // 0.12–0.26
      : layer === 1
        ? 0.2 + Math.random() * 0.16 // 0.20–0.36
        : 0.28 + Math.random() * 0.16; // 0.28–0.44

  return {
    x: Math.random() * width,
    y: spawnAbove ? -(radius * 3 + Math.random() * 44) : Math.random() * height,
    radius,
    speedY,
    driftX: (Math.random() - 0.44) * (7 + layer * 5),
    swayAmp: 6 + layer * 7 + Math.random() * 6,
    swayFreq: 0.5 + Math.random() * 0.7,
    phase: Math.random() * Math.PI * 2,
    rotation: Math.random() * Math.PI,
    rotSpeed: (Math.random() - 0.5) * 0.85,
    opacity,
    gold,
    crystal,
    layer,
  };
}

/**
 * Shared full-website multi-depth Canvas snowfall.
 * - Mounted once in RootLayout so snow continues seamlessly across routes
 * - Single-owner requestAnimationFrame lifecycle with explicit start/stop state
 * - Recovers automatically from page refresh, bfcache pageshow, tab visibility
 *   changes, window focus, viewport resizes, and live prefers-reduced-motion toggles
 * - Frame-rate independent clamped delta-time gravity (no post-pause teleporting)
 * - 3 cinematic depth layers at restrained text-safe opacity (0.12–0.44)
 * - Cleanly cancels pending frames and removes all listeners on unmount
 */
export function GlobalSnowfall() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );

    let disposed = false;
    let running = false;
    let rafId: number | null = null;
    let lastTime = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let flakes: Flake[] = [];

    const isPageVisible = () =>
      document.visibilityState !== "hidden" && !document.hidden;

    const shouldAnimate = () =>
      !disposed && isPageVisible() && !reducedMotionQuery.matches;

    const getViewportSize = () => {
      const nextWidth = Math.max(
        window.innerWidth || 0,
        document.documentElement?.clientWidth || 0,
      );
      const nextHeight = Math.max(
        window.innerHeight || 0,
        document.documentElement?.clientHeight || 0,
      );
      return { nextWidth, nextHeight };
    };

    const setupSize = (preservePositions: boolean) => {
      const { nextWidth, nextHeight } = getViewportSize();
      if (nextWidth <= 0 || nextHeight <= 0) return false;

      const prevWidth = width;
      const prevHeight = height;
      width = nextWidth;
      height = nextHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = width < 768 ? 32 : width < 1280 ? 56 : 76;

      if (preservePositions && flakes.length > 0 && prevWidth > 0 && prevHeight > 0) {
        const scaleX = width / prevWidth;
        const scaleY = height / prevHeight;
        for (let i = 0; i < flakes.length; i++) {
          flakes[i]!.x = Math.min(width, Math.max(0, flakes[i]!.x * scaleX));
          flakes[i]!.y = Math.min(height, Math.max(0, flakes[i]!.y * scaleY));
        }
        if (flakes.length < targetCount) {
          for (let i = flakes.length; i < targetCount; i++) {
            flakes.push(createFlake(width, height, i, false));
          }
        } else if (flakes.length > targetCount) {
          flakes.length = targetCount;
        }
      } else {
        flakes = Array.from({ length: targetCount }, (_, i) =>
          createFlake(width, height, i, false),
        );
      }

      return true;
    };

    const drawFrame = (nowMs: number, dtSec: number, animate: boolean) => {
      if (width <= 0 || height <= 0) return;
      ctx.clearRect(0, 0, width, height);
      const tSec = nowMs * 0.001;

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i]!;
        if (animate && dtSec > 0) {
          f.y += f.speedY * dtSec;
          f.x +=
            (f.driftX + Math.sin(tSec * f.swayFreq + f.phase) * f.swayAmp) *
            dtSec;
          f.rotation += f.rotSpeed * dtSec;

          if (f.y > height + f.radius * 4) {
            flakes[i] = createFlake(width, height, i, true);
            continue;
          }
          if (f.x > width + f.radius * 3) f.x = -f.radius * 2;
          if (f.x < -f.radius * 3) f.x = width + f.radius * 2;
        }

        // Smooth edge fade so respawning flakes enter & exit gracefully
        const edgeFadeTop = Math.min(1, Math.max(0, (f.y + 18) / 42));
        const edgeFadeBottom = Math.min(
          1,
          Math.max(0, (height - f.y + 12) / 48),
        );
        // Subtle readability attenuation over primary central reading/form zone
        const xNorm = width > 0 ? f.x / width : 0.5;
        const readabilityAttenuation =
          xNorm > 0.18 && xNorm < 0.82 ? 0.86 : 1.0;

        const shimmer = animate
          ? 0.84 + 0.16 * Math.sin(tSec * 1.9 + f.phase)
          : 0.9;
        const alpha = Math.min(
          0.45,
          f.opacity *
            shimmer *
            edgeFadeTop *
            edgeFadeBottom *
            readabilityAttenuation,
        );
        if (alpha <= 0.01) continue;

        if (f.crystal) {
          // Soft rotating 6-point winter crystal glint for occasional foreground flakes
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.rotation);
          ctx.strokeStyle = f.gold
            ? `rgba(216, 184, 120, ${(alpha * 0.95).toFixed(3)})`
            : `rgba(255, 253, 248, ${(alpha * 0.9).toFixed(3)})`;
          ctx.lineWidth = 0.8;
          const arm = f.radius * 1.35;
          for (let a = 0; a < 3; a++) {
            const ang = (a * Math.PI) / 3;
            ctx.beginPath();
            ctx.moveTo(-Math.cos(ang) * arm, -Math.sin(ang) * arm);
            ctx.lineTo(Math.cos(ang) * arm, Math.sin(ang) * arm);
            ctx.stroke();
          }
          ctx.restore();
        } else if (f.gold || f.layer === 2) {
          const haloRadius = f.radius * (f.gold ? 3.1 : 2.3);
          const grad = ctx.createRadialGradient(
            f.x,
            f.y,
            0,
            f.x,
            f.y,
            haloRadius,
          );
          if (f.gold) {
            grad.addColorStop(0, `rgba(255, 253, 248, ${alpha.toFixed(3)})`);
            grad.addColorStop(
              0.42,
              `rgba(216, 184, 120, ${(alpha * 0.65).toFixed(3)})`,
            );
            grad.addColorStop(1, "rgba(216, 184, 120, 0)");
          } else {
            grad.addColorStop(0, `rgba(255, 253, 248, ${alpha.toFixed(3)})`);
            grad.addColorStop(
              0.5,
              `rgba(248, 242, 232, ${(alpha * 0.4).toFixed(3)})`,
            );
            grad.addColorStop(1, "rgba(248, 242, 232, 0)");
          }
          ctx.beginPath();
          ctx.arc(f.x, f.y, haloRadius, 0, Math.PI * 2);
          ctx.fillStyle = grad;
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 253, 248, ${alpha.toFixed(3)})`;
          ctx.fill();
        }
      }
    };

    const stopLoop = (reason: "paused" | "reduced-motion") => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      running = false;
      lastTime = 0;
      canvas.dataset.snowfallState = reason;
    };

    const tick = (now: number) => {
      rafId = null;
      if (!shouldAnimate()) {
        stopLoop(reducedMotionQuery.matches ? "reduced-motion" : "paused");
        return;
      }
      if (width <= 0 || height <= 0) {
        setupSize(false);
      }
      const dtSec =
        lastTime > 0 ? Math.min(Math.max((now - lastTime) / 1000, 0), 0.05) : 0.016;
      lastTime = now;
      drawFrame(now, dtSec, true);
      if (shouldAnimate() && running) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const startLoop = () => {
      if (disposed) return;
      if (width <= 0 || height <= 0) {
        setupSize(false);
      }
      if (reducedMotionQuery.matches) {
        stopLoop("reduced-motion");
        drawFrame(0, 0, false);
        return;
      }
      if (!isPageVisible()) {
        stopLoop("paused");
        return;
      }
      if (running && rafId !== null) return;
      // Ensure any stale frame is cancelled before starting the single owned loop
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      running = true;
      lastTime = 0;
      canvas.dataset.snowfallState = "running";
      rafId = window.requestAnimationFrame(tick);
    };

    // Initial setup + immediate paint so canvas is never blank on first frame
    if (setupSize(false)) {
      drawFrame(0, 0, false);
    }
    startLoop();

    const handleResize = () => {
      if (disposed) return;
      if (setupSize(true)) {
        drawFrame(performance.now(), 0, false);
      }
      startLoop();
    };

    const handleVisibilityOrWake = () => {
      if (disposed) return;
      if (shouldAnimate()) {
        startLoop();
      } else {
        stopLoop(reducedMotionQuery.matches ? "reduced-motion" : "paused");
      }
    };

    const handleMotionChange = () => {
      if (disposed) return;
      if (reducedMotionQuery.matches) {
        stopLoop("reduced-motion");
        drawFrame(0, 0, false);
      } else {
        startLoop();
      }
    };

    window.addEventListener("resize", handleResize, { passive: true });
    window.addEventListener("pageshow", handleVisibilityOrWake);
    window.addEventListener("focus", handleVisibilityOrWake);
    document.addEventListener("visibilitychange", handleVisibilityOrWake);
    reducedMotionQuery.addEventListener("change", handleMotionChange);

    return () => {
      disposed = true;
      stopLoop("paused");
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("pageshow", handleVisibilityOrWake);
      window.removeEventListener("focus", handleVisibilityOrWake);
      document.removeEventListener("visibilitychange", handleVisibilityOrWake);
      reducedMotionQuery.removeEventListener("change", handleMotionChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="global-snowfall-canvas"
      className="pointer-events-none fixed inset-0 z-20 h-full w-full"
    />
  );
}

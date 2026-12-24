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
  opacity: number;
  gold: boolean;
  glow: boolean;
  layer: 0 | 1 | 2; // 0=far background, 1=midground, 2=near foreground
}

function createFlake(
  width: number,
  height: number,
  index: number,
  spawnAbove: boolean,
): Flake {
  const layer = (index % 3) as 0 | 1 | 2;
  const gold = index % 8 === 0;
  const glow = gold || index % 5 === 0;

  const radius =
    layer === 0
      ? 1.0 + Math.random() * 0.8
      : layer === 1
        ? 1.7 + Math.random() * 1.0
        : 2.5 + Math.random() * 1.6;

  // Noticeable, graceful continuous downward gravity (pixels per second)
  const speedY =
    layer === 0
      ? 22 + Math.random() * 16
      : layer === 1
        ? 40 + Math.random() * 22
        : 64 + Math.random() * 32;

  const opacity =
    layer === 0
      ? 0.28 + Math.random() * 0.18
      : layer === 1
        ? 0.48 + Math.random() * 0.24
        : 0.68 + Math.random() * 0.24;

  return {
    x: Math.random() * width,
    y: spawnAbove ? -(radius * 2 + Math.random() * 48) : Math.random() * height,
    radius,
    speedY,
    driftX: (Math.random() - 0.42) * (8 + layer * 6),
    swayAmp: 6 + layer * 8 + Math.random() * 6,
    swayFreq: 0.55 + Math.random() * 0.75,
    phase: Math.random() * Math.PI * 2,
    opacity,
    gold,
    glow,
    layer,
  };
}

/**
 * Shared full-website multi-depth Canvas snowfall.
 * - Mounted once in RootLayout so snow continues seamlessly across routes
 * - Frame-rate independent delta-time gravity from above viewport to below
 * - 3 cinematic depth layers + occasional glowing champagne-gold flakes
 * - Reduced flake count on mobile viewports
 * - Automatically pauses rAF when tab is hidden
 * - Renders a serene static starlight/snow frame under prefers-reduced-motion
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

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let flakes: Flake[] = [];
    let rafId = 0;
    let lastTime = 0;
    let paused = document.hidden;

    const setupSize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = width < 768 ? 38 : width < 1280 ? 64 : 88;
      flakes = Array.from({ length: targetCount }, (_, i) =>
        createFlake(width, height, i, false),
      );
    };

    const drawFrame = (nowMs: number, dtSec: number, animate: boolean) => {
      ctx.clearRect(0, 0, width, height);
      const tSec = nowMs * 0.001;

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i]!;
        if (animate && dtSec > 0) {
          f.y += f.speedY * dtSec;
          f.x +=
            (f.driftX + Math.sin(tSec * f.swayFreq + f.phase) * f.swayAmp) *
            dtSec;

          if (f.y > height + f.radius * 3) {
            flakes[i] = createFlake(width, height, i, true);
            continue;
          }
          if (f.x > width + f.radius * 3) f.x = -f.radius * 2;
          if (f.x < -f.radius * 3) f.x = width + f.radius * 2;
        }

        const shimmer = animate
          ? 0.82 + 0.18 * Math.sin(tSec * 2.1 + f.phase)
          : 1;
        const alpha = Math.min(1, f.opacity * shimmer);

        if (f.glow) {
          const haloRadius = f.radius * (f.gold ? 3.4 : 2.6);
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
              0.4,
              `rgba(216, 184, 120, ${(alpha * 0.72).toFixed(3)})`,
            );
            grad.addColorStop(1, "rgba(216, 184, 120, 0)");
          } else {
            grad.addColorStop(0, `rgba(255, 253, 248, ${alpha.toFixed(3)})`);
            grad.addColorStop(
              0.45,
              `rgba(248, 242, 232, ${(alpha * 0.45).toFixed(3)})`,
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

    setupSize();

    const tick = (now: number) => {
      if (paused || reducedMotionQuery.matches) return;
      const dtSec = lastTime > 0 ? Math.min((now - lastTime) / 1000, 0.05) : 0.016;
      lastTime = now;
      drawFrame(now, dtSec, true);
      rafId = window.requestAnimationFrame(tick);
    };

    if (reducedMotionQuery.matches) {
      drawFrame(0, 0, false);
    } else {
      lastTime = 0;
      rafId = window.requestAnimationFrame(tick);
    }

    const handleResize = () => {
      setupSize();
      if (reducedMotionQuery.matches) {
        drawFrame(0, 0, false);
      }
    };

    const handleVisibility = () => {
      paused = document.hidden;
      if (!paused && !reducedMotionQuery.matches) {
        window.cancelAnimationFrame(rafId);
        lastTime = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handleMotionChange = () => {
      window.cancelAnimationFrame(rafId);
      if (reducedMotionQuery.matches) {
        drawFrame(0, 0, false);
      } else if (!document.hidden) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    window.addEventListener("resize", handleResize, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);
    reducedMotionQuery.addEventListener("change", handleMotionChange);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibility);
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

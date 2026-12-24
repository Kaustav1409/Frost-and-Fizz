"use client";

import { useEffect, useRef } from "react";

interface Flake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  driftX: number;
  phase: number;
  opacity: number;
  gold: boolean;
  layer: 0 | 1 | 2;
}

function createFlakes(width: number, height: number, count: number): Flake[] {
  const flakes: Flake[] = [];
  for (let i = 0; i < count; i++) {
    const layer = (i % 3) as 0 | 1 | 2;
    const gold = i % 7 === 0;
    const radius =
      layer === 0
        ? 0.9 + Math.random() * 0.8
        : layer === 1
          ? 1.5 + Math.random() * 1.1
          : 2.3 + Math.random() * 1.4;
    const speedY =
      layer === 0
        ? 0.25 + Math.random() * 0.25
        : layer === 1
          ? 0.48 + Math.random() * 0.35
          : 0.78 + Math.random() * 0.45;

    flakes.push({
      x: Math.random() * width,
      y: Math.random() * height,
      radius,
      speedY,
      driftX: (Math.random() - 0.5) * 0.32,
      phase: Math.random() * Math.PI * 2,
      opacity:
        layer === 0
          ? 0.22 + Math.random() * 0.18
          : layer === 1
            ? 0.34 + Math.random() * 0.24
            : 0.48 + Math.random() * 0.28,
      gold,
      layer,
    });
  }
  return flakes;
}

/**
 * Full-website multi-depth Canvas snowfall with subtle champagne-gold sparkles.
 * - Single lightweight canvas (no React DOM thrashing)
 * - Reduced density on mobile viewports
 * - Pauses automatically when tab is hidden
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
    let paused = document.hidden;

    const setupSize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = width < 768 ? 30 : width < 1280 ? 50 : 68;
      flakes = createFlakes(width, height, targetCount);
    };

    const drawFrame = (timeMs: number, animate: boolean) => {
      ctx.clearRect(0, 0, width, height);
      const t = timeMs * 0.0006;

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i]!;
        if (animate) {
          f.y += f.speedY;
          f.x += f.driftX + Math.sin(t + f.phase) * (0.14 + f.layer * 0.08);

          if (f.y > height + 8) {
            f.y = -8;
            f.x = Math.random() * width;
          }
          if (f.x > width + 8) f.x = -8;
          if (f.x < -8) f.x = width + 8;
        }

        const twinkle = animate
          ? 0.8 + 0.2 * Math.sin(t * 2.2 + f.phase)
          : 1;
        const alpha = Math.min(1, f.opacity * twinkle);

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);

        if (f.gold) {
          ctx.fillStyle = `rgba(216, 184, 120, ${alpha.toFixed(3)})`;
          ctx.shadowColor = "rgba(216, 184, 120, 0.55)";
          ctx.shadowBlur = f.layer === 2 ? 8 : 4;
        } else {
          ctx.fillStyle = `rgba(255, 253, 248, ${alpha.toFixed(3)})`;
          ctx.shadowColor = "rgba(248, 242, 232, 0.35)";
          ctx.shadowBlur = f.layer === 2 ? 5 : 2;
        }

        ctx.fill();
      }
      ctx.shadowBlur = 0;
    };

    setupSize();

    const tick = (now: number) => {
      if (!paused && !reducedMotionQuery.matches) {
        drawFrame(now, true);
        rafId = window.requestAnimationFrame(tick);
      }
    };

    if (reducedMotionQuery.matches) {
      drawFrame(0, false);
    } else {
      rafId = window.requestAnimationFrame(tick);
    }

    const handleResize = () => {
      setupSize();
      if (reducedMotionQuery.matches) {
        drawFrame(0, false);
      }
    };

    const handleVisibility = () => {
      paused = document.hidden;
      if (!paused && !reducedMotionQuery.matches) {
        window.cancelAnimationFrame(rafId);
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handleMotionChange = () => {
      window.cancelAnimationFrame(rafId);
      if (reducedMotionQuery.matches) {
        drawFrame(0, false);
      } else if (!document.hidden) {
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

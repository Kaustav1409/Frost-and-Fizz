"use client";

import { useEffect, useRef, useState } from "react";

interface SandGrain {
  x: number;
  y: number;
  vy: number;
  r: number;
  alpha: number;
  gold: boolean;
}

/**
 * Monumental 2026 → 2027 Crystal Hourglass & Celestial Timepiece.
 * Crafted with hardware-accelerated Canvas2D + CSS 3D perspective rings.
 * Zero heavy 3D CDN downloads; respects `prefers-reduced-motion`.
 */
export function NewYearTimepiece({
  progressPercent = 98,
  targetYear = 2027,
  celebrating = false,
}: {
  progressPercent?: number;
  targetYear?: number;
  celebrating?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = 340;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    const cx = size / 2;
    const cy = size / 2;

    const grains: SandGrain[] = Array.from({ length: 42 }, (_, i) => ({
      x: cx + (Math.random() - 0.5) * 4,
      y: cy + Math.random() * 88,
      vy: 0.7 + Math.random() * 1.15,
      r: Math.random() * 1.45 + 0.55,
      alpha: Math.random() * 0.65 + 0.35,
      gold: i % 5 !== 0,
    }));

    const drawFrame = (t: number) => {
      ctx.clearRect(0, 0, size, size);

      // Ambient celestial aura
      const aura = ctx.createRadialGradient(cx, cy, 18, cx, cy, 160);
      aura.addColorStop(
        0,
        celebrating
          ? "rgba(74, 216, 210, 0.24)"
          : "rgba(229, 197, 131, 0.22)",
      );
      aura.addColorStop(0.5, "rgba(42, 31, 77, 0.22)");
      aura.addColorStop(1, "rgba(3, 5, 12, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, 160, 0, Math.PI * 2);
      ctx.fill();

      // Outer timepiece dial ring
      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = "rgba(229, 197, 131, 0.38)";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(0, 0, 146, 0, Math.PI * 2);
      ctx.stroke();

      // 60 celestial minute ticks
      for (let i = 0; i < 60; i += 1) {
        const angle = (i / 60) * Math.PI * 2 - Math.PI / 2;
        const major = i % 5 === 0;
        const r1 = major ? 133 : 140;
        const r2 = 146;
        ctx.strokeStyle = major
          ? "rgba(229, 197, 131, 0.85)"
          : "rgba(203, 213, 225, 0.28)";
        ctx.lineWidth = major ? 1.8 : 0.9;
        ctx.beginPath();
        ctx.moveTo(Math.cos(angle) * r1, Math.sin(angle) * r1);
        ctx.lineTo(Math.cos(angle) * r2, Math.sin(angle) * r2);
        ctx.stroke();
      }

      // Rotating inner constellation arc
      ctx.save();
      ctx.rotate(t * 0.08);
      ctx.strokeStyle = "rgba(74, 216, 210, 0.28)";
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 8]);
      ctx.beginPath();
      ctx.arc(0, 0, 124, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Progress sweep arc (2026 elapsed -> 2027)
      const sweepEnd =
        -Math.PI / 2 + (Math.min(100, Math.max(2, progressPercent)) / 100) * Math.PI * 2;
      ctx.strokeStyle = celebrating
        ? "rgba(74, 216, 210, 0.9)"
        : "rgba(229, 197, 131, 0.85)";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, 118, -Math.PI / 2, sweepEnd);
      ctx.stroke();
      ctx.restore();

      // Crystal hourglass silhouette
      const drawBulb = () => {
        ctx.beginPath();
        ctx.moveTo(cx - 56, cy - 92);
        ctx.lineTo(cx + 56, cy - 92);
        ctx.bezierCurveTo(cx + 56, cy - 36, cx + 10, cy - 18, cx + 4, cy);
        ctx.bezierCurveTo(cx + 10, cy + 18, cx + 56, cy + 36, cx + 56, cy + 92);
        ctx.lineTo(cx - 56, cy + 92);
        ctx.bezierCurveTo(cx - 56, cy + 36, cx - 10, cy + 18, cx - 4, cy);
        ctx.bezierCurveTo(cx - 10, cy - 18, cx - 56, cy - 36, cx - 56, cy - 92);
        ctx.closePath();
      };

      const glassGrad = ctx.createLinearGradient(cx - 60, cy - 92, cx + 60, cy + 92);
      glassGrad.addColorStop(0, "rgba(248, 244, 236, 0.12)");
      glassGrad.addColorStop(0.5, "rgba(14, 26, 54, 0.32)");
      glassGrad.addColorStop(1, "rgba(74, 216, 210, 0.10)");
      drawBulb();
      ctx.fillStyle = glassGrad;
      ctx.fill();
      ctx.strokeStyle = "rgba(229, 197, 131, 0.72)";
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Clipped interior sands
      ctx.save();
      drawBulb();
      ctx.clip();

      // Upper bulb remaining sand (2026 fading)
      const topFill = Math.max(0.08, (100 - progressPercent) / 100);
      const topHeight = 20 + topFill * 58;
      const topGrad = ctx.createLinearGradient(cx, cy - topHeight, cx, cy);
      topGrad.addColorStop(0, "rgba(229, 197, 131, 0.45)");
      topGrad.addColorStop(1, "rgba(248, 244, 236, 0.92)");
      ctx.fillStyle = topGrad;
      ctx.beginPath();
      ctx.moveTo(cx - 60, cy - topHeight);
      ctx.quadraticCurveTo(cx, cy - topHeight + 8, cx + 60, cy - topHeight);
      ctx.lineTo(cx, cy);
      ctx.closePath();
      ctx.fill();

      // Lower bulb accumulated sand (2027 rising)
      const bottomFill = Math.min(0.92, Math.max(0.28, progressPercent / 100));
      const peakY = cy + 92 - bottomFill * 68;
      const botGrad = ctx.createLinearGradient(cx, peakY, cx, cy + 92);
      botGrad.addColorStop(0, "#FFFDF9");
      botGrad.addColorStop(0.35, "#E5C583");
      botGrad.addColorStop(1, "rgba(181, 139, 64, 0.85)");
      ctx.fillStyle = botGrad;
      ctx.beginPath();
      ctx.moveTo(cx - 64, cy + 94);
      ctx.lineTo(cx - 48, cy + 94 - bottomFill * 44);
      ctx.quadraticCurveTo(cx, peakY - 10, cx + 48, cy + 94 - bottomFill * 44);
      ctx.lineTo(cx + 64, cy + 94);
      ctx.closePath();
      ctx.fill();

      // Falling sand stream
      ctx.strokeStyle = "rgba(248, 244, 236, 0.65)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 2);
      ctx.lineTo(cx, peakY + 4);
      ctx.stroke();

      for (const g of grains) {
        if (!prefersReduced) {
          g.y += g.vy;
          if (g.y > peakY + 8) {
            g.y = cy + Math.random() * 8;
            g.x = cx + (Math.random() - 0.5) * 4.5;
          }
        }
        ctx.beginPath();
        ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
        ctx.fillStyle = g.gold
          ? `rgba(229, 197, 131, ${g.alpha})`
          : `rgba(74, 216, 210, ${g.alpha * 0.85})`;
        ctx.fill();
      }

      ctx.restore();

      // Brass/champagne caps
      const drawCap = (y: number) => {
        const capGrad = ctx.createLinearGradient(cx - 68, y, cx + 68, y);
        capGrad.addColorStop(0, "#9E7D3F");
        capGrad.addColorStop(0.5, "#F6DFAA");
        capGrad.addColorStop(1, "#9E7D3F");
        ctx.fillStyle = capGrad;
        ctx.beginPath();
        ctx.roundRect(cx - 68, y - 5, 136, 10, 5);
        ctx.fill();
      };
      drawCap(cy - 94);
      drawCap(cy + 94);

      // Subtle orbiting spark
      const sparkAngle = t * 0.65;
      const sx = cx + Math.cos(sparkAngle) * 146;
      const sy = cy + Math.sin(sparkAngle) * 146;
      const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, 10);
      sg.addColorStop(0, "rgba(255, 253, 249, 0.95)");
      sg.addColorStop(0.4, "rgba(229, 197, 131, 0.6)");
      sg.addColorStop(1, "rgba(229, 197, 131, 0)");
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(sx, sy, 10, 0, Math.PI * 2);
      ctx.fill();
    };

    if (prefersReduced) {
      drawFrame(0.8);
      return;
    }

    let rafId = 0;
    const start = performance.now();
    const loop = (now: number) => {
      drawFrame((now - start) / 1000);
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [progressPercent, celebrating]);

  return (
    <div
      className="relative mx-auto flex h-[340px] w-[340px] max-w-full items-center justify-center sm:h-[380px] sm:w-[380px]"
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        setTilt({ rx: -py * 8, ry: px * 8 });
      }}
      onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
    >
      <div
        className="relative flex h-full w-full items-center justify-center transition-transform duration-300 ease-out"
        style={{
          transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
      >
        <div
          aria-hidden="true"
          className="ny-pulse-glow pointer-events-none absolute inset-6 rounded-full bg-midnight-violet/45 blur-3xl"
        />
        <canvas
          ref={canvasRef}
          aria-label={`Animated 2026 to ${targetYear} crystal hourglass timepiece`}
          className="relative z-10 h-[310px] w-[310px] sm:h-[340px] sm:w-[340px]"
        />
        <div className="pointer-events-none absolute inset-x-0 top-5 z-20 text-center font-mono text-[11px] font-medium tracking-[0.28em] text-soft-silver/80">
          {targetYear - 1}
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-5 z-20 text-center font-mono text-xs font-semibold tracking-[0.3em] text-champagne-gold">
          {targetYear}
        </div>
      </div>
    </div>
  );
}

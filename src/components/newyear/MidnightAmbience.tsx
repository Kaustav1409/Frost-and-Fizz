"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

interface Particle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
  depth: 0 | 1 | 2;
  color: string;
  isStar: boolean;
  trail: number;
}

interface BokehOrb {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  color: string;
}

interface DistantFirework {
  x: number;
  y: number;
  age: number;
  life: number;
  maxRadius: number;
  rays: number;
  color: string;
  hasRing: boolean;
}

const PARTICLE_COLORS = [
  "rgba(240, 206, 138,", // warm metallic gold
  "rgba(216, 181, 109,", // champagne gold
  "rgba(247, 242, 232,", // soft ivory
  "rgba(199, 203, 213,", // moonlight silver
  "rgba(89, 189, 180,",  // soft celebration teal
  "rgba(159, 143, 232,", // soft aurora violet
];

const BOKEH_COLORS = [
  "rgba(240, 206, 138,",
  "rgba(119, 103, 200,",
  "rgba(89, 189, 180,",
];

/**
 * Phase 7.3 — Multi-layer cinematic midnight celebration atmosphere:
 * - Layer 1: Slowly drifting CSS aurora color fields (GPU transform-only)
 * - Layer 2: Floating warm champagne & aurora bokeh orbs
 * - Layer 3: Multi-depth particle system (stars, gold dust, glowing specks, glitter trails)
 * - Layer 4: Varied distant celebratory fireworks & expanding light rings
 * - Layer 5: Subtle desktop cursor-responsive champagne glow
 *
 * Route-aware intensity so studios remain calm and homepage/countdown feel cinematic.
 * Pauses off-tab, respects `prefers-reduced-motion`, and never blocks clicks.
 */
export function MidnightAmbience() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pathname = usePathname();

  const isIntenseRoute =
    pathname === "/" || pathname === "/countdown" || pathname?.startsWith("/g/");
  const isStudioRoute =
    pathname?.startsWith("/create") || pathname === "/social-studio";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const isMobile = width < 640;
    const baseCount = isMobile ? 42 : 92;
    const particleCount = isStudioRoute
      ? Math.round(baseCount * 0.62)
      : isIntenseRoute
        ? baseCount
        : Math.round(baseCount * 0.8);
    const bokehCount = isMobile ? 5 : 9;

    const pointer = { x: width * 0.5, y: height * 0.3, tx: width * 0.5, ty: height * 0.3, active: false };

    const particles: Particle[] = Array.from({ length: particleCount }, (_, i) => {
      const depth = (i % 3) as 0 | 1 | 2;
      const speedFactor = depth === 0 ? 0.55 : depth === 1 ? 1.0 : 1.55;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r:
          depth === 0
            ? 0.55 + Math.random() * 0.7
            : depth === 1
              ? 1.0 + Math.random() * 1.15
              : 1.5 + Math.random() * 1.4,
        vx: (Math.random() - 0.5) * 0.16 * speedFactor,
        vy: -(Math.random() * 0.16 + 0.04) * speedFactor,
        alpha:
          depth === 0
            ? 0.22 + Math.random() * 0.28
            : depth === 1
              ? 0.32 + Math.random() * 0.34
              : 0.42 + Math.random() * 0.38,
        phase: Math.random() * Math.PI * 2,
        depth,
        color: PARTICLE_COLORS[i % (i % 7 === 0 ? 6 : 4)]!,
        isStar: i % 5 === 0,
        trail: depth === 2 && i % 4 === 0 ? 10 + Math.random() * 10 : 0,
      };
    });

    const orbs: BokehOrb[] = Array.from({ length: bokehCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: (isMobile ? 90 : 160) + Math.random() * 140,
      vx: (Math.random() - 0.5) * 0.11,
      vy: (Math.random() - 0.5) * 0.08,
      alpha: (isStudioRoute ? 0.028 : 0.048) + Math.random() * 0.028,
      color: BOKEH_COLORS[i % BOKEH_COLORS.length]!,
    }));

    const fireworks: DistantFirework[] = [];

    const spawnFirework = () => {
      const colors = [
        "rgba(240, 206, 138,",
        "rgba(89, 189, 180,",
        "rgba(247, 242, 232,",
        "rgba(159, 143, 232,",
      ];
      fireworks.push({
        x: width * (0.1 + Math.random() * 0.8),
        y: height * (0.08 + Math.random() * 0.34),
        age: 0,
        life: 145 + Math.floor(Math.random() * 65),
        maxRadius: (isMobile ? 48 : 88) + Math.random() * 48,
        rays: 18 + Math.floor(Math.random() * 10),
        color: colors[Math.floor(Math.random() * colors.length)]!,
        hasRing: Math.random() > 0.35,
      });
    };

    const drawFourPointStar = (x: number, y: number, r: number, fill: string, glow = false) => {
      ctx.save();
      if (glow) {
        ctx.shadowColor = "rgba(240, 206, 138, 0.75)";
        ctx.shadowBlur = 10;
      }
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.moveTo(x, y - r * 2.5);
      ctx.quadraticCurveTo(x, y, x + r * 2.5, y);
      ctx.quadraticCurveTo(x, y, x, y + r * 2.5);
      ctx.quadraticCurveTo(x, y, x - r * 2.5, y);
      ctx.quadraticCurveTo(x, y, x, y - r * 2.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const renderStatic = () => {
      ctx.clearRect(0, 0, width, height);
      for (const orb of orbs) {
        const g = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.r);
        g.addColorStop(0, `${orb.color} ${orb.alpha})`);
        g.addColorStop(1, `${orb.color} 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const p of particles) {
        const fill = `${p.color} ${(p.alpha * 0.72).toFixed(3)})`;
        if (p.isStar) {
          drawFourPointStar(p.x, p.y, p.r, fill, p.depth === 2);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = fill;
          ctx.fill();
        }
      }
    };

    if (prefersReduced) {
      renderStatic();
      const onResize = () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
        renderStatic();
      };
      window.addEventListener("resize", onResize);
      return () => window.removeEventListener("resize", onResize);
    }

    let rafId = 0;
    let tick = 0;
    let framesSinceFirework = isIntenseRoute ? 95 : 220;
    let paused = false;

    const loop = () => {
      if (paused) return;
      tick += 0.016;
      framesSinceFirework += 1;

      const fireworkInterval = isIntenseRoute ? 210 : isStudioRoute ? 480 : 320;
      const maxFireworks = isIntenseRoute ? 3 : 1;
      if (framesSinceFirework > fireworkInterval && fireworks.length < maxFireworks) {
        spawnFirework();
        framesSinceFirework = 0;
      }

      // Smooth cursor glow interpolation
      pointer.x += (pointer.tx - pointer.x) * 0.055;
      pointer.y += (pointer.ty - pointer.y) * 0.055;

      ctx.clearRect(0, 0, width, height);

      // 1. Subtle drifting aurora & champagne bokeh orbs
      for (const orb of orbs) {
        orb.x += orb.vx;
        orb.y += orb.vy;
        if (orb.x < -orb.r) orb.x = width + orb.r;
        if (orb.x > width + orb.r) orb.x = -orb.r;
        if (orb.y < -orb.r) orb.y = height + orb.r;
        if (orb.y > height + orb.r) orb.y = -orb.r;

        const g = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.r);
        g.addColorStop(0, `${orb.color} ${orb.alpha})`);
        g.addColorStop(0.55, `${orb.color} ${(orb.alpha * 0.35).toFixed(4)})`);
        g.addColorStop(1, `${orb.color} 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Desktop pointer-responsive champagne light bloom
      if (pointer.active && !isMobile) {
        const pg = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 260);
        pg.addColorStop(0, "rgba(240, 206, 138, 0.075)");
        pg.addColorStop(0.45, "rgba(119, 103, 200, 0.025)");
        pg.addColorStop(1, "rgba(8, 11, 24, 0)");
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, 260, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Varied distant celebration fireworks + expanding light rings
      for (let i = fireworks.length - 1; i >= 0; i -= 1) {
        const fw = fireworks[i]!;
        fw.age += 1;
        const progress = fw.age / fw.life;
        if (progress >= 1) {
          fireworks.splice(i, 1);
          continue;
        }
        const easeOut = 1 - Math.pow(1 - progress, 3);
        const fade = progress < 0.2 ? progress / 0.2 : 1 - (progress - 0.2) / 0.8;
        const radius = fw.maxRadius * easeOut;

        ctx.save();
        if (fw.hasRing) {
          ctx.strokeStyle = `${fw.color} ${(fade * 0.16).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(fw.x, fw.y, radius * 1.15, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.strokeStyle = `${fw.color} ${(fade * 0.34).toFixed(3)})`;
        ctx.lineWidth = 1.25;
        for (let r = 0; r < fw.rays; r += 1) {
          const angle = (Math.PI * 2 * r) / fw.rays + (r % 2 === 0 ? 0 : 0.03);
          const inner = radius * 0.22;
          const outer = radius * (r % 2 === 0 ? 1 : 0.68);
          ctx.beginPath();
          ctx.moveTo(fw.x + Math.cos(angle) * inner, fw.y + Math.sin(angle) * inner);
          ctx.lineTo(fw.x + Math.cos(angle) * outer, fw.y + Math.sin(angle) * outer);
          ctx.stroke();

          ctx.fillStyle = `${fw.color} ${(fade * 0.68).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(fw.x + Math.cos(angle) * outer, fw.y + Math.sin(angle) * outer, r % 2 === 0 ? 1.65 : 1.15, 0, Math.PI * 2);
          ctx.fill();
        }

        // Soft core bloom
        const core = ctx.createRadialGradient(fw.x, fw.y, 0, fw.x, fw.y, radius * 0.36);
        core.addColorStop(0, `${fw.color} ${(fade * 0.22).toFixed(3)})`);
        core.addColorStop(1, `${fw.color} 0)`);
        ctx.fillStyle = core;
        ctx.beginPath();
        ctx.arc(fw.x, fw.y, radius * 0.36, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 4. Multi-depth gold dust, glowing specks, glitter trails & 4-point stars
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -18) {
          p.y = height + 18;
          p.x = Math.random() * width;
        }
        if (p.x < -18) p.x = width + 18;
        if (p.x > width + 18) p.x = -18;

        const twinkle = 0.48 + 0.52 * Math.sin(tick * (p.depth === 2 ? 2.4 : 1.6) + p.phase);
        const alpha = p.alpha * twinkle;
        const fill = `${p.color} ${alpha.toFixed(3)})`;

        if (p.trail > 0) {
          const tg = ctx.createLinearGradient(p.x, p.y, p.x - p.vx * 8, p.y + p.trail);
          tg.addColorStop(0, fill);
          tg.addColorStop(1, `${p.color} 0)`);
          ctx.strokeStyle = tg;
          ctx.lineWidth = Math.max(0.8, p.r * 0.55);
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.vx * 8, p.y + p.trail);
          ctx.stroke();
        }

        if (p.isStar) {
          drawFourPointStar(p.x, p.y, p.r * (0.85 + 0.25 * twinkle), fill, p.depth === 2);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = fill;
          ctx.fill();
        }
      }

      rafId = window.requestAnimationFrame(loop);
    };

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.tx = e.clientX;
      pointer.ty = e.clientY;
      pointer.active = true;
    };

    const onVisibility = () => {
      if (document.hidden) {
        paused = true;
        window.cancelAnimationFrame(rafId);
      } else {
        paused = false;
        rafId = window.requestAnimationFrame(loop);
      }
    };

    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [isIntenseRoute, isStudioRoute]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Layer 1: Slowly drifting cinematic aurora color fields */}
      <div className="ny-aurora-field-a absolute -top-[22%] -left-[12%] h-[68vh] w-[64vw] rounded-full" />
      <div className="ny-aurora-field-b absolute top-[4%] -right-[14%] h-[62vh] w-[58vw] rounded-full" />
      <div className="ny-aurora-field-c absolute -bottom-[24%] left-[18%] h-[58vh] w-[68vw] rounded-full" />

      {/* Layer 2-5: Multi-depth particles, bokeh, distant fireworks & pointer glow */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full opacity-95" />
    </div>
  );
}

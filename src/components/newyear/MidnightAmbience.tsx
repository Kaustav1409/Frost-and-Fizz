"use client";

import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
  color: string;
  isStar: boolean;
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
}

const PARTICLE_COLORS = [
  "rgba(240, 206, 138,", // warm metallic gold
  "rgba(216, 181, 109,", // champagne gold
  "rgba(247, 242, 232,", // soft ivory
  "rgba(199, 203, 213,", // moonlight silver
  "rgba(89, 189, 180,",  // soft celebration teal
];

const BOKEH_COLORS = [
  "rgba(216, 181, 109,", // champagne
  "rgba(119, 103, 200,", // aurora violet
  "rgba(89, 189, 180,",  // teal
];

/**
 * Continuous, luxury New Year 2027 celestial atmosphere:
 * drifting golden dust, shimmering 4-point stars, subtle aurora bokeh orbs,
 * and occasional distant champagne/teal firework blooms.
 * Pauses off-tab, respects `prefers-reduced-motion`, and never blocks input.
 */
export function MidnightAmbience() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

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
    const particleCount = isMobile ? 34 : 68;
    const bokehCount = isMobile ? 4 : 7;

    const particles: Particle[] = Array.from({ length: particleCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.85 + 0.55,
      vx: (Math.random() - 0.5) * 0.14,
      vy: -(Math.random() * 0.16 + 0.04),
      alpha: Math.random() * 0.48 + 0.18,
      phase: Math.random() * Math.PI * 2,
      color: PARTICLE_COLORS[i % (i % 8 === 0 ? 5 : 4)]!,
      isStar: i % 6 === 0,
    }));

    const orbs: BokehOrb[] = Array.from({ length: bokehCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: (isMobile ? 90 : 150) + Math.random() * 110,
      vx: (Math.random() - 0.5) * 0.08,
      vy: (Math.random() - 0.5) * 0.06,
      alpha: 0.032 + Math.random() * 0.025,
      color: BOKEH_COLORS[i % BOKEH_COLORS.length]!,
    }));

    const fireworks: DistantFirework[] = [];

    const spawnFirework = () => {
      const colors = ["rgba(240, 206, 138,", "rgba(89, 189, 180,", "rgba(247, 242, 232,"];
      fireworks.push({
        x: width * (0.12 + Math.random() * 0.76),
        y: height * (0.1 + Math.random() * 0.28),
        age: 0,
        life: 145 + Math.floor(Math.random() * 45),
        maxRadius: (isMobile ? 42 : 76) + Math.random() * 34,
        rays: 16 + Math.floor(Math.random() * 8),
        color: colors[Math.floor(Math.random() * colors.length)]!,
      });
    };

    const drawFourPointStar = (x: number, y: number, r: number, fill: string) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.moveTo(x, y - r * 2.2);
      ctx.quadraticCurveTo(x, y, x + r * 2.2, y);
      ctx.quadraticCurveTo(x, y, x, y + r * 2.2);
      ctx.quadraticCurveTo(x, y, x - r * 2.2, y);
      ctx.quadraticCurveTo(x, y, x, y - r * 2.2);
      ctx.closePath();
      ctx.fill();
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
        const fill = `${p.color} ${(p.alpha * 0.75).toFixed(3)})`;
        if (p.isStar) {
          drawFourPointStar(p.x, p.y, p.r, fill);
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
    let framesSinceFirework = 120;
    let paused = false;

    const loop = () => {
      if (paused) return;
      tick += 0.015;
      framesSinceFirework += 1;
      if (framesSinceFirework > 310 && fireworks.length < 2) {
        spawnFirework();
        framesSinceFirework = 0;
      }

      ctx.clearRect(0, 0, width, height);

      // 1. Subtle drifting aurora & champagne bokeh
      for (const orb of orbs) {
        orb.x += orb.vx;
        orb.y += orb.vy;
        if (orb.x < -orb.r) orb.x = width + orb.r;
        if (orb.x > width + orb.r) orb.x = -orb.r;
        if (orb.y < -orb.r) orb.y = height + orb.r;
        if (orb.y > height + orb.r) orb.y = -orb.r;

        const g = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.r);
        g.addColorStop(0, `${orb.color} ${orb.alpha})`);
        g.addColorStop(1, `${orb.color} 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Occasional distant celestial firework bloom
      for (let i = fireworks.length - 1; i >= 0; i -= 1) {
        const fw = fireworks[i]!;
        fw.age += 1;
        const progress = fw.age / fw.life;
        if (progress >= 1) {
          fireworks.splice(i, 1);
          continue;
        }
        const easeOut = 1 - Math.pow(1 - progress, 3);
        const fade = progress < 0.25 ? progress / 0.25 : 1 - (progress - 0.25) / 0.75;
        const radius = fw.maxRadius * easeOut;

        ctx.save();
        ctx.strokeStyle = `${fw.color} ${(fade * 0.28).toFixed(3)})`;
        ctx.lineWidth = 1.1;
        for (let r = 0; r < fw.rays; r += 1) {
          const angle = (Math.PI * 2 * r) / fw.rays;
          const inner = radius * 0.28;
          const outer = radius * (r % 2 === 0 ? 1 : 0.72);
          ctx.beginPath();
          ctx.moveTo(fw.x + Math.cos(angle) * inner, fw.y + Math.sin(angle) * inner);
          ctx.lineTo(fw.x + Math.cos(angle) * outer, fw.y + Math.sin(angle) * outer);
          ctx.stroke();

          ctx.fillStyle = `${fw.color} ${(fade * 0.55).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(fw.x + Math.cos(angle) * outer, fw.y + Math.sin(angle) * outer, 1.35, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 3. Drifting gold dust & shimmering 4-point stars
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -12) {
          p.y = height + 12;
          p.x = Math.random() * width;
        }
        if (p.x < -12) p.x = width + 12;
        if (p.x > width + 12) p.x = -12;

        const twinkle = 0.5 + 0.5 * Math.sin(tick * 1.9 + p.phase);
        const fill = `${p.color} ${(p.alpha * twinkle).toFixed(3)})`;
        if (p.isStar) {
          drawFourPointStar(p.x, p.y, p.r * (0.85 + 0.25 * twinkle), fill);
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
    document.addEventListener("visibilitychange", onVisibility);
    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full opacity-90"
    />
  );
}

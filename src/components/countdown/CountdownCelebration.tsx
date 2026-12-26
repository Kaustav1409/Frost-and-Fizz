"use client";

import { useEffect, useRef } from "react";
import { Sparkles, Volume2 } from "lucide-react";
import { CountdownBar } from "@/components/home/CountdownBar";
import { NewYearTimepiece } from "@/components/home/NewYearTimepiece";
import {
  CelestialHaloRings,
  FestiveHeroDecor,
} from "@/components/newyear/FestiveAtmosphereDecor";
import { Button } from "@/components/ui/Button";
import { newYearAudio } from "@/lib/audio/newYearMusic";

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
}

const BURST_COLORS = ["#E5C583", "#FFFDF9", "#4AD8D2", "#A78BFA"];

export function CountdownCelebration() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<BurstParticle[]>([]);

  const launchFirework = (originX?: number, originY?: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const x = originX ?? canvas.width * (0.2 + Math.random() * 0.6);
    const y = originY ?? canvas.height * (0.18 + Math.random() * 0.35);
    const count = 42;
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.15;
      const speed = 1.6 + Math.random() * 3.8;
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        maxLife: 58 + Math.random() * 28,
        color: BURST_COLORS[i % BURST_COLORS.length]!,
      });
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    let rafId = 0;
    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particlesRef.current = particlesRef.current.filter((p) => p.life < p.maxLife);
      for (const p of particlesRef.current) {
        p.life += 1;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.045;
        p.vx *= 0.985;
        const alpha = 1 - p.life / p.maxLife;
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  const triggerCelebration = () => {
    launchFirework();
    window.setTimeout(() => launchFirework(), 220);
    window.setTimeout(() => launchFirework(), 460);
    void newYearAudio.playMidnightBurst();
  };

  return (
    <div
      className="relative flex min-h-[78vh] flex-col items-center justify-center py-12 text-center"
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("button, select")) return;
        launchFirework(e.clientX, e.clientY);
      }}
    >
      <FestiveHeroDecor />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-20 h-full w-full"
      />
      <div className="relative z-10 flex w-full max-w-2xl flex-col items-center gap-7 px-4">
        <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.28em] text-champagne-gold">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Live Midnight Celebration Room
        </p>

        <div className="space-y-2">
          <p className="font-script text-3xl text-metallic-gold sm:text-4xl">
            Almost Midnight
          </p>
          <h1 className="font-display text-4xl font-semibold text-snow-white sm:text-6xl">
            Counting every second to{" "}
            <span className="ny-text-shimmer italic">2027.</span>
          </h1>
        </div>

        <div className="relative flex items-center justify-center">
          <CelestialHaloRings />
          <NewYearTimepiece targetYear={2027} progressPercent={98.8} />
        </div>

        <CountdownBar className="w-full" />

        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button type="button" onClick={triggerCelebration} className="gap-2">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Launch Fireworks &amp; Chime
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={() => void newYearAudio.toggle()}
            className="gap-2"
          >
            <Volume2 className="h-4 w-4" aria-hidden="true" />
            Toggle Ambient Sound
          </Button>
        </div>

        <p className="text-xs text-soft-silver/65">
          Tip: Click or tap anywhere on the midnight sky to launch a firework burst.
        </p>
      </div>
    </div>
  );
}

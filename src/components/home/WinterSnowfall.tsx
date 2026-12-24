"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface SnowParticle {
  id: number;
  left: string;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
  gold?: boolean;
}

const PARTICLES: readonly SnowParticle[] = [
  { id: 1, left: "8%", size: 3, duration: 14, delay: 0, opacity: 0.45 },
  { id: 2, left: "18%", size: 2, duration: 18, delay: 2, opacity: 0.35, gold: true },
  { id: 3, left: "29%", size: 3, duration: 16, delay: 4, opacity: 0.4 },
  { id: 4, left: "42%", size: 2, duration: 20, delay: 1, opacity: 0.35, gold: true },
  { id: 5, left: "56%", size: 3, duration: 15, delay: 3, opacity: 0.45 },
  { id: 6, left: "68%", size: 2, duration: 17, delay: 5, opacity: 0.4, gold: true },
  { id: 7, left: "78%", size: 3, duration: 13, delay: 1.5, opacity: 0.5 },
  { id: 8, left: "89%", size: 2, duration: 19, delay: 3.5, opacity: 0.35, gold: true },
  { id: 9, left: "94%", size: 3, duration: 15, delay: 0.5, opacity: 0.4 },
];

/**
 * Subtle GPU-only atmospheric snowfall and champagne-gold shimmer particles.
 * Mounts only after client hydration so SSR and client HTML always match
 * regardless of OS prefers-reduced-motion settings.
 */
export function WinterSnowfall() {
  const [mounted, setMounted] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || prefersReducedMotion) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {PARTICLES.map((particle) => (
        <motion.span
          key={particle.id}
          initial={{ y: -24, opacity: 0 }}
          animate={{
            y: ["0%", "105%"],
            opacity: [0, particle.opacity, particle.opacity, 0],
          }}
          transition={{
            duration: particle.duration,
            delay: particle.delay,
            repeat: Infinity,
            ease: "linear",
          }}
          style={{
            left: particle.left,
            width: particle.size,
            height: particle.size,
          }}
          className={
            particle.gold
              ? "absolute top-0 rounded-full bg-champagne-gold"
              : "absolute top-0 rounded-full bg-snow-white"
          }
        />
      ))}
    </div>
  );
}

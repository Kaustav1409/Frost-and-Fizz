"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { RotateCcw, Sparkles } from "lucide-react";
import { FESTIVE_EASE } from "@/components/festive";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils/cn";

export interface WishJarItem {
  id: string;
  label: string;
  note: string;
}

interface NewYearWishJarInteractiveProps {
  recipientName: string;
  senderName: string;
  wishes: readonly WishJarItem[];
  finalBlessing?: string;
}

export function NewYearWishJarInteractive({
  recipientName,
  senderName,
  wishes,
  finalBlessing,
}: NewYearWishJarInteractiveProps) {
  const [revealedCount, setRevealedCount] = useState(0);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [shaking, setShaking] = useState(false);

  const total = wishes.length;
  const allOpened = total > 0 && revealedCount >= total;
  const activeWish =
    activeIndex !== null ? (wishes[activeIndex] ?? null) : null;
  const progressPct = total > 0 ? Math.round((revealedCount / total) * 100) : 0;

  const handleDrawNextWish = () => {
    if (total === 0 || allOpened) return;
    setShaking(true);
    setTimeout(() => setShaking(false), 380);
    const nextIdx = revealedCount;
    setRevealedCount((c) => Math.min(total, c + 1));
    setActiveIndex(nextIdx);
  };

  const handleResetJar = () => {
    setRevealedCount(0);
    setActiveIndex(null);
  };

  return (
    <Card
      variant="elevated"
      className="relative overflow-hidden space-y-6 p-6 sm:p-10"
    >
      <div className="space-y-2 text-center">
        <p className="font-mono text-xs tracking-[0.2em] text-champagne-gold uppercase">
          New Year Wish Jar · For {recipientName}
        </p>
        <h2 className="font-serif text-3xl font-semibold text-snow-white sm:text-4xl">
          Draw a Wish for the Year Ahead
        </h2>
        <p className="text-xs text-warm-ivory/75 sm:text-sm">
          {allOpened
            ? `All ${total} wishes have been opened—may every single one come true.`
            : `Wish ${revealedCount} of ${total} opened`}
        </p>
      </div>

      {/* Progress Bar */}
      <div className="mx-auto max-w-md space-y-1.5">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-midnight-forest">
          <div
            className="h-full rounded-full bg-champagne-gold transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        {/* Interactive Crystal Wish Jar */}
        <div className="flex flex-col items-center gap-5 lg:col-span-5">
          <motion.div
            animate={
              shaking
                ? { rotate: [-4, 4, -3, 2, 0], scale: [1, 1.03, 1] }
                : { rotate: 0, scale: 1 }
            }
            transition={{ duration: 0.36 }}
            className="relative mx-auto w-56 sm:w-64"
          >
            <svg
              viewBox="0 0 240 290"
              aria-hidden="true"
              className="h-auto w-full drop-shadow-[0_18px_36px_rgba(0,0,0,0.5)]"
            >
              <defs>
                <radialGradient id="jarGlow" cx="50%" cy="55%" r="52%">
                  <stop offset="0%" stopColor="#D8B878" stopOpacity="0.45" />
                  <stop offset="65%" stopColor="#D8B878" stopOpacity="0.12" />
                  <stop offset="100%" stopColor="#111827" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="glassBody" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#FFFDF8" stopOpacity="0.22" />
                  <stop offset="45%" stopColor="#18372C" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#D8B878" stopOpacity="0.24" />
                </linearGradient>
              </defs>

              {/* Soft inner jar luminance */}
              <circle cx="120" cy="168" r="105" fill="url(#jarGlow)" />

              {/* Champagne-gold lid */}
              <rect
                x="72"
                y="26"
                width="96"
                height="22"
                rx="8"
                fill="#D8B878"
                stroke="#FFFDF8"
                strokeOpacity="0.55"
              />
              <rect
                x="84"
                y="48"
                width="72"
                height="12"
                rx="4"
                fill="#B89456"
              />

              {/* Crystal jar body */}
              <path
                d="M78 60 Q42 82 42 126 L42 230 Q42 262 76 262 L164 262 Q198 262 198 230 L198 126 Q198 82 162 60 Z"
                fill="url(#glassBody)"
                stroke="#D8B878"
                strokeOpacity="0.65"
                strokeWidth="2"
              />

              {/* Glass highlight */}
              <path
                d="M62 118 L62 224"
                stroke="#FFFDF8"
                strokeOpacity="0.32"
                strokeWidth="4"
                strokeLinecap="round"
              />

              {/* Unopened parchment wish scrolls nestled inside */}
              {wishes.map((w, idx) => {
                const isDrawn = idx < revealedCount;
                const sx = 76 + (idx % 3) * 42;
                const sy = 224 - Math.floor(idx / 3) * 28;
                const rot = (idx % 2 === 0 ? -1 : 1) * (12 + (idx % 3) * 6);
                return (
                  <g
                    key={w.id}
                    opacity={isDrawn ? 0.22 : 0.95}
                    transform={`translate(${sx}, ${sy}) rotate(${rot})`}
                  >
                    <rect
                      x="-18"
                      y="-7"
                      width="36"
                      height="14"
                      rx="6"
                      fill="#F8F2E8"
                      stroke="#D8B878"
                      strokeWidth="1.2"
                    />
                    <rect x="-3" y="-7" width="6" height="14" fill="#5C1728" />
                  </g>
                );
              })}

              {/* Fairy lights inside jar */}
              {[
                [88, 128],
                [146, 140],
                [112, 168],
                [158, 198],
                [84, 206],
              ].map(([cx, cy], i) => (
                <circle
                  key={i}
                  cx={cx}
                  cy={cy}
                  r={i % 2 === 0 ? 3.5 : 2.5}
                  fill="#FFFDF8"
                  opacity={0.85}
                />
              ))}
            </svg>
          </motion.div>

          <div className="flex flex-wrap justify-center gap-3">
            {!allOpened ? (
              <Button
                variant="primary"
                size="lg"
                leftIcon={<Sparkles className="h-4 w-4" aria-hidden="true" />}
                onClick={handleDrawNextWish}
              >
                {revealedCount === 0
                  ? "Open Your First Wish"
                  : `Draw Wish #${revealedCount + 1}`}
              </Button>
            ) : (
              <Button
                variant="secondary"
                leftIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
                onClick={handleResetJar}
              >
                Refill &amp; Replay Jar
              </Button>
            )}
          </div>
        </div>

        {/* Parchment Wish Reveal Area */}
        <div className="space-y-4 lg:col-span-7">
          <AnimatePresence mode="wait">
            {activeWish ? (
              <motion.div
                key={activeWish.id}
                initial={{ opacity: 0, y: 18, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -14, scale: 0.96 }}
                transition={{ duration: 0.35, ease: FESTIVE_EASE }}
                data-testid="wish-jar-active-scroll"
                className="rounded-2xl border border-champagne-gold/60 bg-warm-ivory p-7 text-midnight-forest shadow-2xl sm:p-9"
              >
                <p className="font-mono text-[11px] tracking-[0.2em] text-velvet-burgundy uppercase">
                  Wish {(activeIndex ?? 0) + 1} of {total}
                </p>
                <h3 className="mt-2 font-serif text-3xl font-semibold text-midnight-forest">
                  {activeWish.label}
                </h3>
                <p className="mt-3 text-base leading-relaxed text-midnight-forest/90">
                  {activeWish.note}
                </p>
                <p className="mt-5 font-serif text-xl italic text-velvet-burgundy">
                  — Written with love by {senderName}
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="jar-sealed"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="rounded-2xl border border-dashed border-champagne-gold/30 bg-midnight-forest/55 p-7 text-center sm:p-9"
              >
                <Sparkles
                  className="mx-auto h-6 w-6 text-champagne-gold"
                  aria-hidden="true"
                />
                <p className="mt-3 font-serif text-2xl text-snow-white">
                  {total} Handcrafted Wishes Wait Inside
                </p>
                <p className="mt-1 text-sm text-warm-ivory/75">
                  Press &ldquo;Open Your First Wish&rdquo; to unroll each
                  parchment scroll one by one.
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Previously Opened Wishes History */}
          {revealedCount > 0 && (
            <div className="flex flex-wrap gap-2">
              {wishes.slice(0, revealedCount).map((wish, idx) => (
                <button
                  key={wish.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={cn(
                    "cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                    activeIndex === idx
                      ? "border-champagne-gold bg-champagne-gold text-midnight-forest"
                      : "border-champagne-gold/35 bg-midnight-forest/75 text-warm-ivory hover:border-champagne-gold",
                  )}
                >
                  #{idx + 1} {wish.label}
                </button>
              ))}
            </div>
          )}

          {/* New Year Completion Blessing */}
          <AnimatePresence>
            {allOpened && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: FESTIVE_EASE }}
                data-testid="wish-jar-completion-banner"
                className="rounded-2xl border border-champagne-gold/55 bg-velvet-burgundy/65 p-5 text-center shadow-lg"
              >
                <p className="font-mono text-[11px] tracking-[0.2em] text-champagne-gold uppercase">
                  ✦ Happy New Year 2027 ✦
                </p>
                <p className="mt-2 font-serif text-xl italic text-snow-white">
                  &ldquo;
                  {finalBlessing ||
                    `Here is to a luminous year ahead, ${recipientName}.`}
                  &rdquo;
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </Card>
  );
}

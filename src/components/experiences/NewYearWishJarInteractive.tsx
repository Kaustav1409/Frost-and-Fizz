"use client";

import { useState } from "react";
import Image from "next/image";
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

const JAR_SPARKLES: readonly { left: string; top: string; delay: string }[] = [
  { left: "34%", top: "44%", delay: "0.2s" },
  { left: "62%", top: "38%", delay: "1.4s" },
  { left: "48%", top: "56%", delay: "0.8s" },
  { left: "66%", top: "62%", delay: "2.1s" },
  { left: "36%", top: "66%", delay: "1.7s" },
];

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
  const remaining = Math.max(0, total - revealedCount);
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
      className="relative overflow-hidden space-y-8 p-6 sm:p-10"
    >
      <div className="space-y-2 text-center">
        <p className="font-mono text-xs tracking-[0.22em] text-champagne-gold uppercase">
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
        {/* Cinematic Arched Crystal Wish Jar Stage */}
        <div className="flex min-w-0 flex-col items-center gap-5 lg:col-span-5">
          <motion.div
            animate={
              shaking
                ? { rotate: [-3, 3, -2, 1.5, 0], scale: [1, 1.025, 1] }
                : { rotate: 0, scale: 1 }
            }
            transition={{ duration: 0.36 }}
            className="relative aspect-[4/5] w-full max-w-[330px] overflow-hidden rounded-t-[170px] rounded-b-3xl border border-champagne-gold/45 bg-midnight-navy shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)]"
          >
            <Image
              src="/images/keepsake-wish-jar.jpg"
              alt="Luminous crystal New Year Wish Jar filled with parchment scrolls and warm fairy lights"
              fill
              sizes="(max-width: 768px) 100vw, 330px"
              className="object-cover object-center brightness-[0.94] contrast-[1.04]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-midnight-forest/80 via-transparent to-midnight-forest/35"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-2.5 rounded-t-[160px] rounded-b-2xl border border-champagne-gold/25"
            />

            {/* Subtle twinkling inner jar fairy-light glints */}
            {JAR_SPARKLES.map((sp, idx) => (
              <span
                key={idx}
                aria-hidden="true"
                style={{
                  left: sp.left,
                  top: sp.top,
                  animationDuration: `${3.6 + idx * 0.45}s`,
                  animationDelay: sp.delay,
                }}
                className="ff-tree-glow pointer-events-none absolute h-2 w-2 rounded-full bg-snow-white shadow-[0_0_12px_3px_rgba(216,184,120,0.9)]"
              />
            ))}

            {/* Bottom glass counter badge */}
            <div className="pointer-events-none absolute inset-x-4 bottom-4 flex items-center justify-between rounded-full border border-champagne-gold/35 bg-midnight-forest/80 px-4 py-1.5 text-[11px] text-warm-ivory/90 backdrop-blur-md">
              <span className="font-mono tracking-wider text-champagne-gold uppercase">
                {allOpened ? "Jar Complete" : `${remaining} Scrolls Left`}
              </span>
              <span>2027</span>
            </div>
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

        {/* Hairline-Framed Warm Ivory Parchment Reveal Area */}
        <div className="min-w-0 space-y-4 lg:col-span-7">
          <AnimatePresence mode="wait">
            {activeWish ? (
              <motion.div
                key={activeWish.id}
                initial={{ opacity: 0, y: 18, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -14, scale: 0.96 }}
                transition={{ duration: 0.35, ease: FESTIVE_EASE }}
                data-testid="wish-jar-active-scroll"
                className="relative overflow-hidden rounded-2xl border border-champagne-gold/65 bg-warm-ivory p-8 text-midnight-forest shadow-2xl sm:p-10"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-3 rounded-xl border border-champagne-gold/40"
                />
                <div className="relative space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-mono text-[11px] tracking-[0.22em] text-velvet-burgundy uppercase">
                      Wish {(activeIndex ?? 0) + 1} of {total}
                    </p>
                    <span
                      aria-hidden="true"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-velvet-burgundy/25 bg-velvet-burgundy/10 text-xs text-velvet-burgundy"
                    >
                      ✦
                    </span>
                  </div>
                  <h3 className="font-serif text-3xl font-semibold text-midnight-forest sm:text-4xl">
                    {activeWish.label}
                  </h3>
                  <p className="text-base leading-relaxed text-midnight-forest/90">
                    {activeWish.note}
                  </p>
                  <p className="pt-2 font-serif text-xl italic text-velvet-burgundy">
                    — Written with love by {senderName}
                  </p>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="jar-sealed"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="rounded-2xl border border-dashed border-champagne-gold/35 bg-midnight-forest/60 p-8 text-center sm:p-10"
              >
                <Sparkles
                  className="mx-auto h-6 w-6 text-champagne-gold"
                  aria-hidden="true"
                />
                <p className="mt-3 font-serif text-2xl text-snow-white">
                  {total} Handcrafted Wishes Wait Inside
                </p>
                <p className="mt-1.5 text-sm text-warm-ivory/75">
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
                    "cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
                    activeIndex === idx
                      ? "border-champagne-gold bg-champagne-gold text-midnight-forest ff-gold-halo"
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
                className="rounded-2xl border border-champagne-gold/55 bg-velvet-burgundy/70 p-6 text-center shadow-xl"
              >
                <p className="font-mono text-[11px] tracking-[0.22em] text-champagne-gold uppercase">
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

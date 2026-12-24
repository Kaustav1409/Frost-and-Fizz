"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Sparkles, Star } from "lucide-react";
import { FESTIVE_EASE } from "@/components/festive";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils/cn";

export interface TreeOrnamentItem {
  id: string;
  label: string;
  note: string;
}

interface TreeOfAppreciationInteractiveProps {
  recipientName: string;
  senderName: string;
  ornaments: readonly TreeOrnamentItem[];
  finalNote?: string;
}

const ORNAMENT_COORDS: readonly {
  xPct: number;
  yPct: number;
  tone: "gold" | "burgundy" | "ivory";
}[] = [
  { xPct: 50, yPct: 30, tone: "gold" },
  { xPct: 36, yPct: 45, tone: "burgundy" },
  { xPct: 64, yPct: 46, tone: "ivory" },
  { xPct: 30, yPct: 63, tone: "gold" },
  { xPct: 51, yPct: 59, tone: "burgundy" },
  { xPct: 70, yPct: 64, tone: "gold" },
  { xPct: 26, yPct: 78, tone: "ivory" },
  { xPct: 46, yPct: 77, tone: "gold" },
  { xPct: 66, yPct: 78, tone: "burgundy" },
  { xPct: 76, yPct: 80, tone: "ivory" },
];

export function TreeOfAppreciationInteractive({
  recipientName,
  senderName,
  ornaments,
  finalNote,
}: TreeOfAppreciationInteractiveProps) {
  const safeOrnaments = ornaments.slice(0, ORNAMENT_COORDS.length);
  const [openedIds, setOpenedIds] = useState<string[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  const openedCount = openedIds.length;
  const totalCount = safeOrnaments.length;
  const allExplored = totalCount > 0 && openedCount >= totalCount;
  const starRadiance =
    totalCount > 0 ? 0.45 + (openedCount / totalCount) * 0.55 : 1;

  const activeOrnament = safeOrnaments.find((o) => o.id === activeId) ?? null;

  const handleOpenOrnament = (id: string) => {
    setActiveId(id);
    setOpenedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  return (
    <Card
      variant="elevated"
      className="relative overflow-hidden space-y-8 p-6 sm:p-10"
    >
      <div className="space-y-2 text-center">
        <p className="font-mono text-xs tracking-[0.22em] text-champagne-gold uppercase">
          Tree of Appreciation · For {recipientName}
        </p>
        <h2 className="font-serif text-3xl font-semibold text-snow-white sm:text-4xl">
          Tap Each Ornament to Reveal a Memory
        </h2>
        <p className="text-xs text-warm-ivory/75 sm:text-sm">
          {allExplored
            ? "Every ornament on your tree is illuminated."
            : `${openedCount} of ${totalCount} ornaments explored — watch the golden starlight intensify with each note.`}
        </p>
      </div>

      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        {/* Cinematic Arched Evergreen Tree Keepsake Stage */}
        <div className="relative mx-auto w-full max-w-[400px] min-w-0 lg:col-span-6">
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-t-[200px] rounded-b-3xl border border-champagne-gold/40 bg-midnight-forest shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)]">
            <Image
              src="/images/keepsake-tree.jpg"
              alt="Illuminated evergreen Tree of Appreciation"
              fill
              sizes="(max-width: 768px) 100vw, 400px"
              className="object-cover object-center brightness-[0.88] contrast-[1.05]"
            />

            {/* Soft luxury vignette & inner gold hairline frame */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-midnight-forest/75 via-transparent to-midnight-forest/45"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-2.5 rounded-t-[190px] rounded-b-2xl border border-champagne-gold/25"
            />

            {/* Progressive Starlight Aura */}
            <motion.div
              aria-hidden="true"
              animate={{
                opacity: starRadiance,
                scale: allExplored ? [1, 1.12, 1] : 1,
              }}
              transition={{
                duration: 3.2,
                repeat: allExplored ? Infinity : 0,
                ease: "easeInOut",
              }}
              style={{
                filter: `drop-shadow(0 0 ${Math.round(10 + starRadiance * 20)}px rgba(216,184,120,0.95))`,
              }}
              className="pointer-events-none absolute top-[11%] left-1/2 -translate-x-1/2 text-champagne-gold"
            >
              <Star className="h-8 w-8 fill-champagne-gold text-snow-white" />
            </motion.div>

            {/* Jewelry-Proportioned Interactive Hanging Ornament Pins */}
            {safeOrnaments.map((orn, idx) => {
              const coord = ORNAMENT_COORDS[idx]!;
              const isOpened = openedIds.includes(orn.id);
              const isActive = activeId === orn.id;

              return (
                <motion.button
                  key={orn.id}
                  type="button"
                  onClick={() => handleOpenOrnament(orn.id)}
                  aria-label={`Open ornament: ${orn.label}`}
                  aria-pressed={isActive}
                  whileHover={{ scale: 1.16 }}
                  whileTap={{ scale: 0.94 }}
                  style={{
                    left: `${coord.xPct}%`,
                    top: `${coord.yPct}%`,
                  }}
                  className={cn(
                    "absolute flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border text-[11px] font-semibold shadow-[0_6px_18px_rgba(0,0,0,0.65)] transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-gold sm:h-10 sm:w-10",
                    coord.tone === "gold" &&
                      "border-snow-white/80 bg-gradient-to-br from-snow-white via-champagne-gold to-midnight-forest text-midnight-forest",
                    coord.tone === "burgundy" &&
                      "border-champagne-gold bg-gradient-to-br from-champagne-gold/70 via-velvet-burgundy to-midnight-navy text-snow-white",
                    coord.tone === "ivory" &&
                      "border-champagne-gold bg-gradient-to-br from-snow-white via-warm-ivory to-champagne-gold text-midnight-forest",
                    isActive &&
                      "ring-2 ring-snow-white shadow-[0_0_24px_rgba(216,184,120,0.95)]",
                    !isOpened &&
                      "shadow-[0_0_16px_rgba(216,184,120,0.65)]",
                  )}
                >
                  {isOpened ? (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <span aria-hidden="true">✦</span>
                  )}
                </motion.button>
              );
            })}

            {/* Bottom glass caption bar */}
            <div className="pointer-events-none absolute inset-x-4 bottom-4 flex items-center justify-between rounded-full border border-champagne-gold/30 bg-midnight-forest/80 px-4 py-1.5 text-[11px] text-warm-ivory/90 backdrop-blur-md">
              <span className="font-mono tracking-wider text-champagne-gold uppercase">
                {openedCount}/{totalCount} Illuminated
              </span>
              <span>For {recipientName}</span>
            </div>
          </div>
        </div>

        {/* Ornament Message Reveal Panel */}
        <div className="min-w-0 space-y-4 lg:col-span-6">
          <AnimatePresence mode="wait">
            {activeOrnament ? (
              <motion.div
                key={activeOrnament.id}
                initial={{ opacity: 0, y: 12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.98 }}
                transition={{ duration: 0.3, ease: FESTIVE_EASE }}
                className="relative overflow-hidden rounded-2xl border border-champagne-gold/45 bg-midnight-forest/90 p-7 shadow-2xl sm:p-9"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-2.5 rounded-xl border border-champagne-gold/15"
                />
                <p className="font-mono text-[11px] tracking-[0.22em] text-champagne-gold uppercase">
                  ✦ Ornament Revealed
                </p>
                <h3 className="mt-2 font-serif text-3xl font-semibold text-snow-white">
                  {activeOrnament.label}
                </h3>
                <p className="mt-3 text-base leading-relaxed text-warm-ivory/90">
                  {activeOrnament.note}
                </p>
                <p className="mt-5 font-serif text-xl italic text-champagne-gold">
                  — {senderName}
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="empty-prompt"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="rounded-2xl border border-dashed border-champagne-gold/35 bg-midnight-forest/60 p-7 text-center sm:p-9"
              >
                <Sparkles
                  className="mx-auto h-6 w-6 text-champagne-gold"
                  aria-hidden="true"
                />
                <p className="mt-3 font-serif text-2xl text-snow-white">
                  Choose any glowing ornament on the tree
                </p>
                <p className="mt-1.5 text-sm text-warm-ivory/75">
                  Each one holds a personal gratitude note written just for{" "}
                  {recipientName}.
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Accessible Quick-Select Ornament Chips */}
          <div className="flex flex-wrap gap-2">
            {safeOrnaments.map((orn) => {
              const isOpened = openedIds.includes(orn.id);
              const isActive = activeId === orn.id;
              return (
                <button
                  key={orn.id}
                  type="button"
                  onClick={() => handleOpenOrnament(orn.id)}
                  className={cn(
                    "cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
                    isActive
                      ? "border-champagne-gold bg-champagne-gold text-midnight-forest ff-gold-halo"
                      : isOpened
                        ? "border-champagne-gold/55 bg-deep-evergreen/85 text-snow-white"
                        : "border-champagne-gold/25 bg-midnight-forest/75 text-warm-ivory/80 hover:border-champagne-gold",
                  )}
                >
                  {isOpened ? "✓ " : "✦ "}
                  {orn.label}
                </button>
              );
            })}
          </div>

          {/* Completion Celebration */}
          <AnimatePresence>
            {allExplored && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: FESTIVE_EASE }}
                data-testid="tree-completion-banner"
                className="rounded-2xl border border-champagne-gold/55 bg-velvet-burgundy/70 p-6 text-center shadow-xl"
              >
                <p className="font-mono text-[11px] tracking-[0.22em] text-champagne-gold uppercase">
                  ✦ Tree Fully Illuminated ✦
                </p>
                <p className="mt-2 font-serif text-xl italic text-snow-white">
                  &ldquo;
                  {finalNote ||
                    `Every light on this tree shines because of how much you mean to me, ${recipientName}.`}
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

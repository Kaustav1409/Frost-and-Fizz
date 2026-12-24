"use client";

import { useState } from "react";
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

const ORNAMENT_COORDS: readonly { xPct: number; yPct: number; tone: "gold" | "burgundy" | "ivory" }[] = [
  { xPct: 50, yPct: 30, tone: "gold" },
  { xPct: 38, yPct: 44, tone: "burgundy" },
  { xPct: 62, yPct: 45, tone: "ivory" },
  { xPct: 31, yPct: 61, tone: "gold" },
  { xPct: 50, yPct: 58, tone: "burgundy" },
  { xPct: 69, yPct: 62, tone: "gold" },
  { xPct: 26, yPct: 77, tone: "ivory" },
  { xPct: 45, yPct: 76, tone: "gold" },
  { xPct: 64, yPct: 77, tone: "burgundy" },
  { xPct: 76, yPct: 78, tone: "ivory" },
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
  const starRadiance = totalCount > 0 ? 0.35 + (openedCount / totalCount) * 0.65 : 1;

  const activeOrnament =
    safeOrnaments.find((o) => o.id === activeId) ?? null;

  const handleOpenOrnament = (id: string) => {
    setActiveId(id);
    setOpenedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  return (
    <Card
      variant="elevated"
      className="relative overflow-hidden space-y-6 p-6 sm:p-10"
    >
      <div className="space-y-2 text-center">
        <p className="font-mono text-xs tracking-[0.2em] text-champagne-gold uppercase">
          Tree of Appreciation · For {recipientName}
        </p>
        <h2 className="font-serif text-3xl font-semibold text-snow-white sm:text-4xl">
          Tap Each Ornament to Reveal a Memory
        </h2>
        <p className="text-xs text-warm-ivory/75 sm:text-sm">
          {allExplored
            ? "Every ornament on your tree is illuminated."
            : `${openedCount} of ${totalCount} ornaments explored — watch the tree star brighten as you open each note.`}
        </p>
      </div>

      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        {/* Interactive Illustrated Evergreen Tree */}
        <div className="relative mx-auto w-full max-w-[380px] lg:col-span-6">
          <div className="relative aspect-[4/5] w-full">
            <svg
              viewBox="0 0 360 450"
              aria-hidden="true"
              className="h-full w-full drop-shadow-[0_18px_36px_rgba(0,0,0,0.55)]"
            >
              <defs>
                <radialGradient id="treeAura" cx="50%" cy="48%" r="50%">
                  <stop
                    offset="0%"
                    stopColor="#D8B878"
                    stopOpacity={0.14 + starRadiance * 0.16}
                  />
                  <stop offset="100%" stopColor="#10231D" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="boughGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#265443" />
                  <stop offset="60%" stopColor="#18372C" />
                  <stop offset="100%" stopColor="#10231D" />
                </linearGradient>
              </defs>

              <circle cx="180" cy="215" r="165" fill="url(#treeAura)" />

              {/* Tree trunk */}
              <rect
                x="160"
                y="376"
                width="40"
                height="48"
                rx="6"
                fill="#4A2E20"
                stroke="#D8B878"
                strokeOpacity="0.28"
              />

              {/* Layered evergreen tiers */}
              <path
                d="M180 62 L106 168 Q180 184 254 168 Z"
                fill="url(#boughGrad)"
                stroke="#D8B878"
                strokeOpacity="0.32"
                strokeWidth="1.2"
              />
              <path
                d="M180 128 L76 266 Q180 288 284 266 Z"
                fill="url(#boughGrad)"
                stroke="#D8B878"
                strokeOpacity="0.3"
                strokeWidth="1.2"
              />
              <path
                d="M180 206 L44 378 Q180 404 316 378 Z"
                fill="url(#boughGrad)"
                stroke="#D8B878"
                strokeOpacity="0.34"
                strokeWidth="1.2"
              />

              {/* Delicate golden garland swoops */}
              <path
                d="M126 150 Q180 176 234 150 M96 244 Q180 278 264 244 M68 346 Q180 384 292 346"
                fill="none"
                stroke="#D8B878"
                strokeOpacity="0.45"
                strokeWidth="1.5"
                strokeDasharray="3 4"
              />
            </svg>

            {/* Glowing Topper Star */}
            <motion.div
              animate={{
                scale: allExplored ? [1, 1.14, 1] : 1,
                opacity: starRadiance,
              }}
              transition={{
                duration: 2.8,
                repeat: allExplored ? Infinity : 0,
                ease: "easeInOut",
              }}
              style={{
                filter: `drop-shadow(0 0 ${Math.round(10 + starRadiance * 18)}px rgba(216,184,120,0.95))`,
              }}
              className="pointer-events-none absolute top-[7.5%] left-1/2 -translate-x-1/2 text-champagne-gold"
              aria-hidden="true"
            >
              <Star className="h-9 w-9 fill-champagne-gold text-snow-white" />
            </motion.div>

            {/* Interactive Hanging Ornaments */}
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
                  whileHover={{ scale: 1.15 }}
                  whileTap={{ scale: 0.94 }}
                  style={{
                    left: `${coord.xPct}%`,
                    top: `${coord.yPct}%`,
                  }}
                  className={cn(
                    "absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border text-xs font-semibold shadow-lg transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-gold",
                    coord.tone === "gold" &&
                      "border-champagne-gold bg-gradient-to-br from-warm-ivory via-champagne-gold to-deep-evergreen text-midnight-forest",
                    coord.tone === "burgundy" &&
                      "border-champagne-gold/80 bg-gradient-to-br from-champagne-gold/60 via-velvet-burgundy to-midnight-navy text-snow-white",
                    coord.tone === "ivory" &&
                      "border-champagne-gold bg-gradient-to-br from-snow-white via-warm-ivory to-champagne-gold text-midnight-forest",
                    isActive &&
                      "ring-2 ring-snow-white shadow-[0_0_24px_rgba(216,184,120,0.95)]",
                    isOpened && !isActive && "ring-1 ring-champagne-gold/80",
                  )}
                >
                  {isOpened ? (
                    <Check className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <span aria-hidden="true">✦</span>
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Ornament Message Reveal Panel */}
        <div className="space-y-4 lg:col-span-6">
          <AnimatePresence mode="wait">
            {activeOrnament ? (
              <motion.div
                key={activeOrnament.id}
                initial={{ opacity: 0, y: 12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.98 }}
                transition={{ duration: 0.3, ease: FESTIVE_EASE }}
                className="rounded-2xl border border-champagne-gold/40 bg-midnight-forest/85 p-6 shadow-xl sm:p-8"
              >
                <p className="font-mono text-[11px] tracking-[0.2em] text-champagne-gold uppercase">
                  Ornament Revealed
                </p>
                <h3 className="mt-2 font-serif text-3xl font-semibold text-snow-white">
                  {activeOrnament.label}
                </h3>
                <p className="mt-3 text-base leading-relaxed text-warm-ivory/90">
                  {activeOrnament.note}
                </p>
                <p className="mt-4 font-serif text-lg italic text-champagne-gold">
                  — {senderName}
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="empty-prompt"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="rounded-2xl border border-dashed border-champagne-gold/30 bg-midnight-forest/55 p-6 text-center sm:p-8"
              >
                <Sparkles
                  className="mx-auto h-6 w-6 text-champagne-gold"
                  aria-hidden="true"
                />
                <p className="mt-3 font-serif text-2xl text-snow-white">
                  Choose any glowing ornament on the tree
                </p>
                <p className="mt-1 text-sm text-warm-ivory/75">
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
                    "cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                    isActive
                      ? "border-champagne-gold bg-champagne-gold text-midnight-forest"
                      : isOpened
                        ? "border-champagne-gold/55 bg-deep-evergreen/80 text-snow-white"
                        : "border-champagne-gold/25 bg-midnight-forest/70 text-warm-ivory/80 hover:border-champagne-gold",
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
                className="rounded-2xl border border-champagne-gold/55 bg-velvet-burgundy/65 p-5 text-center shadow-lg"
              >
                <p className="font-mono text-[11px] tracking-[0.2em] text-champagne-gold uppercase">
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

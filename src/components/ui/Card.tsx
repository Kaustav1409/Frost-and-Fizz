import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "elevated" | "interactive" | "burgundy" | "ivory";
}

const cardVariants = {
  elevated:
    "border border-champagne-gold/20 bg-deep-evergreen/72 text-warm-ivory backdrop-blur-md ff-card-glow",
  interactive:
    "border border-champagne-gold/24 bg-deep-evergreen/76 text-warm-ivory backdrop-blur-md ff-card-glow ff-hover-card",
  burgundy:
    "border border-champagne-gold/28 bg-gradient-to-br from-velvet-burgundy/65 via-deep-evergreen/85 to-obsidian-black/90 text-snow-white backdrop-blur-md ff-card-glow",
  ivory:
    "border border-champagne-gold/45 bg-warm-ivory text-midnight-forest shadow-[0_24px_60px_-24px_rgba(4,6,14,0.85)]",
} as const;

export function Card({
  variant = "elevated",
  className,
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn("rounded-2xl p-6 sm:p-7", cardVariants[variant], className)}
      {...props}
    >
      {children}
    </div>
  );
}

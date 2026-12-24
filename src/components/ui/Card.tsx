import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "elevated" | "interactive" | "burgundy" | "ivory";
}

const cardVariants = {
  elevated:
    "border border-champagne-gold/20 bg-deep-evergreen/65 text-warm-ivory ff-card-glow",
  interactive:
    "border border-champagne-gold/25 bg-deep-evergreen/70 text-warm-ivory ff-card-glow transition-all duration-200 hover:-translate-y-0.5 hover:border-champagne-gold/55",
  burgundy:
    "border border-champagne-gold/30 bg-velvet-burgundy/55 text-snow-white ff-card-glow",
  ivory:
    "border border-champagne-gold/40 bg-warm-ivory text-midnight-forest shadow-xl",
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

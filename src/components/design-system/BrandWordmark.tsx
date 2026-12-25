import Link from "next/link";
import { BRAND } from "./tokens";
import { cn } from "@/lib/utils/cn";

export interface BrandWordmarkProps {
  size?: "sm" | "md" | "lg";
  align?: "left" | "center";
  href?: string | null;
  className?: string;
}

const wordmarkSizes = {
  sm: "text-2xl sm:text-[1.75rem] leading-tight",
  md: "text-3xl sm:text-4xl leading-tight",
  lg: "text-5xl sm:text-6xl leading-[1.08]",
} as const;

const taglineSizes = {
  sm: "text-[11px] leading-snug pr-1.5 min-[390px]:text-xs sm:text-[0.8125rem] sm:pr-0",
  md: "text-sm sm:text-[0.9375rem] leading-snug",
  lg: "text-base sm:text-lg leading-relaxed",
} as const;

/**
 * Official Frost & Fizz text-only editorial serif wordmark with the exact
 * Champagne Gold tagline placed directly beneath it.
 * No icons, monograms, symbols, or placeholder logo containers are permitted.
 */
export function BrandWordmark({
  size = "sm",
  align = "left",
  href = "/",
  className,
}: BrandWordmarkProps) {
  const inner = (
    <span
      className={cn(
        "inline-flex flex-col gap-1",
        align === "center" ? "items-center text-center" : "items-start text-left",
        className,
      )}
    >
      <span
        className={cn(
          "font-serif font-semibold tracking-normal text-snow-white",
          wordmarkSizes[size],
        )}
      >
        {BRAND.name}
      </span>
      <span
        className={cn(
          "font-sans font-normal tracking-[0.02em] text-champagne-gold",
          taglineSizes[size],
        )}
      >
        {BRAND.tagline}
      </span>
    </span>
  );

  if (href === null) {
    return inner;
  }

  return (
    <Link
      href={href}
      className="group inline-flex rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-champagne-gold"
      aria-label={`${BRAND.name} — ${BRAND.tagline}`}
    >
      {inner}
    </Link>
  );
}

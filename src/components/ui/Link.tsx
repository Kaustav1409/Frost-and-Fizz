import NextLink, { type LinkProps as NextLinkProps } from "next/link";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export type StyledLinkVariant = "inline" | "nav" | "pill" | "pill-primary";
export type StyledLinkSize = "sm" | "md" | "lg";

export interface StyledLinkProps
  extends NextLinkProps,
    Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof NextLinkProps> {
  variant?: StyledLinkVariant;
  size?: StyledLinkSize;
  children: ReactNode;
}

const linkVariants: Record<StyledLinkVariant, string> = {
  inline:
    "rounded-md text-champagne-gold underline decoration-champagne-gold/40 underline-offset-4 transition-colors hover:text-snow-white hover:decoration-snow-white",
  nav: "rounded-md text-sm font-medium text-warm-ivory/85 transition-colors hover:text-champagne-gold",
  pill: "inline-flex items-center justify-center gap-2 rounded-full border border-champagne-gold/45 bg-deep-evergreen/80 font-semibold tracking-wide text-warm-ivory transition-all duration-200 hover:border-champagne-gold hover:bg-deep-evergreen",
  "pill-primary":
    "inline-flex items-center justify-center gap-2 rounded-full bg-champagne-gold font-semibold tracking-wide text-midnight-forest transition-all duration-200 hover:bg-warm-ivory ff-gold-halo",
};

const pillSizes: Record<StyledLinkSize, string> = {
  sm: "h-10 px-5 text-sm",
  md: "h-11 px-6 text-sm",
  lg: "h-12 px-8 text-sm sm:text-base",
};

export function StyledLink({
  variant = "inline",
  size = "md",
  className,
  children,
  ...props
}: StyledLinkProps) {
  const isPill = variant === "pill" || variant === "pill-primary";

  return (
    <NextLink
      className={cn(
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-gold",
        linkVariants[variant],
        isPill && pillSizes[size],
        className,
      )}
      {...props}
    >
      {children}
    </NextLink>
  );
}

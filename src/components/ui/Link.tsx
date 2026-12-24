import NextLink, { type LinkProps as NextLinkProps } from "next/link";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export type StyledLinkVariant = "inline" | "nav" | "pill" | "pill-primary";

export interface StyledLinkProps
  extends NextLinkProps,
    Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof NextLinkProps> {
  variant?: StyledLinkVariant;
  children: ReactNode;
}

const linkVariants: Record<StyledLinkVariant, string> = {
  inline:
    "text-champagne-gold underline decoration-champagne-gold/40 underline-offset-4 transition-colors hover:text-snow-white hover:decoration-snow-white",
  nav: "text-sm font-medium text-warm-ivory/85 transition-colors hover:text-champagne-gold",
  pill: "inline-flex h-11 items-center justify-center gap-2 rounded-full border border-champagne-gold/45 bg-deep-evergreen/80 px-6 text-sm font-semibold tracking-wide text-warm-ivory transition-all duration-200 hover:border-champagne-gold hover:bg-deep-evergreen",
  "pill-primary":
    "inline-flex h-11 items-center justify-center gap-2 rounded-full bg-champagne-gold px-6 text-sm font-semibold tracking-wide text-midnight-forest transition-all duration-200 hover:bg-warm-ivory ff-gold-halo",
};

export function StyledLink({
  variant = "inline",
  className,
  children,
  ...props
}: StyledLinkProps) {
  return (
    <NextLink
      className={cn(
        "rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-gold",
        linkVariants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </NextLink>
  );
}

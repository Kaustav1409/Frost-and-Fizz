"use client";

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "burgundy"
  | "ghost"
  | "danger";

export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "ny-shimmer-cta text-obsidian-black font-semibold hover:brightness-105 ff-gold-halo ff-hover-cta",
  secondary:
    "ny-glass text-warm-ivory hover:border-champagne-gold/65 hover:text-snow-white ff-hover-cta",
  burgundy:
    "border border-champagne-gold/30 bg-velvet-burgundy/90 text-snow-white hover:bg-velvet-burgundy hover:border-champagne-gold/60 ff-hover-cta",
  ghost:
    "bg-transparent text-warm-ivory hover:bg-deep-evergreen/65 hover:text-snow-white active:scale-[0.98]",
  danger:
    "border border-rose-400/50 bg-rose-950/75 text-rose-100 hover:bg-rose-900/80 active:scale-[0.98]",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-xs tracking-wide",
  md: "h-11 px-6 text-sm tracking-wide",
  lg: "h-12 px-8 text-base tracking-wide",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = "primary",
      size = "md",
      loading = false,
      disabled,
      leftIcon,
      rightIcon,
      className,
      type = "button",
      children,
      ...props
    },
    ref,
  ) {
    const isDisabled = disabled || loading;

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        className={cn(
          "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full font-sans transition-all duration-200",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-gold",
          "disabled:cursor-not-allowed disabled:opacity-50",
          variantClasses[variant],
          sizeClasses[size],
          className,
        )}
        {...props}
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          leftIcon
        )}
        <span className="inline-flex items-center justify-center gap-2">
          {children}
        </span>
        {!loading && rightIcon}
      </button>
    );
  },
);

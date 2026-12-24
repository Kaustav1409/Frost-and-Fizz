"use client";

import { forwardRef, useId, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, hint, error, id, className, ...props },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="flex w-full flex-col gap-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="text-sm font-semibold tracking-wide text-warm-ivory"
        >
          {label}
          {props.required && (
            <span className="ml-1 text-champagne-gold" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          "h-11 w-full rounded-lg border bg-midnight-navy/70 px-4 text-sm text-snow-white placeholder:text-warm-ivory/45 transition-colors duration-200",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-gold",
          "disabled:cursor-not-allowed disabled:opacity-50",
          error
            ? "border-velvet-burgundy ring-1 ring-velvet-burgundy/80"
            : "border-champagne-gold/25 hover:border-champagne-gold/50 focus:border-champagne-gold",
          className,
        )}
        {...props}
      />
      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-champagne-gold">
          {error}
        </p>
      )}
      {hint && !error && (
        <p id={hintId} className="text-xs text-warm-ivory/65">
          {hint}
        </p>
      )}
    </div>
  );
});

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
          "h-11 w-full rounded-xl border bg-[#0A1022]/72 px-4 text-sm text-snow-white placeholder:text-warm-ivory/45 backdrop-blur-sm transition-all duration-200",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-gold",
          "disabled:cursor-not-allowed disabled:opacity-50",
          error
            ? "border-rose-400/65 ring-1 ring-rose-400/40"
            : "border-champagne-gold/25 hover:border-champagne-gold/55 focus:border-metallic-gold focus:bg-[#0E1630]/85 focus:shadow-[0_0_0_3px_rgba(240,206,138,0.12)]",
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

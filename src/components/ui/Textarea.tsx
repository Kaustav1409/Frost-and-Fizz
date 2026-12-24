"use client";

import { forwardRef, useId, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

export interface TextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
  showCount?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea(
    { label, hint, error, showCount = false, id, className, value, maxLength, ...props },
    ref,
  ) {
    const generatedId = useId();
    const textareaId = id ?? generatedId;
    const hintId = hint ? `${textareaId}-hint` : undefined;
    const errorId = error ? `${textareaId}-error` : undefined;
    const describedBy = [errorId, hintId].filter(Boolean).join(" ") || undefined;
    const currentLength = typeof value === "string" ? value.length : 0;

    return (
      <div className="flex w-full flex-col gap-1.5">
        {label && (
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor={textareaId}
              className="text-sm font-semibold tracking-wide text-warm-ivory"
            >
              {label}
              {props.required && (
                <span className="ml-1 text-champagne-gold" aria-hidden="true">
                  *
                </span>
              )}
            </label>
            {showCount && maxLength && (
              <span className="font-mono text-xs text-warm-ivory/60">
                {currentLength}/{maxLength}
              </span>
            )}
          </div>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          value={value}
          maxLength={maxLength}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            "min-h-[120px] w-full resize-y rounded-lg border bg-midnight-navy/70 px-4 py-3 text-sm leading-relaxed text-snow-white placeholder:text-warm-ivory/45 transition-colors duration-200",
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
  },
);

"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "./Button";
import { cn } from "@/lib/utils/cn";

export interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
}

export function ErrorState({
  title = "Something went unexpectedly wrong",
  message = "We could not complete this request right now. Please try again in a moment.",
  onRetry,
  retryLabel = "Try Again",
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center gap-4 rounded-2xl border border-velvet-burgundy bg-velvet-burgundy/30 p-8 text-center ff-card-glow",
        className,
      )}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-champagne-gold/30 bg-velvet-burgundy/80 text-champagne-gold">
        <AlertTriangle className="h-5 w-5" aria-hidden="true" />
      </div>
      <div className="max-w-md space-y-1.5">
        <h3 className="font-serif text-2xl font-semibold text-snow-white">
          {title}
        </h3>
        <p className="text-sm leading-relaxed text-warm-ivory/80">{message}</p>
      </div>
      {onRetry && (
        <Button
          variant="secondary"
          size="sm"
          onClick={onRetry}
          leftIcon={<RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />}
        >
          {retryLabel}
        </Button>
      )}
    </div>
  );
}

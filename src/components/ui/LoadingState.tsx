import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export interface LoadingStateProps {
  label?: string;
  compact?: boolean;
  className?: string;
}

export function LoadingState({
  label = "Preparing your festive atelier...",
  compact = false,
  className,
}: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-col items-center justify-center gap-3 text-center",
        compact ? "py-6" : "py-14",
        className,
      )}
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-full border border-champagne-gold/30 bg-deep-evergreen/80">
        <Loader2
          className="h-5 w-5 animate-spin text-champagne-gold"
          aria-hidden="true"
        />
      </div>
      <p className="text-sm font-medium text-warm-ivory/80">{label}</p>
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "animate-pulse rounded-lg bg-deep-evergreen/75 ring-1 ring-champagne-gold/10",
        className,
      )}
    />
  );
}

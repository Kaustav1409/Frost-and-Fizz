import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

export interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  size?: "narrow" | "default" | "wide";
}

const maxWidthClasses = {
  narrow: "max-w-3xl",
  default: "max-w-[1360px]",
  wide: "max-w-[1480px]",
} as const;

export function Container({
  size = "default",
  className,
  children,
  ...props
}: ContainerProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full px-5 sm:px-8 lg:px-12",
        maxWidthClasses[size],
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Check, Save, LogOut } from "lucide-react";
import { Container } from "@/components/design-system/Container";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { useGiftCreator } from "@/lib/creator";
import { cn } from "@/lib/utils/cn";

const STEPS = [
  { num: 1, href: "/create/step-1", label: "Choose Your Keepsake" },
  { num: 2, href: "/create/step-2", label: "Personalize" },
  { num: 3, href: "/create/step-3", label: "Preview & Customize" },
  { num: 4, href: "/create/step-4", label: "Share Your Gift" },
] as const;

export function CreatorProgressBar() {
  const pathname = usePathname();
  const { saveDraft } = useGiftCreator();
  const { notify } = useToast();

  const currentStep =
    STEPS.find((s) => pathname?.startsWith(s.href))?.num ?? 1;

  const handleSaveDraft = () => {
    saveDraft();
    notify({
      title: "Draft saved in this browser",
      description:
        "Your selections, letter, and settings are stored locally (passcodes and local photo files are never stored in localStorage).",
      tone: "success",
    });
  };

  return (
    <div className="border-b border-champagne-gold/15 bg-midnight-navy/70 pt-4 pb-4 backdrop-blur-md sm:pt-5 sm:pb-5">
      <Container className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs tracking-widest text-champagne-gold uppercase">
              Gift Creator Studio
            </span>
            <span
              aria-hidden="true"
              className="hidden h-3.5 w-px bg-champagne-gold/25 sm:inline-block"
            />
            <span className="hidden text-xs text-warm-ivory/70 sm:inline">
              Step {currentStep} of 4
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              variant="secondary"
              size="sm"
              onClick={handleSaveDraft}
              leftIcon={<Save className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              Save Draft
            </Button>
            <Link
              href="/"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-champagne-gold/20 px-3.5 text-xs font-medium text-warm-ivory/80 transition-colors hover:border-champagne-gold/50 hover:text-snow-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-gold"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Exit Studio</span>
            </Link>
          </div>
        </div>

        <nav
          aria-label="Gift creator progress"
          className="grid grid-cols-2 gap-2 rounded-2xl border border-champagne-gold/20 bg-midnight-forest/80 p-2 lg:grid-cols-4"
        >
          {STEPS.map((step) => {
            const isActive = step.num === currentStep;
            const isComplete = step.num < currentStep;

            return (
              <Link
                key={step.num}
                href={step.href}
                aria-current={isActive ? "step" : undefined}
                className={cn(
                  "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-gold",
                  isActive
                    ? "bg-champagne-gold text-midnight-forest shadow-md"
                    : isComplete
                      ? "bg-deep-evergreen/80 text-warm-ivory hover:bg-deep-evergreen"
                      : "text-warm-ivory/65 hover:bg-deep-evergreen/40 hover:text-warm-ivory",
                )}
              >
                <span
                  className={cn(
                    "flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-xs font-semibold",
                    isActive
                      ? "bg-midnight-forest text-champagne-gold"
                      : isComplete
                        ? "border border-champagne-gold/50 bg-midnight-forest text-champagne-gold"
                        : "border border-champagne-gold/25 text-warm-ivory/75",
                  )}
                >
                  {isComplete ? (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    step.num
                  )}
                </span>
                <span className="min-w-0">
                  <span
                    className={cn(
                      "block font-mono text-[10px] tracking-wider uppercase",
                      isActive ? "text-midnight-forest/75" : "text-champagne-gold/80",
                    )}
                  >
                    Step {step.num}
                  </span>
                  <span className="block truncate text-xs font-semibold">
                    {step.label}
                  </span>
                </span>
              </Link>
            );
          })}
        </nav>
      </Container>
    </div>
  );
}

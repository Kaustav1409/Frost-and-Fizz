"use client";

import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { Container } from "@/components/design-system/Container";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <Container size="narrow" className="py-24 text-center">
      <Card variant="elevated" className="space-y-5 p-10">
        <p className="font-mono text-xs tracking-[0.2em] text-champagne-gold uppercase">
          Something Went Wrong
        </p>
        <h1 className="font-serif text-4xl font-semibold text-snow-white">
          We Encountered an Unexpected Pause
        </h1>
        <p className="mx-auto max-w-md text-sm leading-relaxed text-warm-ivory/80">
          Your keepsake data is safe. Try reloading this view, or return to the
          Frost &amp; Fizz homepage.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Button
            variant="primary"
            leftIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
            onClick={() => reset()}
          >
            Try Again
          </Button>
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center rounded-full border border-champagne-gold/45 bg-deep-evergreen/80 px-6 text-sm font-semibold text-warm-ivory hover:border-champagne-gold"
          >
            Return Home
          </Link>
        </div>
      </Card>
    </Container>
  );
}

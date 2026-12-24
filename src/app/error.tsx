"use client";

import { Container } from "@/components/design-system/Container";
import { ErrorState } from "@/components/ui/ErrorState";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <Container size="narrow" className="py-20">
      <ErrorState
        title="We hit a brief winter storm"
        message="An unexpected error interrupted this page. Your data is safe—try refreshing this view."
        onRetry={reset}
        retryLabel="Reload Page"
      />
    </Container>
  );
}

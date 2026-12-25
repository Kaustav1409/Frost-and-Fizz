"use client";

import { ArrowRight } from "lucide-react";
import { Container } from "@/components/design-system/Container";
import { FadeInSection } from "@/components/festive";
import { StyledLink } from "@/components/ui/Link";

export function ClosingCtaBanner() {
  return (
    <section aria-labelledby="closing-cta-heading" className="py-20 sm:py-24">
      <Container>
        <FadeInSection>
          <div className="relative overflow-hidden rounded-3xl border border-champagne-gold/30 bg-gradient-to-br from-deep-evergreen via-midnight-forest to-velvet-burgundy/55 p-8 sm:p-12 lg:p-14 ff-card-glow">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-champagne-gold/12 blur-3xl"
            />

            <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-2xl space-y-3">
                <p className="font-sans text-xs font-semibold tracking-[0.2em] text-champagne-gold uppercase">
                  Begin Your Keepsake
                </p>
                <h2
                  id="closing-cta-heading"
                  className="font-serif text-3xl font-medium tracking-tight text-snow-white sm:text-4xl lg:text-[2.75rem] lg:leading-tight"
                >
                  Ready to ring in 2027 for someone you love?
                </h2>
                <p className="text-sm leading-relaxed text-warm-ivory/80 sm:text-base">
                  Craft a personal New Year 2027 digital keepsake in minutes —
                  no account needed — and send a moment they&apos;ll treasure
                  all year.
                </p>
              </div>

              <StyledLink
                href="/create?occasion=new-year&template=new-year-wish-jar"
                variant="pill-primary"
                size="lg"
                className="shrink-0 transition-transform duration-200 hover:-translate-y-0.5"
              >
                <span>Create Your New Year Gift</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </StyledLink>
            </div>
          </div>
        </FadeInSection>
      </Container>
    </section>
  );
}

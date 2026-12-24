"use client";

import { Gift, PenLine, Send, Sparkles } from "lucide-react";
import { Container } from "@/components/design-system/Container";
import {
  FadeInSection,
  StaggerGrid,
  StaggerItem,
} from "@/components/festive";

const RITUAL_STEPS = [
  {
    step: "01",
    title: "Create",
    description:
      "Choose your signature keepsake, seasonal theme, and celebration occasion.",
    icon: Sparkles,
    ceremonial: false,
  },
  {
    step: "02",
    title: "Personalize",
    description:
      "Pour in your letter, photographs, music, appreciation notes, and hidden surprises.",
    icon: PenLine,
    ceremonial: false,
  },
  {
    step: "03",
    title: "Share",
    description:
      "Send a private gift link, QR keepsake card, or schedule the exact reveal moment.",
    icon: Send,
    ceremonial: false,
  },
  {
    step: "04",
    title: "Surprise Someone",
    description:
      "They open an unhurried, interactive winter reveal right in their browser.",
    icon: Gift,
    ceremonial: true,
  },
] as const;

export function GiftingRitual() {
  return (
    <section
      id="gifting-ritual"
      aria-labelledby="ritual-heading"
      className="scroll-mt-24 border-y border-champagne-gold/15 bg-midnight-navy/45 py-20 sm:py-24"
    >
      <Container>
        <FadeInSection className="mx-auto max-w-2xl space-y-3 text-center">
          <p className="font-sans text-xs font-semibold tracking-[0.2em] text-champagne-gold uppercase">
            The Gifting Ritual
          </p>
          <h2
            id="ritual-heading"
            className="font-serif text-3xl font-medium tracking-tight text-snow-white sm:text-5xl"
          >
            From Your Heart to Their Screen.
          </h2>
          <p className="text-sm leading-relaxed text-warm-ivory/75 sm:text-base">
            Every gift is designed to unfold like a cherished letter—delivered
            effortlessly through a single private link.
          </p>
        </FadeInSection>

        <StaggerGrid className="mt-14 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {RITUAL_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <StaggerItem key={item.step}>
                <div className="flex h-full flex-col items-center rounded-2xl border border-champagne-gold/15 bg-midnight-forest/65 p-6 text-center transition-all duration-200 hover:-translate-y-1 hover:border-champagne-gold/45">
                  <div
                    className={
                      item.ceremonial
                        ? "flex h-14 w-14 items-center justify-center rounded-full border border-champagne-gold/45 bg-velvet-burgundy text-champagne-gold shadow-lg"
                        : "flex h-14 w-14 items-center justify-center rounded-full border border-champagne-gold/35 bg-deep-evergreen text-champagne-gold"
                    }
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>

                  <span className="mt-4 font-mono text-[11px] tracking-widest text-champagne-gold/80">
                    STEP {item.step}
                  </span>

                  <h3 className="mt-1.5 font-serif text-2xl font-semibold text-snow-white">
                    {item.title}
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-warm-ivory/75">
                    {item.description}
                  </p>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </Container>
    </section>
  );
}

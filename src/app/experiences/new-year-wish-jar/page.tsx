import type { Metadata } from "next";
import { ArrowRight, Sparkles } from "lucide-react";
import { Container } from "@/components/design-system/Container";
import { NewYearWishJarInteractive } from "@/components/experiences/NewYearWishJarInteractive";
import { StyledLink } from "@/components/ui/Link";

export const metadata: Metadata = {
  title: "New Year Wish Jar",
  description:
    "Open handcrafted New Year wishes one parchment scroll at a time inside a luminous crystal wish jar.",
};

const SHOWCASE_WISHES = [
  {
    id: "wish-1",
    label: "A Year of Peace",
    note: "May your mornings feel unhurried and your evenings feel warm and grounded.",
  },
  {
    id: "wish-2",
    label: "Bold Adventures",
    note: "May you say yes to the journeys that make your heart race with excitement.",
  },
  {
    id: "wish-3",
    label: "Deep Connection",
    note: "May you always be surrounded by people who celebrate your truest self.",
  },
  {
    id: "wish-4",
    label: "Quiet Miracles",
    note: "May small unexpected joys surprise you in every single month of the new year.",
  },
] as const;

export default function NewYearWishJarPage() {
  return (
    <Container className="space-y-10 pt-16 pb-20 sm:pt-24 sm:pb-28">
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div className="max-w-2xl space-y-3">
          <p className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.2em] text-champagne-gold uppercase">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Signature Experience · New Year Wish Jar
          </p>
          <h1 className="font-serif text-4xl font-semibold text-snow-white sm:text-5xl">
            Unroll Wishes for a{" "}
            <span className="italic text-champagne-gold">Luminous New Year</span>
          </h1>
          <p className="text-sm leading-relaxed text-warm-ivory/80 sm:text-base">
            Experience the one-by-one wish opening ritual below, then fill a
            private jar with your own personal wishes and blessings in the Gift
            Creator Studio.
          </p>
        </div>

        <StyledLink
          href="/create?template=new-year-wish-jar&occasion=new-year"
          variant="pill-primary"
          size="lg"
          className="shrink-0"
        >
          <span>Create Your Wish Jar</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </StyledLink>
      </div>

      <NewYearWishJarInteractive
        recipientName="Elena"
        senderName="Clara"
        wishes={SHOWCASE_WISHES}
        finalBlessing="Wishing you a 2027 filled with laughter, wonder, and golden evenings."
      />
    </Container>
  );
}

import type { Metadata } from "next";
import { ArrowRight, Sparkles } from "lucide-react";
import { Container } from "@/components/design-system/Container";
import { TreeOfAppreciationInteractive } from "@/components/experiences/TreeOfAppreciationInteractive";
import { StyledLink } from "@/components/ui/Link";

export const metadata: Metadata = {
  title: "Tree of Appreciation",
  description:
    "Explore an interactive glowing Christmas tree where every hanging ornament reveals a personalized memory, quality, or gratitude note.",
};

const SHOWCASE_ORNAMENTS = [
  {
    id: "demo-1",
    label: "Your Warmth",
    note: "You turn ordinary winter evenings into the memories everyone talks about years later.",
  },
  {
    id: "demo-2",
    label: "Quiet Kindness",
    note: "Thank you for always noticing the little things and showing up before anyone even asks.",
  },
  {
    id: "demo-3",
    label: "Shared Laughter",
    note: "From midnight hot cocoa to snowy walks, every moment is brighter with your laugh.",
  },
  {
    id: "demo-4",
    label: "My Favorite Wish",
    note: "May 2027 bring you peace, bold adventures, and every joy you so freely give to others.",
  },
] as const;

export default function TreeOfAppreciationPage() {
  return (
    <Container className="space-y-10 pt-16 pb-20 sm:pt-24 sm:pb-28">
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div className="max-w-2xl space-y-3">
          <p className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.2em] text-champagne-gold uppercase">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Signature Experience · Tree of Appreciation
          </p>
          <h1 className="font-serif text-4xl font-semibold text-snow-white sm:text-5xl">
            Every Ornament Holds a{" "}
            <span className="italic text-champagne-gold">Heartfelt Memory</span>
          </h1>
          <p className="text-sm leading-relaxed text-warm-ivory/80 sm:text-base">
            Try the interactive preview below, then craft your own personalized
            Tree of Appreciation in the Gift Creator Studio and share it via a
            private link.
          </p>
        </div>

        <StyledLink
          href="/create?template=tree-of-appreciation&occasion=christmas"
          variant="pill-primary"
          size="lg"
          className="shrink-0"
        >
          <span>Create Your Tree Gift</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </StyledLink>
      </div>

      <TreeOfAppreciationInteractive
        recipientName="Elena"
        senderName="Clara"
        ornaments={SHOWCASE_ORNAMENTS}
        finalNote="Thank you for lighting up every season of this year, Elena."
      />
    </Container>
  );
}

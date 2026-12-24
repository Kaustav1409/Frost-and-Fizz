import Image from "next/image";
import { ArrowRight, Sparkles } from "lucide-react";
import { Container } from "@/components/design-system/Container";
import { StyledLink } from "@/components/ui/Link";
import { WinterSnowfall } from "./WinterSnowfall";

export function HeroSection() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative isolate overflow-hidden border-b border-champagne-gold/15 bg-midnight-forest"
    >
      {/* Full-bleed atmospheric winter-night backdrop with glowing Christmas tree */}
      <div className="absolute inset-0 -z-20">
        <Image
          src="/images/hero-winter-tree.jpg"
          alt="A warmly illuminated Christmas tree glowing in a quiet midnight evergreen winter night"
          fill
          priority
          sizes="100vw"
          className="object-cover object-right sm:object-center"
        />
      </div>

      {/* Editorial Palette A atmospheric scrims preserving crisp ivory contrast on the left */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-r from-midnight-forest via-midnight-forest/88 to-midnight-forest/25"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-t from-midnight-forest via-transparent to-midnight-navy/45"
      />

      <WinterSnowfall />

      <Container className="relative py-20 sm:py-28 lg:py-36">
        <div className="max-w-2xl space-y-6">
          <p className="inline-flex items-center gap-2 rounded-full border border-champagne-gold/30 bg-deep-evergreen/75 px-4 py-1.5 font-sans text-[11px] font-semibold tracking-[0.22em] text-champagne-gold uppercase backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Digital Winter Atelier
          </p>

          <h1
            id="hero-heading"
            className="font-serif text-4xl font-medium tracking-tight text-snow-white sm:text-6xl lg:text-[4rem] lg:leading-[1.08]"
          >
            Make This Christmas{" "}
            <span className="italic text-champagne-gold">Unforgettable.</span>
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-warm-ivory/85 sm:text-lg sm:leading-8">
            Turn your love, memories, and wishes into magical digital gifts that
            make hearts glow.
          </p>

          <div className="flex flex-col gap-3.5 pt-2 sm:flex-row sm:flex-wrap sm:items-center">
            <StyledLink
              href="/create"
              variant="pill-primary"
              className="h-12 px-8 text-sm sm:text-base"
            >
              <span>Create Your Gift</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </StyledLink>
            <StyledLink
              href="/#experiences"
              variant="pill"
              className="h-12 px-7 text-sm sm:text-base"
            >
              Explore Magical Experiences
            </StyledLink>
          </div>

          <p className="pt-1 text-xs leading-relaxed text-warm-ivory/65 sm:text-sm">
            Opens instantly via a private link — no app or account needed for
            your loved one.
          </p>
        </div>
      </Container>
    </section>
  );
}

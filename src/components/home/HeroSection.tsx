import Image from "next/image";
import { ArrowRight, Sparkles } from "lucide-react";
import { Container } from "@/components/design-system/Container";
import { StyledLink } from "@/components/ui/Link";
import { WinterSnowfall } from "./WinterSnowfall";

export function HeroSection() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative isolate w-full overflow-hidden border-b border-champagne-gold/15 bg-midnight-forest"
    >
      {/* Full-bleed atmospheric winter-night backdrop with luminous Christmas tree */}
      <div className="absolute inset-0 -z-20">
        <Image
          src="/images/hero-winter-tree.jpg"
          alt="A warmly illuminated Christmas tree glowing in a quiet midnight evergreen winter night"
          fill
          priority
          quality={95}
          sizes="100vw"
          className="object-cover object-[72%_center] brightness-[1.12] contrast-[1.06] saturate-[1.08] sm:object-right"
        />
      </div>

      {/* Subtle mobile-only readability veil so text stays razor-sharp on narrow viewports */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-midnight-forest/45 sm:hidden"
      />

      {/* Directional left scrim: preserves crisp ivory text contrast while letting the golden tree shine unobstructed on the right */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10"
        style={{
          backgroundImage:
            "linear-gradient(90deg, rgba(16, 35, 29, 0.94) 0%, rgba(16, 35, 29, 0.80) 34%, rgba(16, 35, 29, 0.28) 54%, rgba(16, 35, 29, 0) 74%)",
        }}
      />

      {/* Feather-light top/bottom edge vignette for seamless section transition */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10"
        style={{
          backgroundImage:
            "linear-gradient(180deg, rgba(16, 35, 29, 0.16) 0%, rgba(16, 35, 29, 0) 20%, rgba(16, 35, 29, 0) 78%, rgba(16, 35, 29, 0.90) 100%)",
        }}
      />

      <WinterSnowfall />

      <Container className="relative py-20 sm:py-28 lg:py-36">
        <div className="max-w-xl space-y-6 lg:max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-champagne-gold/35 bg-deep-evergreen/80 px-4 py-1.5 font-sans text-[11px] font-semibold tracking-[0.22em] text-champagne-gold uppercase backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Digital Winter Atelier
          </p>

          <h1
            id="hero-heading"
            className="font-serif text-4xl font-medium tracking-tight text-snow-white sm:text-6xl lg:text-[4.25rem] lg:leading-[1.06]"
          >
            Make This Christmas{" "}
            <span className="italic text-champagne-gold">Unforgettable.</span>
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-warm-ivory/90 sm:text-lg sm:leading-8">
            Turn your love, memories, and wishes into magical digital gifts that
            make hearts glow.
          </p>

          <div className="flex flex-col gap-3.5 pt-2 sm:flex-row sm:flex-wrap sm:items-center">
            <StyledLink href="/create" variant="pill-primary" size="lg">
              <span>Create Your Gift</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </StyledLink>
            <StyledLink href="/#experiences" variant="pill" size="lg">
              Explore Magical Experiences
            </StyledLink>
          </div>

          <p className="pt-1 text-xs leading-relaxed text-warm-ivory/75 sm:text-sm">
            Opens instantly via a private link — no app or account needed for
            your loved one.
          </p>
        </div>
      </Container>
    </section>
  );
}

"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { Container } from "@/components/design-system/Container";
import { FESTIVE_EASE } from "@/components/festive";
import { StyledLink } from "@/components/ui/Link";
import { HeroTreeLights } from "./HeroTreeLights";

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

      {/* Precision-aligned twinkling golden lights over the Christmas tree */}
      <HeroTreeLights />

      {/* Mobile & tablet readability veil so hero headline and subtitle stay crisp over the tree */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-midnight-forest/58 md:bg-midnight-forest/42 lg:hidden"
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

      <Container className="relative py-16 sm:py-24 lg:py-32">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: FESTIVE_EASE }}
          className="max-w-xl space-y-6 lg:max-w-2xl"
        >
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.05, ease: FESTIVE_EASE }}
            className="inline-flex items-center gap-2 rounded-full border border-champagne-gold/35 bg-deep-evergreen/80 px-4 py-1.5 font-sans text-[11px] font-semibold tracking-[0.22em] text-champagne-gold uppercase backdrop-blur-sm"
          >
            <Sparkles className="ff-float-gentle h-3.5 w-3.5" aria-hidden="true" />
            New Year 2027 Digital Atelier
          </motion.p>

          <motion.h1
            id="hero-heading"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1, ease: FESTIVE_EASE }}
            className="font-serif text-4xl font-medium tracking-tight text-snow-white sm:text-6xl lg:text-[4.25rem] lg:leading-[1.06]"
          >
            Make New Year 2027{" "}
            <span className="italic text-champagne-gold">Unforgettable.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.16, ease: FESTIVE_EASE }}
            className="max-w-xl text-base leading-relaxed text-warm-ivory/90 sm:text-lg sm:leading-8"
          >
            Turn your gratitude, favorite memories, and boldest wishes into a
            magical New Year keepsake — with Christmas 2026 keepsakes still
            ready whenever you need them.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.22, ease: FESTIVE_EASE }}
            className="flex flex-col gap-3.5 pt-2 sm:flex-row sm:flex-wrap sm:items-center"
          >
            <StyledLink
              href="/create?occasion=new-year&template=new-year-wish-jar"
              variant="pill-primary"
              size="lg"
              className="transition-transform duration-200 hover:-translate-y-0.5"
            >
              <span>Create Your New Year Gift</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </StyledLink>
            <StyledLink
              href="/#experiences"
              variant="pill"
              size="lg"
              className="transition-transform duration-200 hover:-translate-y-0.5"
            >
              Explore Magical Experiences
            </StyledLink>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.3, ease: FESTIVE_EASE }}
            className="pt-1 text-xs leading-relaxed text-warm-ivory/75 sm:text-sm"
          >
            Opens instantly via a private link — no app or account needed for
            your loved one.
          </motion.p>
        </motion.div>
      </Container>
    </section>
  );
}

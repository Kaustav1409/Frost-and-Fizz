import type { Metadata } from "next";
import { BrandWordmark } from "@/components/design-system/BrandWordmark";
import { Container } from "@/components/design-system/Container";
import { PALETTE_SWATCHES } from "@/components/design-system/tokens";
import { FoundationShowcase } from "@/components/layout/FoundationShowcase";
import { Card } from "@/components/ui/Card";

export const metadata: Metadata = {
  title: "Design System",
  description:
    "Official Palette A tokens, editorial typography, and accessible UI components for Frost & Fizz.",
};

export default function DesignSystemPage() {
  return (
    <Container className="py-12 sm:py-16">
      <header className="mb-12 max-w-3xl space-y-4">
        <p className="font-mono text-xs tracking-widest text-champagne-gold uppercase">
          Palette A · Canonical Brand System
        </p>
        <h1 className="font-serif text-4xl font-semibold text-snow-white sm:text-5xl">
          Frost &amp; Fizz Design System
        </h1>
        <p className="text-base leading-relaxed text-warm-ivory/80">
          Every color, typeface, surface, and interactive control below is built
          from the official Palette A tokens and Cormorant / Lato typography
          system.
        </p>
      </header>

      <div className="space-y-12">
        {/* Brand Identity */}
        <Card variant="elevated" className="space-y-6">
          <div className="space-y-1">
            <h2 className="font-serif text-2xl font-semibold text-snow-white">
              Official Wordmark &amp; Tagline
            </h2>
            <p className="text-sm text-warm-ivory/75">
              Text-only editorial serif wordmark with exact Champagne Gold
              tagline directly beneath—no icons, monograms, or placeholder
              graphics.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-6 rounded-xl border border-champagne-gold/20 bg-midnight-forest/80 p-6 sm:grid-cols-2">
            <div className="space-y-2">
              <p className="font-mono text-xs text-warm-ivory/60 uppercase">
                Header Scale (sm)
              </p>
              <BrandWordmark size="sm" href={null} />
            </div>
            <div className="space-y-2">
              <p className="font-mono text-xs text-warm-ivory/60 uppercase">
                Editorial Scale (md)
              </p>
              <BrandWordmark size="md" href={null} />
            </div>
          </div>
        </Card>

        {/* Official Palette A Swatches */}
        <section aria-labelledby="palette-heading" className="space-y-5">
          <div>
            <h2
              id="palette-heading"
              className="font-serif text-3xl font-semibold text-snow-white"
            >
              Official Color Palette (Palette A)
            </h2>
            <p className="mt-1 text-sm text-warm-ivory/75">
              Seven canonical brand colors applied consistently across surfaces,
              typography, accents, and gradients.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PALETTE_SWATCHES.map((swatch) => (
              <Card key={swatch.token} variant="elevated" className="p-4">
                <div
                  className="h-20 w-full rounded-xl border border-champagne-gold/25"
                  style={{ backgroundColor: swatch.hex }}
                  aria-hidden="true"
                />
                <div className="mt-3 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-serif text-xl font-semibold text-snow-white">
                      {swatch.name}
                    </h3>
                    <span className="font-mono text-xs text-champagne-gold">
                      {swatch.hex}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-warm-ivory/75">
                    {swatch.role}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* Typography Specimen */}
        <Card variant="elevated" className="space-y-6">
          <h2 className="font-serif text-2xl font-semibold text-snow-white">
            Typography Scale
          </h2>
          <div className="space-y-5 divide-y divide-champagne-gold/15">
            <div className="pt-2">
              <p className="font-mono text-xs text-champagne-gold uppercase">
                Display · Cormorant Serif
              </p>
              <p className="mt-1 font-serif text-4xl font-medium text-snow-white sm:text-5xl">
                Make This Christmas <span className="italic">Unforgettable.</span>
              </p>
            </div>
            <div className="pt-5">
              <p className="font-mono text-xs text-champagne-gold uppercase">
                Editorial Headline · Cormorant Serif
              </p>
              <p className="mt-1 font-serif text-2xl font-semibold text-warm-ivory sm:text-3xl">
                Turn your love, memories, and wishes into magical digital gifts.
              </p>
            </div>
            <div className="pt-5">
              <p className="font-mono text-xs text-champagne-gold uppercase">
                Interface &amp; Body · Lato Sans-Serif
              </p>
              <p className="mt-1 max-w-2xl text-base leading-relaxed text-warm-ivory/85">
                Recipients open their personalized gift link directly in any
                browser—no app download or account required—experiencing a
                warm, unhurried reveal crafted just for them.
              </p>
            </div>
          </div>
        </Card>

        {/* Interactive Components */}
        <FoundationShowcase />
      </div>
    </Container>
  );
}

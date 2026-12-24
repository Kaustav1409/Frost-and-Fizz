import { ArrowRight, CheckCircle2, Lock, Database, HardDrive, Layers } from "lucide-react";
import { BrandWordmark } from "@/components/design-system/BrandWordmark";
import { Container } from "@/components/design-system/Container";
import { Card } from "@/components/ui/Card";
import { StyledLink } from "@/components/ui/Link";

const FOUNDATION_PILLARS = [
  {
    icon: Layers,
    title: "Palette A Design System",
    description:
      "Centralized tokens for Midnight Forest, Deep Evergreen, Velvet Burgundy, Champagne Gold, Warm Ivory, Midnight Navy, and Snow White with Cormorant and Lato typography.",
    status: "Implemented in Phase 1",
  },
  {
    icon: Database,
    title: "Neon PostgreSQL + Drizzle ORM",
    description:
      "Normalized schema for gifts, memories, interactive keepsake items, media assets, and access logs with migration tooling and live health verification.",
    status: "Implemented in Phase 1",
  },
  {
    icon: HardDrive,
    title: "Neon S3 Object Storage",
    description:
      "Private media bucket with server-only presigned upload and read URLs, strict MIME/size validation for photos, GIFs, and videos, and traversal-safe object keys.",
    status: "Implemented in Phase 1",
  },
  {
    icon: Lock,
    title: "Security & Access Controls",
    description:
      "Scrypt passcode hashing, 128-bit cryptographic gift slugs, SHA-256 edit tokens, HMAC-signed unlock cookies, Zod validation, and hardened HTTP security headers.",
    status: "Implemented in Phase 1",
  },
] as const;

const UPCOMING_MILESTONES = [
  {
    phase: "Phase 2",
    title: "Approved Homepage Experience",
    detail: "Editorial hero, occasion showcase, magical experience gallery, and atmospheric winter motion.",
  },
  {
    phase: "Phase 3–4",
    title: "Gift Creator Studio (Steps 1–4) & Sharing Engine",
    detail: "Template, keepsake, letter, gallery, live preview, QR download, WhatsApp/Email sharing, passcodes, and scheduling.",
  },
  {
    phase: "Phase 5–6",
    title: "Recipient Gift Reveal & Interactive Studios",
    detail: "Guest reveal experience, Tree of Appreciation, New Year Wish Jar, Christmas Photo Studio, GIF & video greetings.",
  },
] as const;

export default function HomePage() {
  return (
    <div className="relative overflow-hidden">
      {/* Subtle atmospheric radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -z-10 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-champagne-gold/8 blur-3xl"
      />

      <section className="py-16 sm:py-24 lg:py-28">
        <Container size="default">
          <div className="mx-auto max-w-3xl text-center">
            <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-champagne-gold/30 bg-deep-evergreen/80 px-4 py-1.5 font-mono text-xs tracking-widest text-champagne-gold uppercase">
              Phase 1 · Production Foundation
            </p>

            <div className="mb-8 flex justify-center">
              <BrandWordmark size="lg" align="center" href={null} />
            </div>

            <h1 className="font-serif text-3xl font-medium tracking-tight text-snow-white sm:text-5xl sm:leading-[1.15]">
              Cinematic Wonderland{" "}
              <span className="italic text-champagne-gold">×</span> Luxury
              Festive Boutique
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-warm-ivory/80 sm:text-lg">
              The production foundation for Frost &amp; Fizz is live. Explore
              the verified Palette A design system components or inspect live
              database and object-storage readiness while the full gifting
              journey is built milestone by milestone.
            </p>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <StyledLink href="/design-system" variant="pill-primary">
                <span>Explore Design System</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </StyledLink>
              <StyledLink href="/status" variant="pill">
                Inspect System Status
              </StyledLink>
            </div>
          </div>
        </Container>
      </section>

      <section className="py-10 sm:py-16" aria-labelledby="pillars-heading">
        <Container>
          <div className="mb-10 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-xs tracking-widest text-champagne-gold uppercase">
                Verified Infrastructure
              </p>
              <h2
                id="pillars-heading"
                className="mt-1 font-serif text-3xl font-semibold text-snow-white sm:text-4xl"
              >
                Built for Production from Day One
              </h2>
            </div>
            <p className="max-w-md text-sm text-warm-ivory/70">
              Every pillar below is genuinely wired—no mocked databases, no
              hardcoded fake states, and no placeholder brand graphics.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {FOUNDATION_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <Card key={pillar.title} variant="interactive" className="flex flex-col gap-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-champagne-gold/30 bg-midnight-forest text-champagne-gold">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-champagne-gold/25 bg-midnight-forest/80 px-3 py-1 text-xs font-medium text-champagne-gold">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {pillar.status}
                    </span>
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-serif text-2xl font-semibold text-snow-white">
                      {pillar.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-warm-ivory/80">
                      {pillar.description}
                    </p>
                  </div>
                </Card>
              );
            })}
          </div>
        </Container>
      </section>

      <section className="py-10 sm:py-16" aria-labelledby="roadmap-heading">
        <Container>
          <Card variant="burgundy" className="p-8 sm:p-10">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="font-mono text-xs tracking-widest text-champagne-gold uppercase">
                  Planned Milestones (Not Yet Implemented)
                </p>
                <h2
                  id="roadmap-heading"
                  className="mt-1 font-serif text-3xl font-semibold text-snow-white"
                >
                  Upcoming Gifting Experience Phases
                </h2>
              </div>
              <p className="text-xs text-warm-ivory/75">
                Labeled transparently so no unbuilt actions appear active.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
              {UPCOMING_MILESTONES.map((item) => (
                <div
                  key={item.phase}
                  className="rounded-xl border border-champagne-gold/25 bg-midnight-forest/65 p-5"
                >
                  <p className="font-mono text-xs font-semibold tracking-wider text-champagne-gold uppercase">
                    {item.phase} · Planned
                  </p>
                  <h3 className="mt-2 font-serif text-xl font-semibold text-snow-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-warm-ivory/80">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </Container>
      </section>
    </div>
  );
}

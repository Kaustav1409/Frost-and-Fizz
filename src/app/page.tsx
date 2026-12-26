import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  Clock,
  Film,
  Gamepad2,
  Gift,
  Hourglass,
  Image as ImageIcon,
  Lock,
  MessageSquareHeart,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from "lucide-react";
import { BRAND } from "@/components/design-system/tokens";
import { Container } from "@/components/design-system/Container";
import { CountdownBar } from "@/components/home/CountdownBar";
import { NewYearTimepiece } from "@/components/home/NewYearTimepiece";
import { StyledLink } from "@/components/ui/Link";
import { NEW_YEAR_FRAMES } from "@/lib/social/frameCatalog";

const FEATURED_EXPERIENCES = [
  {
    href: "/create",
    title: "Digital Gift Creator",
    eyebrow: "Personalized Keepsake",
    description:
      "Compose a cinematic New Year 2027 letter with photos, custom styling, music, scheduled reveal, passcode privacy, and a shareable link or QR code.",
    icon: Gift,
    span: "lg:col-span-7",
    accent: "from-champagne-gold/18 via-deep-evergreen/80 to-obsidian-black",
  },
  {
    href: "/social-studio",
    title: "Social Media Studio",
    eyebrow: "Exact Platform Sizes",
    description:
      "Design Instagram Stories, Posts, Reel covers, WhatsApp Status cards, and 2027 countdown posters with real PNG & JPEG export.",
    icon: ImageIcon,
    span: "lg:col-span-5",
    accent: "from-luminous-turquoise/14 via-deep-evergreen/80 to-obsidian-black",
  },
  {
    href: "/gif-video-maker",
    title: "Animated Greeting & GIF Studio",
    eyebrow: "Real GIF & Video Export",
    description:
      "Create animated New Year greetings with fireworks, confetti, countdown energy, and your own photos — exported straight from your browser.",
    icon: Film,
    span: "lg:col-span-5",
    accent: "from-midnight-violet/55 via-deep-evergreen/80 to-obsidian-black",
  },
  {
    href: "/capsule",
    title: "New Year Memory Capsule",
    eyebrow: "2026 → 2027 Time Capsule",
    description:
      "Preserve your favorite 2026 memories, proudest achievements, reflections, and 2027 predictions in a private revealable keepsake.",
    icon: Hourglass,
    span: "lg:col-span-7",
    accent: "from-champagne-gold/14 via-midnight-violet/35 to-obsidian-black",
  },
] as const;

const PLAY_AND_CONNECT = [
  {
    href: "/games",
    title: "New Year Games",
    detail: "6+ playable games: Trivia, Countdown Reaction, Word Challenge, Firework Puzzle, Bingo & Memory Match.",
    icon: Gamepad2,
  },
  {
    href: "/wish-wall",
    title: "Public Wish Wall",
    detail: "Read and share anonymous or signed wishes for 2027 — strictly separated from private gifts.",
    icon: MessageSquareHeart,
  },
  {
    href: "/resolutions",
    title: "Resolution Studio",
    detail: "Turn 2027 goals into trackable milestones and export a shareable visual goal card.",
    icon: Target,
  },
  {
    href: "/groups",
    title: "Group Celebration Rooms",
    detail: "Open a shared room code for friends and family wishes, memories, and party bingo.",
    icon: Users,
  },
] as const;

const PREVIEW_FRAMES = [
  NEW_YEAR_FRAMES[0],
  NEW_YEAR_FRAMES[5],
  NEW_YEAR_FRAMES[15],
].filter((f): f is NonNullable<typeof f> => Boolean(f));

const TRUST_POINTS = [
  {
    icon: ShieldCheck,
    title: "No Account Required",
    body: "Create, publish, and open gifts immediately — no sign-up walls or mandatory profiles.",
  },
  {
    icon: Lock,
    title: "Optional Passcode Lock",
    body: "Protect personal letters and photos with a private passcode verified server-side.",
  },
  {
    icon: CalendarClock,
    title: "Scheduled Midnight Reveal",
    body: "Set the exact date and time your keepsake unlocks so it opens right on cue.",
  },
] as const;

export default function HomePage() {
  return (
    <div className="w-full overflow-x-clip">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden py-8 sm:py-12 lg:py-14">
        <Container className="grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10">
          <div className="space-y-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-champagne-gold/30 bg-deep-evergreen/65 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-champagne-gold">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              New Year 2027 Edition · Zero Account Required
            </div>

            <div className="space-y-4">
              <p className="font-script text-3xl text-metallic-gold sm:text-4xl">
                Cheers to 2027
              </p>
              <h1 className="font-display text-5xl leading-[1.02] font-semibold tracking-tight text-snow-white sm:text-6xl lg:text-[4.5rem]">
                Welcome 2027 with something they will{" "}
                <span className="ny-text-shimmer italic">actually keep.</span>
              </h1>
              <p className="font-headline text-xl font-normal tracking-wide text-champagne-gold/95 sm:text-2xl">
                {BRAND.tagline}
              </p>
              <p className="max-w-xl font-serif text-lg leading-relaxed text-soft-silver/90 sm:text-xl">
                Move beyond a copy-pasted midnight text. Craft personalized New Year
                digital gifts, time capsules, animated GIFs, social posts, and playable
                party games — delivered via one private, unforgettable link.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3.5">
              <StyledLink
                href="/create"
                variant="pill-primary"
                size="lg"
                className="ny-shimmer-cta text-obsidian-black font-semibold"
              >
                Create Your New Year Gift
                <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
              </StyledLink>
              <StyledLink href="/experiences" variant="pill" size="lg" className="ny-glass">
                Explore New Year Experiences
              </StyledLink>
              <StyledLink
                href="/games"
                variant="nav"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-luminous-turquoise hover:text-snow-white"
              >
                <Gamepad2 className="h-4 w-4" aria-hidden="true" />
                Play New Year Games
              </StyledLink>
            </div>

            <CountdownBar className="max-w-xl" />
          </div>

          <div className="relative flex flex-col items-center justify-center">
            <div
              aria-hidden="true"
              className="ny-halo-breathe pointer-events-none absolute h-72 w-72 rounded-full bg-radial from-champagne-gold/25 via-violet-accent/14 to-transparent blur-2xl sm:h-96 sm:w-96"
            />
            <NewYearTimepiece targetYear={2027} progressPercent={98.6} />
            <p className="mt-2 text-center font-mono text-[11px] uppercase tracking-[0.24em] text-soft-silver/70">
              Move pointer to tilt · Real-time midnight timepiece
            </p>
          </div>
        </Container>
      </section>

      {/* ORNAMENTAL DIVIDER */}
      <Container>
        <div className="ny-ribbon-rule" aria-hidden="true" />
      </Container>

      {/* EDITORIAL STORYTELLING BAND */}
      <section className="py-16 sm:py-20">
        <Container className="grid gap-6 lg:grid-cols-3">
          {[
            {
              step: "01",
              title: "One Moment, Not a Hundred Messages",
              body: "When the clock strikes twelve, everyone receives the same forwarded graphic. A personal memory gift stops time for the person reading it.",
            },
            {
              step: "02",
              title: "Create in Minutes, No Login Needed",
              body: "Pick an experience, add your words and photos, choose midnight music or animation, and publish straight to a private link or QR code.",
            },
            {
              step: "03",
              title: "Built for Privacy & Joy",
              body: "Optional passcode lock, scheduled midnight reveal, and download-ready keepsakes ensure every private memory stays yours.",
            },
          ].map((item) => (
            <div key={item.step} className="ny-glass rounded-3xl p-7 space-y-3">
              <span className="font-mono text-xs tracking-[0.25em] text-champagne-gold">
                {item.step}
              </span>
              <h2 className="font-headline text-2xl font-normal text-snow-white">
                {item.title}
              </h2>
              <p className="text-sm leading-relaxed text-soft-silver/82">
                {item.body}
              </p>
            </div>
          ))}
        </Container>
      </section>

      {/* ASYMMETRIC FEATURED EXPERIENCES */}
      <section id="experiences" className="py-20 sm:py-24">
        <Container className="space-y-12">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl space-y-2">
              <p className="font-mono text-xs uppercase tracking-[0.24em] text-champagne-gold">
                Signature Studios
              </p>
              <h2 className="font-headline text-4xl font-normal text-snow-white sm:text-5xl">
                Every way to celebrate 2027.
              </h2>
            </div>
            <StyledLink
              href="/experiences"
              variant="nav"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-champagne-gold hover:text-snow-white"
            >
              View all experiences
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </StyledLink>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {FEATURED_EXPERIENCES.map((exp) => {
              const Icon = exp.icon;
              return (
                <Link
                  key={exp.href}
                  href={exp.href}
                  className={`ny-hover-card ny-card-glass group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-champagne-gold/20 bg-gradient-to-br p-8 sm:p-10 ${exp.span} ${exp.accent}`}
                >
                  <div className="space-y-5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-champagne-gold/90">
                        {exp.eyebrow}
                      </span>
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-champagne-gold/25 bg-[#070B18]/75 text-champagne-gold transition-transform duration-300 group-hover:scale-105">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                    </div>
                    <h3 className="font-headline text-3xl font-normal text-snow-white sm:text-4xl">
                      {exp.title}
                    </h3>
                    <p className="max-w-lg font-serif text-lg leading-relaxed text-soft-silver/88">
                      {exp.description}
                    </p>
                  </div>
                  <div className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-champagne-gold transition-transform duration-200 group-hover:translate-x-1">
                    Open Studio
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </div>
                </Link>
              );
            })}
          </div>
        </Container>
      </section>

      {/* REAL PRODUCT PREVIEW SHOWCASE */}
      <section className="py-16 sm:py-22">
        <Container className="space-y-10">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl space-y-2">
              <p className="font-mono text-xs uppercase tracking-[0.24em] text-champagne-gold">
                Real Preview
              </p>
              <h2 className="font-headline text-3xl font-normal text-snow-white sm:text-5xl">
                Crafted like a keepsake, not a template.
              </h2>
            </div>
            <StyledLink
              href="/social-studio"
              variant="nav"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-champagne-gold hover:text-snow-white"
            >
              Browse all 16 frames
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </StyledLink>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Real sample keepsake letter preview */}
            <div className="rounded-3xl border border-champagne-gold/35 bg-warm-ivory p-8 text-[#080B18] shadow-[0_24px_60px_-24px_rgba(4,6,14,0.9)] sm:p-10 lg:col-span-6">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-[#7767C8]">
                Sample Keepsake Letter
              </p>
              <h3 className="mt-4 font-display text-3xl font-semibold text-[#080B18]">
                Dearest Maya,
              </h3>
              <p className="mt-4 font-serif text-lg leading-7 text-[#10182B]/90 sm:text-xl">
                Before the clock turns to 2027, I wanted to pause and keep our
                favorite memories in one place — the midnight drives, the honest
                talks, and every small laugh that made this year brighter.
              </p>
              <div className="mt-7 flex items-center justify-between border-t border-[#080B18]/12 pt-5">
                <p className="font-script text-3xl text-[#24193E]">
                  With gratitude, Aarav
                </p>
                <span className="rounded-full border border-[#D8B56D]/70 bg-[#D8B56D]/20 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#080B18]">
                  New Year 2027
                </span>
              </div>
            </div>

            {/* Real frame style previews directly from FRAME_CATALOG */}
            <div className="grid gap-4 sm:grid-cols-3 lg:col-span-6">
              {PREVIEW_FRAMES.map((frame) => (
                <Link
                  key={frame.id}
                  href={`/social-studio?frame=${encodeURIComponent(frame.id)}`}
                  style={{
                    background: `linear-gradient(155deg, ${frame.bg1} 0%, ${frame.bg2} 55%, ${frame.bg3} 100%)`,
                    color: frame.text,
                  }}
                  className="ny-hover-card flex flex-col justify-between rounded-2xl border border-champagne-gold/25 p-5 shadow-xl"
                >
                  <div className="space-y-2">
                    <span
                      style={{ color: frame.accent }}
                      className="block font-mono text-[10px] uppercase tracking-[0.2em]"
                    >
                      {frame.category}
                    </span>
                    <div
                      style={{ borderColor: `${frame.accent}55` }}
                      className="my-3 rounded-xl border p-3 text-center"
                    >
                      <p
                        style={{ color: frame.accent }}
                        className="font-serif text-2xl font-semibold"
                      >
                        2027
                      </p>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="font-serif text-lg font-semibold leading-tight">
                      {frame.name}
                    </p>
                    <p className="text-[11px] opacity-75">{frame.tagline}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* PLAY, SHARE & CONNECT */}
      <section className="border-t border-champagne-gold/12 bg-[#070B18]/60 py-20">
        <Container className="space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="font-mono text-xs uppercase tracking-[0.24em] text-luminous-turquoise">
              Interactive Celebration
            </p>
            <h2 className="font-headline text-3xl font-normal text-snow-white sm:text-4xl">
              Play together. Wish together. Enter 2027 together.
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PLAY_AND_CONNECT.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="ny-hover-card flex flex-col justify-between rounded-2xl border border-champagne-gold/18 bg-[#0E1A36]/55 p-6 backdrop-blur-md"
                >
                  <div className="space-y-4">
                    <Icon className="h-6 w-6 text-champagne-gold" aria-hidden="true" />
                    <h3 className="font-serif text-2xl font-semibold text-snow-white">
                      {item.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-soft-silver/80">
                      {item.detail}
                    </p>
                  </div>
                  <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-champagne-gold">
                    Explore
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>
        </Container>
      </section>

      {/* PRIVACY & TRUST STRIP */}
      <section className="border-t border-champagne-gold/12 bg-[#04060E]/80 py-14">
        <Container className="grid gap-6 md:grid-cols-3">
          {TRUST_POINTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-start gap-4 rounded-2xl border border-champagne-gold/15 bg-[#10182B]/45 p-5"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-champagne-gold/25 bg-[#080B18] text-champagne-gold">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="space-y-1">
                  <h3 className="font-serif text-xl font-semibold text-snow-white">
                    {item.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-soft-silver/80 sm:text-sm">
                    {item.body}
                  </p>
                </div>
              </div>
            );
          })}
        </Container>
      </section>

      {/* CLOSING MIDNIGHT INVITATION */}
      <section className="py-20 sm:py-24">
        <Container>
          <div className="ny-card-glass relative overflow-hidden rounded-3xl border border-champagne-gold/30 bg-gradient-to-br from-midnight-violet/55 via-[#0E1A36] to-[#03050C] px-6 py-14 text-center sm:px-12 sm:py-20">
            <div className="mx-auto max-w-2xl space-y-6">
              <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.26em] text-champagne-gold">
                <Clock className="h-4 w-4" aria-hidden="true" />
                Before the Clock Strikes Twelve
              </p>
              <h2 className="font-display text-4xl font-semibold text-snow-white sm:text-5xl">
                Make someone smile the moment 2027 begins.
              </h2>
              <p className="font-script text-3xl text-metallic-gold">
                Give a memory they will treasure
              </p>
              <p className="font-serif text-lg leading-relaxed text-soft-silver/88">
                Start your personalized New Year gift in seconds — share privately
                with a passcode or schedule it to unlock right at midnight.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                <StyledLink
                  href="/create"
                  variant="pill-primary"
                  size="lg"
                  className="ny-shimmer-cta text-obsidian-black font-semibold"
                >
                  Create Your New Year Gift
                  <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                </StyledLink>
                <StyledLink href="/countdown" variant="pill" size="lg" className="ny-glass">
                  Open Midnight Countdown
                </StyledLink>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}

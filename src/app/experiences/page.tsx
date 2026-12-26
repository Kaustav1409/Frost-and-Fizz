import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Film,
  Gamepad2,
  Gift,
  Hourglass,
  Image as ImageIcon,
  MessageSquareHeart,
  Sparkles,
  Target,
  Users,
} from "lucide-react";
import { Container } from "@/components/design-system/Container";

const EXPERIENCES = [
  {
    href: "/create",
    title: "Digital Gift Creator",
    category: "Gifting",
    description:
      "Create a personalized multi-stage New Year 2027 letter with photos, wishes, custom audio, passcode lock, scheduled reveal, and QR code.",
    icon: Gift,
  },
  {
    href: "/social-studio",
    title: "Social Media Studio",
    category: "Design",
    description:
      "Craft Instagram Stories, Posts, Reel covers, WhatsApp Status cards, and 2027 countdown posters with exact-pixel PNG/JPEG export.",
    icon: ImageIcon,
  },
  {
    href: "/gif-video-maker",
    title: "Animated Greeting & GIF Studio",
    category: "Animation",
    description:
      "Build animated New Year greetings with fireworks, confetti, countdown energy, and custom photos — exported directly as GIF or video.",
    icon: Film,
  },
  {
    href: "/games",
    title: "New Year Games Hub",
    category: "Play",
    description:
      "Play Trivia, Countdown Reaction Challenge, Word Challenge, Firework Puzzle, New Year Bingo, and Memory Match right in your browser.",
    icon: Gamepad2,
  },
  {
    href: "/capsule",
    title: "New Year Memory Capsule",
    category: "Memories",
    description:
      "Seal your 2026 reflections, achievements, highlights, and 2027 predictions into a shareable time capsule.",
    icon: Hourglass,
  },
  {
    href: "/wish-wall",
    title: "New Year Wish Wall",
    category: "Community",
    description:
      "Explore or share wishes for 2027 — signed or anonymous — with moderation and report actions.",
    icon: MessageSquareHeart,
  },
  {
    href: "/resolutions",
    title: "Resolution & Goal Creator",
    category: "Intentions",
    description:
      "Organize 2027 goals across Learning, Career, Fitness, Creativity, Relationships, and Travel, then export a visual goal card.",
    icon: Target,
  },
  {
    href: "/groups",
    title: "Group Celebration Rooms",
    category: "Together",
    description:
      "Create a shared session code where friends and family can add wishes, 2026 memories, and celebrate together.",
    icon: Users,
  },
  {
    href: "/countdown",
    title: "Countdown & Midnight Celebration",
    category: "Live",
    description:
      "Full-screen timezone-aware countdown to 2027 with fireworks burst, celestial timepiece, and user-controlled chimes.",
    icon: Clock,
  },
] as const;

export default function ExperiencesPage() {
  return (
    <div className="py-14 sm:py-20">
      <Container className="space-y-12">
        <div className="max-w-2xl space-y-4">
          <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.24em] text-champagne-gold">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            New Year 2027 Explorer
          </p>
          <h1 className="font-serif text-4xl font-semibold text-snow-white sm:text-5xl">
            Every New Year experience, in one place.
          </h1>
          <p className="text-base leading-relaxed text-soft-silver/85">
            From private keepsake gifts to real GIF exports, social media designs,
            playable party games, and midnight countdown celebrations.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {EXPERIENCES.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="ny-hover-card ny-card-glass group flex flex-col justify-between rounded-2xl border border-champagne-gold/20 bg-[#0E1A36]/60 p-6 backdrop-blur-md"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-luminous-turquoise">
                      {item.category}
                    </span>
                    <Icon className="h-5 w-5 text-champagne-gold" aria-hidden="true" />
                  </div>
                  <h2 className="font-serif text-2xl font-semibold text-snow-white">
                    {item.title}
                  </h2>
                  <p className="text-sm leading-relaxed text-soft-silver/80">
                    {item.description}
                  </p>
                </div>
                <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-champagne-gold transition-transform group-hover:translate-x-1">
                  Launch
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Link>
            );
          })}
        </div>
      </Container>
    </div>
  );
}

import { Gamepad2 } from "lucide-react";
import { Container } from "@/components/design-system/Container";
import { NewYearGamesArcade } from "@/components/games/NewYearGamesArcade";

export default function GamesPage() {
  return (
    <div className="py-12 sm:py-16">
      <Container className="space-y-8">
        <div className="max-w-2xl space-y-3">
          <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.24em] text-luminous-turquoise">
            <Gamepad2 className="h-4 w-4" aria-hidden="true" />
            New Year 2027 Games Arcade
          </p>
          <h1 className="font-display text-4xl font-semibold text-snow-white sm:text-5xl">
            Play while waiting for midnight.
          </h1>
          <p className="font-serif text-lg leading-relaxed text-soft-silver/88 sm:text-xl">
            Six real, mobile-friendly New Year games — trivia, reaction timing,
            word scrambles, firework puzzles, memory match, and party bingo.
          </p>
        </div>

        <NewYearGamesArcade />
      </Container>
    </div>
  );
}

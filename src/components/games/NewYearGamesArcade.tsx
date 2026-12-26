"use client";

import { useEffect, useRef, useState } from "react";
import {
  Check,
  Clock,
  Copy,
  Gamepad2,
  Grid3X3,
  RotateCcw,
  Share2,
  Sparkles,
  Trophy,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils/cn";

type GameId =
  | "trivia"
  | "reaction"
  | "word"
  | "puzzle"
  | "memory"
  | "bingo";

const GAMES: ReadonlyArray<{
  id: GameId;
  title: string;
  subtitle: string;
  tag: string;
}> = [
  { id: "trivia", title: "New Year Trivia", subtitle: "Test your global midnight traditions IQ", tag: "10 Questions" },
  { id: "reaction", title: "Midnight Reaction", subtitle: "Tap the instant the clock strikes 12:00", tag: "Reflex Game" },
  { id: "word", title: "2027 Word Scramble", subtitle: "Unscramble iconic New Year words fast", tag: "Word Puzzle" },
  { id: "puzzle", title: "Firework Grid", subtitle: "Ignite every star on the 3×3 midnight sky", tag: "Logic Puzzle" },
  { id: "memory", title: "Memory Match", subtitle: "Pair celestial symbols in fewest moves", tag: "Memory" },
  { id: "bingo", title: "New Year Bingo", subtitle: "Check off your 2026→2027 moments live", tag: "Party Card" },
];

const TRIVIA_QUESTIONS = [
  { q: "In Spain, how many grapes are traditionally eaten at midnight for good luck?", options: ["7", "10", "12", "24"], a: 2 },
  { q: "Which country is among the very first major populated regions to welcome the New Year?", options: ["Kiribati (Line Islands)", "Japan", "Australia", "Portugal"], a: 0 },
  { q: "Which Scottish song is famously sung right after midnight on New Year's Eve?", options: ["Danny Boy", "Auld Lang Syne", "Loch Lomond", "Scarborough Fair"], a: 1 },
  { q: "In Times Square, what year did the very first New Year's Eve Ball Drop happen?", options: ["1899", "1907", "1925", "1945"], a: 1 },
  { q: "What color is traditionally worn in Brazil on New Year's Eve for peace?", options: ["Gold", "Red", "White", "Emerald"], a: 2 },
  { q: "In Japan, how many times do temple bells ring on New Year's Eve (Joya no Kane)?", options: ["12", "50", "108", "365"], a: 2 },
  { q: "Which ancient Roman god inspired the name of January?", options: ["Jupiter", "Janus", "Mars", "Apollo"], a: 1 },
  { q: "In Denmark, smashing old plates against a friend's doorstep brings what?", options: ["Silence", "Good luck & friendship", "Snow", "Travel"], a: 1 },
];

const SCRAMBLE_WORDS = [
  { word: "MIDNIGHT", hint: "The exact hour a new year begins" },
  { word: "COUNTDOWN", hint: "10, 9, 8, 7..." },
  { word: "FIREWORKS", hint: "Colorful bursts lighting the sky" },
  { word: "CELEBRATE", hint: "What friends do together on Dec 31" },
  { word: "GRATITUDE", hint: "Looking back on 2026 with thanks" },
  { word: "PROMISE", hint: "A vow carried into 2027" },
];

const MEMORY_SYMBOLS = ["✦", "◆", "☾", "★", "◈", "✧"];

const BINGO_ITEMS = [
  "Sent a voice note",
  "Wrote 2027 goals",
  "Watched fireworks",
  "Took a selfie",
  "Made a wish",
  "Thanked a friend",
  "Shared a photo",
  "Played a game",
  "Counted down live",
  "Drank sparkling toast",
  "Saved a memory",
  "Smiled at midnight",
  "FREE 2027 ★",
  "Called family",
  "Wore gold or sparkle",
  "Heard live music",
  "Predicted 2027",
  "Cleared old photos",
  "Set a morning alarm",
  "Wrote a letter",
  "Learned something new",
  "Shared a laugh",
  "Kept a promise",
  "Tried a new recipe",
  "Stayed up past 12",
];

function ShareResultBar({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };
  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-champagne-gold/30 bg-[#070B18]/80 px-4 py-1.5 text-xs font-medium text-champagne-gold hover:border-champagne-gold"
    >
      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? "Score Copied!" : "Share Result"}
    </button>
  );
}

function TriviaGame() {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const done = idx >= TRIVIA_QUESTIONS.length;
  const current = TRIVIA_QUESTIONS[idx];

  const choose = (optIdx: number) => {
    if (selected !== null || !current) return;
    setSelected(optIdx);
    if (optIdx === current.a) setScore((s) => s + 1);
  };

  const next = () => {
    setSelected(null);
    setIdx((i) => i + 1);
  };

  const reset = () => {
    setIdx(0);
    setScore(0);
    setSelected(null);
  };

  if (done) {
    return (
      <div className="space-y-5 text-center py-6">
        <Trophy className="mx-auto h-10 w-10 text-champagne-gold" aria-hidden="true" />
        <h3 className="font-serif text-3xl font-semibold text-snow-white">
          You scored {score} / {TRIVIA_QUESTIONS.length}!
        </h3>
        <p className="text-sm text-soft-silver/80">
          {score >= 7
            ? "Certified New Year Midnight Historian."
            : score >= 4
              ? "Solid celebration instincts!"
              : "Ready for a fresh round before midnight?"}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button type="button" onClick={reset} className="gap-2">
            <RotateCcw className="h-4 w-4" /> Play Again
          </Button>
          <ShareResultBar text={`I scored ${score}/${TRIVIA_QUESTIONS.length} in New Year 2027 Trivia on The New Year Gift!`} />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between text-xs font-mono text-soft-silver/75">
        <span>QUESTION {idx + 1} / {TRIVIA_QUESTIONS.length}</span>
        <span className="text-champagne-gold">SCORE: {score}</span>
      </div>
      <h3 className="font-serif text-2xl font-semibold text-snow-white">
        {current?.q}
      </h3>
      <div className="grid gap-3 sm:grid-cols-2">
        {current?.options.map((opt, optIdx) => {
          const isPicked = selected === optIdx;
          const isCorrect = optIdx === current.a;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => choose(optIdx)}
              className={cn(
                "cursor-pointer rounded-xl border px-4 py-3 text-left text-sm transition",
                selected === null && "border-champagne-gold/25 bg-[#070B18]/75 text-warm-ivory hover:border-champagne-gold",
                selected !== null && isCorrect && "border-luminous-turquoise bg-luminous-turquoise/15 text-snow-white",
                selected !== null && isPicked && !isCorrect && "border-rose-400/70 bg-rose-500/15 text-rose-100",
                selected !== null && !isPicked && !isCorrect && "border-white/10 bg-[#070B18]/40 text-soft-silver/50",
              )}
            >
              {opt}
            </button>
          );
        })}
      </div>
      {selected !== null && (
        <div className="flex justify-end">
          <Button type="button" onClick={next}>
            {idx + 1 === TRIVIA_QUESTIONS.length ? "See Results" : "Next Question"}
          </Button>
        </div>
      )}
    </div>
  );
}

function ReactionGame() {
  const [phase, setPhase] = useState<"idle" | "waiting" | "flash" | "done" | "early">("idle");
  const [reactionMs, setReactionMs] = useState<number | null>(null);
  const [bestMs, setBestMs] = useState<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const start = () => {
    setPhase("waiting");
    setReactionMs(null);
    const delay = 1400 + Math.random() * 2600;
    timerRef.current = window.setTimeout(() => {
      startRef.current = performance.now();
      setPhase("flash");
    }, delay);
  };

  const tap = () => {
    if (phase === "waiting") {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      setPhase("early");
      return;
    }
    if (phase === "flash") {
      const ms = Math.round(performance.now() - startRef.current);
      setReactionMs(ms);
      setBestMs((prev) => (prev === null ? ms : Math.min(prev, ms)));
      setPhase("done");
    }
  };

  return (
    <div className="space-y-5 text-center">
      <p className="text-xs text-soft-silver/75">
        Fun reaction challenge only — this never modifies the real midnight countdown.
      </p>
      <button
        type="button"
        onClick={phase === "waiting" || phase === "flash" ? tap : start}
        className={cn(
          "flex h-52 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border transition-all",
          phase === "idle" && "border-champagne-gold/30 bg-[#070B18]/80 text-snow-white hover:border-champagne-gold",
          phase === "waiting" && "border-midnight-violet bg-midnight-violet/45 text-champagne-gold",
          phase === "flash" && "border-luminous-turquoise bg-luminous-turquoise/25 text-snow-white shadow-[0_0_48px_rgba(74,216,210,0.45)]",
          phase === "early" && "border-rose-400/50 bg-rose-950/50 text-rose-100",
          phase === "done" && "border-champagne-gold/45 bg-[#0E1A36] text-snow-white",
        )}
      >
        <Zap className="h-8 w-8 text-champagne-gold" aria-hidden="true" />
        <span className="font-serif text-3xl font-semibold">
          {phase === "idle" && "Tap to Start"}
          {phase === "waiting" && "Wait for 12:00:00 AM..."}
          {phase === "flash" && "MIDNIGHT! TAP NOW!"}
          {phase === "early" && "Too Early! Tap to Retry"}
          {phase === "done" && `${reactionMs} ms`}
        </span>
        {phase === "done" && (
          <span className="text-xs text-soft-silver/80">Tap to try again</span>
        )}
      </button>
      <div className="flex flex-wrap items-center justify-center gap-4 text-xs">
        {bestMs !== null && (
          <span className="font-mono text-champagne-gold">BEST: {bestMs} ms</span>
        )}
        {bestMs !== null && (
          <ShareResultBar text={`My Midnight Reaction time is ${bestMs}ms on The New Year Gift!`} />
        )}
      </div>
    </div>
  );
}

function WordScrambleGame() {
  const [idx, setIdx] = useState(0);
  const [guess, setGuess] = useState("");
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);

  const item = SCRAMBLE_WORDS[idx % SCRAMBLE_WORDS.length]!;
  const scrambled = item.word
    .split("")
    .reverse()
    .map((ch, i, arr) => (i % 2 === 0 && arr[i + 1] ? arr[i + 1] : i % 2 === 1 ? arr[i - 1] : ch))
    .join("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (guess.trim().toUpperCase() === item.word) {
      setScore((s) => s + 1);
      setFeedback("Spot on!");
      setGuess("");
      window.setTimeout(() => {
        setFeedback(null);
        setIdx((i) => i + 1);
      }, 650);
    } else {
      setFeedback("Not quite — try again!");
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5 text-center">
      <div className="flex items-center justify-between font-mono text-xs text-soft-silver/75">
        <span>WORD {idx + 1}</span>
        <span className="text-champagne-gold">SOLVED: {score}</span>
      </div>
      <div className="rounded-2xl border border-champagne-gold/25 bg-[#070B18]/85 px-4 py-7">
        <p className="font-mono text-3xl font-semibold tracking-[0.28em] text-snow-white sm:text-4xl">
          {scrambled}
        </p>
        <p className="mt-2 text-xs text-soft-silver/75">Hint: {item.hint}</p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          value={guess}
          onChange={(e) => setGuess(e.target.value)}
          placeholder="Type the unscrambled word..."
          className="flex-1 rounded-full border border-champagne-gold/30 bg-[#070B18] px-4 py-2.5 text-sm uppercase tracking-wider text-snow-white focus:border-champagne-gold focus:outline-none"
        />
        <Button type="submit">Check</Button>
      </div>
      {feedback && (
        <p className="text-sm font-medium text-luminous-turquoise">{feedback}</p>
      )}
    </form>
  );
}

function FireworkPuzzleGame() {
  const initial = [true, false, true, false, true, false, true, false, true];
  const [grid, setGrid] = useState<boolean[]>(initial);
  const [moves, setMoves] = useState(0);

  const toggle = (idx: number) => {
    setMoves((m) => m + 1);
    const r = Math.floor(idx / 3);
    const c = idx % 3;
    setGrid((prev) =>
      prev.map((val, i) => {
        const ir = Math.floor(i / 3);
        const ic = i % 3;
        const adjacent = Math.abs(ir - r) + Math.abs(ic - c) <= 1;
        return adjacent ? !val : val;
      }),
    );
  };

  const won = grid.every(Boolean);

  return (
    <div className="space-y-5 text-center">
      <div className="flex items-center justify-between font-mono text-xs text-soft-silver/75">
        <span>GOAL: LIGHT ALL 9 STARS</span>
        <span className="text-champagne-gold">MOVES: {moves}</span>
      </div>
      <div className="mx-auto grid max-w-[260px] grid-cols-3 gap-3">
        {grid.map((lit, i) => (
          <button
            key={i}
            type="button"
            onClick={() => toggle(i)}
            aria-label={`Star tile ${i + 1}, ${lit ? "lit" : "dark"}`}
            className={cn(
              "flex aspect-square cursor-pointer items-center justify-center rounded-2xl border text-2xl transition-all",
              lit
                ? "border-champagne-gold bg-champagne-gold/25 text-champagne-gold shadow-[0_0_24px_rgba(229,197,131,0.35)]"
                : "border-white/15 bg-[#070B18]/80 text-soft-silver/30 hover:border-champagne-gold/40",
            )}
          >
            {lit ? "✦" : "·"}
          </button>
        ))}
      </div>
      {won ? (
        <div className="space-y-3">
          <p className="font-serif text-2xl font-semibold text-luminous-turquoise">
            Sky Illuminated in {moves} moves!
          </p>
          <Button type="button" onClick={() => { setGrid(initial); setMoves(0); }}>
            Play Again
          </Button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => { setGrid(initial); setMoves(0); }}
          className="cursor-pointer text-xs text-soft-silver/75 underline hover:text-champagne-gold"
        >
          Reset Grid
        </button>
      )}
    </div>
  );
}

function MemoryMatchGame() {
  const buildDeck = () => {
    const pairs = [...MEMORY_SYMBOLS, ...MEMORY_SYMBOLS];
    for (let i = pairs.length - 1; i > 0; i -= 1) {
      const j = (i * 7 + 3) % (i + 1);
      [pairs[i], pairs[j]] = [pairs[j]!, pairs[i]!];
    }
    return pairs;
  };

  const [deck, setDeck] = useState<string[]>(() => buildDeck());
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);

  const flip = (idx: number) => {
    if (flipped.length === 2 || flipped.includes(idx) || matched.includes(idx)) return;
    const next = [...flipped, idx];
    setFlipped(next);
    if (next.length === 2) {
      setMoves((m) => m + 1);
      if (deck[next[0]!] === deck[next[1]!]) {
        setMatched((prev) => [...prev, next[0]!, next[1]!]);
        setFlipped([]);
      } else {
        window.setTimeout(() => setFlipped([]), 650);
      }
    }
  };

  const won = matched.length === deck.length;

  return (
    <div className="space-y-5 text-center">
      <div className="flex items-center justify-between font-mono text-xs text-soft-silver/75">
        <span>PAIRS: {matched.length / 2} / {MEMORY_SYMBOLS.length}</span>
        <span className="text-champagne-gold">MOVES: {moves}</span>
      </div>
      <div className="mx-auto grid max-w-sm grid-cols-4 gap-3">
        {deck.map((sym, i) => {
          const open = flipped.includes(i) || matched.includes(i);
          return (
            <button
              key={i}
              type="button"
              onClick={() => flip(i)}
              className={cn(
                "flex aspect-square cursor-pointer items-center justify-center rounded-xl border text-2xl transition-all",
                open
                  ? "border-champagne-gold bg-[#0E1A36] text-champagne-gold"
                  : "border-champagne-gold/20 bg-[#070B18]/85 text-soft-silver/30 hover:border-champagne-gold/50",
              )}
            >
              {open ? sym : "?"}
            </button>
          );
        })}
      </div>
      {won && (
        <div className="space-y-3">
          <p className="font-serif text-2xl font-semibold text-luminous-turquoise">
            All Matched in {moves} moves!
          </p>
          <Button type="button" onClick={() => { setDeck(buildDeck()); setFlipped([]); setMatched([]); setMoves(0); }}>
            Shuffle &amp; Replay
          </Button>
        </div>
      )}
    </div>
  );
}

function BingoGame() {
  const [checked, setChecked] = useState<Set<number>>(() => new Set([12]));

  const toggle = (idx: number) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const hasBingo = (() => {
    for (let r = 0; r < 5; r += 1) {
      if ([0, 1, 2, 3, 4].every((c) => checked.has(r * 5 + c))) return true;
      if ([0, 1, 2, 3, 4].every((c) => checked.has(c * 5 + r))) return true;
    }
    if ([0, 6, 12, 18, 24].every((i) => checked.has(i))) return true;
    if ([4, 8, 12, 16, 20].every((i) => checked.has(i))) return true;
    return false;
  })();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs font-mono">
        <span className="text-soft-silver/75">CHECKED: {checked.size} / 25</span>
        {hasBingo && (
          <span className="font-semibold text-luminous-turquoise">★ BINGO! 2027 READY!</span>
        )}
      </div>
      <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
        {BINGO_ITEMS.map((item, idx) => {
          const active = checked.has(idx);
          return (
            <button
              key={item}
              type="button"
              onClick={() => toggle(idx)}
              className={cn(
                "flex min-h-[58px] cursor-pointer items-center justify-center rounded-lg border p-1.5 text-center text-[10px] leading-tight transition sm:text-xs",
                active
                  ? "border-champagne-gold bg-champagne-gold/20 font-semibold text-snow-white"
                  : "border-champagne-gold/15 bg-[#070B18]/75 text-soft-silver/75 hover:border-champagne-gold/45",
              )}
            >
              {item}
            </button>
          );
        })}
      </div>
      <div className="flex justify-between pt-1">
        <button
          type="button"
          onClick={() => setChecked(new Set([12]))}
          className="cursor-pointer text-xs text-soft-silver/70 underline hover:text-champagne-gold"
        >
          Clear Card
        </button>
        <ShareResultBar text={`I checked ${checked.size}/25 tiles on my New Year 2027 Bingo card!`} />
      </div>
    </div>
  );
}

export function NewYearGamesArcade() {
  const [active, setActive] = useState<GameId>("trivia");

  return (
    <div className="grid gap-6 lg:grid-cols-[0.42fr_0.58fr] lg:items-start">
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
        {GAMES.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => setActive(g.id)}
            className={cn(
              "ny-hover-card flex cursor-pointer items-start justify-between rounded-2xl border p-4 text-left transition",
              active === g.id
                ? "border-champagne-gold bg-champagne-gold/12 text-snow-white"
                : "border-champagne-gold/18 bg-[#0E1A36]/55 text-soft-silver/85",
            )}
          >
            <div>
              <div className="font-serif text-xl font-semibold text-snow-white">
                {g.title}
              </div>
              <p className="mt-0.5 text-xs text-soft-silver/75">{g.subtitle}</p>
            </div>
            <span className="shrink-0 rounded-full border border-champagne-gold/25 px-2.5 py-0.5 font-mono text-[10px] text-champagne-gold">
              {g.tag}
            </span>
          </button>
        ))}
      </div>

      <div className="ny-card-glass rounded-3xl border border-champagne-gold/25 bg-[#0E1A36]/65 p-6 backdrop-blur-xl sm:p-8">
        <div className="mb-5 flex items-center gap-2 border-b border-champagne-gold/15 pb-3 font-mono text-xs uppercase tracking-[0.2em] text-champagne-gold">
          {active === "bingo" ? (
            <Grid3X3 className="h-4 w-4" aria-hidden="true" />
          ) : active === "reaction" ? (
            <Clock className="h-4 w-4" aria-hidden="true" />
          ) : active === "puzzle" ? (
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          ) : active === "trivia" ? (
            <Gamepad2 className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Share2 className="h-4 w-4" aria-hidden="true" />
          )}
          {GAMES.find((g) => g.id === active)?.title}
        </div>

        {active === "trivia" && <TriviaGame />}
        {active === "reaction" && <ReactionGame />}
        {active === "word" && <WordScrambleGame />}
        {active === "puzzle" && <FireworkPuzzleGame />}
        {active === "memory" && <MemoryMatchGame />}
        {active === "bingo" && <BingoGame />}
      </div>
    </div>
  );
}

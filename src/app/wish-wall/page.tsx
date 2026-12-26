"use client";

import { useCallback, useEffect, useState } from "react";
import { Flag, Heart, Loader2, MessageSquareHeart, Send } from "lucide-react";
import { Container } from "@/components/design-system/Container";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";

interface WishEntry {
  id: string;
  category: string;
  displayName: string;
  isAnonymous: boolean;
  message: string;
  likesCount: number;
  createdAt: string;
}

const CATEGORIES = ["2027", "World", "Friends", "Self", "Gratitude"] as const;

export default function WishWallPage() {
  const [entries, setEntries] = useState<WishEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>("All");
  const [category, setCategory] = useState<string>("2027");
  const [author, setAuthor] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [message, setMessage] = useState("");

  const loadWishes = useCallback(async (selectedFilter: string) => {
    setLoading(true);
    setError(null);
    try {
      const qs =
        selectedFilter && selectedFilter !== "All"
          ? `?category=${encodeURIComponent(selectedFilter)}`
          : "";
      const res = await fetch(`/api/wish-wall${qs}`, { cache: "no-store" });
      const data = (await res.json()) as { entries?: WishEntry[]; error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? "Unable to load wishes.");
      }
      setEntries(data.entries ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load wishes.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadWishes(filter);
  }, [filter, loadWishes]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (!trimmed) return;
    setSubmitting(true);
    setError(null);
    setStatusMessage(null);
    try {
      const res = await fetch("/api/wish-wall", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          displayName: anonymous ? "" : author.trim(),
          isAnonymous: anonymous,
          message: trimmed,
        }),
      });
      const data = (await res.json()) as { entry?: WishEntry; error?: string };
      if (!res.ok || !data.entry) {
        throw new Error(data.error ?? "Unable to post your wish.");
      }
      setMessage("");
      setStatusMessage("Your 2027 wish has been saved to the wall.");
      if (filter === "All" || filter === category) {
        setEntries((prev) => [data.entry!, ...prev]);
      } else {
        setFilter("All");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to post your wish.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAction = async (id: string, action: "like" | "report") => {
    setError(null);
    try {
      const res = await fetch(`/api/wish-wall/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = (await res.json()) as {
        entry?: { id: string; likesCount?: number; status?: string };
        error?: string;
      };
      if (!res.ok || !data.entry) {
        throw new Error(data.error ?? "Unable to update wish.");
      }
      if (action === "like" && typeof data.entry.likesCount === "number") {
        setEntries((prev) =>
          prev.map((w) =>
            w.id === id ? { ...w, likesCount: data.entry!.likesCount! } : w,
          ),
        );
      } else if (action === "report") {
        setStatusMessage("Thank you — this wish has been reported for review.");
        if (data.entry.status === "flagged") {
          setEntries((prev) => prev.filter((w) => w.id !== id));
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action failed.");
    }
  };

  return (
    <div className="py-12 sm:py-16">
      <Container className="space-y-8">
        <div className="max-w-2xl space-y-3">
          <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.24em] text-champagne-gold">
            <MessageSquareHeart className="h-4 w-4" aria-hidden="true" />
            Community New Year Wish Wall
          </p>
          <h1 className="font-serif text-4xl font-semibold text-snow-white sm:text-5xl">
            Leave a wish for 2027.
          </h1>
          <p className="text-base leading-relaxed text-soft-silver/85">
            Public wishes are persisted live and kept strictly separate from
            private gifts and memory capsules. Post anonymously or sign your name.
          </p>
        </div>

        <form
          onSubmit={(e) => void submit(e)}
          className="ny-card-glass space-y-4 rounded-3xl border border-champagne-gold/25 bg-[#0E1A36]/65 p-6 backdrop-blur-xl"
        >
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={`cursor-pointer rounded-full border px-3.5 py-1 text-xs font-medium ${
                  category === c
                    ? "border-champagne-gold bg-champagne-gold/20 text-snow-white"
                    : "border-champagne-gold/20 text-soft-silver/80"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={2}
            maxLength={280}
            placeholder="Write a kind wish, hope, or promise for 2027..."
            required
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              {!anonymous && (
                <Input
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Your name (optional)"
                  className="w-48"
                />
              )}
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-soft-silver/85">
                <input
                  type="checkbox"
                  checked={anonymous}
                  onChange={(e) => setAnonymous(e.target.checked)}
                  className="accent-[#E5C583]"
                />
                Post anonymously
              </label>
            </div>
            <Button type="submit" disabled={submitting} className="gap-2">
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Send className="h-4 w-4" aria-hidden="true" />
              )}
              {submitting ? "Posting..." : "Post Wish"}
            </Button>
          </div>
          {error && (
            <p role="alert" className="text-xs text-rose-300">
              {error}
            </p>
          )}
          {statusMessage && (
            <p role="status" className="text-xs text-luminous-turquoise">
              {statusMessage}
            </p>
          )}
        </form>

        <div className="flex flex-wrap gap-2">
          {["All", ...CATEGORIES].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setFilter(c)}
              className={`cursor-pointer rounded-full border px-3.5 py-1 text-xs ${
                filter === c
                  ? "border-luminous-turquoise bg-luminous-turquoise/15 text-luminous-turquoise"
                  : "border-champagne-gold/20 text-soft-silver/75"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-sm text-soft-silver/75">
            <Loader2 className="h-4 w-4 animate-spin text-champagne-gold" />
            Loading community wishes...
          </div>
        ) : entries.length === 0 ? (
          <div className="rounded-2xl border border-champagne-gold/18 bg-[#070B18]/70 px-6 py-12 text-center text-sm text-soft-silver/75">
            No wishes in this category yet. Be the first to leave one for 2027.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {entries.map((wish) => (
              <article
                key={wish.id}
                className="ny-card-glass flex flex-col justify-between rounded-2xl border border-champagne-gold/20 bg-[#070B18]/80 p-5"
              >
                <div className="space-y-3">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-champagne-gold">
                    {wish.category}
                  </span>
                  <p className="font-serif text-xl leading-snug text-snow-white">
                    “{wish.message}”
                  </p>
                </div>
                <div className="mt-5 flex items-center justify-between text-xs text-soft-silver/75">
                  <span>— {wish.displayName}</span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => void handleAction(wish.id, "like")}
                      className="inline-flex cursor-pointer items-center gap-1 hover:text-champagne-gold"
                    >
                      <Heart className="h-3.5 w-3.5" />
                      {wish.likesCount}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleAction(wish.id, "report")}
                      aria-label="Report wish"
                      title="Report & review"
                      className="cursor-pointer hover:text-rose-300"
                    >
                      <Flag className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </Container>
    </div>
  );
}

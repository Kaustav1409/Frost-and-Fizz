"use client";

import { useEffect, useState } from "react";
import {
  Check,
  CheckCircle2,
  Circle,
  Copy,
  Download,
  Loader2,
  Plus,
  Save,
  Target,
  Trash2,
} from "lucide-react";
import { Container } from "@/components/design-system/Container";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

interface GoalItem {
  id: string;
  category: string;
  title: string;
  done: boolean;
}

const CATEGORIES = [
  "Learning",
  "Career",
  "Fitness",
  "Creativity",
  "Relationships",
  "Travel",
  "Personal Growth",
] as const;

export default function ResolutionsPage() {
  const [owner, setOwner] = useState("My 2027");
  const [category, setCategory] = useState<string>("Personal Growth");
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [goals, setGoals] = useState<GoalItem[]>([
    { id: "g1", category: "Learning", title: "Read 12 books that stretch my thinking", done: false },
    { id: "g2", category: "Relationships", title: "Send heartfelt notes to friends without waiting for a holiday", done: false },
  ]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paramSlug = params.get("slug");
    if (!paramSlug) return;
    setLoading(true);
    fetch(`/api/resolutions/${encodeURIComponent(paramSlug)}`, { cache: "no-store" })
      .then(async (res) => {
        const data = (await res.json()) as {
          board?: { slug: string; ownerName: string; goals: GoalItem[] };
          error?: string;
        };
        if (!res.ok || !data.board) {
          throw new Error(data.error ?? "Board not found.");
        }
        setSlug(data.board.slug);
        setOwner(data.board.ownerName);
        setGoals(data.board.goals);
        setShareUrl(`${window.location.origin}/resolutions?slug=${data.board.slug}`);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load board."))
      .finally(() => setLoading(false));
  }, []);

  const persistBoard = async (nextGoals: GoalItem[], nextOwner = owner) => {
    if (!slug) return;
    try {
      await fetch(`/api/resolutions/${encodeURIComponent(slug)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ownerName: nextOwner, goals: nextGoals }),
      });
    } catch {
      // silent background sync error
    }
  };

  const addGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    const next = [
      { id: `g-${Date.now()}`, category, title: trimmed, done: false },
      ...goals,
    ];
    setGoals(next);
    setTitle("");
    void persistBoard(next);
  };

  const toggleGoal = (id: string) => {
    const next = goals.map((item) =>
      item.id === id ? { ...item, done: !item.done } : item,
    );
    setGoals(next);
    void persistBoard(next);
  };

  const deleteGoal = (id: string) => {
    const next = goals.filter((item) => item.id !== id);
    setGoals(next);
    void persistBoard(next);
  };

  const saveShareableBoard = async () => {
    setError(null);
    if (goals.length === 0) {
      setError("Add at least one goal before saving.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(
        slug ? `/api/resolutions/${encodeURIComponent(slug)}` : "/api/resolutions",
        {
          method: slug ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ownerName: owner.trim() || "My 2027",
            year: 2027,
            goals,
          }),
        },
      );
      const data = (await res.json()) as {
        board?: { slug: string };
        path?: string;
        error?: string;
      };
      if (!res.ok || !data.board) {
        throw new Error(data.error ?? "Unable to save board.");
      }
      setSlug(data.board.slug);
      setShareUrl(`${window.location.origin}/resolutions?slug=${data.board.slug}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save board.");
    } finally {
      setSaving(false);
    }
  };

  const copyShareUrl = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const downloadGoalCard = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 1080, 1350);
    grad.addColorStop(0, "#070B18");
    grad.addColorStop(1, "#16213E");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1350);

    ctx.strokeStyle = "#E5C583";
    ctx.lineWidth = 4;
    ctx.strokeRect(56, 56, 968, 1238);

    ctx.fillStyle = "#E5C583";
    ctx.font = "600 28px monospace";
    ctx.textAlign = "center";
    ctx.fillText("2027 INTENTIONS", 540, 160);

    ctx.fillStyle = "#FFFDF9";
    ctx.font = "600 68px Georgia, serif";
    ctx.fillText(owner || "My 2027", 540, 240);

    ctx.textAlign = "left";
    goals.slice(0, 9).forEach((g, idx) => {
      const y = 370 + idx * 92;
      ctx.fillStyle = "#4AD8D2";
      ctx.font = "600 20px monospace";
      ctx.fillText(g.category.toUpperCase(), 110, y);
      ctx.fillStyle = "#F8F4EC";
      ctx.font = "400 32px Georgia, serif";
      ctx.fillText(`${g.done ? "✓" : "○"}  ${g.title.slice(0, 44)}`, 110, y + 38);
    });

    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(229,197,131,0.75)";
    ctx.font = "500 22px monospace";
    ctx.fillText("THE NEW YEAR GIFT", 540, 1230);

    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = "my-2027-resolutions.png";
    link.click();
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center gap-2 text-sm text-soft-silver/75">
        <Loader2 className="h-5 w-5 animate-spin text-champagne-gold" />
        Loading resolution board...
      </div>
    );
  }

  return (
    <div className="py-12 sm:py-16">
      <Container className="max-w-4xl space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-3">
            <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.24em] text-luminous-turquoise">
              <Target className="h-4 w-4" aria-hidden="true" />
              2027 Resolution Studio
            </p>
            <h1 className="font-display text-4xl font-semibold text-snow-white sm:text-5xl">
              Shape your year with intention.
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="secondary"
              disabled={saving}
              onClick={() => void saveShareableBoard()}
              className="gap-2"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {slug ? "Update Saved Board" : "Save & Share"}
            </Button>
            <Button type="button" onClick={downloadGoalCard} className="gap-2">
              <Download className="h-4 w-4" /> Export PNG
            </Button>
          </div>
        </div>

        {error && (
          <p role="alert" className="rounded-xl border border-rose-400/40 bg-rose-950/40 px-4 py-2.5 text-xs text-rose-200">
            {error}
          </p>
        )}

        {shareUrl && (
          <div className="space-y-1.5 rounded-2xl border border-luminous-turquoise/45 bg-luminous-turquoise/10 px-4 py-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="truncate font-mono text-snow-white">{shareUrl}</span>
              <button
                type="button"
                onClick={() => void copyShareUrl()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-luminous-turquoise/50 px-3 py-1 text-luminous-turquoise"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied!" : "Copy Link"}
              </button>
            </div>
            <p className="text-[11px] text-soft-silver/75">
              Anyone with this exact private link can view and check off goals on this board.
            </p>
          </div>
        )}

        <form
          onSubmit={addGoal}
          className="ny-card-glass space-y-4 rounded-3xl border border-champagne-gold/25 bg-[#0E1A36]/65 p-6"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
              placeholder="Board title (e.g. Maya's 2027)"
            />
            <select
              aria-label="Goal category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-xl border border-champagne-gold/25 bg-[#070B18] px-3 py-2 text-sm text-warm-ivory"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="flex gap-2">
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Write a meaningful 2027 goal or milestone..."
            />
            <Button type="submit" className="shrink-0 gap-1.5">
              <Plus className="h-4 w-4" /> Add Goal
            </Button>
          </div>
        </form>

        <div className="space-y-3">
          {goals.map((g) => (
            <div
              key={g.id}
              className="flex items-center justify-between gap-4 rounded-2xl border border-champagne-gold/18 bg-[#070B18]/80 px-5 py-4"
            >
              <button
                type="button"
                onClick={() => toggleGoal(g.id)}
                className="flex cursor-pointer items-center gap-3 text-left"
              >
                {g.done ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-luminous-turquoise" />
                ) : (
                  <Circle className="h-5 w-5 shrink-0 text-champagne-gold/70" />
                )}
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-champagne-gold">
                    {g.category}
                  </span>
                  <p className={`text-sm sm:text-base ${g.done ? "line-through text-soft-silver/50" : "text-snow-white"}`}>
                    {g.title}
                  </p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => deleteGoal(g.id)}
                aria-label="Delete goal"
                className="cursor-pointer text-soft-silver/45 hover:text-rose-300"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </Container>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Download, Hourglass, Loader2, Lock, Plus, Trash2 } from "lucide-react";
import { Container } from "@/components/design-system/Container";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";

interface CapsuleDraft {
  recipientName: string;
  senderName: string;
  reflection: string;
  memories: string[];
  achievements: string[];
  predictions: string[];
  revealAt: string;
}

const INITIAL: CapsuleDraft = {
  recipientName: "",
  senderName: "",
  reflection: "",
  memories: ["Our late-night talk that turned into morning coffee"],
  achievements: ["Stayed consistent on what mattered most"],
  predictions: ["2027 will bring a bold new chapter"],
  revealAt: "",
};

export default function MemoryCapsulePage() {
  const [draft, setDraft] = useState<CapsuleDraft>(INITIAL);
  const [newMemory, setNewMemory] = useState("");
  const [newAchievement, setNewAchievement] = useState("");
  const [newPrediction, setNewPrediction] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedUrl, setSavedUrl] = useState<string | null>(null);
  const [lockedInfo, setLockedInfo] = useState<{
    recipientName: string;
    senderName: string;
    revealAt: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const slug = params.get("slug");
    if (!slug) return;
    setLoading(true);
    fetch(`/api/capsules/${encodeURIComponent(slug)}`, { cache: "no-store" })
      .then(async (res) => {
        const data = (await res.json()) as {
          locked?: boolean;
          recipientName?: string;
          senderName?: string;
          revealAt?: string;
          capsule?: {
            recipientName: string;
            senderName: string;
            reflection: string;
            memories: string[];
            achievements: string[];
            predictions: string[];
            revealAt: string | null;
          };
          error?: string;
        };
        if (!res.ok) throw new Error(data.error ?? "Capsule not found.");
        if (data.locked) {
          setLockedInfo({
            recipientName: data.recipientName ?? "Friend",
            senderName: data.senderName ?? "Someone special",
            revealAt: data.revealAt ?? "",
          });
          return;
        }
        if (data.capsule) {
          setDraft({
            recipientName: data.capsule.recipientName,
            senderName: data.capsule.senderName,
            reflection: data.capsule.reflection,
            memories: data.capsule.memories,
            achievements: data.capsule.achievements,
            predictions: data.capsule.predictions,
            revealAt: data.capsule.revealAt
              ? data.capsule.revealAt.slice(0, 16)
              : "",
          });
        }
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load capsule."))
      .finally(() => setLoading(false));
  }, []);

  const addItem = (
    field: "memories" | "achievements" | "predictions",
    value: string,
    clear: (v: string) => void,
  ) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    setDraft((prev) => ({ ...prev, [field]: [...prev[field], trimmed] }));
    clear("");
  };

  const removeItem = (
    field: "memories" | "achievements" | "predictions",
    idx: number,
  ) => {
    setDraft((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== idx),
    }));
  };

  const saveAndSeal = async () => {
    setError(null);
    if (!draft.recipientName.trim() || !draft.senderName.trim()) {
      setError("Please enter both recipient and sender names before saving.");
      return;
    }
    setSaving(true);
    try {
      const revealAtIso = draft.revealAt
        ? new Date(draft.revealAt).toISOString()
        : null;
      const res = await fetch("/api/capsules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientName: draft.recipientName.trim(),
          senderName: draft.senderName.trim(),
          reflection: draft.reflection,
          memories: draft.memories,
          achievements: draft.achievements,
          predictions: draft.predictions,
          revealAt: revealAtIso,
        }),
      });
      const data = (await res.json()) as { path?: string; error?: string };
      if (!res.ok || !data.path) {
        throw new Error(data.error ?? "Unable to save capsule.");
      }
      const fullUrl = `${window.location.origin}${data.path}`;
      setSavedUrl(fullUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save capsule.");
    } finally {
      setSaving(false);
    }
  };

  const downloadKeepsake = () => {
    const text = [
      "THE NEW YEAR GIFT — 2026 -> 2027 MEMORY CAPSULE",
      "=================================================",
      `For: ${draft.recipientName || "Myself"}`,
      `From: ${draft.senderName || "Anonymous"}`,
      "",
      "2026 REFLECTION:",
      draft.reflection || "(No reflection added yet)",
      "",
      "FAVORITE 2026 MEMORIES:",
      ...draft.memories.map((m) => `- ${m}`),
      "",
      "PROUDEST ACHIEVEMENTS:",
      ...draft.achievements.map((a) => `- ${a}`),
      "",
      "2027 PREDICTIONS & HOPES:",
      ...draft.predictions.map((p) => `- ${p}`),
    ].join("\n");

    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "memory-capsule-2026-2027.txt";
    link.click();
    URL.revokeObjectURL(url);
  };

  const copyLink = async () => {
    if (!savedUrl) return;
    try {
      await navigator.clipboard.writeText(savedUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center gap-2 text-sm text-soft-silver/75">
        <Loader2 className="h-5 w-5 animate-spin text-champagne-gold" />
        Opening time capsule...
      </div>
    );
  }

  if (lockedInfo) {
    return (
      <div className="py-20">
        <Container className="max-w-xl text-center">
          <div className="ny-card-glass space-y-5 rounded-3xl border border-champagne-gold/30 bg-[#0E1A36]/75 p-10">
            <Lock className="mx-auto h-10 w-10 text-champagne-gold" />
            <h1 className="font-serif text-3xl font-semibold text-snow-white">
              This Memory Capsule Is Sealed
            </h1>
            <p className="text-sm text-soft-silver/85">
              For {lockedInfo.recipientName}, from {lockedInfo.senderName}. It will
              unlock on{" "}
              <span className="font-mono text-champagne-gold">
                {new Date(lockedInfo.revealAt).toLocaleString()}
              </span>
              .
            </p>
          </div>
        </Container>
      </div>
    );
  }

  return (
    <div className="py-12 sm:py-16">
      <Container className="max-w-4xl space-y-8">
        <div className="space-y-3">
          <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.24em] text-champagne-gold">
            <Hourglass className="h-4 w-4" aria-hidden="true" />
            2026 → 2027 Time Capsule
          </p>
          <h1 className="font-display text-4xl font-semibold text-snow-white sm:text-5xl">
            New Year Memory Capsule
          </h1>
          <p className="text-base leading-relaxed text-soft-silver/85">
            Capture what made 2026 meaningful, schedule an optional unlock date,
            and save your capsule to a private shareable link.
          </p>
        </div>

        <div className="ny-card-glass space-y-6 rounded-3xl border border-champagne-gold/25 bg-[#0E1A36]/65 p-6 backdrop-blur-xl sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-champagne-gold/15 pb-4">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-champagne-gold">
              Capsule Builder
            </span>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={downloadKeepsake}
                className="gap-1.5"
              >
                <Download className="h-3.5 w-3.5" />
                Download Text
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={saving}
                onClick={() => void saveAndSeal()}
                className="gap-1.5"
              >
                {saving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Lock className="h-3.5 w-3.5" />
                )}
                {saving ? "Saving..." : "Save & Get Private Link"}
              </Button>
            </div>
          </div>

          {error && (
            <p role="alert" className="rounded-xl border border-rose-400/40 bg-rose-950/40 px-4 py-2.5 text-xs text-rose-200">
              {error}
            </p>
          )}

          {savedUrl && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-luminous-turquoise/45 bg-luminous-turquoise/10 px-4 py-3 text-xs">
              <span className="truncate font-mono text-snow-white">{savedUrl}</span>
              <button
                type="button"
                onClick={() => void copyLink()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-luminous-turquoise/50 px-3 py-1 text-luminous-turquoise"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied!" : "Copy Link"}
              </button>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="cap-to" className="mb-1 block text-xs text-soft-silver/80">
                Dedicated To *
              </label>
              <Input
                id="cap-to"
                placeholder="e.g. Future Me / Maya"
                value={draft.recipientName}
                onChange={(e) => setDraft((p) => ({ ...p, recipientName: e.target.value }))}
              />
            </div>
            <div>
              <label htmlFor="cap-from" className="mb-1 block text-xs text-soft-silver/80">
                From *
              </label>
              <Input
                id="cap-from"
                placeholder="Your name"
                value={draft.senderName}
                onChange={(e) => setDraft((p) => ({ ...p, senderName: e.target.value }))}
              />
            </div>
          </div>

          <div>
            <label htmlFor="cap-reveal" className="mb-1 block text-xs text-soft-silver/80">
              Optional Scheduled Unlock Date (leave blank to open anytime)
            </label>
            <Input
              id="cap-reveal"
              type="datetime-local"
              value={draft.revealAt}
              onChange={(e) => setDraft((p) => ({ ...p, revealAt: e.target.value }))}
            />
          </div>

          <div>
            <label htmlFor="cap-reflection" className="mb-1 block text-xs text-soft-silver/80">
              2026 Reflection Letter
            </label>
            <Textarea
              id="cap-reflection"
              rows={3}
              placeholder="Write what 2026 taught you..."
              value={draft.reflection}
              onChange={(e) => setDraft((p) => ({ ...p, reflection: e.target.value }))}
            />
          </div>

          {(
            [
              { key: "memories", label: "Favorite 2026 Memories", value: newMemory, set: setNewMemory, placeholder: "Add a favorite moment..." },
              { key: "achievements", label: "Proudest Achievements", value: newAchievement, set: setNewAchievement, placeholder: "Add a win from 2026..." },
              { key: "predictions", label: "2027 Predictions & Hopes", value: newPrediction, set: setNewPrediction, placeholder: "Predict something bright for 2027..." },
            ] as const
          ).map((section) => (
            <div key={section.key} className="space-y-2.5">
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-champagne-gold">
                {section.label}
              </h2>
              <ul className="space-y-2">
                {draft[section.key].map((entry, idx) => (
                  <li
                    key={`${section.key}-${idx}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-champagne-gold/15 bg-[#070B18]/75 px-4 py-2.5 text-sm text-warm-ivory"
                  >
                    <span>{entry}</span>
                    <button
                      type="button"
                      onClick={() => removeItem(section.key, idx)}
                      aria-label="Remove item"
                      className="cursor-pointer text-soft-silver/50 hover:text-rose-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
              <div className="flex gap-2">
                <Input
                  value={section.value}
                  onChange={(e) => section.set(e.target.value)}
                  placeholder={section.placeholder}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addItem(section.key, section.value, section.set);
                    }
                  }}
                />
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => addItem(section.key, section.value, section.set)}
                  className="shrink-0 gap-1"
                >
                  <Plus className="h-4 w-4" /> Add
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </div>
  );
}

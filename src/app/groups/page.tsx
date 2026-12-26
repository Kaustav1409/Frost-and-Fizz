"use client";

import { useState } from "react";
import { Check, Copy, Loader2, LogIn, Plus, Users } from "lucide-react";
import { Container } from "@/components/design-system/Container";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";

interface RoomData {
  id: string;
  code: string;
  kind: string;
  title: string;
  hostName: string;
}

interface RoomMessage {
  id: string;
  authorName: string;
  message: string;
  createdAt: string;
}

export default function GroupsPage() {
  const [room, setRoom] = useState<RoomData | null>(null);
  const [entries, setEntries] = useState<RoomMessage[]>([]);
  const [roomTitle, setRoomTitle] = useState("Friends Countdown Wish Room");
  const [hostName, setHostName] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [author, setAuthor] = useState("");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const createRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!roomTitle.trim() || !hostName.trim()) {
      setError("Enter both a room title and host name.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/groups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: roomTitle.trim(),
          hostName: hostName.trim(),
          kind: "wish_room",
        }),
      });
      const data = (await res.json()) as {
        room?: RoomData;
        entries?: RoomMessage[];
        error?: string;
      };
      if (!res.ok || !data.room) {
        throw new Error(data.error ?? "Unable to create room.");
      }
      setRoom(data.room);
      setEntries(data.entries ?? []);
      setAuthor(data.room.hostName);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create room.");
    } finally {
      setBusy(false);
    }
  };

  const joinRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleaned = joinCode.trim().toUpperCase();
    if (!cleaned) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/groups/${encodeURIComponent(cleaned)}`, {
        cache: "no-store",
      });
      const data = (await res.json()) as {
        room?: RoomData;
        entries?: RoomMessage[];
        error?: string;
      };
      if (!res.ok || !data.room) {
        throw new Error(data.error ?? "Room not found.");
      }
      setRoom(data.room);
      setEntries(data.entries ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to join room.");
    } finally {
      setBusy(false);
    }
  };

  const addEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!room || !text.trim()) return;
    setError(null);
    setBusy(true);
    try {
      const res = await fetch(`/api/groups/${encodeURIComponent(room.code)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName: author.trim() || "Guest",
          message: text.trim(),
        }),
      });
      const data = (await res.json()) as { entry?: RoomMessage; error?: string };
      if (!res.ok || !data.entry) {
        throw new Error(data.error ?? "Unable to post message.");
      }
      setEntries((prev) => [data.entry!, ...prev]);
      setText("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to post message.");
    } finally {
      setBusy(false);
    }
  };

  const copyInvite = async () => {
    if (!room) return;
    const msg = `Join our New Year 2027 room "${room.title}" using code ${room.code} on The New Year Gift!`;
    try {
      await navigator.clipboard.writeText(msg);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="py-12 sm:py-16">
      <Container className="max-w-4xl space-y-8">
        <div className="space-y-3">
          <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.24em] text-champagne-gold">
            <Users className="h-4 w-4" aria-hidden="true" />
            Group New Year Experiences
          </p>
          <h1 className="font-display text-4xl font-semibold text-snow-white sm:text-5xl">
            Celebrate together in a shared room.
          </h1>
          <p className="font-serif text-lg leading-relaxed text-soft-silver/88 sm:text-xl">
            Create a live persistent room code for your circle or join an
            existing room to share wishes and 2026 memories.
          </p>
        </div>

        {error && (
          <p role="alert" className="rounded-xl border border-rose-400/40 bg-rose-950/40 px-4 py-2.5 text-xs text-rose-200">
            {error}
          </p>
        )}

        {!room ? (
          <div className="grid gap-6 md:grid-cols-2">
            <form
              onSubmit={(e) => void createRoom(e)}
              className="ny-card-glass space-y-4 rounded-3xl border border-champagne-gold/25 bg-[#0E1A36]/65 p-6"
            >
              <h2 className="font-serif text-2xl font-semibold text-snow-white">
                Create a Room
              </h2>
              <Input
                value={roomTitle}
                onChange={(e) => setRoomTitle(e.target.value)}
                placeholder="Room title"
                required
              />
              <Input
                value={hostName}
                onChange={(e) => setHostName(e.target.value)}
                placeholder="Your name (host)"
                required
              />
              <Button type="submit" disabled={busy} className="w-full gap-1.5">
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                Create Live Room
              </Button>
            </form>

            <form
              onSubmit={(e) => void joinRoom(e)}
              className="ny-card-glass space-y-4 rounded-3xl border border-champagne-gold/25 bg-[#070B18]/75 p-6"
            >
              <h2 className="font-serif text-2xl font-semibold text-snow-white">
                Join with Code
              </h2>
              <Input
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder="e.g. NY27-AB34CD"
                className="font-mono uppercase tracking-wider"
                required
              />
              <Button type="submit" variant="secondary" disabled={busy} className="w-full gap-1.5">
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
                Join Room
              </Button>
            </form>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="ny-card-glass space-y-5 rounded-3xl border border-champagne-gold/25 bg-[#0E1A36]/65 p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-champagne-gold/15 pb-4">
                <div className="space-y-1">
                  <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-soft-silver/70">
                    {room.title} · Hosted by {room.hostName}
                  </p>
                  <p className="font-mono text-2xl font-semibold tracking-[0.18em] text-champagne-gold">
                    {room.code}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => setRoom(null)}
                  >
                    Switch Room
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => void copyInvite()}
                    className="gap-1.5"
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? "Copied!" : "Copy Invite"}
                  </Button>
                </div>
              </div>

              <form onSubmit={(e) => void addEntry(e)} className="space-y-3">
                <Input
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Your name"
                  required
                />
                <Textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  rows={2}
                  placeholder="Add a wish, toast, or 2026 memory to the board..."
                  required
                />
                <Button type="submit" disabled={busy} className="gap-1.5">
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                  Add to Room Board
                </Button>
              </form>
            </div>

            {entries.length === 0 ? (
              <div className="rounded-2xl border border-champagne-gold/18 bg-[#070B18]/70 px-6 py-10 text-center text-sm text-soft-silver/75">
                No messages yet — share code <span className="font-mono text-champagne-gold">{room.code}</span> to invite friends!
              </div>
            ) : (
              <div className="space-y-3">
                {entries.map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-2xl border border-champagne-gold/18 bg-[#070B18]/80 px-5 py-4"
                  >
                    <p className="text-sm text-warm-ivory">{entry.message}</p>
                    <p className="mt-1 font-mono text-[11px] text-champagne-gold/85">
                      — {entry.authorName}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Container>
    </div>
  );
}

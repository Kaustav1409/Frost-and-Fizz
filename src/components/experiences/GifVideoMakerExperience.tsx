"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  Download,
  Film,
  Gift,
  Pause,
  Play,
  Sparkles,
  Video,
} from "lucide-react";
import { Container } from "@/components/design-system/Container";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { useToast } from "@/components/ui/Toast";
import { uploadAndAttachToGiftDraft } from "@/lib/creator/attachMedia";
import { encodeAnimatedGif, type GifFrameInput } from "@/lib/media/gifEncoder";
import { cn } from "@/lib/utils/cn";

type GreetingTemplateId =
  | "starlit-christmas"
  | "champagne-new-year"
  | "velvet-keepsake"
  | "snowglobe-wonder";

type AnimationStyleId = "gentle-snowfall" | "golden-shimmer" | "cinematic-zoom";

const TEMPLATES: readonly {
  id: GreetingTemplateId;
  title: string;
  subtitle: string;
  bgStops: [string, string, string];
  accent: string;
}[] = [
  {
    id: "starlit-christmas",
    title: "Starlit Christmas Eve",
    subtitle: "Midnight evergreen with falling snow & golden star",
    bgStops: ["#10231D", "#18372C", "#0D1A16"],
    accent: "#D8B878",
  },
  {
    id: "champagne-new-year",
    title: "Champagne New Year",
    subtitle: "Midnight navy with ascending golden effervescence",
    bgStops: ["#111827", "#1F2937", "#0F172A"],
    accent: "#EBD09B",
  },
  {
    id: "velvet-keepsake",
    title: "Velvet Keepsake Card",
    subtitle: "Warm burgundy salon with soft candlelight glow",
    bgStops: ["#471120", "#5C1728", "#1E0A10"],
    accent: "#D8B878",
  },
  {
    id: "snowglobe-wonder",
    title: "Winter Snowglobe",
    subtitle: "Frosted emerald arch with shimmering snow crystals",
    bgStops: ["#122A23", "#1C3F33", "#111827"],
    accent: "#F8F2E8",
  },
];

const ANIMATION_STYLES: readonly { id: AnimationStyleId; label: string }[] = [
  { id: "gentle-snowfall", label: "Gentle Snowfall" },
  { id: "golden-shimmer", label: "Golden Shimmer" },
  { id: "cinematic-zoom", label: "Cinematic Glow" },
];

const VIDEO_DURATIONS_SEC = [4, 8, 15, 30, 60] as const;

interface ParticleSeed {
  x: number;
  y: number;
  r: number;
  speed: number;
  phase: number;
  gold: boolean;
}

const PARTICLE_SEEDS: readonly ParticleSeed[] = Array.from({ length: 42 }, (_, i) => ({
  x: ((i * 73) % 100) / 100,
  y: ((i * 37) % 100) / 100,
  r: 1.4 + (i % 4) * 0.85,
  speed: 0.08 + (i % 5) * 0.035,
  phase: (i * 0.9) % (Math.PI * 2),
  gold: i % 3 === 0,
}));

function drawGreetingFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  tSec: number,
  opts: {
    templateId: GreetingTemplateId;
    animationStyle: AnimationStyleId;
    recipientName: string;
    senderName: string;
    message: string;
    showOrnaments: boolean;
    showSparkles: boolean;
  },
) {
  const tpl = TEMPLATES.find((t) => t.id === opts.templateId) ?? TEMPLATES[0]!;
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, tpl.bgStops[0]);
  grad.addColorStop(0.55, tpl.bgStops[1]);
  grad.addColorStop(1, tpl.bgStops[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle ambient radial halo
  const pulse =
    opts.animationStyle === "cinematic-zoom"
      ? 0.92 + 0.14 * Math.sin(tSec * 1.4)
      : 0.96 + 0.06 * Math.sin(tSec * 1.1);
  const halo = ctx.createRadialGradient(
    width / 2,
    height * 0.45,
    12,
    width / 2,
    height * 0.45,
    width * 0.48 * pulse,
  );
  halo.addColorStop(0, "rgba(216, 184, 120, 0.2)");
  halo.addColorStop(0.6, "rgba(216, 184, 120, 0.05)");
  halo.addColorStop(1, "rgba(16, 35, 29, 0)");
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, width, height);

  // Animated particles (snowfall or ascending champagne sparkles)
  const ascending = opts.templateId === "champagne-new-year";
  for (const p of PARTICLE_SEEDS) {
    const progress = (p.y + (ascending ? -1 : 1) * tSec * p.speed + 10) % 1;
    const px =
      ((p.x + Math.sin(tSec * 0.9 + p.phase) * 0.025 + 1) % 1) * width;
    const py = progress * height;
    const twinkle =
      opts.animationStyle === "golden-shimmer"
        ? 0.4 + 0.6 * Math.abs(Math.sin(tSec * 2.2 + p.phase))
        : 0.55 + 0.35 * Math.sin(tSec * 1.5 + p.phase);

    ctx.beginPath();
    ctx.arc(px, py, p.r * (width / 640), 0, Math.PI * 2);
    ctx.fillStyle = p.gold
      ? `rgba(216, 184, 120, ${(twinkle * 0.78).toFixed(2)})`
      : `rgba(255, 253, 248, ${(twinkle * 0.65).toFixed(2)})`;
    ctx.fill();
  }

  // Luxury double border
  const inset = Math.round(width * 0.045);
  ctx.strokeStyle = "rgba(216, 184, 120, 0.55)";
  ctx.lineWidth = Math.max(1.5, width / 420);
  ctx.strokeRect(inset, inset, width - inset * 2, height - inset * 2);

  ctx.strokeStyle = "rgba(216, 184, 120, 0.22)";
  ctx.lineWidth = 1;
  ctx.strokeRect(
    inset + 8,
    inset + 8,
    width - (inset + 8) * 2,
    height - (inset + 8) * 2,
  );

  // Optional swaying top ornaments
  if (opts.showOrnaments) {
    const sway = Math.sin(tSec * 1.8) * 4;
    for (const frac of [0.16, 0.84]) {
      const ox = width * frac;
      const topY = inset;
      const dropY = inset + height * 0.14;
      ctx.strokeStyle = "rgba(216, 184, 120, 0.55)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(ox, topY);
      ctx.lineTo(ox + sway, dropY);
      ctx.stroke();

      const radius = Math.max(8, width * 0.017);
      const orb = ctx.createRadialGradient(
        ox + sway - radius * 0.3,
        dropY + radius * 0.7,
        1,
        ox + sway,
        dropY + radius,
        radius,
      );
      orb.addColorStop(0, "#F8F2E8");
      orb.addColorStop(0.5, frac < 0.5 ? "#D8B878" : "#5C1728");
      orb.addColorStop(1, "#111827");
      ctx.fillStyle = orb;
      ctx.beginPath();
      ctx.arc(ox + sway, dropY + radius, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Top emblem sparkle
  if (opts.showSparkles) {
    const starAlpha = 0.65 + 0.35 * Math.sin(tSec * 2.4);
    ctx.fillStyle = `rgba(216, 184, 120, ${starAlpha.toFixed(2)})`;
    ctx.font = `600 ${Math.round(width * 0.036)}px Georgia, serif`;
    ctx.textAlign = "center";
    ctx.fillText("✦", width / 2, inset + height * 0.12);
  }

  // Recipient eyebrow
  ctx.textAlign = "center";
  ctx.fillStyle = tpl.accent;
  ctx.font = `600 ${Math.round(width * 0.02)}px system-ui, sans-serif`;
  const eyebrow = opts.recipientName.trim()
    ? `FOR ${opts.recipientName.trim().toUpperCase()} · FROST & FIZZ`
    : "A FESTIVE GREETING · FROST & FIZZ";
  ctx.fillText(eyebrow, width / 2, height * 0.36);

  // Main greeting headline (wrapped cleanly into up to 2 lines)
  const rawMessage = opts.message.trim() || "Wishing You Magic & Warmth";
  const words = rawMessage.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length > 26 && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  const displayLines = lines.slice(0, 3);

  const scaleAnim =
    opts.animationStyle === "cinematic-zoom"
      ? 1 + 0.02 * Math.sin(tSec * 1.4)
      : 1;
  ctx.save();
  ctx.translate(width / 2, height * 0.52);
  ctx.scale(scaleAnim, scaleAnim);
  ctx.fillStyle = "#FFFDF8";
  const fontSize = Math.round(width * (displayLines.length > 2 ? 0.052 : 0.064));
  ctx.font = `italic 600 ${fontSize}px Georgia, "Times New Roman", serif`;
  const lineHeight = fontSize * 1.22;
  const startY = -((displayLines.length - 1) * lineHeight) / 2;
  displayLines.forEach((line, idx) => {
    ctx.fillText(line, 0, startY + idx * lineHeight);
  });
  ctx.restore();

  // Sender signature
  ctx.fillStyle = "rgba(248, 242, 232, 0.85)";
  ctx.font = `400 ${Math.round(width * 0.024)}px Georgia, serif`;
  ctx.fillText(
    `— With love, ${opts.senderName.trim() || "Someone who adores you"}`,
    width / 2,
    height * 0.8,
  );
}

export function GifVideoMakerExperience() {
  const router = useRouter();
  const { notify } = useToast();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [templateId, setTemplateId] =
    useState<GreetingTemplateId>("starlit-christmas");
  const [animationStyle, setAnimationStyle] =
    useState<AnimationStyleId>("gentle-snowfall");
  const [recipientName, setRecipientName] = useState("Elena");
  const [senderName, setSenderName] = useState("Clara");
  const [message, setMessage] = useState(
    "May your Christmas glow with warmth, wonder, and quiet joy.",
  );
  const [durationSec, setDurationSec] = useState<(typeof VIDEO_DURATIONS_SEC)[number]>(4);
  const [showOrnaments, setShowOrnaments] = useState(true);
  const [showSparkles, setShowSparkles] = useState(true);
  const [playing, setPlaying] = useState(true);

  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [progressPct, setProgressPct] = useState<number>(0);
  const [busyMode, setBusyMode] = useState<"gif" | "video" | "attach-gif" | null>(null);
  const [lastExportUrl, setLastExportUrl] = useState<string | null>(null);
  const [lastExportMime, setLastExportMime] = useState<string | null>(null);
  const [lastExportBlob, setLastExportBlob] = useState<Blob | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  // Live animated preview loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    canvas.width = 720;
    canvas.height = 480;

    let rafId = 0;
    const startMs = performance.now();

    const render = (now: number) => {
      const tSec = playing ? (now - startMs) / 1000 : 1.2;
      drawGreetingFrame(ctx, canvas.width, canvas.height, tSec, {
        templateId,
        animationStyle,
        recipientName,
        senderName,
        message,
        showOrnaments,
        showSparkles,
      });
      if (playing) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, [
    animationStyle,
    message,
    playing,
    recipientName,
    senderName,
    showOrnaments,
    showSparkles,
    templateId,
  ]);

  useEffect(() => {
    return () => {
      if (lastExportUrl) URL.revokeObjectURL(lastExportUrl);
    };
  }, [lastExportUrl]);

  const generateGifBlob = useCallback(async (): Promise<Blob> => {
    const offscreen = document.createElement("canvas");
    offscreen.width = 480;
    offscreen.height = 320;
    const ctx = offscreen.getContext("2d", { willReadFrequently: true });
    if (!ctx) throw new Error("Canvas 2D context is unavailable.");

    const frameCount = 24; // 2.4s smooth infinite loop at 10fps
    const delayCs = 10;
    const frames: GifFrameInput[] = [];

    for (let i = 0; i < frameCount; i++) {
      const tSec = (i / frameCount) * 3.0;
      drawGreetingFrame(ctx, offscreen.width, offscreen.height, tSec, {
        templateId,
        animationStyle,
        recipientName,
        senderName,
        message,
        showOrnaments,
        showSparkles,
      });
      const imageData = ctx.getImageData(0, 0, offscreen.width, offscreen.height);
      frames.push({ rgba: imageData.data, delayCs });
      setProgressPct(Math.round(((i + 1) / frameCount) * 75));
      // Yield to browser paint loop
      await new Promise((r) => setTimeout(r, 0));
    }

    setExportStatus("Encoding GIF89a frames...");
    const bytes = encodeAnimatedGif(offscreen.width, offscreen.height, frames);
    setProgressPct(100);
    return new Blob([bytes.buffer as ArrayBuffer], { type: "image/gif" });
  }, [
    animationStyle,
    message,
    recipientName,
    senderName,
    showOrnaments,
    showSparkles,
    templateId,
  ]);

  const triggerDownload = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    setLastExportUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return url;
    });
    setLastExportMime(blob.type);
    setLastExportBlob(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleExportGif = async () => {
    setExportError(null);
    setBusyMode("gif");
    setProgressPct(5);
    setExportStatus("Rendering festive GIF frames...");
    try {
      const blob = await generateGifBlob();
      const filename = `frost-and-fizz-${(recipientName.trim() || "greeting").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.gif`;
      triggerDownload(blob, filename);
      notify({
        title: "Animated GIF exported",
        description: `Downloaded ${filename} (${Math.round(blob.size / 1024)} KB).`,
        tone: "success",
      });
    } catch (error) {
      const msg = error instanceof Error ? error.message : "GIF encoding failed.";
      setExportError(msg);
      notify({ title: "GIF export failed", description: msg, tone: "error" });
    } finally {
      setBusyMode(null);
      setExportStatus(null);
    }
  };

  const handleExportVideo = async () => {
    setExportError(null);
    const canvas = canvasRef.current;
    if (
      !canvas ||
      typeof window === "undefined" ||
      typeof MediaRecorder === "undefined" ||
      typeof canvas.captureStream !== "function"
    ) {
      const msg =
        "Your browser does not support in-browser video recording. Please use Export Animated GIF instead.";
      setExportError(msg);
      notify({ title: "Video recording unavailable", description: msg, tone: "error" });
      return;
    }

    const mimeCandidates = [
      "video/webm;codecs=vp9",
      "video/webm;codecs=vp8",
      "video/webm",
      "video/mp4",
    ];
    const supportedMime = mimeCandidates.find((m) =>
      MediaRecorder.isTypeSupported(m),
    );
    if (!supportedMime) {
      const msg = "No supported video codec was detected. Use Export Animated GIF.";
      setExportError(msg);
      return;
    }

    setBusyMode("video");
    setPlaying(true);
    setProgressPct(0);
    setExportStatus(`Recording ${durationSec}s festive video greeting...`);

    try {
      const stream = canvas.captureStream(30);
      const chunks: BlobPart[] = [];
      const recorder = new MediaRecorder(stream, {
        mimeType: supportedMime,
        videoBitsPerSecond: 2_500_000,
      });

      const blobPromise = new Promise<Blob>((resolve, reject) => {
        recorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) chunks.push(e.data);
        };
        recorder.onerror = () => reject(new Error("Video recorder encountered an error."));
        recorder.onstop = () => {
          const baseMime = supportedMime.split(";")[0] ?? "video/webm";
          resolve(new Blob(chunks, { type: baseMime }));
        };
      });

      recorder.start(250);
      const started = performance.now();
      const totalMs = Math.min(60, Math.max(2, durationSec)) * 1000;

      await new Promise<void>((resolve) => {
        const timer = window.setInterval(() => {
          const elapsed = performance.now() - started;
          setProgressPct(Math.min(99, Math.round((elapsed / totalMs) * 100)));
          if (elapsed >= totalMs) {
            window.clearInterval(timer);
            recorder.stop();
            resolve();
          }
        }, 120);
      });

      const blob = await blobPromise;
      setProgressPct(100);
      const ext = blob.type.includes("mp4") ? "mp4" : "webm";
      const filename = `frost-and-fizz-${(recipientName.trim() || "greeting").toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${durationSec}s.${ext}`;
      triggerDownload(blob, filename);
      notify({
        title: "Video greeting exported",
        description: `Downloaded ${filename} (${Math.round(blob.size / 1024)} KB).`,
        tone: "success",
      });
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Video export failed.";
      setExportError(msg);
      notify({ title: "Video export failed", description: msg, tone: "error" });
    } finally {
      setBusyMode(null);
      setExportStatus(null);
    }
  };

  const handleUseInGift = async () => {
    setBusyMode("attach-gif");
    setExportError(null);
    setExportStatus("Preparing greeting & uploading to Neon Object Storage...");
    try {
      const blob = lastExportBlob ?? (await generateGifBlob());
      const isVideo = blob.type.startsWith("video/");
      const ext = isVideo ? (blob.type.includes("mp4") ? "mp4" : "webm") : "gif";
      await uploadAndAttachToGiftDraft({
        blob,
        filename: `greeting-${Date.now()}.${ext}`,
        mediaKind: isVideo ? "video" : "gif",
        caption: message.trim() || "Animated Festive Greeting",
        templateId: "magical-gift-boxes",
        recipientName,
        senderName,
        occasion:
          templateId === "champagne-new-year"
            ? "New Year’s Eve"
            : "Christmas 2026",
      });
      notify({
        title: "Greeting saved to Neon Object Storage",
        description: "Attached directly to your Gift Creator Studio draft.",
        tone: "success",
      });
      router.push("/create/step-2");
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : "Could not attach greeting.";
      setExportError(msg);
      notify({ title: "Attach failed", description: msg, tone: "error" });
    } finally {
      setBusyMode(null);
      setExportStatus(null);
    }
  };

  return (
    <Container className="pt-16 pb-20 sm:pt-24 sm:pb-28">
      <div className="mb-10 max-w-3xl space-y-3">
        <p className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.2em] text-champagne-gold uppercase">
          <Film className="h-3.5 w-3.5" aria-hidden="true" />
          Signature Experience · GIF &amp; Video Greeting Maker
        </p>
        <h1 className="font-serif text-4xl font-semibold text-snow-white sm:text-5xl">
          Create an Animated{" "}
          <span className="italic text-champagne-gold">Holiday Greeting</span>
        </h1>
        <p className="text-sm leading-relaxed text-warm-ivory/80 sm:text-base">
          Personalize a cinematic winter greeting card, preview it live, and
          export a genuine looping animated GIF or up to a 60-second video
          greeting—or attach it directly to your Frost &amp; Fizz gift.
        </p>
      </div>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Left: Live Animated Canvas Stage (sticky on desktop so edits stay visible) */}
        <div className="min-w-0 space-y-4 lg:sticky lg:top-24 lg:col-span-7">
          <Card variant="elevated" className="space-y-4 p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-[11px] tracking-widest text-champagne-gold uppercase">
                  Live Greeting Stage · 720 × 480
                </span>
                <span className="hidden rounded-full border border-champagne-gold/25 bg-midnight-forest/80 px-2.5 py-0.5 font-mono text-[10px] tracking-wider text-warm-ivory/75 uppercase sm:inline-block">
                  GIF89a · Up to 60s Video
                </span>
              </div>
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-champagne-gold/35 bg-midnight-forest/80 px-3 py-1 text-xs font-medium text-warm-ivory hover:border-champagne-gold"
              >
                {playing ? (
                  <>
                    <Pause className="h-3.5 w-3.5 text-champagne-gold" aria-hidden="true" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 text-champagne-gold" aria-hidden="true" />
                    Play
                  </>
                )}
              </button>
            </div>

            <div className="overflow-hidden rounded-xl border border-champagne-gold/30 bg-midnight-navy shadow-2xl">
              <canvas
                ref={canvasRef}
                data-testid="gif-video-canvas"
                aria-label="Animated festive greeting live preview"
                className="block aspect-[3/2] w-full"
              />
            </div>

            {exportStatus && (
              <div className="space-y-1.5 rounded-xl border border-champagne-gold/25 bg-midnight-forest/80 p-3">
                <div className="flex items-center justify-between text-xs text-warm-ivory">
                  <span>{exportStatus}</span>
                  <span className="font-mono text-champagne-gold">{progressPct}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-deep-evergreen">
                  <div
                    className="h-full bg-champagne-gold transition-all duration-150"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            )}

            {exportError && (
              <p role="alert" className="text-xs font-medium text-champagne-gold">
                {exportError}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                variant="primary"
                loading={busyMode === "gif"}
                disabled={busyMode !== null}
                leftIcon={<Download className="h-4 w-4" aria-hidden="true" />}
                onClick={handleExportGif}
              >
                Export Animated GIF
              </Button>
              <Button
                variant="secondary"
                loading={busyMode === "video"}
                disabled={busyMode !== null}
                leftIcon={<Video className="h-4 w-4" aria-hidden="true" />}
                onClick={handleExportVideo}
              >
                Record {durationSec}s Video
              </Button>
              <Button
                variant="burgundy"
                loading={busyMode === "attach-gif"}
                disabled={busyMode !== null}
                leftIcon={<Gift className="h-4 w-4" aria-hidden="true" />}
                onClick={handleUseInGift}
              >
                Use in a Gift
              </Button>
            </div>

            {lastExportUrl && (
              <div className="space-y-2 rounded-xl border border-champagne-gold/25 bg-midnight-forest/65 p-4">
                <p className="inline-flex items-center gap-1.5 text-xs font-medium text-champagne-gold">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Ready to play ({lastExportMime})
                </p>
                {lastExportMime?.startsWith("video/") ? (
                  <video
                    src={lastExportUrl}
                    controls
                    playsInline
                    className="max-h-48 w-full rounded-lg border border-champagne-gold/20"
                  />
                ) : (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={lastExportUrl}
                    alt="Exported animated festive GIF"
                    className="max-h-48 rounded-lg border border-champagne-gold/20"
                  />
                )}
              </div>
            )}
          </Card>
        </div>

        {/* Right: Greeting Configuration */}
        <div className="min-w-0 space-y-6 lg:col-span-5">
          <Card variant="elevated" className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-snow-white">
              1. Choose Greeting Template
            </h2>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setTemplateId(tpl.id)}
                  aria-pressed={templateId === tpl.id}
                  className={cn(
                    "cursor-pointer rounded-xl border p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-gold",
                    templateId === tpl.id
                      ? "border-champagne-gold bg-champagne-gold/15 text-snow-white"
                      : "border-champagne-gold/25 bg-midnight-forest/70 text-warm-ivory/80 hover:border-champagne-gold/55",
                  )}
                >
                  <p className="text-xs font-semibold text-snow-white">
                    {tpl.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-warm-ivory/65">
                    {tpl.subtitle}
                  </p>
                </button>
              ))}
            </div>
          </Card>

          <Card variant="elevated" className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-snow-white">
              2. Personalize Message
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Input
                label="Recipient Name"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="Elena"
              />
              <Input
                label="Your Name"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="Clara"
              />
            </div>
            <Textarea
              label="Greeting Message"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your holiday wish..."
            />
          </Card>

          <Card variant="elevated" className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-snow-white">
              3. Motion, Decorations &amp; Duration
            </h2>

            <div className="space-y-2">
              <p className="font-mono text-[11px] tracking-widest text-champagne-gold uppercase">
                Animation Style
              </p>
              <div className="flex flex-wrap gap-2">
                {ANIMATION_STYLES.map((style) => (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => setAnimationStyle(style.id)}
                    aria-pressed={animationStyle === style.id}
                    className={cn(
                      "cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                      animationStyle === style.id
                        ? "border-champagne-gold bg-champagne-gold text-midnight-forest"
                        : "border-champagne-gold/30 bg-midnight-forest/65 text-warm-ivory/80 hover:border-champagne-gold",
                    )}
                  >
                    {style.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="font-mono text-[11px] tracking-widest text-champagne-gold uppercase">
                Video Greeting Length (Up to 60s Limit)
              </p>
              <div className="flex flex-wrap gap-2">
                {VIDEO_DURATIONS_SEC.map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setDurationSec(sec)}
                    aria-pressed={durationSec === sec}
                    className={cn(
                      "cursor-pointer rounded-full border px-3 py-1 text-xs font-mono transition-colors",
                      durationSec === sec
                        ? "border-champagne-gold bg-velvet-burgundy text-snow-white"
                        : "border-champagne-gold/25 bg-midnight-forest/65 text-warm-ivory/80 hover:border-champagne-gold",
                    )}
                  >
                    {sec}s
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-4 pt-1 text-xs text-warm-ivory/85">
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={showOrnaments}
                  onChange={(e) => setShowOrnaments(e.target.checked)}
                  className="accent-champagne-gold"
                />
                Hanging Ornaments
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={showSparkles}
                  onChange={(e) => setShowSparkles(e.target.checked)}
                  className="accent-champagne-gold"
                />
                Golden Star Crest
              </label>
            </div>

            <p className="flex items-center gap-1.5 text-[11px] text-warm-ivory/60">
              <Sparkles className="h-3.5 w-3.5 text-champagne-gold" aria-hidden="true" />
              GIF89a encoding and WebM/MP4 recording run locally in your browser.
            </p>
          </Card>
        </div>
      </div>
    </Container>
  );
}

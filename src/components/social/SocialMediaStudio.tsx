"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Image as ImageIcon, Sparkles, Upload } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import {
  FRAME_CATEGORIES,
  NEW_YEAR_FRAMES,
  getFrameById,
  type FrameCategory,
  type NewYearFrame,
} from "@/lib/social/frameCatalog";

interface FormatPreset {
  id: string;
  label: string;
  platform: string;
  w: number;
  h: number;
}

const FORMATS: FormatPreset[] = [
  { id: "ig-story", label: "Instagram Story", platform: "1080 × 1920", w: 1080, h: 1920 },
  { id: "ig-post", label: "Instagram Post", platform: "1080 × 1080", w: 1080, h: 1080 },
  { id: "ig-portrait", label: "Portrait Card", platform: "1080 × 1350", w: 1080, h: 1350 },
  { id: "whatsapp", label: "WhatsApp Status", platform: "1080 × 1920", w: 1080, h: 1920 },
  { id: "facebook", label: "Facebook Post", platform: "1200 × 630", w: 1200, h: 630 },
];

const FILTERS = [
  { id: "none", label: "Clean", css: "none" },
  { id: "warm", label: "Warm Gold", css: "sepia(0.18) saturate(1.18) brightness(1.02)" },
  { id: "celestial", label: "Celestial", css: "contrast(1.08) saturate(1.15) hue-rotate(-8deg)" },
  { id: "mono", label: "Classic B&W", css: "grayscale(1) contrast(1.12)" },
] as const;

function drawFireworkBurst(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string,
  rays = 22,
) {
  ctx.save();
  ctx.strokeStyle = color;
  for (let i = 0; i < rays; i += 1) {
    const a = (Math.PI * 2 * i) / rays;
    const len = radius * (i % 2 === 0 ? 1 : 0.62);
    ctx.globalAlpha = i % 2 === 0 ? 0.55 : 0.35;
    ctx.lineWidth = i % 2 === 0 ? 2.4 : 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * radius * 0.14, cy + Math.sin(a) * radius * 0.14);
    ctx.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len);
    ctx.stroke();

    ctx.globalAlpha = 0.75;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * len, cy + Math.sin(a) * len, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawFrameArtwork(
  ctx: CanvasRenderingContext2D,
  frame: NewYearFrame,
  w: number,
  h: number,
) {
  const minSide = Math.min(w, h);
  const pad = minSide * 0.055;

  switch (frame.style) {
    case "filigree": {
      ctx.strokeStyle = frame.accent;
      ctx.lineWidth = Math.max(2, minSide * 0.004);
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
      ctx.globalAlpha = 0.4;
      ctx.strokeRect(pad + 16, pad + 16, w - (pad + 16) * 2, h - (pad + 16) * 2);
      ctx.globalAlpha = 1;
      // Gilded corner diamonds
      for (const [cx, cy] of [
        [pad, pad],
        [w - pad, pad],
        [pad, h - pad],
        [w - pad, h - pad],
      ] as const) {
        ctx.fillStyle = frame.accent;
        ctx.beginPath();
        ctx.moveTo(cx, cy - 12);
        ctx.lineTo(cx + 12, cy);
        ctx.lineTo(cx, cy + 12);
        ctx.lineTo(cx - 12, cy);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }
    case "velvet-arch": {
      ctx.strokeStyle = frame.accent;
      ctx.lineWidth = 3;
      const archX = pad * 1.1;
      const archW = w - archX * 2;
      const r = archW / 2;
      ctx.beginPath();
      ctx.moveTo(archX, h - pad);
      ctx.lineTo(archX, pad + r * 0.55);
      ctx.quadraticCurveTo(w / 2, pad * 0.4, w - archX, pad + r * 0.55);
      ctx.lineTo(w - archX, h - pad);
      ctx.closePath();
      ctx.stroke();
      break;
    }
    case "black-tie": {
      ctx.strokeStyle = frame.accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.49, minSide * 0.39, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 12; i += 1) {
        const a = (Math.PI * 2 * i) / 12 - Math.PI / 2;
        const r1 = minSide * 0.35;
        const r2 = minSide * 0.39;
        ctx.beginPath();
        ctx.moveTo(w / 2 + Math.cos(a) * r1, h * 0.49 + Math.sin(a) * r1);
        ctx.lineTo(w / 2 + Math.cos(a) * r2, h * 0.49 + Math.sin(a) * r2);
        ctx.stroke();
      }
      break;
    }
    case "champagne-bokeh": {
      for (let i = 0; i < 22; i += 1) {
        const bx = ((i * 173) % 100) * (w / 100);
        const by = ((i * 257) % 100) * (h / 100);
        const br = minSide * (0.04 + (i % 4) * 0.025);
        const g = ctx.createRadialGradient(bx, by, 0, bx, by, br);
        g.addColorStop(0, "rgba(243, 217, 153, 0.22)");
        g.addColorStop(1, "rgba(243, 217, 153, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = frame.accent;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
      break;
    }
    case "skyline": {
      drawFireworkBurst(ctx, w * 0.24, h * 0.2, minSide * 0.14, frame.accent, 20);
      drawFireworkBurst(ctx, w * 0.78, h * 0.18, minSide * 0.11, frame.secondary, 16);
      ctx.fillStyle = "rgba(3, 5, 12, 0.72)";
      const base = h;
      const bars = 18;
      const bw = w / bars;
      for (let i = 0; i < bars; i += 1) {
        const bh = h * (0.08 + ((i * 37) % 11) * 0.012);
        ctx.fillRect(i * bw, base - bh, bw - 2, bh);
      }
      break;
    }
    case "fireworks": {
      drawFireworkBurst(ctx, w * 0.2, h * 0.22, minSide * 0.16, frame.accent, 24);
      drawFireworkBurst(ctx, w * 0.82, h * 0.28, minSide * 0.14, frame.secondary, 18);
      drawFireworkBurst(ctx, w * 0.52, h * 0.14, minSide * 0.1, "#FFFDF9", 14);
      drawFireworkBurst(ctx, w * 0.18, h * 0.82, minSide * 0.11, frame.secondary, 16);
      break;
    }
    case "aurora": {
      const wave = ctx.createLinearGradient(0, h * 0.1, w, h * 0.55);
      wave.addColorStop(0, "rgba(92,225,218,0.28)");
      wave.addColorStop(0.5, "rgba(167,139,250,0.24)");
      wave.addColorStop(1, "rgba(92,225,218,0)");
      ctx.fillStyle = wave;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.35);
      ctx.bezierCurveTo(w * 0.3, h * 0.12, w * 0.68, h * 0.52, w, h * 0.2);
      ctx.lineTo(w, 0);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = frame.accent;
      ctx.lineWidth = 2;
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
      break;
    }
    case "hourglass": {
      ctx.strokeStyle = frame.accent;
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.24, minSide * 0.085, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(w / 2 - 26, h * 0.24 - 34);
      ctx.lineTo(w / 2 + 26, h * 0.24 - 34);
      ctx.lineTo(w / 2, h * 0.24);
      ctx.lineTo(w / 2 + 26, h * 0.24 + 34);
      ctx.lineTo(w / 2 - 26, h * 0.24 + 34);
      ctx.closePath();
      ctx.stroke();
      ctx.globalAlpha = 1;
      break;
    }
    case "romantic-glow":
    case "cinema-dark": {
      const halo = ctx.createRadialGradient(w / 2, h * 0.48, minSide * 0.05, w / 2, h * 0.48, minSide * 0.55);
      halo.addColorStop(0, "rgba(242,198,184,0.22)");
      halo.addColorStop(1, "rgba(242,198,184,0)");
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = frame.accent;
      ctx.globalAlpha = 0.6;
      ctx.lineWidth = 2;
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
      ctx.globalAlpha = 1;
      break;
    }
    case "scrapbook": {
      ctx.strokeStyle = frame.accent;
      ctx.lineWidth = 3;
      ctx.setLineDash([12, 8]);
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
      ctx.setLineDash([]);
      // Top decorative tape strip
      ctx.fillStyle = "rgba(229,197,131,0.35)";
      ctx.fillRect(w / 2 - minSide * 0.14, pad - 14, minSide * 0.28, 28);
      break;
    }
    case "collage-grid": {
      ctx.strokeStyle = frame.accent;
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.5;
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
      ctx.beginPath();
      ctx.moveTo(pad, h * 0.3);
      ctx.lineTo(w - pad, h * 0.3);
      ctx.moveTo(pad, h * 0.74);
      ctx.lineTo(w - pad, h * 0.74);
      ctx.stroke();
      ctx.globalAlpha = 1;
      break;
    }
    case "magazine": {
      ctx.fillStyle = frame.accent;
      ctx.fillRect(pad, pad + 6, w - pad * 2, 4);
      ctx.font = `600 ${Math.round(minSide * 0.024)}px monospace`;
      ctx.textAlign = "left";
      ctx.fillText("ISSUE NO. 2027", pad, pad + 42);
      ctx.textAlign = "right";
      ctx.fillText("MIDNIGHT EDITION", w - pad, pad + 42);
      ctx.textAlign = "center";
      break;
    }
    case "film-poster": {
      ctx.strokeStyle = frame.accent;
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.45;
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
      ctx.globalAlpha = 1;
      ctx.fillStyle = frame.secondary;
      ctx.font = `500 ${Math.round(minSide * 0.02)}px monospace`;
      ctx.textAlign = "center";
      ctx.fillText("A NIGHT TO REMEMBER · WRITTEN BY YOU · DIRECTED BY 2027", w / 2, h - pad - 24);
      break;
    }
    case "polaroid": {
      ctx.fillStyle = "#161B2A";
      ctx.strokeStyle = frame.accent;
      ctx.lineWidth = 2.5;
      ctx.fillRect(pad, pad, w - pad * 2, h - pad * 2);
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
      ctx.strokeStyle = "rgba(229,197,131,0.35)";
      ctx.strokeRect(pad + 34, pad + 34, w - (pad + 34) * 2, h * 0.68);
      break;
    }
    case "editorial-page": {
      ctx.strokeStyle = frame.accent;
      ctx.lineWidth = 3;
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
      ctx.globalAlpha = 0.4;
      ctx.strokeRect(pad + 14, pad + 14, w - (pad + 14) * 2, h - (pad + 14) * 2);
      ctx.globalAlpha = 1;
      break;
    }
  }
}

export function SocialMediaStudio() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [format, setFormat] = useState<FormatPreset>(FORMATS[0]!);
  const [categoryFilter, setCategoryFilter] = useState<FrameCategory | "All">("All");
  const [frameId, setFrameId] = useState<string>(NEW_YEAR_FRAMES[0]!.id);
  const [filterId, setFilterId] = useState<(typeof FILTERS)[number]["id"]>("none");
  const [headline, setHeadline] = useState("Happy New Year 2027");
  const [subtext, setSubtext] = useState("Give more than a wish. Give a memory.");
  const [sender, setSender] = useState("With gratitude");
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [photoEl, setPhotoEl] = useState<HTMLImageElement | null>(null);
  const [photoZoom, setPhotoZoom] = useState(1);
  const [photoOffsetX, setPhotoOffsetX] = useState(0);
  const [photoOffsetY, setPhotoOffsetY] = useState(0);
  const [exportFormat, setExportFormat] = useState<"png" | "jpeg">("png");
  const [fontsVersion, setFontsVersion] = useState(0);

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("frame");
    if (requested && NEW_YEAR_FRAMES.some((f) => f.id === requested)) {
      setFrameId(requested);
    }
    if (typeof document !== "undefined" && "fonts" in document) {
      document.fonts.ready.then(() => setFontsVersion((v) => v + 1));
    }
  }, []);

  const frame = getFrameById(frameId);
  const filter = FILTERS.find((f) => f.id === filterId) ?? FILTERS[0];
  const visibleFrames =
    categoryFilter === "All"
      ? NEW_YEAR_FRAMES
      : NEW_YEAR_FRAMES.filter((f) => f.category === categoryFilter);

  useEffect(() => {
    if (!photoUrl) {
      setPhotoEl(null);
      return;
    }
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => setPhotoEl(img);
    img.src = photoUrl;
    return () => {
      img.onload = null;
    };
  }, [photoUrl]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = format.w;
    canvas.height = format.h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { w, h } = format;
    const minSide = Math.min(w, h);

    // Rich multi-stop backdrop gradient
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, frame.bg1);
    grad.addColorStop(0.55, frame.bg2);
    grad.addColorStop(1, frame.bg3);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Optional uploaded photo with user zoom & pan
    if (photoEl) {
      ctx.save();
      ctx.filter = filter.css;
      const baseScale = Math.max(w / photoEl.width, h / photoEl.height);
      const scale = baseScale * photoZoom;
      const dw = photoEl.width * scale;
      const dh = photoEl.height * scale;
      const dx = (w - dw) / 2 + (photoOffsetX / 100) * (w * 0.25);
      const dy = (h - dh) / 2 + (photoOffsetY / 100) * (h * 0.25);
      ctx.drawImage(photoEl, dx, dy, dw, dh);
      ctx.restore();

      const overlay = ctx.createLinearGradient(0, 0, 0, h);
      overlay.addColorStop(0, "rgba(3,5,12,0.42)");
      overlay.addColorStop(0.5, "rgba(3,5,12,0.52)");
      overlay.addColorStop(1, "rgba(3,5,12,0.82)");
      ctx.fillStyle = overlay;
      ctx.fillRect(0, 0, w, h);
    }

    // Subtle background starlight dust (skip on light ivory journal)
    if (!frame.lightMode) {
      for (let i = 0; i < 46; i += 1) {
        const px = ((i * 197) % 100) * (w / 100);
        const py = ((i * 311) % 100) * (h / 100);
        ctx.fillStyle = "rgba(229,197,131,0.25)";
        ctx.beginPath();
        ctx.arc(px, py, (i % 3) + 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Frame-specific bespoke artwork
    drawFrameArtwork(ctx, frame, w, h);

    const textColor = photoEl ? "#FFFDF9" : frame.text;
    const accentColor = photoEl ? "#F0CE8A" : frame.accent;

    ctx.textAlign = "center";
    ctx.fillStyle = accentColor;
    ctx.font = `600 ${Math.round(minSide * 0.028)}px "Source Code Pro", monospace`;
    ctx.fillText("2026  →  2027", w / 2, frame.style === "hourglass" ? h * 0.34 : h * 0.22);

    // Category-tuned headline font (Bodoni Moda for luxury/cinematic, DM Serif Display for romantic/editorial)
    const isDisplay =
      frame.category === "Midnight Luxury" || frame.category === "Cinematic Celebration";
    const headlineFontFamily = isDisplay
      ? '"Bodoni Moda", Georgia, serif'
      : '"DM Serif Display", Georgia, serif';
    const headlineSize = Math.round(minSide * (isDisplay ? 0.095 : 0.092));

    ctx.fillStyle = textColor;
    ctx.font = `${isDisplay ? "600" : "400"} ${headlineSize}px ${headlineFontFamily}`;
    const words = headline.split(" ");
    const lines: string[] = [];
    let current = "";
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > w * 0.78 && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);

    const startY = h * 0.48 - ((lines.length - 1) * headlineSize * 0.56) / 2;
    lines.forEach((line, idx) => {
      ctx.fillText(line, w / 2, startY + idx * headlineSize * 1.1);
    });

    // Editorial subtitle in Cormorant Garamond
    ctx.fillStyle = textColor;
    ctx.globalAlpha = 0.9;
    ctx.font = `italic 500 ${Math.round(minSide * 0.04)}px "Cormorant Garamond", Georgia, serif`;
    ctx.fillText(subtext.slice(0, 74), w / 2, h * 0.65);
    ctx.globalAlpha = 1;

    // Handwritten signature in Great Vibes
    ctx.fillStyle = accentColor;
    ctx.font = `400 ${Math.round(minSide * 0.068)}px "Great Vibes", Georgia, cursive`;
    ctx.fillText(sender || "With Warmth", w / 2, h * 0.76);

    // Subtle brand mark
    ctx.globalAlpha = 0.68;
    ctx.fillStyle = textColor;
    ctx.font = `500 ${Math.round(minSide * 0.019)}px "Source Code Pro", monospace`;
    ctx.fillText("THE NEW YEAR GIFT · 2027", w / 2, h * 0.87);
    ctx.globalAlpha = 1;
  }, [format, frame, filter, headline, subtext, sender, photoEl, photoZoom, photoOffsetX, photoOffsetY, fontsVersion]);

  const handlePhotoUpload = (file: File | undefined) => {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPhotoUrl(reader.result);
        setPhotoZoom(1);
        setPhotoOffsetX(0);
        setPhotoOffsetY(0);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleExport = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const mime = exportFormat === "png" ? "image/png" : "image/jpeg";
    const dataUrl = canvas.toDataURL(mime, 0.94);
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = `new-year-2027-${frame.id}-${format.id}.${exportFormat}`;
    link.click();
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1.05fr_1fr] lg:items-start">
      <div className="ny-glass-panel space-y-5 rounded-3xl p-6">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-[0.18em] text-champagne-gold">
            Platform Format
          </label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {FORMATS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFormat(f)}
                className={`cursor-pointer rounded-xl border px-3 py-2 text-left text-xs transition ${
                  format.id === f.id
                    ? "border-champagne-gold bg-champagne-gold/15 text-snow-white"
                    : "border-champagne-gold/20 bg-[#070B18]/70 text-soft-silver/80 hover:border-champagne-gold/50"
                }`}
              >
                <div className="font-semibold">{f.label}</div>
                <div className="font-mono text-[10px] opacity-75">{f.platform}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-semibold uppercase tracking-[0.18em] text-champagne-gold">
              16 Designer New Year Frames
            </label>
            <span className="font-mono text-[10px] text-luminous-turquoise">
              {visibleFrames.length} shown
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(["All", ...FRAME_CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`cursor-pointer rounded-full border px-2.5 py-1 text-[10px] font-medium transition ${
                  categoryFilter === cat
                    ? "border-luminous-turquoise bg-luminous-turquoise/15 text-luminous-turquoise"
                    : "border-champagne-gold/20 text-soft-silver/75 hover:border-champagne-gold/50"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="grid max-h-[210px] grid-cols-2 gap-2 overflow-y-auto pr-1">
            {visibleFrames.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFrameId(f.id)}
                className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-xs transition ${
                  frameId === f.id
                    ? "border-champagne-gold bg-champagne-gold/15 text-snow-white"
                    : "border-champagne-gold/20 bg-[#070B18]/70 text-soft-silver/80 hover:border-champagne-gold/45"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="h-5 w-5 shrink-0 rounded-full border border-white/25"
                  style={{ background: `linear-gradient(135deg, ${f.bg2}, ${f.accent})` }}
                />
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{f.name}</span>
                  <span className="block truncate text-[10px] opacity-65">{f.category}</span>
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <Input
            id="social-headline"
            aria-label="Headline"
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            maxLength={60}
            placeholder="Headline"
          />
          <Textarea
            id="social-subtext"
            aria-label="Subtext"
            rows={2}
            value={subtext}
            onChange={(e) => setSubtext(e.target.value)}
            maxLength={100}
            placeholder="Subtext"
          />
          <Input
            id="social-sender"
            aria-label="Signature"
            value={sender}
            onChange={(e) => setSender(e.target.value)}
            maxLength={40}
            placeholder="Signature"
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-[0.18em] text-champagne-gold">
            Photo &amp; Framing (Optional)
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-champagne-gold/35 bg-[#070B18]/80 px-4 py-2 text-xs font-medium text-warm-ivory hover:border-champagne-gold">
              <Upload className="h-3.5 w-3.5 text-champagne-gold" aria-hidden="true" />
              Upload Photo
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => handlePhotoUpload(e.target.files?.[0])}
              />
            </label>
            {photoUrl && (
              <button
                type="button"
                onClick={() => setPhotoUrl(null)}
                className="cursor-pointer rounded-full border border-white/20 px-3 py-1.5 text-xs text-soft-silver hover:text-snow-white"
              >
                Remove
              </button>
            )}
          </div>
          {photoUrl && (
            <div className="space-y-2 pt-1">
              <div className="flex flex-wrap gap-1.5">
                {FILTERS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFilterId(f.id)}
                    className={`cursor-pointer rounded-full border px-3 py-1 text-[11px] ${
                      filterId === f.id
                        ? "border-luminous-turquoise bg-luminous-turquoise/15 text-luminous-turquoise"
                        : "border-champagne-gold/20 text-soft-silver/80"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-3 text-[10px] text-soft-silver/80">
                <label className="space-y-1">
                  <span>Zoom {photoZoom.toFixed(1)}×</span>
                  <input type="range" min={1} max={2.2} step={0.1} value={photoZoom} onChange={(e) => setPhotoZoom(Number(e.target.value))} className="w-full accent-[#E5C583]" />
                </label>
                <label className="space-y-1">
                  <span>Pan X</span>
                  <input type="range" min={-100} max={100} step={5} value={photoOffsetX} onChange={(e) => setPhotoOffsetX(Number(e.target.value))} className="w-full accent-[#E5C583]" />
                </label>
                <label className="space-y-1">
                  <span>Pan Y</span>
                  <input type="range" min={-100} max={100} step={5} value={photoOffsetY} onChange={(e) => setPhotoOffsetY(Number(e.target.value))} className="w-full accent-[#E5C583]" />
                </label>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-champagne-gold/15 pt-4">
          <select
            aria-label="Export format"
            value={exportFormat}
            onChange={(e) => setExportFormat(e.target.value as "png" | "jpeg")}
            className="rounded-full border border-champagne-gold/30 bg-[#070B18] px-3 py-2 text-xs text-warm-ivory"
          >
            <option value="png">PNG (Lossless)</option>
            <option value="jpeg">JPEG (Compact)</option>
          </select>
          <Button type="button" onClick={handleExport} className="gap-2">
            <Download className="h-4 w-4" aria-hidden="true" />
            Download {format.platform}
          </Button>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center rounded-3xl border border-champagne-gold/20 bg-[#03050C]/75 p-6">
        <div className="mb-3 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-soft-silver/75">
          <ImageIcon className="h-3.5 w-3.5 text-champagne-gold" aria-hidden="true" />
          {frame.name} · {format.platform}
        </div>
        <canvas
          ref={canvasRef}
          aria-label="Social media card preview canvas"
          className="max-h-[580px] w-auto max-w-full rounded-2xl border border-champagne-gold/25 shadow-2xl"
        />
        <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-soft-silver/65">
          <Sparkles className="h-3.5 w-3.5 text-champagne-gold" aria-hidden="true" />
          {frame.tagline} · Rendered at {format.w}×{format.h}px.
        </p>
      </div>
    </div>
  );
}

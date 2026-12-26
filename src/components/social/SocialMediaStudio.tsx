"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Image as ImageIcon, Sparkles, Upload } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";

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

const THEMES = [
  { id: "midnight", name: "Midnight Gold", bg1: "#070B18", bg2: "#16213E", accent: "#E5C583", text: "#FFFDF9" },
  { id: "violet", name: "Celestial Violet", bg1: "#1D1338", bg2: "#070B18", accent: "#E5C583", text: "#F8F4EC" },
  { id: "aurora", name: "Aurora Turquoise", bg1: "#04161E", bg2: "#070B18", accent: "#4AD8D2", text: "#FFFDF9" },
  { id: "ivory", name: "Champagne Editorial", bg1: "#F8F4EC", bg2: "#E7DAC0", accent: "#8C6D32", text: "#0B1020" },
] as const;

const FILTERS = [
  { id: "none", label: "Clean", css: "none" },
  { id: "warm", label: "Warm Gold", css: "sepia(0.18) saturate(1.18) brightness(1.02)" },
  { id: "celestial", label: "Celestial", css: "contrast(1.08) saturate(1.15) hue-rotate(-8deg)" },
  { id: "mono", label: "Classic B&W", css: "grayscale(1) contrast(1.12)" },
] as const;

export function SocialMediaStudio() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [format, setFormat] = useState<FormatPreset>(FORMATS[0]!);
  const [themeId, setThemeId] = useState<(typeof THEMES)[number]["id"]>("midnight");
  const [filterId, setFilterId] = useState<(typeof FILTERS)[number]["id"]>("none");
  const [headline, setHeadline] = useState("Happy New Year 2027");
  const [subtext, setSubtext] = useState("Give more than a wish. Give a memory.");
  const [sender, setSender] = useState("With gratitude");
  const [showFrame, setShowFrame] = useState(true);
  const [showYearBadge, setShowYearBadge] = useState(true);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [photoEl, setPhotoEl] = useState<HTMLImageElement | null>(null);
  const [exportFormat, setExportFormat] = useState<"png" | "jpeg">("png");

  const theme = THEMES.find((t) => t.id === themeId) ?? THEMES[0];
  const filter = FILTERS.find((f) => f.id === filterId) ?? FILTERS[0];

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

    // Gradient backdrop
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, theme.bg1);
    grad.addColorStop(1, theme.bg2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle decorative starlight dots
    for (let i = 0; i < 48; i += 1) {
      const px = ((i * 197) % 100) * (w / 100);
      const py = ((i * 311) % 100) * (h / 100);
      const r = (i % 3) + 1.2;
      ctx.fillStyle = theme.id === "ivory" ? "rgba(140,109,50,0.16)" : "rgba(229,197,131,0.22)";
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Optional uploaded photo cover
    if (photoEl) {
      ctx.save();
      ctx.filter = filter.css;
      const scale = Math.max(w / photoEl.width, h / photoEl.height);
      const dw = photoEl.width * scale;
      const dh = photoEl.height * scale;
      ctx.drawImage(photoEl, (w - dw) / 2, (h - dh) / 2, dw, dh);
      ctx.restore();

      const overlay = ctx.createLinearGradient(0, 0, 0, h);
      overlay.addColorStop(0, "rgba(3,5,12,0.38)");
      overlay.addColorStop(0.5, "rgba(3,5,12,0.48)");
      overlay.addColorStop(1, "rgba(3,5,12,0.78)");
      ctx.fillStyle = overlay;
      ctx.fillRect(0, 0, w, h);
    }

    // Outer luxury frame
    if (showFrame) {
      const pad = Math.min(w, h) * 0.055;
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = Math.max(2, Math.min(w, h) * 0.004);
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
      ctx.globalAlpha = 0.35;
      ctx.strokeRect(pad + 14, pad + 14, w - (pad + 14) * 2, h - (pad + 14) * 2);
      ctx.globalAlpha = 1;
    }

    // Typography
    const textColor = photoEl ? "#FFFDF9" : theme.text;
    const accentColor = photoEl ? "#E5C583" : theme.accent;

    ctx.textAlign = "center";

    if (showYearBadge) {
      ctx.fillStyle = accentColor;
      ctx.font = `600 ${Math.round(Math.min(w, h) * 0.036)}px monospace`;
      ctx.fillText("2026  →  2027", w / 2, h * 0.24);
    }

    // Wrapped headline
    const headlineSize = Math.round(Math.min(w, h) * 0.095);
    ctx.fillStyle = textColor;
    ctx.font = `600 ${headlineSize}px Georgia, serif`;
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
      ctx.fillText(line, w / 2, startY + idx * headlineSize * 1.12);
    });

    // Subtext
    ctx.fillStyle = photoEl ? "rgba(248,244,236,0.9)" : textColor;
    ctx.globalAlpha = 0.85;
    const subSize = Math.round(Math.min(w, h) * 0.034);
    ctx.font = `400 ${subSize}px system-ui, sans-serif`;
    ctx.fillText(subtext.slice(0, 72), w / 2, h * 0.68);
    ctx.globalAlpha = 1;

    // Sender signature & brand footer
    ctx.fillStyle = accentColor;
    ctx.font = `italic 500 ${Math.round(Math.min(w, h) * 0.03)}px Georgia, serif`;
    ctx.fillText(`— ${sender || "The New Year Gift"}`, w / 2, h * 0.79);

    ctx.globalAlpha = 0.65;
    ctx.fillStyle = textColor;
    ctx.font = `500 ${Math.round(Math.min(w, h) * 0.02)}px monospace`;
    ctx.fillText("THE NEW YEAR GIFT", w / 2, h * 0.89);
    ctx.globalAlpha = 1;
  }, [format, theme, filter, headline, subtext, sender, showFrame, showYearBadge, photoEl]);

  const handlePhotoUpload = (file: File | undefined) => {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setPhotoUrl(reader.result);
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
    link.download = `new-year-2027-${format.id}.${exportFormat}`;
    link.click();
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.15fr] lg:items-start">
      <div className="ny-card-glass space-y-5 rounded-3xl border border-champagne-gold/20 bg-[#0E1A36]/65 p-6 backdrop-blur-md">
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

        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-[0.18em] text-champagne-gold">
            Palette Theme
          </label>
          <div className="grid grid-cols-2 gap-2">
            {THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setThemeId(t.id)}
                className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs transition ${
                  themeId === t.id
                    ? "border-champagne-gold bg-champagne-gold/15 text-snow-white"
                    : "border-champagne-gold/20 bg-[#070B18]/70 text-soft-silver/80"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="h-4 w-4 rounded-full border border-white/25"
                  style={{ background: `linear-gradient(135deg, ${t.bg1}, ${t.accent})` }}
                />
                {t.name}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <label htmlFor="social-headline" className="mb-1 block text-xs text-soft-silver/80">
              Headline
            </label>
            <Input
              id="social-headline"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              maxLength={60}
            />
          </div>
          <div>
            <label htmlFor="social-subtext" className="mb-1 block text-xs text-soft-silver/80">
              Subtext
            </label>
            <Textarea
              id="social-subtext"
              rows={2}
              value={subtext}
              onChange={(e) => setSubtext(e.target.value)}
              maxLength={100}
            />
          </div>
          <div>
            <label htmlFor="social-sender" className="mb-1 block text-xs text-soft-silver/80">
              Signature
            </label>
            <Input
              id="social-sender"
              value={sender}
              onChange={(e) => setSender(e.target.value)}
              maxLength={40}
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-[0.18em] text-champagne-gold">
            Background Photo (Optional)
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
                Remove Photo
              </button>
            )}
          </div>
          {photoUrl && (
            <div className="flex flex-wrap gap-2 pt-1">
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
          )}
        </div>

        <div className="flex flex-wrap gap-4 text-xs text-soft-silver/90">
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={showFrame}
              onChange={(e) => setShowFrame(e.target.checked)}
              className="accent-[#E5C583]"
            />
            Luxury Gold Frame
          </label>
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={showYearBadge}
              onChange={(e) => setShowYearBadge(e.target.checked)}
              className="accent-[#E5C583]"
            />
            2026 → 2027 Badge
          </label>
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
          Live Exact-Pixel Preview ({format.platform})
        </div>
        <canvas
          ref={canvasRef}
          aria-label="Social media card preview canvas"
          className="max-h-[560px] w-auto max-w-full rounded-2xl border border-champagne-gold/25 shadow-2xl"
        />
        <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-soft-silver/65">
          <Sparkles className="h-3.5 w-3.5 text-champagne-gold" aria-hidden="true" />
          Rendered directly at {format.w}×{format.h}px inside your browser.
        </p>
      </div>
    </div>
  );
}

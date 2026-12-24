"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Camera,
  Check,
  Download,
  Gift,
  ImagePlus,
  RotateCcw,
  Share2,
  Sparkles,
  Trash2,
  ZoomIn,
} from "lucide-react";
import { Container } from "@/components/design-system/Container";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { uploadAndAttachToGiftDraft } from "@/lib/creator/attachMedia";
import { cn } from "@/lib/utils/cn";

type FrameId = "evergreen-gold" | "velvet-heirloom" | "snowfall-crystal" | "holiday-collage";
type OverlayId = "none" | "snow-shimmer" | "candlelight" | "frosted-vignette";
type StickerId = "gold-star" | "velvet-bauble" | "champagne-bow" | "winter-sparkle";

interface PhotoSlot {
  url: string;
  name: string;
  img: HTMLImageElement;
}

const FRAMES: readonly { id: FrameId; label: string; subtitle: string; collage?: boolean }[] = [
  { id: "evergreen-gold", label: "Midnight Evergreen", subtitle: "Double champagne-gold fillet" },
  { id: "velvet-heirloom", label: "Velvet Heirloom", subtitle: "Burgundy gallery mat & crest" },
  { id: "snowfall-crystal", label: "Snowfall Crystal", subtitle: "Frosted silver-ivory winter frame" },
  { id: "holiday-collage", label: "Twin Holiday Collage", subtitle: "Side-by-side two-photo keepsake", collage: true },
];

const OVERLAYS: readonly { id: OverlayId; label: string }[] = [
  { id: "snow-shimmer", label: "Snowfall Shimmer" },
  { id: "candlelight", label: "Warm Candlelight" },
  { id: "frosted-vignette", label: "Frosted Vignette" },
  { id: "none", label: "Clean Portrait" },
];

const STICKERS: readonly { id: StickerId; label: string; glyph: string }[] = [
  { id: "gold-star", label: "Golden Star", glyph: "✦" },
  { id: "velvet-bauble", label: "Velvet Bauble", glyph: "●" },
  { id: "champagne-bow", label: "Champagne Crest", glyph: "❖" },
  { id: "winter-sparkle", label: "Winter Sparkles", glyph: "✧" },
];

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  zoom: number,
  panX: number,
  panY: number,
  rotationDeg: number,
) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(dx, dy, dw, dh);
  ctx.clip();

  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
  const boxRatio = dw / Math.max(1, dh);
  let drawW = dw;
  let drawH = dh;
  if (imgRatio > boxRatio) {
    drawH = dh;
    drawW = dh * imgRatio;
  } else {
    drawW = dw;
    drawH = dw / imgRatio;
  }

  drawW *= zoom;
  drawH *= zoom;

  const cx = dx + dw / 2 + (panX / 100) * dw * 0.45;
  const cy = dy + dh / 2 + (panY / 100) * dh * 0.45;

  ctx.translate(cx, cy);
  ctx.rotate((rotationDeg * Math.PI) / 180);
  ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();
}

export function PhotoStudioExperience() {
  const router = useRouter();
  const { notify } = useToast();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const primaryInputRef = useRef<HTMLInputElement | null>(null);
  const secondaryInputRef = useRef<HTMLInputElement | null>(null);
  const dragOriginRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);

  const [primaryPhoto, setPrimaryPhoto] = useState<PhotoSlot | null>(null);
  const [secondaryPhoto, setSecondaryPhoto] = useState<PhotoSlot | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [frameId, setFrameId] = useState<FrameId>("evergreen-gold");
  const [overlayId, setOverlayId] = useState<OverlayId>("snow-shimmer");
  const [activeStickers, setActiveStickers] = useState<StickerId[]>([
    "gold-star",
    "winter-sparkle",
  ]);
  const [recipientName, setRecipientName] = useState("Elena");
  const [headline, setHeadline] = useState("Merry Christmas");
  const [caption, setCaption] = useState("Warmest wishes for a luminous holiday season.");
  const [zoom, setZoom] = useState(1.05);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [rotation, setRotation] = useState(0);

  const [exporting, setExporting] = useState(false);
  const [attaching, setAttaching] = useState(false);
  const [lastExportName, setLastExportName] = useState<string | null>(null);

  const isCollage = frameId === "holiday-collage";

  const loadPhotoFile = useCallback(
    (file: File, slot: "primary" | "secondary") => {
      setUploadError(null);
      if (!ACCEPTED_TYPES.includes(file.type)) {
        setUploadError("Please upload a JPG, PNG, or WebP photograph.");
        return;
      }
      if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
        setUploadError("Photograph must be under 10 MB.");
        return;
      }

      const objectUrl = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        if (slot === "primary") {
          setPrimaryPhoto((prev) => {
            if (prev?.url) URL.revokeObjectURL(prev.url);
            return { url: objectUrl, name: file.name, img };
          });
        } else {
          setSecondaryPhoto((prev) => {
            if (prev?.url) URL.revokeObjectURL(prev.url);
            return { url: objectUrl, name: file.name, img };
          });
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        setUploadError("Could not decode that image file. Try another JPG or PNG.");
      };
      img.src = objectUrl;
    },
    [],
  );

  // Clean up object URLs on unmount
  useEffect(() => {
    return () => {
      if (primaryPhoto?.url) URL.revokeObjectURL(primaryPhoto.url);
      if (secondaryPhoto?.url) URL.revokeObjectURL(secondaryPhoto.url);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Real-time Canvas 2D compositor
  const renderComposition = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = 1200;
    const H = 900;
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }

    // 1. Frame backdrop
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    if (frameId === "velvet-heirloom") {
      bgGrad.addColorStop(0, "#3D0E1B");
      bgGrad.addColorStop(0.5, "#5C1728");
      bgGrad.addColorStop(1, "#1A0B12");
    } else if (frameId === "snowfall-crystal") {
      bgGrad.addColorStop(0, "#111827");
      bgGrad.addColorStop(0.5, "#1B2E2B");
      bgGrad.addColorStop(1, "#0E1C18");
    } else {
      bgGrad.addColorStop(0, "#10231D");
      bgGrad.addColorStop(0.55, "#18372C");
      bgGrad.addColorStop(1, "#0E1917");
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // 2. Photo viewport area(s)
    const padX = 76;
    const padTop = 76;
    const photoW = W - padX * 2;
    const photoH = 576;

    const drawPlaceholderSlot = (x: number, y: number, w: number, h: number, label: string) => {
      const slotGrad = ctx.createRadialGradient(
        x + w / 2,
        y + h * 0.42,
        20,
        x + w / 2,
        y + h / 2,
        Math.max(w, h) * 0.7,
      );
      slotGrad.addColorStop(0, "#21483A");
      slotGrad.addColorStop(1, "#0F201A");
      ctx.fillStyle = slotGrad;
      ctx.fillRect(x, y, w, h);

      ctx.strokeStyle = "rgba(216, 184, 120, 0.35)";
      ctx.setLineDash([8, 8]);
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 18, y + 18, w - 36, h - 36);
      ctx.setLineDash([]);

      ctx.fillStyle = "rgba(248, 242, 232, 0.78)";
      ctx.font = '500 26px Georgia, "Times New Roman", serif';
      ctx.textAlign = "center";
      ctx.fillText(label, x + w / 2, y + h / 2 - 8);
      ctx.fillStyle = "rgba(216, 184, 120, 0.75)";
      ctx.font = '400 16px system-ui, sans-serif';
      ctx.fillText("Upload a JPG, PNG, or WebP photograph to preview", x + w / 2, y + h / 2 + 24);
    };

    if (isCollage) {
      const gap = 24;
      const halfW = (photoW - gap) / 2;
      if (primaryPhoto) {
        drawCoverImage(ctx, primaryPhoto.img, padX, padTop, halfW, photoH, zoom, panX, panY, rotation);
      } else {
        drawPlaceholderSlot(padX, padTop, halfW, photoH, "Photo 1");
      }
      if (secondaryPhoto) {
        drawCoverImage(ctx, secondaryPhoto.img, padX + halfW + gap, padTop, halfW, photoH, zoom, -panX * 0.5, panY, 0);
      } else {
        drawPlaceholderSlot(padX + halfW + gap, padTop, halfW, photoH, "Photo 2");
      }
      ctx.strokeStyle = "rgba(216, 184, 120, 0.65)";
      ctx.lineWidth = 2;
      ctx.strokeRect(padX, padTop, halfW, photoH);
      ctx.strokeRect(padX + halfW + gap, padTop, halfW, photoH);
    } else {
      if (primaryPhoto) {
        drawCoverImage(ctx, primaryPhoto.img, padX, padTop, photoW, photoH, zoom, panX, panY, rotation);
      } else {
        drawPlaceholderSlot(padX, padTop, photoW, photoH, "Your Festive Portrait");
      }
      ctx.strokeStyle = frameId === "snowfall-crystal" ? "rgba(255, 253, 248, 0.65)" : "rgba(216, 184, 120, 0.72)";
      ctx.lineWidth = 2.5;
      ctx.strokeRect(padX, padTop, photoW, photoH);
    }

    // 3. Festive Overlays
    if (overlayId === "snow-shimmer") {
      const snowCoords = [
        [140, 120, 3.2], [290, 165, 2.2], [470, 110, 3.6], [680, 140, 2.6],
        [890, 118, 3.4], [1030, 178, 2.5], [180, 310, 2.2], [1010, 340, 3.0],
        [240, 560, 2.8], [940, 580, 3.2], [580, 200, 2.0], [770, 510, 2.6],
      ] as const;
      for (const [sx, sy, sr] of snowCoords) {
        const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, sr * 4.5);
        g.addColorStop(0, "rgba(255, 253, 248, 0.82)");
        g.addColorStop(0.5, "rgba(216, 184, 120, 0.35)");
        g.addColorStop(1, "rgba(216, 184, 120, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(sx, sy, sr * 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (overlayId === "candlelight") {
      const warm = ctx.createRadialGradient(W / 2, padTop + photoH * 0.45, 80, W / 2, padTop + photoH * 0.5, photoW * 0.65);
      warm.addColorStop(0, "rgba(216, 184, 120, 0.04)");
      warm.addColorStop(0.7, "rgba(216, 184, 120, 0.14)");
      warm.addColorStop(1, "rgba(16, 35, 29, 0.42)");
      ctx.fillStyle = warm;
      ctx.fillRect(padX, padTop, photoW, photoH);
    } else if (overlayId === "frosted-vignette") {
      const frost = ctx.createRadialGradient(W / 2, padTop + photoH / 2, photoH * 0.32, W / 2, padTop + photoH / 2, photoW * 0.62);
      frost.addColorStop(0, "rgba(255, 253, 248, 0)");
      frost.addColorStop(1, "rgba(248, 242, 232, 0.22)");
      ctx.fillStyle = frost;
      ctx.fillRect(padX, padTop, photoW, photoH);
    }

    // 4. Outer luxury double-border frame & corner filigree
    ctx.strokeStyle = frameId === "snowfall-crystal" ? "rgba(248, 242, 232, 0.5)" : "rgba(216, 184, 120, 0.55)";
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 28, W - 56, H - 56);
    ctx.strokeStyle = "rgba(216, 184, 120, 0.25)";
    ctx.lineWidth = 1;
    ctx.strokeRect(38, 38, W - 76, H - 76);

    // 5. Tasteful Festive Stickers
    if (activeStickers.includes("gold-star")) {
      ctx.fillStyle = "#D8B878";
      ctx.font = "600 34px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("✦", W / 2, 56);
    }
    if (activeStickers.includes("velvet-bauble")) {
      // Top-left & top-right miniature burgundy-gold baubles
      for (const bx of [86, W - 86]) {
        ctx.strokeStyle = "rgba(216, 184, 120, 0.6)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(bx, 30);
        ctx.lineTo(bx, 62);
        ctx.stroke();

        const bg = ctx.createRadialGradient(bx - 4, 72, 2, bx, 76, 16);
        bg.addColorStop(0, "#D8B878");
        bg.addColorStop(0.45, "#5C1728");
        bg.addColorStop(1, "#111827");
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(bx, 76, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(216, 184, 120, 0.7)";
        ctx.stroke();
      }
    }
    if (activeStickers.includes("champagne-bow")) {
      ctx.fillStyle = "#D8B878";
      ctx.font = "600 22px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("❖   FROST & FIZZ   ❖", W / 2, 854);
    }
    if (activeStickers.includes("winter-sparkle")) {
      ctx.fillStyle = "rgba(255, 253, 248, 0.85)";
      ctx.font = "400 22px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("✧", 120, 720);
      ctx.fillText("✧", W - 120, 720);
    }

    // 6. Editorial Typography Footer
    ctx.textAlign = "center";
    const recipientLine = recipientName.trim()
      ? `FOR ${recipientName.trim().toUpperCase()} · CHRISTMAS 2026`
      : "CHRISTMAS 2026 KEEPSAKE";
    ctx.fillStyle = "#D8B878";
    ctx.font = "600 15px system-ui, sans-serif";
    ctx.fillText(recipientLine, W / 2, 696);

    ctx.fillStyle = "#FFFDF8";
    ctx.font = 'italic 600 50px Georgia, "Times New Roman", serif';
    ctx.fillText(headline.trim() || "Merry Christmas", W / 2, 756);

    ctx.fillStyle = "rgba(248, 242, 232, 0.84)";
    ctx.font = "400 20px system-ui, sans-serif";
    ctx.fillText(
      (caption.trim() || "Making Your Favorite People Smile a Little Brighter.").slice(0, 80),
      W / 2,
      802,
    );
  }, [
    activeStickers,
    caption,
    frameId,
    headline,
    isCollage,
    overlayId,
    panX,
    panY,
    primaryPhoto,
    recipientName,
    rotation,
    secondaryPhoto,
    zoom,
  ]);

  useEffect(() => {
    renderComposition();
  }, [renderComposition]);

  const toggleSticker = (id: StickerId) => {
    setActiveStickers((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const exportCanvasBlob = (): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      const canvas = canvasRef.current;
      if (!canvas) {
        reject(new Error("Preview canvas is not ready."));
        return;
      }
      renderComposition();
      canvas.toBlob(
        (blob) => {
          if (!blob || blob.size === 0) {
            reject(new Error("Failed to generate portrait PNG."));
            return;
          }
          resolve(blob);
        },
        "image/png",
        0.96,
      );
    });
  };

  const handleDownload = async () => {
    setExporting(true);
    try {
      const blob = await exportCanvasBlob();
      const safeRecipient = (recipientName.trim() || "keepsake")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-");
      const filename = `frost-and-fizz-${safeRecipient}-portrait.png`;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      setLastExportName(filename);
      notify({
        title: "Portrait exported",
        description: `Downloaded ${filename} (${Math.round(blob.size / 1024)} KB).`,
        tone: "success",
      });
    } catch (error) {
      notify({
        title: "Export failed",
        description: error instanceof Error ? error.message : "Could not export image.",
        tone: "error",
      });
    } finally {
      setExporting(false);
    }
  };

  const handleShare = async () => {
    try {
      const blob = await exportCanvasBlob();
      const file = new File([blob], "frost-and-fizz-portrait.png", {
        type: "image/png",
      });
      if (
        typeof navigator !== "undefined" &&
        "share" in navigator &&
        typeof navigator.canShare === "function" &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share({
          title: `${headline} — Frost & Fizz`,
          text: caption,
          files: [file],
        });
      } else {
        await handleDownload();
      }
    } catch {
      // User cancelled native share sheet
    }
  };

  const handleUseInGift = async () => {
    setAttaching(true);
    try {
      const blob = await exportCanvasBlob();
      const filename = `photo-studio-${Date.now()}.png`;
      await uploadAndAttachToGiftDraft({
        blob,
        filename,
        mediaKind: "photo_studio",
        caption: caption.trim() || `${headline} — Christmas Photo Studio`,
        templateId: "christmas-photo-studio",
        recipientName,
        occasion: "Christmas 2026",
      });
      notify({
        title: "Saved to Neon Object Storage",
        description: "Your Christmas Photo Studio portrait is attached to your gift draft.",
        tone: "success",
      });
      router.push("/create/step-2");
    } catch (error) {
      notify({
        title: "Could not attach portrait",
        description:
          error instanceof Error
            ? error.message
            : "Please retry attaching your portrait.",
        tone: "error",
      });
    } finally {
      setAttaching(false);
    }
  };

  return (
    <Container className="pt-16 pb-20 sm:pt-24 sm:pb-28">
      <div className="mb-10 max-w-3xl space-y-3">
        <p className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.2em] text-champagne-gold uppercase">
          <Camera className="h-3.5 w-3.5" aria-hidden="true" />
          Signature Experience · Christmas Photo Studio
        </p>
        <h1 className="font-serif text-4xl font-semibold text-snow-white sm:text-5xl">
          Craft a Luminous{" "}
          <span className="italic text-champagne-gold">Festive Portrait</span>
        </h1>
        <p className="text-sm leading-relaxed text-warm-ivory/80 sm:text-base">
          Upload your favorite photograph, frame it in midnight evergreen or
          velvet burgundy, add delicate holiday typography, and export a
          high-resolution keepsake—or attach it directly to a private digital gift.
        </p>
      </div>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Left: Live Interactive Canvas Preview (sticky on desktop so edits stay visible) */}
        <div className="min-w-0 space-y-4 lg:sticky lg:top-24 lg:col-span-7">
          <Card variant="elevated" className="space-y-4 p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[11px] tracking-widest text-champagne-gold uppercase">
                Live Studio Preview · 1200 × 900 PNG
              </span>
              {primaryPhoto && (
                <span className="text-xs text-warm-ivory/70">
                  Drag image to reposition · Use sliders to zoom or rotate
                </span>
              )}
            </div>

            <div
              className="relative overflow-hidden rounded-xl border border-champagne-gold/30 bg-midnight-navy shadow-2xl touch-none"
              onPointerDown={(e) => {
                if (!primaryPhoto) return;
                dragOriginRef.current = {
                  x: e.clientX,
                  y: e.clientY,
                  panX,
                  panY,
                };
              }}
              onPointerMove={(e) => {
                const origin = dragOriginRef.current;
                if (!origin) return;
                const dx = (e.clientX - origin.x) * 0.25;
                const dy = (e.clientY - origin.y) * 0.25;
                setPanX(Math.max(-45, Math.min(45, Math.round(origin.panX + dx))));
                setPanY(Math.max(-45, Math.min(45, Math.round(origin.panY + dy))));
              }}
              onPointerUp={() => {
                dragOriginRef.current = null;
              }}
              onPointerLeave={() => {
                dragOriginRef.current = null;
              }}
            >
              <canvas
                ref={canvasRef}
                data-testid="photo-studio-canvas"
                aria-label="Christmas Photo Studio live preview"
                className="block aspect-[4/3] w-full cursor-grab active:cursor-grabbing"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                variant="primary"
                loading={exporting}
                leftIcon={<Download className="h-4 w-4" aria-hidden="true" />}
                onClick={handleDownload}
              >
                Download PNG
              </Button>
              <Button
                variant="burgundy"
                loading={attaching}
                leftIcon={<Gift className="h-4 w-4" aria-hidden="true" />}
                onClick={handleUseInGift}
              >
                Use in a Gift
              </Button>
              <Button
                variant="secondary"
                leftIcon={<Share2 className="h-4 w-4" aria-hidden="true" />}
                onClick={handleShare}
              >
                Share
              </Button>
              {lastExportName && (
                <span className="inline-flex items-center gap-1.5 text-xs text-champagne-gold">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Exported {lastExportName}
                </span>
              )}
            </div>
          </Card>
        </div>

        {/* Right: Studio Controls */}
        <div className="min-w-0 space-y-6 lg:col-span-5">
          {/* Upload Controls */}
          <Card variant="elevated" className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-snow-white">
              1. Upload Photographs
            </h2>
            <div className="flex flex-wrap gap-3">
              <input
                ref={primaryInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                aria-label="Upload primary photo"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) loadPhotoFile(file, "primary");
                  e.target.value = "";
                }}
              />
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<ImagePlus className="h-4 w-4" aria-hidden="true" />}
                onClick={() => primaryInputRef.current?.click()}
              >
                {primaryPhoto ? "Replace Photo 1" : "Upload Photo 1"}
              </Button>

              {isCollage && (
                <>
                  <input
                    ref={secondaryInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    aria-label="Upload second collage photo"
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) loadPhotoFile(file, "secondary");
                      e.target.value = "";
                    }}
                  />
                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={<ImagePlus className="h-4 w-4" aria-hidden="true" />}
                    onClick={() => secondaryInputRef.current?.click()}
                  >
                    {secondaryPhoto ? "Replace Photo 2" : "Upload Photo 2"}
                  </Button>
                </>
              )}

              {primaryPhoto && (
                <Button
                  variant="ghost"
                  size="sm"
                  leftIcon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                  onClick={() => {
                    URL.revokeObjectURL(primaryPhoto.url);
                    setPrimaryPhoto(null);
                  }}
                >
                  Clear
                </Button>
              )}
            </div>
            {uploadError && (
              <p role="alert" className="text-xs font-medium text-champagne-gold">
                {uploadError}
              </p>
            )}
          </Card>

          {/* Frames & Overlays */}
          <Card variant="elevated" className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-snow-white">
              2. Frame, Atmosphere &amp; Stickers
            </h2>

            <div className="grid grid-cols-2 gap-2.5">
              {FRAMES.map((frame) => (
                <button
                  key={frame.id}
                  type="button"
                  onClick={() => setFrameId(frame.id)}
                  aria-pressed={frameId === frame.id}
                  className={cn(
                    "cursor-pointer rounded-xl border p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-gold",
                    frameId === frame.id
                      ? "border-champagne-gold bg-champagne-gold/15 text-snow-white"
                      : "border-champagne-gold/25 bg-midnight-forest/70 text-warm-ivory/80 hover:border-champagne-gold/55",
                  )}
                >
                  <p className="text-xs font-semibold text-snow-white">
                    {frame.label}
                  </p>
                  <p className="mt-0.5 text-[11px] text-warm-ivory/65">
                    {frame.subtitle}
                  </p>
                </button>
              ))}
            </div>

            <div className="space-y-2">
              <p className="font-mono text-[11px] tracking-widest text-champagne-gold uppercase">
                Festive Overlay
              </p>
              <div className="flex flex-wrap gap-2">
                {OVERLAYS.map((ov) => (
                  <button
                    key={ov.id}
                    type="button"
                    onClick={() => setOverlayId(ov.id)}
                    aria-pressed={overlayId === ov.id}
                    className={cn(
                      "cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                      overlayId === ov.id
                        ? "border-champagne-gold bg-champagne-gold text-midnight-forest"
                        : "border-champagne-gold/30 bg-midnight-forest/65 text-warm-ivory/80 hover:border-champagne-gold",
                    )}
                  >
                    {ov.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="font-mono text-[11px] tracking-widest text-champagne-gold uppercase">
                Ornaments &amp; Stickers
              </p>
              <div className="flex flex-wrap gap-2">
                {STICKERS.map((sticker) => {
                  const selected = activeStickers.includes(sticker.id);
                  return (
                    <button
                      key={sticker.id}
                      type="button"
                      onClick={() => toggleSticker(sticker.id)}
                      aria-pressed={selected}
                      className={cn(
                        "cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                        selected
                          ? "border-champagne-gold bg-velvet-burgundy text-snow-white"
                          : "border-champagne-gold/25 bg-midnight-forest/65 text-warm-ivory/75 hover:border-champagne-gold/60",
                      )}
                    >
                      <span aria-hidden="true" className="mr-1.5 text-champagne-gold">
                        {sticker.glyph}
                      </span>
                      {sticker.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </Card>

          {/* Crop / Position / Text */}
          <Card variant="elevated" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-semibold text-snow-white">
                3. Framing &amp; Dedication
              </h2>
              <button
                type="button"
                onClick={() => {
                  setZoom(1.05);
                  setPanX(0);
                  setPanY(0);
                  setRotation(0);
                }}
                className="inline-flex cursor-pointer items-center gap-1 text-xs text-champagne-gold hover:text-snow-white"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                Reset crop
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label className="space-y-1 text-xs text-warm-ivory/80">
                <span className="flex items-center gap-1">
                  <ZoomIn className="h-3 w-3 text-champagne-gold" aria-hidden="true" />
                  Zoom ({zoom.toFixed(2)}×)
                </span>
                <input
                  type="range"
                  min="0.8"
                  max="2.2"
                  step="0.05"
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="w-full accent-champagne-gold"
                />
              </label>

              <label className="space-y-1 text-xs text-warm-ivory/80">
                <span>Horizontal ({panX}%)</span>
                <input
                  type="range"
                  min="-45"
                  max="45"
                  step="1"
                  value={panX}
                  onChange={(e) => setPanX(Number(e.target.value))}
                  className="w-full accent-champagne-gold"
                />
              </label>

              <label className="space-y-1 text-xs text-warm-ivory/80">
                <span>Tilt ({rotation}°)</span>
                <input
                  type="range"
                  min="-15"
                  max="15"
                  step="1"
                  value={rotation}
                  onChange={(e) => setRotation(Number(e.target.value))}
                  className="w-full accent-champagne-gold"
                />
              </label>
            </div>

            <div className="space-y-3 pt-1">
              <Input
                label="Recipient Name"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="e.g. Elena"
              />
              <Input
                label="Holiday Headline"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="e.g. Merry Christmas"
              />
              <Input
                label="Keepsake Caption"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Warmest wishes for a luminous holiday season."
              />
            </div>

            <p className="flex items-center gap-1.5 text-[11px] text-warm-ivory/60">
              <Sparkles className="h-3.5 w-3.5 text-champagne-gold" aria-hidden="true" />
              Exports full 1200 × 900 PNG locally in your browser; attaches to Neon
              Object Storage only when you click &ldquo;Use in a Gift&rdquo;.
            </p>
          </Card>
        </div>
      </div>
    </Container>
  );
}

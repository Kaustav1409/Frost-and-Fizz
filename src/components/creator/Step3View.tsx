"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Monitor,
  Music,
  Pause,
  Play,
  RotateCcw,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { Container } from "@/components/design-system/Container";
import { FESTIVE_EASE } from "@/components/festive";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import {
  ATMOSPHERE_PRESETS,
  CREATOR_TEMPLATES,
  EXPERIENCE_TIMELINE_STAGES,
  MAGIC_ADD_ONS,
  MUSIC_TRACKS,
  getTemplateById,
  useGiftCreator,
  type CreatorAtmospherePreset,
  type CreatorMusicTrack,
  type CreatorTemplateId,
} from "@/lib/creator";
import {
  christmasMusicEngine,
  type FestiveAudioState,
} from "@/lib/audio/christmasMusic";
import { uploadMediaFile } from "@/lib/storage/uploadClient";
import { cn } from "@/lib/utils/cn";

const ATMOSPHERE_BG: Record<CreatorAtmospherePreset, string> = {
  "midnight-christmas": "from-midnight-forest via-deep-evergreen to-midnight-navy",
  "golden-wonderland": "from-deep-evergreen via-midnight-forest to-champagne-gold/25",
  "cozy-winter": "from-midnight-navy via-midnight-forest to-deep-evergreen",
  "elegant-burgundy": "from-velvet-burgundy/90 via-midnight-forest to-midnight-navy",
};

type AccordionId = "A" | "B" | "C" | "D" | "E";

export function Step3View() {
  const router = useRouter();
  const { notify } = useToast();
  const { state, updateField, updateCustomization, saveDraft } = useGiftCreator();

  const [activeStage, setActiveStage] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedOrnamentIndex, setSelectedOrnamentIndex] = useState(0);
  const [openSection, setOpenSection] = useState<AccordionId>("A");
  const [audioState, setAudioState] = useState<FestiveAudioState>(() =>
    christmasMusicEngine.getState(),
  );
  const [audioUploading, setAudioUploading] = useState(false);
  const [audioUploadProgress, setAudioUploadProgress] = useState(0);
  const [audioUploadError, setAudioUploadError] = useState<string | null>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return christmasMusicEngine.subscribe(setAudioState);
  }, []);

  const customMusicUrl = state.customization.customMusicUrl ?? null;
  const customMusicAssetId = state.customization.customMusicAssetId ?? null;
  const customMusicName = state.customization.customMusicName ?? null;

  const handleAudioFileSelected = async (file: File | null) => {
    if (!file) return;
    setAudioUploadError(null);

    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    const allowedExts = ["mp3", "wav", "m4a"];
    if (!allowedExts.includes(ext)) {
      setAudioUploadError(
        "Unsupported audio format. Please upload an MP3, WAV, or M4A file.",
      );
      return;
    }

    if (file.size <= 0 || file.size > 10 * 1024 * 1024) {
      setAudioUploadError("Audio file must be between 1 byte and 10 MB.");
      return;
    }

    const previousAssetId = customMusicAssetId;
    setAudioUploading(true);
    setAudioUploadProgress(5);
    christmasMusicEngine.stop();

    try {
      const normalizedMime =
        file.type ||
        (ext === "wav"
          ? "audio/wav"
          : ext === "m4a"
            ? "audio/mp4"
            : "audio/mpeg");
      const uploadFile =
        file.type === normalizedMime
          ? file
          : new File([file], file.name, { type: normalizedMime });

      const uploaded = await uploadMediaFile({
        file: uploadFile,
        mediaKind: "audio",
        onProgress: setAudioUploadProgress,
      });

      updateCustomization({
        musicTrack: "custom",
        customMusicAssetId: uploaded.assetId,
        customMusicName: file.name.slice(0, 120),
        customMusicUrl: uploaded.url,
      });
      christmasMusicEngine.setSourceUrl(uploaded.url);

      // Clean up replaced unassigned draft audio safely
      if (previousAssetId && previousAssetId !== uploaded.assetId) {
        void fetch(`/api/media/${previousAssetId}`, { method: "DELETE" }).catch(
          () => {},
        );
      }

      notify({
        tone: "success",
        title: "Custom music uploaded",
        description: `${file.name} is ready to preview.`,
      });
    } catch (err) {
      setAudioUploadError(
        err instanceof Error
          ? err.message
          : "Unable to upload audio file. Please try again.",
      );
    } finally {
      setAudioUploading(false);
      setAudioUploadProgress(0);
      if (audioInputRef.current) audioInputRef.current.value = "";
    }
  };

  const handleRemoveCustomAudio = async () => {
    christmasMusicEngine.stop();
    const toDelete = customMusicAssetId;
    updateCustomization({
      customMusicAssetId: undefined,
      customMusicName: undefined,
      customMusicUrl: undefined,
    });
    setAudioUploadError(null);
    if (toDelete) {
      void fetch(`/api/media/${toDelete}`, { method: "DELETE" }).catch(
        () => {},
      );
    }
  };

  const activeTemplate = getTemplateById(state.templateId);
  const displayRecipient = state.recipientName.trim() || "Someone Special";
  const displaySender = state.senderName.trim() || "a friend";
  const enabledAddOns = state.addOns.filter((a) => a.enabled);
  const activeTrack =
    MUSIC_TRACKS.find((t) => t.id === state.customization.musicTrack) ??
    MUSIC_TRACKS[0]!;
  const activePreviewSrc =
    state.customization.musicTrack === "custom"
      ? customMusicUrl
      : activeTrack.src;

  useEffect(() => {
    if (!isPlaying) return;
    const paceMs =
      state.customization.revealPace === "brisk"
        ? 2200
        : state.customization.revealPace === "gentle"
          ? 4200
          : 3000;

    const timer = window.setInterval(() => {
      setActiveStage((prev) => {
        if (prev >= EXPERIENCE_TIMELINE_STAGES.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, paceMs);

    return () => window.clearInterval(timer);
  }, [isPlaying, state.customization.revealPace]);

  const handleRestart = () => {
    setIsPlaying(false);
    setActiveStage(0);
    setSelectedOrnamentIndex(0);
  };

  const toggleAccordion = (id: AccordionId) => {
    setOpenSection((prev) => (prev === id ? prev : id));
  };

  const fontSizeClass =
    state.customization.fontSizeScale === "grand"
      ? "text-base sm:text-lg"
      : state.customization.fontSizeScale === "compact"
        ? "text-xs sm:text-sm"
        : "text-sm sm:text-base";

  const letterStyleClass =
    state.customization.letterStyle === "poetic-italic"
      ? "font-serif italic"
      : state.customization.letterStyle === "warm-classic"
        ? "font-serif"
        : "font-sans";

  const activeOrnament =
    state.ornaments[selectedOrnamentIndex] ?? state.ornaments[0];

  return (
    <Container className="py-10 sm:py-14">
      {/* Intro Row */}
      <div className="mb-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div className="space-y-2">
          <p className="font-mono text-xs tracking-[0.2em] text-champagne-gold uppercase">
            Step 3 of 4 · Preview &amp; Customize
          </p>
          <h1 className="font-display text-3xl font-semibold text-snow-white sm:text-5xl">
            A Little Magic, Just for Them.
          </h1>
          <p className="max-w-2xl text-sm text-warm-ivory/80 sm:text-base">
            Step through the interactive recipient experience and fine-tune the
            atmosphere, typography, motion, and music.
          </p>
        </div>

        <div className="rounded-xl border border-champagne-gold/25 bg-deep-evergreen/75 px-4 py-3 text-xs">
          <p className="text-warm-ivory/75">
            Made with love for:{" "}
            <span className="font-semibold text-snow-white">
              {displayRecipient}
            </span>
          </p>
          <p className="mt-0.5 text-warm-ivory/75">
            Occasion:{" "}
            <span className="font-semibold text-champagne-gold">
              {state.occasion}
            </span>
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Left ~65%: Toolbar + Interactive Stage + Timeline + Content Review */}
        <div className="space-y-6 lg:col-span-8">
          {/* Playback & Viewport Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-champagne-gold/20 bg-deep-evergreen/65 p-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsPlaying(true)}
                disabled={isPlaying}
                leftIcon={<Play className="h-3.5 w-3.5" aria-hidden="true" />}
              >
                Play Preview
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setIsPlaying(false)}
                disabled={!isPlaying}
                leftIcon={<Pause className="h-3.5 w-3.5" aria-hidden="true" />}
              >
                Pause
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleRestart}
                leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
              >
                Restart
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                id="preview-template-select"
                name="previewTemplate"
                aria-label="Preview template"
                value={state.templateId}
                onChange={(e) =>
                  updateField("templateId", e.target.value as CreatorTemplateId)
                }
                className="h-9 rounded-full border border-champagne-gold/30 bg-midnight-forest px-3.5 text-xs text-snow-white focus-visible:outline-2 focus-visible:outline-champagne-gold"
              >
                {CREATOR_TEMPLATES.map((t) => (
                  <option key={t.id} value={t.id} className="bg-midnight-navy">
                    {t.title}
                  </option>
                ))}
              </select>

              <div
                className="inline-flex rounded-full border border-champagne-gold/25 bg-midnight-forest p-1"
                role="group"
                aria-label="Stage viewport mode"
              >
                <button
                  type="button"
                  aria-pressed={state.previewViewport === "desktop"}
                  onClick={() => updateField("previewViewport", "desktop")}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium",
                    state.previewViewport === "desktop"
                      ? "bg-champagne-gold text-midnight-forest"
                      : "text-warm-ivory/75 hover:text-snow-white",
                  )}
                >
                  <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                  Desktop
                </button>
                <button
                  type="button"
                  aria-pressed={state.previewViewport === "mobile"}
                  onClick={() => updateField("previewViewport", "mobile")}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium",
                    state.previewViewport === "mobile"
                      ? "bg-champagne-gold text-midnight-forest"
                      : "text-warm-ivory/75 hover:text-snow-white",
                  )}
                >
                  <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                  Mobile
                </button>
              </div>
            </div>
          </div>

          {/* Immersive Interactive Stage */}
          <div
            data-testid="step3-preview-stage"
            className={cn(
              "relative mx-auto overflow-hidden rounded-3xl border border-champagne-gold/35 bg-gradient-to-br p-6 sm:p-8 transition-all duration-300 ff-card-glow",
              ATMOSPHERE_BG[state.customization.atmospherePreset],
              state.previewViewport === "mobile" ? "max-w-[360px]" : "w-full",
            )}
          >
            {/* Ambient Glow Halo */}
            {state.customization.ambientGlow && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 left-1/2 h-64 w-96 -translate-x-1/2 rounded-full bg-champagne-gold/20 blur-3xl"
              />
            )}

            {/* Top Stage Badges */}
            <div className="relative flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full border border-champagne-gold/35 bg-midnight-forest/85 px-3 py-1 font-mono text-[10px] tracking-widest text-champagne-gold uppercase">
                Stage: {EXPERIENCE_TIMELINE_STAGES[activeStage]?.shortTitle}
              </span>
              <span className="rounded-full border border-champagne-gold/25 bg-midnight-forest/75 px-3 py-1 text-[11px] text-warm-ivory">
                Snowfall: {state.customization.snowfallIntensity}%
              </span>
            </div>

            {/* Stage Content */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeStage}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.28, ease: FESTIVE_EASE }}
                className="relative my-6 min-h-[300px] flex flex-col items-center justify-center text-center"
              >
              {activeStage === 0 && (
                <div className="w-full max-w-lg space-y-4">
                  <div className="relative mx-auto aspect-[16/9] w-full overflow-hidden rounded-2xl border border-champagne-gold/30">
                    <Image
                      src={activeTemplate.image}
                      alt={activeTemplate.title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover"
                    />
                  </div>
                  <p className="font-mono text-[11px] tracking-[0.2em] text-champagne-gold uppercase">
                    For {displayRecipient} · {state.occasion}
                  </p>
                  <h2 className="font-serif text-3xl font-semibold text-snow-white sm:text-4xl">
                    {state.messageTitle.trim() || "A Winter Note for You"}
                  </h2>
                  <p className="text-sm text-warm-ivory/80">
                    A personalized {activeTemplate.title} crafted by{" "}
                    {displaySender}.
                  </p>
                </div>
              )}

              {activeStage === 1 && (
                <div className="w-full max-w-lg space-y-5">
                  <p className="font-mono text-[11px] tracking-[0.2em] text-champagne-gold uppercase">
                    {activeTemplate.title} · Interactive Reveal
                  </p>
                  <h2 className="font-serif text-3xl font-semibold text-snow-white">
                    Tap an Ornament to Illuminate
                  </h2>
                  <div className="flex flex-wrap justify-center gap-2">
                    {state.ornaments.map((orn, idx) => (
                      <button
                        key={orn.id}
                        type="button"
                        onClick={() => setSelectedOrnamentIndex(idx)}
                        className={cn(
                          "cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all",
                          idx === selectedOrnamentIndex
                            ? "border-champagne-gold bg-champagne-gold text-midnight-forest"
                            : "border-champagne-gold/35 bg-midnight-forest/80 text-champagne-gold hover:border-champagne-gold",
                        )}
                      >
                        ✦ {orn.label.trim() || `Note ${idx + 1}`}
                      </button>
                    ))}
                  </div>
                  {activeOrnament && (
                    <div className="rounded-2xl border border-champagne-gold/30 bg-midnight-forest/80 p-5">
                      <p className="font-serif text-xl font-semibold text-champagne-gold">
                        {activeOrnament.label.trim() || "Appreciation Note"}
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-warm-ivory/90">
                        {activeOrnament.note.trim() ||
                          "Add a heartfelt note in Step 2 to illuminate here."}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {activeStage === 2 && (
                <div className="w-full max-w-lg rounded-2xl border border-champagne-gold/40 bg-warm-ivory p-6 text-left text-midnight-forest shadow-xl sm:p-8">
                  <p className="font-mono text-[10px] tracking-widest text-velvet-burgundy uppercase">
                    Personal Letter
                  </p>
                  <h2 className="mt-2 font-serif text-2xl font-semibold text-midnight-forest">
                    {state.recipientGreeting.trim() || `Dearest ${displayRecipient},`}
                  </h2>
                  <p
                    className={cn(
                      "mt-4 whitespace-pre-line leading-relaxed text-midnight-forest/90",
                      fontSizeClass,
                      letterStyleClass,
                    )}
                  >
                    {state.personalMessage.trim() ||
                      "Return to Step 2 to write your personal letter."}
                  </p>
                  <p className="mt-6 font-serif text-lg italic text-velvet-burgundy">
                    {state.customization.dedicationSignature}, {displaySender}
                  </p>
                </div>
              )}

              {activeStage === 3 && (
                <div className="w-full max-w-lg space-y-5">
                  <p className="font-mono text-[11px] tracking-[0.2em] text-champagne-gold uppercase">
                    Shared Moments &amp; Magic Add-Ons
                  </p>
                  <h2 className="font-serif text-3xl font-semibold text-snow-white">
                    Memories Worth Keeping
                  </h2>
                  {state.photos.length > 0 ? (
                    <div className="grid grid-cols-2 gap-3">
                      {state.photos.slice(0, 4).map((photo) => (
                        <div
                          key={photo.id}
                          className="overflow-hidden rounded-xl border border-champagne-gold/30 bg-midnight-forest/80"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={photo.previewUrl}
                            alt={photo.caption || photo.name}
                            className="aspect-[4/3] w-full object-cover"
                          />
                          {photo.caption && (
                            <p className="truncate p-2 text-xs text-warm-ivory/85">
                              {photo.caption}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-warm-ivory/75">
                      No local photos added yet (you can add photos in Step 2).
                    </p>
                  )}

                  {enabledAddOns.length > 0 && (
                    <div className="flex flex-wrap justify-center gap-2 pt-2">
                      {enabledAddOns.map((addon) => {
                        const meta = MAGIC_ADD_ONS.find((m) => m.id === addon.id);
                        return (
                          <span
                            key={addon.id}
                            className="rounded-full border border-champagne-gold/35 bg-velvet-burgundy/70 px-3 py-1 text-xs font-medium text-snow-white"
                          >
                            {meta?.title}
                            {addon.note ? `: ${addon.note}` : ""}
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {activeStage === 4 && (
                <div className="max-w-lg space-y-4">
                  <p className="font-mono text-[11px] tracking-[0.2em] text-champagne-gold uppercase">
                    One Last Little Surprise
                  </p>
                  <blockquote className="font-serif text-2xl leading-snug italic text-snow-white sm:text-3xl">
                    “{state.finalDedication.trim() || "Thank you for making this year brighter."}”
                  </blockquote>
                  <p className="text-sm font-medium text-champagne-gold">
                    — {state.customization.dedicationSignature}, {displaySender}
                  </p>
                  {state.customization.showReplayButton && (
                    <div className="pt-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={handleRestart}
                      >
                        Replay Preview
                      </Button>
                    </div>
                  )}
                </div>
              )}
              </motion.div>
            </AnimatePresence>

            {/* Bottom Stage Status Bar */}
            <div className="relative flex flex-wrap items-center justify-between gap-2 border-t border-champagne-gold/20 pt-4 text-xs text-warm-ivory/75">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-champagne-gold" aria-hidden="true" />
                {isPlaying
                  ? "Playing preview stages..."
                  : "Interactive preview ready — select any stage below."}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-champagne-gold">
                <Music className="h-3.5 w-3.5" aria-hidden="true" />
                {activeTrack.label}
                {state.customization.musicTrack !== "none" &&
                state.customization.musicStartOnTap
                  ? " (Starts on tap)"
                  : ""}
              </span>
            </div>
          </div>

          {/* Experience Timeline Card (5 Stages) */}
          <Card variant="elevated" className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-serif text-2xl font-semibold text-snow-white">
                Experience Timeline
              </h2>
              <span className="text-xs text-warm-ivory/65">
                Select any stage to preview or replay
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {EXPERIENCE_TIMELINE_STAGES.map((stage) => (
                <button
                  key={stage.id}
                  type="button"
                  aria-pressed={activeStage === stage.id}
                  onClick={() => {
                    setIsPlaying(false);
                    setActiveStage(stage.id);
                  }}
                  className={cn(
                    "cursor-pointer rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-champagne-gold",
                    activeStage === stage.id
                      ? "border-champagne-gold bg-champagne-gold text-midnight-forest"
                      : "border-champagne-gold/25 bg-midnight-forest/70 text-warm-ivory/85 hover:border-champagne-gold/60",
                  )}
                >
                  {stage.label}
                </button>
              ))}
            </div>
          </Card>

          {/* Content Review Grid */}
          <Card variant="elevated" className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-serif text-2xl font-semibold text-snow-white">
                Content Review
              </h2>
              <span className="text-xs text-warm-ivory/65">
                Added in Step 2 · Quick review before sharing
              </span>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[
                {
                  title: "Personal Message",
                  summary: state.personalMessage.trim()
                    ? `${state.personalMessage.trim().slice(0, 85)}${state.personalMessage.trim().length > 85 ? "..." : ""}`
                    : "Not written yet",
                },
                {
                  title: "Photos & Memories",
                  summary:
                    state.photos.length > 0
                      ? `${state.photos.length} local photo${state.photos.length === 1 ? "" : "s"} selected`
                      : "No photos added (optional)",
                },
                {
                  title: "Magic Add-Ons & Ornaments",
                  summary: `${enabledAddOns.length} add-on${enabledAddOns.length === 1 ? "" : "s"} · ${state.ornaments.length} keepsake note${state.ornaments.length === 1 ? "" : "s"}`,
                },
                {
                  title: "Final Dedication",
                  summary: state.finalDedication.trim() || "Default dedication",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="flex flex-col justify-between gap-2 rounded-xl border border-champagne-gold/20 bg-midnight-forest/65 p-4"
                >
                  <div>
                    <h3 className="text-sm font-semibold text-snow-white">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-warm-ivory/75">
                      {item.summary}
                    </p>
                  </div>
                  <Link
                    href="/create/step-2"
                    className="text-xs font-semibold text-champagne-gold hover:text-snow-white"
                  >
                    Edit in Step 2 →
                  </Link>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right ~35%: Fine-Tune the Magic 5-Section Accordion */}
        <aside className="lg:sticky lg:top-28 lg:col-span-4">
          <Card variant="elevated" className="space-y-4 border-champagne-gold/30 p-5">
            <div className="space-y-1">
              <h2 className="font-serif text-2xl font-semibold text-snow-white">
                Fine-Tune the Magic
              </h2>
              <p className="text-xs text-warm-ivory/75">
                Adjust atmosphere, typography, motion, music, and closing
                reveal.
              </p>
            </div>

            <div className="space-y-2.5">
              {/* Section A: Theme & Atmosphere */}
              <div className="rounded-xl border border-champagne-gold/25 bg-midnight-forest/70">
                <button
                  type="button"
                  aria-expanded={openSection === "A"}
                  onClick={() => toggleAccordion("A")}
                  className="flex w-full cursor-pointer items-center justify-between px-4 py-3 text-left text-sm font-semibold text-snow-white"
                >
                  <span>A. Theme &amp; Atmosphere</span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 text-champagne-gold transition-transform",
                      openSection === "A" && "rotate-180",
                    )}
                    aria-hidden="true"
                  />
                </button>
                {openSection === "A" && (
                  <div className="space-y-4 border-t border-champagne-gold/15 p-4">
                    <div className="grid grid-cols-2 gap-2">
                      {ATMOSPHERE_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          aria-pressed={
                            state.customization.atmospherePreset === preset.id
                          }
                          onClick={() =>
                            updateCustomization({ atmospherePreset: preset.id })
                          }
                          className={cn(
                            "cursor-pointer rounded-lg border px-2.5 py-2 text-left text-xs font-medium transition-colors",
                            state.customization.atmospherePreset === preset.id
                              ? "border-champagne-gold bg-deep-evergreen text-snow-white"
                              : "border-champagne-gold/20 bg-midnight-navy/60 text-warm-ivory/80 hover:border-champagne-gold/50",
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full align-middle"
                            style={{ backgroundColor: preset.accent }}
                          />
                          {preset.label}
                        </button>
                      ))}
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <label
                          htmlFor="snowfall-slider"
                          className="text-warm-ivory/85"
                        >
                          Snowfall Intensity
                        </label>
                        <span className="font-mono text-champagne-gold">
                          {state.customization.snowfallIntensity}%
                        </span>
                      </div>
                      <input
                        id="snowfall-slider"
                        name="snowfallIntensity"
                        type="range"
                        min={0}
                        max={80}
                        step={5}
                        value={state.customization.snowfallIntensity}
                        onChange={(e) =>
                          updateCustomization({
                            snowfallIntensity: Number(e.target.value),
                          })
                        }
                        className="w-full accent-champagne-gold"
                      />
                    </div>

                    <label className="flex cursor-pointer items-center gap-2.5 text-xs text-warm-ivory">
                      <input
                        id="ambient-glow-toggle"
                        name="ambientGlow"
                        type="checkbox"
                        checked={state.customization.ambientGlow}
                        onChange={(e) =>
                          updateCustomization({ ambientGlow: e.target.checked })
                        }
                        className="h-4 w-4 accent-champagne-gold"
                      />
                      Ambient Golden Glow
                    </label>
                  </div>
                )}
              </div>

              {/* Section B: Typography & Message */}
              <div className="rounded-xl border border-champagne-gold/25 bg-midnight-forest/70">
                <button
                  type="button"
                  aria-expanded={openSection === "B"}
                  onClick={() => toggleAccordion("B")}
                  className="flex w-full cursor-pointer items-center justify-between px-4 py-3 text-left text-sm font-semibold text-snow-white"
                >
                  <span>B. Typography &amp; Message</span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 text-champagne-gold transition-transform",
                      openSection === "B" && "rotate-180",
                    )}
                    aria-hidden="true"
                  />
                </button>
                {openSection === "B" && (
                  <div className="space-y-3 border-t border-champagne-gold/15 p-4">
                    <div className="space-y-1.5">
                      <p className="text-xs text-warm-ivory/75">Letter Style</p>
                      <div className="flex flex-wrap gap-1.5">
                        {(
                          [
                            { id: "editorial", label: "Editorial" },
                            { id: "poetic-italic", label: "Poetic Italic" },
                            { id: "warm-classic", label: "Warm Classic" },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              updateCustomization({ letterStyle: opt.id })
                            }
                            className={cn(
                              "cursor-pointer rounded-full border px-3 py-1 text-xs",
                              state.customization.letterStyle === opt.id
                                ? "border-champagne-gold bg-champagne-gold text-midnight-forest font-semibold"
                                : "border-champagne-gold/25 text-warm-ivory/80",
                            )}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <p className="text-xs text-warm-ivory/75">Reading Size</p>
                      <div className="flex gap-1.5">
                        {(["compact", "comfortable", "grand"] as const).map(
                          (sz) => (
                            <button
                              key={sz}
                              type="button"
                              onClick={() =>
                                updateCustomization({ fontSizeScale: sz })
                              }
                              className={cn(
                                "cursor-pointer rounded-full border px-3 py-1 text-xs capitalize",
                                state.customization.fontSizeScale === sz
                                  ? "border-champagne-gold bg-champagne-gold text-midnight-forest font-semibold"
                                  : "border-champagne-gold/25 text-warm-ivory/80",
                              )}
                            >
                              {sz}
                            </button>
                          ),
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Section C: Animation & Reveal */}
              <div className="rounded-xl border border-champagne-gold/25 bg-midnight-forest/70">
                <button
                  type="button"
                  aria-expanded={openSection === "C"}
                  onClick={() => toggleAccordion("C")}
                  className="flex w-full cursor-pointer items-center justify-between px-4 py-3 text-left text-sm font-semibold text-snow-white"
                >
                  <span>C. Animation &amp; Reveal</span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 text-champagne-gold transition-transform",
                      openSection === "C" && "rotate-180",
                    )}
                    aria-hidden="true"
                  />
                </button>
                {openSection === "C" && (
                  <div className="space-y-3 border-t border-champagne-gold/15 p-4">
                    <div className="flex gap-1.5">
                      {(["gentle", "cinematic", "brisk"] as const).map((pace) => (
                        <button
                          key={pace}
                          type="button"
                          onClick={() =>
                            updateCustomization({ revealPace: pace })
                          }
                          className={cn(
                            "cursor-pointer rounded-full border px-3 py-1 text-xs capitalize",
                            state.customization.revealPace === pace
                              ? "border-champagne-gold bg-champagne-gold text-midnight-forest font-semibold"
                              : "border-champagne-gold/25 text-warm-ivory/80",
                          )}
                        >
                          {pace}
                        </button>
                      ))}
                    </div>
                    <label className="flex cursor-pointer items-center gap-2.5 text-xs text-warm-ivory">
                      <input
                        id="auto-play-stages-toggle"
                        name="autoPlayStages"
                        type="checkbox"
                        checked={state.customization.autoPlayStages}
                        onChange={(e) =>
                          updateCustomization({
                            autoPlayStages: e.target.checked,
                          })
                        }
                        className="h-4 w-4 accent-champagne-gold"
                      />
                      Auto-advance reveal chapters
                    </label>
                  </div>
                )}
              </div>

              {/* Section D: Background Music */}
              <div className="rounded-xl border border-champagne-gold/25 bg-midnight-forest/70">
                <button
                  type="button"
                  aria-expanded={openSection === "D"}
                  onClick={() => toggleAccordion("D")}
                  className="flex w-full cursor-pointer items-center justify-between px-4 py-3 text-left text-sm font-semibold text-snow-white"
                >
                  <span>D. Background Music</span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 text-champagne-gold transition-transform",
                      openSection === "D" && "rotate-180",
                    )}
                    aria-hidden="true"
                  />
                </button>
                {openSection === "D" && (
                  <div className="space-y-3 border-t border-champagne-gold/15 p-4">
                    <select
                      id="music-track-select"
                      name="musicTrack"
                      aria-label="Background music track"
                      value={state.customization.musicTrack}
                      onChange={(e) => {
                        const nextId = e.target.value as CreatorMusicTrack;
                        updateCustomization({ musicTrack: nextId });
                        setAudioUploadError(null);
                        if (nextId === "custom") {
                          if (customMusicUrl) {
                            christmasMusicEngine.setSourceUrl(customMusicUrl);
                          } else {
                            christmasMusicEngine.stop();
                          }
                          return;
                        }
                        const nextTrack = MUSIC_TRACKS.find(
                          (t) => t.id === nextId,
                        );
                        if (!nextTrack?.src) {
                          christmasMusicEngine.stop();
                        } else {
                          christmasMusicEngine.setSourceUrl(nextTrack.src);
                        }
                      }}
                      className="h-10 w-full rounded-lg border border-champagne-gold/25 bg-midnight-navy px-3 text-xs text-snow-white"
                    >
                      {MUSIC_TRACKS.map((track) => (
                        <option key={track.id} value={track.id}>
                          {track.label} — {track.mood}
                        </option>
                      ))}
                    </select>

                    {state.customization.musicTrack === "custom" && (
                      <div className="space-y-3 rounded-lg border border-champagne-gold/25 bg-midnight-navy/70 p-3">
                        <p className="text-[11px] leading-relaxed text-warm-ivory/75">
                          Please upload music you own or have permission to use.
                          You&apos;re responsible for ensuring your music can be
                          shared with your recipient.
                        </p>

                        <input
                          ref={audioInputRef}
                          id="custom-music-file"
                          name="customMusicFile"
                          type="file"
                          accept=".mp3,.wav,.m4a,audio/mpeg,audio/wav,audio/x-wav,audio/mp4,audio/x-m4a"
                          onChange={(e) => {
                            void handleAudioFileSelected(
                              e.target.files?.[0] ?? null,
                            );
                          }}
                          className="sr-only"
                        />

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            disabled={audioUploading}
                            onClick={() => audioInputRef.current?.click()}
                            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-champagne-gold/50 bg-champagne-gold/15 px-3 text-[11px] font-semibold text-champagne-gold transition-colors hover:bg-champagne-gold hover:text-midnight-forest disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-gold"
                          >
                            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>
                              {audioUploading
                                ? `Uploading ${audioUploadProgress}%`
                                : customMusicUrl
                                  ? "Replace Audio"
                                  : "Upload Audio (MP3, WAV, M4A)"}
                            </span>
                          </button>

                          {customMusicUrl && !audioUploading && (
                            <button
                              type="button"
                              onClick={() => void handleRemoveCustomAudio()}
                              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-warm-ivory/20 px-2.5 text-[11px] text-warm-ivory/75 transition-colors hover:border-champagne-gold/50 hover:text-snow-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-gold"
                            >
                              <Trash2 className="h-3 w-3" aria-hidden="true" />
                              <span>Remove</span>
                            </button>
                          )}
                        </div>

                        {audioUploading && (
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-midnight-forest">
                            <div
                              className="h-full rounded-full bg-champagne-gold transition-all duration-200"
                              style={{ width: `${audioUploadProgress}%` }}
                            />
                          </div>
                        )}

                        {audioUploadError && (
                          <p
                            role="alert"
                            className="text-[11px] text-champagne-gold"
                          >
                            {audioUploadError}
                          </p>
                        )}
                      </div>
                    )}

                    <div className="rounded-lg border border-champagne-gold/20 bg-midnight-navy/60 p-3">
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-snow-white">
                            {state.customization.musicTrack === "custom"
                              ? customMusicName || "No custom track uploaded yet"
                              : activeTrack.label}
                          </p>
                          <p className="text-[11px] text-warm-ivory/70">
                            {state.customization.musicTrack === "custom"
                              ? customMusicUrl
                                ? "Custom audio · Ready to preview"
                                : "Upload MP3, WAV, or M4A (max 10 MB)"
                              : activeTrack.instruments}
                          </p>
                        </div>
                        {activePreviewSrc ? (
                          <button
                            type="button"
                            onClick={() => {
                              if (activePreviewSrc) {
                                void christmasMusicEngine.toggleTrack(
                                  activePreviewSrc,
                                );
                              }
                            }}
                            aria-pressed={
                              audioState.playing &&
                              audioState.src === activePreviewSrc
                            }
                            className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-champagne-gold/50 bg-champagne-gold/15 px-3 text-[11px] font-semibold text-champagne-gold transition-colors hover:bg-champagne-gold hover:text-midnight-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-gold"
                          >
                            {audioState.playing &&
                            audioState.src === activePreviewSrc ? (
                              <>
                                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Pause</span>
                              </>
                            ) : (
                              <>
                                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Preview</span>
                              </>
                            )}
                          </button>
                        ) : (
                          <span className="shrink-0 text-[11px] text-warm-ivory/55">
                            {state.customization.musicTrack === "none"
                              ? "Muted"
                              : "No file"}
                          </span>
                        )}
                      </div>
                      {audioState.error && activePreviewSrc && (
                        <p
                          role="alert"
                          className="mt-2 text-[11px] text-champagne-gold"
                        >
                          {audioState.error}
                        </p>
                      )}
                      {activeTrack.attribution && (
                        <p className="mt-2 text-[10px] leading-snug text-warm-ivory/50">
                          {activeTrack.attribution}
                        </p>
                      )}
                    </div>

                    <label className="flex cursor-pointer items-center gap-2.5 text-xs text-warm-ivory">
                      <input
                        id="music-start-on-tap-toggle"
                        name="musicStartOnTap"
                        type="checkbox"
                        checked={state.customization.musicStartOnTap}
                        onChange={(e) =>
                          updateCustomization({
                            musicStartOnTap: e.target.checked,
                          })
                        }
                        className="h-4 w-4 accent-champagne-gold"
                      />
                      Begin audio gently on recipient tap
                    </label>
                  </div>
                )}
              </div>

              {/* Section E: Final Dedication */}
              <div className="rounded-xl border border-champagne-gold/25 bg-midnight-forest/70">
                <button
                  type="button"
                  aria-expanded={openSection === "E"}
                  onClick={() => toggleAccordion("E")}
                  className="flex w-full cursor-pointer items-center justify-between px-4 py-3 text-left text-sm font-semibold text-snow-white"
                >
                  <span>E. Final Dedication</span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 text-champagne-gold transition-transform",
                      openSection === "E" && "rotate-180",
                    )}
                    aria-hidden="true"
                  />
                </button>
                {openSection === "E" && (
                  <div className="space-y-3 border-t border-champagne-gold/15 p-4">
                    <Input
                      label="Closing Sign-Off"
                      value={state.customization.dedicationSignature}
                      onChange={(e) =>
                        updateCustomization({
                          dedicationSignature: e.target.value,
                        })
                      }
                    />
                    <label className="flex cursor-pointer items-center gap-2.5 text-xs text-warm-ivory">
                      <input
                        id="show-replay-button-toggle"
                        name="showReplayButton"
                        type="checkbox"
                        checked={state.customization.showReplayButton}
                        onChange={(e) =>
                          updateCustomization({
                            showReplayButton: e.target.checked,
                          })
                        }
                        className="h-4 w-4 accent-champagne-gold"
                      />
                      Show “Replay Your Gift” button at closing
                    </label>
                  </div>
                )}
              </div>
            </div>
          </Card>
        </aside>
      </div>

      {/* Sticky Bottom Action Bar */}
      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-champagne-gold/20 bg-deep-evergreen/75 px-6 py-4">
        <Link
          href="/create/step-2"
          className="inline-flex items-center gap-2 text-sm font-medium text-warm-ivory/85 hover:text-champagne-gold"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Personalize</span>
        </Link>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              saveDraft();
              notify({
                title: "Draft saved locally",
                description: "Your customization preferences are saved in this browser.",
                tone: "success",
              });
            }}
          >
            Save Draft
          </Button>
          <Button
            variant="primary"
            onClick={() => router.push("/create/step-4")}
            rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
          >
            Continue to Share
          </Button>
        </div>
      </div>
    </Container>
  );
}

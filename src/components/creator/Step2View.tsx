"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ImagePlus,
  Monitor,
  Plus,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { Container } from "@/components/design-system/Container";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { useToast } from "@/components/ui/Toast";
import {
  CREATOR_TEMPLATES,
  LETTER_STARTERS,
  MAGIC_ADD_ONS,
  getTemplateById,
  getThemeById,
  useGiftCreator,
  validatePhotoFile,
  validateStep2,
  type CreatorTemplateId,
} from "@/lib/creator";
import { cn } from "@/lib/utils/cn";

export function Step2View() {
  const router = useRouter();
  const { notify } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const {
    state,
    updateField,
    toggleAddOn,
    updateAddOnNote,
    addPhoto,
    updatePhoto,
    removePhoto,
    updatePhotoCaption,
    addOrnament,
    updateOrnament,
    removeOrnament,
    saveDraft,
  } = useGiftCreator();

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const activeTemplate = getTemplateById(state.templateId);
  const activeTheme = getThemeById(state.themeId);
  const displayRecipient = state.recipientName.trim() || "Someone Special";
  const enabledAddOnsCount = state.addOns.filter((a) => a.enabled).length;

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setPhotoError(null);

    const files = Array.from(fileList);
    for (const file of files) {
      const validationMsg = validatePhotoFile(file);
      if (validationMsg) {
        setPhotoError(validationMsg);
        continue;
      }

      const localId = `photo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const tempPreviewUrl = URL.createObjectURL(file);

      addPhoto({
        id: localId,
        name: file.name,
        mimeType: file.type,
        byteSize: file.size,
        previewUrl: tempPreviewUrl,
        caption: "",
        uploadStatus: "uploading",
      });

      try {
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch("/api/media/upload", {
          method: "POST",
          body: formData,
        });

        const payload = (await res.json()) as {
          assetId?: string;
          url?: string;
          error?: { message?: string };
        };

        if (!res.ok || !payload.assetId || !payload.url) {
          throw new Error(
            payload.error?.message ?? "Photo upload failed. Please try again.",
          );
        }

        URL.revokeObjectURL(tempPreviewUrl);
        updatePhoto(localId, {
          assetId: payload.assetId,
          previewUrl: payload.url,
          uploadStatus: "uploaded",
          uploadError: undefined,
        });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Photo upload failed.";
        updatePhoto(localId, {
          uploadStatus: "error",
          uploadError: message,
        });
        setPhotoError(message);
      }
    }
  };

  const handleRemovePhoto = async (id: string, assetId?: string) => {
    removePhoto(id);
    if (assetId) {
      await fetch(`/api/media/${assetId}`, { method: "DELETE" }).catch(
        () => {},
      );
    }
  };

  const handleInsertStarter = (starter: string) => {
    const existing = state.personalMessage.trim();
    const next = existing ? `${existing}\n\n${starter} ` : `${starter} `;
    updateField("personalMessage", next.slice(0, 2000));
    if (errors.personalMessage) {
      setErrors((prev) => ({ ...prev, personalMessage: "" }));
    }
  };

  const handleContinue = () => {
    const result = validateStep2(state);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    router.push("/create/step-3");
  };

  return (
    <Container className="py-10 sm:py-14">
      {/* Intro Row */}
      <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div className="space-y-2.5">
          <p className="font-mono text-xs tracking-[0.2em] text-champagne-gold uppercase">
            Step 2 of 4 · Personalize Keepsake
          </p>
          <h1 className="font-serif text-3xl font-semibold text-snow-white sm:text-5xl">
            Make It Meaningful.
          </h1>
          <p className="max-w-2xl text-sm text-warm-ivory/80 sm:text-base">
            Write from the heart, add cherished photos, and layer in festive
            surprises tailored to{" "}
            <span className="font-semibold text-champagne-gold">
              {displayRecipient}
            </span>
            .
          </p>
        </div>

        <div className="w-full max-w-xs space-y-1.5">
          <label
            htmlFor="step2-template-switcher"
            className="block font-mono text-[11px] tracking-wider text-champagne-gold uppercase"
          >
            Selected Experience
          </label>
          <select
            id="step2-template-switcher"
            value={state.templateId}
            onChange={(e) =>
              updateField("templateId", e.target.value as CreatorTemplateId)
            }
            className="h-11 w-full rounded-lg border border-champagne-gold/30 bg-midnight-navy/85 px-4 text-sm text-snow-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-gold"
          >
            {CREATOR_TEMPLATES.map((t) => (
              <option key={t.id} value={t.id} className="bg-midnight-navy">
                {t.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Left ~62% stacked editor cards */}
        <div className="space-y-7 lg:col-span-7">
          {/* Card 1: Personal Letter */}
          <Card variant="elevated" className="space-y-5">
            <div className="space-y-1">
              <h2 className="font-serif text-2xl font-semibold text-snow-white">
                A Message From Your Heart
              </h2>
              <p className="text-xs text-warm-ivory/75 sm:text-sm">
                Some words deserve to be remembered forever. Add a greeting and
                write at your own pace.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Recipient Greeting (Optional)"
                placeholder={`For ${displayRecipient}`}
                value={state.recipientGreeting}
                onChange={(e) => updateField("recipientGreeting", e.target.value)}
              />
              <Input
                label="Message Title (Optional)"
                placeholder="A Winter Note for You"
                value={state.messageTitle}
                onChange={(e) => updateField("messageTitle", e.target.value)}
              />
            </div>

            {/* Formatting Toolbar */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Letter style">
                  {(
                    [
                      { id: "regular", label: "Editorial" },
                      { id: "italic", label: "Italic" },
                      { id: "handwriting", label: "Poetic Serif" },
                    ] as const
                  ).map((style) => (
                    <button
                      key={style.id}
                      type="button"
                      aria-pressed={state.messageStyle === style.id}
                      onClick={() => updateField("messageStyle", style.id)}
                      className={cn(
                        "cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-champagne-gold",
                        state.messageStyle === style.id
                          ? "border-champagne-gold bg-champagne-gold text-midnight-forest"
                          : "border-champagne-gold/25 bg-midnight-forest/70 text-warm-ivory/80 hover:border-champagne-gold/60",
                      )}
                    >
                      {style.label}
                    </button>
                  ))}
                </div>
                {state.personalMessage.length > 0 && (
                  <button
                    type="button"
                    onClick={() => updateField("personalMessage", "")}
                    className="cursor-pointer text-xs text-warm-ivory/65 underline underline-offset-4 hover:text-champagne-gold"
                  >
                    Clear
                  </button>
                )}
              </div>

              <Textarea
                label="Personal Message"
                placeholder="Write a heartfelt message, shared memory, or winter blessing..."
                value={state.personalMessage}
                onChange={(e) => {
                  updateField("personalMessage", e.target.value);
                  if (errors.personalMessage) {
                    setErrors((prev) => ({ ...prev, personalMessage: "" }));
                  }
                }}
                maxLength={2000}
                showCount
                error={errors.personalMessage || undefined}
                required
                className={cn(
                  "min-h-[150px]",
                  state.messageStyle === "italic" && "italic",
                  state.messageStyle === "handwriting" && "font-serif text-base italic",
                )}
              />
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium text-warm-ivory/70">
                Suggested starters:
              </p>
              <div className="flex flex-wrap gap-2">
                {LETTER_STARTERS.map((starter) => (
                  <button
                    key={starter}
                    type="button"
                    onClick={() => handleInsertStarter(starter)}
                    className="cursor-pointer rounded-full border border-champagne-gold/25 bg-midnight-forest/70 px-3 py-1.5 text-xs text-warm-ivory/85 transition-colors hover:border-champagne-gold hover:text-snow-white focus-visible:outline-2 focus-visible:outline-champagne-gold"
                  >
                    {starter}
                  </button>
                ))}
              </div>
            </div>
          </Card>

          {/* Card 2: Photo Upload Dropzone */}
          <Card variant="elevated" className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <h2 className="font-serif text-2xl font-semibold text-snow-white">
                  Little Moments, Forever Memories
                </h2>
                <p className="text-xs text-warm-ivory/75">
                  Optional · JPG, PNG, or WebP up to 10 MB each. Uploaded
                  securely to private Neon Object Storage.
                </p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<Upload className="h-3.5 w-3.5" aria-hidden="true" />}
                onClick={() => fileInputRef.current?.click()}
              >
                Upload Photo
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                aria-label="Choose photos to add to your gift"
                className="sr-only"
                onChange={(e) => {
                  handleFiles(e.target.files);
                  e.target.value = "";
                }}
              />
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                handleFiles(e.dataTransfer.files);
              }}
              className={cn(
                "flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed p-6 text-center transition-colors",
                isDragging
                  ? "border-champagne-gold bg-deep-evergreen/80"
                  : "border-champagne-gold/30 bg-midnight-forest/60",
              )}
            >
              <ImagePlus
                className="h-6 w-6 text-champagne-gold"
                aria-hidden="true"
              />
              <p className="text-sm font-medium text-snow-white">
                {state.photos.length === 0
                  ? "Your memories will appear here."
                  : `${state.photos.length} photo${state.photos.length === 1 ? "" : "s"} selected locally for preview`}
              </p>
              <p className="text-xs text-warm-ivory/65">
                Drag and drop photographs here, or select Upload Photo above.
              </p>
            </div>

            {photoError && (
              <p
                role="alert"
                className="rounded-lg border border-velvet-burgundy bg-velvet-burgundy/40 px-4 py-2.5 text-xs font-medium text-champagne-gold"
              >
                {photoError}
              </p>
            )}

            {state.photos.length > 0 && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {state.photos.map((photo) => (
                  <div
                    key={photo.id}
                    className="overflow-hidden rounded-xl border border-champagne-gold/25 bg-midnight-forest/80"
                  >
                    <div className="relative aspect-[4/3] w-full bg-midnight-navy">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photo.previewUrl}
                        alt={photo.caption || photo.name}
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute top-2 left-2 rounded-full bg-midnight-forest/85 px-2.5 py-0.5 font-mono text-[10px] text-champagne-gold">
                        {photo.uploadStatus === "uploading"
                          ? "Uploading..."
                          : photo.uploadStatus === "error"
                            ? "Upload failed"
                            : "Saved to storage"}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemovePhoto(photo.id, photo.assetId)}
                        aria-label={`Remove ${photo.name}`}
                        className="absolute top-2 right-2 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-velvet-burgundy/90 text-snow-white hover:bg-velvet-burgundy focus-visible:outline-2 focus-visible:outline-champagne-gold"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <div className="p-3">
                      <Input
                        aria-label={`Caption for ${photo.name}`}
                        placeholder="Add a memory caption..."
                        value={photo.caption}
                        onChange={(e) =>
                          updatePhotoCaption(photo.id, e.target.value)
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Card 3: Add a Little Magic (5 Stitch Add-ons) */}
          <Card variant="elevated" className="space-y-4">
            <div className="space-y-1">
              <h2 className="font-serif text-2xl font-semibold text-snow-white">
                Add a Little Magic
              </h2>
              <p className="text-xs text-warm-ivory/75 sm:text-sm">
                Layer interactive surprises and personal touches into your gift.
              </p>
            </div>

            <div className="space-y-3">
              {MAGIC_ADD_ONS.map((catalogItem) => {
                const selection = state.addOns.find(
                  (a) => a.id === catalogItem.id,
                );
                const enabled = Boolean(selection?.enabled);

                return (
                  <div
                    key={catalogItem.id}
                    className={cn(
                      "rounded-xl border p-4 transition-colors",
                      enabled
                        ? "border-champagne-gold/60 bg-deep-evergreen/80"
                        : "border-champagne-gold/20 bg-midnight-forest/65",
                    )}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-snow-white">
                          {catalogItem.title}
                        </h3>
                        <p className="text-xs text-warm-ivory/70">
                          {catalogItem.description}
                        </p>
                      </div>
                      <Button
                        variant={enabled ? "primary" : "secondary"}
                        size="sm"
                        aria-pressed={enabled}
                        onClick={() => toggleAddOn(catalogItem.id)}
                        leftIcon={
                          enabled ? (
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          )
                        }
                      >
                        {enabled ? "Added" : "Add"}
                      </Button>
                    </div>

                    {enabled && (
                      <div className="mt-3 border-t border-champagne-gold/15 pt-3">
                        <Input
                          aria-label={`${catalogItem.title} note`}
                          placeholder={catalogItem.placeholder}
                          value={selection?.note ?? ""}
                          onChange={(e) =>
                            updateAddOnNote(catalogItem.id, e.target.value)
                          }
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Card 4: Template-Adaptive Ornaments / Surprises */}
          <Card variant="elevated" className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <p className="font-mono text-[11px] tracking-widest text-champagne-gold uppercase">
                  {activeTemplate.adaptiveSectionEyebrow}
                </p>
                <h2 className="font-serif text-2xl font-semibold text-snow-white">
                  {activeTemplate.adaptiveSectionTitle}
                </h2>
              </div>
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Plus className="h-3.5 w-3.5" aria-hidden="true" />}
                onClick={addOrnament}
              >
                {activeTemplate.adaptiveAddLabel}
              </Button>
            </div>

            <div className="space-y-3">
              {state.ornaments.map((ornament, index) => (
                <div
                  key={ornament.id}
                  className="grid grid-cols-1 gap-3 rounded-xl border border-champagne-gold/20 bg-midnight-forest/65 p-4 sm:grid-cols-12"
                >
                  <div className="sm:col-span-5">
                    <Input
                      aria-label={`Item ${index + 1} title`}
                      placeholder={activeTemplate.adaptiveItemPlaceholder}
                      value={ornament.label}
                      onChange={(e) =>
                        updateOrnament(ornament.id, { label: e.target.value })
                      }
                    />
                  </div>
                  <div className="sm:col-span-6">
                    <Input
                      aria-label={`Item ${index + 1} note`}
                      placeholder={activeTemplate.adaptiveNotePlaceholder}
                      value={ornament.note}
                      onChange={(e) =>
                        updateOrnament(ornament.id, { note: e.target.value })
                      }
                    />
                  </div>
                  <div className="flex items-center justify-end sm:col-span-1">
                    <button
                      type="button"
                      onClick={() => removeOrnament(ornament.id)}
                      aria-label={`Remove item ${index + 1}`}
                      className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-champagne-gold/25 text-warm-ivory/75 hover:border-velvet-burgundy hover:bg-velvet-burgundy hover:text-snow-white focus-visible:outline-2 focus-visible:outline-champagne-gold"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <Input
              label="Final Dedication Message"
              placeholder="Thank you for making life brighter..."
              value={state.finalDedication}
              onChange={(e) => updateField("finalDedication", e.target.value)}
            />
          </Card>
        </div>

        {/* Right ~38% Sticky Live Preview */}
        <aside className="lg:sticky lg:top-28 lg:col-span-5">
          <Card variant="elevated" className="space-y-5 border-champagne-gold/30 p-6">
            <div className="flex items-center justify-between gap-2">
              <p className="inline-flex items-center gap-1.5 font-serif text-lg font-semibold text-snow-white">
                <Sparkles className="h-4 w-4 text-champagne-gold" aria-hidden="true" />
                Your Gift, Coming to Life
              </p>
              <div
                className="inline-flex rounded-full border border-champagne-gold/25 bg-midnight-forest p-1"
                role="group"
                aria-label="Preview viewport mode"
              >
                <button
                  type="button"
                  aria-pressed={state.previewViewport === "desktop"}
                  onClick={() => updateField("previewViewport", "desktop")}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition-colors",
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
                    "inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition-colors",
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

            <div
              className={cn(
                "mx-auto overflow-hidden rounded-2xl border border-champagne-gold/30 bg-gradient-to-br p-5 transition-all duration-300",
                activeTheme.surfaceClass,
                state.previewViewport === "mobile" ? "max-w-[300px]" : "w-full",
              )}
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-champagne-gold/25">
                <Image
                  src={activeTemplate.image}
                  alt={activeTemplate.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 35vw"
                  className="object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-midnight-forest/90 via-midnight-forest/20 to-transparent"
                />
                <div className="absolute right-3 bottom-3 left-3 flex flex-wrap gap-1.5">
                  {state.ornaments
                    .filter((o) => o.label.trim().length > 0)
                    .slice(0, 3)
                    .map((o) => (
                      <span
                        key={o.id}
                        className="rounded-full border border-champagne-gold/40 bg-midnight-forest/85 px-2.5 py-0.5 text-[11px] font-medium text-champagne-gold backdrop-blur-sm"
                      >
                        ✦ {o.label}
                      </span>
                    ))}
                </div>
              </div>

              <div className="mt-4 space-y-2 text-center">
                <p className="font-mono text-[10px] tracking-[0.18em] text-champagne-gold uppercase">
                  {state.recipientGreeting.trim() || `For ${displayRecipient}`}
                </p>
                <h3 className="font-serif text-2xl font-semibold text-snow-white">
                  {state.messageTitle.trim() || "A Winter Note for You"}
                </h3>
                <p
                  className={cn(
                    "line-clamp-4 text-xs leading-relaxed text-warm-ivory/85",
                    state.messageStyle === "italic" && "italic",
                    state.messageStyle === "handwriting" && "font-serif text-sm italic",
                  )}
                >
                  {state.personalMessage.trim() ||
                    "Your heartfelt message will appear here as you write..."}
                </p>

                <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                  <span className="rounded-full border border-champagne-gold/25 bg-midnight-forest/80 px-2.5 py-0.5 font-mono text-[10px] text-warm-ivory/80">
                    {state.photos.length} photo{state.photos.length === 1 ? "" : "s"}
                  </span>
                  <span className="rounded-full border border-champagne-gold/25 bg-midnight-forest/80 px-2.5 py-0.5 font-mono text-[10px] text-warm-ivory/80">
                    {enabledAddOnsCount} magic add-on{enabledAddOnsCount === 1 ? "" : "s"}
                  </span>
                </div>
              </div>
            </div>

            <Button
              variant="primary"
              size="lg"
              className="w-full"
              onClick={handleContinue}
              rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
            >
              Continue to Preview &amp; Customize
            </Button>
          </Card>
        </aside>
      </div>

      {/* Bottom Sticky Action Bar */}
      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-champagne-gold/20 bg-deep-evergreen/75 px-6 py-4">
        <Link
          href="/create/step-1"
          className="inline-flex items-center gap-2 text-sm font-medium text-warm-ivory/85 hover:text-champagne-gold focus-visible:outline-2 focus-visible:outline-champagne-gold"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Choose Your Keepsake</span>
        </Link>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              saveDraft();
              notify({
                title: "Draft saved locally",
                description: "Your Step 2 personalization is preserved in this browser.",
                tone: "success",
              });
            }}
          >
            Save Draft
          </Button>
          <Button
            variant="primary"
            onClick={handleContinue}
            rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
          >
            Continue to Preview &amp; Customize
          </Button>
        </div>
      </div>
    </Container>
  );
}

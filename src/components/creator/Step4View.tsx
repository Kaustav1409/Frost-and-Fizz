"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import QRCode from "qrcode";
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  Circle,
  Copy,
  Download,
  ExternalLink,
  Info,
  Lock,
  Mail,
  MessageCircle,
  Monitor,
  QrCode,
  Send,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { Container } from "@/components/design-system/Container";
import { FESTIVE_EASE } from "@/components/festive";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { useToast } from "@/components/ui/Toast";
import {
  getFinalReviewChecklist,
  getTemplateById,
  getThemeById,
  useGiftCreator,
  validateStep1,
  validateStep2,
  validateStep4,
  type CreatorShareTab,
} from "@/lib/creator";
import { cn } from "@/lib/utils/cn";

const SHARE_TABS: ReadonlyArray<{
  id: CreatorShareTab;
  label: string;
  icon: typeof MessageCircle;
}> = [
  { id: "whatsapp", label: "WhatsApp", icon: MessageCircle },
  { id: "email", label: "Email", icon: Mail },
  { id: "copy-link", label: "Copy Link", icon: Copy },
  { id: "qr-code", label: "QR Code", icon: QrCode },
];

export function Step4View() {
  const { notify } = useToast();
  const { state, updateField, updateSharing, saveDraft } = useGiftCreator();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  const activeTemplate = getTemplateById(state.templateId);
  const activeTheme = getThemeById(state.themeId);
  const displayRecipient = state.recipientName.trim() || "Someone Special";
  const displaySender = state.senderName.trim() || "You";
  const checklist = getFinalReviewChecklist(state);
  const publishedUrl = state.publishedGift?.url ?? null;

  useEffect(() => {
    if (!publishedUrl) {
      setQrDataUrl(null);
      return;
    }
    let cancelled = false;
    QRCode.toDataURL(publishedUrl, {
      width: 280,
      margin: 2,
      color: {
        dark: "#10231D",
        light: "#F8F2E8",
      },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl(null);
      });
    return () => {
      cancelled = true;
    };
  }, [publishedUrl]);

  const handlePublishGift = async () => {
    setPublishError(null);
    const s1 = validateStep1(state);
    const s2 = validateStep2(state);
    const s4 = validateStep4(state);
    const combined = { ...s1.errors, ...s2.errors, ...s4.errors };

    if (Object.keys(combined).length > 0) {
      setErrors(combined);
      notify({
        title: "Please fix required fields before publishing",
        description: Object.values(combined)[0],
        tone: "error",
      });
      return;
    }

    const pendingUpload = state.photos.some(
      (p) => p.uploadStatus === "uploading",
    );
    if (pendingUpload) {
      notify({
        title: "Photo upload in progress",
        description: "Please wait a moment for your photo to finish uploading.",
        tone: "info",
      });
      return;
    }

    setErrors({});
    setPublishing(true);

    try {
      const response = await fetch("/api/gifts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateId: state.templateId,
          themeId: state.themeId,
          occasion: state.occasion,
          recipientName: state.recipientName,
          senderName: state.senderName || "A Friend",
          recipientGreeting: state.recipientGreeting,
          messageTitle: state.messageTitle,
          personalMessage: state.personalMessage,
          messageStyle: state.messageStyle,
          photos: state.photos
            .filter((p) => Boolean(p.assetId))
            .map((p) => ({
              assetId: p.assetId!,
              caption: p.caption,
            })),
          addOns: state.addOns,
          ornaments: state.ornaments.filter((o) => o.label.trim().length > 0),
          finalDedication: state.finalDedication,
          customization: state.customization,
          privacyMode: state.sharing.privacyMode,
          passcode:
            state.sharing.privacyMode === "passcode-protected"
              ? state.sharing.passcode
              : undefined,
          enableExpiry: state.sharing.enableExpiry,
          expiryDate: state.sharing.enableExpiry
            ? state.sharing.expiryDate
            : undefined,
          allowReplay: state.sharing.allowReplay,
          allowDownload: state.sharing.allowDownload,
          allowReshare: state.sharing.allowReshare,
          deliveryMode: state.sharing.deliveryMode,
          scheduledDateTime:
            state.sharing.deliveryMode === "schedule-later"
              ? state.sharing.scheduledDateTime
              : undefined,
        }),
      });

      const payload = (await response.json()) as {
        slug?: string;
        url?: string;
        path?: string;
        editToken?: string;
        publishedAt?: string;
        error?: { message?: string };
      };

      if (!response.ok || !payload.slug || !payload.url || !payload.editToken) {
        throw new Error(
          payload.error?.message ??
            "Could not publish your gift right now. Please try again.",
        );
      }

      updateField("publishedGift", {
        slug: payload.slug,
        url: payload.url,
        path: payload.path ?? `/g/${payload.slug}`,
        editToken: payload.editToken,
        publishedAt: payload.publishedAt ?? new Date().toISOString(),
      });
      saveDraft();

      notify({
        title: "Your keepsake is live!",
        description:
          "Saved permanently to Neon PostgreSQL with your unique private link.",
        tone: "success",
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to publish gift.";
      setPublishError(message);
      notify({
        title: "Publishing failed",
        description: message,
        tone: "error",
      });
    } finally {
      setPublishing(false);
    }
  };

  const handleCopyLink = async () => {
    if (!publishedUrl) return;
    try {
      await navigator.clipboard.writeText(publishedUrl);
      notify({
        title: "Gift link copied",
        description: "Share it privately with your recipient.",
        tone: "success",
      });
    } catch {
      notify({
        title: "Copy failed",
        description: "Please copy the link manually from the URL box.",
        tone: "error",
      });
    }
  };

  const whatsappHref = publishedUrl
    ? `https://wa.me/?text=${encodeURIComponent(`${state.sharing.whatsappMessage}\n\n${publishedUrl}`)}`
    : undefined;

  const mailtoHref = publishedUrl
    ? `mailto:?subject=${encodeURIComponent(state.sharing.emailSubject)}&body=${encodeURIComponent(`${state.sharing.emailBody}\n\nOpen your keepsake here:\n${publishedUrl}`)}`
    : undefined;

  return (
    <Container className="py-10 sm:py-14">
      {/* Intro Row */}
      <div className="mb-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div className="space-y-2">
          <p className="font-mono text-xs tracking-[0.2em] text-champagne-gold uppercase">
            Step 4 of 4 · Share &amp; Delivery (Final Step)
          </p>
          <h1 className="font-display text-3xl font-semibold text-snow-white sm:text-5xl">
            Ready to Make Someone Smile?
          </h1>
          <p className="max-w-2xl text-sm text-warm-ivory/80 sm:text-base">
            Review your keepsake cover, configure privacy and delivery, and
            publish to generate your unique private recipient link.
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
            {state.occasion} ·{" "}
            <span className="font-semibold text-champagne-gold">
              {activeTemplate.title}
            </span>
          </p>
        </div>
      </div>

      {/* 50/50 Balanced Two-Column Layout */}
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2">
        {/* Left Column: Gift Cover Preview + Live Published Link + Final Review */}
        <div className="space-y-6">
          {/* 1. Gift Cover Preview */}
          <Card variant="elevated" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-snow-white">
                  Gift Cover Preview
                </h2>
                <p className="text-xs text-warm-ivory/70">
                  First screen your recipient sees upon opening
                </p>
              </div>
              <div
                className="inline-flex rounded-full border border-champagne-gold/25 bg-midnight-forest p-1"
                role="group"
                aria-label="Cover preview viewport"
              >
                <button
                  type="button"
                  aria-pressed={state.previewViewport === "desktop"}
                  onClick={() => updateField("previewViewport", "desktop")}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium",
                    state.previewViewport === "desktop"
                      ? "bg-champagne-gold text-midnight-forest"
                      : "text-warm-ivory/75",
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
                      : "text-warm-ivory/75",
                  )}
                >
                  <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                  Mobile
                </button>
              </div>
            </div>

            <div
              className={cn(
                "mx-auto overflow-hidden rounded-2xl border border-champagne-gold/30 bg-gradient-to-br p-6 text-center transition-all",
                activeTheme.surfaceClass,
                state.previewViewport === "mobile" ? "max-w-[300px]" : "w-full",
              )}
            >
              <div className="flex items-center justify-between text-[11px] text-champagne-gold">
                <span>{state.occasion}</span>
                <span>From {displaySender}</span>
              </div>

              <div className="relative my-4 aspect-[16/9] w-full overflow-hidden rounded-xl border border-champagne-gold/25">
                <Image
                  src={activeTemplate.image}
                  alt={activeTemplate.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 45vw"
                  className="object-cover"
                />
              </div>

              <p className="font-mono text-[10px] tracking-[0.2em] text-champagne-gold uppercase">
                For {displayRecipient}
              </p>
              <h3 className="mt-1 font-serif text-3xl font-semibold text-snow-white">
                {activeTemplate.title}
              </h3>
              <p className="mt-1.5 text-xs text-warm-ivory/80">
                A personalized winter keepsake is waiting for you.
              </p>

              <p className="mt-5 font-serif text-xs text-warm-ivory/60">
                Frost &amp; Fizz Digital Keepsake
              </p>
            </div>
          </Card>

          {/* 2. Live Published Gift Link Card */}
          <Card variant="elevated" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-serif text-2xl font-semibold text-snow-white">
                Your Gift&apos;s Special Link
              </h2>
              {publishedUrl ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-champagne-gold/40 bg-midnight-forest px-3 py-1 font-mono text-[11px] text-champagne-gold">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Published · Live
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-champagne-gold/30 bg-midnight-forest px-3 py-1 font-mono text-[11px] text-warm-ivory/80">
                  <Info className="h-3.5 w-3.5" aria-hidden="true" />
                  Not Published Yet
                </span>
              )}
            </div>

            {publishedUrl ? (
              <div className="space-y-3">
                <div className="rounded-xl border border-champagne-gold/40 bg-midnight-forest/90 px-4 py-3 font-mono text-xs break-all text-champagne-gold">
                  {publishedUrl}
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleCopyLink}
                    leftIcon={<Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                  >
                    Copy Link
                  </Button>
                  <Link
                    href={state.publishedGift!.path}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-champagne-gold/40 bg-deep-evergreen px-4 text-xs font-semibold text-warm-ivory hover:border-champagne-gold hover:text-snow-white"
                  >
                    <span>Open Published Gift</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-xs leading-relaxed text-warm-ivory/80 sm:text-sm">
                  Click{" "}
                  <strong className="text-champagne-gold">Publish Gift</strong>{" "}
                  below to save your keepsake to Neon PostgreSQL and generate a
                  cryptographically unique recipient URL.
                </p>
                <div className="rounded-xl border border-dashed border-champagne-gold/30 bg-midnight-forest/75 px-4 py-3 font-mono text-xs text-warm-ivory/65">
                  Unique URL will appear here after publishing
                </div>
              </div>
            )}
          </Card>

          {/* 3. Final Review Checklist */}
          <Card variant="elevated" className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-serif text-2xl font-semibold text-snow-white">
                Final Review Checklist
              </h2>
              <Link
                href="/create/step-3"
                className="text-xs font-semibold text-champagne-gold hover:text-snow-white"
              >
                Review Preview →
              </Link>
            </div>

            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {checklist.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-champagne-gold/20 bg-midnight-forest/65 px-3.5 py-2.5 text-xs"
                >
                  <span className="flex items-center gap-2 text-warm-ivory">
                    {item.complete ? (
                      <CheckCircle2
                        className="h-4 w-4 shrink-0 text-champagne-gold"
                        aria-hidden="true"
                      />
                    ) : (
                      <Circle
                        className="h-4 w-4 shrink-0 text-warm-ivory/40"
                        aria-hidden="true"
                      />
                    )}
                    <span>{item.label}</span>
                  </span>
                  {!item.complete && item.id !== "persistence" && (
                    <Link
                      href={item.stepHref}
                      className="font-semibold text-champagne-gold hover:underline"
                    >
                      Fix
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </Card>
        </div>

        {/* Right Column: Share Tabs + Privacy + Delivery */}
        <div className="space-y-6">
          {/* 1. Share Your Keepsake (4 Live Tabs) */}
          <Card variant="elevated" className="space-y-5">
            <h2 className="font-serif text-2xl font-semibold text-snow-white">
              Share Your Keepsake
            </h2>

            <div
              role="tablist"
              aria-label="Sharing methods"
              className="grid grid-cols-2 gap-2 sm:grid-cols-4"
            >
              {SHARE_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = state.sharing.activeShareTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => updateSharing({ activeShareTab: tab.id })}
                    className={cn(
                      "flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors",
                      active
                        ? "border-champagne-gold bg-deep-evergreen text-champagne-gold"
                        : "border-champagne-gold/20 bg-midnight-forest/70 text-warm-ivory/75 hover:border-champagne-gold/50",
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {state.sharing.activeShareTab === "whatsapp" && (
              <div className="space-y-3">
                <Textarea
                  label="Prepared WhatsApp Message"
                  value={state.sharing.whatsappMessage}
                  onChange={(e) =>
                    updateSharing({ whatsappMessage: e.target.value })
                  }
                  hint="Includes your unique keepsake link automatically when shared."
                />
                {whatsappHref ? (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-champagne-gold px-6 text-sm font-semibold text-midnight-forest hover:bg-warm-ivory"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Open WhatsApp with Gift Link</span>
                  </a>
                ) : (
                  <Button variant="secondary" disabled className="w-full">
                    Publish Gift First to Share via WhatsApp
                  </Button>
                )}
              </div>
            )}

            {state.sharing.activeShareTab === "email" && (
              <div className="space-y-3">
                <Input
                  label="Email Subject"
                  value={state.sharing.emailSubject}
                  onChange={(e) =>
                    updateSharing({ emailSubject: e.target.value })
                  }
                />
                <Textarea
                  label="Prepared Email Message"
                  value={state.sharing.emailBody}
                  onChange={(e) => updateSharing({ emailBody: e.target.value })}
                  hint="Opens your default email app with the published link pre-filled."
                />
                {mailtoHref ? (
                  <a
                    href={mailtoHref}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-champagne-gold px-6 text-sm font-semibold text-midnight-forest hover:bg-warm-ivory"
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    <span>Open Email App with Gift Link</span>
                  </a>
                ) : (
                  <Button variant="secondary" disabled className="w-full">
                    Publish Gift First to Share via Email App
                  </Button>
                )}
              </div>
            )}

            {state.sharing.activeShareTab === "copy-link" && (
              <div className="space-y-3 rounded-xl border border-champagne-gold/20 bg-midnight-forest/65 p-4 text-xs text-warm-ivory/80">
                {publishedUrl ? (
                  <>
                    <p className="font-mono break-all text-champagne-gold">
                      {publishedUrl}
                    </p>
                    <Button
                      variant="primary"
                      className="w-full"
                      onClick={handleCopyLink}
                      leftIcon={<Copy className="h-4 w-4" aria-hidden="true" />}
                    >
                      Copy Published Gift Link
                    </Button>
                  </>
                ) : (
                  <>
                    <p>
                      Publish your gift below to generate your unique 128-bit
                      private URL for one-click copying.
                    </p>
                    <Button variant="secondary" disabled className="w-full">
                      Publish Gift First to Copy Link
                    </Button>
                  </>
                )}
              </div>
            )}

            {state.sharing.activeShareTab === "qr-code" && (
              <div className="space-y-4 rounded-xl border border-champagne-gold/20 bg-midnight-forest/65 p-5 text-center text-xs text-warm-ivory/80">
                {qrDataUrl && publishedUrl ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.35, ease: FESTIVE_EASE }}
                    className="space-y-4"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={qrDataUrl}
                      alt={`QR code for ${publishedUrl}`}
                      className="mx-auto h-48 w-48 rounded-xl border border-champagne-gold/40 bg-warm-ivory p-2 shadow-lg"
                    />
                    <a
                      href={qrDataUrl}
                      download={`frost-and-fizz-${state.publishedGift?.slug ?? "gift"}.png`}
                      className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-champagne-gold px-5 text-xs font-semibold text-midnight-forest hover:bg-warm-ivory"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Download QR Code (PNG)</span>
                    </a>
                  </motion.div>
                ) : (
                  <>
                    <QrCode
                      className="mx-auto h-10 w-10 text-champagne-gold/70"
                      aria-hidden="true"
                    />
                    <p>
                      Publish your gift below to generate a scannable QR code
                      encoding your real recipient URL.
                    </p>
                  </>
                )}
              </div>
            )}
          </Card>

          {/* 2. Privacy Controls */}
          <Card variant="elevated" className="space-y-5">
            <div className="flex items-center gap-2">
              <ShieldCheck
                className="h-5 w-5 text-champagne-gold"
                aria-hidden="true"
              />
              <h2 className="font-serif text-2xl font-semibold text-snow-white">
                Keep Your Gift Just Between You
              </h2>
            </div>

            <fieldset className="space-y-2.5">
              <legend className="text-xs font-semibold tracking-wider text-champagne-gold uppercase">
                Link Privacy
              </legend>
              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-champagne-gold/20 bg-midnight-forest/65 px-4 py-3 text-sm text-warm-ivory">
                <input
                  type="radio"
                  name="privacyMode"
                  checked={state.sharing.privacyMode === "anyone-with-link"}
                  onChange={() =>
                    updateSharing({ privacyMode: "anyone-with-link" })
                  }
                  className="accent-champagne-gold"
                />
                <span>Anyone with the private link</span>
              </label>

              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-champagne-gold/20 bg-midnight-forest/65 px-4 py-3 text-sm text-warm-ivory">
                <input
                  type="radio"
                  name="privacyMode"
                  checked={state.sharing.privacyMode === "passcode-protected"}
                  onChange={() =>
                    updateSharing({ privacyMode: "passcode-protected" })
                  }
                  className="accent-champagne-gold"
                />
                <span className="inline-flex items-center gap-1.5">
                  <Lock
                    className="h-3.5 w-3.5 text-champagne-gold"
                    aria-hidden="true"
                  />
                  Protected with a passcode
                </span>
              </label>
            </fieldset>

            {state.sharing.privacyMode === "passcode-protected" && (
              <Input
                label="Recipient Passcode"
                type="password"
                placeholder="Minimum 4 characters"
                value={state.sharing.passcode}
                onChange={(e) => {
                  updateSharing({ passcode: e.target.value });
                  if (errors.passcode) {
                    setErrors((prev) => ({ ...prev, passcode: "" }));
                  }
                }}
                error={errors.passcode || undefined}
                hint="Hashed with scrypt on the server upon publish. Never stored in plaintext or localStorage."
              />
            )}

            <div className="space-y-3 border-t border-champagne-gold/15 pt-4">
              <label className="flex cursor-pointer items-center gap-2.5 text-sm text-warm-ivory">
                <input
                  type="checkbox"
                  checked={state.sharing.enableExpiry}
                  onChange={(e) =>
                    updateSharing({ enableExpiry: e.target.checked })
                  }
                  className="h-4 w-4 accent-champagne-gold"
                />
                Enable gift expiry date
              </label>

              {state.sharing.enableExpiry && (
                <Input
                  label="Expire Access On"
                  type="date"
                  value={state.sharing.expiryDate}
                  onChange={(e) => {
                    updateSharing({ expiryDate: e.target.value });
                    if (errors.expiryDate) {
                      setErrors((prev) => ({ ...prev, expiryDate: "" }));
                    }
                  }}
                  error={errors.expiryDate || undefined}
                />
              )}

              <div className="space-y-2 pt-1 text-xs text-warm-ivory/85">
                <label className="flex cursor-pointer items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={state.sharing.allowReplay}
                    onChange={(e) =>
                      updateSharing({ allowReplay: e.target.checked })
                    }
                    className="h-4 w-4 accent-champagne-gold"
                  />
                  Allow replaying the gift experience
                </label>
                <label className="flex cursor-pointer items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={state.sharing.allowDownload}
                    onChange={(e) =>
                      updateSharing({ allowDownload: e.target.checked })
                    }
                    className="h-4 w-4 accent-champagne-gold"
                  />
                  Allow downloading attached photos or media
                </label>
                <label className="flex cursor-pointer items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={state.sharing.allowReshare}
                    onChange={(e) =>
                      updateSharing({ allowReshare: e.target.checked })
                    }
                    className="h-4 w-4 accent-champagne-gold"
                  />
                  Allow recipient to share the gift link with others
                </label>
              </div>
            </div>
          </Card>

          {/* 3. Delivery Controls */}
          <Card variant="elevated" className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-snow-white">
              Send It at the Perfect Moment
            </h2>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                aria-pressed={state.sharing.deliveryMode === "send-now"}
                onClick={() => updateSharing({ deliveryMode: "send-now" })}
                className={cn(
                  "flex cursor-pointer items-center gap-2.5 rounded-xl border p-4 text-left text-sm font-semibold transition-colors",
                  state.sharing.deliveryMode === "send-now"
                    ? "border-champagne-gold bg-deep-evergreen text-snow-white"
                    : "border-champagne-gold/20 bg-midnight-forest/65 text-warm-ivory/80",
                )}
              >
                <Send
                  className="h-4 w-4 text-champagne-gold"
                  aria-hidden="true"
                />
                <span>Send Now</span>
              </button>

              <button
                type="button"
                aria-pressed={state.sharing.deliveryMode === "schedule-later"}
                onClick={() =>
                  updateSharing({ deliveryMode: "schedule-later" })
                }
                className={cn(
                  "flex cursor-pointer items-center gap-2.5 rounded-xl border p-4 text-left text-sm font-semibold transition-colors",
                  state.sharing.deliveryMode === "schedule-later"
                    ? "border-champagne-gold bg-deep-evergreen text-snow-white"
                    : "border-champagne-gold/20 bg-midnight-forest/65 text-warm-ivory/80",
                )}
              >
                <CalendarClock
                  className="h-4 w-4 text-champagne-gold"
                  aria-hidden="true"
                />
                <span>Schedule for Later</span>
              </button>
            </div>

            {state.sharing.deliveryMode === "schedule-later" && (
              <Input
                label="Scheduled Reveal Date & Time"
                type="datetime-local"
                value={state.sharing.scheduledDateTime}
                onChange={(e) => {
                  updateSharing({ scheduledDateTime: e.target.value });
                  if (errors.scheduledDateTime) {
                    setErrors((prev) => ({ ...prev, scheduledDateTime: "" }));
                  }
                }}
                error={errors.scheduledDateTime || undefined}
                hint="Server enforces this reveal time on /g/[slug] before displaying content. Share the link manually or via WhatsApp/Email."
              />
            )}
          </Card>
        </div>
      </div>

      {/* Full-Width Bottom Publish CTA Panel */}
      <Card
        variant="burgundy"
        className="mt-10 flex flex-col items-center gap-4 p-8 text-center sm:p-10"
      >
        <p className="font-mono text-xs tracking-[0.2em] text-champagne-gold uppercase">
          Final Step · Step 4 of 4
        </p>
        <h2 className="font-serif text-3xl font-semibold text-snow-white sm:text-4xl">
          {publishedUrl
            ? "Your Keepsake Is Published & Ready to Share."
            : "Every Little Detail Is Ready."}
        </h2>
        <p className="max-w-xl text-sm text-warm-ivory/85">
          {publishedUrl
            ? "Your gift is saved permanently in Neon PostgreSQL. Share the link or QR code above, or open it to preview as a recipient."
            : "Publish now to save your keepsake permanently in Neon PostgreSQL and generate your secure private gift link."}
        </p>

        {publishError && (
          <p
            role="alert"
            className="max-w-lg rounded-lg border border-champagne-gold/40 bg-midnight-forest/90 px-4 py-2.5 text-xs font-medium text-champagne-gold"
          >
            {publishError}
          </p>
        )}

        <div className="mt-2 flex flex-wrap items-center justify-center gap-4">
          <Button
            variant="primary"
            size="lg"
            loading={publishing}
            leftIcon={<Sparkles className="h-4 w-4" aria-hidden="true" />}
            onClick={handlePublishGift}
          >
            {publishedUrl ? "Publish New Copy" : "Publish Gift & Generate Link"}
          </Button>
          <Link
            href="/create/step-3"
            className="inline-flex items-center gap-2 text-sm font-medium text-warm-ivory hover:text-champagne-gold"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Preview</span>
          </Link>
        </div>
      </Card>
    </Container>
  );
}

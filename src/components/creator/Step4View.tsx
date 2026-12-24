"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  Circle,
  Copy,
  Info,
  Lock,
  Mail,
  MessageCircle,
  Monitor,
  QrCode,
  Send,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { Container } from "@/components/design-system/Container";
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

  const activeTemplate = getTemplateById(state.templateId);
  const activeTheme = getThemeById(state.themeId);
  const displayRecipient = state.recipientName.trim() || "Someone Special";
  const displaySender = state.senderName.trim() || "You";
  const checklist = getFinalReviewChecklist(state);

  const handleValidateConfiguration = () => {
    const s1 = validateStep1(state);
    const s2 = validateStep2(state);
    const s4 = validateStep4(state);
    const combined = { ...s1.errors, ...s2.errors, ...s4.errors };

    if (Object.keys(combined).length > 0) {
      setErrors(combined);
      notify({
        title: "Please review configuration errors",
        description: Object.values(combined)[0],
        tone: "error",
      });
      return;
    }

    setErrors({});
    saveDraft();
    notify({
      title: "Gift configuration validated",
      description:
        "All required fields, privacy rules, and delivery preferences are valid and ready for Phase 4 server persistence & live link generation.",
      tone: "success",
    });
  };

  return (
    <Container className="py-10 sm:py-14">
      {/* Intro Row */}
      <div className="mb-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div className="space-y-2">
          <p className="font-mono text-xs tracking-[0.2em] text-champagne-gold uppercase">
            Step 4 of 4 · Share &amp; Delivery (Final Step)
          </p>
          <h1 className="font-serif text-3xl font-semibold text-snow-white sm:text-5xl">
            Ready to Make Someone Smile?
          </h1>
          <p className="max-w-2xl text-sm text-warm-ivory/80 sm:text-base">
            Review your keepsake cover, prepare your sharing note, and configure
            privacy and delivery preferences.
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
        {/* Left Column: Gift Cover Preview + Link Status + Final Review */}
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

              <div className="mt-5">
                <span className="inline-flex h-10 items-center justify-center rounded-full bg-champagne-gold px-6 text-xs font-semibold text-midnight-forest">
                  Open Your Surprise (Cover Preview)
                </span>
              </div>
              <p className="mt-4 font-serif text-xs text-warm-ivory/60">
                Frost &amp; Fizz Digital Keepsake
              </p>
            </div>
          </Card>

          {/* 2. Honest Gift Link Boundary */}
          <Card variant="elevated" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-serif text-2xl font-semibold text-snow-white">
                Your Gift&apos;s Special Link
              </h2>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-champagne-gold/35 bg-midnight-forest px-3 py-1 font-mono text-[11px] text-champagne-gold">
                <Info className="h-3.5 w-3.5" aria-hidden="true" />
                Awaiting Phase 4 Persistence
              </span>
            </div>

            <p className="text-xs leading-relaxed text-warm-ivory/80 sm:text-sm">
              Your complete gift configuration is preserved in this studio. A
              real, cryptographically unique recipient URL (
              <code className="font-mono text-champagne-gold">/g/[slug]</code>)
              will be minted when server-side Neon PostgreSQL publishing and
              object-storage media uploads are connected in{" "}
              <strong className="text-snow-white">Phase 4</strong>.
            </p>

            <div className="rounded-xl border border-dashed border-champagne-gold/30 bg-midnight-forest/75 px-4 py-3 font-mono text-xs text-warm-ivory/65">
              Link will be generated upon server publish (not yet persisted)
            </div>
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
          {/* 1. Share Your Keepsake (4 Tabs) */}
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
                  hint="Your unique gift link will be appended automatically once published in Phase 4."
                />
                <Button variant="secondary" disabled className="w-full">
                  Open WhatsApp (Available after Phase 4 Publish)
                </Button>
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
                />
                <Button variant="secondary" disabled className="w-full">
                  Open Email App (Available after Phase 4 Publish)
                </Button>
              </div>
            )}

            {state.sharing.activeShareTab === "copy-link" && (
              <div className="space-y-3 rounded-xl border border-champagne-gold/20 bg-midnight-forest/65 p-4 text-xs text-warm-ivory/80">
                <p>
                  One-click link copying activates as soon as the gift is
                  persisted to Neon PostgreSQL and assigned a real 128-bit
                  private slug.
                </p>
                <Button variant="secondary" disabled className="w-full">
                  Copy Gift Link (Awaiting Server Publish)
                </Button>
              </div>
            )}

            {state.sharing.activeShareTab === "qr-code" && (
              <div className="space-y-3 rounded-xl border border-champagne-gold/20 bg-midnight-forest/65 p-5 text-center text-xs text-warm-ivory/80">
                <QrCode
                  className="mx-auto h-10 w-10 text-champagne-gold/70"
                  aria-hidden="true"
                />
                <p>
                  A scannable high-resolution PNG/SVG QR keepsake card will
                  render here once your gift receives its permanent Phase 4 URL.
                </p>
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
                  <Lock className="h-3.5 w-3.5 text-champagne-gold" aria-hidden="true" />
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
                hint="Held in memory only (never saved to localStorage). Hashed with scrypt on the server in Phase 4."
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
                <Send className="h-4 w-4 text-champagne-gold" aria-hidden="true" />
                <span>Send Now</span>
              </button>

              <button
                type="button"
                aria-pressed={state.sharing.deliveryMode === "schedule-later"}
                onClick={() => updateSharing({ deliveryMode: "schedule-later" })}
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
                hint="Server-gated reveal enforcement activates when published in Phase 4."
              />
            )}
          </Card>
        </div>
      </div>

      {/* Full-Width Bottom CTA Panel */}
      <Card
        variant="burgundy"
        className="mt-10 flex flex-col items-center gap-4 p-8 text-center sm:p-10"
      >
        <p className="font-mono text-xs tracking-[0.2em] text-champagne-gold uppercase">
          Final Step · Step 4 of 4
        </p>
        <h2 className="font-serif text-3xl font-semibold text-snow-white sm:text-4xl">
          Every Little Detail Is Ready.
        </h2>
        <p className="max-w-xl text-sm text-warm-ivory/85">
          Validate your complete gift configuration now. Publishing to Neon
          PostgreSQL and generating your live shareable link connects in Phase 4.
        </p>

        <div className="mt-2 flex flex-wrap items-center justify-center gap-4">
          <Button
            variant="primary"
            size="lg"
            onClick={handleValidateConfiguration}
          >
            Validate Gift Configuration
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

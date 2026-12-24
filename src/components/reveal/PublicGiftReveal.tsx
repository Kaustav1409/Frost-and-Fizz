"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CalendarClock,
  Clock,
  Download,
  Gift,
  Lock,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { BrandWordmark } from "@/components/design-system/BrandWordmark";
import { Container } from "@/components/design-system/Container";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import {
  MAGIC_ADD_ONS,
  getTemplateById,
  getThemeById,
  type CreatorTemplateId,
  type CreatorThemeId,
} from "@/lib/creator";
import type { PublicGiftResult } from "@/lib/gifts/service";
import { cn } from "@/lib/utils/cn";

export function PublicGiftReveal({
  slug,
  initialResult,
}: {
  slug: string;
  initialResult: PublicGiftResult;
}) {
  const [passcode, setPasscode] = useState("");
  const [unlocking, setUnlocking] = useState(false);
  const [unlockError, setUnlockError] = useState<string | null>(null);
  const [unwrapped, setUnwrapped] = useState(false);
  const [selectedOrnamentIndex, setSelectedOrnamentIndex] = useState(0);

  if (initialResult.state === "not_found") {
    return (
      <Container size="narrow" className="py-24 text-center">
        <Card variant="elevated" className="space-y-5 p-10">
          <p className="font-mono text-xs tracking-widest text-champagne-gold uppercase">
            Keepsake Unavailable
          </p>
          <h1 className="font-serif text-4xl font-semibold text-snow-white">
            This Gift Link Could Not Be Found
          </h1>
          <p className="mx-auto max-w-md text-sm leading-relaxed text-warm-ivory/80">
            The link may be incomplete, or the keepsake may have been removed by
            its sender.
          </p>
          <div className="pt-2">
            <Link
              href="/"
              className="inline-flex h-11 items-center justify-center rounded-full bg-champagne-gold px-6 text-sm font-semibold text-midnight-forest hover:bg-warm-ivory"
            >
              Visit Frost &amp; Fizz
            </Link>
          </div>
        </Card>
      </Container>
    );
  }

  if (initialResult.state === "expired") {
    return (
      <Container size="narrow" className="py-24 text-center">
        <Card variant="elevated" className="space-y-5 p-10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-champagne-gold/30 bg-midnight-forest text-champagne-gold">
            <Clock className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="font-mono text-xs tracking-widest text-champagne-gold uppercase">
            Keepsake Expired
          </p>
          <h1 className="font-serif text-4xl font-semibold text-snow-white">
            This Keepsake Has Closed
          </h1>
          <p className="mx-auto max-w-md text-sm leading-relaxed text-warm-ivory/80">
            This private gift for{" "}
            <strong className="text-snow-white">
              {initialResult.teaser.recipientName}
            </strong>{" "}
            reached its configured expiration date and is no longer accessible.
          </p>
        </Card>
      </Container>
    );
  }

  if (initialResult.state === "scheduled") {
    const revealDate = new Date(initialResult.scheduledRevealAt);
    return (
      <Container size="narrow" className="py-24 text-center">
        <Card variant="burgundy" className="space-y-5 p-10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-champagne-gold/40 bg-midnight-forest text-champagne-gold">
            <CalendarClock className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="font-mono text-xs tracking-widest text-champagne-gold uppercase">
            Scheduled Keepsake · For {initialResult.teaser.recipientName}
          </p>
          <h1 className="font-serif text-4xl font-semibold text-snow-white">
            A Surprise Is Waiting for the Perfect Moment
          </h1>
          <p className="mx-auto max-w-md text-sm leading-relaxed text-warm-ivory/85">
            {initialResult.teaser.senderName} scheduled this{" "}
            {initialResult.teaser.occasion} keepsake to open on:
          </p>
          <p className="font-mono text-base font-semibold text-champagne-gold">
            {revealDate.toLocaleString(undefined, {
              dateStyle: "full",
              timeStyle: "short",
            })}
          </p>
          <p className="text-xs text-warm-ivory/65">
            Return to this link once the reveal time arrives.
          </p>
        </Card>
      </Container>
    );
  }

  if (initialResult.state === "locked") {
    const handleUnlock = async (event: React.FormEvent) => {
      event.preventDefault();
      setUnlocking(true);
      setUnlockError(null);

      try {
        const res = await fetch(`/api/gifts/${slug}/unlock`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ passcode }),
        });

        const payload = (await res.json()) as {
          unlocked?: boolean;
          error?: { message?: string };
        };

        if (!res.ok || !payload.unlocked) {
          setUnlockError(
            payload.error?.message ?? "Incorrect passcode. Please try again.",
          );
          setUnlocking(false);
          return;
        }

        // Reload to receive server-rendered unlocked gift + authorized media cookies.
        window.location.reload();
      } catch {
        setUnlockError("Unable to verify passcode right now. Please try again.");
        setUnlocking(false);
      }
    };

    return (
      <Container size="narrow" className="py-20 sm:py-28">
        <Card variant="elevated" className="space-y-6 p-8 text-center sm:p-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-champagne-gold/40 bg-velvet-burgundy text-champagne-gold">
            <Lock className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <p className="font-mono text-xs tracking-[0.2em] text-champagne-gold uppercase">
              Private Keepsake · For {initialResult.teaser.recipientName}
            </p>
            <h1 className="font-serif text-3xl font-semibold text-snow-white sm:text-4xl">
              Enter Your Passcode to Open
            </h1>
            <p className="mx-auto max-w-md text-sm text-warm-ivory/80">
              {initialResult.teaser.senderName} protected this{" "}
              {initialResult.teaser.occasion} keepsake with a private passcode.
            </p>
          </div>

          <form
            onSubmit={handleUnlock}
            className="mx-auto max-w-sm space-y-4 text-left"
          >
            <Input
              label="Passcode"
              type="password"
              placeholder="Enter passcode"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              error={unlockError ?? undefined}
              required
            />
            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={unlocking}
              className="w-full"
            >
              Unlock Keepsake
            </Button>
          </form>
        </Card>
      </Container>
    );
  }

  // Authorized & Ready: Render full interactive gift reveal
  const { gift } = initialResult;
  const template = getTemplateById(gift.templateId as CreatorTemplateId);
  const theme = getThemeById(gift.themeId as CreatorThemeId);
  const customization = gift.customization as {
    dedicationSignature?: string;
    showReplayButton?: boolean;
  };
  const signature = customization.dedicationSignature || "With love";
  const activeOrnament = gift.ornaments[selectedOrnamentIndex] ?? gift.ornaments[0];

  return (
    <div className={cn("w-full bg-gradient-to-b py-12 sm:py-20", theme.surfaceClass)}>
      <Container size="narrow" className="space-y-16">
        {/* Stage 1: Personalized Welcome */}
        <section className="space-y-6 text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-champagne-gold/35 bg-midnight-forest/80 px-4 py-1.5 font-mono text-[11px] tracking-[0.2em] text-champagne-gold uppercase">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            For {gift.recipientName} · {gift.occasion}
          </p>

          <h1 className="font-serif text-4xl font-semibold text-snow-white sm:text-6xl sm:leading-[1.1]">
            {gift.messageTitle || "A Little Surprise, Made Just for You"}
          </h1>

          <p className="mx-auto max-w-xl text-base text-warm-ivory/85">
            A personalized {template.title}, crafted with care by{" "}
            <span className="font-semibold text-champagne-gold">
              {gift.senderName}
            </span>
            .
          </p>

          {!unwrapped ? (
            <Card
              variant="burgundy"
              className="mx-auto max-w-lg space-y-6 p-8 text-center"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-champagne-gold/35">
                <Image
                  src={template.image}
                  alt={template.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 520px"
                  className="object-cover"
                />
              </div>
              <div className="space-y-2">
                <h2 className="font-serif text-3xl font-semibold text-snow-white">
                  A Little Surprise Awaits
                </h2>
                <p className="text-sm text-warm-ivory/80">
                  Take your time. There&apos;s something heartfelt inside.
                </p>
              </div>
              <Button
                variant="primary"
                size="lg"
                leftIcon={<Gift className="h-4 w-4" aria-hidden="true" />}
                onClick={() => setUnwrapped(true)}
              >
                Unwrap Your Gift
              </Button>
            </Card>
          ) : (
            <div className="space-y-14 text-left">
              {/* Stage 2: Interactive Keepsake Ornaments / Wishes */}
              {gift.ornaments.length > 0 && (
                <Card variant="elevated" className="space-y-5 p-7 text-center sm:p-9">
                  <p className="font-mono text-xs tracking-[0.2em] text-champagne-gold uppercase">
                    Your Keepsake · {template.title}
                  </p>
                  <h2 className="font-serif text-3xl font-semibold text-snow-white">
                    A Few Things That Make You Wonderful
                  </h2>
                  <div className="flex flex-wrap justify-center gap-2.5">
                    {gift.ornaments.map((orn, idx) => (
                      <button
                        key={orn.id}
                        type="button"
                        onClick={() => setSelectedOrnamentIndex(idx)}
                        className={cn(
                          "cursor-pointer rounded-full border px-4 py-2 text-xs font-semibold transition-all",
                          idx === selectedOrnamentIndex
                            ? "border-champagne-gold bg-champagne-gold text-midnight-forest"
                            : "border-champagne-gold/35 bg-midnight-forest/80 text-champagne-gold hover:border-champagne-gold",
                        )}
                      >
                        ✦ {orn.label}
                      </button>
                    ))}
                  </div>
                  {activeOrnament && (
                    <div className="mx-auto max-w-lg rounded-2xl border border-champagne-gold/30 bg-midnight-forest/80 p-6">
                      <h3 className="font-serif text-2xl font-semibold text-champagne-gold">
                        {activeOrnament.label}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-warm-ivory/90">
                        {activeOrnament.note}
                      </p>
                    </div>
                  )}
                </Card>
              )}

              {/* Stage 3: Warm Ivory Personal Letter */}
              <Card
                variant="ivory"
                className="space-y-5 p-8 sm:p-12"
              >
                <p className="font-mono text-[11px] tracking-[0.2em] text-velvet-burgundy uppercase">
                  Personal Letter
                </p>
                <h2 className="font-serif text-3xl font-semibold text-midnight-forest">
                  {gift.recipientGreeting || `Dearest ${gift.recipientName},`}
                </h2>
                <p
                  className={cn(
                    "whitespace-pre-line text-base leading-8 text-midnight-forest/90",
                    gift.messageStyle === "italic" && "italic",
                    gift.messageStyle === "handwriting" &&
                      "font-serif text-xl italic",
                  )}
                >
                  {gift.personalMessage}
                </p>
                <div className="border-t border-midnight-forest/15 pt-5">
                  <p className="font-serif text-2xl italic text-velvet-burgundy">
                    {signature}, {gift.senderName}
                  </p>
                  <p className="mt-1 font-mono text-xs text-midnight-forest/65">
                    {gift.occasion}
                  </p>
                </div>
              </Card>

              {/* Stage 4: Permanent Photos & Memories */}
              {gift.photos.length > 0 && (
                <section className="space-y-5">
                  <div className="text-center">
                    <p className="font-mono text-xs tracking-[0.2em] text-champagne-gold uppercase">
                      Shared Moments
                    </p>
                    <h2 className="mt-1 font-serif text-3xl font-semibold text-snow-white">
                      Moments Worth Keeping
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    {gift.photos.map((photo) => (
                      <figure
                        key={photo.id}
                        className="overflow-hidden rounded-2xl border border-champagne-gold/30 bg-deep-evergreen/75 ff-card-glow"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={photo.url}
                          alt={photo.caption || "Shared keepsake memory"}
                          className="aspect-[4/3] w-full object-cover"
                        />
                        <figcaption className="flex items-center justify-between gap-3 p-4">
                          <span className="text-sm text-warm-ivory/90">
                            {photo.caption || "A cherished memory"}
                          </span>
                          {gift.privacy.allowDownload && (
                            <a
                              href={photo.url}
                              download
                              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-champagne-gold/35 text-champagne-gold hover:bg-champagne-gold hover:text-midnight-forest"
                              aria-label="Download photo"
                            >
                              <Download className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          )}
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                </section>
              )}

              {/* Stage 5: Magic Add-Ons */}
              {gift.addOns.length > 0 && (
                <Card variant="elevated" className="space-y-4 p-7">
                  <p className="font-mono text-xs tracking-[0.2em] text-champagne-gold uppercase">
                    Hidden Surprises
                  </p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {gift.addOns.map((addon) => {
                      const meta = MAGIC_ADD_ONS.find((m) => m.id === addon.id);
                      return (
                        <div
                          key={addon.id}
                          className="rounded-xl border border-champagne-gold/25 bg-midnight-forest/75 p-4"
                        >
                          <p className="font-serif text-xl font-semibold text-champagne-gold">
                            {meta?.title ?? addon.id}
                          </p>
                          {addon.note && (
                            <p className="mt-1 text-sm text-warm-ivory/85">
                              {addon.note}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </Card>
              )}

              {/* Stage 6: Final Dedication & Closing */}
              <Card
                variant="burgundy"
                className="space-y-6 p-8 text-center sm:p-12"
              >
                <p className="font-mono text-xs tracking-[0.2em] text-champagne-gold uppercase">
                  One Last Little Surprise
                </p>
                <blockquote className="font-serif text-3xl leading-snug italic text-snow-white sm:text-4xl">
                  “{gift.finalDedication || "Thank you for making this year brighter."}”
                </blockquote>
                <p className="text-sm font-medium text-champagne-gold">
                  — {signature}, {gift.senderName}
                </p>

                <div className="border-t border-champagne-gold/20 pt-6">
                  <BrandWordmark size="sm" align="center" href="/" />
                </div>

                {gift.privacy.allowReplay &&
                  customization.showReplayButton !== false && (
                    <div className="pt-2">
                      <Button
                        variant="secondary"
                        leftIcon={
                          <RotateCcw className="h-4 w-4" aria-hidden="true" />
                        }
                        onClick={() => {
                          setUnwrapped(false);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                      >
                        Replay Your Gift
                      </Button>
                    </div>
                  )}
              </Card>
            </div>
          )}
        </section>
      </Container>
    </div>
  );
}

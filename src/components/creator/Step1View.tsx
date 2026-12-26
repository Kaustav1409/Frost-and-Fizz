"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { Container } from "@/components/design-system/Container";
import { FESTIVE_EASE } from "@/components/festive";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import {
  CREATOR_OCCASIONS,
  CREATOR_TEMPLATES,
  CREATOR_THEMES,
  getTemplateById,
  getThemeById,
  useGiftCreator,
  validateStep1,
} from "@/lib/creator";
import { cn } from "@/lib/utils/cn";

export function Step1View() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { state, hydrated, updateField, applyQuerySelection } = useGiftCreator();
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!hydrated) return;
    const template = searchParams.get("template");
    const keepsake = searchParams.get("keepsake");
    const occasion = searchParams.get("occasion");
    if (template || keepsake || occasion) {
      applyQuerySelection({ template, keepsake, occasion });
    }
  }, [hydrated, searchParams, applyQuerySelection]);

  const activeTemplate = getTemplateById(state.templateId);
  const activeTheme = getThemeById(state.themeId);
  const displayRecipient = state.recipientName.trim() || "Someone Special";

  const handleContinue = () => {
    const result = validateStep1(state);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    router.push("/create/step-2");
  };

  return (
    <Container className="py-10 sm:py-14">
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Left ~60% configuration flow */}
        <div className="space-y-8 lg:col-span-7">
          <header className="space-y-2.5">
            <p className="font-mono text-xs tracking-[0.2em] text-champagne-gold uppercase">
              Step 1 of 4 · Gift Creator Studio
            </p>
            <h1 className="font-display text-3xl font-semibold text-snow-white sm:text-5xl">
              Choose Your Keepsake &amp; Atmosphere.
            </h1>
            <p className="max-w-2xl font-serif text-lg leading-relaxed text-warm-ivory/88">
              Select the digital keepsake format, festive visual theme, and who
              you are celebrating. No account required.
            </p>
          </header>

          {/* 1. Select an Experience Template */}
          <section aria-labelledby="template-section-heading" className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2
                id="template-section-heading"
                className="font-headline text-2xl font-normal text-snow-white"
              >
                1. Select an Experience Template
              </h2>
              <span className="font-mono text-xs text-champagne-gold/80">
                4 bespoke formats
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {CREATOR_TEMPLATES.map((template) => {
                const selected = state.templateId === template.id;
                return (
                  <button
                    key={template.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => updateField("templateId", template.id)}
                    className={cn(
                      "group flex cursor-pointer flex-col overflow-hidden rounded-2xl border text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-gold",
                      selected
                        ? "border-champagne-gold bg-deep-evergreen/90 ring-1 ring-champagne-gold/60 ff-card-glow"
                        : "border-champagne-gold/20 bg-deep-evergreen/50 hover:border-champagne-gold/50 hover:bg-deep-evergreen/75",
                    )}
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-midnight-navy">
                      <Image
                        src={template.image}
                        alt={template.title}
                        fill
                        sizes="(max-width: 640px) 100vw, 35vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-midnight-forest/90 via-transparent to-transparent"
                      />
                      <span className="absolute top-3 left-3 rounded-full border border-champagne-gold/35 bg-midnight-forest/85 px-2.5 py-0.5 text-[11px] font-semibold text-champagne-gold backdrop-blur-sm">
                        {template.badge}
                      </span>
                      {selected && (
                        <span className="absolute top-3 right-3 flex h-6 w-6 items-center justify-center rounded-full bg-champagne-gold text-midnight-forest shadow">
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      )}
                    </div>
                    <div className="space-y-1.5 p-4">
                      <h3 className="font-serif text-xl font-semibold text-snow-white">
                        {template.title}
                      </h3>
                      <p className="text-xs leading-relaxed text-warm-ivory/75">
                        {template.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. Choose Visual Theme */}
          <section aria-labelledby="theme-section-heading" className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2
                id="theme-section-heading"
                className="font-serif text-2xl font-semibold text-snow-white"
              >
                2. Choose Visual Theme
              </h2>
              <span className="font-mono text-xs text-warm-ivory/65">
                Sets lighting, ribbons &amp; framing
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {CREATOR_THEMES.map((theme) => {
                const selected = state.themeId === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => updateField("themeId", theme.id)}
                    className={cn(
                      "flex cursor-pointer items-center gap-3.5 rounded-xl border p-4 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-gold",
                      selected
                        ? "border-champagne-gold bg-deep-evergreen/90 ring-1 ring-champagne-gold/60"
                        : "border-champagne-gold/20 bg-midnight-forest/70 hover:border-champagne-gold/45",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-champagne-gold/40"
                      style={{ backgroundColor: theme.swatchPrimary }}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full"
                        style={{ backgroundColor: theme.swatchAccent }}
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-serif text-lg font-semibold text-snow-white">
                        {theme.name}
                      </span>
                      <span className="block text-xs text-warm-ivory/70">
                        {theme.subtitle}
                      </span>
                    </span>
                    {selected && (
                      <Check
                        className="h-4 w-4 shrink-0 text-champagne-gold"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          {/* 3. Who Is This Keepsake For? */}
          <Card variant="elevated" className="space-y-5">
            <h2 className="font-serif text-2xl font-semibold text-snow-white">
              3. Who Is This Keepsake For?
            </h2>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Input
                label="Recipient’s Name"
                placeholder="e.g. Elena, Mom, David"
                value={state.recipientName}
                onChange={(e) => {
                  updateField("recipientName", e.target.value);
                  if (errors.recipientName) {
                    setErrors((prev) => ({ ...prev, recipientName: "" }));
                  }
                }}
                error={errors.recipientName || undefined}
                hint="Shown on the welcome screen when they open your link."
                required
              />

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="occasion-select"
                  className="text-sm font-semibold tracking-wide text-warm-ivory"
                >
                  Occasion
                </label>
                <select
                  id="occasion-select"
                  value={state.occasion}
                  onChange={(e) => updateField("occasion", e.target.value)}
                  className="h-11 w-full rounded-lg border border-champagne-gold/25 bg-midnight-navy/80 px-4 text-sm text-snow-white transition-colors hover:border-champagne-gold/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-gold"
                >
                  {CREATOR_OCCASIONS.map((occasion) => (
                    <option key={occasion} value={occasion} className="bg-midnight-navy">
                      {occasion}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-warm-ivory/65">
                  Sets the seasonal greeting across your keepsake.
                </p>
              </div>
            </div>

            <Input
              label="From (Your Name — Optional)"
              placeholder="e.g. Kaustav, Your Favorite Sibling"
              value={state.senderName}
              onChange={(e) => updateField("senderName", e.target.value)}
              hint="Displayed on the cover card and closing dedication."
            />
          </Card>
        </div>

        {/* Right ~40% Sticky Live Recipient Preview */}
        <aside className="lg:sticky lg:top-28 lg:col-span-5">
          <Card variant="elevated" className="space-y-5 border-champagne-gold/30 p-6">
            <div className="flex items-center justify-between gap-2">
              <p className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-widest text-champagne-gold uppercase">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Live Recipient Preview
              </p>
              <span className="rounded-full border border-champagne-gold/30 bg-midnight-forest px-3 py-0.5 text-xs font-medium text-warm-ivory">
                {activeTheme.name}
              </span>
            </div>

            <motion.div
              key={`${state.templateId}-${state.themeId}`}
              initial={{ opacity: 0.72, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, ease: FESTIVE_EASE }}
              className={cn(
                "relative overflow-hidden rounded-2xl border border-champagne-gold/30 bg-gradient-to-br p-5",
                activeTheme.surfaceClass,
              )}
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-champagne-gold/25">
                <Image
                  src={activeTemplate.image}
                  alt={activeTemplate.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-midnight-forest/90 via-midnight-forest/20 to-transparent"
                />
                <span className="absolute top-3 left-3 rounded-full border border-champagne-gold/35 bg-midnight-forest/80 px-2.5 py-0.5 text-[11px] font-semibold text-champagne-gold backdrop-blur-sm">
                  {activeTemplate.badge}
                </span>
              </div>

              <div className="mt-5 space-y-2 text-center">
                <p className="font-mono text-[11px] tracking-[0.18em] text-champagne-gold uppercase">
                  For {displayRecipient} · {state.occasion}
                </p>
                <h3 className="font-serif text-3xl font-semibold text-snow-white">
                  {activeTemplate.title}
                </h3>
                <p className="text-sm text-warm-ivory/80">
                  {activeTemplate.subtitle}
                </p>
                <p className="pt-2 font-mono text-[11px] text-warm-ivory/55">
                  frostandfizz.com/g/preview-draft
                </p>
              </div>
            </motion.div>

            <Button
              variant="primary"
              size="lg"
              className="w-full"
              onClick={handleContinue}
              rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
            >
              Continue to Personalize
            </Button>
          </Card>
        </aside>
      </div>
    </Container>
  );
}

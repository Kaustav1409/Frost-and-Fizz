import type { Metadata } from "next";
import { ArrowLeft, CheckCircle2, Sparkles } from "lucide-react";
import { Container } from "@/components/design-system/Container";
import { Card } from "@/components/ui/Card";
import { StyledLink } from "@/components/ui/Link";
import {
  GIFT_KEEPSAKES,
  GIFT_OCCASIONS,
  GIFT_TEMPLATES,
  type GiftKeepsake,
  type GiftOccasion,
  type GiftTemplate,
} from "@/lib/validation/gift";

export const metadata: Metadata = {
  title: "Gift Creator Studio",
  description:
    "Begin crafting your personalized Frost & Fizz digital keepsake.",
};

const OCCASION_LABELS: Record<GiftOccasion, string> = {
  christmas: "Christmas 2026",
  "new-year": "New Year 2027",
  "valentines-day": "Valentine's Day",
  birthday: "Birthday",
  anniversary: "Anniversary",
  "friendship-day": "Friendship Day",
  graduation: "Graduation",
  farewell: "Farewell",
  "personal-celebration": "Personal Celebration",
};

const TEMPLATE_LABELS: Record<GiftTemplate, string> = {
  "velvet-gift-box": "Magical Gift Boxes",
  "winter-letter": "Personal Winter Letter",
  "memory-gallery": "Photo & Memory Gallery",
  "christmas-photo-studio": "Christmas Photo Studio",
  "video-gif-greeting": "GIF & Short Video Maker",
};

const KEEPSAKE_LABELS: Record<GiftKeepsake, string> = {
  "tree-of-appreciation": "Tree of Appreciation",
  "new-year-wish-jar": "New Year Wish Jar",
  "hidden-surprise-box": "Hidden Surprise Box",
  "festive-minigame": "Festive Mini-Game",
};

function resolveParam<T extends string>(
  value: string | string[] | undefined,
  allowed: readonly T[],
  fallback: T,
): T {
  const single = Array.isArray(value) ? value[0] : value;
  if (single && (allowed as readonly string[]).includes(single)) {
    return single as T;
  }
  return fallback;
}

export default async function CreateGiftEntryPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const occasion = resolveParam(params.occasion, GIFT_OCCASIONS, "christmas");
  const template = resolveParam(
    params.template,
    GIFT_TEMPLATES,
    "velvet-gift-box",
  );
  const keepsake = resolveParam(
    params.keepsake,
    GIFT_KEEPSAKES,
    "tree-of-appreciation",
  );

  return (
    <Container size="narrow" className="py-16 sm:py-24">
      <Card variant="elevated" className="space-y-8 p-8 sm:p-10">
        <div className="space-y-3">
          <p className="inline-flex items-center gap-2 rounded-full border border-champagne-gold/30 bg-midnight-forest px-3.5 py-1 font-mono text-[11px] tracking-widest text-champagne-gold uppercase">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Gift Creator Studio · Entry Point
          </p>

          <h1 className="font-serif text-3xl font-semibold text-snow-white sm:text-5xl">
            Your Keepsake Selection Is Ready.
          </h1>

          <p className="text-sm leading-relaxed text-warm-ivory/80 sm:text-base">
            You entered the Gift Creator Studio from Frost &amp; Fizz. The full
            4-step interactive studio (Steps 1–4 personalization, live preview,
            media uploads, and shareable gift link creation) is scheduled for{" "}
            <strong className="font-semibold text-champagne-gold">
              Phase 3 &amp; Phase 4
            </strong>
            .
          </p>
        </div>

        <dl className="grid grid-cols-1 gap-4 rounded-2xl border border-champagne-gold/20 bg-midnight-forest/75 p-5 sm:grid-cols-3">
          <div>
            <dt className="font-mono text-[11px] tracking-wider text-warm-ivory/60 uppercase">
              Occasion
            </dt>
            <dd className="mt-1 font-serif text-xl font-semibold text-snow-white">
              {OCCASION_LABELS[occasion]}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[11px] tracking-wider text-warm-ivory/60 uppercase">
              Experience Format
            </dt>
            <dd className="mt-1 font-serif text-xl font-semibold text-snow-white">
              {TEMPLATE_LABELS[template]}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[11px] tracking-wider text-warm-ivory/60 uppercase">
              Interactive Keepsake
            </dt>
            <dd className="mt-1 font-serif text-xl font-semibold text-snow-white">
              {KEEPSAKE_LABELS[keepsake]}
            </dd>
          </div>
        </dl>

        <div className="space-y-2.5 rounded-xl border border-champagne-gold/15 bg-deep-evergreen/55 p-5">
          <p className="font-mono text-xs tracking-wider text-champagne-gold uppercase">
            Already Verified Under the Hood
          </p>
          <ul className="space-y-2 text-sm text-warm-ivory/80">
            <li className="flex items-center gap-2">
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-champagne-gold"
                aria-hidden="true"
              />
              Neon PostgreSQL schema (gifts, memories, keepsake items, media
              assets)
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-champagne-gold"
                aria-hidden="true"
              />
              Neon private S3 Object Storage presigned upload &amp; validation
              layer
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-champagne-gold"
                aria-hidden="true"
              />
              Scrypt passcode protection, 128-bit gift slugs, and Zod validation
            </li>
          </ul>
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-2">
          <StyledLink href="/" variant="pill-primary">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Return to Homepage</span>
          </StyledLink>
          <StyledLink href="/design-system" variant="pill">
            Inspect Design System
          </StyledLink>
        </div>
      </Card>
    </Container>
  );
}

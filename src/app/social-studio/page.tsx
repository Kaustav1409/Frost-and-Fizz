import { Sparkles } from "lucide-react";
import { Container } from "@/components/design-system/Container";
import { SocialMediaStudio } from "@/components/social/SocialMediaStudio";

export default function SocialStudioPage() {
  return (
    <div className="py-12 sm:py-16">
      <Container className="space-y-8">
        <div className="max-w-2xl space-y-3">
          <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.24em] text-champagne-gold">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            New Year Social Media Studio
          </p>
          <h1 className="font-display text-4xl font-semibold text-snow-white sm:text-5xl">
            Design posts built for midnight.
          </h1>
          <p className="font-serif text-lg leading-relaxed text-soft-silver/88 sm:text-xl">
            Create Instagram Stories, Posts, WhatsApp Status cards, and Facebook
            greetings with your own photo and export at exact platform resolution.
          </p>
        </div>

        <SocialMediaStudio />
      </Container>
    </div>
  );
}

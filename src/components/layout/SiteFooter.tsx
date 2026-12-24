import { BrandWordmark } from "@/components/design-system/BrandWordmark";
import { Container } from "@/components/design-system/Container";
import { StyledLink } from "@/components/ui/Link";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-champagne-gold/15 bg-midnight-navy/55 py-12">
      <Container className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-3">
          <BrandWordmark size="sm" href="/" />
          <p className="max-w-md text-xs leading-relaxed text-warm-ivory/65">
            A luxury festive digital gifting atelier engineered for heartfelt
            letters, cherished memories, interactive keepsakes, and private
            recipient reveals.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs text-warm-ivory/75">
          <StyledLink href="/" variant="nav">
            Overview
          </StyledLink>
          <StyledLink href="/design-system" variant="nav">
            Design System
          </StyledLink>
          <StyledLink href="/status" variant="nav">
            System Status
          </StyledLink>
        </div>
      </Container>
    </footer>
  );
}

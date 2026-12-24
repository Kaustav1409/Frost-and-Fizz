import { BrandWordmark } from "@/components/design-system/BrandWordmark";
import { Container } from "@/components/design-system/Container";
import { StyledLink } from "@/components/ui/Link";

const FOOTER_LINKS = [
  { href: "/#experiences", label: "Experiences" },
  { href: "/create?occasion=christmas", label: "Christmas" },
  { href: "/create?occasion=new-year", label: "New Year" },
  { href: "/create?template=christmas-photo-studio", label: "Photo Studio" },
  { href: "/create?template=video-gif-greeting", label: "GIF & Video Maker" },
] as const;

export function SiteFooter() {
  return (
    <footer className="border-t border-champagne-gold/15 bg-midnight-navy/70 py-12">
      <Container className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
        <BrandWordmark size="sm" href="/" />

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-x-6 gap-y-2"
        >
          {FOOTER_LINKS.map((item) => (
            <StyledLink
              key={item.label}
              href={item.href}
              variant="nav"
              className="text-xs font-medium tracking-wide text-warm-ivory/80 hover:text-champagne-gold sm:text-sm"
            >
              {item.label}
            </StyledLink>
          ))}
        </nav>

        <div className="flex flex-col items-start gap-2 lg:items-end">
          <p className="text-xs text-warm-ivory/65">
            © 2026 Frost &amp; Fizz. Crafted for winter wonder.
          </p>
          <div className="flex items-center gap-3 text-[11px] text-warm-ivory/50">
            <StyledLink
              href="/design-system"
              variant="nav"
              className="text-[11px] text-warm-ivory/55 hover:text-champagne-gold"
            >
              Design System
            </StyledLink>
            <span aria-hidden="true">·</span>
            <StyledLink
              href="/status"
              variant="nav"
              className="text-[11px] text-warm-ivory/55 hover:text-champagne-gold"
            >
              System Status
            </StyledLink>
          </div>
        </div>
      </Container>
    </footer>
  );
}

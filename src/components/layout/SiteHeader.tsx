"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { BrandWordmark } from "@/components/design-system/BrandWordmark";
import { Container } from "@/components/design-system/Container";
import { StyledLink } from "@/components/ui/Link";
import { cn } from "@/lib/utils/cn";

const PRIMARY_NAV_ITEMS = [
  { href: "/#experiences", label: "Experiences" },
  { href: "/create?occasion=christmas", label: "Christmas" },
  { href: "/create?occasion=new-year", label: "New Year" },
  { href: "/create?template=christmas-photo-studio", label: "Photo Studio" },
  { href: "/create?template=video-gif-greeting", label: "GIF & Video Maker" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-champagne-gold/15 bg-midnight-forest/88 backdrop-blur-md">
      <Container className="flex items-center justify-between gap-4 py-4">
        <BrandWordmark size="sm" href="/" className="shrink-0" />

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-4 lg:flex xl:gap-6"
        >
          {PRIMARY_NAV_ITEMS.map((item) => (
            <StyledLink
              key={item.label}
              href={item.href}
              variant="nav"
              className="whitespace-nowrap text-[13px] font-medium tracking-wide text-warm-ivory/85 hover:text-champagne-gold"
            >
              {item.label}
            </StyledLink>
          ))}
        </nav>

        <div className="hidden items-center gap-5 md:flex">
          <StyledLink
            href="/#gifting-ritual"
            variant="nav"
            className="whitespace-nowrap text-[13px] font-medium tracking-wide text-warm-ivory/85 hover:text-champagne-gold"
          >
            How It Works
          </StyledLink>
          <StyledLink
            href="/create"
            variant="pill-primary"
            aria-current={pathname === "/create" ? "page" : undefined}
            className="h-10 whitespace-nowrap px-5 text-xs sm:text-sm"
          >
            Create Your Gift
          </StyledLink>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-primary-nav"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-champagne-gold/30 bg-deep-evergreen/70 text-warm-ivory transition-colors hover:border-champagne-gold hover:text-snow-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-gold lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-primary-nav"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-champagne-gold/30 bg-deep-evergreen/70 text-warm-ivory transition-colors hover:border-champagne-gold hover:text-snow-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-gold md:hidden"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </Container>

      {mobileOpen && (
        <nav
          id="mobile-primary-nav"
          aria-label="Mobile navigation"
          className="border-t border-champagne-gold/15 bg-midnight-forest/98 px-5 py-5 lg:hidden"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-1.5">
            {PRIMARY_NAV_ITEMS.map((item) => (
              <StyledLink
                key={item.label}
                href={item.href}
                variant="nav"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-base text-warm-ivory hover:bg-deep-evergreen/70 hover:text-champagne-gold"
              >
                {item.label}
              </StyledLink>
            ))}
            <StyledLink
              href="/#gifting-ritual"
              variant="nav"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 text-base text-warm-ivory hover:bg-deep-evergreen/70 hover:text-champagne-gold"
            >
              How It Works
            </StyledLink>

            <div className="my-2 border-t border-champagne-gold/15 pt-3">
              <StyledLink
                href="/create"
                variant="pill-primary"
                onClick={() => setMobileOpen(false)}
                className={cn("w-full justify-center")}
              >
                Create Your Gift
              </StyledLink>
            </div>

            <div className="flex items-center gap-4 px-3 pt-2 text-xs text-warm-ivory/60">
              <StyledLink
                href="/design-system"
                variant="nav"
                onClick={() => setMobileOpen(false)}
                className="text-xs text-warm-ivory/65 hover:text-champagne-gold"
              >
                Design System
              </StyledLink>
              <span aria-hidden="true">·</span>
              <StyledLink
                href="/status"
                variant="nav"
                onClick={() => setMobileOpen(false)}
                className="text-xs text-warm-ivory/65 hover:text-champagne-gold"
              >
                System Status
              </StyledLink>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}

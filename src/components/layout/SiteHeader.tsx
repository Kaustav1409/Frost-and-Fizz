"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { BrandWordmark } from "@/components/design-system/BrandWordmark";
import { Container } from "@/components/design-system/Container";
import { StyledLink } from "@/components/ui/Link";
import { cn } from "@/lib/utils/cn";

const NAV_ITEMS = [
  { href: "/", label: "Overview" },
  { href: "/design-system", label: "Design System" },
  { href: "/status", label: "System Status" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-champagne-gold/15 bg-midnight-forest/85 backdrop-blur-md">
      <Container className="flex items-center justify-between gap-4 py-4">
        <BrandWordmark size="sm" href="/" />

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <StyledLink
                key={item.href}
                href={item.href}
                variant="nav"
                aria-current={active ? "page" : undefined}
                className={cn(
                  active &&
                    "text-champagne-gold underline decoration-champagne-gold/60 underline-offset-8",
                )}
              >
                {item.label}
              </StyledLink>
            );
          })}
          <span className="rounded-full border border-champagne-gold/30 bg-velvet-burgundy/60 px-3 py-1 font-mono text-[11px] font-medium tracking-wider text-warm-ivory">
            PHASE 1 FOUNDATION
          </span>
        </nav>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-primary-nav"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-champagne-gold/30 bg-deep-evergreen/70 text-warm-ivory transition-colors hover:border-champagne-gold hover:text-snow-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-gold md:hidden"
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
          className="border-t border-champagne-gold/15 bg-midnight-forest/95 px-5 py-4 md:hidden"
        >
          <div className="flex flex-col gap-2">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href;
              return (
                <StyledLink
                  key={item.href}
                  href={item.href}
                  variant="nav"
                  onClick={() => setMobileOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-lg px-3 py-2.5 text-base",
                    active
                      ? "bg-deep-evergreen text-champagne-gold"
                      : "hover:bg-deep-evergreen/60",
                  )}
                >
                  {item.label}
                </StyledLink>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}

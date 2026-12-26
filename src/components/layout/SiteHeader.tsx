"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { BrandWordmark } from "@/components/design-system/BrandWordmark";
import { Container } from "@/components/design-system/Container";
import { NewYearSoundToggle } from "@/components/newyear/NewYearSoundToggle";
import { StyledLink } from "@/components/ui/Link";
import { cn } from "@/lib/utils/cn";

const PRIMARY_NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/create", label: "Create" },
  { href: "/games", label: "Games" },
  { href: "/experiences", label: "Experiences" },
  { href: "/countdown", label: "Countdown" },
  { href: "/wish-wall", label: "Wish Wall" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full border-b transition-all duration-200",
        scrolled
          ? "border-champagne-gold/20 bg-[#070B18]/92 backdrop-blur-xl shadow-[0_8px_32px_rgba(3,5,12,0.65)]"
          : "border-champagne-gold/10 bg-[#070B18]/80 backdrop-blur-md",
      )}
    >
      <Container className="flex items-center justify-between gap-4 py-3.5">
        <BrandWordmark size="sm" href="/" className="shrink-0" />

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-5 lg:flex xl:gap-6"
        >
          {PRIMARY_NAV_ITEMS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname?.startsWith(item.href);
            return (
              <StyledLink
                key={item.href}
                href={item.href}
                variant="nav"
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative whitespace-nowrap text-[13px] font-medium tracking-wide transition-colors",
                  active
                    ? "text-champagne-gold"
                    : "text-warm-ivory/80 hover:text-champagne-gold",
                )}
              >
                {item.label}
              </StyledLink>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <NewYearSoundToggle className="hidden xl:inline-flex" />
          <StyledLink
            href="/create"
            variant="pill-primary"
            size="sm"
            className="whitespace-nowrap"
          >
            Create Your Gift
          </StyledLink>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-primary-nav"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-champagne-gold/30 bg-deep-evergreen/75 text-warm-ivory hover:border-champagne-gold hover:text-snow-white lg:hidden"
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
          className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-champagne-gold/30 bg-deep-evergreen/75 text-warm-ivory hover:border-champagne-gold hover:text-snow-white md:hidden"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </Container>

      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            id="mobile-primary-nav"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden border-t border-champagne-gold/15 bg-[#070B18] px-5 lg:hidden"
          >
            <div className="mx-auto flex max-w-7xl flex-col gap-1 py-4">
              {PRIMARY_NAV_ITEMS.map((item) => (
                <StyledLink
                  key={item.href}
                  href={item.href}
                  variant="nav"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-base text-warm-ivory hover:bg-deep-evergreen/80 hover:text-champagne-gold"
                >
                  {item.label}
                </StyledLink>
              ))}
              <StyledLink
                href="/social-studio"
                variant="nav"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-base text-warm-ivory hover:bg-deep-evergreen/80 hover:text-champagne-gold"
              >
                Social Media Studio
              </StyledLink>
              <StyledLink
                href="/gif-video-maker"
                variant="nav"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-base text-warm-ivory hover:bg-deep-evergreen/80 hover:text-champagne-gold"
              >
                GIF &amp; Video Studio
              </StyledLink>
              <StyledLink
                href="/capsule"
                variant="nav"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-base text-warm-ivory hover:bg-deep-evergreen/80 hover:text-champagne-gold"
              >
                Memory Capsule
              </StyledLink>
              <StyledLink
                href="/resolutions"
                variant="nav"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-base text-warm-ivory hover:bg-deep-evergreen/80 hover:text-champagne-gold"
              >
                2027 Resolutions
              </StyledLink>
              <StyledLink
                href="/groups"
                variant="nav"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-base text-warm-ivory hover:bg-deep-evergreen/80 hover:text-champagne-gold"
              >
                Group Rooms
              </StyledLink>

              <div className="my-2 border-t border-champagne-gold/15 pt-3">
                <StyledLink
                  href="/create"
                  variant="pill-primary"
                  onClick={() => setMobileOpen(false)}
                  className="w-full justify-center"
                >
                  Create Your New Year Gift
                </StyledLink>
              </div>
              <div className="flex items-center justify-between px-2 pt-2">
                <NewYearSoundToggle />
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

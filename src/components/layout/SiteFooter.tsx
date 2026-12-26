"use client";

import { BrandWordmark } from "@/components/design-system/BrandWordmark";
import { Container } from "@/components/design-system/Container";
import { NewYearSoundToggle } from "@/components/newyear/NewYearSoundToggle";
import { StyledLink } from "@/components/ui/Link";

const FOOTER_GROUPS = [
  {
    title: "Create",
    links: [
      { href: "/create", label: "Digital Gift Creator" },
      { href: "/social-studio", label: "Social Media Studio" },
      { href: "/gif-video-maker", label: "Animated GIF Studio" },
      { href: "/capsule", label: "Memory Capsule" },
    ],
  },
  {
    title: "Celebrate",
    links: [
      { href: "/games", label: "New Year Games" },
      { href: "/countdown", label: "Live Countdown" },
      { href: "/wish-wall", label: "Wish Wall" },
      { href: "/resolutions", label: "2027 Resolutions" },
      { href: "/groups", label: "Group Rooms" },
    ],
  },
  {
    title: "Trust",
    links: [
      { href: "/privacy", label: "Privacy Policy" },
      { href: "/terms", label: "Terms of Service" },
      { href: "/contact", label: "Contact & Support" },
      { href: "/status", label: "System Status" },
      { href: "/design-system", label: "Design System" },
    ],
  },
] as const;

export function SiteFooter() {
  return (
    <footer className="relative z-10 bg-[#04060E]/88 backdrop-blur-md pt-0 pb-14">
      <Container>
        <div className="ny-ribbon-rule mb-14" aria-hidden="true" />
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="space-y-4">
            <BrandWordmark size="sm" href="/" />
            <p className="max-w-xs text-sm leading-relaxed text-soft-silver/75">
              A private, refined digital gifting destination crafted exclusively
              for New Year 2027. No account required to create or open a memory.
            </p>
            <NewYearSoundToggle showVolume />
          </div>

          {FOOTER_GROUPS.map((group) => (
            <div key={group.title} className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-champagne-gold/90">
                {group.title}
              </p>
              <ul className="space-y-2">
                {group.links.map((item) => (
                  <li key={item.href}>
                    <StyledLink
                      href={item.href}
                      variant="nav"
                      className="text-sm text-soft-silver/80 hover:text-champagne-gold"
                    >
                      {item.label}
                    </StyledLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-champagne-gold/10 pt-6 text-xs text-soft-silver/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026–2027 The New Year Gift. Crafted for midnight memories.</p>
          <p>New Year 2027 Edition · Private &amp; Account-Free</p>
        </div>
      </Container>
    </footer>
  );
}

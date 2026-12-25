import Link from "next/link";
import type { ReactNode } from "react";
import { BRAND } from "@/components/design-system/tokens";
import { Container } from "@/components/design-system/Container";

export interface LegalTocItem {
  id: string;
  label: string;
}

interface LegalPageShellProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  lastUpdated: string;
  draftNotice: string;
  toc?: readonly LegalTocItem[];
  children: ReactNode;
}

const RELATED_LINKS = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Service" },
  { href: "/contact", label: "Contact & Support" },
] as const;

export function LegalPageShell({
  eyebrow,
  title,
  subtitle,
  lastUpdated,
  draftNotice,
  toc,
  children,
}: LegalPageShellProps) {
  return (
    <div className="relative py-12 sm:py-16 lg:py-20">
      <Container className="max-w-4xl">
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex flex-wrap items-center gap-2 text-xs text-warm-ivory/65">
            <li>
              <Link
                href="/"
                className="transition-colors hover:text-champagne-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-gold"
              >
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-champagne-gold" aria-current="page">
              {title}
            </li>
          </ol>
        </nav>

        <header className="mb-8 border-b border-champagne-gold/20 pb-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-champagne-gold">
            {eyebrow}
          </p>
          <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-snow-white sm:text-5xl">
            {title}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-warm-ivory/80">
            {subtitle}
          </p>
          <p className="mt-4 text-xs text-warm-ivory/60">
            {BRAND.name} · Last updated: <span className="text-warm-ivory/80">{lastUpdated}</span>
          </p>
        </header>

        <div
          role="note"
          className="mb-10 rounded-xl border border-champagne-gold/30 bg-deep-evergreen/55 px-5 py-4 text-sm leading-relaxed text-warm-ivory/90"
        >
          <p className="font-semibold text-champagne-gold">Draft Pending Legal Review</p>
          <p className="mt-1 text-warm-ivory/80">{draftNotice}</p>
        </div>

        {toc && toc.length > 0 && (
          <nav
            aria-label="On this page"
            className="mb-10 rounded-xl border border-champagne-gold/20 bg-midnight-navy/50 p-5"
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-champagne-gold">
              Contents
            </p>
            <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {toc.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className="text-sm text-warm-ivory/80 underline-offset-4 transition-colors hover:text-champagne-gold hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-gold"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}

        <article className="space-y-10 text-[15px] leading-relaxed text-warm-ivory/85">
          {children}
        </article>

        <nav
          aria-label="Related legal pages"
          className="mt-14 border-t border-champagne-gold/20 pt-8"
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-warm-ivory/60">
            Trust &amp; Policies
          </p>
          <div className="mt-3 flex flex-wrap gap-4">
            {RELATED_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-full border border-champagne-gold/25 bg-deep-evergreen/45 px-4 py-2 text-xs font-medium text-warm-ivory/85 transition-colors hover:border-champagne-gold/60 hover:text-champagne-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-gold"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>
      </Container>
    </div>
  );
}

export function LegalSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24 space-y-3">
      <h2 className="font-serif text-2xl font-semibold text-snow-white sm:text-[1.75rem]">
        {title}
      </h2>
      <div className="space-y-3 text-warm-ivory/80">{children}</div>
    </section>
  );
}

export function OwnerConfigNote({ label }: { label: string }) {
  return (
    <span className="inline-block rounded-md border border-champagne-gold/40 bg-velvet-burgundy/40 px-2 py-0.5 text-xs font-medium text-champagne-gold">
      Awaiting owner configuration: {label}
    </span>
  );
}

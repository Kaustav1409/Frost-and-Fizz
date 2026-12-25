import type { Metadata } from "next";
import { Cormorant, Lato } from "next/font/google";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { BRAND } from "@/components/design-system/tokens";
import {
  FestiveGarlandStrip,
  GlobalSnowfall,
  SantaGloveCursorProvider,
} from "@/components/festive";
import { MotionProvider } from "@/components/layout/MotionProvider";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { ToastProvider } from "@/components/ui/Toast";
import "./globals.css";

const cormorant = Cormorant({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const lato = Lato({
  subsets: ["latin"],
  weight: ["300", "400", "700"],
  variable: "--font-lato",
  display: "swap",
});

const sourceCodePro = localFont({
  src: "./fonts/SourceCodePro-Variable.woff2",
  weight: "200 900",
  style: "normal",
  variable: "--font-source-code-pro",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${BRAND.name} — New Year 2027 Digital Gifting`,
    template: `%s | ${BRAND.name}`,
  },
  description:
    "Create magical, account-free New Year 2027 and Christmas 2026 digital keepsakes with letters, photos, music, and interactive wishes. Making Your Favorite People Smile a Little Brighter.",
  openGraph: {
    title: `${BRAND.name} — Make New Year 2027 Unforgettable`,
    description:
      "Turn your gratitude, memories, and wishes into a private digital keepsake for New Year 2027 or Christmas 2026 — no account required.",
    type: "website",
    siteName: BRAND.name,
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND.name} — Make New Year 2027 Unforgettable`,
    description:
      "Create and share a magical New Year 2027 digital gift via a private link — no app or account needed.",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${lato.variable} ${sourceCodePro.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-midnight-forest text-warm-ivory antialiased">
        <MotionProvider>
          <SantaGloveCursorProvider>
            <ToastProvider>
              <GlobalSnowfall />
              <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-champagne-gold focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-midnight-forest"
              >
                Skip to main content
              </a>
              <SiteHeader />
              <main
                id="main-content"
                className="relative z-10 w-full max-w-full flex-1 overflow-x-clip"
              >
                <FestiveGarlandStrip />
                {children}
              </main>
              <SiteFooter />
            </ToastProvider>
          </SantaGloveCursorProvider>
        </MotionProvider>
      </body>
    </html>
  );
}

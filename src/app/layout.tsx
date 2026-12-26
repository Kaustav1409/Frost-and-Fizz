import type { Metadata } from "next";
import {
  Bodoni_Moda,
  Cormorant_Garamond,
  DM_Serif_Display,
  Great_Vibes,
  Plus_Jakarta_Sans,
} from "next/font/google";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { BRAND } from "@/components/design-system/tokens";
import { MotionProvider } from "@/components/layout/MotionProvider";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { MidnightAmbience } from "@/components/newyear/MidnightAmbience";
import { ToastProvider } from "@/components/ui/Toast";
import "./globals.css";

const bodoniModa = Bodoni_Moda({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-bodoni",
  display: "swap",
});

const dmSerifDisplay = DM_Serif_Display({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-dm-serif",
  display: "swap",
});

const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const greatVibes = Great_Vibes({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-great-vibes",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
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
    default: `${BRAND.name} — ${BRAND.tagline}`,
    template: `%s | ${BRAND.name}`,
  },
  description:
    "Create unforgettable New Year 2027 digital gifts, 16 designer frames, memory capsules, animated greetings, social media posts, playable New Year games, and live midnight countdown experiences.",
  openGraph: {
    title: `${BRAND.name} — Welcome 2027`,
    description: `${BRAND.tagline} Craft personalized New Year gifts, designer frames, capsules, games, and countdown celebrations.`,
    type: "website",
    siteName: BRAND.name,
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND.name} — Welcome 2027`,
    description: `${BRAND.tagline} Share a private New Year 2027 memory via link or QR code.`,
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${bodoniModa.variable} ${dmSerifDisplay.variable} ${cormorantGaramond.variable} ${greatVibes.variable} ${plusJakartaSans.variable} ${sourceCodePro.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-obsidian-black text-warm-ivory antialiased">
        <MotionProvider>
          <ToastProvider>
            <MidnightAmbience />
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-champagne-gold focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-obsidian-black"
            >
              Skip to main content
            </a>
            <SiteHeader />
            <main
              id="main-content"
              className="relative z-10 w-full max-w-full flex-1 overflow-x-clip"
            >
              {children}
            </main>
            <SiteFooter />
          </ToastProvider>
        </MotionProvider>
      </body>
    </html>
  );
}

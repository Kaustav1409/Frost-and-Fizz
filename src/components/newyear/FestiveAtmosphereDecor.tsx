"use client";

/**
 * Original, lightweight inline SVG luxury New Year decorative layer.
 * Suspended champagne-gold star ornaments, delicate silk ribbon curves,
 * and fine meridian lines inspired by high-fashion midnight invitations.
 * Strictly `pointer-events-none`, `aria-hidden`, zero Christmas elements.
 */
export function FestiveHeroDecor() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Delicate top-right silk ribbon arc */}
      <svg
        viewBox="0 0 600 320"
        fill="none"
        className="ny-ornament-drift-a absolute -top-10 right-0 hidden w-[520px] opacity-40 lg:block xl:w-[620px]"
      >
        <defs>
          <linearGradient id="nyRibbonGradA" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F0CE8A" stopOpacity="0" />
            <stop offset="42%" stopColor="#F0CE8A" stopOpacity="0.58" />
            <stop offset="78%" stopColor="#59BDB4" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#7767C8" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M 40 20 C 190 120, 320 20, 560 150"
          stroke="url(#nyRibbonGradA)"
          strokeWidth="1.2"
        />
        <path
          d="M 100 5 C 240 145, 360 55, 595 190"
          stroke="url(#nyRibbonGradA)"
          strokeWidth="0.7"
          strokeOpacity="0.65"
        />
      </svg>

      {/* Suspended left metallic champagne star ornament */}
      <div className="ny-ornament-drift-b absolute top-0 left-[4%] hidden flex-col items-center opacity-70 xl:flex">
        <span className="h-24 w-px bg-gradient-to-b from-champagne-gold/0 via-champagne-gold/55 to-champagne-gold/80" />
        <svg viewBox="0 0 36 36" className="h-7 w-7 drop-shadow-[0_0_12px_rgba(240,206,138,0.65)]">
          <path
            d="M18 1 L21 15 L35 18 L21 21 L18 35 L15 21 L1 18 L15 15 Z"
            fill="#F0CE8A"
            fillOpacity="0.92"
          />
          <circle cx="18" cy="18" r="2.2" fill="#FFFDF9" />
        </svg>
      </div>

      {/* Suspended right frosted-gold diamond pendant */}
      <div className="ny-ornament-drift-c absolute top-0 right-[6%] hidden flex-col items-center opacity-65 lg:flex">
        <span className="h-32 w-px bg-gradient-to-b from-champagne-gold/0 via-champagne-gold/45 to-metallic-gold/75" />
        <svg viewBox="0 0 32 40" className="h-9 w-7 drop-shadow-[0_0_14px_rgba(240,206,138,0.5)]">
          <polygon
            points="16,2 29,20 16,38 3,20"
            fill="rgba(240,206,138,0.12)"
            stroke="#F0CE8A"
            strokeWidth="1.2"
          />
          <polygon
            points="16,9 22,20 16,31 10,20"
            fill="rgba(255,253,249,0.22)"
          />
          <circle cx="16" cy="20" r="1.8" fill="#FFFDF9" />
        </svg>
      </div>

      {/* Subtle bottom-left golden constellation arc */}
      <svg
        viewBox="0 0 360 180"
        fill="none"
        className="ny-ornament-drift-a absolute bottom-6 -left-8 hidden w-[290px] opacity-35 md:block"
      >
        <path
          d="M 10 160 Q 150 40 340 120"
          stroke="#D8B56D"
          strokeWidth="0.9"
          strokeDasharray="3 6"
        />
        <circle cx="95" cy="96" r="2.2" fill="#F0CE8A" />
        <circle cx="215" cy="84" r="1.6" fill="#59BDB4" />
        <circle cx="302" cy="108" r="2" fill="#FFFDF9" />
      </svg>
    </div>
  );
}

/**
 * Celestial rotating meridian ring halo designed to sit behind the hero timepiece.
 */
export function CelestialHaloRings() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 flex items-center justify-center"
    >
      <div className="ny-halo-breathe absolute h-72 w-72 rounded-full bg-radial from-champagne-gold/28 via-violet-accent/18 to-transparent blur-2xl sm:h-[26rem] sm:w-[26rem]" />
      <svg
        viewBox="0 0 400 400"
        fill="none"
        className="ny-spin-slow absolute h-[320px] w-[320px] opacity-45 sm:h-[400px] sm:w-[400px]"
      >
        <circle
          cx="200"
          cy="200"
          r="176"
          stroke="url(#nyHaloRingGrad)"
          strokeWidth="0.85"
          strokeDasharray="4 10"
        />
        <circle
          cx="200"
          cy="200"
          r="152"
          stroke="#D8B56D"
          strokeWidth="0.6"
          strokeOpacity="0.32"
        />
        <circle cx="200" cy="24" r="3" fill="#F0CE8A" />
        <circle cx="376" cy="200" r="2.4" fill="#59BDB4" />
        <circle cx="200" cy="376" r="2.8" fill="#F7F2E8" />
        <circle cx="24" cy="200" r="2.2" fill="#D8B56D" />
        <defs>
          <linearGradient id="nyHaloRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F0CE8A" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#7767C8" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#59BDB4" stopOpacity="0.65" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

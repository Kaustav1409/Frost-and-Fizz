export const BRAND = {
  name: "Frost & Fizz",
  tagline: "Making Your Favorite People Smile a Little Brighter.",
  direction: "Cinematic Wonderland × Luxury Festive Boutique",
} as const;

export const PALETTE = {
  midnightForest: "#10231D",
  deepEvergreen: "#18372C",
  velvetBurgundy: "#5C1728",
  champagneGold: "#D8B878",
  warmIvory: "#F8F2E8",
  midnightNavy: "#111827",
  snowWhite: "#FFFDF8",
} as const;

export type PaletteToken = keyof typeof PALETTE;

export const PALETTE_SWATCHES: ReadonlyArray<{
  token: PaletteToken;
  name: string;
  hex: string;
  role: string;
}> = [
  {
    token: "midnightForest",
    name: "Midnight Forest",
    hex: PALETTE.midnightForest,
    role: "Primary nocturnal background & deep atmospheric canvas",
  },
  {
    token: "deepEvergreen",
    name: "Deep Evergreen",
    hex: PALETTE.deepEvergreen,
    role: "Elevated cards, studio panels, and layered surfaces",
  },
  {
    token: "velvetBurgundy",
    name: "Velvet Burgundy",
    hex: PALETTE.velvetBurgundy,
    role: "Ceremonial wax-seal accents, ribbons, and intimate highlights",
  },
  {
    token: "champagneGold",
    name: "Champagne Gold",
    hex: PALETTE.champagneGold,
    role: "Primary CTAs, tagline typography, hairline borders, and warm glow",
  },
  {
    token: "warmIvory",
    name: "Warm Ivory",
    hex: PALETTE.warmIvory,
    role: "Primary editorial typography and letter parchment surfaces",
  },
  {
    token: "midnightNavy",
    name: "Midnight Navy",
    hex: PALETTE.midnightNavy,
    role: "Nocturnal depth gradients, overlays, and modal backdrops",
  },
  {
    token: "snowWhite",
    name: "Snow White",
    hex: PALETTE.snowWhite,
    role: "Crisp specular highlights and high-contrast display moments",
  },
];

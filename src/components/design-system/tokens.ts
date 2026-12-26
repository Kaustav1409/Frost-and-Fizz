export const BRAND = {
  name: "The New Year Gift",
  tagline: "Give More Than a Wish. Give a Memory.",
  direction: "Midnight Luxury × Celestial Timepiece × New Year 2027",
  year: 2027,
  previousYear: 2026,
} as const;

export const PALETTE = {
  midnightNavy: "#070B18",
  obsidianBlack: "#03050C",
  deepSapphire: "#0E1A36",
  champagneGold: "#E5C583",
  warmIvory: "#F8F4EC",
  softSilver: "#CBD5E1",
  midnightViolet: "#2A1F4D",
  luminousTurquoise: "#4AD8D2",
  snowWhite: "#FFFDF9",
} as const;

export type PaletteToken = keyof typeof PALETTE;

export const PALETTE_SWATCHES: ReadonlyArray<{
  token: PaletteToken;
  name: string;
  hex: string;
  role: string;
}> = [
  {
    token: "midnightNavy",
    name: "Midnight Navy",
    hex: PALETTE.midnightNavy,
    role: "Primary celestial midnight canvas",
  },
  {
    token: "obsidianBlack",
    name: "Obsidian Black",
    hex: PALETTE.obsidianBlack,
    role: "Deep cinematic contrast and hero vignette",
  },
  {
    token: "deepSapphire",
    name: "Deep Sapphire",
    hex: PALETTE.deepSapphire,
    role: "Elevated studio panels, cards, and modals",
  },
  {
    token: "champagneGold",
    name: "Champagne Gold",
    hex: PALETTE.champagneGold,
    role: "Timepiece rim, primary CTAs, tagline, and celebratory highlights",
  },
  {
    token: "warmIvory",
    name: "Warm Ivory",
    hex: PALETTE.warmIvory,
    role: "Primary editorial typography and letter parchment",
  },
  {
    token: "softSilver",
    name: "Soft Silver",
    hex: PALETTE.softSilver,
    role: "Secondary metadata, borders, and celestial accents",
  },
  {
    token: "midnightViolet",
    name: "Midnight Violet",
    hex: PALETTE.midnightViolet,
    role: "Controlled ambient glow behind the 2026→2027 timepiece",
  },
  {
    token: "luminousTurquoise",
    name: "Luminous Turquoise",
    hex: PALETTE.luminousTurquoise,
    role: "Sparingly used aurora spark and live indicator accent",
  },
];

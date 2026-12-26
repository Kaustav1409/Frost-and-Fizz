export type FrameCategory =
  | "Midnight Luxury"
  | "Cinematic Celebration"
  | "Romantic & Emotional"
  | "Modern Editorial";

export type FrameStyleKind =
  | "filigree"
  | "velvet-arch"
  | "black-tie"
  | "champagne-bokeh"
  | "skyline"
  | "fireworks"
  | "aurora"
  | "hourglass"
  | "romantic-glow"
  | "scrapbook"
  | "cinema-dark"
  | "collage-grid"
  | "magazine"
  | "film-poster"
  | "polaroid"
  | "editorial-page";

export interface NewYearFrame {
  id: string;
  name: string;
  category: FrameCategory;
  style: FrameStyleKind;
  bg1: string;
  bg2: string;
  bg3: string;
  accent: string;
  secondary: string;
  text: string;
  tagline: string;
  lightMode?: boolean;
}

export const FRAME_CATEGORIES: readonly FrameCategory[] = [
  "Midnight Luxury",
  "Cinematic Celebration",
  "Romantic & Emotional",
  "Modern Editorial",
] as const;

export const NEW_YEAR_FRAMES: readonly NewYearFrame[] = [
  // A. Midnight Luxury
  {
    id: "midnight-gold",
    name: "Midnight Gold",
    category: "Midnight Luxury",
    style: "filigree",
    bg1: "#05070E",
    bg2: "#0B1120",
    bg3: "#141A2C",
    accent: "#E5C583",
    secondary: "#F6E2B0",
    text: "#FFFDF9",
    tagline: "Deep obsidian & gilded corners",
  },
  {
    id: "velvet-midnight",
    name: "Velvet Midnight",
    category: "Midnight Luxury",
    style: "velvet-arch",
    bg1: "#070D24",
    bg2: "#0F1E48",
    bg3: "#050817",
    accent: "#DFC07A",
    secondary: "#94A3B8",
    text: "#F8F4EC",
    tagline: "Architectural gold arch over sapphire velvet",
  },
  {
    id: "black-tie-countdown",
    name: "Black Tie Countdown",
    category: "Midnight Luxury",
    style: "black-tie",
    bg1: "#040406",
    bg2: "#0D0D12",
    bg3: "#1A1610",
    accent: "#E8C77F",
    secondary: "#FFFFFF",
    text: "#FFFFFF",
    tagline: "High-contrast clock-dial numerals",
  },
  {
    id: "champagne-glow",
    name: "Champagne Glow",
    category: "Midnight Luxury",
    style: "champagne-bokeh",
    bg1: "#1D150C",
    bg2: "#2B1F11",
    bg3: "#0B0805",
    accent: "#F3D999",
    secondary: "#C99A4E",
    text: "#FFF9EE",
    tagline: "Warm effervescent champagne bokeh lights",
  },

  // B. Cinematic Celebration
  {
    id: "skyline-2027",
    name: "Skyline 2027",
    category: "Cinematic Celebration",
    style: "skyline",
    bg1: "#040814",
    bg2: "#0E1B3A",
    bg3: "#1E1638",
    accent: "#E5C583",
    secondary: "#4AD8D2",
    text: "#FFFDF9",
    tagline: "Atmospheric midnight city silhouette",
  },
  {
    id: "fireworks-symphony",
    name: "Fireworks Symphony",
    category: "Cinematic Celebration",
    style: "fireworks",
    bg1: "#03040A",
    bg2: "#0C1026",
    bg3: "#1A0F2E",
    accent: "#F5D07B",
    secondary: "#4AD8D2",
    text: "#FFFDF9",
    tagline: "Multi-layered golden & aurora bursts",
  },
  {
    id: "midnight-aurora",
    name: "Midnight Aurora",
    category: "Cinematic Celebration",
    style: "aurora",
    bg1: "#031018",
    bg2: "#092638",
    bg3: "#251442",
    accent: "#5CE1DA",
    secondary: "#A78BFA",
    text: "#F4FDFF",
    tagline: "Flowing turquoise-violet celestial waves",
  },
  {
    id: "golden-hourglass",
    name: "Golden Hourglass",
    category: "Cinematic Celebration",
    style: "hourglass",
    bg1: "#080A16",
    bg2: "#151830",
    bg3: "#03040A",
    accent: "#E5C583",
    secondary: "#FFFDF9",
    text: "#F8F4EC",
    tagline: "Minimal crystal time-transition emblem",
  },

  // C. Romantic & Emotional
  {
    id: "year-with-you",
    name: "A Year With You",
    category: "Romantic & Emotional",
    style: "romantic-glow",
    bg1: "#1D0E1A",
    bg2: "#33162B",
    bg3: "#0D0711",
    accent: "#F2C6B8",
    secondary: "#E5C583",
    text: "#FFF6F2",
    tagline: "Warm rose-gold intimacy & soft halos",
  },
  {
    id: "favorite-memories",
    name: "Our Favorite Memories",
    category: "Romantic & Emotional",
    style: "scrapbook",
    bg1: "#161115",
    bg2: "#241920",
    bg3: "#0C090C",
    accent: "#E5C583",
    secondary: "#D6C5B3",
    text: "#F9F3EB",
    tagline: "Taped gallery keepsake mount",
  },
  {
    id: "forever-begins",
    name: "Forever Begins Tonight",
    category: "Romantic & Emotional",
    style: "cinema-dark",
    bg1: "#0B0712",
    bg2: "#1D1029",
    bg3: "#06040A",
    accent: "#E9C4B4",
    secondary: "#C4B5FD",
    text: "#FFFDF9",
    tagline: "Starlit vow framing with delicate glow",
  },
  {
    id: "thousand-moments",
    name: "A Thousand Little Moments",
    category: "Romantic & Emotional",
    style: "collage-grid",
    bg1: "#0A0E1B",
    bg2: "#171D33",
    bg3: "#05070E",
    accent: "#E5C583",
    secondary: "#CBD5E1",
    text: "#F8F4EC",
    tagline: "Multi-frame memory contact sheet",
  },

  // D. Modern Editorial
  {
    id: "magazine-cover",
    name: "New Year Magazine Cover",
    category: "Modern Editorial",
    style: "magazine",
    bg1: "#080B14",
    bg2: "#121827",
    bg3: "#05070C",
    accent: "#E5C583",
    secondary: "#F8F4EC",
    text: "#FFFFFF",
    tagline: "Issue 2027 editorial masthead & rule",
  },
  {
    id: "film-poster-2027",
    name: "2027 Film Poster",
    category: "Modern Editorial",
    style: "film-poster",
    bg1: "#040508",
    bg2: "#111827",
    bg3: "#2A1F4D",
    accent: "#F3D185",
    secondary: "#94A3B8",
    text: "#FFFDF9",
    tagline: "Dramatic title treatment & billing block",
  },
  {
    id: "polaroid-midnight",
    name: "Polaroid Midnight",
    category: "Modern Editorial",
    style: "polaroid",
    bg1: "#090D18",
    bg2: "#131C30",
    bg3: "#05070E",
    accent: "#E5C583",
    secondary: "#1B1E29",
    text: "#F8F4EC",
    tagline: "Luxury dark-mat instant print card",
  },
  {
    id: "first-page-2027",
    name: "The First Page of 2027",
    category: "Modern Editorial",
    style: "editorial-page",
    bg1: "#F6EFE2",
    bg2: "#ECE0CB",
    bg3: "#E3D3B8",
    accent: "#8A6A2F",
    secondary: "#2C241B",
    text: "#1C1814",
    tagline: "Warm ivory linen journal edition",
    lightMode: true,
  },
] as const;

export function getFrameById(id: string): NewYearFrame {
  return NEW_YEAR_FRAMES.find((f) => f.id === id) ?? NEW_YEAR_FRAMES[0]!;
}

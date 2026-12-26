import type {
  CreatorAddOnId,
  CreatorAtmospherePreset,
  CreatorMusicTrack,
  CreatorTemplateId,
  CreatorThemeId,
  GiftCreatorState,
} from "./types";

export interface TemplateCatalogItem {
  id: CreatorTemplateId;
  title: string;
  badge: string;
  subtitle: string;
  description: string;
  image: string;
  adaptiveSectionEyebrow: string;
  adaptiveSectionTitle: string;
  adaptiveItemPlaceholder: string;
  adaptiveNotePlaceholder: string;
  adaptiveAddLabel: string;
}

export const CREATOR_TEMPLATES: readonly TemplateCatalogItem[] = [
  {
    id: "new-year-wish-jar",
    title: "New Year Wish Jar",
    badge: "Signature 2027 Ritual",
    subtitle: "Luminous crystal jar of wishes & promises",
    description:
      "A magical collection of wishes, dreams, promises, and hopes for 2027.",
    image: "/images/keepsake-wish-jar.jpg",
    adaptiveSectionEyebrow: "NEW YEAR WISH JAR",
    adaptiveSectionTitle: "2027 Wishes & Promises",
    adaptiveItemPlaceholder: "e.g. More Adventures, Calm Mornings",
    adaptiveNotePlaceholder: "Write a wish or promise for 2027...",
    adaptiveAddLabel: "Add Wish Note",
  },
  {
    id: "magical-gift-boxes",
    title: "Midnight Gift Boxes",
    badge: "Letters, Video & GIFs",
    subtitle: "Champagne-ribboned keepsake boxes to unwrap",
    description:
      "Interactive digital gift boxes that reveal heartfelt messages, surprises, memories, or photos.",
    image: "/images/keepsake-gift-box.jpg",
    adaptiveSectionEyebrow: "MIDNIGHT GIFT BOXES",
    adaptiveSectionTitle: "Hidden Box Surprises",
    adaptiveItemPlaceholder: "e.g. Open at Midnight, First Promise",
    adaptiveNotePlaceholder: "Write what reveals inside this gift box...",
    adaptiveAddLabel: "Add Surprise Box",
  },
  {
    id: "tree-of-appreciation",
    title: "Gratitude Constellation",
    badge: "2026 Highlights",
    subtitle: "Glowing stars adorned with appreciation notes",
    description:
      "A celestial tribute filled with personalized moments of gratitude and memories from 2026.",
    image: "/images/keepsake-tree.jpg",
    adaptiveSectionEyebrow: "GRATITUDE CONSTELLATION",
    adaptiveSectionTitle: "Appreciation Stars",
    adaptiveItemPlaceholder: "e.g. Your Kindness, That Road Trip",
    adaptiveNotePlaceholder: "Add a personal appreciation note...",
    adaptiveAddLabel: "Add Star Note",
  },
  {
    id: "christmas-photo-studio",
    title: "New Year Portrait Studio",
    badge: "Midnight Portraits",
    subtitle: "Framed 2027 portraits with golden bokeh",
    description:
      "Personalized New Year photo greetings framed inside refined midnight environments.",
    image: "/images/keepsake-photo-studio.jpg",
    adaptiveSectionEyebrow: "NEW YEAR PORTRAIT STUDIO",
    adaptiveSectionTitle: "Midnight Portrait Frames",
    adaptiveItemPlaceholder: "e.g. Midnight Toast, Starlight Frame",
    adaptiveNotePlaceholder: "Add a portrait caption or dedication...",
    adaptiveAddLabel: "Add Portrait Frame",
  },
] as const;

export interface ThemeCatalogItem {
  id: CreatorThemeId;
  name: string;
  subtitle: string;
  swatchPrimary: string;
  swatchAccent: string;
  surfaceClass: string;
}

export const CREATOR_THEMES: readonly ThemeCatalogItem[] = [
  {
    id: "midnight-evergreen",
    name: "Midnight Sapphire",
    subtitle: "Deep navy & champagne gold",
    swatchPrimary: "#070B18",
    swatchAccent: "#E5C583",
    surfaceClass: "from-[#070B18] via-[#0E1A36] to-[#03050C]",
  },
  {
    id: "winter-velvet",
    name: "Celestial Violet",
    subtitle: "Midnight violet & warm gold",
    swatchPrimary: "#2A1F4D",
    swatchAccent: "#E5C583",
    surfaceClass: "from-[#2A1F4D] via-[#0E1A36] to-[#03050C]",
  },
  {
    id: "starlit-navy",
    name: "Aurora Slate",
    subtitle: "Obsidian sky & luminous turquoise",
    swatchPrimary: "#03050C",
    swatchAccent: "#4AD8D2",
    surfaceClass: "from-[#03050C] via-[#070B18] to-[#0E1A36]",
  },
  {
    id: "candlelight-manor",
    name: "Champagne Obsidian",
    subtitle: "Warm ivory glow & antique gold",
    swatchPrimary: "#0E1A36",
    swatchAccent: "#F8F4EC",
    surfaceClass: "from-[#0E1A36] via-[#070B18] to-[#2A1F4D]/60",
  },
] as const;

export const CREATOR_OCCASIONS = [
  "New Year 2027",
  "New Year's Eve",
  "Midnight Toast",
  "New Beginning 2027",
] as const;

export const LETTER_STARTERS = [
  "A 2026 memory I will always cherish is...",
  "Something I am truly grateful to you for is...",
  "My brightest wish for you in 2027 is...",
  "One promise I want to keep with you this year is...",
] as const;

export interface MagicAddOnCatalogItem {
  id: CreatorAddOnId;
  title: string;
  description: string;
  placeholder: string;
}

export const MAGIC_ADD_ONS: readonly MagicAddOnCatalogItem[] = [
  {
    id: "hidden-surprise",
    title: "Hidden Surprise",
    description: "A secret message revealed on tap during the gift opening.",
    placeholder: "e.g. Check your messages at 12:05 AM for a second surprise!",
  },
  {
    id: "personal-memory",
    title: "2026 Memory Highlight",
    description: "A short story or cherished shared moment from the past year.",
    placeholder: "e.g. That late-night laugh after the concert...",
  },
  {
    id: "video-greeting",
    title: "Video Greeting",
    description:
      "Add a short personal video greeting (up to 60s, or create one in the GIF & Video Studio).",
    placeholder: "e.g. 15-second New Year toast recorded tonight",
  },
  {
    id: "gif-moment",
    title: "Animated GIF Moment",
    description: "Include a celebratory animated New Year GIF greeting.",
    placeholder: "e.g. Golden fireworks & midnight countdown loop",
  },
  {
    id: "special-wish",
    title: "2027 Wish & Blessing",
    description: "A dedicated intention or promise for the year ahead.",
    placeholder: "e.g. May 2027 bring calm mornings and bold adventures.",
  },
] as const;

export const EXPERIENCE_TIMELINE_STAGES = [
  { id: 0, label: "1. Opening", shortTitle: "Opening" },
  { id: 1, label: "2. First Reveal", shortTitle: "First Reveal" },
  { id: 2, label: "3. Personal Message", shortTitle: "Personal Message" },
  { id: 3, label: "4. Memories & Surprises", shortTitle: "Memories & Surprises" },
  { id: 4, label: "5. Final Dedication", shortTitle: "Final Dedication" },
] as const;

export const ATMOSPHERE_PRESETS: ReadonlyArray<{
  id: CreatorAtmospherePreset;
  label: string;
  accent: string;
}> = [
  { id: "midnight-christmas", label: "Midnight Starlight", accent: "#0E1A36" },
  { id: "golden-wonderland", label: "Golden Champagne", accent: "#E5C583" },
  { id: "cozy-winter", label: "Aurora Night", accent: "#4AD8D2" },
  { id: "elegant-burgundy", label: "Celestial Violet", accent: "#2A1F4D" },
] as const;

export interface MusicTrackCatalogItem {
  id: CreatorMusicTrack;
  label: string;
  mood: string;
  src: string | null;
  instruments: string;
  attribution: string | null;
}

export const MUSIC_TRACKS: readonly MusicTrackCatalogItem[] = [
  {
    id: "custom",
    label: "Upload Your Own Music",
    mood: "MP3, WAV or M4A (up to 10 MB)",
    src: null,
    instruments: "Your personal uploaded audio track",
    attribution: null,
  },
  {
    id: "none",
    label: "No Background Music",
    mood: "Quiet reading",
    src: null,
    instruments: "Silent keepsake reveal",
    attribution: null,
  },
] as const;

export function getMusicTrackById(
  id: string | null | undefined,
): MusicTrackCatalogItem {
  if (id === "custom") return MUSIC_TRACKS[0]!;
  return MUSIC_TRACKS[1]!;
}

export function getTemplateById(id: CreatorTemplateId): TemplateCatalogItem {
  return CREATOR_TEMPLATES.find((t) => t.id === id) ?? CREATOR_TEMPLATES[0]!;
}

export function getThemeById(id: CreatorThemeId): ThemeCatalogItem {
  return CREATOR_THEMES.find((t) => t.id === id) ?? CREATOR_THEMES[0]!;
}

export function createInitialCreatorState(): GiftCreatorState {
  return {
    templateId: "new-year-wish-jar",
    themeId: "midnight-evergreen",
    recipientName: "",
    senderName: "",
    occasion: "New Year 2027",
    recipientGreeting: "",
    messageTitle: "A New Year 2027 Note for You",
    personalMessage: "",
    messageStyle: "regular",
    photos: [],
    addOns: MAGIC_ADD_ONS.map((item) => ({
      id: item.id,
      enabled: false,
      note: "",
    })),
    ornaments: [
      {
        id: "wish-1",
        label: "Bold Adventures",
        note: "May 2027 bring places, people, and mornings that make you feel alive.",
      },
      {
        id: "wish-2",
        label: "Our Memories",
        note: "Grateful for every quiet laugh and shared moment we carried through 2026.",
      },
    ],
    finalDedication:
      "Give more than a wish — here is to a bright, unforgettable 2027.",
    customization: {
      atmospherePreset: "golden-wonderland",
      snowfallIntensity: 35,
      ambientGlow: true,
      letterStyle: "editorial",
      fontSizeScale: "comfortable",
      revealPace: "cinematic",
      autoPlayStages: false,
      musicTrack: "none",
      musicStartOnTap: true,
      dedicationSignature: "Cheers to 2027",
      showReplayButton: true,
    },
    sharing: {
      activeShareTab: "whatsapp",
      whatsappMessage:
        "Happy New Year 2027! I crafted a private digital keepsake just for you. Open it when you're ready.",
      emailSubject: "A New Year 2027 Gift Made Just for You",
      emailBody:
        "I created a personalized digital memory for New Year 2027. Once published, your private link will appear here.",
      privacyMode: "anyone-with-link",
      passcode: "",
      enableExpiry: false,
      expiryDate: "",
      allowReplay: true,
      allowDownload: true,
      allowReshare: false,
      deliveryMode: "send-now",
      scheduledDateTime: "",
    },
    previewViewport: "desktop",
    lastSavedDraftAt: null,
    publishedGift: null,
  };
}

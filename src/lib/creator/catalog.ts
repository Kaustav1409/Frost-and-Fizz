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
    id: "tree-of-appreciation",
    title: "Tree of Appreciation",
    badge: "Christmas Keepsake",
    subtitle: "Glowing evergreen adorned with personal notes",
    description:
      "A beautiful glowing tree filled with personalized messages and appreciation ornaments.",
    image: "/images/keepsake-tree.jpg",
    adaptiveSectionEyebrow: "TREE OF APPRECIATION",
    adaptiveSectionTitle: "Appreciation Ornaments",
    adaptiveItemPlaceholder: "e.g. Your Kindness, Your Smile",
    adaptiveNotePlaceholder: "Add a personal appreciation note...",
    adaptiveAddLabel: "Add Ornament",
  },
  {
    id: "magical-gift-boxes",
    title: "Magical Gift Boxes",
    badge: "Letters, Video & GIFs",
    subtitle: "Velvet ribboned keepsake boxes to unwrap",
    description:
      "Interactive digital gift boxes that reveal heartfelt messages, surprises, memories, or photos.",
    image: "/images/keepsake-gift-box.jpg",
    adaptiveSectionEyebrow: "MAGICAL GIFT BOXES",
    adaptiveSectionTitle: "Hidden Box Surprises",
    adaptiveItemPlaceholder: "e.g. Open First, Midnight Surprise",
    adaptiveNotePlaceholder: "Write what reveals inside this gift box...",
    adaptiveAddLabel: "Add Surprise Box",
  },
  {
    id: "christmas-photo-studio",
    title: "Christmas Photo Studio",
    badge: "Festive Portraits",
    subtitle: "Framed winter portraits with candlelight ambiance",
    description:
      "Personalized festive photo greetings set in warm winter environments.",
    image: "/images/keepsake-photo-studio.jpg",
    adaptiveSectionEyebrow: "CHRISTMAS PHOTO STUDIO",
    adaptiveSectionTitle: "Festive Portrait Frames",
    adaptiveItemPlaceholder: "e.g. Fireside Portrait, Snowfall Frame",
    adaptiveNotePlaceholder: "Add a portrait caption or dedication...",
    adaptiveAddLabel: "Add Portrait Frame",
  },
  {
    id: "new-year-wish-jar",
    title: "New Year Wish Jar",
    badge: "New Year Ritual",
    subtitle: "Luminous glass jar of wishes & promises",
    description:
      "A magical collection of wishes, dreams, promises, and hopes for the coming year.",
    image: "/images/keepsake-wish-jar.jpg",
    adaptiveSectionEyebrow: "NEW YEAR WISH JAR",
    adaptiveSectionTitle: "Jar Wishes & Promises",
    adaptiveItemPlaceholder: "e.g. More Adventures, Quiet Sundays",
    adaptiveNotePlaceholder: "Write a wish or promise for the year ahead...",
    adaptiveAddLabel: "Add Wish Note",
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
    name: "Midnight Evergreen",
    subtitle: "Forest pine & champagne gold",
    swatchPrimary: "#10231D",
    swatchAccent: "#D8B878",
    surfaceClass: "from-midnight-forest via-deep-evergreen to-midnight-navy",
  },
  {
    id: "winter-velvet",
    name: "Winter Velvet",
    subtitle: "Deep burgundy & silk gold",
    swatchPrimary: "#5C1728",
    swatchAccent: "#D8B878",
    surfaceClass: "from-velvet-burgundy/85 via-midnight-forest to-midnight-navy",
  },
  {
    id: "starlit-navy",
    name: "Starlit Navy",
    subtitle: "Nocturnal sky & warm ivory",
    swatchPrimary: "#111827",
    swatchAccent: "#F8F2E8",
    surfaceClass: "from-midnight-navy via-midnight-forest to-deep-evergreen",
  },
  {
    id: "candlelight-manor",
    name: "Candlelight Manor",
    subtitle: "Evergreen hearth & antique gold",
    swatchPrimary: "#18372C",
    swatchAccent: "#D8B878",
    surfaceClass: "from-deep-evergreen via-midnight-forest to-velvet-burgundy/45",
  },
] as const;

export const CREATOR_OCCASIONS = [
  "New Year 2027",
  "New Year's Eve",
  "Christmas 2026",
  "Christmas Eve",
] as const;

export const LETTER_STARTERS = [
  "A memory I'll always cherish is...",
  "Something I never told you enough is...",
  "Thank you for being such a bright light in...",
  "My warmest wish for you this coming year is...",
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
    placeholder: "e.g. Check under the tree for a second surprise!",
  },
  {
    id: "personal-memory",
    title: "Personal Memory",
    description: "A short story or cherished shared moment to highlight.",
    placeholder: "e.g. That snowy coffee walk last December...",
  },
  {
    id: "video-greeting",
    title: "Video Greeting",
    description:
      "Add a short personal video greeting (up to 60s, or create one in the GIF & Video Maker).",
    placeholder: "e.g. 15-second holiday toast from the living room",
  },
  {
    id: "gif-moment",
    title: "GIF Moment",
    description: "Include a joyful animated festive GIF greeting.",
    placeholder: "e.g. Sparklers & winter snowglobe animation",
  },
  {
    id: "special-wish",
    title: "Special Wish",
    description: "A dedicated holiday, birthday, or New Year blessing.",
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
  { id: "midnight-christmas", label: "Midnight Christmas", accent: "#18372C" },
  { id: "golden-wonderland", label: "Golden Wonderland", accent: "#D8B878" },
  { id: "cozy-winter", label: "Cozy Winter", accent: "#111827" },
  { id: "elegant-burgundy", label: "Elegant Burgundy", accent: "#5C1728" },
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
    id: "we-wish-you-a-merry-christmas",
    label: "We Wish You a Merry Christmas",
    mood: "Cheerful orchestral & bells",
    src: "/audio/we-wish-you-a-merry-christmas.mp3",
    instruments: "Strings, brass, festive bells & percussion",
    attribution:
      '"We Wish You a Merry Christmas" — Kevin MacLeod (incompetech.com), CC BY 4.0',
  },
  {
    id: "sugar-plum-fairy",
    label: "Dance of the Sugar Plum Fairy",
    mood: "Magical celesta & strings",
    src: "/audio/sugar-plum-fairy.mp3",
    instruments: "Celesta, strings & woodwinds",
    attribution:
      '"Dance of the Sugar Plum Fairy" — Kevin MacLeod (incompetech.com), CC BY 4.0',
  },
  {
    id: "up-on-a-housetop",
    label: "Up on a Housetop",
    mood: "Upbeat playful holiday",
    src: "/audio/up-on-a-housetop.mp3",
    instruments: "Bright melody, festive rhythm & percussion",
    attribution:
      '"Up on a Housetop" — Kevin MacLeod (incompetech.com), CC BY 4.0',
  },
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
  if (id === "none") return MUSIC_TRACKS[4]!;
  if (id === "custom") return MUSIC_TRACKS[3]!;
  return MUSIC_TRACKS.find((t) => t.id === id) ?? MUSIC_TRACKS[0]!;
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
    messageTitle: "A New Year Note for You",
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
        id: "orn-1",
        label: "Your Kindness",
        note: "For always making everyone around you feel seen and cared for.",
      },
      {
        id: "orn-2",
        label: "Our Memories",
        note: "For the quiet laughter and moments I will always carry with me.",
      },
    ],
    finalDedication:
      "Wishing you joy, warmth, and bright new beginnings throughout 2027.",
    customization: {
      atmospherePreset: "midnight-christmas",
      snowfallIntensity: 40,
      ambientGlow: true,
      letterStyle: "editorial",
      fontSizeScale: "comfortable",
      revealPace: "cinematic",
      autoPlayStages: false,
      musicTrack: "we-wish-you-a-merry-christmas",
      musicStartOnTap: true,
      dedicationSignature: "With love",
      showReplayButton: true,
    },
    sharing: {
      activeShareTab: "whatsapp",
      whatsappMessage:
        "Hey! I made a little something special just for you. Open it when you're ready for a surprise.",
      emailSubject: "A Frost & Fizz Keepsake Made Just for You",
      emailBody:
        "I crafted a personalized digital keepsake for you. Once published, your private link will appear right here.",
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

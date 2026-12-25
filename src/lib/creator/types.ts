export type CreatorTemplateId =
  | "tree-of-appreciation"
  | "magical-gift-boxes"
  | "christmas-photo-studio"
  | "new-year-wish-jar";

export type CreatorThemeId =
  | "midnight-evergreen"
  | "winter-velvet"
  | "starlit-navy"
  | "candlelight-manor";

export type CreatorAtmospherePreset =
  | "midnight-christmas"
  | "golden-wonderland"
  | "cozy-winter"
  | "elegant-burgundy";

export type CreatorAddOnId =
  | "hidden-surprise"
  | "personal-memory"
  | "video-greeting"
  | "gif-moment"
  | "special-wish";

export type CreatorShareTab = "whatsapp" | "email" | "copy-link" | "qr-code";

export type CreatorMusicTrack =
  | "we-wish-you-a-merry-christmas"
  | "sugar-plum-fairy"
  | "up-on-a-housetop"
  | "custom"
  | "none";

export interface CreatorPhoto {
  id: string;
  assetId?: string;
  name: string;
  mimeType: string;
  byteSize: number;
  previewUrl: string;
  caption: string;
  uploadStatus?: "uploading" | "uploaded" | "error";
  uploadError?: string;
}

export interface PublishedGiftInfo {
  slug: string;
  url: string;
  path: string;
  editToken: string;
  publishedAt: string;
}

export interface CreatorAddOnSelection {
  id: CreatorAddOnId;
  enabled: boolean;
  note: string;
}

export interface AppreciationOrnament {
  id: string;
  label: string;
  note: string;
}

export interface CreatorCustomization {
  atmospherePreset: CreatorAtmospherePreset;
  snowfallIntensity: number; // 0..80
  ambientGlow: boolean;
  letterStyle: "editorial" | "poetic-italic" | "warm-classic";
  fontSizeScale: "compact" | "comfortable" | "grand";
  revealPace: "gentle" | "cinematic" | "brisk";
  autoPlayStages: boolean;
  musicTrack: CreatorMusicTrack;
  musicStartOnTap: boolean;
  customMusicAssetId?: string;
  customMusicName?: string;
  customMusicUrl?: string;
  dedicationSignature: string;
  showReplayButton: boolean;
}

export interface CreatorSharingConfig {
  activeShareTab: CreatorShareTab;
  whatsappMessage: string;
  emailSubject: string;
  emailBody: string;
  privacyMode: "anyone-with-link" | "passcode-protected";
  /** Stored ONLY in React memory; never written to localStorage or plaintext logs. */
  passcode: string;
  enableExpiry: boolean;
  expiryDate: string;
  allowReplay: boolean;
  allowDownload: boolean;
  allowReshare: boolean;
  deliveryMode: "send-now" | "schedule-later";
  scheduledDateTime: string;
}

export interface GiftCreatorState {
  templateId: CreatorTemplateId;
  themeId: CreatorThemeId;
  recipientName: string;
  senderName: string;
  occasion: string;
  recipientGreeting: string;
  messageTitle: string;
  personalMessage: string;
  messageStyle: "regular" | "italic" | "handwriting";
  photos: CreatorPhoto[];
  addOns: CreatorAddOnSelection[];
  ornaments: AppreciationOrnament[];
  finalDedication: string;
  customization: CreatorCustomization;
  sharing: CreatorSharingConfig;
  previewViewport: "desktop" | "mobile";
  lastSavedDraftAt: string | null;
  publishedGift: PublishedGiftInfo | null;
}

export interface StepValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

import type { GiftCreatorState, StepValidationResult } from "./types";

export const MAX_LOCAL_PHOTO_BYTES = 10 * 1024 * 1024; // 10 MB
export const ALLOWED_LOCAL_PHOTO_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export function validateStep1(state: GiftCreatorState): StepValidationResult {
  const errors: Record<string, string> = {};
  const recipient = state.recipientName.trim();

  if (recipient.length === 0) {
    errors.recipientName = "Please enter your recipient's name to continue.";
  } else if (recipient.length < 2) {
    errors.recipientName = "Recipient's name must be at least 2 characters.";
  } else if (recipient.length > 120) {
    errors.recipientName = "Recipient's name cannot exceed 120 characters.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateStep2(state: GiftCreatorState): StepValidationResult {
  const errors: Record<string, string> = {};
  const msg = state.personalMessage.trim();

  if (msg.length === 0) {
    errors.personalMessage =
      "Please write a personal message before previewing your gift.";
  } else if (msg.length < 10) {
    errors.personalMessage =
      "Write at least 10 characters so your letter feels truly heartfelt.";
  } else if (msg.length > 2000) {
    errors.personalMessage = "Personal message cannot exceed 2,000 characters.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateStep4(state: GiftCreatorState): StepValidationResult {
  const errors: Record<string, string> = {};
  const { sharing } = state;

  if (sharing.privacyMode === "passcode-protected") {
    const trimmed = sharing.passcode.trim();
    if (trimmed.length < 4) {
      errors.passcode = "Passcode must be at least 4 characters.";
    } else if (trimmed.length > 64) {
      errors.passcode = "Passcode cannot exceed 64 characters.";
    }
  }

  if (sharing.enableExpiry) {
    if (!sharing.expiryDate) {
      errors.expiryDate = "Please select an expiration date.";
    } else if (Date.parse(sharing.expiryDate) <= Date.now()) {
      errors.expiryDate = "Expiration date must be in the future.";
    }
  }

  if (sharing.deliveryMode === "schedule-later") {
    if (!sharing.scheduledDateTime) {
      errors.scheduledDateTime =
        "Please choose a date and time for scheduled delivery.";
    } else if (Date.parse(sharing.scheduledDateTime) <= Date.now()) {
      errors.scheduledDateTime = "Scheduled reveal time must be in the future.";
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validatePhotoFile(file: {
  name: string;
  type: string;
  size: number;
}): string | null {
  if (
    !(ALLOWED_LOCAL_PHOTO_TYPES as readonly string[]).includes(file.type)
  ) {
    return `"${file.name}" is not a supported image. Please choose JPG, PNG, or WebP.`;
  }
  if (file.size > MAX_LOCAL_PHOTO_BYTES) {
    return `"${file.name}" exceeds the 10 MB photo limit.`;
  }
  return null;
}

export interface ReviewChecklistItem {
  id: string;
  label: string;
  complete: boolean;
  stepHref: string;
}

export function getFinalReviewChecklist(
  state: GiftCreatorState,
): ReviewChecklistItem[] {
  const step1Valid = validateStep1(state).valid;
  const step2Valid = validateStep2(state).valid;
  const step4Valid = validateStep4(state).valid;
  const hasMemoriesOrOrnaments =
    state.photos.length > 0 ||
    state.ornaments.some((o) => o.label.trim().length > 0);

  return [
    {
      id: "keepsake",
      label: "Keepsake & recipient set",
      complete: step1Valid,
      stepHref: "/create/step-1",
    },
    {
      id: "letter",
      label: "Personal letter written",
      complete: step2Valid,
      stepHref: "/create/step-2",
    },
    {
      id: "memories",
      label: "Memories or ornaments added",
      complete: hasMemoriesOrOrnaments,
      stepHref: "/create/step-2",
    },
    {
      id: "atmosphere",
      label: "Atmosphere & preview configured",
      complete: Boolean(state.customization.atmospherePreset),
      stepHref: "/create/step-3",
    },
    {
      id: "privacy",
      label: "Privacy settings valid",
      complete: step4Valid,
      stepHref: "/create/step-4",
    },
    {
      id: "persistence",
      label: state.publishedGift
        ? "Published to Neon PostgreSQL"
        : "Ready to publish & generate link",
      complete: Boolean(state.publishedGift),
      stepHref: "/create/step-4",
    },
  ];
}

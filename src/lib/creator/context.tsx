"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  CREATOR_OCCASIONS,
  MUSIC_TRACKS,
  createInitialCreatorState,
} from "./catalog";
import type {
  AppreciationOrnament,
  CreatorAddOnId,
  CreatorCustomization,
  CreatorPhoto,
  CreatorSharingConfig,
  CreatorTemplateId,
  GiftCreatorState,
} from "./types";

const DRAFT_STORAGE_KEY = "frost_and_fizz_creator_draft_v1";

interface GiftCreatorContextValue {
  state: GiftCreatorState;
  hydrated: boolean;
  updateField: <K extends keyof GiftCreatorState>(
    key: K,
    value: GiftCreatorState[K],
  ) => void;
  updateCustomization: (patch: Partial<CreatorCustomization>) => void;
  updateSharing: (patch: Partial<CreatorSharingConfig>) => void;
  toggleAddOn: (id: CreatorAddOnId) => void;
  updateAddOnNote: (id: CreatorAddOnId, note: string) => void;
  addPhoto: (photo: CreatorPhoto) => void;
  updatePhoto: (id: string, patch: Partial<CreatorPhoto>) => void;
  removePhoto: (id: string) => void;
  updatePhotoCaption: (id: string, caption: string) => void;
  addOrnament: () => void;
  updateOrnament: (id: string, patch: Partial<AppreciationOrnament>) => void;
  removeOrnament: (id: string) => void;
  applyQuerySelection: (params: {
    template?: string | null;
    keepsake?: string | null;
    occasion?: string | null;
  }) => void;
  saveDraft: () => string;
  resetDraft: () => void;
}

const GiftCreatorContext = createContext<GiftCreatorContextValue | null>(null);

function serializeForLocalDraft(state: GiftCreatorState): string {
  // Security boundary: NEVER persist raw passcodes or transient blob: objectUrls to localStorage.
  // Permanently uploaded photos (with server assetId + /api/media/<id> URL) ARE safely preserved.
  const persistedPhotos = state.photos.filter(
    (p) => Boolean(p.assetId) && !p.previewUrl.startsWith("blob:"),
  );
  const safeCopy: GiftCreatorState = {
    ...state,
    photos: persistedPhotos,
    sharing: {
      ...state.sharing,
      passcode: "",
    },
  };
  return JSON.stringify(safeCopy);
}

function mapExternalTemplateParam(
  template?: string | null,
  keepsake?: string | null,
): CreatorTemplateId | null {
  if (keepsake === "tree-of-appreciation") return "tree-of-appreciation";
  if (keepsake === "new-year-wish-jar") return "new-year-wish-jar";
  if (keepsake === "hidden-surprise-box") return "magical-gift-boxes";
  if (template === "christmas-photo-studio") return "christmas-photo-studio";
  if (template === "velvet-gift-box" || template === "video-gif-greeting") {
    return "magical-gift-boxes";
  }
  if (
    template === "tree-of-appreciation" ||
    template === "magical-gift-boxes" ||
    template === "new-year-wish-jar"
  ) {
    return template;
  }
  return null;
}

function mapExternalOccasionParam(occasion?: string | null): string | null {
  if (!occasion) return null;
  const normalized = occasion.toLowerCase();
  if (normalized === "christmas") return "Christmas 2026";
  if (normalized === "christmas-eve") return "Christmas Eve";
  if (normalized === "new-year" || normalized === "new-year-2027")
    return "New Year 2027";
  if (normalized === "new-years-eve") return "New Year's Eve";
  return null;
}

export function GiftCreatorProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GiftCreatorState>(() =>
    createInitialCreatorState(),
  );
  const [hydrated, setHydrated] = useState(false);

  // Hydrate saved draft from localStorage after mount (prevents SSR hydration mismatch).
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<GiftCreatorState>;
        const base = createInitialCreatorState();
        const allowedOccasions: readonly string[] = CREATOR_OCCASIONS;
        const safeOccasion =
          parsed.occasion && allowedOccasions.includes(parsed.occasion)
            ? parsed.occasion
            : base.occasion;
        const allowedTracks = MUSIC_TRACKS.map((t) => t.id);
        const safeMusicTrack =
          parsed.customization?.musicTrack &&
          allowedTracks.includes(parsed.customization.musicTrack)
            ? parsed.customization.musicTrack
            : base.customization.musicTrack;
        setState({
          ...base,
          ...parsed,
          occasion: safeOccasion,
          photos: Array.isArray(parsed.photos)
            ? parsed.photos.filter(
                (p) => Boolean(p?.assetId) && !String(p?.previewUrl).startsWith("blob:"),
              )
            : [],
          customization: {
            ...base.customization,
            ...(parsed.customization ?? {}),
            musicTrack: safeMusicTrack,
          },
          sharing: {
            ...base.sharing,
            ...(parsed.sharing ?? {}),
            passcode: "",
          },
          publishedGift: parsed.publishedGift ?? null,
        });
      }
    } catch {
      // Ignore malformed local draft
    } finally {
      setHydrated(true);
    }
  }, []);

  // Auto-save non-sensitive draft changes locally once hydrated.
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        DRAFT_STORAGE_KEY,
        serializeForLocalDraft(state),
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [state, hydrated]);

  const updateField = useCallback(
    <K extends keyof GiftCreatorState>(key: K, value: GiftCreatorState[K]) => {
      setState((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  const updateCustomization = useCallback(
    (patch: Partial<CreatorCustomization>) => {
      setState((prev) => ({
        ...prev,
        customization: { ...prev.customization, ...patch },
      }));
    },
    [],
  );

  const updateSharing = useCallback((patch: Partial<CreatorSharingConfig>) => {
    setState((prev) => ({
      ...prev,
      sharing: { ...prev.sharing, ...patch },
    }));
  }, []);

  const toggleAddOn = useCallback((id: CreatorAddOnId) => {
    setState((prev) => ({
      ...prev,
      addOns: prev.addOns.map((item) =>
        item.id === id ? { ...item, enabled: !item.enabled } : item,
      ),
    }));
  }, []);

  const updateAddOnNote = useCallback((id: CreatorAddOnId, note: string) => {
    setState((prev) => ({
      ...prev,
      addOns: prev.addOns.map((item) =>
        item.id === id ? { ...item, note, enabled: true } : item,
      ),
    }));
  }, []);

  const addPhoto = useCallback((photo: CreatorPhoto) => {
    setState((prev) => ({
      ...prev,
      photos: [...prev.photos.slice(0, 7), photo],
    }));
  }, []);

  const updatePhoto = useCallback(
    (id: string, patch: Partial<CreatorPhoto>) => {
      setState((prev) => ({
        ...prev,
        photos: prev.photos.map((p) => (p.id === id ? { ...p, ...patch } : p)),
      }));
    },
    [],
  );

  const removePhoto = useCallback((id: string) => {
    setState((prev) => {
      const target = prev.photos.find((p) => p.id === id);
      if (target?.previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return {
        ...prev,
        photos: prev.photos.filter((p) => p.id !== id),
      };
    });
  }, []);

  const updatePhotoCaption = useCallback((id: string, caption: string) => {
    setState((prev) => ({
      ...prev,
      photos: prev.photos.map((p) => (p.id === id ? { ...p, caption } : p)),
    }));
  }, []);

  const addOrnament = useCallback(() => {
    setState((prev) => ({
      ...prev,
      ornaments: [
        ...prev.ornaments,
        {
          id: `orn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          label: "",
          note: "",
        },
      ],
    }));
  }, []);

  const updateOrnament = useCallback(
    (id: string, patch: Partial<AppreciationOrnament>) => {
      setState((prev) => ({
        ...prev,
        ornaments: prev.ornaments.map((item) =>
          item.id === id ? { ...item, ...patch } : item,
        ),
      }));
    },
    [],
  );

  const removeOrnament = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      ornaments: prev.ornaments.filter((item) => item.id !== id),
    }));
  }, []);

  const applyQuerySelection = useCallback(
    (params: {
      template?: string | null;
      keepsake?: string | null;
      occasion?: string | null;
    }) => {
      const mappedTemplate = mapExternalTemplateParam(
        params.template,
        params.keepsake,
      );
      const mappedOccasion = mapExternalOccasionParam(params.occasion);
      if (!mappedTemplate && !mappedOccasion) return;

      setState((prev) => ({
        ...prev,
        ...(mappedTemplate ? { templateId: mappedTemplate } : {}),
        ...(mappedOccasion ? { occasion: mappedOccasion } : {}),
      }));
    },
    [],
  );

  const saveDraft = useCallback(() => {
    const timestamp = new Date().toISOString();
    setState((prev) => {
      const next = { ...prev, lastSavedDraftAt: timestamp };
      try {
        window.localStorage.setItem(
          DRAFT_STORAGE_KEY,
          serializeForLocalDraft(next),
        );
      } catch {
        // Ignore quota errors
      }
      return next;
    });
    return timestamp;
  }, []);

  const resetDraft = useCallback(() => {
    try {
      window.localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setState(createInitialCreatorState());
  }, []);

  const value = useMemo<GiftCreatorContextValue>(
    () => ({
      state,
      hydrated,
      updateField,
      updateCustomization,
      updateSharing,
      toggleAddOn,
      updateAddOnNote,
      addPhoto,
      updatePhoto,
      removePhoto,
      updatePhotoCaption,
      addOrnament,
      updateOrnament,
      removeOrnament,
      applyQuerySelection,
      saveDraft,
      resetDraft,
    }),
    [
      state,
      hydrated,
      updateField,
      updateCustomization,
      updateSharing,
      toggleAddOn,
      updateAddOnNote,
      addPhoto,
      updatePhoto,
      removePhoto,
      updatePhotoCaption,
      addOrnament,
      updateOrnament,
      removeOrnament,
      applyQuerySelection,
      saveDraft,
      resetDraft,
    ],
  );

  return (
    <GiftCreatorContext.Provider value={value}>
      {children}
    </GiftCreatorContext.Provider>
  );
}

export function useGiftCreator(): GiftCreatorContextValue {
  const ctx = useContext(GiftCreatorContext);
  if (!ctx) {
    throw new Error("useGiftCreator must be used within a GiftCreatorProvider");
  }
  return ctx;
}

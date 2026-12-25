import { DeleteObjectCommand } from "@aws-sdk/client-s3";
import { and, asc, eq, inArray, isNull, sql } from "drizzle-orm";
import { getDb } from "@/db";
import {
  giftAccessLogs,
  giftKeepsakeItems,
  giftMemories,
  gifts,
  mediaAssets,
} from "@/db/schema";
import {
  generateEditToken,
  generateGiftSlug,
  hashPasscode,
  verifyPasscode,
  verifyTokenHash,
} from "@/lib/security";
import { getStorageClient } from "@/lib/storage";
import { AppError } from "@/lib/utils/errors";
import {
  publishGiftSchema,
  updateGiftSchema,
  type PublishGiftInput,
} from "./schema";

export interface PublicGiftTeaser {
  slug: string;
  occasion: string;
  templateId: string;
  themeId: string;
  recipientName: string;
  senderName: string;
}

export interface PublicGiftPayload extends PublicGiftTeaser {
  recipientGreeting: string;
  messageTitle: string;
  personalMessage: string;
  messageStyle: "regular" | "italic" | "handwriting";
  finalDedication: string;
  musicTrack: string | null;
  customization: Record<string, unknown>;
  privacy: {
    allowReplay: boolean;
    allowDownload: boolean;
    allowReshare: boolean;
  };
  photos: Array<{
    id: string;
    assetId: string;
    url: string;
    caption: string;
    mimeType: string;
  }>;
  ornaments: Array<{
    id: string;
    label: string;
    note: string;
  }>;
  addOns: Array<{
    id: string;
    note: string;
  }>;
  publishedAt: string;
}

export type PublicGiftResult =
  | { state: "not_found" }
  | { state: "expired"; teaser: PublicGiftTeaser; expiredAt: string }
  | {
      state: "scheduled";
      teaser: PublicGiftTeaser;
      scheduledRevealAt: string;
    }
  | { state: "locked"; teaser: PublicGiftTeaser }
  | { state: "ready"; gift: PublicGiftPayload };

export async function publishGift(rawInput: unknown) {
  const input: PublishGiftInput = publishGiftSchema.parse(rawInput);
  const db = getDb();

  // Verify every referenced media asset (photos + optional custom audio) exists, is uploaded,
  // belongs to the configured bucket, and is NOT already bound to another gift (S-05 & IDOR guard).
  const customAudioAssetId =
    input.customization.musicTrack === "custom"
      ? input.customization.customMusicAssetId
      : undefined;
  const requestedAssetIds = [
    ...input.photos.map((p) => p.assetId),
    ...(customAudioAssetId ? [customAudioAssetId] : []),
  ];
  let configuredBucket: string | null = null;
  if (requestedAssetIds.length > 0) {
    configuredBucket = getStorageClient().bucket;
    const foundAssets = await db
      .select({
        id: mediaAssets.id,
        status: mediaAssets.status,
        giftId: mediaAssets.giftId,
        bucket: mediaAssets.bucket,
        mediaKind: mediaAssets.mediaKind,
      })
      .from(mediaAssets)
      .where(
        and(
          inArray(mediaAssets.id, requestedAssetIds),
          isNull(mediaAssets.giftId),
        ),
      );

    if (
      foundAssets.length !== requestedAssetIds.length ||
      foundAssets.some(
        (a) => a.status !== "uploaded" || a.bucket !== configuredBucket,
      )
    ) {
      throw new AppError({
        code: "MISSING_MEDIA_ASSET",
        statusCode: 400,
        message: "One or more uploaded media assets are missing, wrong bucket, or already assigned.",
        publicMessage:
          "One or more uploaded media items are unavailable. Please re-upload and try again.",
      });
    }

    if (customAudioAssetId) {
      const audioRow = foundAssets.find((a) => a.id === customAudioAssetId);
      if (!audioRow || audioRow.mediaKind !== "audio") {
        throw new AppError({
          code: "INVALID_AUDIO_ASSET",
          statusCode: 400,
          message: "Referenced custom music asset is not a valid audio upload.",
          publicMessage:
            "The selected custom music file is invalid. Please upload it again.",
        });
      }
    }
  }

  const passcodeHash =
    input.privacyMode === "passcode-protected" && input.passcode
      ? hashPasscode(input.passcode)
      : null;

  const { token: editToken, tokenHash: editTokenHash } = generateEditToken();

  const expiresAt =
    input.enableExpiry && input.expiryDate
      ? new Date(`${input.expiryDate}T23:59:59.000Z`)
      : null;

  const scheduledRevealAt =
    input.deliveryMode === "schedule-later" && input.scheduledDateTime
      ? new Date(input.scheduledDateTime)
      : null;

  const configJson: Record<string, unknown> = {
    messageStyle: input.messageStyle,
    customization: input.customization,
    privacy: {
      privacyMode: input.privacyMode,
      allowReplay: input.allowReplay,
      allowDownload: input.allowDownload,
      allowReshare: input.allowReshare,
    },
    deliveryMode: input.deliveryMode,
  };

  // Collision-safe cryptographic slug insertion (up to 3 attempts).
  let insertedGift: typeof gifts.$inferSelect | null = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    const slug = generateGiftSlug();
    try {
      const [row] = await db
        .insert(gifts)
        .values({
          slug,
          status: "published",
          occasion: input.occasion,
          templateKey: input.templateId,
          keepsakeKey: input.templateId,
          themeKey: input.themeId,
          recipientName: input.recipientName,
          senderName: input.senderName || "A Friend",
          greeting: input.recipientGreeting,
          messageTitle: input.messageTitle,
          personalMessage: input.personalMessage,
          closingDedication: input.finalDedication,
          musicTrack: input.customization.musicTrack,
          configJson,
          passcodeHash,
          editTokenHash,
          scheduledRevealAt,
          expiresAt,
        })
        .returning();
      if (row) {
        insertedGift = row;
        break;
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      if (!msg.includes("gifts_slug_uidx") || attempt === 2) {
        throw err;
      }
    }
  }

  if (!insertedGift) {
    throw new AppError({
      code: "GIFT_SAVE_FAILED",
      statusCode: 500,
      message: "Failed to persist gift record.",
    });
  }

  try {
    // Link unassigned media assets (photos + custom audio) atomically with prior-state & bucket checks (S-05 race guard).
    if (requestedAssetIds.length > 0) {
      const targetBucket = configuredBucket ?? getStorageClient().bucket;
      const linkedAssets = await db
        .update(mediaAssets)
        .set({ giftId: insertedGift.id })
        .where(
          and(
            inArray(mediaAssets.id, requestedAssetIds),
            isNull(mediaAssets.giftId),
            eq(mediaAssets.status, "uploaded"),
            eq(mediaAssets.bucket, targetBucket),
          ),
        )
        .returning({ id: mediaAssets.id });

      if (linkedAssets.length !== requestedAssetIds.length) {
        throw new AppError({
          code: "MEDIA_CONFLICT",
          statusCode: 409,
          message: `Expected to link ${requestedAssetIds.length} media assets, linked ${linkedAssets.length}.`,
          publicMessage:
            "One or more uploaded media items were modified concurrently. Please re-upload and try again.",
        });
      }

      if (input.photos.length > 0) {
        await db.insert(giftMemories).values(
          input.photos.map((photo, index) => ({
            giftId: insertedGift.id,
            mediaAssetId: photo.assetId,
            caption: photo.caption,
            sortOrder: index,
          })),
        );
      }
    }

    // Insert ornaments & enabled magic add-ons into gift_keepsake_items.
    const keepsakeRows: Array<typeof giftKeepsakeItems.$inferInsert> = [];

    input.ornaments.forEach((orn, index) => {
      keepsakeRows.push({
        giftId: insertedGift.id,
        itemType:
          input.templateId === "new-year-wish-jar" ? "wish_jar" : "tree_note",
        title: orn.label,
        body: orn.note,
        sortOrder: index,
      });
    });

    input.addOns
      .filter((a) => a.enabled)
      .forEach((addon, index) => {
        keepsakeRows.push({
          giftId: insertedGift.id,
          itemType: "surprise",
          title: addon.id,
          body: addon.note,
          sortOrder: 100 + index,
        });
      });

    if (keepsakeRows.length > 0) {
      await db.insert(giftKeepsakeItems).values(keepsakeRows);
    }
  } catch (err) {
    // Roll back gift record so no partial/corrupt row remains.
    await db.delete(gifts).where(eq(gifts.id, insertedGift.id)).catch(() => {});
    throw err;
  }

  return {
    slug: insertedGift.slug,
    editToken,
    publishedAt: insertedGift.createdAt.toISOString(),
  };
}

export async function getPublicGiftBySlug(
  slug: string,
  options: { isUnlocked: boolean; recordView?: boolean },
): Promise<PublicGiftResult> {
  const db = getDb();
  const [gift] = await db
    .select()
    .from(gifts)
    .where(eq(gifts.slug, slug))
    .limit(1);

  if (!gift || gift.status !== "published") {
    return { state: "not_found" };
  }

  const teaser: PublicGiftTeaser = {
    slug: gift.slug,
    occasion: gift.occasion,
    templateId: gift.templateKey,
    themeId: gift.themeKey,
    recipientName: gift.recipientName,
    senderName: gift.senderName,
  };

  const now = Date.now();

  if (gift.expiresAt && gift.expiresAt.getTime() <= now) {
    return {
      state: "expired",
      teaser,
      expiredAt: gift.expiresAt.toISOString(),
    };
  }

  if (gift.scheduledRevealAt && gift.scheduledRevealAt.getTime() > now) {
    return {
      state: "scheduled",
      teaser,
      scheduledRevealAt: gift.scheduledRevealAt.toISOString(),
    };
  }

  if (gift.passcodeHash && !options.isUnlocked) {
    return {
      state: "locked",
      teaser,
    };
  }

  const [memories, keepsakes] = await Promise.all([
    db
      .select({
        id: giftMemories.id,
        mediaAssetId: giftMemories.mediaAssetId,
        caption: giftMemories.caption,
        mimeType: mediaAssets.mimeType,
      })
      .from(giftMemories)
      .leftJoin(mediaAssets, eq(giftMemories.mediaAssetId, mediaAssets.id))
      .where(eq(giftMemories.giftId, gift.id))
      .orderBy(asc(giftMemories.sortOrder)),
    db
      .select()
      .from(giftKeepsakeItems)
      .where(eq(giftKeepsakeItems.giftId, gift.id))
      .orderBy(asc(giftKeepsakeItems.sortOrder)),
  ]);

  if (options.recordView) {
    await Promise.allSettled([
      db
        .update(gifts)
        .set({
          openedCount: sql`${gifts.openedCount} + 1`,
          firstOpenedAt: gift.firstOpenedAt ?? new Date(),
        })
        .where(eq(gifts.id, gift.id)),
      db.insert(giftAccessLogs).values({
        giftId: gift.id,
        eventType: "viewed",
      }),
    ]);
  }

  const config = (gift.configJson ?? {}) as Record<string, unknown>;
  const privacyCfg = (config.privacy ?? {}) as Record<string, unknown>;
  const customizationCfg = (config.customization ?? {}) as Record<
    string,
    unknown
  >;
  const messageStyle =
    config.messageStyle === "italic" || config.messageStyle === "handwriting"
      ? config.messageStyle
      : "regular";

  const ornaments = keepsakes
    .filter((k) => k.itemType === "tree_note" || k.itemType === "wish_jar")
    .map((k) => ({
      id: k.id,
      label: k.title,
      note: k.body,
    }));

  const addOns = keepsakes
    .filter((k) => k.itemType === "surprise")
    .map((k) => ({
      id: k.title,
      note: k.body,
    }));

  const photos = memories
    .filter((m) => Boolean(m.mediaAssetId))
    .map((m) => ({
      id: m.id,
      assetId: m.mediaAssetId!,
      url: `/api/media/${m.mediaAssetId}`,
      caption: m.caption,
      mimeType: m.mimeType ?? "image/jpeg",
    }));

  const customMusicAssetId =
    gift.musicTrack === "custom" &&
    typeof customizationCfg.customMusicAssetId === "string"
      ? customizationCfg.customMusicAssetId
      : null;

  return {
    state: "ready",
    gift: {
      ...teaser,
      recipientGreeting: gift.greeting,
      messageTitle: gift.messageTitle,
      personalMessage: gift.personalMessage,
      messageStyle,
      finalDedication: gift.closingDedication,
      musicTrack: gift.musicTrack,
      customization: {
        ...customizationCfg,
        ...(customMusicAssetId
          ? { customMusicUrl: `/api/media/${customMusicAssetId}` }
          : {}),
      },
      privacy: {
        allowReplay: privacyCfg.allowReplay !== false,
        allowDownload: privacyCfg.allowDownload !== false,
        allowReshare: privacyCfg.allowReshare === true,
      },
      photos,
      ornaments,
      addOns,
      publishedAt: gift.createdAt.toISOString(),
    },
  };
}

export async function verifyGiftPasscode(
  slug: string,
  candidatePasscode: string,
): Promise<boolean> {
  const db = getDb();
  const [gift] = await db
    .select({
      id: gifts.id,
      status: gifts.status,
      passcodeHash: gifts.passcodeHash,
      scheduledRevealAt: gifts.scheduledRevealAt,
      expiresAt: gifts.expiresAt,
    })
    .from(gifts)
    .where(eq(gifts.slug, slug))
    .limit(1);

  if (!gift || gift.status !== "published" || !gift.passcodeHash) {
    return false;
  }

  const now = Date.now();
  if (gift.expiresAt && gift.expiresAt.getTime() <= now) {
    return false;
  }

  // S-04: Never allow unlock cookie minting before a scheduled gift's reveal time.
  if (gift.scheduledRevealAt && gift.scheduledRevealAt.getTime() > now) {
    return false;
  }

  const matched = verifyPasscode(candidatePasscode, gift.passcodeHash);
  await db
    .insert(giftAccessLogs)
    .values({
      giftId: gift.id,
      eventType: matched ? "unlocked" : "passcode_failed",
    })
    .catch(() => {});

  return matched;
}

export async function updateGiftByEditToken(
  slug: string,
  editToken: string,
  rawPatch: unknown,
) {
  const patch = updateGiftSchema.parse(rawPatch);
  const db = getDb();

  const [gift] = await db
    .select({ id: gifts.id, editTokenHash: gifts.editTokenHash })
    .from(gifts)
    .where(eq(gifts.slug, slug))
    .limit(1);

  if (!gift || !verifyTokenHash(editToken, gift.editTokenHash)) {
    throw new AppError({
      code: "UNAUTHORIZED",
      statusCode: 403,
      message: "Invalid or missing edit token.",
      publicMessage: "You are not authorized to modify this gift.",
    });
  }

  const [updated] = await db
    .update(gifts)
    .set({
      ...(patch.recipientName !== undefined
        ? { recipientName: patch.recipientName }
        : {}),
      ...(patch.messageTitle !== undefined
        ? { messageTitle: patch.messageTitle }
        : {}),
      ...(patch.personalMessage !== undefined
        ? { personalMessage: patch.personalMessage }
        : {}),
      ...(patch.finalDedication !== undefined
        ? { closingDedication: patch.finalDedication }
        : {}),
      updatedAt: new Date(),
    })
    .where(eq(gifts.id, gift.id))
    .returning({ slug: gifts.slug, updatedAt: gifts.updatedAt });

  return updated;
}

export async function deleteGiftByEditToken(slug: string, editToken: string) {
  const db = getDb();

  const [gift] = await db
    .select({ id: gifts.id, editTokenHash: gifts.editTokenHash })
    .from(gifts)
    .where(eq(gifts.slug, slug))
    .limit(1);

  if (!gift || !verifyTokenHash(editToken, gift.editTokenHash)) {
    throw new AppError({
      code: "UNAUTHORIZED",
      statusCode: 403,
      message: "Invalid or missing edit token.",
      publicMessage: "You are not authorized to delete this gift.",
    });
  }

  const assets = await db
    .select({
      id: mediaAssets.id,
      bucket: mediaAssets.bucket,
      objectKey: mediaAssets.objectKey,
    })
    .from(mediaAssets)
    .where(eq(mediaAssets.giftId, gift.id));

  if (assets.length > 0) {
    try {
      const { client, bucket } = getStorageClient();
      const eligibleAssets = assets.filter((a) => a.bucket === bucket);
      await Promise.allSettled(
        eligibleAssets.map((a) =>
          client.send(
            new DeleteObjectCommand({ Bucket: bucket, Key: a.objectKey }),
          ),
        ),
      );
    } catch {
      // Best-effort storage cleanup; DB record removal still completes safely.
    }
    await db
      .delete(mediaAssets)
      .where(
        inArray(
          mediaAssets.id,
          assets.map((a) => a.id),
        ),
      );
  }

  await db.delete(gifts).where(eq(gifts.id, gift.id));
  return { deleted: true };
}

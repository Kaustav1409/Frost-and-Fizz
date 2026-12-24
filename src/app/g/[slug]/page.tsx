import type { Metadata } from "next";
import { cookies } from "next/headers";
import { PublicGiftReveal } from "@/components/reveal/PublicGiftReveal";
import {
  getUnlockCookieName,
  isGiftUnlockedByCookie,
} from "@/lib/gifts/cookies";
import { getPublicGiftBySlug } from "@/lib/gifts/service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "A Frost & Fizz Keepsake For You",
  description: "Open your private digital keepsake crafted with Frost & Fizz.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function PublicGiftPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const cookieStore = await cookies();
  const unlockCookie = cookieStore.get(getUnlockCookieName(slug))?.value;
  const isUnlocked = isGiftUnlockedByCookie(slug, unlockCookie);

  const result = await getPublicGiftBySlug(slug, {
    isUnlocked,
    recordView: true,
  });

  return <PublicGiftReveal slug={slug} initialResult={result} />;
}

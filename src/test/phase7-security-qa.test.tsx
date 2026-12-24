import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import GlobalError from "@/app/error";
import robots from "@/app/robots";
import { PublicGiftReveal } from "@/components/reveal/PublicGiftReveal";
import {
  createGiftUnlockToken,
  getUnlockCookieOptions,
  isGiftUnlockedByCookie,
} from "@/lib/gifts/cookies";
import { checkRateLimit } from "@/lib/security/rateLimit";

describe("Phase 7 — Security, Privacy, SEO & Launch Readiness", () => {
  it("disallows indexing of private gifts, APIs, creator routes, and internal status in robots.ts", () => {
    const config = robots();
    const rules = Array.isArray(config.rules) ? config.rules[0] : config.rules;
    expect(rules?.disallow).toEqual(
      expect.arrayContaining(["/g/", "/api/", "/create/", "/status"]),
    );
    expect(rules?.allow).toEqual(
      expect.arrayContaining([
        "/",
        "/photo-studio",
        "/gif-video-maker",
        "/experiences/tree-of-appreciation",
        "/experiences/new-year-wish-jar",
      ]),
    );
  });

  it("renders branded GlobalError without leaking internal stack traces and invokes reset", async () => {
    const user = userEvent.setup();
    const reset = vi.fn();
    render(
      <GlobalError
        error={new Error("SECRET_DB_STACK_TRACE_INTERNAL_SQL")}
        reset={reset}
      />,
    );

    expect(
      screen.getByText(/We Encountered an Unexpected Pause/i),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/SECRET_DB_STACK_TRACE_INTERNAL_SQL/),
    ).toBeNull();

    await user.click(screen.getByRole("button", { name: /Try Again/i }));
    expect(reset).toHaveBeenCalledTimes(1);
  });

  it("enforces HttpOnly SameSite unlock cookies and blocks server secret access in browser environments", () => {
    const slug = "slug_alpha_123456";
    // Server signing secret must never be readable in client/browser context
    expect(() => createGiftUnlockToken(slug)).toThrow(
      /must never be called on the client/i,
    );
    expect(isGiftUnlockedByCookie(slug, "tampered.signature")).toBe(false);

    const opts = getUnlockCookieOptions(slug);
    expect(opts.httpOnly).toBe(true);
    expect(opts.sameSite).toBe("lax");
  });

  it("rate-limits repeated requests cleanly and reports retryAfterSeconds", () => {
    const key = `phase7-rl-${Date.now()}`;
    for (let i = 0; i < 3; i++) {
      expect(checkRateLimit({ key, limit: 3, windowMs: 60_000 }).allowed).toBe(
        true,
      );
    }
    const blocked = checkRateLimit({ key, limit: 3, windowMs: 60_000 });
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("renders <video> for video greetings and <img> for photos on PublicGiftReveal", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <PublicGiftReveal
        slug="test-video-gift"
        initialResult={{
          state: "ready",
          gift: {
            slug: "test-video-gift",
            occasion: "Christmas 2026",
            templateId: "magical-gift-boxes",
            themeId: "midnight-evergreen",
            recipientName: "Elena",
            senderName: "Clara",
            recipientGreeting: "Dearest Elena,",
            messageTitle: "A Holiday Video",
            personalMessage: "Warmest holiday wishes.",
            messageStyle: "regular",
            finalDedication: "Always cheering for you.",
            musicTrack: "none",
            customization: {},
            privacy: {
              allowReplay: true,
              allowDownload: true,
              allowReshare: false,
            },
            photos: [
              {
                id: "m1",
                assetId: "a1",
                url: "/api/media/a1",
                caption: "My festive video greeting",
                mimeType: "video/webm",
              },
              {
                id: "m2",
                assetId: "a2",
                url: "/api/media/a2",
                caption: "Our portrait",
                mimeType: "image/png",
              },
            ],
            ornaments: [],
            addOns: [],
            publishedAt: new Date().toISOString(),
          },
        }}
      />,
    );

    await user.click(screen.getByRole("button", { name: /Unwrap Your Gift/i }));

    const videoEl = await vi.waitFor(() => {
      const el = container.querySelector("video");
      expect(el).not.toBeNull();
      return el!;
    });
    expect(videoEl).toHaveAttribute("src", "/api/media/a1");
    expect(screen.getByAltText("Our portrait")).toHaveAttribute(
      "src",
      "/api/media/a2",
    );
  });

  it("blocks private content when a gift is locked, scheduled, or expired", () => {
    const teaser = {
      slug: "private-slug",
      occasion: "Christmas 2026",
      templateId: "tree-of-appreciation",
      themeId: "midnight-evergreen",
      recipientName: "Elena",
      senderName: "Clara",
    };

    const { rerender } = render(
      <PublicGiftReveal
        slug="private-slug"
        initialResult={{ state: "locked", teaser }}
      />,
    );
    expect(screen.getByText(/Enter Your Passcode to Open/i)).toBeInTheDocument();

    rerender(
      <PublicGiftReveal
        slug="private-slug"
        initialResult={{
          state: "scheduled",
          teaser,
          scheduledRevealAt: "2026-12-25T00:00:00.000Z",
        }}
      />,
    );
    expect(
      screen.getByText(/A Surprise Is Waiting for the Perfect Moment/i),
    ).toBeInTheDocument();

    rerender(
      <PublicGiftReveal
        slug="private-slug"
        initialResult={{
          state: "expired",
          teaser,
          expiredAt: "2025-12-31T23:59:59.000Z",
        }}
      />,
    );
    expect(screen.getByText(/This Keepsake Has Closed/i)).toBeInTheDocument();
  });
});

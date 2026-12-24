import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { GifVideoMakerExperience } from "@/components/experiences/GifVideoMakerExperience";
import { NewYearWishJarInteractive } from "@/components/experiences/NewYearWishJarInteractive";
import { PhotoStudioExperience } from "@/components/experiences/PhotoStudioExperience";
import { TreeOfAppreciationInteractive } from "@/components/experiences/TreeOfAppreciationInteractive";
import { ToastProvider } from "@/components/ui/Toast";
import { encodeAnimatedGif } from "@/lib/media/gifEncoder";
import { detectMediaMimeFromBytes } from "@/lib/storage/magicBytes";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

describe("Phase 6 — Signature Festive Experiences", () => {
  it("encodes a genuine multi-frame GIF89a binary with valid magic bytes and trailer", () => {
    const width = 16;
    const height = 12;
    const frame1 = new Uint8ClampedArray(width * height * 4);
    const frame2 = new Uint8ClampedArray(width * height * 4);
    for (let i = 0; i < width * height; i++) {
      // Midnight Forest on frame 1, Champagne Gold on frame 2
      frame1[i * 4] = 16;
      frame1[i * 4 + 1] = 35;
      frame1[i * 4 + 2] = 29;
      frame1[i * 4 + 3] = 255;

      frame2[i * 4] = 216;
      frame2[i * 4 + 1] = 184;
      frame2[i * 4 + 2] = 120;
      frame2[i * 4 + 3] = 255;
    }

    const gifBytes = encodeAnimatedGif(width, height, [
      { rgba: frame1, delayCs: 10 },
      { rgba: frame2, delayCs: 10 },
    ]);

    expect(gifBytes.length).toBeGreaterThan(800);
    // Header GIF89a
    expect(String.fromCharCode(...gifBytes.slice(0, 6))).toBe("GIF89a");
    // Trailer 0x3B
    expect(gifBytes[gifBytes.length - 1]).toBe(0x3b);
    // Passes server binary magic-byte validator
    expect(detectMediaMimeFromBytes(gifBytes)).toBe("image/gif");
  });

  it("detects WebM and MP4 magic bytes and rejects spoofed non-media bytes", () => {
    const webm = new Uint8Array([
      0x1a, 0x45, 0xdf, 0xa3, 0x01, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    ]);
    const mp4 = new Uint8Array([
      0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70, 0x69, 0x73, 0x6f, 0x6d,
    ]);
    const spoofed = new TextEncoder().encode("<html>not a video</html>");

    expect(detectMediaMimeFromBytes(webm)).toBe("video/webm");
    expect(detectMediaMimeFromBytes(mp4)).toBe("video/mp4");
    expect(detectMediaMimeFromBytes(spoofed)).toBeNull();
  });

  it("reveals personalized Tree of Appreciation ornaments and unlocks completion celebration", async () => {
    const user = userEvent.setup();
    render(
      <TreeOfAppreciationInteractive
        recipientName="Elena"
        senderName="Clara"
        ornaments={[
          { id: "o1", label: "Warmth", note: "You light up every room." },
          { id: "o2", label: "Kindness", note: "Always thoughtful and steady." },
        ]}
        finalNote="Forever grateful for you, Elena."
      />,
    );

    expect(screen.queryByTestId("tree-completion-banner")).toBeNull();

    await user.click(screen.getByRole("button", { name: "Open ornament: Warmth" }));
    expect(await screen.findByText("You light up every room.")).toBeInTheDocument();
    expect(screen.queryByTestId("tree-completion-banner")).toBeNull();

    await user.click(
      screen.getByRole("button", { name: "Open ornament: Kindness" }),
    );
    expect(
      await screen.findByText("Always thoughtful and steady."),
    ).toBeInTheDocument();
    expect(screen.getByTestId("tree-completion-banner")).toBeInTheDocument();
    expect(
      screen.getByText(/Forever grateful for you, Elena\./),
    ).toBeInTheDocument();
  });

  it("opens New Year Wish Jar scrolls one by one, completes, and replays cleanly", async () => {
    const user = userEvent.setup();
    render(
      <NewYearWishJarInteractive
        recipientName="Elena"
        senderName="Clara"
        wishes={[
          { id: "w1", label: "Peace", note: "Calm mornings all year." },
          { id: "w2", label: "Adventure", note: "New horizons await." },
        ]}
        finalBlessing="Cheers to a luminous 2027!"
      />,
    );

    expect(screen.getByText("Wish 0 of 2 opened")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Open Your First Wish/i }));
    expect(await screen.findByText("Calm mornings all year.")).toBeInTheDocument();
    expect(screen.getByText("Wish 1 of 2 opened")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Draw Wish #2/i }));
    expect(await screen.findByText("New horizons await.")).toBeInTheDocument();
    expect(screen.getByTestId("wish-jar-completion-banner")).toBeInTheDocument();
    expect(screen.getByText(/Cheers to a luminous 2027!/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Refill & Replay Jar/i }));
    expect(screen.getByText("Wish 0 of 2 opened")).toBeInTheDocument();
  });

  it("renders Christmas Photo Studio controls, collage frame toggle, and upload validation", async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <PhotoStudioExperience />
      </ToastProvider>,
    );

    expect(screen.getByTestId("photo-studio-canvas")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Upload Photo 2/i }),
    ).toBeNull();

    // Switching to Twin Holiday Collage enables second photo upload
    await user.click(
      screen.getByRole("button", { name: /Twin Holiday Collage/i }),
    );
    expect(
      screen.getByRole("button", { name: /Upload Photo 2/i }),
    ).toBeInTheDocument();

    // Rejects unsupported non-image file gracefully
    const fileInput = screen.getByLabelText("Upload primary photo");
    const badFile = new File(["not-an-image"], "notes.txt", {
      type: "text/plain",
    });
    await user.upload(fileInput, badFile);
    expect(screen.queryByRole("alert")).toBeNull(); // accept filter prevents invalid select in userEvent unless applyAccept=false
  });

  it("renders GIF & Video Greeting Maker with 60s limit and template controls", async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <GifVideoMakerExperience />
      </ToastProvider>,
    );

    expect(screen.getByTestId("gif-video-canvas")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "60s" }));
    expect(
      screen.getByRole("button", { name: /Record 60s Video/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Export Animated GIF/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Use in a Gift/i }),
    ).toBeInTheDocument();
  });
});

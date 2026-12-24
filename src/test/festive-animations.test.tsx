import { StrictMode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  FestiveFairyLights,
  FestiveSoundToggle,
  GlobalSnowfall,
  HangingOrnaments,
  SantaGloveCursorProvider,
  useSantaCursor,
} from "@/components/festive";
import { HeroTreeLights } from "@/components/home/HeroTreeLights";
import { Button } from "@/components/ui/Button";
import { StyledLink } from "@/components/ui/Link";
import { christmasMusicEngine } from "@/lib/audio/christmasMusic";

function CursorToggleHarness() {
  const { enabled, supported, toggleCursor } = useSantaCursor();
  return (
    <div>
      <span data-testid="cursor-supported">{String(supported)}</span>
      <span data-testid="cursor-enabled">{String(enabled)}</span>
      <button type="button" onClick={toggleCursor}>
        Toggle Cursor
      </button>
    </div>
  );
}

const mockAudioInstances: MockAudio[] = [];

class MockAudio {
  src: string;
  preload = "";
  loop = false;
  volume = 0;
  currentTime = 0;
  duration = 80.27;
  paused = true;
  private listeners: Record<string, Array<() => void>> = {};

  constructor(src: string) {
    this.src = src;
    mockAudioInstances.push(this);
  }

  play = vi.fn().mockImplementation(async () => {
    this.paused = false;
  });

  pause = vi.fn().mockImplementation(() => {
    this.paused = true;
  });

  addEventListener = vi.fn((event: string, cb: () => void) => {
    (this.listeners[event] ??= []).push(cb);
  });

  emit(event: string) {
    (this.listeners[event] ?? []).forEach((cb) => cb());
  }
}

describe("Phase 5.1 Festive Animation, Lighting & Synchronized Audio", () => {
  beforeEach(() => {
    christmasMusicEngine.stop();
    window.localStorage.clear();
    Object.defineProperty(globalThis, "Audio", {
      writable: true,
      value: MockAudio,
    });
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: query.includes("pointer: fine"),
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
  });

  afterEach(() => {
    christmasMusicEngine.stop();
  });

  it("renders GlobalSnowfall canvas with pointer-events-none and aria-hidden", () => {
    render(<GlobalSnowfall />);
    const canvas = screen.getByTestId("global-snowfall-canvas");
    expect(canvas).toHaveAttribute("aria-hidden", "true");
    expect(canvas.className).toContain("pointer-events-none");
  });

  it("renders staggered FestiveFairyLights, HangingOrnaments, and HeroTreeLights with aria-hidden", () => {
    render(
      <>
        <FestiveFairyLights />
        <HangingOrnaments />
        <HeroTreeLights />
      </>,
    );

    const fairyLights = screen.getByTestId("festive-fairy-lights");
    expect(fairyLights).toHaveAttribute("aria-hidden", "true");
    expect(fairyLights.className).toContain("bg-transparent");
    expect(fairyLights.className).toContain("pointer-events-none");
    const garlandImgs = fairyLights.querySelectorAll(
      'img[src="/images/festive/transparent-christmas-garland.png"]',
    );
    expect(garlandImgs.length).toBeGreaterThanOrEqual(1);
    const halos = Array.from(
      fairyLights.querySelectorAll<HTMLElement>(".ff-garland-halo"),
    );
    expect(halos.length).toBeGreaterThanOrEqual(13);
    const uniqueDelays = new Set(halos.map((el) => el.style.animationDelay));
    expect(uniqueDelays.size).toBeGreaterThanOrEqual(8);
    expect(
      fairyLights.querySelectorAll(".ff-garland-jewel").length,
    ).toBeGreaterThanOrEqual(3);

    const treeLights = screen.getByTestId("hero-tree-lights");
    expect(treeLights).toHaveAttribute("aria-hidden", "true");
    expect(
      treeLights.querySelectorAll(".ff-tree-twinkle").length,
    ).toBeGreaterThan(0);
    expect(
      treeLights.querySelectorAll(".ff-tree-glow").length,
    ).toBeGreaterThan(0);
    expect(
      treeLights.querySelectorAll(".ff-tree-twinkle, .ff-tree-glow").length,
    ).toBeGreaterThanOrEqual(20);
  });

  it("runs a continuous requestAnimationFrame loop in GlobalSnowfall and cleans up on unmount", () => {
    const drawCalls = { clear: 0, arc: 0 };
    const fakeCtx = {
      setTransform: vi.fn(),
      clearRect: vi.fn(() => {
        drawCalls.clear++;
      }),
      beginPath: vi.fn(),
      arc: vi.fn(() => {
        drawCalls.arc++;
      }),
      fill: vi.fn(),
      stroke: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      save: vi.fn(),
      restore: vi.fn(),
      translate: vi.fn(),
      rotate: vi.fn(),
      createRadialGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
    } as unknown as CanvasRenderingContext2D;

    const getContextSpy = vi
      .spyOn(HTMLCanvasElement.prototype, "getContext")
      .mockReturnValue(fakeCtx);
    let queuedCb: FrameRequestCallback | null = null;
    const rafSpy = vi
      .spyOn(window, "requestAnimationFrame")
      .mockImplementation((cb) => {
        queuedCb = cb;
        return 42;
      });
    const cancelSpy = vi
      .spyOn(window, "cancelAnimationFrame")
      .mockImplementation(() => {});

    const { unmount } = render(<GlobalSnowfall />);
    expect(screen.getAllByTestId("global-snowfall-canvas")).toHaveLength(1);
    expect(rafSpy).toHaveBeenCalledTimes(1);

    // Advance two continuous frames
    expect(queuedCb).not.toBeNull();
    queuedCb!(16);
    queuedCb!(32);
    expect(drawCalls.clear).toBeGreaterThanOrEqual(2);
    expect(rafSpy.mock.calls.length).toBeGreaterThanOrEqual(3);

    unmount();
    expect(cancelSpy).toHaveBeenCalledWith(42);

    getContextSpy.mockRestore();
    rafSpy.mockRestore();
    cancelSpy.mockRestore();
  });

  it("renders a static snowfall frame without scheduling rAF under prefers-reduced-motion", () => {
    const fakeCtx = {
      setTransform: vi.fn(),
      clearRect: vi.fn(),
      beginPath: vi.fn(),
      arc: vi.fn(),
      fill: vi.fn(),
      stroke: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      save: vi.fn(),
      restore: vi.fn(),
      translate: vi.fn(),
      rotate: vi.fn(),
      createRadialGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
    } as unknown as CanvasRenderingContext2D;

    const getContextSpy = vi
      .spyOn(HTMLCanvasElement.prototype, "getContext")
      .mockReturnValue(fakeCtx);
    const rafSpy = vi
      .spyOn(window, "requestAnimationFrame")
      .mockReturnValue(99);
    const origMatchMedia = window.matchMedia;
    vi.stubGlobal(
      "matchMedia",
      vi.fn().mockImplementation((query: string) => ({
        matches: query.includes("prefers-reduced-motion: reduce"),
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    );

    render(<GlobalSnowfall />);
    expect(fakeCtx.clearRect).toHaveBeenCalled();
    expect(rafSpy).not.toHaveBeenCalled();

    vi.stubGlobal("matchMedia", origMatchMedia);
    getContextSpy.mockRestore();
    rafSpy.mockRestore();
  });

  it("recovers cleanly across visibilitychange, pageshow, resize, live reduced-motion toggle, and StrictMode", () => {
    const createFakeCtx = () =>
      ({
        setTransform: vi.fn(),
        clearRect: vi.fn(),
        beginPath: vi.fn(),
        arc: vi.fn(),
        fill: vi.fn(),
        stroke: vi.fn(),
        moveTo: vi.fn(),
        lineTo: vi.fn(),
        save: vi.fn(),
        restore: vi.fn(),
        translate: vi.fn(),
        rotate: vi.fn(),
        createRadialGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
      }) as unknown as CanvasRenderingContext2D;

    const fakeCtx = createFakeCtx();
    const getContextSpy = vi
      .spyOn(HTMLCanvasElement.prototype, "getContext")
      .mockReturnValue(fakeCtx);

    let nextId = 1;
    const activeFrames = new Map<number, FrameRequestCallback>();
    const rafSpy = vi
      .spyOn(window, "requestAnimationFrame")
      .mockImplementation((cb) => {
        const id = nextId++;
        activeFrames.set(id, cb);
        return id;
      });
    const cancelSpy = vi
      .spyOn(window, "cancelAnimationFrame")
      .mockImplementation((id) => {
        activeFrames.delete(id);
      });

    let reducedMatches = false;
    const motionListeners: Array<() => void> = [];
    const origMatchMedia = window.matchMedia;
    vi.stubGlobal(
      "matchMedia",
      vi.fn().mockImplementation((query: string) => ({
        get matches() {
          return query.includes("prefers-reduced-motion: reduce")
            ? reducedMatches
            : false;
        },
        media: query,
        addEventListener: (_: string, fn: () => void) => {
          if (query.includes("prefers-reduced-motion: reduce")) {
            motionListeners.push(fn);
          }
        },
        removeEventListener: (_: string, fn: () => void) => {
          const idx = motionListeners.indexOf(fn);
          if (idx >= 0) motionListeners.splice(idx, 1);
        },
      })),
    );

    // 1. StrictMode double-mount must leave exactly ONE active rAF loop
    const { unmount } = render(
      <StrictMode>
        <GlobalSnowfall />
      </StrictMode>,
    );
    const canvas = screen.getByTestId("global-snowfall-canvas");
    expect(activeFrames.size).toBe(1);
    expect(canvas.dataset.snowfallState).toBe("running");

    // 2. Tab hidden pauses and cancels active frame
    Object.defineProperty(document, "hidden", {
      configurable: true,
      get: () => true,
    });
    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      get: () => "hidden",
    });
    document.dispatchEvent(new Event("visibilitychange"));
    expect(activeFrames.size).toBe(0);
    expect(canvas.dataset.snowfallState).toBe("paused");

    // 3. Tab visible via pageshow restarts single loop cleanly
    Object.defineProperty(document, "hidden", {
      configurable: true,
      get: () => false,
    });
    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      get: () => "visible",
    });
    window.dispatchEvent(new Event("pageshow"));
    expect(activeFrames.size).toBe(1);
    expect(canvas.dataset.snowfallState).toBe("running");

    // 4. Resize redraws immediately and preserves single active loop
    const clearsBeforeResize = (fakeCtx.clearRect as ReturnType<typeof vi.fn>)
      .mock.calls.length;
    window.dispatchEvent(new Event("resize"));
    expect(
      (fakeCtx.clearRect as ReturnType<typeof vi.fn>).mock.calls.length,
    ).toBeGreaterThan(clearsBeforeResize);
    expect(activeFrames.size).toBe(1);

    // 5. Live reduced-motion ON -> stops loop; OFF -> restarts loop cleanly
    reducedMatches = true;
    motionListeners.forEach((fn) => fn());
    expect(activeFrames.size).toBe(0);
    expect(canvas.dataset.snowfallState).toBe("reduced-motion");

    reducedMatches = false;
    motionListeners.forEach((fn) => fn());
    expect(activeFrames.size).toBe(1);
    expect(canvas.dataset.snowfallState).toBe("running");

    // 6. Unmount cancels pending frame cleanly
    unmount();
    expect(activeFrames.size).toBe(0);

    vi.stubGlobal("matchMedia", origMatchMedia);
    getContextSpy.mockRestore();
    rafSpy.mockRestore();
    cancelSpy.mockRestore();
  });

  it("applies accessible hover and keyboard focus-visible classes on interactive CTAs and nav links", () => {
    render(
      <div>
        <Button variant="primary">Create Gift</Button>
        <StyledLink href="/create" variant="nav">
          Christmas
        </StyledLink>
      </div>,
    );

    const btn = screen.getByRole("button", { name: "Create Gift" });
    expect(btn.className).toContain("ff-hover-cta");
    expect(btn.className).toContain("focus-visible:outline-2");

    const navLink = screen.getByRole("link", { name: "Christmas" });
    expect(navLink.className).toContain("ff-hover-nav");
    expect(navLink.className).toContain("focus-visible:outline-2");
  });

  it("activates SantaGloveCursor on fine-pointer desktops and restores native cursor when toggled off", async () => {
    const user = userEvent.setup();
    render(
      <SantaGloveCursorProvider>
        <CursorToggleHarness />
      </SantaGloveCursorProvider>,
    );

    expect(screen.getByTestId("cursor-supported")).toHaveTextContent("true");
    expect(screen.getByTestId("cursor-enabled")).toHaveTextContent("true");
    expect(screen.getByTestId("santa-glove-cursor")).toBeInTheDocument();
    expect(
      document.documentElement.classList.contains("ff-santa-cursor-active"),
    ).toBe(true);

    await user.click(screen.getByRole("button", { name: "Toggle Cursor" }));

    expect(screen.getByTestId("cursor-enabled")).toHaveTextContent("false");
    expect(screen.queryByTestId("santa-glove-cursor")).toBeNull();
    expect(
      document.documentElement.classList.contains("ff-santa-cursor-active"),
    ).toBe(false);
  });

  it("keeps multiple FestiveSoundToggle instances 100% synchronized and starts OFF by default", async () => {
    const user = userEvent.setup();
    render(
      <div>
        <FestiveSoundToggle />
        <FestiveSoundToggle showVolume />
      </div>,
    );

    const buttons = screen.getAllByRole("button", {
      name: /Turn Christmas music on/i,
    });
    expect(buttons).toHaveLength(2);
    expect(buttons[0]).toHaveAttribute("aria-pressed", "false");
    expect(buttons[1]).toHaveAttribute("aria-pressed", "false");

    // Verify audio source points to the owner-provided intro MP3
    expect(christmasMusicEngine.getSourceUrl()).toBe(
      "/audio/frost-and-fizz-intro.mp3",
    );

    // Clicking the first toggle turns BOTH buttons ON simultaneously
    await user.click(buttons[0]!);
    expect(mockAudioInstances[0]?.src).toBe("/audio/frost-and-fizz-intro.mp3");
    expect(mockAudioInstances[0]?.play).toHaveBeenCalled();
    const onButtons = screen.getAllByRole("button", {
      name: /Turn Christmas music off/i,
    });
    expect(onButtons).toHaveLength(2);
    expect(onButtons[0]).toHaveTextContent("Sound On");
    expect(onButtons[1]).toHaveTextContent("Sound On");
    expect(screen.getByLabelText("Christmas music volume")).toBeInTheDocument();

    // Clicking the second toggle turns BOTH buttons OFF simultaneously
    await user.click(onButtons[1]!);
    const offButtons = screen.getAllByRole("button", {
      name: /Turn Christmas music on/i,
    });
    expect(offButtons).toHaveLength(2);
    expect(offButtons[0]).toHaveTextContent("Sound Off");
    expect(offButtons[1]).toHaveTextContent("Sound Off");
  });
});

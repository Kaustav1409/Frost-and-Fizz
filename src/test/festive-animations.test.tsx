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

class MockAudioContext {
  state = "running";
  currentTime = 0;
  destination = {};
  resume = vi.fn().mockResolvedValue(undefined);
  close = vi.fn().mockResolvedValue(undefined);
  createGain = vi.fn(() => ({
    gain: {
      setValueAtTime: vi.fn(),
      linearRampToValueAtTime: vi.fn(),
      exponentialRampToValueAtTime: vi.fn(),
      setTargetAtTime: vi.fn(),
    },
    connect: vi.fn(),
  }));
  createBiquadFilter = vi.fn(() => ({
    type: "lowpass",
    frequency: { setValueAtTime: vi.fn() },
    connect: vi.fn(),
  }));
  createOscillator = vi.fn(() => ({
    type: "sine",
    frequency: { setValueAtTime: vi.fn() },
    connect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
  }));
}

describe("Phase 5.1 Festive Animation, Lighting & Synchronized Audio", () => {
  beforeEach(() => {
    christmasMusicEngine.stop();
    window.localStorage.clear();
    Object.defineProperty(window, "AudioContext", {
      writable: true,
      value: MockAudioContext,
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
    expect(
      fairyLights.querySelectorAll(".ff-garland-halo").length,
    ).toBeGreaterThanOrEqual(13);

    const treeLights = screen.getByTestId("hero-tree-lights");
    expect(treeLights).toHaveAttribute("aria-hidden", "true");
    expect(
      treeLights.querySelectorAll(".ff-tree-twinkle").length,
    ).toBeGreaterThanOrEqual(20);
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

    // Clicking the first toggle turns BOTH buttons ON simultaneously
    await user.click(buttons[0]!);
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

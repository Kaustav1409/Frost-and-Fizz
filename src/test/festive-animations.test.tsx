import { beforeEach, describe, expect, it, vi } from "vitest";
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

describe("Phase 5 Festive Animation Components", () => {
  beforeEach(() => {
    window.localStorage.clear();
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

  it("renders GlobalSnowfall canvas with pointer-events-none and aria-hidden", () => {
    render(<GlobalSnowfall />);
    const canvas = screen.getByTestId("global-snowfall-canvas");
    expect(canvas).toHaveAttribute("aria-hidden", "true");
    expect(canvas.className).toContain("pointer-events-none");
  });

  it("renders non-interactive FestiveFairyLights and HangingOrnaments with aria-hidden", () => {
    const { container } = render(
      <>
        <FestiveFairyLights />
        <HangingOrnaments />
      </>,
    );
    const hiddenLayers = container.querySelectorAll("[aria-hidden='true']");
    expect(hiddenLayers.length).toBeGreaterThanOrEqual(2);
  });

  it("activates SantaGloveCursor on fine-pointer desktops and supports toggling back to native cursor", async () => {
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

  it("starts FestiveSoundToggle strictly OFF by default (no autoplay)", () => {
    render(<FestiveSoundToggle />);
    const btn = screen.getByRole("button", {
      name: /Turn festive ambient sound on/i,
    });
    expect(btn).toHaveAttribute("aria-pressed", "false");
    expect(btn).toHaveTextContent("Sound Off");
  });
});

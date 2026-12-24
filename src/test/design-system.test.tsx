import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BrandWordmark } from "@/components/design-system/BrandWordmark";
import { BRAND, PALETTE } from "@/components/design-system/tokens";
import { Button, Dialog, Input, ToastProvider, useToast } from "@/components/ui";

describe("Frost & Fizz Design System", () => {
  it("renders the exact text-only brand wordmark and official tagline without any icon or graphic", () => {
    const { container } = render(<BrandWordmark href={null} />);

    expect(screen.getByText("Frost & Fizz")).toBeInTheDocument();
    expect(
      screen.getByText("Making Your Favorite People Smile a Little Brighter."),
    ).toBeInTheDocument();
    expect(container.querySelector("svg")).toBeNull();
    expect(container.querySelector("img")).toBeNull();
  });

  it("uses exact Palette A hex tokens", () => {
    expect(BRAND.tagline).toBe(
      "Making Your Favorite People Smile a Little Brighter.",
    );
    expect(PALETTE).toEqual({
      midnightForest: "#10231D",
      deepEvergreen: "#18372C",
      velvetBurgundy: "#5C1728",
      champagneGold: "#D8B878",
      warmIvory: "#F8F2E8",
      midnightNavy: "#111827",
      snowWhite: "#FFFDF8",
    });
  });

  it("handles Button click, disabled, and loading states accurately", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    const { rerender } = render(<Button onClick={onClick}>Continue</Button>);
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <Button onClick={onClick} loading>
        Saving
      </Button>,
    );
    const loadingBtn = screen.getByRole("button", { name: "Saving" });
    expect(loadingBtn).toBeDisabled();
    expect(loadingBtn).toHaveAttribute("aria-busy", "true");
  });

  it("wires accessible error messages on Input", () => {
    render(
      <Input
        label="Recipient Name"
        error="Recipient name is required."
        required
      />,
    );

    const input = screen.getByLabelText(/Recipient Name/i);
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Recipient name is required.",
    );
  });

  it("closes Dialog when Escape is pressed", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <Dialog open onClose={onClose} title="Preview Modal">
        <p>Modal body content</p>
      </Dialog>,
    );

    expect(screen.getByRole("dialog", { name: "Preview Modal" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("displays and dismisses Toast notifications", async () => {
    const user = userEvent.setup();

    function Trigger() {
      const { notify } = useToast();
      return (
        <Button
          onClick={() =>
            notify({
              title: "Gift saved",
              description: "Draft persisted.",
              tone: "success",
              durationMs: 0,
            })
          }
        >
          Notify
        </Button>
      );
    }

    render(
      <ToastProvider>
        <Trigger />
      </ToastProvider>,
    );

    await user.click(screen.getByRole("button", { name: "Notify" }));
    expect(screen.getByText("Gift saved")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Dismiss notification" }));
    expect(screen.queryByText("Gift saved")).not.toBeInTheDocument();
  });
});

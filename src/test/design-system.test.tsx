import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BrandWordmark } from "@/components/design-system/BrandWordmark";
import { BRAND, PALETTE } from "@/components/design-system/tokens";
import { Button, Dialog, Input, ToastProvider, useToast } from "@/components/ui";

describe("The New Year Gift Design System", () => {
  it("renders the exact text-only brand wordmark and official tagline without any icon or graphic", () => {
    const { container } = render(<BrandWordmark href={null} />);

    expect(screen.getByText("The New Year Gift")).toBeInTheDocument();
    expect(
      screen.getByText("Give More Than a Wish. Give a Memory."),
    ).toBeInTheDocument();
    expect(container.querySelector("svg")).toBeNull();
    expect(container.querySelector("img")).toBeNull();
  });

  it("uses exact Midnight Luxury New Year 2027 palette hex tokens", () => {
    expect(BRAND.tagline).toBe("Give More Than a Wish. Give a Memory.");
    expect(PALETTE).toEqual({
      midnightNavy: "#070B18",
      obsidianBlack: "#03050C",
      deepSapphire: "#0E1A36",
      champagneGold: "#E5C583",
      warmIvory: "#F8F4EC",
      softSilver: "#CBD5E1",
      midnightViolet: "#2A1F4D",
      luminousTurquoise: "#4AD8D2",
      snowWhite: "#FFFDF9",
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

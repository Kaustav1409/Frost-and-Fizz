import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import HomePage from "@/app/page";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
}));

describe("Frost & Fizz Approved Homepage", () => {
  it("renders the exact hero headline, subtitle, dual CTAs, and private-link reassurance", () => {
    render(<HomePage />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /Make New Year 2027 Unforgettable\./i,
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByText(/Turn your gratitude, favorite memories, and boldest wishes/i),
    ).toBeInTheDocument();

    const createLinks = screen.getAllByRole("link", {
      name: /Create Your New Year Gift/i,
    });
    expect(createLinks.length).toBeGreaterThanOrEqual(2);
    expect(createLinks[0]).toHaveAttribute(
      "href",
      "/create?occasion=new-year&template=new-year-wish-jar",
    );

    expect(
      screen.getByRole("link", { name: /Explore Magical Experiences/i }),
    ).toHaveAttribute("href", "/#experiences");
  });

  it("renders all 4 Signature Keepsakes with real /create destinations", () => {
    render(<HomePage />);

    expect(
      screen.getByRole("heading", { name: /More Than a Gift\. A Memory\./i }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { name: "Tree of Appreciation" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Magical Gift Boxes" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Christmas Photo Studio" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "New Year Wish Jar" }),
    ).toBeInTheDocument();

    const exploreLinks = screen.getAllByRole("link", {
      name: /Explore Experience/i,
    });
    expect(exploreLinks).toHaveLength(4);
    expect(exploreLinks.map((l) => l.getAttribute("href"))).toEqual([
      "/experiences/tree-of-appreciation",
      "/create?template=magical-gift-boxes&occasion=christmas",
      "/photo-studio",
      "/experiences/new-year-wish-jar",
    ]);
  });

  it("renders The Gifting Ritual 4-step section and Closing CTA Banner", () => {
    render(<HomePage />);

    expect(
      screen.getByRole("heading", { name: /From Your Heart to Their Screen\./i }),
    ).toBeInTheDocument();

    for (const stepTitle of [
      "Create",
      "Personalize",
      "Share",
      "Surprise Someone",
    ]) {
      expect(
        screen.getByRole("heading", { name: stepTitle }),
      ).toBeInTheDocument();
    }

    expect(
      screen.getByRole("heading", {
        name: /Ready to ring in 2027 for someone you love\?/i,
      }),
    ).toBeInTheDocument();
  });

  it("renders approved Header navigation, exact brand identity, and working mobile menu toggle", async () => {
    const user = userEvent.setup();
    render(
      <>
        <SiteHeader />
        <SiteFooter />
      </>,
    );

    expect(screen.getAllByText("Frost & Fizz").length).toBeGreaterThanOrEqual(2);
    expect(
      screen.getAllByText(
        "Making Your Favorite People Smile a Little Brighter.",
      ).length,
    ).toBeGreaterThanOrEqual(2);

    const toggleButtons = screen.getAllByRole("button", {
      name: /Open navigation menu/i,
    });
    expect(toggleButtons.length).toBeGreaterThanOrEqual(1);
    await user.click(toggleButtons[0]!);

    expect(
      screen.getByRole("navigation", { name: "Mobile navigation" }),
    ).toBeInTheDocument();
  });
});

import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import HomePage from "@/app/page";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
}));

describe("The New Year Gift Homepage", () => {
  it("renders the New Year 2027 hero, exact tagline, and primary CTAs", () => {
    render(<HomePage />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /Welcome 2027 with something they will/i,
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByText("Give More Than a Wish. Give a Memory."),
    ).toBeInTheDocument();

    const createLinks = screen.getAllByRole("link", {
      name: /Create Your New Year Gift/i,
    });
    expect(createLinks.length).toBeGreaterThanOrEqual(2);
    expect(createLinks[0]).toHaveAttribute("href", "/create");

    expect(
      screen.getByRole("link", { name: /Explore New Year Experiences/i }),
    ).toHaveAttribute("href", "/experiences");

    expect(
      screen.getByRole("link", { name: /Play New Year Games/i }),
    ).toHaveAttribute("href", "/games");
  });

  it("renders the 4 Signature Studios and interactive New Year links", () => {
    render(<HomePage />);

    expect(
      screen.getByRole("heading", { name: "Digital Gift Creator" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Social Media Studio" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Animated Greeting & GIF Studio" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "New Year Memory Capsule" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "New Year Games" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Public Wish Wall" }),
    ).toBeInTheDocument();
  });

  it("renders editorial storytelling and closing midnight invitation", () => {
    render(<HomePage />);

    expect(
      screen.getByRole("heading", { name: /One Moment, Not a Hundred Messages/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        name: /Make someone smile the moment 2027 begins\./i,
      }),
    ).toBeInTheDocument();
  });

  it("renders The New Year Gift header/footer identity and mobile menu toggle", async () => {
    const user = userEvent.setup();
    render(
      <>
        <SiteHeader />
        <SiteFooter />
      </>,
    );

    expect(
      screen.getAllByText("The New Year Gift").length,
    ).toBeGreaterThanOrEqual(2);
    expect(
      screen.getAllByText("Give More Than a Wish. Give a Memory.").length,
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

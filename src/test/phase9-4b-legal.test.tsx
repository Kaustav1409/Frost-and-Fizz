import { render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import ContactPage from "@/app/contact/page";
import PrivacyPage from "@/app/privacy/page";
import TermsPage from "@/app/terms/page";
import { SantaGloveCursorProvider } from "@/components/festive";
import { SiteFooter } from "@/components/layout/SiteFooter";

describe("Phase 9.4B — Legal & Trust Pages", () => {
  beforeAll(() => {
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
  });

  it("renders Privacy Policy draft with truthful technical disclosures and no fake email", () => {
    render(<PrivacyPage />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Privacy Policy" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Draft Pending Legal Review/i)).toBeInTheDocument();
    expect(screen.getByText(/end-to-end encryption/i)).toBeInTheDocument();
    expect(screen.getByText(/Vercel/i)).toBeInTheDocument();
    expect(screen.getByText(/Neon/i)).toBeInTheDocument();
    expect(screen.getByText(/ff_unlock_/i)).toBeInTheDocument();
    expect(screen.queryByText(/@/i)).not.toBeInTheDocument();
  });

  it("renders Terms of Service draft with owner-review placeholders and no payment clauses", () => {
    render(<TermsPage />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Terms of Service" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Draft Pending Legal Review/i)).toBeInTheDocument();
    expect(
      screen.getByText(/no paid subscriptions, payment processing/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Awaiting owner configuration: Governing law/i),
    ).toBeInTheDocument();
  });

  it("renders Contact & Support page with honest unconfigured state and no fake form", () => {
    render(<ContactPage />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Contact & Support" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/General Support & Privacy/i)).toBeInTheDocument();
    expect(screen.getByText(/Abuse & Safety Reports/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Awaiting owner configuration: NEXT_PUBLIC_SUPPORT_EMAIL/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Awaiting owner configuration: NEXT_PUBLIC_ABUSE_EMAIL/i),
    ).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });

  it("exposes Privacy Policy, Terms of Service, and Contact & Support links in SiteFooter", () => {
    render(
      <SantaGloveCursorProvider>
        <SiteFooter />
      </SantaGloveCursorProvider>,
    );
    expect(
      screen.getByRole("link", { name: "Privacy Policy" }),
    ).toHaveAttribute("href", "/privacy");
    expect(
      screen.getByRole("link", { name: "Terms of Service" }),
    ).toHaveAttribute("href", "/terms");
    expect(
      screen.getByRole("link", { name: "Contact & Support" }),
    ).toHaveAttribute("href", "/contact");
  });
});

import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ToastProvider } from "@/components/ui/Toast";
import { Step1View } from "@/components/creator/Step1View";
import { Step2View } from "@/components/creator/Step2View";
import { Step3View } from "@/components/creator/Step3View";
import { Step4View } from "@/components/creator/Step4View";
import {
  GiftCreatorProvider,
  createInitialCreatorState,
  getFinalReviewChecklist,
  validatePhotoFile,
  validateStep1,
  validateStep2,
  validateStep4,
} from "@/lib/creator";

const pushMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock }),
  usePathname: () => "/create/step-1",
  useSearchParams: () => new URLSearchParams(),
}));

function renderWithProviders(ui: React.ReactNode) {
  return render(
    <ToastProvider>
      <GiftCreatorProvider>{ui}</GiftCreatorProvider>
    </ToastProvider>,
  );
}

describe("Gift Creator Studio — Validation & State", () => {
  beforeEach(() => {
    window.localStorage.clear();
    pushMock.mockReset();
  });

  it("blocks Step 1 progression when recipient name is empty or too short", () => {
    const initial = createInitialCreatorState();
    expect(validateStep1(initial).valid).toBe(false);
    expect(validateStep1({ ...initial, recipientName: "A" }).valid).toBe(false);
    expect(validateStep1({ ...initial, recipientName: "Elena" }).valid).toBe(
      true,
    );
  });

  it("blocks Step 2 progression when personal message is missing or under 10 chars", () => {
    const initial = createInitialCreatorState();
    expect(validateStep2(initial).valid).toBe(false);
    expect(validateStep2({ ...initial, personalMessage: "Hi!" }).valid).toBe(
      false,
    );
    expect(
      validateStep2({
        ...initial,
        personalMessage: "Wishing you a warm and magical Christmas night.",
      }).valid,
    ).toBe(true);
  });

  it("validates Step 4 passcode, expiry, and scheduled delivery constraints", () => {
    const initial = createInitialCreatorState();
    expect(validateStep4(initial).valid).toBe(true);

    const badPasscode = validateStep4({
      ...initial,
      sharing: {
        ...initial.sharing,
        privacyMode: "passcode-protected",
        passcode: "12",
      },
    });
    expect(badPasscode.valid).toBe(false);
    expect(badPasscode.errors.passcode).toBeDefined();

    const pastSchedule = validateStep4({
      ...initial,
      sharing: {
        ...initial.sharing,
        deliveryMode: "schedule-later",
        scheduledDateTime: "2020-01-01T00:00",
      },
    });
    expect(pastSchedule.valid).toBe(false);
    expect(pastSchedule.errors.scheduledDateTime).toBeDefined();
  });

  it("validates photo MIME types and 10 MB size limit", () => {
    expect(
      validatePhotoFile({ name: "tree.jpg", type: "image/jpeg", size: 500_000 }),
    ).toBeNull();
    expect(
      validatePhotoFile({
        name: "bad.svg",
        type: "image/svg+xml",
        size: 1000,
      }),
    ).toContain("not a supported image");
    expect(
      validatePhotoFile({
        name: "huge.png",
        type: "image/png",
        size: 12 * 1024 * 1024,
      }),
    ).toContain("10 MB");
  });

  it("updates Step 1 live preview and blocks empty recipient submission", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Step1View />);

    await user.click(
      screen.getByRole("button", { name: /Continue to Personalize/i }),
    );
    expect(
      screen.getByText(/Please enter your recipient's name to continue\./i),
    ).toBeInTheDocument();
    expect(pushMock).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: /New Year Wish Jar/i }));
    await user.click(screen.getByRole("button", { name: /Celestial Violet/i }));
    await user.type(screen.getByLabelText(/Recipient’s Name/i), "Elena");

    expect(screen.getByText(/For Elena · New Year 2027/i)).toBeInTheDocument();

    const occasionSelect = screen.getByLabelText(/Occasion/i) as HTMLSelectElement;
    expect(occasionSelect.value).toBe("New Year 2027");
    expect(Array.from(occasionSelect.options).map((o) => o.value)).toEqual([
      "New Year 2027",
      "New Year's Eve",
      "Midnight Toast",
      "New Beginning 2027",
    ]);

    await user.selectOptions(occasionSelect, "New Year's Eve");
    expect(screen.getByText(/For Elena · New Year's Eve/i)).toBeInTheDocument();
    await user.selectOptions(occasionSelect, "Midnight Toast");
    expect(screen.getByText(/For Elena · Midnight Toast/i)).toBeInTheDocument();
    await user.selectOptions(occasionSelect, "New Beginning 2027");
    expect(screen.getByText(/For Elena · New Beginning 2027/i)).toBeInTheDocument();
    await user.selectOptions(occasionSelect, "New Year 2027");
    expect(screen.getByText(/For Elena · New Year 2027/i)).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: /Continue to Personalize/i }),
    );
    expect(pushMock).toHaveBeenCalledWith("/create/step-2");
  });

  it("supports Step 2 starter chips, magic add-ons, and ornaments", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Step2View />);

    await user.click(
      screen.getByRole("button", {
        name: /A 2026 memory I will always cherish is\.\.\./i,
      }),
    );
    const textarea = screen.getByLabelText(/Personal Message/i);
    expect(textarea).toHaveValue("A 2026 memory I will always cherish is... ");

    const addButtons = screen.getAllByRole("button", { name: /^Add$/i });
    await user.click(addButtons[0]!);
    expect(
      screen.getByLabelText(/Hidden Surprise note/i),
    ).toBeInTheDocument();
  });

  it("navigates Step 3 Experience Timeline stages and toggles Mobile preview", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Step3View />);

    await user.click(
      screen.getByRole("button", { name: "3. Personal Message" }),
    );
    expect(await screen.findByText("Personal Letter")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Mobile/i }));
    expect(screen.getByTestId("step3-preview-stage").className).toContain(
      "max-w-[360px]",
    );
  });

  it("keeps Step 4 passcodes out of localStorage and does not fabricate a live URL before publish", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Step4View />);

    expect(screen.getByText(/Not Published Yet/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Publish Gift & Generate Link/i }),
    ).toBeInTheDocument();

    await user.click(screen.getByLabelText(/Protected with a passcode/i));
    const passInput = screen.getByLabelText(/Recipient Passcode/i);
    await user.type(passInput, "secret2026");

    const rawDraft = window.localStorage.getItem(
      "frost_and_fizz_creator_draft_v1",
    );
    expect(rawDraft ?? "").not.toContain("secret2026");

    const checklist = getFinalReviewChecklist(createInitialCreatorState());
    expect(checklist.find((c) => c.id === "persistence")?.complete).toBe(false);
  });
});

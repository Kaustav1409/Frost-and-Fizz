import { expect, test } from "@playwright/test";

test.describe("Frost & Fizz Phase 1 Foundation", () => {
  test("renders homepage with exact brand identity and navigates cleanly", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(page.getByText("Frost & Fizz").first()).toBeVisible();
    await expect(
      page
        .getByText("Making Your Favorite People Smile a Little Brighter.")
        .first(),
    ).toBeVisible();

    await page.getByRole("link", { name: /Explore Design System/i }).click();
    await expect(page).toHaveURL(/\/design-system/);
    await expect(
      page.getByRole("heading", { name: /Frost & Fizz Design System/i }),
    ).toBeVisible();
  });

  test("validates interactive Dialog, Form, and Toast on Design System page", async ({
    page,
  }) => {
    await page.goto("/design-system");

    await page.getByRole("button", { name: "Open Accessible Dialog" }).click();
    await expect(
      page.getByRole("dialog", { name: "Frost & Fizz Accessible Modal" }),
    ).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(
      page.getByRole("dialog", { name: "Frost & Fizz Accessible Modal" }),
    ).toBeHidden();

    await page.getByRole("button", { name: "Test Form Validation" }).click();
    await expect(
      page.getByText("Please enter at least 2 characters to test validation."),
    ).toBeVisible();

    await page.getByLabel(/Recipient Name/i).fill("Elena");
    await page.getByRole("button", { name: "Test Form Validation" }).click();
    await expect(page.getByText("Preview validated for Elena")).toBeVisible();
  });

  test("reports live Neon PostgreSQL and Object Storage readiness", async ({
    request,
    page,
  }) => {
    const res = await request.get("/api/health");
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.status).toBe("ok");
    expect(body.services.database.configured).toBe(true);
    expect(body.services.database.connected).toBe(true);
    expect(body.services.objectStorage.configured).toBe(true);

    await page.goto("/status");
    await expect(page.getByText("Connected")).toBeVisible();
    await expect(page.getByText("Configured")).toBeVisible();
  });
});

import { expect, test } from "@playwright/test";

test.describe("Frost & Fizz Phase 2 Homepage & Foundation", () => {
  test("renders approved homepage with exact brand identity and navigates to /create", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(page.getByText("Frost & Fizz").first()).toBeVisible();
    await expect(
      page
        .getByText("Making Your Favorite People Smile a Little Brighter.")
        .first(),
    ).toBeVisible();

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: /Make This Christmas Unforgettable\./i,
      }),
    ).toBeVisible();

    await page
      .getByRole("link", { name: /Create Your Gift/i })
      .first()
      .click();
    await expect(page).toHaveURL(/\/create/);
    await expect(
      page.getByRole("heading", { name: /Your Keepsake Selection Is Ready\./i }),
    ).toBeVisible();
  });

  test("keepsake cards link to /create with preselected template and occasion", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("link", { name: /Explore Experience/i }).first().click();
    await expect(page).toHaveURL(/\/create\?.*keepsake=tree-of-appreciation/);
    await expect(page.getByText("Tree of Appreciation")).toBeVisible();
  });

  test("preserves interactive Design System and System Status routes", async ({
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

    await page.goto("/status");
    await expect(
      page.getByRole("heading", { name: /Infrastructure & Security Readiness/i }),
    ).toBeVisible();
  });
});

import { expect, test } from "@playwright/test";

test.describe("Frost & Fizz Phase 3 Creator Studio & Homepage", () => {
  test("completes the 4-step Gift Creator Studio flow and preserves state across steps", async ({
    page,
  }) => {
    await page.goto("/");

    await page
      .getByRole("link", { name: /Create Your Gift/i })
      .first()
      .click();
    await expect(page).toHaveURL(/\/create\/step-1/);

    // Step 1: Select template, theme, and recipient
    await page.getByRole("button", { name: /New Year Wish Jar/i }).click();
    await page.getByRole("button", { name: /Winter Velvet/i }).click();
    await page.getByLabel(/Recipient’s Name/i).fill("Elena");
    await page
      .getByRole("button", { name: /Continue to Personalize/i })
      .click();

    // Step 2: Personalize letter and add-on
    await expect(page).toHaveURL(/\/create\/step-2/);
    await page
      .getByLabel(/Personal Message/i)
      .fill("Wishing you a warm, luminous holiday filled with laughter.");
    await page
      .getByRole("button", { name: /Continue to Preview & Customize/i })
      .first()
      .click();

    // Step 3: Preview stages & continue
    await expect(page).toHaveURL(/\/create\/step-3/);
    await page.getByRole("button", { name: "3. Personal Message" }).click();
    await expect(
      page.getByText(
        "Wishing you a warm, luminous holiday filled with laughter.",
      ),
    ).toBeVisible();
    await page.getByRole("button", { name: /Continue to Share/i }).click();

    // Step 4: Verify honest persistence state & preserved recipient
    await expect(page).toHaveURL(/\/create\/step-4/);
    await expect(page.getByText(/For Elena/i).first()).toBeVisible();
    await expect(page.getByText(/Awaiting Phase 4 Persistence/i)).toBeVisible();
  });
});

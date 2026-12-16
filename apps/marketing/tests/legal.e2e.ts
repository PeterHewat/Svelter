import { expect, test } from "@playwright/test";

const PAGES = [
  { path: "security", heading: "Security" },
  { path: "privacy", heading: "Privacy Policy" },
  { path: "terms", heading: "Terms of Service" },
  { path: "imprint", heading: "Imprint" },
] as const;

test.describe("Legal pages", () => {
  for (const { path, heading } of PAGES) {
    test(`/en/legal/${path} renders with its footer link`, async ({ page }) => {
      await page.goto(`/en/legal/${path}`);
      await expect(
        page.getByRole("heading", { level: 1, name: heading }),
      ).toBeVisible();
      await expect(page.getByText(/Last updated/)).toBeVisible();
      await expect(
        page.locator(`footer a[href$="/en/legal/${path}"]`),
      ).toBeVisible();
    });
  }

  test("non-English pages say the text is English only", async ({ page }) => {
    await page.goto("/fr/legal/privacy");
    await expect(page.getByText(/anglais uniquement/)).toBeVisible();
  });
});

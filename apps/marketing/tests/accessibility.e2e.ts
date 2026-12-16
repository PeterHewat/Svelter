import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Reduced motion shows every scroll-reveal section at once, so axe sees final colors.
test.use({ contextOptions: { reducedMotion: "reduce" } });

const ROUTES = ["/en", "/en/docs", "/en/blog", "/en/legal/privacy"] as const;

for (const theme of ["light", "dark"] as const) {
  for (const route of ROUTES) {
    test(`${route} has no detected WCAG A/AA violations in ${theme} theme`, async ({
      page,
    }) => {
      // `?theme=` is the cross-app preference param; the app applies and strips it.
      await page.goto(`${route}?theme=${theme}`);
      if (theme === "dark")
        await expect(page.locator("html")).toHaveClass(/dark/);
      else await expect(page.locator("html")).not.toHaveClass(/dark/);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      const result = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      expect(
        result.violations.map((violation) => ({
          id: violation.id,
          nodes: violation.nodes.map((node) => ({
            target: node.target,
            summary: node.failureSummary,
          })),
        })),
      ).toEqual([]);
    });
  }
}

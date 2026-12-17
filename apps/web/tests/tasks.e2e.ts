import { expect, test } from "@playwright/test";
import { TasksPage } from "./pom/TasksPage";

test.describe("Tasks (Better Auth + Convex)", () => {
  test("create, toggle complete, delete as a signed-in user", async ({
    page,
  }) => {
    test.setTimeout(60_000);

    const tasks = new TasksPage(page);
    const title = `E2E task ${Date.now()}`;

    await page.goto("/tasks");
    await expect(
      page.getByRole("button", { name: "Account menu" }),
    ).toBeVisible({ timeout: 15_000 });
    await tasks.waitForReady();

    await tasks.createTask(title);
    const row = tasks.taskRow(title);
    await expect(row).toBeVisible();

    await tasks.toggleTask(title);
    await expect(row.locator("span.line-through")).toBeVisible();

    await tasks.deleteTask(title);
    await expect(row).toHaveCount(0);
  });
});

import { expect, test, type Page } from "@playwright/test";

/**
 * Adds a Chromium virtual authenticator that verifies the user, so passkey
 * ceremonies complete without a person.
 *
 * @param page - Page whose browser target gets the authenticator
 * @returns CDP session and the authenticator id
 */
async function addVirtualAuthenticator(page: Page) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("WebAuthn.enable");
  const { authenticatorId } = await cdp.send(
    "WebAuthn.addVirtualAuthenticator",
    {
      options: {
        protocol: "ctap2",
        transport: "internal",
        hasResidentKey: true,
        hasUserVerification: true,
        isUserVerified: true,
        automaticPresenceSimulation: true,
      },
    },
  );
  return { cdp, authenticatorId };
}

test.describe("Account page (Better Auth + Convex)", () => {
  test("add a passkey, sign in with it, see it in the history, remove it", async ({
    page,
    browser,
  }) => {
    test.setTimeout(90_000);

    await page.goto("/user");
    const passkeys = page.getByRole("region", { name: "Passkeys" });
    await expect(passkeys).toBeVisible({ timeout: 15_000 });
    const history = page.getByRole("region", { name: "Security history" });
    await expect(history.getByText("Signed in").first()).toBeVisible();

    // Start without passkeys, whatever an earlier run left behind.
    const rows = passkeys.getByRole("listitem");
    for (let left = await rows.count(); left > 0; left -= 1) {
      await rows.first().getByRole("button", { name: "Remove" }).click();
      await expect(rows).toHaveCount(left - 1);
    }

    // Add a passkey through a virtual authenticator.
    const first = await addVirtualAuthenticator(page);
    await passkeys.getByRole("button", { name: "Add a passkey" }).click();
    await expect(rows).toHaveCount(1);
    const { credentials } = await first.cdp.send("WebAuthn.getCredentials", {
      authenticatorId: first.authenticatorId,
    });
    expect(credentials).toHaveLength(1);

    // A fresh browser with only that passkey signs in without a password.
    // Playwright applies the project's saved sign-in to new contexts; clear it.
    const guest = await browser.newContext({
      storageState: { cookies: [], origins: [] },
    });
    const other = await guest.newPage();
    const second = await addVirtualAuthenticator(other);
    await second.cdp.send("WebAuthn.addCredential", {
      authenticatorId: second.authenticatorId,
      credential: credentials[0]!,
    });
    await other.goto("/?auth=login");
    await other.getByRole("button", { name: "Sign in with a passkey" }).click();
    await expect(other.getByLabel("Account menu", { exact: true })).toBeVisible(
      { timeout: 15_000 },
    );
    await other.goto("/user");
    await expect(
      other
        .getByRole("region", { name: "Security history" })
        .getByText("with a passkey")
        .first(),
    ).toBeVisible({ timeout: 15_000 });
    await guest.close();

    // Remove the passkey again so repeated runs start from the same state.
    await rows.first().getByRole("button", { name: "Remove" }).click();
    await expect(rows).toHaveCount(0);
  });
});

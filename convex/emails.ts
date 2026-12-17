import { isE2eProvisionerEmail } from "./lib/e2e_better_auth";
import { isLocalSiteUrl } from "./lib/trusted_origins";

/** Better Auth one-time-code purposes this app sends. */
export type OtpMailType = "sign-in" | "email-verification" | "forget-password";

/**
 * Product name for email copy, taken from the `EMAIL_FROM` display name.
 *
 * Keeps mail copy in sync with setup without importing `@repo/config` into Convex.
 *
 * @param from - Value of Convex env `EMAIL_FROM`
 * @returns Display name, or `null` for a bare address
 * @example parseEmailFromDisplayName("Acme <noreply@acme.com>") // "Acme"
 */
export function parseEmailFromDisplayName(from: string): string | null {
  const match = from.trim().match(/^\s*"?([^"<]*?)"?\s*<[^>]+>\s*$/);
  const name = match?.[1]?.trim();
  return name || null;
}

/**
 * Escapes text for an HTML email body.
 *
 * @param value - Untrusted or env-derived string
 * @returns HTML-safe text
 */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Builds the subject and bodies of a one-time-code email.
 *
 * @param from - `EMAIL_FROM` value (its display name brands the subject)
 * @param type - Better Auth OTP purpose
 * @param otp - One-time code
 * @returns Subject, plain-text body and HTML body
 */
export function buildOtpEmailContent(
  from: string,
  type: OtpMailType,
  otp: string,
): { subject: string; text: string; html: string } {
  const brand = parseEmailFromDisplayName(from);
  const suffix = brand ? ` ${brand}` : "";
  const subject =
    type === "forget-password"
      ? `Reset your${suffix} password`
      : type === "email-verification"
        ? `Verify your${suffix} email`
        : `Your${suffix} sign-in code`;
  const purpose =
    type === "forget-password"
      ? "reset your password"
      : type === "email-verification"
        ? "verify your email"
        : "sign in";
  const expiry =
    "It expires in a few minutes. If you did not request this, you can ignore this email.";

  return {
    subject,
    text: `Your code to ${purpose} is ${otp}. ${expiry}`,
    html: `<p>Your code to ${purpose} is <strong>${escapeHtml(otp)}</strong>.</p><p>${escapeHtml(expiry)}</p>`,
  };
}

/**
 * Whether an email to `recipient` should be skipped instead of sent.
 *
 * On the dev deployment (local `SITE_URL`), mail is skipped when Resend is not
 * configured and always for the Playwright `e2e.test@…` address, whose account
 * E2E setup verifies directly. Anywhere else, nothing is skipped.
 *
 * @param recipient - Destination address
 * @param resendConfigured - Whether `RESEND_API_KEY` and `EMAIL_FROM` are set
 */
export function shouldSkipEmail(
  recipient: string,
  resendConfigured: boolean,
): boolean {
  if (!isLocalSiteUrl()) {
    return false;
  }
  return !resendConfigured || isE2eProvisionerEmail(recipient);
}

/**
 * Sends a one-time code through the Resend HTTP API.
 *
 * Runs inside the Better Auth HTTP action, not a mutation, so the code never
 * appears as function arguments in deployment logs.
 *
 * @param email - Recipient
 * @param otp - One-time code
 * @param type - Better Auth OTP purpose
 * @throws Error when Resend is not configured outside local dev, or the send fails
 */
export async function sendOtpEmail(
  email: string,
  otp: string,
  type: OtpMailType,
): Promise<void> {
  const from = process.env.EMAIL_FROM?.trim() ?? "";
  const apiKey = process.env.RESEND_API_KEY?.trim() ?? "";
  if (shouldSkipEmail(email, Boolean(from && apiKey))) {
    return;
  }
  if (!from || !apiKey) {
    throw new Error(
      "Email is not configured: set RESEND_API_KEY and EMAIL_FROM in the Convex dashboard (or run bun run setup).",
    );
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [email],
      ...buildOtpEmailContent(from, type, otp),
    }),
  });
  if (!response.ok) {
    throw new Error(`Email send failed (${response.status})`);
  }
}

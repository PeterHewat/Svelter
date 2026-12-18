import { SITE_NAME } from "#lib/site.ts";

/**
 * Privacy policy, terms of service and imprint, in English only.
 *
 * **Template text, not legal advice.** It describes the data flows this
 * template ships with (Cloudflare Pages for the sites, Better Auth on Convex
 * for sign-in and the backend, Resend for sign-in emails) so a fork starts from something accurate. Bracketed
 * placeholders such as `[Operator full name]` must be filled in, every section
 * checked against what your product actually does, and the result reviewed
 * by counsel before launch. Then set {@link LEGAL_IS_TEMPLATE} to `false` and
 * update {@link LEGAL_LAST_UPDATED} with every change.
 */

/** Shows a "template text" notice on every legal page while true. */
export const LEGAL_IS_TEMPLATE = true;

/** A paragraph, or a bulleted list when given as an array. */
export type LegalBlock = string | readonly string[];

/** One headed section of a legal document. */
export type LegalSection = {
  heading: string;
  blocks: readonly LegalBlock[];
  /** Renders the subprocessor table after the blocks. */
  subprocessors?: true;
};

/** A full legal document page. */
export type LegalDocument = {
  /** ISO date (`YYYY-MM-DD`) shown as "Last updated". */
  lastUpdated: string;
  intro: string;
  sections: readonly LegalSection[];
};

/** Date of the last change to any legal text below. */
export const LEGAL_LAST_UPDATED = "2026-12-17";

/** Privacy policy (GDPR-oriented template). */
export const privacyPolicy: LegalDocument = {
  lastUpdated: LEGAL_LAST_UPDATED,
  intro: `This policy explains what personal data ${SITE_NAME} processes, why, who receives it and what rights you have.`,
  sections: [
    {
      heading: "1. Who is responsible",
      blocks: [
        `${SITE_NAME} is operated by [Operator full name], [Postal address] (“we”, “us”). We are the controller of the personal data described here. Contact: [Contact email].`,
      ],
    },
    {
      heading: "2. What we process and why",
      blocks: [
        "Visiting the websites. Our websites are served by Cloudflare. Cloudflare processes your IP address and request details (browser, requested page, time) to deliver the pages and protect them against attacks.",
        "Your preferences. Your language and light or dark theme are stored in your browser (local storage) so the sites remember them. They are not sent to us.",
        "Your account. When you sign up, we store your email address, your name, your password as a one-way hash (if you choose one), your profile picture if Google supplies it, the data needed to keep you signed in (sessions, including IP address and browser), any passkeys you add (a public key only; your fingerprint or face never leaves your device), and a security history of your last 50 sign-ins and sign-outs from the past 90 days (time, method, IP address and browser), which you can see on your account page. This data is kept in our backend, Convex.",
        "Sign-in emails. To verify your email address or reset your password, we send you a one-time code through our email provider, Resend, which processes your email address to deliver it.",
        "Using the app. What you create in the app is stored in our backend, Convex, together with your account id, so you can reach it from any device.",
        "[Describe any other data your product collects: analytics, payments, emails, support messages, AI providers, and so on.]",
      ],
    },
    {
      heading: "3. Legal bases",
      blocks: [
        [
          "Providing the service you signed up for: performance of a contract (Art. 6(1)(b) GDPR).",
          "Keeping the service secure and preventing abuse: our legitimate interests (Art. 6(1)(f) GDPR).",
          "Anything optional, such as marketing emails: your consent (Art. 6(1)(a) GDPR), which you can withdraw at any time.",
        ],
      ],
    },
    {
      heading: "4. Who receives your data",
      blocks: [
        "We use the service providers below to run the product. They process personal data only on our instructions.",
      ],
      subprocessors: true,
    },
    {
      heading: "5. International transfers",
      blocks: [
        "Some providers are based in, or have staff in, countries outside the European Economic Area. Where that is the case, transfers rely on an adequacy decision or on the European Commission’s standard contractual clauses. [Check each provider’s data processing agreement and region settings.]",
      ],
    },
    {
      heading: "6. How long we keep data",
      blocks: [
        "We keep your account and app data while your account exists. When you delete your account, we delete its data within [30] days, except where the law requires us to keep it longer. Server logs at our providers are kept for their standard retention periods.",
      ],
    },
    {
      heading: "7. Your rights",
      blocks: [
        `You can download a copy of the data ${SITE_NAME} stores for your account (profile and tasks) as a JSON file from your User page in the app.`,
        "You can ask for access to, correction or deletion of your personal data, restriction of or objection to its processing, and a copy in a portable format. Write to [Contact email]. You also have the right to complain to a data protection authority, in particular the one where you live.",
      ],
    },
    {
      heading: "8. Changes",
      blocks: [
        "We update this policy when the product or the law changes. The date at the top shows the latest version.",
      ],
    },
  ],
};

/** Terms of service (template). */
export const termsOfService: LegalDocument = {
  lastUpdated: LEGAL_LAST_UPDATED,
  intro: `These terms govern your use of ${SITE_NAME}. By creating an account or using the service, you accept them.`,
  sections: [
    {
      heading: "1. The service",
      blocks: [
        `${SITE_NAME} is provided by [Operator full name], [Postal address]. [Describe what the service does and which plans exist.]`,
      ],
    },
    {
      heading: "2. Your account",
      blocks: [
        "Keep your sign-in details safe and tell us at [Contact email] if you think someone else has used your account. You are responsible for what happens under your account.",
      ],
    },
    {
      heading: "3. Acceptable use",
      blocks: [
        "Do not use the service to break the law, infringe others’ rights, send spam, probe or overload our systems, or get around usage limits.",
      ],
    },
    {
      heading: "4. Your content",
      blocks: [
        "What you create remains yours. You give us the rights we need to store and process it in order to run the service for you.",
      ],
    },
    {
      heading: "5. Availability and changes",
      blocks: [
        "We work to keep the service available but do not guarantee it will be uninterrupted. We may change or discontinue features; we will give reasonable notice of material changes.",
      ],
    },
    {
      heading: "6. Liability",
      blocks: [
        "We are liable without limitation for damage caused intentionally or by gross negligence, for injury to life, body or health, and wherever the law does not allow liability to be limited. Otherwise, to the extent the law allows, our liability is limited to [amount] or the fees you paid in the 12 months before the claim, whichever is higher.",
      ],
    },
    {
      heading: "7. Ending your use",
      blocks: [
        "You can stop using the service and delete your account at any time. We may end your access with [30] days’ notice, or immediately for a serious breach of these terms.",
      ],
    },
    {
      heading: "8. Governing law",
      blocks: [
        "These terms are governed by the law of [country]. If you are a consumer, you keep the protection of the mandatory laws of the country where you live.",
      ],
    },
    {
      heading: "9. Contact",
      blocks: ["Questions about these terms: [Contact email]."],
    },
  ],
};

/** Imprint (legal notice) template. */
export const imprint: LegalDocument = {
  lastUpdated: LEGAL_LAST_UPDATED,
  intro: `Information about the operator of this website and of ${SITE_NAME}.`,
  sections: [
    {
      heading: "Operator",
      blocks: [
        ["[Operator full name or company]", "[Postal address]", "[Country]"],
      ],
    },
    {
      heading: "Contact",
      blocks: [["Email: [Contact email]", "Phone: [Phone number]"]],
    },
    {
      heading: "Registration and tax",
      blocks: [["[Company register and number]", "[VAT number]"]],
    },
    {
      heading: "Hosting",
      blocks: [
        [
          "Websites: Cloudflare, Inc., 101 Townsend St, San Francisco, CA 94107, USA",
          "Backend and database: Convex, Inc., San Francisco, CA, USA",
        ],
      ],
    },
    {
      heading: "Disclaimer",
      blocks: [
        "We write the content of this website with care but cannot guarantee that it is complete or current. Links to other websites are provided for convenience; we are not responsible for their content.",
      ],
    },
  ],
};

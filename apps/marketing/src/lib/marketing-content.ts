/** Homepage section keys — used for `{#each}` identity in homepage-sections.ts. */
export type MarketingSectionKey =
  | "howItWorks"
  | "featureRows"
  | "metrics"
  | "pricing"
  | "about"
  | "testimonial"
  | "faq"
  | "ctaBand";

export type HowItWorksStep = {
  title: string;
  body: string;
};

export type FeatureRowContent = {
  slug: string;
  title: string;
  body: string;
  /** Placeholder screenshot label — replace image in v1. */
  imageLabel: string;
  bullets?: string[];
};

export type MetricItem = {
  value: string;
  label: string;
};

export type PricingTier = {
  id: "free" | "pro" | "business";
  name: string;
  description: string;
  /** Example limits — replace in v1. */
  limits: string[];
  /** Free tier — visually dominant on cards. */
  highlighted?: boolean;
  /** Pro tier — “Most popular” badge. */
  popular?: boolean;
  monthlyPrice: string;
  monthlyPeriod: string;
  /** Shown when annual billing is selected — replace in v1. */
  annualPrice: string;
  annualPeriod: string;
  annualNote: string;
};

export type ComparisonCell = "included" | "excluded" | string;

export type ComparisonRow = {
  feature: string;
  free: ComparisonCell;
  pro: ComparisonCell;
  business: ComparisonCell;
};

export type EnterprisePlan = {
  name: string;
  description: string;
};

export type TestimonialItem = {
  /** Placeholder quote — replace in v1. */
  quote: string;
  name: string;
  role: string;
};

export type CustomerLogo = {
  name: string;
  /** Logo image path from site root — omit for dashed placeholder. */
  imageSrc?: string;
};

export type AboutTeamMember = {
  id: string;
  name: string;
  title: string;
  /** Short bio — replace in v1. */
  bio: string;
  /** Headshot path from site root (e.g. `/team/jane.jpg`) — omit for initials placeholder. */
  imageSrc?: string;
};

export type FaqItem = {
  question: string;
  answer: string;
};

export type SubprocessorRow = {
  name: string;
  purpose: string;
  location: string;
};

export type LegalSecurityContent = {
  /** Intro paragraph — replace in v1. */
  intro: string;
  subprocessors: SubprocessorRow[];
};

/**
 * Homepage sections that ship with placeholder material (made-up quotes,
 * logos and team). Set a flag to `false` to hide a section together with its
 * header and footer links until real content replaces it; the content stays
 * in this file.
 */
export const marketingShowcase = {
  /** Quotes and, under them, the customer logo strip (`customerLogos.enabled`). */
  testimonials: true,
  /** About intro and team cards (`#about`). */
  about: true,
} as const satisfies Record<string, boolean>;

/** Homepage section keys and anchor ids that {@link marketingShowcase} can hide. */
const SHOWCASE_SECTION_IDS: Record<string, keyof typeof marketingShowcase> = {
  about: "about",
  testimonial: "testimonials",
  testimonials: "testimonials",
};

/**
 * Whether a homepage section (by key or anchor id) is shown.
 *
 * @param id - Section key (`testimonial`) or anchor id (`testimonials`, `about`)
 * @returns False for a showcase section that is switched off
 * @example
 * isMarketingSectionVisible("pricing"); // true — not a showcase section
 */
export function isMarketingSectionVisible(id: string): boolean {
  const flag = SHOWCASE_SECTION_IDS[id];
  return flag === undefined || marketingShowcase[flag];
}

/** Template marketing body copy — replace in v1. Labels live in i18n (`mt()`). */
export const marketingContent = {
  customerLogos: {
    /** Set `enabled: false` to hide the logo strip under testimonials. */
    enabled: true,
    /** Placeholder logos — replace with `imageSrc` assets in v1. */
    logos: [
      { name: "Acme Corp" },
      { name: "Northwind" },
      { name: "Globex" },
      { name: "Initech" },
      { name: "Umbrella Co" },
      { name: "Stark Industries" },
      { name: "Wayne Enterprises" },
      { name: "Oscorp" },
    ] satisfies CustomerLogo[],
  },
  howItWorks: {
    steps: [
      {
        title: "Create your free account",
        body: "Sign up in seconds — no credit card, no sales call. Start building immediately.",
      },
      {
        title: "Connect your stack",
        body: "Wire Better Auth, the Convex backend, and your product routes using the included template.",
      },
      {
        title: "Ship to production",
        body: "Deploy the product SPA and static marketing site to any CDN with the included CI pipeline.",
      },
    ] satisfies HowItWorksStep[],
  },
  featureRows: [
    {
      slug: "one-framework-two-surfaces",
      title: "One framework, two surfaces",
      body: "SvelteKit powers your product SPA and prerendered marketing site from a shared monorepo — one design system, one deploy story.",
      imageLabel: "Product and marketing apps",
    },
    {
      slug: "auth-and-data",
      title: "Auth and realtime data",
      body: "The template wires Better Auth and Convex so your product app gets authentication and realtime data without a custom API layer or a separate auth vendor. Marketing pages stay static — only the product SPA talks to Convex.",
      imageLabel: "Auth and tasks demo",
      bullets: [
        "Email and password, emailed codes, and Google sign-in, stored in Convex",
        "Convex queries and mutations with end-to-end types",
        "Marketing site remains prerendered with no backend runtime",
      ],
    },
  ] satisfies FeatureRowContent[],
  metrics: [
    { value: "10 min", label: "to first deploy" },
    { value: "2 apps", label: "product + marketing" },
    { value: "$0", label: "to start building" },
  ] satisfies MetricItem[],
  pricingTiers: [
    {
      id: "free",
      name: "Free",
      description: "For side projects and evaluation.",
      limits: ["Up to 3 team members", "1,000 records", "Community support"],
      monthlyPrice: "$0",
      monthlyPeriod: "forever",
      annualPrice: "$0",
      annualPeriod: "forever",
      annualNote: "",
    },
    {
      id: "pro",
      name: "Pro",
      description: "For growing teams shipping weekly.",
      limits: ["Unlimited members", "50,000 records", "Email support"],
      popular: true,
      monthlyPrice: "$29",
      monthlyPeriod: "per seat / month",
      annualPrice: "$24",
      annualPeriod: "per seat / month",
      annualNote: "$288 billed annually per seat",
    },
    {
      id: "business",
      name: "Business",
      description: "For teams that need controls and SLAs.",
      limits: ["SSO + audit logs", "Unlimited records", "Priority support"],
      monthlyPrice: "$79",
      monthlyPeriod: "per seat / month",
      annualPrice: "$66",
      annualPeriod: "per seat / month",
      annualNote: "$792 billed annually per seat",
    },
  ] satisfies PricingTier[],
  pricingPage: {
    /** Section intro — replace in v1. */
    intro:
      "Open the app to try the product. Upgrade or sign up in-app when you're ready. Example limits below — replace with your real plans in v1.",
    comparisonRows: [
      {
        feature: "Team members",
        free: "3",
        pro: "Unlimited",
        business: "Unlimited",
      },
      {
        feature: "Records",
        free: "1,000",
        pro: "50,000",
        business: "Unlimited",
      },
      {
        feature: "Email support",
        free: "excluded",
        pro: "included",
        business: "included",
      },
      {
        feature: "SSO",
        free: "excluded",
        pro: "excluded",
        business: "included",
      },
      {
        feature: "Audit logs",
        free: "excluded",
        pro: "excluded",
        business: "included",
      },
      {
        feature: "Priority support",
        free: "excluded",
        pro: "excluded",
        business: "included",
      },
    ] satisfies ComparisonRow[],
    enterprise: {
      name: "Enterprise",
      description:
        "Custom limits, dedicated support, and security reviews for larger organizations.",
    } satisfies EnterprisePlan,
  },
  testimonials: [
    {
      quote:
        "We cloned the template on Monday and had auth, tasks, and a marketing site live by Wednesday. The self-serve defaults saved us weeks.",
      name: "Alex Chen",
      role: "Founder, Example Startup",
    },
    {
      quote:
        "The split between marketing and product apps just clicked. Our landing pages ship as static HTML while the dashboard stays a fast SPA.",
      name: "Jordan Lee",
      role: "CTO, Northwind Labs",
    },
    {
      quote:
        "Pricing, docs, and i18n were already wired. We spent our first sprint on the actual product instead of boilerplate.",
      name: "Samira Okonkwo",
      role: "Head of Product, Brightline",
    },
  ] satisfies TestimonialItem[],
  faq: [
    {
      question: "Is the free plan really free?",
      answer:
        "Yes. The template ships with a prominent free tier and example limits. Replace the placeholder numbers with your real plan limits in v1.",
    },
    {
      question: "Do I need a credit card to start?",
      answer:
        "No. Marketing links open the product app. Sign-up, billing, and upgrades happen in-app when users choose.",
    },
    {
      question: "Can I use my own domain?",
      answer:
        "Yes. The monorepo includes Cloudflare Pages configuration for separate product and marketing hostnames.",
    },
    {
      question: "What happens when I outgrow the free tier?",
      answer:
        "Upgrade paths are built into the homepage pricing section. Wire your billing provider in v1 when you are ready.",
    },
    {
      question: "Can I stay on the free plan?",
      answer:
        "Yes. The free tier is designed to be genuinely usable for evaluation and small projects. Replace example limits with your real entitlements in v1.",
    },
    {
      question: "How does annual billing work?",
      answer:
        "Annual pricing shows the effective monthly rate when billed yearly. Wire your payment provider and actual discounts in v1.",
    },
    {
      question: "What counts toward record limits?",
      answer:
        "Template copy only — define your own metering rules (rows, events, seats, etc.) when you adopt the template.",
    },
    {
      question: "Is there a sales-led Enterprise option?",
      answer:
        "The Enterprise row is a stub for custom contracts. Replace with your sales process in v1.",
    },
  ] satisfies FaqItem[],
  about: {
    /** Section intro — replace in v1. */
    intro:
      "Tell your company story, team, and mission here. Replace this placeholder before launch.",
    team: [
      {
        id: "peter-hewat",
        name: "Peter Hewat",
        title: "Founder & CEO",
        bio: "Coding since age six, with 25+ years of professional development experience. Has shipped multiple high-stakes projects from concept to production.",
      },
      {
        id: "nexus",
        name: "Nexus Build",
        title: "Engineering AI Agent",
        bio: "Implements SvelteKit surfaces, Convex functions, and shared packages from the same codebase. Owns the day-to-day feature work that turns specs into a working product.",
      },
      {
        id: "lens",
        name: "Lens Flare",
        title: "Research AI Agent",
        bio: "Evaluates libraries, Convex patterns, and SvelteKit APIs before Nexus builds. Runs spikes and documents trade-offs so architectural choices are deliberate, not accidental.",
      },
      {
        id: "beacon",
        name: "Beacon Growth",
        title: "Marketing AI Agent",
        bio: "Drafts homepage copy, docs, blog posts, and locale strings across ten languages. Shapes positioning and self-serve narrative while the product stack stays the proof point.",
      },
      {
        id: "sentinel",
        name: "Sentinel Guard",
        title: "QA AI Agent",
        bio: "Runs Playwright flows, ESLint, and the verify gate before anything merges. Catches regressions in product routes, marketing prerender links, and i18n key parity across locales.",
      },
      {
        id: "forge",
        name: "Forge Ops",
        title: "DevOps AI Agent",
        bio: "Keeps CI green across the monorepo, from GitHub Actions through Cloudflare Pages and wrangler deploys. Automates infrastructure work so shipping stays fast and repeatable.",
      },
    ] satisfies AboutTeamMember[],
  },
  legal: {
    security: {
      intro:
        "Security and compliance copy for your buyers. Replace the subprocessors table and policies before launch.",
      subprocessors: [
        {
          name: "Resend",
          purpose: "Sign-in and password-reset emails",
          location: "United States",
        },
        {
          name: "Convex",
          purpose: "Database and backend",
          location: "Europe",
        },
        {
          name: "Cloudflare",
          purpose: "CDN and hosting",
          location: "Global",
        },
      ] satisfies SubprocessorRow[],
    } satisfies LegalSecurityContent,
  },
};

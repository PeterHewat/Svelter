import type { Component } from "svelte";

import About from "#lib/components/about.svelte";
import CtaBand from "#lib/components/cta-band.svelte";
import Faq from "#lib/components/faq.svelte";
import FeatureRows from "#lib/components/feature-rows.svelte";
import HowItWorks from "#lib/components/how-it-works.svelte";
import MetricsStrip from "#lib/components/metrics-strip.svelte";
import PricingTable from "#lib/components/pricing-table.svelte";
import Testimonial from "#lib/components/testimonial.svelte";
import {
  isMarketingSectionVisible,
  type MarketingSectionKey,
} from "#lib/marketing-content.ts";

type HomepageSection = {
  key: MarketingSectionKey;
  component: Component<Record<string, unknown>>;
  props?: Record<string, unknown>;
};

/** Every homepage band in render order, including hidden showcase sections. */
const allHomepageSections: readonly HomepageSection[] = [
  { key: "featureRows", component: FeatureRows },
  { key: "howItWorks", component: HowItWorks },
  { key: "metrics", component: MetricsStrip },
  { key: "pricing", component: PricingTable },
  { key: "faq", component: Faq, props: { jsonLd: true } },
  { key: "about", component: About },
  { key: "testimonial", component: Testimonial },
  { key: "ctaBand", component: CtaBand },
];

/**
 * Homepage bands in render order — drives the static homepage layout.
 * Showcase sections switched off in `marketingShowcase` are left out.
 */
export const homepageSections: readonly HomepageSection[] =
  allHomepageSections.filter((section) =>
    isMarketingSectionVisible(section.key),
  );

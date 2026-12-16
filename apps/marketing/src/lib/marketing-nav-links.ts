import type { Locale, MarketingTranslationKey } from "#lib/i18n.ts";
import {
  localizedAnchor,
  localizedLegalPath,
  localizedPath,
  type LegalPage,
} from "#lib/locale-path.ts";
import { isMarketingSectionVisible } from "#lib/marketing-content.ts";

export type MarketingLinkDef = {
  href: (lang: Locale) => string;
  labelKey: MarketingTranslationKey;
  external?: boolean;
  /** Homepage section id for scroll-spy highlighting (anchor links). */
  sectionId?: string;
  /** Path segment after locale for page-level highlighting (e.g. `docs`). */
  pathSegment?: string;
};

const anchor = (
  fragment: string,
  labelKey: MarketingTranslationKey,
): MarketingLinkDef =>
  ({
    href: (lang: Locale) => localizedAnchor(lang, fragment),
    labelKey,
    sectionId: fragment.replace(/^#/, ""),
  }) as const;

const path = (
  segment: string,
  labelKey: MarketingTranslationKey,
): MarketingLinkDef =>
  ({
    href: (lang: Locale) => localizedPath(lang, segment),
    labelKey,
    pathSegment: segment,
  }) as const;

const legalPage = (
  page: LegalPage,
  labelKey: MarketingTranslationKey,
): MarketingLinkDef =>
  ({
    href: (lang: Locale) => localizedLegalPath(lang, page),
    labelKey,
  }) as const;

/** Drops links to homepage sections that are switched off. */
function visibleLinks<T extends MarketingLinkDef>(links: readonly T[]): T[] {
  return links.filter(
    (link) => !link.sectionId || isMarketingSectionVisible(link.sectionId),
  );
}

/** Homepage product anchors — footer Product column. */
export const productNavLinks = visibleLinks([
  anchor("features", "nav.features"),
  anchor("pricing", "nav.pricing"),
  anchor("faq", "nav.faq"),
] as const satisfies readonly MarketingLinkDef[]);

/** Primary header nav. */
export const headerNavLinks = visibleLinks([
  anchor("features", "nav.features"),
  anchor("pricing", "nav.pricing"),
  anchor("faq", "nav.faq"),
  anchor("about", "nav.about"),
  path("docs", "nav.docs"),
  path("blog", "nav.blog"),
] as const satisfies readonly MarketingLinkDef[]);

/** Footer "Company" column (empty, and so hidden, while both sections are off). */
export const footerCompanyLinks = visibleLinks([
  anchor("about", "footer.about"),
  anchor("testimonials", "footer.testimonials"),
] as const satisfies readonly MarketingLinkDef[]);

export const footerResourceLinks = [
  path("docs", "nav.docs"),
  path("blog", "nav.blog"),
] as const satisfies readonly MarketingLinkDef[];

/** Footer legal links (security, privacy, terms, imprint). */
export const footerLegalLinks = [
  legalPage("security", "footer.security"),
  legalPage("privacy", "footer.privacy"),
  legalPage("terms", "footer.terms"),
  legalPage("imprint", "footer.imprint"),
] as const satisfies readonly MarketingLinkDef[];

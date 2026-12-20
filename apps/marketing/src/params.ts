import { type Locale, SUPPORTED_LOCALES } from "@repo/utils/i18n";
import { defineParams } from "@sveltejs/kit/params";

/** Locale matcher for `[lang=locale]` routes, with inferred locale types. */
export const params = defineParams({
  locale: (param: string): Locale | undefined =>
    Object.hasOwn(SUPPORTED_LOCALES, param) ? (param as Locale) : undefined,
});

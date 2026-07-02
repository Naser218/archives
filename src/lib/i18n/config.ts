export const LOCALE_COOKIE = "nexus_locale";
export type Locale = "en" | "ar";
export const LOCALES: Locale[] = ["en", "ar"];
export const DEFAULT_LOCALE: Locale = "en";

export function isRtl(locale: Locale) {
  return locale === "ar";
}

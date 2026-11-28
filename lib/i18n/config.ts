import type { Locale } from "./types"

export const LOCALES: Locale[] = ["ar", "en"]
export const DEFAULT_LOCALE: Locale = "ar"
export const LOCALE_COOKIE_NAME = "NEXT_LOCALE"

export function isValidLocale(locale: string | undefined | null): locale is Locale {
  return locale === "ar" || locale === "en"
}

export function getDirection(locale: Locale): "rtl" | "ltr" {
  return locale === "ar" ? "rtl" : "ltr"
}

import { cookies } from "next/headers"
import { DEFAULT_LOCALE, LOCALE_COOKIE_NAME, isValidLocale, getDirection } from "./config"
import type { Locale, TranslationDictionary } from "./types"
import { ar } from "./dictionaries/ar"
import { en } from "./dictionaries/en"

const dictionaries: Record<Locale, TranslationDictionary> = {
  ar,
  en,
}

export async function getLocale(): Promise<Locale> {
  const cookieStore = await cookies()
  const rawLocale = cookieStore.get(LOCALE_COOKIE_NAME)?.value
  if (isValidLocale(rawLocale)) {
    return rawLocale
  }
  return DEFAULT_LOCALE
}

export function getDictionary(locale: Locale): TranslationDictionary {
  return dictionaries[locale] || dictionaries[DEFAULT_LOCALE]
}

export function createTranslator(dict: TranslationDictionary) {
  return function t(path: string, fallback?: string): string {
    const parts = path.split(".")
    let current: unknown = dict
    for (const part of parts) {
      if (current && typeof current === "object" && part in current) {
        current = (current as Record<string, unknown>)[part]
      } else {
        return fallback ?? path
      }
    }
    return typeof current === "string" ? current : (fallback ?? path)
  }
}

export async function getTranslations() {
  const locale = await getLocale()
  const dict = getDictionary(locale)
  const dir = getDirection(locale)
  const t = createTranslator(dict)

  return {
    locale,
    dir,
    dict,
    t,
  }
}

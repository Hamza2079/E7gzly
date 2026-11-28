"use client"

import React, { createContext, useContext, useState, useTransition, useCallback, useMemo, useEffect } from "react"
import { useRouter } from "next/navigation"
import type { Locale, TranslationDictionary } from "./types"
import { DEFAULT_LOCALE, LOCALE_COOKIE_NAME, getDirection } from "./config"
import { ar } from "./dictionaries/ar"
import { en } from "./dictionaries/en"

const dictionaries: Record<Locale, TranslationDictionary> = {
  ar,
  en,
}

interface LanguageContextType {
  locale: Locale
  dir: "rtl" | "ltr"
  dict: TranslationDictionary
  t: (path: string, fallback?: string) => string
  setLocale: (newLocale: Locale) => void
  isChangingLocale: boolean
}

const LanguageContext = createContext<LanguageContextType | null>(null)

export function LanguageProvider({
  children,
  initialLocale = DEFAULT_LOCALE,
}: {
  children: React.ReactNode
  initialLocale?: Locale
}) {
  const router = useRouter()
  const [locale, setLocaleState] = useState<Locale>(initialLocale)
  const [isChangingLocale, startTransition] = useTransition()

  // Sync locale and document direction only after Server Components finish refreshing with the new initialLocale
  useEffect(() => {
    setLocaleState(initialLocale)
    document.documentElement.lang = initialLocale
    document.documentElement.dir = getDirection(initialLocale)
  }, [initialLocale])

  const setLocale = useCallback(
    (newLocale: Locale) => {
      if (newLocale === locale) return

      // 1. Set cookie for persistence (1 year)
      document.cookie = `${LOCALE_COOKIE_NAME}=${newLocale}; path=/; max-age=31536000; SameSite=Lax`

      // 2. Refresh Server Components first; locale & dir will sync via useEffect once translated content arrives
      startTransition(() => {
        router.refresh()
      })
    },
    [locale, router]
  )

  const dict = useMemo(() => dictionaries[locale] || dictionaries[DEFAULT_LOCALE], [locale])
  const dir = useMemo(() => getDirection(locale), [locale])

  const t = useCallback(
    (path: string, fallback?: string): string => {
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
    },
    [dict]
  )

  const value = useMemo(
    () => ({
      locale,
      dir,
      dict,
      t,
      setLocale,
      isChangingLocale,
    }),
    [locale, dir, dict, t, setLocale, isChangingLocale]
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useTranslation() {
  const context = useContext(LanguageContext)
  if (!context) {
    // Graceful fallback for components rendered outside provider
    const fallbackDict = dictionaries[DEFAULT_LOCALE]
    return {
      locale: DEFAULT_LOCALE,
      dir: getDirection(DEFAULT_LOCALE),
      dict: fallbackDict,
      t: (path: string, fallback?: string) => fallback ?? path,
      setLocale: () => {},
      isChangingLocale: false,
    }
  }
  return context
}

export function useLocale() {
  const { locale, dir, setLocale, isChangingLocale } = useTranslation()
  return { locale, dir, setLocale, isChangingLocale }
}

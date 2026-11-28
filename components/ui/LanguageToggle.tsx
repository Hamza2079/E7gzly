"use client"

import React from "react"
import { Globe } from "lucide-react"
import { useTranslation } from "@/lib/i18n/client"
import { cn } from "@/lib/utils"

interface LanguageToggleProps {
  className?: string
  variant?: "pill" | "compact" | "button"
}

export default function LanguageToggle({ className, variant = "pill" }: LanguageToggleProps) {
  const { locale, setLocale, isChangingLocale } = useTranslation()

  const toggleLanguage = () => {
    const nextLocale = locale === "ar" ? "en" : "ar"
    setLocale(nextLocale)
  }

  if (variant === "compact") {
    return (
      <button
        onClick={toggleLanguage}
        disabled={isChangingLocale}
        aria-label={locale === "ar" ? "Switch to English" : "التبديل إلى العربية"}
        title={locale === "ar" ? "Switch to English" : "التبديل إلى العربية"}
        className={cn(
          "relative flex items-center justify-center h-9 w-9 rounded-xl border border-gray-200 bg-white/80 hover:bg-gray-100 text-gray-700 hover:text-blue-600 transition-all shadow-sm active:scale-95 disabled:opacity-50",
          className
        )}
      >
        <span className="text-xs font-black uppercase tracking-wider">
          {locale === "ar" ? "EN" : "ع"}
        </span>
      </button>
    )
  }

  return (
    <button
      onClick={toggleLanguage}
      disabled={isChangingLocale}
      aria-label={locale === "ar" ? "Switch to English" : "التبديل إلى العربية"}
      className={cn(
        "group relative inline-flex items-center gap-2 rounded-xl border border-gray-200/80 bg-white/90 px-3 py-1.5 text-xs font-bold text-gray-700 shadow-sm transition-all duration-200 hover:border-blue-200 hover:bg-blue-50/50 hover:text-blue-600 active:scale-95 disabled:opacity-50",
        className
      )}
    >
      <Globe className={cn("h-3.5 w-3.5 text-gray-400 group-hover:text-blue-600 transition-colors", isChangingLocale && "animate-spin")} />
      <span className="tracking-tight">
        {locale === "ar" ? "English" : "العربية"}
      </span>
    </button>
  )
}

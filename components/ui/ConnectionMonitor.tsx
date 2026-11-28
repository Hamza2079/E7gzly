"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { WifiOff } from "lucide-react"
import ErrorModal from "@/components/ui/ErrorModal"
import { useTranslation } from "@/lib/i18n/client"

export default function ConnectionMonitor() {
  const [isOffline, setIsOffline] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const router = useRouter()
  const { locale } = useTranslation()
  const isAr = locale === "ar"

  useEffect(() => {
    // Check initial browser online state
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setIsOffline(true)
    }

    const handleOffline = () => {
      setIsOffline(true)
      setDismissed(false)
    }

    const handleOnline = () => {
      setIsOffline(false)
      setDismissed(false)
      router.refresh()
    }

    window.addEventListener("offline", handleOffline)
    window.addEventListener("online", handleOnline)

    return () => {
      window.removeEventListener("offline", handleOffline)
      window.removeEventListener("online", handleOnline)
    }
  }, [router])

  const handleRetry = () => {
    if (typeof navigator !== "undefined" && navigator.onLine) {
      setIsOffline(false)
      setDismissed(false)
      router.refresh()
    }
  }

  return (
    <ErrorModal
      open={isOffline && !dismissed}
      onOpenChange={(open) => {
        if (!open) setDismissed(true)
      }}
      icon={<WifiOff className="h-6 w-6" />}
      title={isAr ? "انقطع الاتصال بالإنترنت" : "Connection Lost"}
      message={
        isAr
          ? "يبدو أنك غير متصل بالإنترنت حالياً. سيتم الحفاظ على جلستك، ويمكنك المحاولة مرة أخرى عند عودة الاتصال."
          : "You appear to be offline right now. Your session is preserved—please check your connection and try again."
      }
      actionLabel={isAr ? "إعادة المحاولة" : "Retry"}
      onAction={handleRetry}
    />
  )
}

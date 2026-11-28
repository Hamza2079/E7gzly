import { Loader2 } from "lucide-react"
import { getTranslations } from "@/lib/i18n/server"

export default async function Loading() {
  const { dict, locale } = await getTranslations()
  const isAr = locale === "ar"

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center p-8">
      <div className="relative flex items-center justify-center">
        <div className="absolute inset-0 h-16 w-16 animate-ping rounded-full bg-blue-100/50"></div>
        <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-xl shadow-blue-900/5 ring-1 ring-gray-100">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        </div>
      </div>
      <h2 className="mt-6 text-lg font-bold text-gray-900">{dict.common.loading}</h2>
      <p className="mt-2 text-sm text-gray-500">
        {isAr ? "يرجى الانتظار لحظات" : "Please wait a moment"}
      </p>
    </div>
  )
}

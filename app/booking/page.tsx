import type { Metadata } from "next"
import Navbar from "@/components/layout/Navbar"
import Footer from "@/components/layout/Footer"
import { getTranslations } from "@/lib/i18n/server"

export async function generateMetadata(): Promise<Metadata> {
  const { dict, locale } = await getTranslations()
  return {
    title: locale === "ar" ? "حجز موعد" : "Book Appointment",
    description: locale === "ar" ? "اختر التاريخ والوقت لحجز موعدك." : "Select a date and time to book your appointment.",
    keywords: [dict.common.appName],
  }
}

export default async function BookingPage() {
  const { locale, dir } = await getTranslations()
  const isAr = locale === "ar"

  return (
    <>
      <Navbar />
      <main className="mx-auto min-h-screen max-w-4xl px-4 py-8 sm:px-6 lg:px-8" dir={dir}>
        <h1 className="text-3xl font-bold text-gray-900">
          {isAr ? "حجز موعد" : "Book an Appointment"}
        </h1>
        <p className="mt-2 text-gray-500">
          {isAr ? "اختر التاريخ والفترة الزمنية لإكمال الحجز." : "Select a date and time slot to complete your booking."}
        </p>

        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <div>
            <h2 className="mb-4 text-lg font-semibold text-gray-900">
              {isAr ? "اختر التاريخ" : "Select Date"}
            </h2>
            <div className="flex h-80 items-center justify-center rounded-xl border bg-gray-50 text-sm text-gray-400">
              {isAr ? "التقويم" : "Booking Calendar"}
            </div>
          </div>

          <div>
            <h2 className="mb-4 text-lg font-semibold text-gray-900">
              {isAr ? "الأوقات المتاحة" : "Available Times"}
            </h2>
            <div className="flex h-80 items-center justify-center rounded-xl border bg-gray-50 text-sm text-gray-400">
              {isAr ? "قائمة الأوقات المتاحة" : "Available Time Slots"}
            </div>
          </div>
        </div>

        <div className="mt-8">
          <label htmlFor="visit-reason" className="block text-sm font-medium text-gray-700">
            {isAr ? "سبب الزيارة (اختياري)" : "Reason for visit (optional)"}
          </label>
          <textarea
            id="visit-reason"
            rows={3}
            placeholder={isAr ? "صف الأعراض أو سبب الزيارة باختصار..." : "Briefly describe your symptoms or reason..."}
            className="mt-2 w-full rounded-lg border px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <div className="mt-8 flex justify-end">
          <button className="rounded-lg bg-blue-600 px-8 py-3 font-semibold text-white transition-colors hover:bg-blue-700">
            {isAr ? "تأكيد الحجز" : "Confirm Booking"}
          </button>
        </div>
      </main>
      <Footer />
    </>
  )
}

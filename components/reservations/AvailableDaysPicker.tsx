"use client"

import { useState, useTransition } from "react"
import { createReservation } from "@/actions/reservations"
import type { DayAvailability } from "@/types"
import { CalendarDays, ChevronLeft, ChevronRight, Users, Clock, CheckCircle, XCircle, Loader2 } from "lucide-react"
import { useTranslation } from "@/lib/i18n/client"

interface AvailableDaysPickerProps {
  providerId: string
  availableDays: DayAvailability[]
}

const DAY_NAMES_AR: Record<number, string> = {
  0: "الأحد", 1: "الاثنين", 2: "الثلاثاء", 3: "الأربعاء",
  4: "الخميس", 5: "الجمعة", 6: "السبت",
}

const DAY_NAMES_EN: Record<number, string> = {
  0: "Sunday", 1: "Monday", 2: "Tuesday", 3: "Wednesday",
  4: "Thursday", 5: "Friday", 6: "Saturday",
}

const MONTH_NAMES_AR = [
  "يناير","فبراير","مارس","أبريل","مايو","يونيو",
  "يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر",
]

const MONTH_NAMES_EN = [
  "Jan","Feb","Mar","Apr","May","Jun",
  "Jul","Aug","Sep","Oct","Nov","Dec",
]

function CrowdBar({ level, isAr }: { level: DayAvailability["crowdLevel"]; isAr: boolean }) {
  const config = {
    low:      { color: "bg-emerald-400", width: "25%",  label: isAr ? "هادئ" : "Quiet" },
    moderate: { color: "bg-yellow-400",  width: "55%",  label: isAr ? "متوسط" : "Moderate" },
    high:     { color: "bg-orange-400",  width: "80%",  label: isAr ? "مزدحم" : "Busy" },
    full:     { color: "bg-red-400",     width: "100%", label: isAr ? "ممتلئ" : "Full" },
  }
  const c = config[level]
  return (
    <div className="flex items-center gap-2 mt-1.5">
      <div className="flex-1 h-1 bg-gray-100 rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all ${c.color}`} style={{ width: c.width }} />
      </div>
      <span className="text-[10px] font-bold text-gray-400 shrink-0">{c.label}</span>
    </div>
  )
}

function formatDate(dateStr: string, isAr: boolean) {
  const d = new Date(dateStr + "T12:00:00")
  const months = isAr ? MONTH_NAMES_AR : MONTH_NAMES_EN
  return `${d.getDate()} ${months[d.getMonth()]}`
}

export default function AvailableDaysPicker({ providerId, availableDays }: AvailableDaysPickerProps) {
  const [selectedDay, setSelectedDay] = useState<DayAvailability | null>(null)
  const [visitReason, setVisitReason] = useState("")
  const [showConfirm, setShowConfirm] = useState(false)
  const [result, setResult] = useState<{ success?: boolean; error?: string; reservationNumber?: number } | null>(null)
  const [isPending, startTransition] = useTransition()
  const [page, setPage] = useState(0)
  const { dict, locale, dir } = useTranslation()
  const isAr = locale === "ar"
  const dayNames = isAr ? DAY_NAMES_AR : DAY_NAMES_EN

  const PAGE_SIZE = 5
  const totalPages = Math.ceil(availableDays.length / PAGE_SIZE)
  const pageDays = availableDays.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)

  const handleSelect = (day: DayAvailability) => {
    if (day.isFull || day.myReservation) return
    setSelectedDay(day)
    setResult(null)
    setShowConfirm(true)
  }

  const handleConfirm = () => {
    if (!selectedDay) return
    startTransition(async () => {
      const res = await createReservation(providerId, selectedDay.date, visitReason || undefined)
      setResult(res)
      if (!res.error) {
        setShowConfirm(false)
        setSelectedDay(null)
        setVisitReason("")
      }
    })
  }

  if (availableDays.length === 0) {
    return (
      <div className="rounded-2xl border border-gray-100 bg-gray-50 p-8 text-center">
        <CalendarDays className="h-10 w-10 text-gray-300 mx-auto mb-3" />
        <p className="text-sm font-semibold text-gray-500">
          {isAr ? "لا توجد أيام متاحة للحجز حالياً" : "No available days for booking right now"}
        </p>
      </div>
    )
  }

  return (
    <div dir={dir}>
      {result?.success && (
        <div className="mb-4 rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex items-center gap-3">
          <CheckCircle className="h-5 w-5 text-emerald-600 shrink-0" />
          <div>
            <p className="text-sm font-bold text-emerald-800">
              {isAr ? "تم تأكيد حجزك ✓" : "Reservation Confirmed ✓"}
            </p>
            <p className="text-xs text-emerald-600 mt-0.5">
              {isAr ? `رقم حجزك: #${result.reservationNumber}` : `Reservation #${result.reservationNumber}`}
            </p>
          </div>
        </div>
      )}

      <div className="space-y-2">
        {pageDays.map((day) => {
          const isSelected = selectedDay?.date === day.date
          const hasMyRes = !!day.myReservation

          return (
            <button
              key={day.date}
              onClick={() => handleSelect(day)}
              disabled={day.isFull && !hasMyRes}
              className={`w-full text-start rounded-2xl border p-4 transition-all cursor-pointer
                ${hasMyRes ? "border-blue-300 bg-blue-50 cursor-default" :
                  day.isFull ? "border-gray-100 bg-gray-50 opacity-60 cursor-not-allowed" :
                  isSelected ? "border-blue-500 bg-blue-50 shadow-sm" :
                  "border-gray-100 bg-white hover:border-blue-200 hover:bg-blue-50/40 shadow-sm"
                }
              `}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-gray-900">{dayNames[day.dayOfWeek]}</span>
                    <span className="text-sm text-gray-500">{formatDate(day.date, isAr)}</span>
                    {hasMyRes && (
                      <span className="text-[10px] font-bold bg-blue-600 text-white px-2 py-0.5 rounded-full">
                        {isAr ? `حجزك #${day.myReservation!.reservationNumber}` : `Your Booking #${day.myReservation!.reservationNumber}`}
                      </span>
                    )}
                    {day.isFull && !hasMyRes && (
                      <span className="text-[10px] font-bold bg-red-100 text-red-600 px-2 py-0.5 rounded-full">
                        {isAr ? "ممتلئ" : "Full"}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {day.scheduleStart} – {day.scheduleEnd}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      {day.reservationCount} / {day.maxReservations}
                    </span>
                  </div>
                  <CrowdBar level={day.crowdLevel} isAr={isAr} />
                </div>
                {!day.isFull && !hasMyRes && (
                  <div className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 transition
                    ${isSelected ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-400"}`}>
                    <CalendarDays className="h-4 w-4" />
                  </div>
                )}
                {hasMyRes && (
                  <div className="h-9 w-9 rounded-xl bg-blue-600 flex items-center justify-center shrink-0">
                    <CheckCircle className="h-4 w-4 text-white" />
                  </div>
                )}
              </div>
            </button>
          )
        })}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <button
            onClick={() => setPage(p => Math.max(0, p - 1))}
            disabled={page === 0}
            className="flex items-center gap-1 text-sm text-gray-500 disabled:opacity-30 hover:text-blue-600 transition"
          >
            {isAr ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            {dict.common.back}
          </button>
          <span className="text-xs text-gray-400">{page + 1} / {totalPages}</span>
          <button
            onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
            disabled={page === totalPages - 1}
            className="flex items-center gap-1 text-sm text-gray-500 disabled:opacity-30 hover:text-blue-600 transition"
          >
            {dict.common.next}
            {isAr ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </button>
        </div>
      )}

      {showConfirm && selectedDay && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl" dir={dir}>
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900">{dict.queue.confirmBooking}</h3>
                <p className="text-sm text-gray-500 mt-0.5">
                  {dayNames[selectedDay.dayOfWeek]} — {formatDate(selectedDay.date, isAr)}
                </p>
              </div>
              <button onClick={() => setShowConfirm(false)} className="text-gray-400 hover:text-gray-600 mt-1">
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            {result?.error && (
              <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                {result.error}
              </div>
            )}

            <div className="mb-4">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-2">
                {dict.queue.visitReason} ({dict.queue.visitReasonOptional})
              </label>
              <textarea
                value={visitReason}
                onChange={e => setVisitReason(e.target.value)}
                placeholder={dict.queue.visitReasonPlaceholder}
                maxLength={200}
                rows={3}
                className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            <div className="bg-blue-50 rounded-2xl p-4 mb-5 text-sm text-blue-700">
              <p className="font-semibold mb-1">{isAr ? "ملاحظة مهمة" : "Important Note"}</p>
              <p className="text-xs leading-relaxed text-blue-600">
                {isAr
                  ? 'حجزك محفوظ. يوم الكشف، ستحتاج للضغط على "أنا هنا" عند وصولك للعيادة.'
                  : 'Your spot is reserved. On the visit day, tap "I\'m Here" when you arrive at the clinic.'}
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                className="flex-1 rounded-xl border border-gray-200 py-3 text-sm font-bold text-gray-600 hover:bg-gray-50 transition"
              >
                {dict.queue.cancel}
              </button>
              <button
                onClick={handleConfirm}
                disabled={isPending}
                className="flex-1 rounded-xl bg-blue-600 py-3 text-sm font-bold text-white shadow-sm hover:bg-blue-700 disabled:opacity-60 transition flex items-center justify-center gap-2"
              >
                {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {isPending ? dict.queue.booking : dict.queue.confirmBooking}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

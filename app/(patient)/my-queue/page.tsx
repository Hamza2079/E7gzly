import { createServer } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import {
  Calendar, Stethoscope, ArrowLeft, ArrowRight, History
} from "lucide-react"
import QueueTicket from "@/components/queue/QueueTicket"
import MyReservationCard from "@/components/reservations/MyReservationCard"
import { getMyReservations } from "@/actions/reservations"
import { getTranslations } from "@/lib/i18n/server"

export async function generateMetadata() {
  const { dict } = await getTranslations()
  return { title: `${dict.patient.myQueueTitle} | ${dict.common.appName}` }
}

const ACTIVE = ["ready", "not_ready", "called", "in_progress"]

export default async function MyQueuePage() {
  const [supabase, { dict, locale, dir }] = await Promise.all([
    createServer(),
    getTranslations(),
  ])
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const isAr = locale === "ar"

  const STATUSES: Record<string, { label: string; dot: string; badge: string }> = {
    ready:       { label: dict.patient.statusInQueue,   dot: "bg-blue-500",    badge: "bg-blue-50 text-blue-700 ring-blue-200" },
    not_ready:   { label: dict.patient.statusNotReady,  dot: "bg-yellow-400",  badge: "bg-yellow-50 text-yellow-700 ring-yellow-200" },
    called:      { label: dict.patient.statusCalled,    dot: "bg-amber-500",   badge: "bg-amber-50 text-amber-700 ring-amber-200" },
    in_progress: { label: dict.patient.statusInProgress,dot: "bg-indigo-500",  badge: "bg-indigo-50 text-indigo-700 ring-indigo-200" },
    completed:   { label: dict.patient.statusCompleted, dot: "bg-emerald-500", badge: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
    no_show:     { label: dict.patient.statusNoShow,    dot: "bg-rose-400",    badge: "bg-rose-50 text-rose-700 ring-rose-200" },
    cancelled:   { label: dict.patient.statusCancelled, dot: "bg-gray-300",    badge: "bg-gray-100 text-gray-500 ring-gray-200" },
  }

  const today = new Date().toISOString().split("T")[0]

  const { data: activeRaw } = await supabase
    .from("queue_entries")
    .select(`id, status, queue_number, queue_id, visit_reason, joined_at,
      queues!inner(id, date, current_serving, status, avg_duration,
        providers(id, clinic_name, clinic_address, city, users(full_name), specialties(name, name_ar)))`)
    .eq("patient_id", user.id)
    .in("status", ACTIVE)
    .eq("queues.date", today)
    .order("joined_at", { ascending: false })
    .limit(1)
    .maybeSingle()

  const { data: allRaw } = await supabase
    .from("queue_entries")
    .select(`id, status, queue_number, queue_id, visit_reason, joined_at,
      queues!inner(date, providers(id, clinic_name, users(full_name), specialties(name, name_ar)))`)
    .eq("patient_id", user.id)
    .order("joined_at", { ascending: false })
    .limit(60)

  const active = activeRaw as any
  const all = (allRaw || []) as any[]
  const history = all.filter(e => !active || e.id !== active.id)

  const upcomingReservations = await getMyReservations()
  const resProviderIds = [...new Set(upcomingReservations.map((r) => r.providerId))]
  const resProviderMeta = new Map<string, { name: string; specialty: string }>()
  if (resProviderIds.length > 0) {
    const { data: rp } = await supabase
      .from("providers")
      .select("id, users!user_id(full_name), specialties(name_ar, name)")
      .in("id", resProviderIds)
    for (const row of rp || []) {
      const u = row.users as { full_name?: string } | null | undefined
      const sp = row.specialties as { name_ar?: string; name?: string } | null | undefined
      resProviderMeta.set(row.id as string, {
        name: u?.full_name ? `${dict.patient.drPrefix} ${u.full_name}` : (isAr ? "طبيب" : "Doctor"),
        specialty: (isAr ? sp?.name_ar : sp?.name) || sp?.name || (isAr ? "عام" : "General"),
      })
    }
  }

  return (
    <div className="min-h-screen bg-gray-50" dir={dir}>

      {/* ── Header ── */}
      <div className="bg-gradient-to-bl from-blue-700 to-indigo-800 px-6 pt-10 pb-20">
        <div className="mx-auto max-w-lg">
          <Link href="/" className="inline-flex items-center gap-1.5 text-blue-200 text-sm mb-6 hover:text-white transition">
            {isAr ? <ArrowRight className="h-3.5 w-3.5" /> : <ArrowLeft className="h-3.5 w-3.5" />} {dict.patient.home}
          </Link>
          <h1 className="text-3xl font-black text-white">{dict.patient.myQueueTitle}</h1>
          <p className="mt-1 text-blue-200 text-sm">{dict.patient.myQueueSubtitle}</p>
        </div>
      </div>

      <div className="mx-auto max-w-lg px-4 -mt-12 pb-16 space-y-6">

        {/* ── Active Ticket Card ── */}
        {active ? (() => {
          const q = active.queues as any
          const p = q.providers as any
          return (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="h-2 w-2 rounded-full bg-green-400 animate-pulse" />
                <span className="text-xs font-bold text-green-600 uppercase tracking-widest">
                  {isAr ? "نشط الآن" : "Active Now"}
                </span>
              </div>
              <QueueTicket
                entryId={active.id}
                queueId={active.queue_id}
                queueNumber={active.queue_number}
                initialStatus={active.status}
                doctorName={`${dict.patient.drPrefix} ${p.users.full_name}`}
                specialtyName={(isAr ? p.specialties?.name_ar : p.specialties?.name) || p.specialties?.name || (isAr ? "عام" : "General")}
                providerId={p.id}
                clinicName={p.clinic_name}
                clinicAddress={p.clinic_address || p.city}
              />
            </div>
          )
        })() : (
          <div className="rounded-3xl bg-white shadow-lg overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-center">
              <div className="mx-auto mb-3 h-16 w-16 rounded-2xl bg-white/20 flex items-center justify-center">
                <Stethoscope className="h-8 w-8 text-white" />
              </div>
              <h2 className="text-xl font-bold text-white">{dict.patient.noActiveQueue}</h2>
              <p className="mt-1 text-sm text-blue-100">
                {isAr ? "لست في أي طابور حالياً" : "You are not currently in any queue"}
              </p>
            </div>
            <div className="p-6 text-center">
              <p className="text-sm text-gray-500 mb-5">
                {isAr
                  ? "احجز موعدك مع أفضل الأطباء وتابع دورك في الطابور في الوقت الحقيقي"
                  : "Book your spot with top doctors and track your turn in real time"}
              </p>
              <Link href="/doctors"
                className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-8 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/30 hover:bg-blue-700 transition">
                {dict.home.findDoctor}
              </Link>
            </div>
          </div>
        )}

        {/* ── Upcoming reservations ── */}
        {upcomingReservations.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Calendar className="h-4 w-4 text-indigo-500" />
              <h2 className="text-sm font-bold text-gray-500 uppercase tracking-widest">
                {dict.patient.upcomingReservations}
              </h2>
            </div>
            <div className="space-y-4">
              {upcomingReservations.map((res) => {
                const meta = resProviderMeta.get(res.providerId)
                return (
                  <MyReservationCard
                    key={res.id}
                    reservation={res}
                    doctorName={meta?.name || (isAr ? "طبيب" : "Doctor")}
                    specialty={meta?.specialty}
                  />
                )
              })}
            </div>
          </div>
        )}

        {/* ── History ── */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <History className="h-4 w-4 text-gray-400" />
            <h2 className="text-sm font-bold text-gray-500 uppercase tracking-widest">
              {dict.patient.queueHistory}
            </h2>
            {history.length > 0 && (
              <span className="ms-auto rounded-full bg-gray-200 px-2.5 py-0.5 text-xs font-bold text-gray-500">
                {history.length}
              </span>
            )}
          </div>

          {history.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-200 bg-white p-10 text-center">
              <Calendar className="mx-auto h-10 w-10 text-gray-300 mb-3" />
              <p className="text-sm text-gray-400">{dict.patient.noHistory}</p>
            </div>
          ) : (
            <div className="rounded-3xl bg-white shadow-sm border border-gray-100 overflow-hidden divide-y divide-gray-50">
              {history.map((entry: any, idx: number) => {
                const q = entry.queues as any
                const p = q.providers as any
                const s = STATUSES[entry.status] || STATUSES.cancelled
                const isLast = idx === history.length - 1
                const dateStr = new Date(q.date).toLocaleDateString(isAr ? "ar-EG" : "en-US", {
                  weekday: "long", day: "numeric", month: "long"
                })
                const isCompleted = entry.status === "completed"
                const isCancelled = entry.status === "cancelled" || entry.status === "no_show"

                return (
                  <div key={entry.id}
                    className={`flex items-center gap-4 px-5 py-4 transition-colors hover:bg-gray-50/60 ${isCancelled ? "opacity-60" : ""}`}>

                    <div className="flex flex-col items-center self-stretch shrink-0">
                      <div className={`h-3 w-3 rounded-full ring-2 ring-offset-2 ring-white ${s.dot}`} />
                      {!isLast && <div className="w-px flex-1 bg-gray-100 mt-1" />}
                    </div>

                    <div className="flex-1 min-w-0 py-1">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-bold text-gray-900 text-sm truncate">
                            {dict.patient.drPrefix} {p.users.full_name}
                          </p>
                          <p className="text-xs text-gray-400 mt-0.5">
                            {(isAr ? p.specialties?.name_ar : p.specialties?.name) || p.specialties?.name || (isAr ? "عام" : "General")}
                            {p.clinic_name ? ` · ${p.clinic_name}` : ""}
                          </p>
                          <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
                            <Calendar className="h-3 w-3 inline" /> {dateStr}
                          </p>
                          {entry.visit_reason && (
                            <p className="text-xs text-gray-500 mt-1 truncate italic">
                              &quot;{entry.visit_reason}&quot;
                            </p>
                          )}
                        </div>

                        <div className="flex flex-col items-end gap-1.5 shrink-0">
                          <span className={`text-2xl font-black ${isCompleted ? "text-emerald-400" : isCancelled ? "text-gray-200" : "text-blue-300"}`}>
                            #{String(entry.queue_number).padStart(3, "0")}
                          </span>
                          <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${s.badge}`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
                            {s.label}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  )
}

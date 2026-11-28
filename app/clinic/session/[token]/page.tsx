// @ts-nocheck
import { createServer } from "@/lib/supabase/server"
import { receptionistQueueAllowsOperations } from "@/lib/utils"
import { notFound } from "next/navigation"
import ReceptionistQueuePanel from "@/components/queue/ReceptionistQueuePanel"
import { getTranslations } from "@/lib/i18n/server"
import LanguageToggle from "@/components/ui/LanguageToggle"

export default async function ReceptionistSessionPage({ params }: { params: Promise<{ token: string }> }) {
  const [supabase, { token }, { dict, locale, dir }] = await Promise.all([
    createServer(),
    params,
    getTranslations(),
  ])
  const isAr = locale === "ar"

  const { data: queue } = await supabase
    .from("queues")
    .select("*, providers(*, users(full_name), specialties(name, name_ar))")
    .eq("session_token", token)
    .single()

  if (!queue) {
    return notFound()
  }

  if (!receptionistQueueAllowsOperations(queue.status)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 p-6 text-center" dir={dir}>
        <div className="max-w-md rounded-3xl bg-white p-8 shadow-sm border border-gray-100">
          <h2 className="text-xl font-bold text-gray-900">
            {isAr ? "انتهى الطابور" : "Queue Finished"}
          </h2>
          <p className="mt-2 text-gray-500">
            {isAr
              ? "انتهى يوم هذا الطابور ولم يعد رابط الاستقبال نشطاً."
              : "This queue day has been completed and the receptionist link is no longer active."}
          </p>
        </div>
      </div>
    )
  }

  if (queue.session_expires_at && new Date(queue.session_expires_at) < new Date()) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 p-6 text-center" dir={dir}>
        <div className="max-w-md rounded-3xl bg-white p-8 shadow-sm border border-gray-100">
          <h2 className="text-xl font-bold text-gray-900">
            {isAr ? "انتهت صلاحية الجلسة" : "Session Expired"}
          </h2>
          <p className="mt-2 text-gray-500">
            {isAr
              ? "انتهت صلاحية رابط الاستقبال هذا. يرجى الطلب من الطبيب إنشاء رابط جديد."
              : "This receptionist link has expired. Please ask the doctor to generate a new one."}
          </p>
        </div>
      </div>
    )
  }

  const sp = (queue.providers as any)?.specialties

  return (
    <div className="min-h-screen bg-gray-50/50 p-4 md:p-8" dir={dir}>
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {isAr ? "بوابة موظف الاستقبال" : "Receptionist Portal"}
            </h1>
            <p className="text-gray-500 mt-1">
              {dict.patient.drPrefix} {(queue.providers as any)?.users?.full_name || (isAr ? "الطبيب" : "Doctor")} • {(isAr ? sp?.name_ar : sp?.name) || sp?.name || (isAr ? "التخصص" : "Specialty")}
            </p>
          </div>
          <LanguageToggle />
        </div>

        <ReceptionistQueuePanel queueId={queue.id} sessionToken={token} />
      </div>
    </div>
  )
}

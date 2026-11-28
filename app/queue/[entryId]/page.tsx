// @ts-nocheck — Remove after regenerating types
import { createServer } from "@/lib/supabase/server"
import { notFound, redirect } from "next/navigation"
import QueueTicket from "@/components/queue/QueueTicket"
import Navbar from "@/components/queue/Navbar"
import { getTranslations } from "@/lib/i18n/server"

export async function generateMetadata() {
  const { dict, locale } = await getTranslations()
  return {
    title: dict.patient.yourTurnNumber,
    description: locale === "ar" ? "تابع موقعك ووقت الانتظار المتوقع." : "Track your position and estimated wait time.",
  }
}

export default async function QueueTicketPage({ params }: { params: Promise<{ entryId: string }> }) {
  const [{ entryId }, supabase, { dict, locale }] = await Promise.all([
    params,
    createServer(),
    getTranslations(),
  ])
  const isAr = locale === "ar"

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: entry } = await supabase
    .from("queue_entries")
    .select("*, queues(*, providers(*, users(full_name), specialties(name, name_ar)))")
    .eq("id", entryId)
    .single()

  if (!entry) notFound()
  if (entry.patient_id !== user.id) notFound()

  const queue = entry.queues as any
  const provider = queue?.providers
  const doctorName = `${dict.patient.drPrefix} ${provider?.users?.full_name || (isAr ? "غير معروف" : "Unknown")}`
  const specialtyName = (isAr ? provider?.specialties?.name_ar : provider?.specialties?.name) || provider?.specialties?.name || (isAr ? "عام" : "General")

  return (
    <>
      <Navbar />
      <div className="mx-auto max-w-lg px-6 py-8">
        <QueueTicket
          entryId={entry.id}
          queueId={entry.queue_id}
          queueNumber={entry.queue_number}
          initialStatus={entry.status}
          doctorName={doctorName}
          specialtyName={specialtyName}
          providerId={provider?.id}
          clinicName={provider?.clinic_name}
          clinicAddress={provider?.clinic_address || provider?.city}
        />
      </div>
    </>
  )
}

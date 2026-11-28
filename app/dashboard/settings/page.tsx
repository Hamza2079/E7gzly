// @ts-nocheck — Remove after regenerating types
import { createServer } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import ScheduleForm from "@/components/queue/ScheduleForm"
import { getTranslations } from "@/lib/i18n/server"

export async function generateMetadata() {
  const { dict } = await getTranslations()
  return {
    title: dict.schedule.title,
    description: dict.schedule.subtitle,
  }
}

export default async function DoctorSettingsPage() {
  const [supabase, { dict, dir }] = await Promise.all([
    createServer(),
    getTranslations(),
  ])
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: provider } = await supabase
    .from("providers")
    .select("id, is_verified")
    .eq("user_id", user.id)
    .single()

  if (!provider || !provider.is_verified) {
    return (
      <div className="py-20 text-center" dir={dir}>
        <h2 className="text-xl font-bold text-gray-900">{dict.schedule.notVerified}</h2>
        <p className="mt-2 text-gray-500">{dict.schedule.notVerifiedDesc}</p>
      </div>
    )
  }

  return (
    <div className="space-y-6" dir={dir}>
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{dict.schedule.title}</h1>
        <p className="mt-1 text-gray-500">{dict.schedule.subtitle}</p>
      </div>

      <ScheduleForm providerId={provider.id} />
    </div>
  )
}

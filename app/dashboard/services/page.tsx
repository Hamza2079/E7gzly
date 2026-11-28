import { createServer } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import ServiceManager from "@/components/services/ServiceManager"
import { getServicesForProvider } from "@/actions/services"
import { getTranslations } from "@/lib/i18n/server"

export async function generateMetadata() {
  const { dict, locale } = await getTranslations()
  return {
    title: dict.dashboard.services,
    description: locale === "ar" ? "إدارة خدمات عيادتك وأسعارها." : "Manage your clinic services and fees.",
  }
}

export default async function ServicesPage() {
  const [supabase, { dict, locale, dir }] = await Promise.all([
    createServer(),
    getTranslations(),
  ])
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const isAr = locale === "ar"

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

  const services = await getServicesForProvider(provider.id)

  return (
    <div className="space-y-6" dir={dir}>
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{dict.dashboard.services}</h1>
        <p className="mt-1 text-gray-500">
          {isAr
            ? "إدارة خدمات عيادتك. ستكون هذه الخدمات متاحة لتعيينها للمرضى بعد الكشف."
            : "Manage your clinic services. These services will be available to assign to patients after consultations."}
        </p>
      </div>

      <ServiceManager initialServices={services} />
    </div>
  )
}

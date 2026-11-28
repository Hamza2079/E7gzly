import { createServer } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { updateDoctorProfile } from "./actions"
import { User, Stethoscope } from "lucide-react"
import AvatarUpload from "@/components/queue/AvatarUpload"
import ChangePasswordForm from "@/components/auth/ChangePasswordForm"
import { getTranslations } from "@/lib/i18n/server"

export async function generateMetadata() {
  const { dict } = await getTranslations()
  return { title: dict.dashboard.profile }
}

export default async function DoctorProfilePage() {
  const [supabase, { dict, locale, dir }] = await Promise.all([
    createServer(),
    getTranslations(),
  ])
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const isAr = locale === "ar"

  const [{ data: userProfile }, { data: providerProfile }] = await Promise.all([
    (supabase as any).from("users").select("*").eq("id", user.id).single(),
    (supabase as any).from("providers").select("*").eq("user_id", user.id).single()
  ])

  if (!userProfile) redirect("/login")

  return (
    <div className="space-y-8" dir={dir}>
      <div>
        <h1 className="text-3xl font-bold text-gray-900">{dict.dashboard.profile}</h1>
        <p className="mt-2 text-gray-500">
          {isAr ? "إدارة معلوماتك العامة وتفاصيل العيادة." : "Manage your public profile and clinic details."}
        </p>
      </div>

      <div className="rounded-2xl bg-white shadow-sm ring-1 ring-gray-100">
        <form action={updateDoctorProfile} className="p-8 space-y-8">
          {/* Section 1: Personal Info */}
          <div>
            <div className="flex items-center gap-3 border-b border-gray-100 pb-4 mb-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                <User className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900">{dict.patient.personalInfo}</h2>
            </div>

            <AvatarUpload currentAvatarUrl={userProfile.avatar_url} />

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-gray-700">{dict.patient.fullName}</label>
                <input
                  type="text"
                  name="fullName"
                  defaultValue={userProfile.full_name}
                  required
                  className="mt-2 block w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  {dict.patient.email} {dict.patient.emailReadOnly}
                </label>
                <input
                  type="email"
                  defaultValue={userProfile.email}
                  disabled
                  className="mt-2 block w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">{dict.patient.phone}</label>
                <input
                  type="tel"
                  name="phone"
                  defaultValue={userProfile.phone || ""}
                  dir="ltr"
                  className="mt-2 block w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">{dict.patient.gender}</label>
                <select
                  name="gender"
                  defaultValue={userProfile.gender || ""}
                  className="mt-2 block w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="">{isAr ? "اختر..." : "Select..."}</option>
                  <option value="male">{dict.patient.male}</option>
                  <option value="female">{dict.patient.female}</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: Professional Info */}
          <div className="pt-4">
            <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <Stethoscope className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900">
                {isAr ? "التفاصيل المهنية" : "Professional Details"}
              </h2>
            </div>

            <div className="mt-6 space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  {isAr ? "رقم الترخيص الطبي" : "Medical License Number"}
                </label>
                <input
                  type="text"
                  name="licenseNumber"
                  defaultValue={providerProfile?.license_number || ""}
                  required
                  className="mt-2 block w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  {isAr ? "نبذة تعريفية / الوصف" : "Bio / Description"}
                </label>
                <textarea
                  name="bio"
                  rows={4}
                  defaultValue={providerProfile?.bio || ""}
                  className="mt-2 block w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    {isAr ? "سنوات الخبرة" : "Years of Experience"}
                  </label>
                  <input
                    type="number"
                    name="yearsOfExperience"
                    defaultValue={providerProfile?.years_of_experience || 0}
                    className="mt-2 block w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    {isAr ? "اسم العيادة / المستشفى" : "Clinic / Hospital Name"}
                  </label>
                  <input
                    type="text"
                    name="clinicName"
                    defaultValue={providerProfile?.clinic_name || ""}
                    className="mt-2 block w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    {isAr ? "عنوان العيادة" : "Clinic Address"}
                  </label>
                  <input
                    type="text"
                    name="clinicAddress"
                    defaultValue={providerProfile?.clinic_address || ""}
                    className="mt-2 block w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-start pt-6 border-t border-gray-100">
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-8 py-3.5 text-sm font-bold text-white shadow-lg hover:bg-blue-700"
            >
              {dict.patient.saveChanges}
            </button>
          </div>
        </form>
      </div>

      {userProfile.auth_provider !== 'google' && (
        <div className="mt-8 pb-20">
          <ChangePasswordForm userEmail={user.email!} />
        </div>
      )}
    </div>
  )
}

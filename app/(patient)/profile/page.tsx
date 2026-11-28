import { createServer } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { updatePatientProfile, updateAvatarUrl } from "./actions"
import { UserCircle, Activity } from "lucide-react"
import AvatarUpload from "@/components/profile/AvatarUpload"
import ChangePasswordForm from "@/components/auth/ChangePasswordForm"
import SubmitButton from "@/components/profile/SubmitButton"
import { getTranslations } from "@/lib/i18n/server"

export async function generateMetadata() {
  const { dict } = await getTranslations()
  return { title: `${dict.patient.profileTitle} | ${dict.common.appName}` }
}

export default async function ProfilePage() {
  const [supabase, { dict, locale }] = await Promise.all([
    createServer(),
    getTranslations(),
  ])
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await (supabase as any)
    .from("users")
    .select("*")
    .eq("id", user.id)
    .single()

  const isAr = locale === "ar"

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      {/* Header Section */}
      <div className="flex flex-col items-center mb-10">
        <div className="relative group">
          <AvatarUpload 
            userId={user.id} 
            currentAvatarUrl={profile?.avatar_url} 
            onUploadComplete={async (url) => {
              "use server"
              await updateAvatarUrl(url)
            }} 
          />
          <div className="absolute -bottom-2 -right-2 h-10 w-10 bg-blue-600 rounded-2xl border-4 border-white flex items-center justify-center text-white shadow-lg">
             <UserCircle className="h-5 w-5" />
          </div>
        </div>
        <div className="mt-6 text-center">
          <h1 className="text-3xl font-black text-gray-900">{dict.patient.profileTitle}</h1>
          <p className="mt-2 text-sm text-gray-500 font-medium">{dict.patient.profileSubtitle}</p>
        </div>
      </div>

      <form action={updatePatientProfile} className="space-y-8">
        {/* Personal Info Card */}
        <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-gray-100 space-y-8">
          <h2 className="text-lg font-black text-gray-900 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <UserCircle className="h-5 w-5" />
            </div>
            {dict.patient.personalInfo}
          </h2>
          
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="fullName" className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">{dict.patient.fullName}</label>
              <input
                type="text"
                id="fullName"
                name="fullName"
                defaultValue={profile?.full_name || ""}
                required
                className="block w-full rounded-2xl border border-gray-100 px-5 py-3.5 text-sm font-bold focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/5 bg-gray-50 focus:bg-white transition-all"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">
                {dict.patient.email} <span className="text-[8px] font-bold text-blue-400">({dict.patient.emailReadOnly})</span>
              </label>
              <input
                type="email"
                id="email"
                defaultValue={profile?.email || ""}
                disabled
                className="block w-full rounded-2xl border border-gray-100 bg-gray-100 px-5 py-3.5 text-sm font-bold text-gray-400 cursor-not-allowed"
              />
            </div>

            <div>
              <label htmlFor="phone" className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">{dict.patient.phone}</label>
              <input
                type="tel"
                id="phone"
                name="phone"
                defaultValue={profile?.phone || ""}
                className="block w-full rounded-2xl border border-gray-100 px-5 py-3.5 text-sm font-bold focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/5 bg-gray-50 focus:bg-white transition-all"
                dir="ltr"
              />
            </div>

            <div>
              <label htmlFor="gender" className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">{dict.patient.gender}</label>
              <select
                id="gender"
                name="gender"
                defaultValue={profile?.gender || ""}
                className="block w-full rounded-2xl border border-gray-100 bg-gray-50 px-5 py-3.5 text-sm font-bold focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/5 transition-all"
              >
                <option value="">{isAr ? "اختر..." : "Select..."}</option>
                <option value="male">{dict.patient.male}</option>
                <option value="female">{dict.patient.female}</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="dateOfBirth" className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">{dict.patient.dateOfBirth}</label>
              <input
                type="date"
                id="dateOfBirth"
                name="dateOfBirth"
                defaultValue={profile?.date_of_birth || ""}
                className="block w-full rounded-2xl border border-gray-100 px-5 py-3.5 text-sm font-bold focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/5 bg-gray-50 focus:bg-white transition-all"
              />
            </div>
          </div>
        </div>

        {/* Medical History Card */}
        <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-gray-100 space-y-8">
          <h2 className="text-lg font-black text-gray-900 flex items-center gap-3">
             <div className="h-10 w-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
              <Activity className="h-5 w-5" />
            </div>
            {isAr ? "السجل الطبي" : "Medical History"}
          </h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="bloodType" className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">{isAr ? "فصيلة الدم" : "Blood Type"}</label>
              <select
                id="bloodType"
                name="bloodType"
                defaultValue={profile?.blood_type || ""}
                className="block w-full rounded-2xl border border-gray-100 bg-gray-50 px-5 py-3.5 text-sm font-bold focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/5 transition-all"
                dir="ltr"
              >
                <option value="">{isAr ? "غير محدد" : "Not specified"}</option>
                <option value="A+">A+</option><option value="A-">A-</option>
                <option value="B+">B+</option><option value="B-">B-</option>
                <option value="AB+">AB+</option><option value="AB-">AB-</option>
                <option value="O+">O+</option><option value="O-">O-</option>
              </select>
            </div>

            <div>
              <label htmlFor="chronicDiseases" className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">{isAr ? "الأمراض المزمنة" : "Chronic Diseases"}</label>
              <input
                type="text"
                id="chronicDiseases"
                name="chronicDiseases"
                defaultValue={profile?.chronic_diseases || ""}
                placeholder={isAr ? "سكري، ضغط..." : "Diabetes, hypertension..."}
                className="block w-full rounded-2xl border border-gray-100 px-5 py-3.5 text-sm font-bold focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/5 bg-gray-50 focus:bg-white transition-all"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="allergies" className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">{isAr ? "الحساسية" : "Allergies"}</label>
              <input
                type="text"
                id="allergies"
                name="allergies"
                defaultValue={profile?.allergies || ""}
                placeholder={isAr ? "بنسيلين، أطعمة..." : "Penicillin, food..."}
                className="block w-full rounded-2xl border border-gray-100 px-5 py-3.5 text-sm font-bold focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/5 bg-gray-50 focus:bg-white transition-all"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="currentMedications" className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">{isAr ? "الأدوية الحالية" : "Current Medications"}</label>
              <textarea
                id="currentMedications"
                name="currentMedications"
                defaultValue={profile?.current_medications || ""}
                placeholder={isAr ? "أذكر أي أدوية تتناولها بانتظام..." : "List any medications you take regularly..."}
                rows={3}
                className="block w-full rounded-2xl border border-gray-100 px-5 py-3.5 text-sm font-bold focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/5 bg-gray-50 focus:bg-white transition-all resize-none"
              ></textarea>
            </div>
          </div>
        </div>

        {/* Sticky Footer for Mobile */}
        <div className="fixed bottom-16 inset-x-0 p-4 bg-white/80 backdrop-blur-xl border-t border-gray-100 z-40 md:relative md:bottom-0 md:inset-auto md:p-0 md:bg-transparent md:border-0 md:pt-4 md:pb-20">
          <div className="flex flex-col sm:flex-row gap-4 max-w-2xl mx-auto">
            <SubmitButton className="flex-1" />
            <button
               type="reset"
               className="hidden sm:flex h-14 px-8 items-center justify-center rounded-2xl border border-gray-200 text-gray-400 font-bold hover:bg-gray-50 transition-all"
            >
              {dict.common.cancel}
            </button>
          </div>
        </div>
      </form>

      {profile?.auth_provider !== 'google' && (
        <div className="mt-8 pb-20">
          <ChangePasswordForm userEmail={user.email!} />
        </div>
      )}
    </div>
  )
}

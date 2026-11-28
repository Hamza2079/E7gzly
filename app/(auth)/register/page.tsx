"use client"

import { useState, useEffect } from "react"
import GoogleLoginButton from "@/components/auth/GoogleLoginButton"
import { signUpWithCredentials } from "@/app/(auth)/actions"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { useTranslation } from "@/lib/i18n/client"
import LanguageToggle from "@/components/ui/LanguageToggle"

export default function RegisterPage() {
  const { dict, locale, dir } = useTranslation()
  const [role, setRole] = useState("patient")
  const [specialties, setSpecialties] = useState<{ id: string; name: string; name_ar: string | null }[]>([])
  const [services, setServices] = useState<{name: string, price: string}[]>([{name: "", price: ""}])

  const addService = () => setServices([...services, {name: "", price: ""}])
  const updateService = (index: number, field: "name"|"price", val: string) => {
    const newServices = [...services]
    newServices[index][field] = val
    setServices(newServices)
  }
  const removeService = (index: number) => {
    if (services.length > 1) {
      setServices(services.filter((_, i) => i !== index))
    }
  }
  useEffect(() => {
    async function fetchSpecialties() {
      const supabase = createClient()
      const { data } = await supabase.from("specialties").select("id, name, name_ar")
      if (data) setSpecialties(data)
    }
    fetchSpecialties()
  }, [])

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12 relative" dir={dir}>
      <div className="absolute top-6 end-6">
        <LanguageToggle />
      </div>

      <div className="w-full max-w-md space-y-8 rounded-2xl bg-white p-8 shadow-lg border border-gray-100">
        <div className="text-center">
          <Link href="/" className="text-2xl font-bold text-blue-600">
            {dict.common.appName}
          </Link>
          <h1 className="mt-4 text-2xl font-bold text-gray-900">{dict.auth.registerTitle}</h1>
          <p className="mt-1 text-sm text-gray-500">{dict.auth.registerSubtitle}</p>
        </div>

        <form action={signUpWithCredentials} className="space-y-4">
          <input type="hidden" name="role" value={role} />

          {/* Full Name */}
          <div>
            <label htmlFor="fullName" className="block text-sm font-medium text-gray-700">
              {dict.auth.fullName} *
            </label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              placeholder={dict.auth.fullNamePlaceholder}
              className="mt-1 block w-full rounded-lg border px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-start"
              required
            />
          </div>

          {/* Email */}
          <div>
            <label htmlFor="reg-email" className="block text-sm font-medium text-gray-700">
              {dict.auth.email} *
            </label>
            <input
              id="reg-email"
              name="email"
              type="email"
              placeholder={dict.auth.emailPlaceholder}
              className="mt-1 block w-full rounded-lg border px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-start"
              required
            />
          </div>

          {/* Phone */}
          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
              {dict.auth.phone}
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              placeholder={dict.auth.phonePlaceholder}
              className="mt-1 block w-full rounded-lg border px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-start"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Gender */}
            <div>
              <label htmlFor="gender" className="block text-sm font-medium text-gray-700">
                {locale === "ar" ? "النوع *" : "Gender *"}
              </label>
              <select
                id="gender"
                name="gender"
                className="mt-1 block w-full rounded-lg border bg-white px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-start"
                required
              >
                <option value="">{locale === "ar" ? "اختر" : "Select"}</option>
                <option value="male">{locale === "ar" ? "ذكر" : "Male"}</option>
                <option value="female">{locale === "ar" ? "أنثى" : "Female"}</option>
              </select>
            </div>

            {/* Date of Birth */}
            <div>
              <label htmlFor="dateOfBirth" className="block text-sm font-medium text-gray-700">
                {locale === "ar" ? "تاريخ الميلاد *" : "Date of Birth *"}
              </label>
              <input
                id="dateOfBirth"
                name="dateOfBirth"
                type="date"
                className="mt-1 block w-full rounded-lg border px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-start"
                required
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label htmlFor="reg-password" className="block text-sm font-medium text-gray-700">
              {dict.auth.password} *
            </label>
            <input
              id="reg-password"
              name="password"
              type="password"
              placeholder={dict.auth.passwordPlaceholder}
              className="mt-1 block w-full rounded-lg border px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-start"
              required
            />
          </div>

          {/* Role Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700">{dict.auth.role}</label>
            <div className="mt-2 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole("patient")}
                className={`rounded-xl border-2 px-4 py-2.5 text-sm font-bold transition-all ${
                  role === "patient"
                    ? "border-blue-600 bg-blue-50 text-blue-700 shadow-sm"
                    : "border-gray-200 text-gray-600 hover:border-gray-300"
                }`}
              >
                🏥 {dict.dashboard.patientRole}
              </button>
              <button
                type="button"
                onClick={() => setRole("provider")}
                className={`rounded-xl border-2 px-4 py-2.5 text-sm font-bold transition-all ${
                  role === "provider"
                    ? "border-blue-600 bg-blue-50 text-blue-700 shadow-sm"
                    : "border-gray-200 text-gray-600 hover:border-gray-300"
                }`}
              >
                🩺 {dict.dashboard.doctorRole}
              </button>
            </div>
          </div>

          {/* Patient-specific fields (Medical History) */}
          {role === "patient" && (
            <div className="space-y-4 border-t pt-4">
              <p className="text-sm font-semibold text-gray-900">
                {locale === "ar" ? "التاريخ الطبي (اختياري)" : "Medical History (Optional)"}
              </p>
              
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="bloodType" className="block text-sm font-medium text-gray-700">
                    {locale === "ar" ? "فصيلة الدم" : "Blood Type"}
                  </label>
                  <select id="bloodType" name="bloodType" className="mt-1 block w-full rounded-lg border bg-white px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-start">
                    <option value="">{locale === "ar" ? "غير معروف" : "Unknown"}</option>
                    <option value="A+">A+</option><option value="A-">A-</option>
                    <option value="B+">B+</option><option value="B-">B-</option>
                    <option value="AB+">AB+</option><option value="AB-">AB-</option>
                    <option value="O+">O+</option><option value="O-">O-</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="allergies" className="block text-sm font-medium text-gray-700">
                    {locale === "ar" ? "حساسية من أدوية أو أطعمة" : "Allergies"}
                  </label>
                  <input id="allergies" name="allergies" type="text" placeholder={locale === "ar" ? "مثال: البنسلين" : "e.g. Penicillin"} className="mt-1 block w-full rounded-lg border px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-start" />
                </div>
              </div>

              <div>
                <label htmlFor="chronicDiseases" className="block text-sm font-medium text-gray-700">
                  {locale === "ar" ? "أمراض مزمنة (إن وجدت)" : "Chronic Conditions"}
                </label>
                <input id="chronicDiseases" name="chronicDiseases" type="text" placeholder={locale === "ar" ? "مثال: السكري، ضغط الدم" : "e.g. Diabetes, Hypertension"} className="mt-1 block w-full rounded-lg border px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-start" />
              </div>
              
              <div>
                <label htmlFor="currentMedications" className="block text-sm font-medium text-gray-700">
                  {locale === "ar" ? "الأدوية الحالية" : "Current Medications"}
                </label>
                <textarea id="currentMedications" name="currentMedications" rows={2} placeholder={locale === "ar" ? "الأدوية التي تتناولها بانتظام" : "Medications you take regularly"} className="mt-1 block w-full rounded-lg border px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-start"></textarea>
              </div>
            </div>
          )}

          {/* Doctor-specific fields */}
          {role === "provider" && (
            <div className="space-y-4 border-t pt-4">
              <p className="text-sm font-semibold text-gray-900">
                {locale === "ar" ? "المعلومات المهنية" : "Professional Info"}
              </p>

              <div>
                <label htmlFor="licenseNumber" className="block text-sm font-medium text-gray-700">
                  {locale === "ar" ? "رقم الترخيص الطبي *" : "Medical License Number *"}
                </label>
                <input
                  id="licenseNumber"
                  name="licenseNumber"
                  type="text"
                  placeholder="e.g. EG-12345"
                  className="mt-1 block w-full rounded-lg border px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-start"
                  required
                />
              </div>

              <div>
                <label htmlFor="specialtyId" className="block text-sm font-medium text-gray-700">
                  {locale === "ar" ? "التخصص *" : "Specialty *"}
                </label>
                <select
                  id="specialtyId"
                  name="specialtyId"
                  className="mt-1 block w-full rounded-lg border bg-white px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-start"
                  required
                >
                  <option value="">{dict.doctors.allSpecialties}</option>
                  {specialties.map((s) => (
                    <option key={s.id} value={s.id}>
                      {locale === "ar" ? (s.name_ar || s.name) : s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="bio" className="block text-sm font-medium text-gray-700">
                  {locale === "ar" ? "نبذة / المؤهلات *" : "Bio / Credentials *"}
                </label>
                <textarea
                  id="bio"
                  name="bio"
                  rows={3}
                  placeholder={locale === "ar" ? "خبراتك، تعليمك، تخصصاتك الدقيقة..." : "Your experience, education, qualifications..."}
                  className="mt-1 block w-full rounded-lg border px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-start"
                  required
                />
              </div>

              <div>
                <label htmlFor="yearsOfExperience" className="block text-sm font-medium text-gray-700">
                  {locale === "ar" ? "سنوات الخبرة" : "Years of Experience"}
                </label>
                <input id="yearsOfExperience" name="yearsOfExperience" type="number" min="0" placeholder="5"
                  className="mt-1 block w-full rounded-lg border px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-start" />
              </div>

              {/* Dynamic Services */}
              <div className="rounded-xl border border-blue-100 bg-blue-50/30 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-900">
                    {locale === "ar" ? "الخدمات وأسعارها *" : "Services & Prices *"}
                  </label>
                  <button type="button" onClick={addService} className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 bg-white px-2 py-1 rounded shadow-sm border border-blue-100">
                    + {locale === "ar" ? "إضافة خدمة" : "Add Service"}
                  </button>
                </div>
                <input type="hidden" name="services" value={JSON.stringify(services)} />
                <div className="space-y-3">
                  {services.map((srv, idx) => (
                    <div key={idx} className="flex gap-2 items-start">
                      <input 
                        type="text" 
                        value={srv.name}
                        onChange={(e) => updateService(idx, "name", e.target.value)}
                        placeholder={locale === "ar" ? "اسم الخدمة (كشف، استشارة...)" : "Service name (Consultation, etc.)"} 
                        className="flex-1 rounded-lg border px-3 py-2 text-sm focus:border-blue-500 focus:outline-none text-start"
                        required
                      />
                      <div className="relative w-28">
                        <input 
                          type="number" 
                          value={srv.price}
                          onChange={(e) => updateService(idx, "price", e.target.value)}
                          placeholder={locale === "ar" ? "السعر" : "Price"} 
                          min="0"
                          className="w-full rounded-lg border px-3 py-2 pe-8 text-sm focus:border-blue-500 focus:outline-none text-start"
                          required
                        />
                        <span className="absolute end-3 top-2 text-xs text-gray-400">
                          {locale === "ar" ? "ج.م" : "EGP"}
                        </span>
                      </div>
                      {services.length > 1 && (
                        <button type="button" onClick={() => removeService(idx)} className="mt-1 text-red-500 hover:text-red-700 p-1">
                          ✕
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="clinicName" className="block text-sm font-medium text-gray-700">
                  {locale === "ar" ? "اسم العيادة" : "Clinic Name"}
                </label>
                <input id="clinicName" name="clinicName" type="text" placeholder={locale === "ar" ? "عيادة الشفاء" : "Al Shifa Clinic"}
                  className="mt-1 block w-full rounded-lg border px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-start" />
              </div>

              <div>
                <label htmlFor="clinicAddress" className="block text-sm font-medium text-gray-700">
                  {locale === "ar" ? "عنوان العيادة" : "Clinic Address"}
                </label>
                <input id="clinicAddress" name="clinicAddress" type="text" placeholder={locale === "ar" ? "شارع 9، المعادي" : "9th Street, Maadi"}
                  className="mt-1 block w-full rounded-lg border px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-start" />
              </div>

              <div>
                <label htmlFor="city" className="block text-sm font-medium text-gray-700">
                  {dict.doctors.allCities} *
                </label>
                <select id="city" name="city" required
                  className="mt-1 block w-full rounded-lg border bg-white px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-start">
                  <option value="">{locale === "ar" ? "اختر المدينة" : "Select City"}</option>
                  <option value="Cairo">{locale === "ar" ? "القاهرة" : "Cairo"}</option>
                  <option value="Alexandria">{locale === "ar" ? "الإسكندرية" : "Alexandria"}</option>
                  <option value="Giza">{locale === "ar" ? "الجيزة" : "Giza"}</option>
                  <option value="Mansoura">{locale === "ar" ? "المنصورة" : "Mansoura"}</option>
                  <option value="Tanta">{locale === "ar" ? "طنطا" : "Tanta"}</option>
                </select>
              </div>
            </div>
          )}

          <button
            type="submit"
            className="w-full rounded-xl bg-blue-600 py-3 text-sm font-bold text-white transition-colors hover:bg-blue-700 shadow-md shadow-blue-600/20"
          >
            {role === "provider" 
              ? (locale === "ar" ? "تقديم طلب التسجيل" : "Submit Registration Request")
              : (dict.home?.createFreeAccount || dict.auth.registerTitle)}
          </button>
        </form>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-100" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white px-3 text-gray-400 font-bold">{dict.auth.orContinueWith}</span>
          </div>
        </div>

        <GoogleLoginButton />

        <p className="text-center text-sm text-gray-500">
          {dict.auth.alreadyHaveAccount}{" "}
          <Link href="/login" className="font-bold text-blue-600 hover:underline">
            {dict.nav.signIn}
          </Link>
        </p>
      </div>
    </div>
  )
}

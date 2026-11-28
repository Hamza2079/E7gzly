"use client"

import { useState, useEffect } from "react"
import { completeProfile } from "./actions"
import { createClient } from "@/lib/supabase/client"
import { useTranslation } from "@/lib/i18n/client"
import LanguageToggle from "@/components/ui/LanguageToggle"

export default function CompleteProfilePage() {
  const { dict, locale, dir } = useTranslation()
  const isAr = locale === "ar"
  const [role, setRole] = useState<"patient" | "doctor" | null>(null)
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

      <div className="w-full max-w-lg space-y-8 rounded-2xl bg-white p-8 shadow-lg border border-gray-100">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-blue-600">{dict.common.appName}</h1>
          <h2 className="mt-4 text-xl font-bold text-gray-900">
            {isAr ? "إكمال الملف الشخصي" : "Complete Your Profile"}
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            {isAr ? "أخبرنا قليلاً عن نفسك للبدء" : "Tell us a little about yourself to get started"}
          </p>
        </div>

        {/* Step 1: Role selection */}
        {!role && (
          <div className="space-y-4">
            <p className="text-center text-sm font-medium text-gray-700">
              {isAr ? "أنا..." : "I am a..."}
            </p>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => setRole("patient")}
                className="flex flex-col items-center gap-3 rounded-xl border-2 border-gray-200 p-6 transition-all hover:border-blue-500 hover:bg-blue-50"
              >
                <span className="text-4xl">🏥</span>
                <span className="font-semibold text-gray-900">{dict.dashboard.patientRole}</span>
                <span className="text-xs text-gray-500">{isAr ? "حجز المواعيد" : "Book appointments"}</span>
              </button>
              <button
                onClick={() => setRole("doctor")}
                className="flex flex-col items-center gap-3 rounded-xl border-2 border-gray-200 p-6 transition-all hover:border-blue-500 hover:bg-blue-50"
              >
                <span className="text-4xl">🩺</span>
                <span className="font-semibold text-gray-900">{dict.dashboard.doctorRole}</span>
                <span className="text-xs text-gray-500">{isAr ? "استقبال المرضى" : "Receive patients"}</span>
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Profile form */}
        {role && (
          <form action={completeProfile} className="space-y-4">
            <input type="hidden" name="role" value={role} />

            <button
              type="button"
              onClick={() => setRole(null)}
              className="text-sm text-blue-600 hover:underline"
            >
              {isAr ? "← تغيير الدور" : "← Change Role"}
            </button>

            <div>
              <label htmlFor="fullName" className="block text-sm font-medium text-gray-700">
                {dict.auth.fullName} *
              </label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                placeholder={dict.auth.fullNamePlaceholder}
                className="mt-1 block w-full rounded-lg border px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                {dict.auth.phone}
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                placeholder={dict.auth.phonePlaceholder}
                className="mt-1 block w-full rounded-lg border px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-left"
                dir="ltr"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="gender" className="block text-sm font-medium text-gray-700">
                  {dict.patient.gender} *
                </label>
                <select
                  id="gender"
                  name="gender"
                  className="mt-1 block w-full rounded-lg border bg-white px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  required
                >
                  <option value="">{isAr ? "اختر" : "Select"}</option>
                  <option value="male">{dict.patient.male}</option>
                  <option value="female">{dict.patient.female}</option>
                </select>
              </div>

              <div>
                <label htmlFor="dateOfBirth" className="block text-sm font-medium text-gray-700">
                  {dict.patient.dateOfBirth} *
                </label>
                <input
                  id="dateOfBirth"
                  name="dateOfBirth"
                  type="date"
                  className="mt-1 block w-full rounded-lg border px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-left"
                  dir="ltr"
                  required
                />
              </div>
            </div>

            {role === "patient" && (
              <div className="space-y-4 border-t pt-4">
                <p className="text-sm font-semibold text-gray-900">
                  {isAr ? "التاريخ الطبي (اختياري)" : "Medical History (optional)"}
                </p>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="bloodType" className="block text-sm font-medium text-gray-700">
                      {isAr ? "فصيلة الدم" : "Blood Type"}
                    </label>
                    <select id="bloodType" name="bloodType" className="mt-1 block w-full rounded-lg border bg-white px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-left" dir="ltr">
                      <option value="">{isAr ? "غير معروف" : "Unknown"}</option>
                      <option value="A+">A+</option><option value="A-">A-</option>
                      <option value="B+">B+</option><option value="B-">B-</option>
                      <option value="AB+">AB+</option><option value="AB-">AB-</option>
                      <option value="O+">O+</option><option value="O-">O-</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="allergies" className="block text-sm font-medium text-gray-700">
                      {isAr ? "حساسية من أدوية أو أطعمة" : "Drug or Food Allergies"}
                    </label>
                    <input id="allergies" name="allergies" type="text" placeholder={isAr ? "مثال: البنسلين" : "e.g. Penicillin"} className="mt-1 block w-full rounded-lg border px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
                  </div>
                </div>

                <div>
                  <label htmlFor="chronicDiseases" className="block text-sm font-medium text-gray-700">
                    {isAr ? "أمراض مزمنة (إن وجدت)" : "Chronic Diseases (if any)"}
                  </label>
                  <input id="chronicDiseases" name="chronicDiseases" type="text" placeholder={isAr ? "مثال: السكري، ضغط الدم" : "e.g. Diabetes, Hypertension"} className="mt-1 block w-full rounded-lg border px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
                </div>

                <div>
                  <label htmlFor="currentMedications" className="block text-sm font-medium text-gray-700">
                    {isAr ? "الأدوية الحالية" : "Current Medications"}
                  </label>
                  <textarea id="currentMedications" name="currentMedications" rows={2} placeholder={isAr ? "الأدوية التي تتناولها بانتظام" : "Medications you take regularly"} className="mt-1 block w-full rounded-lg border px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"></textarea>
                </div>
              </div>
            )}

            {role === "doctor" && (
              <>
                <hr className="my-4" />
                <p className="text-sm font-semibold text-gray-900">
                  {isAr ? "المعلومات المهنية" : "Professional Information"}
                </p>

                <div>
                  <label htmlFor="licenseNumber" className="block text-sm font-medium text-gray-700">
                    {isAr ? "رقم الترخيص الطبي *" : "Medical License Number *"}
                  </label>
                  <input
                    id="licenseNumber"
                    name="licenseNumber"
                    type="text"
                    placeholder="e.g. EG-12345"
                    className="mt-1 block w-full rounded-lg border px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-left"
                    dir="ltr"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="specialtyId" className="block text-sm font-medium text-gray-700">
                    {isAr ? "التخصص *" : "Specialty *"}
                  </label>
                  <select
                    id="specialtyId"
                    name="specialtyId"
                    className="mt-1 block w-full rounded-lg border bg-white px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    required
                  >
                    <option value="">{isAr ? "اختر التخصص" : "Select Specialty"}</option>
                    {specialties.map((s) => (
                      <option key={s.id} value={s.id}>
                        {(isAr ? s.name_ar : s.name) || s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="bio" className="block text-sm font-medium text-gray-700">
                    {isAr ? "نبذة / المؤهلات *" : "Bio / Qualifications *"}
                  </label>
                  <textarea
                    id="bio"
                    name="bio"
                    rows={3}
                    placeholder={isAr ? "خبراتك، تعليمك، تخصصاتك الدقيقة..." : "Your experience, education, subspecialties..."}
                    className="mt-1 block w-full rounded-lg border px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="yearsOfExperience" className="block text-sm font-medium text-gray-700">
                    {isAr ? "سنوات الخبرة" : "Years of Experience"}
                  </label>
                  <input
                    id="yearsOfExperience"
                    name="yearsOfExperience"
                    type="number"
                    min="0"
                    placeholder="5"
                    className="mt-1 block w-full rounded-lg border px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div className="rounded-xl border border-blue-100 bg-blue-50/30 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <label className="text-sm font-medium text-gray-900">
                      {isAr ? "الخدمات وأسعارها *" : "Services & Fees *"}
                    </label>
                    <button type="button" onClick={addService} className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 bg-white px-2 py-1 rounded shadow-sm border border-blue-100">
                      {isAr ? "+ إضافة خدمة" : "+ Add Service"}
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
                          placeholder={isAr ? "اسم الخدمة (كشف، استشارة...)" : "Service name (Consultation...)"}
                          className="flex-1 rounded-lg border px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                          required
                        />
                        <div className="relative w-28">
                          <input
                            type="number"
                            value={srv.price}
                            onChange={(e) => updateService(idx, "price", e.target.value)}
                            placeholder={isAr ? "السعر" : "Price"}
                            min="0"
                            className="w-full rounded-lg border px-3 py-2 pr-10 text-sm focus:border-blue-500 focus:outline-none text-left"
                            dir="ltr"
                            required
                          />
                          <span className="absolute right-3 top-2 text-xs text-gray-400">{isAr ? "ج.م" : "EGP"}</span>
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
                    {isAr ? "اسم العيادة" : "Clinic Name"}
                  </label>
                  <input
                    id="clinicName"
                    name="clinicName"
                    type="text"
                    placeholder={isAr ? "عيادة الشفاء" : "Al-Shifa Clinic"}
                    className="mt-1 block w-full rounded-lg border px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label htmlFor="clinicAddress" className="block text-sm font-medium text-gray-700">
                    {isAr ? "عنوان العيادة" : "Clinic Address"}
                  </label>
                  <input
                    id="clinicAddress"
                    name="clinicAddress"
                    type="text"
                    placeholder={isAr ? "شارع 9، المعادي" : "9th St, Maadi"}
                    className="mt-1 block w-full rounded-lg border px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label htmlFor="city" className="block text-sm font-medium text-gray-700">
                    {isAr ? "المدينة *" : "City *"}
                  </label>
                  <select
                    id="city"
                    name="city"
                    className="mt-1 block w-full rounded-lg border bg-white px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    required
                  >
                    <option value="">{isAr ? "اختر المدينة" : "Select City"}</option>
                    <option value="Cairo">{isAr ? "القاهرة" : "Cairo"}</option>
                    <option value="Alexandria">{isAr ? "الإسكندرية" : "Alexandria"}</option>
                    <option value="Giza">{isAr ? "الجيزة" : "Giza"}</option>
                    <option value="Mansoura">{isAr ? "المنصورة" : "Mansoura"}</option>
                    <option value="Tanta">{isAr ? "طنطا" : "Tanta"}</option>
                    <option value="Aswan">{isAr ? "أسوان" : "Aswan"}</option>
                    <option value="Luxor">{isAr ? "الأقصر" : "Luxor"}</option>
                  </select>
                </div>
              </>
            )}

            <button
              type="submit"
              className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
            >
              {role === "doctor"
                ? (isAr ? "إرسال للمراجعة" : "Submit for Review")
                : (isAr ? "إتمام الملف الشخصي" : "Complete Profile")}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}

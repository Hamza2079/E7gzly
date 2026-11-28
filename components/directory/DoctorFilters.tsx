"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { Search, MapPin, Stethoscope } from "lucide-react"
import { useTransition } from "react"
import { useTranslation } from "@/lib/i18n/client"

export default function DoctorFilters() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()
  const { dict, locale } = useTranslation()

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const q = formData.get("q") as string
    const city = formData.get("city") as string
    const spec = formData.get("spec") as string

    const params = new URLSearchParams(searchParams)
    if (q) params.set("q", q); else params.delete("q")
    if (city) params.set("city", city); else params.delete("city")
    if (spec) params.set("spec", spec); else params.delete("spec")

    startTransition(() => {
      router.push(`/doctors?${params.toString()}`)
    })
  }

  const handleClear = () => {
    startTransition(() => {
      router.push(`/doctors`)
    })
  }

  return (
    <form onSubmit={handleSearch} className="flex flex-col md:flex-row items-center gap-3 w-full max-w-3xl">
      <div className="relative w-full flex-1">
        <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
        <input 
          name="q"
          defaultValue={searchParams.get("q") || ""}
          placeholder={dict.doctors.searchPlaceholder}
          className="w-full ps-10 pe-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        />
      </div>

      <div className="flex w-full md:w-auto gap-3">
        <div className="relative w-full md:w-40">
          <MapPin className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <select 
            name="city" 
            defaultValue={searchParams.get("city") || ""} 
            className="w-full ps-9 pe-8 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-sm appearance-none cursor-pointer"
          >
            <option value="">{dict.doctors.allCities}</option>
            <option value="Cairo">{locale === "ar" ? "القاهرة" : "Cairo"}</option>
            <option value="Alexandria">{locale === "ar" ? "الإسكندرية" : "Alexandria"}</option>
            <option value="Mansoura">{locale === "ar" ? "المنصورة" : "Mansoura"}</option>
            <option value="Giza">{locale === "ar" ? "الجيزة" : "Giza"}</option>
          </select>
        </div>

        <div className="relative w-full md:w-48">
          <Stethoscope className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <select 
            name="spec" 
            defaultValue={searchParams.get("spec") || ""} 
            className="w-full ps-9 pe-8 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-sm appearance-none cursor-pointer"
          >
            <option value="">{dict.doctors.allSpecialties}</option>
            <option value="طب الأطفال">{dict.doctors.pediatrics}</option>
            <option value="أمراض القلب">{dict.doctors.cardiology}</option>
            <option value="الجلدية">{dict.doctors.dermatology}</option>
            <option value="المخ والأعصاب">{dict.doctors.neurology}</option>
            <option value="العيون">{dict.doctors.ophthalmology}</option>
            <option value="الأسنان">{dict.doctors.dentistry}</option>
          </select>
        </div>
      </div>

      <div className="flex gap-2 w-full md:w-auto mt-2 md:mt-0">
        <button 
          type="submit" 
          disabled={isPending}
          className="flex-1 md:flex-none px-6 py-3 text-sm font-bold text-white bg-blue-600 rounded-2xl shadow-sm hover:bg-blue-700 transition"
        >
          {isPending ? "..." : dict.common.search}
        </button>

        {(searchParams.has("q") || searchParams.has("city") || searchParams.has("spec")) && (
          <button 
            type="button"
            onClick={handleClear}
            disabled={isPending}
            className="px-4 py-3 text-sm font-bold text-gray-500 bg-gray-100 rounded-2xl hover:bg-gray-200 transition shrink-0"
          >
            {dict.common.clear}
          </button>
        )}
      </div>
    </form>
  )
}

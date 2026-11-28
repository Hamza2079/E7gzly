"use client"

import { Search, SlidersHorizontal } from "lucide-react"
import { useState } from "react"
import { useTranslation } from "@/lib/i18n/client"

interface ProviderFiltersProps {
  onSearch: (query: string) => void
  onFilterChange: (filters: Record<string, string>) => void
}

export default function ProviderFilters({ onSearch, onFilterChange }: ProviderFiltersProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [showFilters, setShowFilters] = useState(false)
  const { dict, locale } = useTranslation()
  const isAr = locale === "ar"

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    onSearch(searchQuery)
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder={dict.doctors.searchPlaceholder}
            className="w-full rounded-lg border py-2.5 ps-10 pe-4 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <button
          type="button"
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <SlidersHorizontal className="h-4 w-4" />
          {dict.common.filter}
        </button>
      </form>

      {showFilters && (
        <div className="grid grid-cols-2 gap-4 rounded-lg border bg-gray-50 p-4 md:grid-cols-4">
          <select className="rounded-lg border bg-white px-3 py-2 text-sm" onChange={(e) => onFilterChange({ specialty: e.target.value })}>
            <option value="">{dict.doctors.allSpecialties}</option>
            <option value="cardiology">{dict.doctors.cardiology}</option>
            <option value="dermatology">{dict.doctors.dermatology}</option>
            <option value="dentistry">{dict.doctors.dentistry}</option>
          </select>
          <select className="rounded-lg border bg-white px-3 py-2 text-sm" onChange={(e) => onFilterChange({ city: e.target.value })}>
            <option value="">{dict.doctors.allCities}</option>
            <option value="cairo">{isAr ? "القاهرة" : "Cairo"}</option>
            <option value="alexandria">{isAr ? "الإسكندرية" : "Alexandria"}</option>
            <option value="giza">{isAr ? "الجيزة" : "Giza"}</option>
          </select>
          <select className="rounded-lg border bg-white px-3 py-2 text-sm" onChange={(e) => onFilterChange({ sortBy: e.target.value })}>
            <option value="rating">{isAr ? "الأعلى تقييماً" : "Best Rated"}</option>
            <option value="price_asc">{isAr ? "الأقل سعراً" : "Lowest Price"}</option>
            <option value="price_desc">{isAr ? "الأعلى سعراً" : "Highest Price"}</option>
            <option value="reviews">{isAr ? "الأكثر تقييماً" : "Most Reviews"}</option>
          </select>
          <button className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
            {dict.common.confirm}
          </button>
        </div>
      )}
    </div>
  )
}

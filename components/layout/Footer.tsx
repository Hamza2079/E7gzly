"use client"

import Link from "next/link"
import { Heart } from "lucide-react"
import { useTranslation } from "@/lib/i18n/client"

export default function Footer() {
  const { dict, locale } = useTranslation()
  const isAr = locale === "ar"

  const footerLinks = {
    product: [
      { href: "/doctors", label: dict.home.findDoctor },
      { href: "/booking", label: isAr ? "حجز موعد" : "Book Appointment" },
      { href: "/doctors", label: isAr ? "التخصصات" : "Specialties" },
    ],
    company: [
      { href: "/about", label: isAr ? "من نحن" : "About Us" },
      { href: "/support", label: dict.home.supportCenter },
      { href: "/careers", label: isAr ? "الوظائف" : "Careers" },
    ],
    legal: [
      { href: "/privacy", label: isAr ? "سياسة الخصوصية" : "Privacy Policy" },
      { href: "/terms", label: isAr ? "شروط الاستخدام" : "Terms of Service" },
    ],
  }

  return (
    <footer className="mt-auto border-t bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="text-xl font-bold text-blue-600">
              {dict.common.appName}
            </Link>
            <p className="mt-2 text-sm text-gray-500">
              {dict.home.footerBio}
            </p>
          </div>

          {/* Product */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900">{dict.home.footerProduct}</h3>
            <ul className="mt-3 space-y-2">
              {footerLinks.product.map((link, idx) => (
                <li key={`${link.href}-${idx}`}>
                  <Link href={link.href} className="text-sm text-gray-500 hover:text-gray-700">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900">{isAr ? "الشركة" : "Company"}</h3>
            <ul className="mt-3 space-y-2">
              {footerLinks.company.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-gray-500 hover:text-gray-700">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900">{isAr ? "قانوني" : "Legal"}</h3>
            <ul className="mt-3 space-y-2">
              {footerLinks.legal.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-gray-500 hover:text-gray-700">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t pt-8 text-center text-sm text-gray-400">
          <p className="flex items-center justify-center gap-1">
            © {new Date().getFullYear()} {dict.common.appName}.{" "}
            {isAr ? "صُنع بـ" : "Built with"} <Heart className="h-4 w-4 text-red-400" />{" "}
            {isAr ? "في مصر." : "in Egypt."}
          </p>
        </div>
      </div>
    </footer>
  )
}

import { resetPassword } from "@/app/(auth)/actions"
import type { Metadata } from "next"
import Link from "next/link"
import { getTranslations } from "@/lib/i18n/server"
import LanguageToggle from "@/components/ui/LanguageToggle"

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getTranslations()
  return { title: `${dict.auth.resetPassword} | ${dict.common.appName}` }
}

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const [params, { dict, locale, dir }] = await Promise.all([
    searchParams,
    getTranslations(),
  ])
  const isAr = locale === "ar"

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 relative" dir={dir}>
      <div className="absolute top-6 end-6">
        <LanguageToggle />
      </div>

      <div className="w-full max-w-md space-y-8 rounded-2xl bg-white p-8 shadow-lg border border-gray-100">
        <div className="text-center">
          <Link href="/" className="text-2xl font-bold text-blue-600">
            {dict.common.appName}
          </Link>
          <h1 className="mt-4 text-2xl font-bold text-gray-900">{dict.auth.resetPassword}</h1>
          <p className="mt-1 text-sm text-gray-500">
            {isAr ? "أدخل كلمة المرور الجديدة" : "Enter your new password"}
          </p>
        </div>

        {params.error && (
          <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {params.error}
          </div>
        )}

        <form action={resetPassword} className="space-y-5">
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">
              {isAr ? "كلمة المرور الجديدة" : "New Password"}
            </label>
            <input
              id="password"
              name="password"
              type="password"
              placeholder={dict.auth.passwordPlaceholder}
              className="mt-1 block w-full rounded-lg border px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-left"
              dir="ltr"
              minLength={6}
              required
            />
          </div>

          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
              {dict.auth.confirmPassword}
            </label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              placeholder={dict.auth.passwordPlaceholder}
              className="mt-1 block w-full rounded-lg border px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-left"
              dir="ltr"
              minLength={6}
              required
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-blue-600 py-3 text-sm font-bold text-white transition-colors hover:bg-blue-700 shadow-md shadow-blue-600/20"
          >
            {dict.patient.changePassword}
          </button>
        </form>
      </div>
    </div>
  )
}

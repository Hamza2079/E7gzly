import { forgotPassword } from "@/app/(auth)/actions"
import type { Metadata } from "next"
import Link from "next/link"
import { getTranslations } from "@/lib/i18n/server"
import LanguageToggle from "@/components/ui/LanguageToggle"

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getTranslations()
  return { title: `${dict.auth.forgotPasswordTitle} | ${dict.common.appName}` }
}

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; message?: string }>
}) {
  const [params, { dict, dir }] = await Promise.all([
    searchParams,
    getTranslations(),
  ])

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
          <h1 className="mt-4 text-2xl font-bold text-gray-900">{dict.auth.forgotPasswordTitle}</h1>
          <p className="mt-1 text-sm text-gray-500">{dict.auth.forgotPasswordSubtitle}</p>
        </div>

        {params.error && (
          <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {params.error}
          </div>
        )}
        {params.message && (
          <div className="rounded-lg bg-green-50 p-3 text-sm text-green-600">
            {params.message}
          </div>
        )}

        {!params.message && (
          <form action={forgotPassword} className="space-y-5">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                {dict.auth.email}
              </label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder={dict.auth.emailPlaceholder}
                className="mt-1 block w-full rounded-lg border px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                dir="ltr"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-blue-600 py-3 text-sm font-bold text-white transition-colors hover:bg-blue-700 shadow-md shadow-blue-600/20"
            >
              {dict.auth.sendResetLink}
            </button>
          </form>
        )}

        <p className="text-center text-sm text-gray-500">
          {dict.auth.rememberPassword}{" "}
          <Link href="/login" className="font-bold text-blue-600 hover:underline">
            {dict.nav.signIn}
          </Link>
        </p>
      </div>
    </div>
  )
}

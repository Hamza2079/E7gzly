import GoogleLoginButton from "@/components/auth/GoogleLoginButton";
import { signInWithCredentials } from "@/app/(auth)/actions";
import { getTranslations } from "@/lib/i18n/server";
import LanguageToggle from "@/components/ui/LanguageToggle";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "تسجيل الدخول | Sign In",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; message?: string }> }) {
  const [params, { dict, dir }] = await Promise.all([
    searchParams,
    getTranslations(),
  ]);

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
          <h1 className="mt-4 text-2xl font-bold text-gray-900">{dict.auth.loginTitle}</h1>
          <p className="mt-1 text-sm text-gray-500">{dict.auth.loginSubtitle}</p>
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

        <form action={signInWithCredentials} className="space-y-5">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
              {dict.auth.email}
            </label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder={dict.auth.emailPlaceholder}
              className="mt-1 block w-full rounded-lg border px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-start"
              required
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">
              {dict.auth.password}
            </label>
            <input
              id="password"
              name="password"
              type="password"
              placeholder={dict.auth.passwordPlaceholder}
              className="mt-1 block w-full rounded-lg border px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-start"
              required
            />
          </div>

          <div className="flex items-center justify-between text-sm">
            <Link href="/forgot-password" className="text-blue-600 hover:underline">
              {dict.auth.forgotPassword}
            </Link>
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-blue-600 py-3 text-sm font-bold text-white transition-colors hover:bg-blue-700 shadow-md shadow-blue-600/20"
          >
            {dict.nav.signIn}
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
          {dict.auth.dontHaveAccount}{" "}
          <Link href="/register" className="font-bold text-blue-600 hover:underline">
            {dict.auth.registerTitle}
          </Link>
        </p>
      </div>
    </div>
  );
}

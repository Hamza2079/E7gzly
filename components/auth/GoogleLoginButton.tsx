"use client"
import { createClient } from "@/lib/supabase/client"
import { useTranslation } from "@/lib/i18n/client"

export default function GoogleLoginButton() {
  const { dict } = useTranslation()

  const handleGoogleLogin = async () => {
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${location.origin}/auth/callback`
      }
    })
    if (error) {
      console.error("Error signing in with Google:", error)
    }
  }

  return (
    <button
      type="button"
      onClick={handleGoogleLogin}
      className="flex w-full items-center justify-center gap-2 rounded-lg border py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
    >
      {dict.auth.continueWithGoogle}
    </button>
  )
}

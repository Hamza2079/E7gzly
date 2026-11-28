// @ts-nocheck — Remove after regenerating types
import Link from "next/link"
import { createServer } from "@/lib/supabase/server"
import { getTranslations } from "@/lib/i18n/server"
import LanguageToggle from "@/components/ui/LanguageToggle"

export default async function Navbar() {
  const [supabase, { dict, locale }] = await Promise.all([
    createServer(),
    getTranslations(),
  ])

  const { data: { user } } = await supabase.auth.getUser()

  let role: string | null = null
  let profileData: any = null
  if (user) {
    const { data: profile } = await supabase
      .from("users")
      .select("role, full_name, avatar_url")
      .eq("id", user.id)
      .single()
    role = profile?.role || null
    profileData = profile
  }

  return (
    <nav className="sticky top-0 z-50 border-b border-gray-100 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link href="/" className="text-2xl font-black text-blue-600 tracking-tight">
          {dict.common.appName}
        </Link>

        <div className="flex items-center gap-4 md:gap-8">
          <div className="hidden md:flex items-center gap-8">
            {role !== "provider" && (
              <Link href="/doctors" className="text-sm font-bold text-gray-500 hover:text-blue-600 transition-colors">
                {dict.nav.doctors}
              </Link>
            )}

            {!user ? (
              <div className="flex items-center gap-4">
                <Link
                  href="/login"
                  className="text-sm font-bold text-gray-500 hover:text-gray-900"
                >
                  {dict.nav.signIn}
                </Link>
                <Link
                  href="/register"
                  className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700 shadow-md shadow-blue-600/20 transition-all"
                >
                  {dict.nav.startNow}
                </Link>
              </div>
            ) : (
              <div className="flex items-center gap-6">
                {role === "admin" && (
                  <Link href="/admin" className="text-sm font-bold text-gray-500 hover:text-blue-600">
                    {dict.nav.admin}
                  </Link>
                )}
                
                {role === "patient" && (
                  <div className="group relative z-50 py-4">
                    <button className="flex items-center gap-2 text-sm font-bold text-gray-600 hover:text-blue-600 transition-colors">
                      <div className="h-7 w-7 rounded-full border border-gray-200 overflow-hidden bg-blue-50 text-[10px] flex items-center justify-center font-bold text-blue-600">
                        {profileData?.avatar_url ? (
                          <img src={profileData.avatar_url} alt="Profile" className="h-full w-full object-cover" />
                        ) : (
                          <img src="https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y" alt="Profile" />
                        )}
                      </div>
                      {dict.nav.myAccount}
                      <svg className="h-4 w-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                    </button>
                    <div className="absolute end-0 top-full hidden w-52 flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-2xl group-hover:flex animate-in fade-in slide-in-from-top-2">
                      <div className="px-4 py-3 border-b border-gray-50">
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{dict.nav.welcome}</p>
                        <p className="text-sm font-bold text-gray-900 truncate">{profileData?.full_name || (user as any).email}</p>
                      </div>
                      <Link href="/profile" className="px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-blue-50 hover:text-blue-600 text-start">{dict.nav.profileSettings}</Link>
                      <Link href="/my-visits" className="px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-blue-50 hover:text-blue-600 text-start">{dict.nav.myVisits}</Link>
                      <Link href="/favorites" className="px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-blue-50 hover:text-blue-600 text-start">{dict.nav.savedDoctors}</Link>
                      <div className="border-t border-gray-50"></div>
                      <form action="/auth/signout" method="post" className="w-full">
                        <button
                          type="submit"
                          className="w-full px-4 py-2.5 text-start text-sm font-bold text-red-600 hover:bg-red-50 transition-colors"
                        >
                          {dict.nav.signOut}
                        </button>
                      </form>
                    </div>
                  </div>
                )}
                
                <Link
                  href={role === "provider" ? "/dashboard/queue" : "/my-queue"}
                  className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700 shadow-md shadow-blue-600/20 transition-all"
                >
                  {role === "provider" ? dict.nav.controlPanel : dict.nav.myQueue}
                </Link>
              </div>
            )}
          </div>
          
          {/* Language Switcher */}
          <LanguageToggle />

          {/* Mobile Login Button (Simplified) */}
          {!user && (
            <Link
              href="/login"
              className="md:hidden rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white"
            >
              {dict.nav.signIn}
            </Link>
          )}
          {user && profileData && (
             <div className="md:hidden h-8 w-8 rounded-full border border-gray-200 overflow-hidden bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs shrink-0">
                {profileData.avatar_url ? (
                  <img src={profileData.avatar_url} alt="Profile" className="h-full w-full object-cover" />
                ) : (
                  profileData.full_name?.[0]?.toUpperCase() || user.email?.[0].toUpperCase()
                )}
             </div>
          )}
        </div>
      </div>
    </nav>
  )
}


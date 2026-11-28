import Link from "next/link"
import { createServer } from "@/lib/supabase/server"
import { getTranslations } from "@/lib/i18n/server"
import LanguageToggle from "@/components/ui/LanguageToggle"
import { LayoutDashboard, ListOrdered, Users, BarChart3, Settings, LogOut, Plus, Bell } from "lucide-react"

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const [supabase, { dict, dir }] = await Promise.all([
    createServer(),
    getTranslations(),
  ])
  const { data: { user } } = await supabase.auth.getUser()

  const navItems = [
    { href: "/admin", icon: LayoutDashboard, label: dict.admin.dashboard },
    { href: "/admin/queue", icon: ListOrdered, label: dict.dashboard.queueManagement },
    { href: "/admin/patients", icon: Users, label: dict.common.patients },
    { href: "/admin/analytics", icon: BarChart3, label: dict.dashboard.reports },
    { href: "/admin/settings", icon: Settings, label: dict.dashboard.queueSettings },
  ]

  return (
    <div className="flex h-screen overflow-hidden text-gray-900 bg-gray-50" dir={dir}>
      {/* Sidebar */}
      <aside className="flex w-16 md:w-64 shrink-0 flex-col bg-[#EEF2FF] transition-all duration-300 shadow-sm z-10 border-e border-indigo-100/50">
        <div className="flex h-20 items-center justify-between px-4 md:px-6 mb-4">
          <div className="flex items-center gap-3">
             <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center shrink-0">
               <span className="text-white font-bold text-lg leading-none">e</span>
             </div>
             <div className="hidden md:block">
               <Link href="/admin" className="text-lg font-bold text-blue-700 leading-tight block">
                 {dict.common.appName}<span className="font-extrabold text-blue-900">Admin</span>
               </Link>
             </div>
          </div>
          <div className="hidden md:block">
            <LanguageToggle variant="compact" />
          </div>
        </div>

        <nav className="flex-1 space-y-2 px-3 py-4 md:px-4">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              title={item.label}
              className={`flex items-center justify-center md:justify-start gap-3 rounded-xl p-3 md:px-4 text-xs font-bold tracking-widest transition-colors ${
                item.href === "/admin" 
                ? "bg-white text-blue-600 shadow-sm" 
                : "text-gray-500 hover:bg-white/50 hover:text-gray-900"
              }`}
            >
              <item.icon className="h-5 w-5 shrink-0" />
              <span className="hidden md:inline">{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="border-t border-indigo-100/50 p-4 md:p-6 mb-2 space-y-2">
          <form action="/auth/signout" method="post">
            <button
              type="submit"
              className="flex w-full items-center justify-center md:justify-start gap-3 rounded-lg p-2 md:px-3 md:py-2 text-xs font-bold text-gray-500 transition-colors hover:text-gray-900"
            >
              <LogOut className="h-5 w-5 shrink-0" /> <span className="hidden md:inline">{dict.nav.signOut}</span>
            </button>
          </form>
        </div>
      </aside>

      {/* Main Content Dashboard */}
      <div className="flex flex-1 flex-col overflow-y-auto">
        
        {/* Top Navbar Header */}
        <header className="flex h-20 items-center justify-between bg-white px-8 lg:px-12 shrink-0 shadow-[0_1px_2px_0_rgba(0,0,0,0.02)] z-0 relative">
           <div className="flex gap-6 text-xs font-bold text-gray-500 items-center">
             <Link href="/doctors" className="text-blue-600 border-b-2 border-blue-600 pb-1">{dict.nav.doctors}</Link>
             <Link href="/dashboard" className="hover:text-gray-900">{dict.nav.dashboard}</Link>
           </div>

           <div className="flex items-center gap-6">
             <LanguageToggle />
           </div>
        </header>

        {/* Content Wrapper */}
        <main className="flex-1 px-8 lg:px-12 py-8 w-full max-w-7xl mx-auto">
           {children}
        </main>
      </div>
    </div>
  )
}


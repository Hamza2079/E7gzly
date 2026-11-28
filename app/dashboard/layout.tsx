// @ts-nocheck — Remove after regenerating types
import type { Metadata } from "next";
import { createServer } from "@/lib/supabase/server";
import { getTranslations } from "@/lib/i18n/server";
import LanguageToggle from "@/components/ui/LanguageToggle";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Settings,
  LogOut,
  Stethoscope,
  ListOrdered,
  BarChart3,
  User,
  Star,
} from "lucide-react";
import MobileMenu from "@/components/dashboard/MobileMenu";

export const metadata: Metadata = {
  title: "لوحة التحكم | Dashboard",
};

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [supabase, { dict, dir, locale }] = await Promise.all([
    createServer(),
    getTranslations(),
  ]);

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("users")
    .select("role, full_name, avatar_url")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile) {
    redirect("/auth/signout");
  }

  const role = profile?.role || "patient";
  const name = profile?.full_name || (locale === "ar" ? "مستخدم" : "User");

  const navItems = [
    { href: "/dashboard/queue", iconName: "ListOrdered", label: dict.dashboard.queueManagement },
    { href: "/dashboard/services", iconName: "Stethoscope", label: dict.dashboard.services },
    { href: "/dashboard/reports", iconName: "BarChart3", label: dict.dashboard.reports },
    { href: "/dashboard/reviews", iconName: "Star", label: dict.dashboard.reviews },
    { href: "/dashboard/profile", iconName: "User", label: dict.dashboard.profile },
    { href: "/dashboard/settings", iconName: "Settings", label: dict.dashboard.queueSettings },
  ];

  const ICON_MAP: Record<string, any> = {
    ListOrdered,
    Stethoscope,
    BarChart3,
    Star,
    User,
    Settings,
  };

  return (
    <div className="flex h-screen overflow-hidden text-gray-900 bg-gray-50 md:bg-white" dir={dir}>
      {/* Sidebar - Hidden on mobile entirely */}
      <aside className="hidden md:flex w-64 shrink-0 flex-col border-e bg-white transition-all duration-300">
        <div className="flex h-16 items-center justify-between border-b px-6">
          <Link href="/" className="text-xl font-bold text-blue-600">
            {dict.common.appName}
          </Link>
          <LanguageToggle variant="compact" />
        </div>

        <nav className="flex-1 space-y-1 px-2 py-4 md:px-3">
          {navItems.map((item) => {
            const Icon = ICON_MAP[item.iconName];
            return (
              <Link
                key={item.href}
                href={item.href}
                title={item.label}
                className="flex items-center justify-start gap-3 rounded-xl p-2.5 md:px-3 text-sm font-bold text-gray-600 transition-colors hover:bg-gray-50 hover:text-blue-600"
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t p-4">
          <div className="mb-3 flex items-center justify-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gray-200 overflow-hidden bg-blue-100 text-sm font-bold text-blue-600">
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} alt="Profile" className="h-full w-full object-cover" />
              ) : (
                name.charAt(0)
              )}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="truncate text-sm font-bold text-gray-900">{name}</p>
              <p className="truncate text-xs text-gray-400">
                {role === "provider" ? dict.dashboard.doctorRole : dict.dashboard.patientRole}
              </p>
            </div>
          </div>
          <form action="/auth/signout" method="post">
            <button
              type="submit"
              title={dict.nav.signOut}
              className="flex w-full items-center justify-start gap-2 rounded-xl border border-red-200 p-2.5 md:px-3 md:py-2 text-sm font-bold text-red-600 transition-colors hover:bg-red-50"
            >
              <LogOut className="h-4 w-4 shrink-0" /> <span>{dict.nav.signOut}</span>
            </button>
          </form>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col overflow-y-auto pb-20 md:pb-0">
        <header className="flex h-16 items-center justify-between border-b bg-white px-6">
          <div className="flex items-center gap-3">
            <MobileMenu 
              navItems={navItems}
              profileName={name}
              profileRole={role}
              avatarUrl={profile?.avatar_url}
            />
            <h2 className="text-lg font-bold text-gray-900">
              {dict.dashboard.doctorDashboard}
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <LanguageToggle />
          </div>
        </header>
        <main className="flex-1 bg-gray-50 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}

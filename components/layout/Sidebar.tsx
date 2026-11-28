"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Calendar,
  Users,
  Clock,
  Settings,
  BarChart3,
  Star,
  Shield,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/lib/i18n/client";

interface SidebarLink {
  href: string;
  labelKey: string;
  icon: React.ReactNode;
}

const patientLinks: SidebarLink[] = [
  { href: "/dashboard/patient", labelKey: "overview", icon: <LayoutDashboard className="h-5 w-5" /> },
  { href: "/dashboard/patient/appointments", labelKey: "appointments", icon: <Calendar className="h-5 w-5" /> },
  { href: "/dashboard/profile", labelKey: "profile", icon: <Settings className="h-5 w-5" /> },
];

const providerLinks: SidebarLink[] = [
  { href: "/dashboard/queue", labelKey: "overview", icon: <LayoutDashboard className="h-5 w-5" /> },
  { href: "/dashboard/settings", labelKey: "schedule", icon: <Clock className="h-5 w-5" /> },
  { href: "/dashboard/services", labelKey: "services", icon: <Users className="h-5 w-5" /> },
  { href: "/dashboard/reports", labelKey: "analytics", icon: <BarChart3 className="h-5 w-5" /> },
  { href: "/dashboard/reviews", labelKey: "reviews", icon: <Star className="h-5 w-5" /> },
  { href: "/dashboard/profile", labelKey: "profile", icon: <Settings className="h-5 w-5" /> },
];

const adminLinks: SidebarLink[] = [
  { href: "/admin", labelKey: "overview", icon: <LayoutDashboard className="h-5 w-5" /> },
  { href: "/admin/users", labelKey: "users", icon: <Users className="h-5 w-5" /> },
  { href: "/admin/providers", labelKey: "providers", icon: <Shield className="h-5 w-5" /> },
  { href: "/admin/analytics", labelKey: "analytics", icon: <BarChart3 className="h-5 w-5" /> },
];

interface SidebarProps {
  role?: "patient" | "provider" | "admin";
}

export default function Sidebar({ role = "patient" }: SidebarProps) {
  const pathname = usePathname();
  const { dict } = useTranslation();

  const links =
    role === "admin" ? adminLinks : role === "provider" ? providerLinks : patientLinks;

  const getLabel = (key: string): string => {
    const map: Record<string, string> = {
      overview: dict.sidebar.overview,
      schedule: dict.sidebar.schedule,
      patients: dict.sidebar.patients,
      analytics: dict.sidebar.analytics,
      reviews: dict.sidebar.reviews,
      users: dict.sidebar.users,
      providers: dict.sidebar.providers,
      profile: dict.dashboard.profile,
      services: dict.dashboard.services,
    };
    return map[key] || key;
  };

  const roleLabel =
    role === "admin" ? dict.nav.admin :
    role === "provider" ? dict.dashboard.doctorRole :
    dict.dashboard.patientRole;

  return (
    <aside className="flex h-full w-64 flex-col border-r bg-white">
      <div className="border-b px-6 py-4">
        <Link href="/" className="text-xl font-bold text-blue-600">
          {dict.common.appName}
        </Link>
        <p className="mt-1 text-xs capitalize text-gray-400">{roleLabel}</p>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-1">
          {links.map((link) => {
            const isActive = pathname === link.href;
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-blue-50 text-blue-700"
                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  )}
                >
                  {link.icon}
                  {getLabel(link.labelKey)}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}

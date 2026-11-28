import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-sans",
  weight: ["400", "500", "600", "700", "800", "900"],
});

import { getLocale, getTranslations } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { dict, locale } = await getTranslations();
  return {
    title: {
      default: `${dict.common.appName} — ${dict.common.appTagline}`,
      template: `%s | ${dict.common.appName}`,
    },
    description: dict.home.heroSubtitle,
    keywords: locale === "ar"
      ? ["عيادة", "طابور", "دكتور", "صحة", "مصر", "انتظار", "حجز"]
      : ["clinic", "queue", "doctor", "healthcare", "Egypt", "booking"],
  };
}

import NextTopLoader from "nextjs-toploader";
import BottomNav from "@/components/queue/BottomNav";
import ConnectionMonitor from "@/components/ui/ConnectionMonitor";
import { createServer } from "@/lib/supabase/server";
import { getDirection } from "@/lib/i18n/config";
import { LanguageProvider } from "@/lib/i18n/client";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [supabase, locale] = await Promise.all([
    createServer(),
    getLocale(),
  ]);

  let user = null;
  let role = null;
  try {
    const { data } = await supabase.auth.getUser();
    user = data?.user ?? null;
    if (user) {
      const { data: profile } = await supabase.from("users").select("role").eq("id", user.id).maybeSingle();
      role = profile?.role || null;
    }
  } catch {
    // Preserve layout rendering when offline or Supabase is temporarily unreachable
  }

  const dir = getDirection(locale);

  return (
    <html
      lang={locale}
      dir={dir}
      className={cn("h-full", "antialiased", cairo.variable, "font-sans")}
    >
      <body className="min-h-full flex flex-col bg-white text-gray-900 pb-16 md:pb-0">
        <NextTopLoader 
          color="#2563eb"
          initialPosition={0.08}
          crawlSpeed={200}
          height={3}
          crawl={true}
          showSpinner={false}
          easing="ease"
          speed={200}
        />
        <LanguageProvider initialLocale={locale}>
          <ConnectionMonitor />
          {children}
          <BottomNav role={role} />
        </LanguageProvider>
      </body>
    </html>
  );
}


import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"

function isAuthPage(pathname: string) {
  return pathname.startsWith("/login") || pathname.startsWith("/register")
}

function isProtectedRoute(pathname: string) {
  return (
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/queue") ||
    pathname.startsWith("/my-queue") ||
    pathname.startsWith("/my-visits") ||
    pathname.startsWith("/my-reviews") ||
    pathname.startsWith("/favorites") ||
    pathname.startsWith("/notifications") ||
    pathname.startsWith("/profile") ||
    pathname === "/complete-profile" ||
    pathname === "/pending-approval"
  )
}

function isNetworkAuthError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false
  const err = error as { name?: string; message?: string; status?: number }
  if (err.name === "AuthRetryableFetchError") return true
  if (err.status === 0 || (typeof err.status === "number" && err.status >= 500)) return true
  const msg = (err.message || "").toLowerCase()
  return (
    msg.includes("fetch") ||
    msg.includes("network") ||
    msg.includes("enotfound") ||
    msg.includes("econnrefused") ||
    msg.includes("etimedout")
  )
}

export async function updateSession(request: NextRequest) {
  const pathname = request.nextUrl.pathname

  let supabaseResponse = NextResponse.next({ request })

  const hasAuthCookie = request.cookies
    .getAll()
    .some((c) => c.name.startsWith("sb-") && c.name.includes("auth-token"))

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  let user = null
  let networkFailed = false

  try {
    const { data, error } = await supabase.auth.getUser()
    user = data?.user ?? null
    if (!user && error && isNetworkAuthError(error)) {
      networkFailed = true
    }
  } catch {
    networkFailed = true
  }

  // If the connection to Supabase failed while the user still has session cookies,
  // do NOT redirect to /login — let the page render and ConnectionMonitor handle it.
  if (networkFailed && hasAuthCookie) {
    return supabaseResponse
  }

  // Unauthenticated user hitting a protected route → redirect to login
  if (!user && isProtectedRoute(pathname)) {
    const url = request.nextUrl.clone()
    url.pathname = "/login"
    url.search = ""
    const redirectResponse = NextResponse.redirect(url)
    supabaseResponse.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie)
    })
    return redirectResponse
  }

  // Authenticated user hitting a login/register page → send to their home
  if (user && isAuthPage(pathname)) {
    const url = request.nextUrl.clone()
    url.pathname = "/my-queue"
    url.search = ""
    const redirectResponse = NextResponse.redirect(url)
    supabaseResponse.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie)
    })
    return redirectResponse
  }

  return supabaseResponse
}

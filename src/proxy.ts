import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabasePublicEnv } from "@/lib/supabase/env";

/**
 * Next.js 16 Proxy:
 * Refreshes Supabase auth session cookies and performs optimistic gate checks
 * on /admin routes. Full authorization is still enforced server-side in
 * /admin/layout.tsx and /api/admin/* handlers.
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const isAdminPage = request.nextUrl.pathname.startsWith("/admin");

  const env = getSupabasePublicEnv();
  if (!env) {
    if (isAdminPage) {
      return NextResponse.redirect(
        new URL("/login?status=setup-required", request.url)
      );
    }
    return response;
  }

  const supabase = createServerClient(env.url, env.anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (isAdminPage && !user) {
    const loginUrl = new URL("/login", request.url);
    const requestedPath = `${request.nextUrl.pathname}${request.nextUrl.search}`;
    if (requestedPath !== "/admin") {
      loginUrl.searchParams.set("redirect", requestedPath);
    }
    return NextResponse.redirect(loginUrl);
  }

  return response;
}

export const config = {
  matcher: [
    "/admin",
    "/admin/:path*",
    "/api/admin/:path*",
    "/login",
    "/forgot-password",
    "/reset-password",
  ],
};

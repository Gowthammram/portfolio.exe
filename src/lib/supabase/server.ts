import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabasePublicEnv } from "@/lib/supabase/env";

/**
 * Creates a cookie-aware Supabase Server Client for authenticated admin sessions
 * and server-side route handlers.
 */
export async function createServerSupabaseClient() {
  const env = getSupabasePublicEnv();
  if (!env) {
    return null;
  }

  const cookieStore = await cookies();

  return createServerClient(env.url, env.anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Safe no-op in Server Components; src/proxy.ts refreshes session cookies.
        }
      },
    },
  });
}

/**
 * Stateless public client for reading published content without touching session cookies.
 * Strictly bound by PostgreSQL Row Level Security (`stage = 'published'` only).
 */
export function createPublicSupabaseClient() {
  const env = getSupabasePublicEnv();
  if (!env) {
    return null;
  }
  return createClient(env.url, env.anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

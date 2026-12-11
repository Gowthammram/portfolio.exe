import { cache } from "react";
import { redirect } from "next/navigation";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { getConfiguredAdminEmails } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type AdminAuthResult =
  | {
      ok: true;
      user: User;
      supabase: SupabaseClient;
    }
  | {
      ok: false;
      reason: "unconfigured" | "unauthenticated" | "forbidden";
      status: 503 | 401 | 403;
      message: string;
    };

/**
 * Verifies administrator identity server-side using independent checks:
 * 1. Validated Supabase Auth user via `getUser()` (never trusting unverified cookies).
 * 2. Case-insensitive match against server-only `ADMIN_EMAIL` / `ADMIN_EMAILS` allowlist (when configured).
 * 3. Database-level allowlist confirmation via `public.is_admin()` RPC (`public.admin_users`).
 */
export async function verifyAdminSession(): Promise<AdminAuthResult> {
  const adminEmails = getConfiguredAdminEmails();
  const supabase = await createServerSupabaseClient();

  if (!supabase) {
    return {
      ok: false,
      reason: "unconfigured",
      status: 503,
      message:
        "Supabase environment variables are not configured yet. Follow docs/SUPABASE_SETUP.md.",
    };
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user || !user.email) {
    return {
      ok: false,
      reason: "unauthenticated",
      status: 401,
      message: "Authentication required.",
    };
  }

  if (adminEmails.length > 0 && !adminEmails.includes(user.email.toLowerCase())) {
    return {
      ok: false,
      reason: "forbidden",
      status: 403,
      message: "Account is not authorized as administrator.",
    };
  }

  const { data: isDbAdmin, error: rpcError } = await supabase.rpc("is_admin");
  if (rpcError || isDbAdmin !== true) {
    return {
      ok: false,
      reason: "forbidden",
      status: 403,
      message: "Administrator database allowlist check failed.",
    };
  }

  return { ok: true, user, supabase };
}

/** Deduplicates admin verification within a single Server Component render tree. */
export const getCachedAdminSession = cache(verifyAdminSession);

/**
 * Protects Server Components under /admin by redirecting unauthorized callers to /login.
 */
export async function requireAdminOrRedirect() {
  const result = await getCachedAdminSession();
  if (!result.ok) {
    const query =
      result.reason === "unconfigured"
        ? "?status=setup-required"
        : result.reason === "forbidden"
        ? "?error=unauthorized"
        : "";
    redirect(`/login${query}`);
  }
  return result;
}

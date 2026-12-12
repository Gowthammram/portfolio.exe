import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import {
  getConfiguredAdminEmails,
  RECOVERY_PENDING_COOKIE,
} from "@/lib/supabase/env";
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

export type AdminAccountCheck =
  | { ok: true }
  | {
      ok: false;
      status: 403 | 500;
      reason: "forbidden" | "db_error";
      message: string;
    };

/**
 * Verifies that an authenticated user satisfies both `ADMIN_EMAIL` (when set)
 * and `public.is_admin()` (`public.admin_users`).
 */
export async function verifyAuthorizedAdminAccount(
  supabase: SupabaseClient,
  email: string
): Promise<AdminAccountCheck> {
  const adminEmails = getConfiguredAdminEmails();
  if (adminEmails.length > 0 && !adminEmails.includes(email.toLowerCase())) {
    return {
      ok: false,
      status: 403,
      reason: "forbidden",
      message: "Account is not authorized as administrator.",
    };
  }

  const { data: isDbAdmin, error: rpcError } = await supabase.rpc("is_admin");
  if (rpcError) {
    console.error("[auth] public.is_admin() RPC failed", {
      code: rpcError.code ?? null,
      message: rpcError.message,
      hint: rpcError.hint ?? null,
    });
    return {
      ok: false,
      status: 500,
      reason: "db_error",
      message: "Database authorization check failed.",
    };
  }

  if (isDbAdmin !== true) {
    return {
      ok: false,
      status: 403,
      reason: "forbidden",
      message: "Account is authenticated but not authorized in public.admin_users.",
    };
  }

  return { ok: true };
}

/**
 * Verifies administrator identity server-side using independent checks:
 * 1. Validated Supabase Auth user via `getUser()` (never trusting unverified cookies).
 * 2. Ensures the session is not an incomplete password-recovery session.
 * 3. Case-insensitive match against server-only `ADMIN_EMAIL` / `ADMIN_EMAILS` allowlist (when configured).
 * 4. Database-level allowlist confirmation via `public.is_admin()` RPC (`public.admin_users`).
 */
export async function verifyAdminSession(): Promise<AdminAuthResult> {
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

  const cookieStore = await cookies();
  if (cookieStore.get(RECOVERY_PENDING_COOKIE)?.value === "1") {
    return {
      ok: false,
      reason: "unauthenticated",
      status: 401,
      message: "Complete password recovery and sign in again.",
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

  const accountCheck = await verifyAuthorizedAdminAccount(supabase, user.email);
  if (!accountCheck.ok) {
    return {
      ok: false,
      reason: "forbidden",
      status: 403,
      message:
        accountCheck.reason === "db_error"
          ? "Administrator database allowlist check failed."
          : accountCheck.message,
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

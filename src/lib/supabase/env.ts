/**
 * Safe environment variable readers for Supabase configuration.
 * Never hardcodes credentials and never exposes server-only secrets to the browser.
 */
export function getSupabasePublicEnv(): {
  url: string;
  anonKey: string;
} | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  if (!url || !anonKey) {
    return null;
  }
  return { url, anonKey };
}

export function isSupabaseConfigured(): boolean {
  return getSupabasePublicEnv() !== null;
}

export function getConfiguredAdminEmails(): string[] {
  const raw = [
    process.env.ADMIN_EMAIL ?? "",
    process.env.ADMIN_EMAILS ?? "",
  ].join(",");

  const unique = new Set(
    raw
      .split(",")
      .map((entry) => entry.trim().toLowerCase())
      .filter((entry) => entry.length > 0)
  );

  return Array.from(unique);
}

export function getConfiguredAdminEmail(): string | null {
  return getConfiguredAdminEmails()[0] ?? null;
}

/** Returns names (never values) of missing required environment variables for diagnostics. */
export function getMissingSupabaseEnvNames(): string[] {
  const missing: string[] = [];
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()) {
    missing.push("NEXT_PUBLIC_SUPABASE_URL");
  }
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() &&
    !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()
  ) {
    missing.push(
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (or NEXT_PUBLIC_SUPABASE_ANON_KEY)"
    );
  }
  return missing;
}

/** Cookie marking an in-progress password recovery session that cannot access /admin. */
export const RECOVERY_PENDING_COOKIE = "gowtham_recovery_pending";

/** Resolves the canonical site origin for auth redirects in local dev and production. */
export function getSiteUrl(request?: Request): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");
  if (configured) {
    return configured;
  }

  const vercelProdUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProdUrl) {
    const normalized = vercelProdUrl.startsWith("http")
      ? vercelProdUrl
      : `https://${vercelProdUrl}`;
    return normalized.replace(/\/+$/, "");
  }

  if (request) {
    return new URL(request.url).origin;
  }

  return "http://localhost:3000";
}

/** Restricts post-login redirects to internal /admin paths to prevent open redirects. */
export function sanitizeAdminRedirect(raw: string | null | undefined): string {
  if (!raw) return "/admin";
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/admin") || trimmed.startsWith("//")) {
    return "/admin";
  }
  return trimmed;
}

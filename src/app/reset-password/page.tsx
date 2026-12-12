import { Suspense } from "react";
import Link from "next/link";
import { cookies } from "next/headers";
import { ArrowLeft } from "lucide-react";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { verifyAuthorizedAdminAccount } from "@/lib/supabase/admin";
import {
  getMissingSupabaseEnvNames,
  RECOVERY_PENDING_COOKIE,
} from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

interface ResetPasswordPageProps {
  searchParams: Promise<{
    code?: string;
    token_hash?: string;
    type?: string;
    error?: string;
    error_description?: string;
  }>;
}

async function ResetPasswordContent({ searchParams }: ResetPasswordPageProps) {
  const params = await searchParams;
  const missingEnvNames = getMissingSupabaseEnvNames();
  const supabaseReady = missingEnvNames.length === 0;

  let initialSessionValid = false;
  if (supabaseReady && !params.code && !params.token_hash && !params.error) {
    const cookieStore = await cookies();
    if (cookieStore.get(RECOVERY_PENDING_COOKIE)?.value === "1") {
      const supabase = await createServerSupabaseClient();
      if (supabase) {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user?.email) {
          const adminCheck = await verifyAuthorizedAdminAccount(
            supabase,
            user.email
          );
          initialSessionValid = adminCheck.ok;
        }
      }
    }
  }

  return (
    <ResetPasswordForm
      supabaseReady={supabaseReady}
      missingEnvNames={missingEnvNames}
      code={params.code}
      tokenHash={params.token_hash}
      type={params.type}
      callbackError={params.error_description || params.error}
      initialSessionValid={initialSessionValid}
    />
  );
}

export default function ResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center px-4 py-10 sm:py-12">
      <div
        aria-hidden="true"
        className="matrix-grid-surface pointer-events-none absolute inset-0 opacity-50"
      />
      <div className="relative z-10 flex w-full max-w-md flex-col gap-4">
        <Link
          href="/login"
          className="inline-flex w-fit items-center gap-2 font-mono text-xs text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Admin Login</span>
        </Link>

        <Suspense
          fallback={
            <div className="glass-surface h-80 w-full rounded-2xl border border-white/10 p-6 font-mono text-xs text-[var(--text-muted)]">
              Loading password recovery...
            </div>
          }
        >
          <ResetPasswordContent searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

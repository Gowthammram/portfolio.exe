import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { LoginForm } from "@/components/auth/LoginForm";
import { getCachedAdminSession } from "@/lib/supabase/admin";
import {
  getMissingSupabaseEnvNames,
  sanitizeAdminRedirect,
} from "@/lib/supabase/env";

interface LoginPageProps {
  searchParams: Promise<{
    status?: string;
    error?: string;
    redirect?: string;
    reset?: string;
  }>;
}

async function LoginContent({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const redirectTo = sanitizeAdminRedirect(params.redirect);
  const missingEnvNames = getMissingSupabaseEnvNames();
  const supabaseReady = missingEnvNames.length === 0;

  let authenticatedNonAdmin = false;
  if (supabaseReady) {
    const auth = await getCachedAdminSession();
    if (auth.ok) {
      redirect(redirectTo);
    }
    authenticatedNonAdmin = auth.reason === "forbidden";
  }

  let notice: string | undefined;
  if (params.error === "unauthorized" || authenticatedNonAdmin) {
    notice = "That account is not authorized to access the Admin Dashboard.";
  } else if (params.status === "setup-required" && supabaseReady) {
    notice = "Please sign in with your administrator credentials.";
  }

  let initialSuccess: string | undefined;
  if (params.reset === "success") {
    initialSuccess =
      "Password updated successfully. Sign in with your new password.";
  }

  return (
    <LoginForm
      supabaseReady={supabaseReady}
      missingEnvNames={missingEnvNames}
      initialNotice={notice}
      initialSuccess={initialSuccess}
      redirectTo={redirectTo}
      authenticatedNonAdmin={authenticatedNonAdmin}
    />
  );
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center px-4 py-10 sm:py-12">
      <div
        aria-hidden="true"
        className="matrix-grid-surface pointer-events-none absolute inset-0 opacity-50"
      />
      <div className="relative z-10 flex w-full max-w-md flex-col gap-4">
        <Link
          href="/"
          className="inline-flex w-fit items-center gap-2 font-mono text-xs text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Public Portfolio</span>
        </Link>

        <Suspense
          fallback={
            <div className="glass-surface h-80 w-full rounded-2xl border border-white/10 p-6 font-mono text-xs text-[var(--text-muted)]">
              Checking authentication status...
            </div>
          }
        >
          <LoginContent searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

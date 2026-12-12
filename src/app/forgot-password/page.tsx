import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";
import { getMissingSupabaseEnvNames } from "@/lib/supabase/env";

async function ForgotPasswordContent() {
  const missingEnvNames = getMissingSupabaseEnvNames();
  const supabaseReady = missingEnvNames.length === 0;

  return (
    <ForgotPasswordForm
      supabaseReady={supabaseReady}
      missingEnvNames={missingEnvNames}
    />
  );
}

export default function ForgotPasswordPage() {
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
            <div className="glass-surface h-72 w-full rounded-2xl border border-white/10 p-6 font-mono text-xs text-[var(--text-muted)]">
              Loading recovery form...
            </div>
          }
        >
          <ForgotPasswordContent />
        </Suspense>
      </div>
    </main>
  );
}

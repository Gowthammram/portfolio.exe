"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, CheckCircle2, Lock, LogIn, ShieldCheck } from "lucide-react";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { ActionButton } from "@/components/ui/ActionButton";
import { GlassPanel } from "@/components/ui/GlassPanel";

interface LoginFormProps {
  supabaseReady: boolean;
  missingEnvNames?: string[];
  initialNotice?: string;
  initialSuccess?: string;
  redirectTo?: string;
  authenticatedNonAdmin?: boolean;
}

/** Private administrator login form. Contains zero public registration paths. */
export function LoginForm({
  supabaseReady,
  missingEnvNames = [],
  initialNotice,
  initialSuccess,
  redirectTo = "/admin",
  authenticatedNonAdmin = false,
}: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(
    initialNotice ?? null
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabaseReady || submitting) return;

    setSubmitting(true);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = (await response.json()) as { error?: string; ok?: boolean };
      if (!response.ok || !data.ok) {
        setErrorMessage(data.error ?? "Authentication failed.");
        return;
      }

      router.replace(redirectTo);
      router.refresh();
    } catch {
      setErrorMessage("Network error while contacting authentication server.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <GlassPanel accent="green" cornerMarks className="w-full max-w-md p-6 sm:p-8">
      <div className="mb-6 flex items-center gap-3 border-b border-white/[0.08] pb-4">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--accent-primary)]/10 text-[var(--accent-primary)]">
          <Lock className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <p className="font-mono text-[11px] tracking-wider text-[var(--accent-primary)] uppercase">
            Private Access
          </p>
          <h1 className="font-display text-xl font-semibold text-[var(--text-primary)]">
            GOWTHAM.EXE // Admin Login
          </h1>
        </div>
      </div>

      {!supabaseReady && (
        <div className="mb-5 rounded-xl border border-amber-400/35 bg-amber-400/10 p-4 text-xs leading-relaxed text-amber-200">
          <div className="mb-1.5 flex items-center gap-2 font-mono font-semibold text-amber-300">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Supabase Setup Required</span>
          </div>
          <p>
            Missing environment variable(s):{" "}
            <code>
              {missingEnvNames.length > 0
                ? missingEnvNames.join(", ")
                : "NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (or NEXT_PUBLIC_SUPABASE_ANON_KEY)"}
            </code>
            . Add them in Vercel Project Settings (or <code>.env.local</code>{" "}
            locally) and redeploy. See <code>docs/SUPABASE_SETUP.md</code>.
          </p>
        </div>
      )}

      {initialSuccess && !errorMessage && (
        <div
          role="status"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--accent-primary)]/10 px-4 py-3 text-xs text-[var(--accent-primary)]"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>{initialSuccess}</p>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="mb-5 space-y-3 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200"
        >
          <p>{errorMessage}</p>
          {authenticatedNonAdmin && (
            <div>
              <SignOutButton />
            </div>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="admin-email"
            className="block font-mono text-xs text-[var(--text-secondary)]"
          >
            Administrator Email
          </label>
          <input
            id="admin-email"
            name="email"
            type="email"
            autoComplete="username"
            required
            disabled={!supabaseReady || submitting}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@example.com"
            className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none disabled:opacity-50 sm:text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="admin-password"
              className="block font-mono text-xs text-[var(--text-secondary)]"
            >
              Password
            </label>
            <Link
              href="/forgot-password"
              className="font-mono text-[11px] text-[var(--accent-secondary)] transition-colors hover:text-[var(--accent-primary)] hover:underline"
            >
              Forgot Password?
            </Link>
          </div>
          <input
            id="admin-password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            minLength={1}
            disabled={!supabaseReady || submitting}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••••••"
            className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none disabled:opacity-50 sm:text-sm"
          />
        </div>

        <ActionButton
          type="submit"
          variant="primary"
          disabled={!supabaseReady || submitting}
          className="w-full justify-center disabled:cursor-not-allowed disabled:opacity-50"
        >
          <LogIn className="h-4 w-4" aria-hidden="true" />
          <span>{submitting ? "Verifying..." : "Authenticate"}</span>
        </ActionButton>
      </form>

      <div className="mt-5 flex items-center gap-2 border-t border-white/[0.07] pt-4 font-mono text-[11px] text-[var(--text-muted)]">
        <ShieldCheck className="h-3.5 w-3.5 text-[var(--accent-secondary)]" aria-hidden="true" />
        <span>Single-admin RLS enforced. Public registration disabled.</span>
      </div>
    </GlassPanel>
  );
}

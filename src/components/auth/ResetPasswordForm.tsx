"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  KeyRound,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { ActionButton } from "@/components/ui/ActionButton";
import { GlassPanel } from "@/components/ui/GlassPanel";

interface ResetPasswordFormProps {
  supabaseReady: boolean;
  missingEnvNames?: string[];
  code?: string;
  tokenHash?: string;
  type?: string;
  callbackError?: string;
  initialSessionValid?: boolean;
}

type RecoveryStatus = "verifying" | "ready" | "invalid" | "success";

interface ExchangeResult {
  ok: boolean;
  error?: string;
}

// Deduplicates one-time PKCE/OTP token exchange across React Strict Mode double-effects.
const exchangePromises = new Map<string, Promise<ExchangeResult>>();

function runRecoveryExchange(
  key: string,
  payload:
    | { code: string }
    | { tokenHash: string; type: "recovery" }
    | { accessToken: string; refreshToken: string }
): Promise<ExchangeResult> {
  const existing = exchangePromises.get(key);
  if (existing) return existing;

  const promise = fetch("/api/auth/recovery", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
    .then(async (res) => {
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        return {
          ok: false,
          error:
            data.error ??
            "This password recovery link is invalid, expired, or has already been used.",
        };
      }
      return { ok: true };
    })
    .catch(() => ({
      ok: false,
      error: "Network error while verifying password recovery link.",
    }));

  exchangePromises.set(key, promise);
  return promise;
}

export function ResetPasswordForm({
  supabaseReady,
  missingEnvNames = [],
  code,
  tokenHash,
  type,
  callbackError,
  initialSessionValid = false,
}: ResetPasswordFormProps) {
  const router = useRouter();
  const [status, setStatus] = useState<RecoveryStatus>(() => {
    if (!supabaseReady) return "invalid";
    if (callbackError) return "invalid";
    if (code || (tokenHash && type === "recovery")) return "verifying";
    if (initialSessionValid) return "ready";
    return "verifying";
  });
  const [errorMessage, setErrorMessage] = useState<string | null>(() => {
    if (callbackError) {
      return "This password recovery link is invalid, expired, or has already been used.";
    }
    return null;
  });
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!supabaseReady || callbackError) return;

    let active = true;

    const verifyToken = async () => {
      let exchangeKey: string | null = null;
      let payload:
        | { code: string }
        | { tokenHash: string; type: "recovery" }
        | { accessToken: string; refreshToken: string }
        | null = null;

      if (code) {
        exchangeKey = `code:${code}`;
        payload = { code };
      } else if (tokenHash && type === "recovery") {
        exchangeKey = `otp:${tokenHash}`;
        payload = { tokenHash, type: "recovery" };
      } else if (typeof window !== "undefined" && window.location.hash) {
        const hashParams = new URLSearchParams(
          window.location.hash.replace(/^#/, "")
        );
        const accessToken = hashParams.get("access_token");
        const refreshToken = hashParams.get("refresh_token");
        const hashType = hashParams.get("type");
        if (accessToken && refreshToken && hashType === "recovery") {
          exchangeKey = `hash:${accessToken.slice(0, 24)}`;
          payload = { accessToken, refreshToken };
        }
      }

      if (!payload || !exchangeKey) {
        if (!initialSessionValid && active) {
          setStatus("invalid");
          setErrorMessage(
            "No active password recovery session found. Please request a new reset link."
          );
        } else if (initialSessionValid && active) {
          setStatus("ready");
        }
        return;
      }

      const result = await runRecoveryExchange(exchangeKey, payload);
      if (!active) return;

      if (!result.ok) {
        setStatus("invalid");
        setErrorMessage(
          result.error ??
            "This password recovery link is invalid, expired, or has already been used."
        );
        return;
      }

      if (typeof window !== "undefined") {
        window.history.replaceState(null, "", "/reset-password");
      }
      setErrorMessage(null);
      setStatus("ready");
    };

    void verifyToken();
    return () => {
      active = false;
    };
  }, [supabaseReady, callbackError, code, tokenHash, type, initialSessionValid]);

  useEffect(() => {
    if (status !== "success") return;
    const timer = setTimeout(() => {
      router.replace("/login?reset=success");
      router.refresh();
    }, 1500);
    return () => clearTimeout(timer);
  }, [status, router]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status !== "ready" || submitting) return;

    if (password.length < 8) {
      setErrorMessage("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, confirmPassword }),
      });

      const data = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !data.ok) {
        if (response.status === 401 || response.status === 403) {
          setStatus("invalid");
        }
        setErrorMessage(data.error ?? "Unable to update password.");
        return;
      }

      setStatus("success");
    } catch {
      setErrorMessage("Network error while updating password.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <GlassPanel accent="green" cornerMarks className="w-full max-w-md p-6 sm:p-8">
      <div className="mb-6 flex items-center gap-3 border-b border-white/[0.08] pb-4">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--accent-primary)]/10 text-[var(--accent-primary)]">
          <KeyRound className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <p className="font-mono text-[11px] tracking-wider text-[var(--accent-primary)] uppercase">
            Recovery Session
          </p>
          <h1 className="font-display text-xl font-semibold text-[var(--text-primary)]">
            GOWTHAM.EXE // Set Password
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
            . See <code>docs/SUPABASE_SETUP.md</code>.
          </p>
        </div>
      )}

      {status === "verifying" && (
        <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/30 px-4 py-5 font-mono text-xs text-[var(--text-secondary)]">
          <Loader2
            className="h-4 w-4 animate-spin text-[var(--accent-primary)]"
            aria-hidden="true"
          />
          <span>Verifying password recovery link...</span>
        </div>
      )}

      {status === "invalid" && supabaseReady && (
        <div className="space-y-4">
          <div
            role="alert"
            className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs leading-relaxed text-rose-200"
          >
            {errorMessage ??
              "This password recovery link is invalid, expired, or has already been used."}
          </div>
          <ActionButton
            href="/forgot-password"
            variant="primary"
            className="w-full justify-center"
          >
            Request New Recovery Link
          </ActionButton>
        </div>
      )}

      {status === "success" && (
        <div className="space-y-4">
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--accent-primary)]/10 px-4 py-3 text-xs leading-relaxed text-[var(--accent-primary)]"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p>Password updated successfully. Redirecting to administrator login...</p>
          </div>
          <ActionButton
            href="/login?reset=success"
            variant="secondary"
            className="w-full justify-center"
          >
            Continue to Login
          </ActionButton>
        </div>
      )}

      {status === "ready" && (
        <>
          {errorMessage && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200"
            >
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="new-password"
                className="block font-mono text-xs text-[var(--text-secondary)]"
              >
                New Password
              </label>
              <input
                id="new-password"
                name="password"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                disabled={submitting}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none disabled:opacity-50 sm:text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="confirm-password"
                className="block font-mono text-xs text-[var(--text-secondary)]"
              >
                Confirm New Password
              </label>
              <input
                id="confirm-password"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                disabled={submitting}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none disabled:opacity-50 sm:text-sm"
              />
            </div>

            <ActionButton
              type="submit"
              variant="primary"
              disabled={submitting}
              className="w-full justify-center disabled:cursor-not-allowed disabled:opacity-50"
            >
              <KeyRound className="h-4 w-4" aria-hidden="true" />
              <span>{submitting ? "Updating Password..." : "Update Password"}</span>
            </ActionButton>
          </form>
        </>
      )}

      <div className="mt-5 flex items-center gap-2 border-t border-white/[0.07] pt-4 font-mono text-[11px] text-[var(--text-muted)]">
        <ShieldCheck
          className="h-3.5 w-3.5 text-[var(--accent-secondary)]"
          aria-hidden="true"
        />
        <span>Single-admin RLS enforced. Recovery sessions cannot open /admin.</span>
      </div>
    </GlassPanel>
  );
}

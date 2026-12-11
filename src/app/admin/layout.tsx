import { Suspense, type ReactNode } from "react";
import { requireAdminOrRedirect } from "@/lib/supabase/admin";

async function AdminAuthGate({ children }: { children: ReactNode }) {
  await requireAdminOrRedirect();
  return <>{children}</>;
}

/**
 * Server-protected Admin layout.
 * Unauthenticated or unauthorized requests are redirected to /login before
 * any admin markup or draft data is rendered.
 */
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[var(--bg-void)] font-mono text-xs text-[var(--text-muted)]">
          Verifying administrator session...
        </div>
      }
    >
      <AdminAuthGate>{children}</AdminAuthGate>
    </Suspense>
  );
}

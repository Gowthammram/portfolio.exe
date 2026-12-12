import { NextResponse } from "next/server";
import { loginSchema } from "@/lib/content/validation";
import {
  getConfiguredAdminEmails,
  RECOVERY_PENDING_COOKIE,
} from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const adminEmails = getConfiguredAdminEmails();
  const supabase = await createServerSupabaseClient();

  if (!supabase) {
    return NextResponse.json(
      {
        error:
          "Supabase environment variables are not configured. Complete docs/SUPABASE_SETUP.md first.",
      },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid credentials format." },
      { status: 400 }
    );
  }

  const { email, password } = parsed.data;

  // Reject non-admin emails before creating any session when server allowlist is configured
  if (adminEmails.length > 0 && !adminEmails.includes(email.toLowerCase())) {
    console.warn("[auth/login] Rejected login: email is not in ADMIN_EMAIL allowlist.");
    return NextResponse.json(
      { error: "Account is not authorized in the administrator email allowlist." },
      { status: 403 }
    );
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    const code = error?.code ?? null;
    const message = error?.message ?? "Missing user in signInWithPassword response.";

    console.error("[auth/login] Supabase signInWithPassword failed", {
      name: error?.name ?? "UnknownAuthError",
      code,
      status: error?.status ?? null,
      message,
    });

    if (code === "email_not_confirmed" || /email not confirmed/i.test(message)) {
      return NextResponse.json(
        { error: "Administrator email is not confirmed in Supabase Auth." },
        { status: 401 }
      );
    }

    if (
      (!error && !data.user) ||
      code === "invalid_credentials" ||
      /invalid login credentials/i.test(message)
    ) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    return NextResponse.json(
      { error: "Authentication service configuration error. Check server logs." },
      { status: 500 }
    );
  }

  // Verify PostgreSQL admin allowlist (never trust client-side flags or user_metadata)
  const { data: isDbAdmin, error: rpcError } = await supabase.rpc("is_admin");
  if (rpcError) {
    console.error("[auth/login] public.is_admin() RPC failed", {
      code: rpcError.code ?? null,
      message: rpcError.message,
      hint: rpcError.hint ?? null,
    });
    await supabase.auth.signOut();
    return NextResponse.json(
      { error: "Database authorization check failed. Verify Supabase migrations." },
      { status: 500 }
    );
  }

  if (isDbAdmin !== true) {
    console.warn("[auth/login] Authenticated user is not authorized in public.admin_users.");
    await supabase.auth.signOut();
    return NextResponse.json(
      {
        error:
          "Account is authenticated but not authorized in public.admin_users.",
      },
      { status: 403 }
    );
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.delete(RECOVERY_PENDING_COOKIE);
  return response;
}

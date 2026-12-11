import { NextResponse } from "next/server";
import { loginSchema } from "@/lib/content/validation";
import { getConfiguredAdminEmails } from "@/lib/supabase/env";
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
    return NextResponse.json(
      { error: "Invalid administrator credentials." },
      { status: 401 }
    );
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    return NextResponse.json(
      { error: "Invalid administrator credentials." },
      { status: 401 }
    );
  }

  // Verify PostgreSQL admin allowlist (never trust client-side flags or user_metadata)
  const { data: isDbAdmin, error: rpcError } = await supabase.rpc("is_admin");
  if (rpcError || isDbAdmin !== true) {
    await supabase.auth.signOut();
    return NextResponse.json(
      {
        error:
          "Account is authenticated but not authorized in public.admin_users.",
      },
      { status: 403 }
    );
  }

  return NextResponse.json({ ok: true });
}

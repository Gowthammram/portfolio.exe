import { NextResponse } from "next/server";
import { loginSchema } from "@/lib/content/validation";
import { getConfiguredAdminEmail } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const adminEmail = getConfiguredAdminEmail();
  const supabase = await createServerSupabaseClient();

  if (!supabase || !adminEmail) {
    return NextResponse.json(
      {
        error:
          "Supabase and ADMIN_EMAIL are not configured. Complete docs/SUPABASE_SETUP.md first.",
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

  // Reject non-admin emails before creating any session
  if (email.toLowerCase() !== adminEmail) {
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

  // Double-check PostgreSQL admin allowlist
  const { data: isDbAdmin, error: rpcError } = await supabase.rpc("is_admin");
  if (rpcError || isDbAdmin !== true) {
    await supabase.auth.signOut();
    return NextResponse.json(
      { error: "Account is not authorized in admin_users." },
      { status: 403 }
    );
  }

  return NextResponse.json({ ok: true });
}

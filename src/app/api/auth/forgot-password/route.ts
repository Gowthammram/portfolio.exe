import { NextResponse } from "next/server";
import { forgotPasswordSchema } from "@/lib/content/validation";
import { getConfiguredAdminEmails, getSiteUrl } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const NEUTRAL_CONFIRMATION =
  "If that email is authorized for administrator access, a password recovery link has been sent.";

export async function POST(request: Request) {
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

  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Enter a valid email address." },
      { status: 400 }
    );
  }

  const { email } = parsed.data;
  const adminEmails = getConfiguredAdminEmails();

  // Enforce ADMIN_EMAIL allowlist without revealing which email is configured.
  if (adminEmails.length > 0 && !adminEmails.includes(email.toLowerCase())) {
    console.warn("[auth/forgot-password] Ignored reset request for non-allowlisted email.");
    return NextResponse.json({ ok: true, message: NEUTRAL_CONFIRMATION });
  }

  const redirectTo = `${getSiteUrl(request)}/reset-password`;
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo,
  });

  if (error) {
    console.error("[auth/forgot-password] resetPasswordForEmail failed", {
      name: error.name,
      code: error.code ?? null,
      status: error.status ?? null,
      message: error.message,
    });
  }

  return NextResponse.json({ ok: true, message: NEUTRAL_CONFIRMATION });
}

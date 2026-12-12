import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { resetPasswordSchema } from "@/lib/content/validation";
import { verifyAuthorizedAdminAccount } from "@/lib/supabase/admin";
import { RECOVERY_PENDING_COOKIE } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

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

  const parsed = resetPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid password payload." },
      { status: 400 }
    );
  }

  const cookieStore = await cookies();
  if (cookieStore.get(RECOVERY_PENDING_COOKIE)?.value !== "1") {
    return NextResponse.json(
      {
        error:
          "Your recovery session is missing or expired. Request a new password reset link.",
      },
      { status: 401 }
    );
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user?.email) {
    const response = NextResponse.json(
      {
        error:
          "Your recovery session has expired. Request a new password reset link.",
      },
      { status: 401 }
    );
    response.cookies.delete(RECOVERY_PENDING_COOKIE);
    return response;
  }

  const adminCheck = await verifyAuthorizedAdminAccount(supabase, user.email);
  if (!adminCheck.ok) {
    await supabase.auth.signOut();
    const response = NextResponse.json(
      { error: adminCheck.message },
      { status: adminCheck.status }
    );
    response.cookies.delete(RECOVERY_PENDING_COOKIE);
    return response;
  }

  const { error: updateError } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (updateError) {
    console.error("[auth/reset-password] updateUser failed", {
      name: updateError.name,
      code: updateError.code ?? null,
      status: updateError.status ?? null,
      message: updateError.message,
    });

    if (updateError.code === "same_password") {
      return NextResponse.json(
        { error: "New password must be different from your current password." },
        { status: 400 }
      );
    }

    if (updateError.code === "weak_password") {
      return NextResponse.json(
        { error: "Password does not meet security strength requirements." },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Unable to update password. Please request a new reset link." },
      { status: 500 }
    );
  }

  // End the temporary recovery session so the admin signs in fresh on /login.
  await supabase.auth.signOut();
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(RECOVERY_PENDING_COOKIE);
  return response;
}

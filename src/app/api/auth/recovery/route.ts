import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyAuthorizedAdminAccount } from "@/lib/supabase/admin";
import { RECOVERY_PENDING_COOKIE } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const recoveryExchangeSchema = z.union([
  z.object({ code: z.string().trim().min(1) }),
  z.object({
    tokenHash: z.string().trim().min(1),
    type: z.literal("recovery"),
  }),
  z.object({
    accessToken: z.string().trim().min(1),
    refreshToken: z.string().trim().min(1),
  }),
]);

function unauthorizedRecoveryResponse(message: string, status: 401 | 403 | 500) {
  const response = NextResponse.json({ error: message }, { status });
  response.cookies.delete(RECOVERY_PENDING_COOKIE);
  return response;
}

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

  const parsed = recoveryExchangeSchema.safeParse(body);
  if (!parsed.success) {
    return unauthorizedRecoveryResponse(
      "Missing or invalid password recovery token.",
      401
    );
  }

  const payload = parsed.data;
  const authResult =
    "code" in payload
      ? await supabase.auth.exchangeCodeForSession(payload.code)
      : "tokenHash" in payload
      ? await supabase.auth.verifyOtp({
          token_hash: payload.tokenHash,
          type: payload.type,
        })
      : await supabase.auth.setSession({
          access_token: payload.accessToken,
          refresh_token: payload.refreshToken,
        });

  if (authResult.error || !authResult.data.user?.email) {
    console.error("[auth/recovery] Recovery token verification failed", {
      name: authResult.error?.name ?? "UnknownRecoveryError",
      code: authResult.error?.code ?? null,
      status: authResult.error?.status ?? null,
      message:
        authResult.error?.message ?? "No authenticated user returned from recovery token.",
    });
    await supabase.auth.signOut();
    return unauthorizedRecoveryResponse(
      "This password recovery link is invalid, expired, or has already been used.",
      401
    );
  }

  // Enforce ADMIN_EMAIL and public.is_admin() before allowing password reset.
  const adminCheck = await verifyAuthorizedAdminAccount(
    supabase,
    authResult.data.user.email
  );
  if (!adminCheck.ok) {
    console.warn("[auth/recovery] Recovery rejected for unauthorized account.");
    await supabase.auth.signOut();
    return unauthorizedRecoveryResponse(adminCheck.message, adminCheck.status);
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(RECOVERY_PENDING_COOKIE, "1", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 600,
  });
  return response;
}

import { NextResponse } from "next/server";
import { RECOVERY_PENDING_COOKIE } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST() {
  const supabase = await createServerSupabaseClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(RECOVERY_PENDING_COOKIE);
  return response;
}

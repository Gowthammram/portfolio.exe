import { NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/supabase/admin";

export async function GET() {
  const auth = await verifyAdminSession();
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: auth.message }, { status: auth.status });
  }

  return NextResponse.json({
    ok: true,
    admin: auth.user.email,
  });
}

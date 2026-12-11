import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/supabase/admin";

export async function POST() {
  const auth = await verifyAdminSession();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const { error } = await auth.supabase.rpc("publish_draft_to_live");
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidatePath("/");
  return NextResponse.json({
    ok: true,
    publishedAt: new Date().toISOString(),
  });
}
